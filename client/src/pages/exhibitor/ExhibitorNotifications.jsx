import React, { useState, useEffect, useCallback } from 'react';
import { Bell, CheckCheck, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const ExhibitorNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      let res;
      try {
        res = await api.get('/notifications/my');
      } catch {
        res = await api.get('/notifications');
      }
      const list = res?.data?.notifications || res?.data || res || [];
      setNotifications(Array.isArray(list) ? list : []);
    } catch {
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch {
      toast.error('Failed to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6 max-w-4xl pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Alert Center
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Notifications {unreadCount > 0 && <span className="text-[#49f264]">({unreadCount})</span>}
          </h2>
          <p className="text-xs text-[#A0A0A0]">Application updates, booth assignments, and organizer announcements</p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={fetchNotifications} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Refresh
          </Button>
          {notifications.length > 0 && (
            <Button variant="secondary" size="sm" onClick={handleMarkAllAsRead} leftIcon={<CheckCheck className="w-3.5 h-3.5" />}>
              Mark All Read
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-[#121212] border border-white/[0.08] p-8">
          <Bell className="w-12 h-12 text-[#A0A0A0] mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">All Caught Up</h3>
          <p className="text-xs text-[#A0A0A0]">You have no notifications at the moment.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.isRead && handleMarkAsRead(n._id)}
              className={`p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                n.isRead
                  ? 'bg-[#121212] border-white/[0.08] text-[#A0A0A0]'
                  : 'bg-[#181818] border-[#49f264]/40 text-white cursor-pointer hover:border-[#49f264]'
              }`}
            >
              <div
                className={`p-2.5 rounded-xl border flex-shrink-0 ${
                  n.isRead
                    ? 'bg-white/5 border-white/[0.08] text-[#A0A0A0]'
                    : 'bg-[#49f264]/15 border-[#49f264]/30 text-[#49f264]'
                }`}
              >
                <Bell className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-white truncate">{n.title}</h4>
                  {!n.isRead && (
                    <span className="w-2 h-2 rounded-full bg-[#49f264] flex-shrink-0" />
                  )}
                </div>
                <p className="text-xs text-[#A0A0A0] mt-1">{n.body || n.message}</p>
                <span className="text-[10px] text-[#A0A0A0] font-mono mt-2 block">
                  {formatDate(n.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExhibitorNotifications;
