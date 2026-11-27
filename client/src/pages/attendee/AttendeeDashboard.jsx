import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Ticket,
  Calendar,
  QrCode,
  Building2,
  Bookmark,
  ArrowRight,
  Clock,
  MapPin,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { StatCard } from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatDate, formatTime } from '../../utils/formatters';

export const AttendeeDashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [sessionsCount, setSessionsCount] = useState(0);
  const [appointmentsCount, setAppointmentsCount] = useState(0);
  const [upcomingExpos, setUpcomingExpos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAttendeeDashboard = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [regRes, bmRes, sessRes, apptRes, exposRes] = await Promise.allSettled([
        api.get('/registrations/my'),
        api.get('/sessions/bookmarked'),
        api.get('/sessions/my'),
        api.get('/appointments/my'),
        api.get('/expos?status=published'),
      ]);

      if (regRes.status === 'fulfilled') {
        const list = regRes.value?.data || regRes.value || [];
        setRegistrations(Array.isArray(list) ? list : []);
      }
      if (bmRes.status === 'fulfilled') {
        const list = bmRes.value?.data || bmRes.value || [];
        setBookmarks(Array.isArray(list) ? list : []);
      }
      if (sessRes.status === 'fulfilled') {
        const list = sessRes.value?.data || sessRes.value || [];
        setSessionsCount(Array.isArray(list) ? list.length : 0);
      }
      if (apptRes.status === 'fulfilled') {
        const list = apptRes.value?.data || apptRes.value || [];
        setAppointmentsCount(Array.isArray(list) ? list.length : 0);
      }
      if (exposRes.status === 'fulfilled') {
        const list = exposRes.value?.data || exposRes.value || [];
        setUpcomingExpos(Array.isArray(list) ? list : []);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendeeDashboard();
  }, []);

  const primaryPass = registrations[0] || null;

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="p-8 rounded-3xl bg-[#121212] border border-white/[0.08] flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Attendee Visitor Lounge
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Delegate'}
          </h1>
          <p className="text-xs sm:text-sm text-[#A0A0A0] mt-1 max-w-xl">
            Access your digital event passes, manage your keynote schedule, explore floor plans, and book exhibitor meetings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/attendee/registrations">
            <Button
              variant="primary"
              size="md"
              leftIcon={<QrCode className="w-4 h-4" />}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Digital Pass
            </Button>
          </Link>
          <Link to="/attendee/explore">
            <Button variant="secondary" size="md">
              Explore Expos
            </Button>
          </Link>
        </div>
      </motion.div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs text-rose-300">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </span>
          <button type="button" onClick={fetchAttendeeDashboard} className="font-bold text-white flex items-center gap-1">
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* 5 Attendee Overview KPIs */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatCard title="Registered Expos" value={registrations.length} icon={Ticket} color="lime" />
          <StatCard title="Upcoming Expos" value={upcomingExpos.length} icon={Calendar} color="violet" />
          <StatCard title="Bookmarked" value={bookmarks.length} icon={Bookmark} color="amber" />
          <StatCard title="My Sessions" value={sessionsCount} icon={Clock} color="neon" />
          <StatCard title="Appointments" value={appointmentsCount} icon={Building2} color="lime" />
        </div>
      )}

      {/* Digital Pass Card & Upcoming Expos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Digital Pass Card */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Digital Visitor Pass</h3>
              <p className="text-xs text-[#A0A0A0]">Your verified event entry credential</p>
            </div>
            <Link to="/attendee/registrations">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                All Passes
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="h-44 rounded-2xl bg-[#181818] animate-pulse" />
          ) : primaryPass ? (
            <div className="p-6 rounded-2xl bg-[#181818] border border-white/[0.08] space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-[#49f264]">
                    {primaryPass.expo?.category || 'Exhibition'}
                  </span>
                  <h4 className="text-xl font-bold text-white mt-0.5">
                    {primaryPass.expo?.title || 'Registered Expo'}
                  </h4>
                  <p className="text-xs text-[#A0A0A0] mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{primaryPass.expo?.venue?.name || primaryPass.expo?.venue?.city || 'Main Venue'}</span>
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-[#49f264]/15 text-[#49f264] border border-[#49f264]/30 uppercase">
                  {primaryPass.ticketType || primaryPass.ticketTier || 'General'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/[0.08] text-xs">
                <div>
                  <span className="text-[#A0A0A0] block text-[10px] uppercase">Pass Code</span>
                  <strong className="text-white font-mono text-sm">
                    {primaryPass.registrationCode || primaryPass._id?.slice(-8).toUpperCase()}
                  </strong>
                </div>
                <div>
                  <span className="text-[#A0A0A0] block text-[10px] uppercase">Start Date</span>
                  <strong className="text-white">{formatDate(primaryPass.expo?.startDate)}</strong>
                </div>
                <div>
                  <span className="text-[#A0A0A0] block text-[10px] uppercase">Status</span>
                  <strong className="text-[#49f264] capitalize">{primaryPass.status || 'Confirmed'}</strong>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-[#181818] border border-white/[0.08] text-center text-xs text-[#A0A0A0]">
              <p>You have not registered for any expos yet.</p>
              <Link to="/attendee/explore" className="inline-block mt-3 text-[#49f264] font-bold hover:underline">
                Explore published expos to claim your pass
              </Link>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/attendee/floor-plan">
              <Button variant="secondary" size="sm">Floor Plan</Button>
            </Link>
            <Link to="/attendee/schedule">
              <Button variant="ghost" size="sm">My Schedule</Button>
            </Link>
            <Link to="/attendee/appointments">
              <Button variant="ghost" size="sm">Appointments</Button>
            </Link>
          </div>
        </div>

        {/* Upcoming Expos & Bookmarks */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Upcoming Expos</h3>
              <Link to="/attendee/explore" className="text-xs text-[#49f264] hover:underline font-semibold">
                Explore All
              </Link>
            </div>
            <p className="text-xs text-[#A0A0A0] mb-6">Published exhibitions open for registration</p>

            <div className="space-y-3">
              {isLoading ? (
                [...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 rounded-2xl bg-[#181818] animate-pulse" />
                ))
              ) : upcomingExpos.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#A0A0A0]">
                  No upcoming expos found.
                </div>
              ) : (
                upcomingExpos.slice(0, 3).map((ex) => (
                  <Link
                    key={ex._id}
                    to="/attendee/explore"
                    className="block p-4 rounded-2xl bg-[#181818] border border-white/[0.08] hover:border-[#49f264]/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase text-[#49f264]">{ex.category || 'Expo'}</span>
                      <span className="text-[10px] font-mono text-[#A0A0A0]">{formatDate(ex.startDate)}</span>
                    </div>
                    <h5 className="font-bold text-white text-xs truncate">{ex.title}</h5>
                    <p className="text-[11px] text-[#A0A0A0] mt-0.5 truncate">
                      {ex.venue?.city || ex.city || 'Exhibition Hall'}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-white/[0.08] mt-6">
            <Link to="/attendee/bookmarked" className="w-full block">
              <Button variant="secondary" size="sm" className="w-full">
                View Bookmarked Sessions ({bookmarks.length})
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendeeDashboard;
