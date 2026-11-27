import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Search, MessageSquare } from 'lucide-react';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { formatTime } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const AdminMessages = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [input, setInput] = useState('');
  const [isLoadingConvs, setIsLoadingConvs] = useState(true);
  const [isLoadingMsgs, setIsLoadingMsgs] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await api.get('/messages/conversations');
      const list = res?.data || res || [];
      const safe = Array.isArray(list) ? list : [];
      setConversations(safe);
      setActiveConv((prev) => prev || safe[0] || null);
    } catch {
      setConversations([]);
    } finally {
      setIsLoadingConvs(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const fetchMessages = useCallback(async (convId) => {
    if (!convId) return;
    setIsLoadingMsgs(true);
    try {
      const res = await api.get(`/messages/conversation/${convId}`);
      const list = res?.data || res || [];
      setMessages(Array.isArray(list) ? list : []);
      api.put(`/messages/conversation/${convId}/read`).catch(() => {});
    } catch {
      setMessages([]);
    } finally {
      setIsLoadingMsgs(false);
    }
  }, []);

  useEffect(() => {
    if (activeConv?.conversationId) {
      fetchMessages(activeConv.conversationId);
    }
  }, [activeConv?.conversationId, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;
    const handleNewMessage = (msg) => {
      if (activeConv && msg.conversationId === activeConv.conversationId) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      }
      fetchConversations();
    };

    socket.on('newMessage', handleNewMessage);
    return () => {
      socket.off('newMessage', handleNewMessage);
    };
  }, [socket, activeConv, fetchConversations]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeConv?.otherUser?._id) return;

    const text = input.trim();
    setInput('');
    setIsSending(true);
    try {
      const res = await api.post('/messages', {
        recipientId: activeConv.otherUser._id,
        content: text,
      });
      const sent = res?.data || res;
      if (sent?._id) {
        setMessages((prev) => [...prev, sent]);
      } else {
        await fetchMessages(activeConv.conversationId);
      }
      fetchConversations();
    } catch (err) {
      setInput(text);
      toast.error(err?.message || 'Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const filteredConversations = conversations.filter((c) => {
    if (!searchTerm.trim()) return true;
    const name = (c.otherUser?.name || c.otherUser?.company || '').toLowerCase();
    return name.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col sm:flex-row rounded-2xl bg-[#121212] border border-white/[0.08] overflow-hidden">
      {/* Conversations List */}
      <div className="w-full sm:w-80 border-b sm:border-b-0 sm:border-r border-white/[0.08] flex flex-col h-72 sm:h-full bg-[#181818]/50">
        <div className="p-4 border-b border-white/[0.08]">
          <h3 className="font-bold text-white text-base mb-2">Direct Messages</h3>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-[#0A0A0A] text-white text-xs pl-9 pr-3 py-2 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-white/[0.06]">
          {isLoadingConvs ? (
            <div className="p-4 space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-14 rounded-xl bg-[#121212] animate-pulse" />
              ))}
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-xs text-gray-400">
              No conversations yet.
            </div>
          ) : (
            filteredConversations.map((c) => {
              const isSelected = activeConv?.conversationId === c.conversationId;
              const otherName = c.otherUser?.name || c.otherUser?.company || 'User';
              return (
                <div
                  key={c.conversationId}
                  onClick={() => setActiveConv(c)}
                  className={`p-4 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#49f264]/15 border-l-4 border-[#49f264]'
                      : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-white text-xs truncate">{otherName}</span>
                    {c.lastMessage?.createdAt && (
                      <span className="text-[10px] text-gray-400 font-mono">
                        {formatTime(c.lastMessage.createdAt)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] text-gray-400 truncate">
                      {c.lastMessage?.content || 'No messages'}
                    </p>
                    {c.unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#49f264] text-black">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col h-full">
        {activeConv ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-white/[0.08] bg-[#181818]/30 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#49f264]/15 border border-[#49f264]/30 flex items-center justify-center font-bold text-[#49f264] text-xs">
                {(activeConv.otherUser?.name || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">
                  {activeConv.otherUser?.name || 'Conversation'}
                </h4>
                <span className="text-[10px] text-[#49f264] font-semibold uppercase">
                  {activeConv.otherUser?.role || 'User'}
                </span>
              </div>
            </div>

            {/* Chat Feed */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#0A0A0A]/60">
              {isLoadingMsgs ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-12 w-2/3 rounded-2xl bg-[#181818] animate-pulse" />
                  ))}
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-gray-400">
                  No messages in this thread yet.
                </div>
              ) : (
                messages.map((m) => {
                  const senderId = m.sender?._id || m.sender;
                  const isMe = senderId === user?._id;
                  return (
                    <div
                      key={m._id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed ${
                          isMe
                            ? 'bg-[#49f264] text-black font-semibold rounded-br-sm'
                            : 'bg-[#181818] text-gray-200 border border-white/[0.08] rounded-bl-sm'
                        }`}
                      >
                        {m.content}
                      </div>
                      <span className="text-[10px] text-gray-500 mt-1 font-mono">
                        {formatTime(m.createdAt)}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-white/[0.08] bg-[#181818]/40 flex items-center gap-3">
              <input
                type="text"
                placeholder="Type your message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-[#0A0A0A] text-white text-xs px-4 py-3 rounded-2xl border border-white/[0.08] outline-none focus:border-[#49f264]"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isSending}
                rightIcon={<Send className="w-3.5 h-3.5" />}
              >
                Send
              </Button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <MessageSquare className="w-12 h-12 text-gray-500 mb-3" />
            <h4 className="text-base font-bold text-white mb-1">Select a Conversation</h4>
            <p className="text-xs text-gray-400 max-w-sm">
              Choose a thread on the left to view messages or reply to attendees and exhibitors.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminMessages;
