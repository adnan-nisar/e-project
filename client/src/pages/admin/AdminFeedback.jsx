import React, { useState, useEffect, useCallback } from 'react';
import { Star, MessageSquare, CheckCircle2, User, Clock } from 'lucide-react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const AdminFeedback = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Reply / Resolve Modal
  const [selectedItem, setSelectedItem] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [responseStatus, setResponseStatus] = useState('resolved');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchFeedback = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (typeFilter !== 'all') params.type = typeFilter;
      if (statusFilter !== 'all') params.status = statusFilter;

      const res = await api.get('/feedback', { params });
      const list = res?.data || res;
      setFeedbackList(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load feedback');
      setFeedbackList([]);
    } finally {
      setIsLoading(false);
    }
  }, [typeFilter, statusFilter]);

  useEffect(() => {
    fetchFeedback();
  }, [fetchFeedback]);

  const openRespondModal = (item) => {
    setSelectedItem(item);
    setResponseText(item.adminResponse || item.response || '');
    setResponseStatus(item.status === 'resolved' ? 'resolved' : 'resolved');
  };

  const handleRespondSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setIsSubmitting(true);
    try {
      await api.patch(`/feedback/${selectedItem._id}/respond`, {
        response: responseText.trim(),
        adminResponse: responseText.trim(),
        status: responseStatus,
      });
      toast.success('Response saved and status updated.');
      setSelectedItem(null);
      await fetchFeedback();
    } catch (err) {
      toast.error(err.message || 'Failed to submit response');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">Feedback & Contact Inquiries</h2>
          <p className="text-xs text-gray-400">Monitor attendee reviews, ratings, and support inquiries</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-[#181818] text-white text-xs px-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          >
            <option value="all">All Types</option>
            <option value="expo">Expo Reviews</option>
            <option value="session">Session Reviews</option>
            <option value="exhibitor">Exhibitor Reviews</option>
            <option value="contact">Contact Inquiries</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#181818] text-white text-xs px-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner />
        </div>
      ) : feedbackList.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#121212] border border-white/[0.08] text-center">
          <MessageSquare className="w-8 h-8 text-gray-500 mx-auto mb-2 opacity-50" />
          <p className="text-sm font-medium text-gray-300">No feedback or inquiries found</p>
          <p className="text-xs text-gray-500 mt-1">Try adjusting your type or status filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {feedbackList.map((item) => {
            const authorName = item.user?.name || item.name || 'Anonymous';
            const authorEmail = item.user?.email || item.email;
            const isResolved = item.status === 'resolved';
            const rating = item.rating || 5;

            return (
              <div
                key={item._id}
                className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08] flex flex-col sm:flex-row items-start justify-between gap-6"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white/5 text-[#49f264] border border-white/10">
                      {item.type || 'expo'}
                    </span>
                    {item.type !== 'contact' && (
                      <div className="flex items-center gap-1 text-[#F59E0B]">
                        {[...Array(Math.max(1, Math.min(5, rating)))].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                        <span className="text-xs font-bold text-white font-mono ml-1">{rating}.0 / 5.0</span>
                      </div>
                    )}
                    {item.expo?.title && (
                      <span className="text-xs text-gray-400">• {item.expo.title}</span>
                    )}
                    {item.subject && (
                      <span className="text-xs font-semibold text-white">• {item.subject}</span>
                    )}
                  </div>

                  <p className="text-sm text-gray-300 leading-relaxed mb-3">
                    {item.review || item.comment || 'No comment provided.'}
                  </p>

                  {(item.adminResponse || item.response) && (
                    <div className="mb-3 p-3 rounded-xl bg-[#181818] border border-white/[0.08] text-xs text-gray-300">
                      <span className="text-[#49f264] font-semibold">Admin Response: </span>
                      {item.adminResponse || item.response}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
                    <User className="w-3.5 h-3.5 text-[#49f264]" />
                    <span className="font-semibold text-white">{authorName}</span>
                    {authorEmail && <span className="text-gray-500">({authorEmail})</span>}
                    <span>• {formatDate(item.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                  {isResolved ? (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-4 h-4" /> Resolved
                      </span>
                      <Button variant="ghost" size="sm" onClick={() => openRespondModal(item)}>
                        Edit Reply
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs text-amber-400 font-semibold">
                        <Clock className="w-3.5 h-3.5" /> Open
                      </span>
                      <Button variant="primary" size="sm" onClick={() => openRespondModal(item)}>
                        Reply / Resolve
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reply / Resolve Modal */}
      {selectedItem && (
        <Modal
          isOpen={!!selectedItem}
          onClose={() => setSelectedItem(null)}
          title="Respond to Feedback"
          subtitle={selectedItem.subject || selectedItem.expo?.title || 'Feedback Entry'}
        >
          <form onSubmit={handleRespondSubmit} className="space-y-4 text-xs">
            <div className="p-3 rounded-xl bg-[#181818] border border-white/[0.08] text-gray-300">
              {selectedItem.review || selectedItem.comment}
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Status
              </label>
              <select
                value={responseStatus}
                onChange={(e) => setResponseStatus(e.target.value)}
                className="w-full bg-[#181818] text-white text-xs p-2.5 rounded-xl border border-white/10 outline-none focus:border-[#49f264]"
              >
                <option value="open">Open</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Response Note
              </label>
              <textarea
                rows={4}
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                placeholder="Write a response or resolution note..."
                className="w-full bg-[#181818] text-white text-xs p-3 rounded-xl border border-white/10 outline-none focus:border-[#49f264]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedItem(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Response'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default AdminFeedback;
