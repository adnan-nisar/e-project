import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Calendar, Clock, Star, Users, MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { formatDate, formatTime } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const MySchedule = () => {
  const [viewMode, setViewMode] = useState('my'); // 'my' | 'browse'
  const [mySessions, setMySessions] = useState([]);
  const [expoSessions, setExpoSessions] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
  const [registeredIds, setRegisteredIds] = useState(new Set());
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const loadMyData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [myRes, bmRes, regRes, exposRes] = await Promise.allSettled([
        api.get('/sessions/my'),
        api.get('/sessions/bookmarked'),
        api.get('/registrations/my'),
        api.get('/expos?status=published'),
      ]);

      if (myRes.status === 'fulfilled') {
        const list = myRes.value?.data || myRes.value || [];
        const safe = Array.isArray(list) ? list : [];
        setMySessions(safe);
        setRegisteredIds(new Set(safe.map((s) => s._id || s.session?._id).filter(Boolean)));
      }

      if (bmRes.status === 'fulfilled') {
        const list = bmRes.value?.data || bmRes.value || [];
        const safe = Array.isArray(list) ? list : [];
        setBookmarkedIds(new Set(safe.map((b) => b.session?._id || b._id).filter(Boolean)));
      }

      const expoMap = new Map();
      if (regRes.status === 'fulfilled') {
        const regs = regRes.value?.data || regRes.value || [];
        if (Array.isArray(regs)) {
          regs.forEach((r) => {
            if (r.expo?._id) expoMap.set(r.expo._id, r.expo);
          });
        }
      }
      if (expoMap.size === 0 && exposRes.status === 'fulfilled') {
        const exps = exposRes.value?.data || exposRes.value || [];
        if (Array.isArray(exps)) {
          exps.forEach((e) => expoMap.set(e._id, e));
        }
      }
      const expoList = Array.from(expoMap.values());
      setExpos(expoList);
      if (expoList.length > 0 && !selectedExpoId) {
        setSelectedExpoId(expoList[0]._id);
      }
    } finally {
      setIsLoading(false);
    }
  }, [selectedExpoId]);

  useEffect(() => {
    loadMyData();
  }, [loadMyData]);

  useEffect(() => {
    const fetchExpoSessions = async () => {
      if (!selectedExpoId || viewMode !== 'browse') return;
      setIsLoading(true);
      try {
        const res = await api.get(`/sessions?expoId=${selectedExpoId}`);
        const list = res?.data || res || [];
        setExpoSessions(Array.isArray(list) ? list : []);
      } catch {
        setExpoSessions([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchExpoSessions();
  }, [selectedExpoId, viewMode]);

  const handleToggleRegister = async (sessionId) => {
    const isReg = registeredIds.has(sessionId);
    try {
      if (isReg) {
        await api.delete(`/sessions/${sessionId}/register`);
        toast.success('Cancelled session registration');
      } else {
        await api.post(`/sessions/${sessionId}/register`);
        toast.success('Registered for session');
      }
      await loadMyData();
    } catch (err) {
      toast.error(err?.message || 'Action failed');
    }
  };

  const handleToggleBookmark = async (sessionId) => {
    const isBm = bookmarkedIds.has(sessionId);
    try {
      if (isBm) {
        await api.delete(`/sessions/${sessionId}/bookmark`);
        setBookmarkedIds((prev) => {
          const next = new Set(prev);
          next.delete(sessionId);
          return next;
        });
        toast.success('Removed from bookmarks');
      } else {
        await api.post(`/sessions/${sessionId}/bookmark`);
        setBookmarkedIds((prev) => new Set([...prev, sessionId]));
        toast.success('Session bookmarked');
      }
    } catch (err) {
      toast.error(err?.message || 'Bookmark action failed');
    }
  };

  const groupedByDate = useMemo(() => {
    const source = viewMode === 'my' ? mySessions : expoSessions;
    const groups = {};
    source.forEach((raw) => {
      const s = raw.session || raw;
      const dateKey = s.startTime ? formatDate(s.startTime) : 'Schedule TBA';
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(s);
    });
    return Object.entries(groups);
  }, [viewMode, mySessions, expoSessions]);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Event Itinerary
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">My Schedule & Sessions</h2>
          <p className="text-xs text-[#A0A0A0]">Your registered sessions grouped by date, plus all expo sessions</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('my')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'my'
                ? 'bg-[#49f264] text-black'
                : 'bg-[#121212] text-[#A0A0A0] border border-white/[0.08] hover:text-white'
            }`}
          >
            My Registered ({mySessions.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('browse')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'browse'
                ? 'bg-[#49f264] text-black'
                : 'bg-[#121212] text-[#A0A0A0] border border-white/[0.08] hover:text-white'
            }`}
          >
            Browse Expo Sessions
          </button>
        </div>
      </div>

      {viewMode === 'browse' && expos.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#121212] border border-white/[0.08] flex items-center justify-between gap-4">
          <span className="text-xs font-semibold text-[#A0A0A0]">Select Expo:</span>
          <select
            value={selectedExpoId}
            onChange={(e) => setSelectedExpoId(e.target.value)}
            className="bg-[#181818] text-white text-xs px-4 py-2 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          >
            {expos.map((ex) => (
              <option key={ex._id} value={ex._id}>
                {ex.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : groupedByDate.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-[#121212] border border-white/[0.08] p-8">
          <Calendar className="w-12 h-12 text-[#A0A0A0] mx-auto mb-3" />
          <h3 className="text-xl font-bold text-white mb-2">
            {viewMode === 'my' ? 'No Registered Sessions Yet' : 'No Sessions Scheduled'}
          </h3>
          <p className="text-xs text-[#A0A0A0] max-w-md mx-auto mb-6">
            {viewMode === 'my'
              ? 'Browse expo sessions to register for keynotes and workshops.'
              : 'The organizer has not published sessions for this expo yet.'}
          </p>
          {viewMode === 'my' && (
            <Button variant="primary" size="sm" onClick={() => setViewMode('browse')}>
              Browse Expo Sessions
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {groupedByDate.map(([dateLabel, items]) => (
            <div key={dateLabel} className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#181818] text-[#49f264] border border-[#49f264]/30">
                  {dateLabel}
                </span>
                <div className="flex-1 h-px bg-white/[0.08]" />
              </div>

              <div className="space-y-3 pl-2 sm:pl-4 border-l-2 border-white/[0.08]">
                {items.map((sess) => {
                  const isReg = registeredIds.has(sess._id);
                  const isBm = bookmarkedIds.has(sess._id);
                  const speakersText = Array.isArray(sess.speakers)
                    ? sess.speakers.map((sp) => (typeof sp === 'string' ? sp : sp.name)).join(', ')
                    : sess.speaker || 'Keynote Speaker';

                  return (
                    <div
                      key={sess._id}
                      className="p-6 rounded-3xl bg-[#121212] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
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
                            {sess.location && (
                              <span className="text-[11px] text-[#A0A0A0] flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#49f264]" /> {sess.location}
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

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(sess._id)}
                          className={`p-2.5 rounded-xl border transition-colors ${
                            isBm
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                              : 'bg-[#181818] border-white/[0.08] text-[#A0A0A0] hover:text-white'
                          }`}
                          title={isBm ? 'Remove bookmark' : 'Bookmark session'}
                        >
                          <Star className={`w-4 h-4 ${isBm ? 'fill-current' : ''}`} />
                        </button>
                        <Button
                          variant={isReg ? 'secondary' : 'primary'}
                          size="sm"
                          onClick={() => handleToggleRegister(sess._id)}
                          leftIcon={isReg ? <CheckCircle2 className="w-3.5 h-3.5 text-[#49f264]" /> : null}
                        >
                          {isReg ? 'Registered' : 'Register'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySchedule;
