import React, { useState, useEffect } from 'react';
import { Clock, Users, Trash2, Bookmark, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { formatDate, formatTime } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const BookmarkedSessions = () => {
  const [bookmarked, setBookmarked] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBookmarks = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/sessions/bookmarked');
      const list = res?.data || res || [];
      setBookmarked(Array.isArray(list) ? list : []);
    } catch {
      setBookmarked([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const handleRemove = async (sessionId) => {
    try {
      await api.delete(`/sessions/${sessionId}/bookmark`);
      setBookmarked((prev) =>
        prev.filter((item) => {
          const s = item.session || item;
          return s._id !== sessionId && item._id !== sessionId;
        })
      );
      toast.success('Removed from bookmarks');
    } catch (err) {
      toast.error(err?.message || 'Failed to remove bookmark');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Saved Keynotes
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">Bookmarked Sessions</h2>
          <p className="text-xs text-[#A0A0A0]">Your curated keynote presentations and stage itinerary</p>
        </div>
        <Link to="/attendee/schedule">
          <Button variant="secondary" size="sm">
            Browse Schedule
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : bookmarked.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-[#121212] border border-white/[0.08] p-8">
          <Bookmark className="w-12 h-12 text-[#A0A0A0] mx-auto mb-3" />
          <p className="text-xl font-bold text-white mb-2">No Bookmarked Sessions</p>
          <p className="text-[#A0A0A0] text-xs max-w-sm mx-auto mb-6">
            Browse the event schedule to bookmark keynote talks and presentations for quick access.
          </p>
          <Link to="/attendee/schedule">
            <Button variant="primary" size="sm">
              Explore Schedule
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarked.map((item) => {
            const sess = item.session || item;
            const speakersText = Array.isArray(sess.speakers)
              ? sess.speakers.map((sp) => (typeof sp === 'string' ? sp : sp.name)).join(', ')
              : sess.speaker || 'Featured Speaker';

            return (
              <div
                key={item._id || sess._id}
                className="p-6 rounded-3xl bg-[#121212] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-2xl bg-[#181818] border border-white/[0.08] text-[#49f264] text-center flex-shrink-0 min-w-[84px]">
                    <Clock className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-[11px] font-mono font-bold block">
                      {sess.startTime ? formatTime(sess.startTime) : 'TBA'}
                    </span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {sess.startTime && (
                        <span className="text-[11px] font-semibold text-[#49f264]">
                          {formatDate(sess.startTime)}
                        </span>
                      )}
                      {sess.location && (
                        <span className="text-xs text-[#A0A0A0] flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {sess.location}
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-bold text-white">{sess.title}</h4>
                    <p className="text-xs text-[#A0A0A0] mt-1 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#49f264]" />
                      <span>{speakersText}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemove(sess._id)}
                  className="p-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors self-end sm:self-center"
                  title="Remove bookmark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BookmarkedSessions;
