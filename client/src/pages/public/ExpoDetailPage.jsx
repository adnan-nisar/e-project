import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Users,
  Building2,
  Clock,
  ArrowRight,
  ArrowUpRight,
  Layers,
  User,
  CheckCircle2,
} from 'lucide-react';
import { expoService } from '../../services/expoService';
import { registrationService } from '../../services/registrationService';
import { applicationService } from '../../services/applicationService';
import { boothService } from '../../services/boothService';
import { sessionService } from '../../services/sessionService';
import { exhibitorService } from '../../services/exhibitorService';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatTime } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const ExpoDetailPage = () => {
  const { expoId, slug } = useParams();
  const identifier = expoId || slug;
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [expo, setExpo] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [booths, setBooths] = useState([]);
  const [exhibitors, setExhibitors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'exhibitors' | 'schedule' | 'floorplan'

  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  const [companyName, setCompanyName] = useState(user?.company || '');
  const [companyDescription, setCompanyDescription] = useState('');
  const [boothPreference, setBoothPreference] = useState('Standard (10x10)');

  useEffect(() => {
    const fetchExpoDetails = async () => {
      setIsLoading(true);
      try {
        const res = await expoService.getExpoByIdOrSlug(identifier);
        const expoData = res?.data?.expo || res?.data || res;
        setExpo(expoData);

        if (expoData?._id) {
          const [sessRes, boothRes, exhRes] = await Promise.allSettled([
            sessionService.getSessionsByExpoId(expoData._id),
            boothService.getFloorPlan(expoData._id),
            exhibitorService.getAllExhibitors({ expoId: expoData._id }),
          ]);

          if (sessRes.status === 'fulfilled') {
            const sData = sessRes.value?.data?.sessions || sessRes.value?.data || [];
            setSessions(Array.isArray(sData) ? sData : []);
          }

          if (boothRes.status === 'fulfilled') {
            const bData = boothRes.value?.data?.booths || boothRes.value?.data || [];
            setBooths(Array.isArray(bData) ? bData : []);
          }

          if (exhRes.status === 'fulfilled') {
            const eData = exhRes.value?.data?.exhibitors || exhRes.value?.data || [];
            setExhibitors(Array.isArray(eData) ? eData : []);
          }
        }
      } catch {
        toast.error('Could not load expo details');
      } finally {
        setIsLoading(false);
      }
    };

    if (identifier) {
      fetchExpoDetails();
    }
  }, [identifier]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'attendee' || !expo?._id) {
      setIsRegistered(false);
      return;
    }
    const checkRegistration = async () => {
      try {
        const res = await registrationService.getMyRegistrations();
        const regs = res?.data || res || [];
        const matched = Array.isArray(regs) && regs.some((r) => {
          const id = r.expo?._id || r.expo;
          return String(id) === String(expo._id) && r.status !== 'cancelled';
        });
        setIsRegistered(matched);
      } catch {
        // Non-blocking
      }
    };
    checkRegistration();
  }, [isAuthenticated, user?.role, expo?._id]);

  const handleRegisterAttendee = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setIsSubmitting(true);
    try {
      await registrationService.registerForExpo(expo._id, {
        ticketType: 'standard',
      });
      setIsRegistered(true);
      toast.success('Registration confirmed! Access pass issued.');
      setIsRegisterModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Registration failed. Please try again.');
      setIsRegisterModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApplyExhibitor = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setIsSubmitting(true);
    try {
      await applicationService.submitApplication({
        expoId: expo._id,
        companyName: companyName || user?.company || `${user?.name}'s Enterprise`,
        description: companyDescription,
        preferredBoothSize: boothPreference,
        boothPreferences: [boothPreference],
      });
      toast.success('Exhibitor application submitted for review!');
      setIsApplyModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Application submission failed.');
      setIsApplyModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-28 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading exhibition details..." />
      </div>
    );
  }

  if (!expo) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-32 text-center px-4">
        <h2 className="text-2xl font-bold text-white mb-2">Expo Not Found</h2>
        <p className="text-[#A0A0A0] mb-6">The requested exhibition could not be found.</p>
        <Link
          to="/explore"
          className="inline-flex items-center px-6 py-2.5 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e]"
        >
          Return to Directory
        </Link>
      </div>
    );
  }

  const venueDisplay =
    typeof expo.venue === 'string'
      ? expo.venue
      : `${expo.venue?.name || 'Convention Center'}${expo.venue?.city ? `, ${expo.venue.city}` : expo.city ? `, ${expo.city}` : ''}${expo.venue?.country ? `, ${expo.venue.country}` : ''}`;

  const registrationCount =
    expo.registrationsCount ?? expo.stats?.attendeeCount ?? expo.attendeeCount ?? 0;
  const exhibitorCount =
    exhibitors.length || expo.exhibitorsCount || expo.stats?.exhibitorCount || 0;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'exhibitors', label: `Exhibitors (${exhibitorCount})` },
    { id: 'schedule', label: `Schedule (${sessions.length})` },
    { id: 'floorplan', label: 'Floor Plan' },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white pt-20 pb-24 selection:bg-[#49f264] selection:text-black">
      {/* Banner */}
      <div className="relative h-[380px] sm:h-[440px] w-full overflow-hidden bg-[#000000]">
        <img
          src={
            expo.coverImage ||
            'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&auto=format&fit=crop&q=85'
          }
          alt={expo.title}
          className="w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-black/40 to-black/30" />

        <div className="absolute bottom-8 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="px-3.5 py-1 text-xs font-semibold rounded-full bg-[#49f264] text-black">
                {expo.category || 'Exhibition'}
              </span>
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-[#121212] text-[#A0A0A0] border border-white/[0.08] capitalize">
                {expo.status || 'published'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight max-w-4xl">
              {expo.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-6 text-sm text-[#A0A0A0]">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#49f264]" />
                {formatDate(expo.startDate)}
                {expo.endDate ? ` – ${formatDate(expo.endDate)}` : ''}
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#49f264]" />
                {venueDisplay}
              </span>
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#49f264]" />
                {registrationCount.toLocaleString()} Registrations
              </span>
              <span className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#49f264]" />
                {exhibitorCount} Exhibitors
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Tabs + Content */}
          <div className="lg:col-span-8">
            {/* Tabbed Navigation */}
            <div className="flex items-center gap-2 border-b border-white/[0.08] pb-4 mb-8 overflow-x-auto no-scrollbar">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-2.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-[#49f264] text-black'
                      : 'bg-[#121212] text-[#A0A0A0] border border-white/[0.08] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="p-8 rounded-2xl bg-[#121212] border border-white/[0.08]">
                  <h2 className="text-xl font-bold text-white mb-4">About This Exhibition</h2>
                  <p className="text-[#A0A0A0] leading-relaxed text-sm sm:text-base whitespace-pre-line">
                    {expo.description ||
                      'Join industry leaders, exhibitors, and attendees for keynotes, live product showcases, and B2B networking.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08]">
                    <div className="flex items-center gap-3 mb-3">
                      <User className="w-5 h-5 text-[#49f264]" />
                      <h3 className="text-sm font-semibold text-white">Organizer</h3>
                    </div>
                    <p className="text-base font-semibold text-white">
                      {expo.organizer?.name || expo.organizer?.company || 'EventSphere Verified Host'}
                    </p>
                    {expo.organizer?.email && (
                      <p className="text-xs text-[#A0A0A0] mt-1">{expo.organizer.email}</p>
                    )}
                  </div>

                  <div className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08]">
                    <div className="flex items-center gap-3 mb-3">
                      <Users className="w-5 h-5 text-[#49f264]" />
                      <h3 className="text-sm font-semibold text-white">Key Statistics</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xl font-bold text-white">
                          {registrationCount.toLocaleString()}
                        </p>
                        <p className="text-xs text-[#A0A0A0]">Registered</p>
                      </div>
                      <div>
                        <p className="text-xl font-bold text-white">
                          {expo.maxAttendees ? expo.maxAttendees.toLocaleString() : 'Unlimited'}
                        </p>
                        <p className="text-xs text-[#A0A0A0]">Capacity</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* EXHIBITORS TAB */}
            {activeTab === 'exhibitors' && (
              <div>
                {exhibitors.length === 0 ? (
                  <div className="p-12 rounded-2xl bg-[#121212] border border-white/[0.08] text-center">
                    <Building2 className="w-10 h-10 text-[#666666] mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-white mb-1">
                      No Exhibitors Listed Yet
                    </h3>
                    <p className="text-sm text-[#A0A0A0]">
                      Approved exhibitors for this exhibition will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {exhibitors.map((ex) => (
                      <div
                        key={ex._id}
                        className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08] flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <h3 className="text-lg font-bold text-white">
                              {ex.companyName || ex.name}
                            </h3>
                            {ex.boothNumber && (
                              <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#181818] border border-white/[0.08] text-[#49f264]">
                                {ex.boothNumber}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-[#49f264] mb-2">
                            {ex.industry || 'General'}
                          </p>
                          {ex.description && (
                            <p className="text-sm text-[#A0A0A0] line-clamp-2">{ex.description}</p>
                          )}
                        </div>
                        <Link
                          to={`/exhibitors/${ex._id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#49f264] transition-colors"
                        >
                          <span>View Exhibitor Profile</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SCHEDULE TAB */}
            {activeTab === 'schedule' && (
              <div>
                {sessions.length === 0 ? (
                  <div className="p-12 rounded-2xl bg-[#121212] border border-white/[0.08] text-center">
                    <Clock className="w-10 h-10 text-[#666666] mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-white mb-1">
                      Schedule Coming Soon
                    </h3>
                    <p className="text-sm text-[#A0A0A0]">
                      Keynote sessions and workshops will be published by the organizer shortly.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sessions.map((session) => (
                      <div
                        key={session._id}
                        className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-3 text-xs font-mono text-[#49f264]">
                            <span>
                              {formatTime(session.startTime)}
                              {session.endTime ? ` – ${formatTime(session.endTime)}` : ''}
                            </span>
                            {session.location && (
                              <span className="text-[#A0A0A0]">• {session.location}</span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-white">{session.title}</h3>
                          {session.description && (
                            <p className="text-sm text-[#A0A0A0] line-clamp-2">
                              {session.description}
                            </p>
                          )}
                          {Array.isArray(session.speakers) && session.speakers.length > 0 && (
                            <p className="text-xs text-[#666666]">
                              Speakers:{' '}
                              {session.speakers
                                .map((sp) => (typeof sp === 'string' ? sp : sp.name))
                                .join(', ')}
                            </p>
                          )}
                        </div>
                        {session.capacity && (
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#181818] border border-white/[0.08] text-[#A0A0A0] whitespace-nowrap self-start sm:self-center">
                            {session.capacity} Seats
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* FLOOR PLAN TAB */}
            {activeTab === 'floorplan' && (
              <div className="p-6 sm:p-8 rounded-2xl bg-[#121212] border border-white/[0.08]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-white">Exhibition Floor Plan</h2>
                    <p className="text-xs text-[#A0A0A0] mt-1">
                      Read-only layout of exhibition booths and current availability.
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#A0A0A0]">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#49f264]" /> Available
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" /> Reserved
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-rose-400" /> Occupied
                    </span>
                  </div>
                </div>

                {booths.length === 0 ? (
                  <div className="py-12 text-center bg-[#181818] rounded-xl border border-white/[0.08]">
                    <Layers className="w-8 h-8 text-[#666666] mx-auto mb-3" />
                    <p className="text-sm text-[#A0A0A0]">
                      The floor plan for this exhibition has not been generated yet.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 p-4 bg-[#000000] rounded-xl border border-white/[0.08]">
                    {booths.map((booth) => {
                      const status = booth.status || 'available';
                      const statusStyles =
                        status === 'available'
                          ? 'border-[#49f264]/40 bg-[#49f264]/10 text-[#49f264]'
                          : status === 'reserved'
                          ? 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                          : 'border-rose-500/40 bg-rose-500/10 text-rose-400';

                      return (
                        <div
                          key={booth._id || booth.boothNumber}
                          className={`p-3 rounded-xl border text-center ${statusStyles}`}
                          title={
                            booth.exhibitorName
                              ? `${booth.boothNumber} — ${booth.exhibitorName}`
                              : `${booth.boothNumber} (${status})`
                          }
                        >
                          <p className="text-xs font-bold font-mono">{booth.boothNumber}</p>
                          <p className="text-[10px] uppercase mt-0.5 opacity-80">{status}</p>
                          {booth.exhibitorName && (
                            <p className="text-[10px] text-white truncate mt-1">
                              {booth.exhibitorName}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Action Cards */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 sm:p-8 rounded-2xl bg-[#121212] border border-white/[0.08]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#49f264] mb-2">
                For Attendees
              </p>
              <h3 className="text-2xl font-bold text-white mb-2">
                {isRegistered ? 'Pass Confirmed' : 'Register to Attend'}
              </h3>
              <p className="text-sm text-[#A0A0A0] mb-6 leading-relaxed">
                {isRegistered
                  ? 'You are already registered for this exhibition. View your digital pass and schedule in your dashboard.'
                  : 'Get your digital pass for exhibition floor access, speaker sessions, and networking.'}
              </p>
              {isRegistered ? (
                <Link
                  to="/attendee/registrations"
                  className="w-full py-3 px-6 rounded-full text-sm font-semibold text-black bg-[#49f264] hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Registered — View My Pass</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) {
                      navigate('/login');
                      return;
                    }
                    setIsRegisterModalOpen(true);
                  }}
                  className="w-full py-3 px-6 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e] hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2"
                >
                  <span>Register as Attendee</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-[#121212] border border-white/[0.08]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A0A0A0] mb-2">
                For Exhibitors
              </p>
              <h3 className="text-2xl font-bold text-white mb-2">Apply as Exhibitor</h3>
              <p className="text-sm text-[#A0A0A0] mb-6 leading-relaxed">
                Submit your company profile to reserve a booth and showcase your products on the floor.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate('/register');
                    return;
                  }
                  if (user?.role === 'exhibitor') {
                    setIsApplyModalOpen(true);
                  } else {
                    navigate('/exhibitor/browse-expos');
                  }
                }}
                className="w-full py-3 px-6 rounded-full text-sm font-semibold text-white border border-white/30 hover:border-white hover:bg-white/5 transition-colors"
              >
                Apply as Exhibitor
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Attendee Registration Modal */}
      <Modal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        title="Confirm Registration"
        subtitle={expo.title}
      >
        <div className="space-y-4">
          <p className="text-sm text-[#A0A0A0]">
            Confirm your attendee registration for {expo.title}. Your pass will be available in your dashboard.
          </p>
          <div className="p-4 rounded-xl bg-[#181818] border border-white/[0.08] space-y-2 text-xs text-[#A0A0A0]">
            <p className="flex justify-between">
              <span>Event:</span> <strong className="text-white">{expo.title}</strong>
            </p>
            <p className="flex justify-between">
              <span>Dates:</span> <strong className="text-white">{formatDate(expo.startDate)}</strong>
            </p>
            <p className="flex justify-between">
              <span>Pass Type:</span> <strong className="text-[#49f264]">General Admission</strong>
            </p>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setIsRegisterModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" isLoading={isSubmitting} onClick={handleRegisterAttendee}>
              Confirm Registration
            </Button>
          </div>
        </div>
      </Modal>

      {/* Exhibitor Application Modal */}
      <Modal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title="Exhibitor Application"
        subtitle={expo.title}
      >
        <form onSubmit={handleApplyExhibitor} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#A0A0A0] mb-2">
              Company Name
            </label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Apex Robotics Inc"
              className="w-full bg-[#181818] text-white text-sm rounded-xl border border-white/[0.08] p-3.5 outline-none focus:border-[#49f264]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#A0A0A0] mb-2">
              Preferred Booth Size
            </label>
            <select
              value={boothPreference}
              onChange={(e) => setBoothPreference(e.target.value)}
              className="w-full bg-[#181818] text-white text-sm rounded-xl border border-white/[0.08] p-3.5 outline-none focus:border-[#49f264]"
            >
              <option value="Standard (10x10)">Standard Booth (10ft x 10ft)</option>
              <option value="Medium (10x20)">Medium Double (10ft x 20ft)</option>
              <option value="Large (20x20)">Large Island (20ft x 20ft)</option>
              <option value="Premium Pavilion">Executive Pavilion (30ft x 30ft)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#A0A0A0] mb-2">
              Company &amp; Product Summary
            </label>
            <textarea
              rows={3}
              required
              value={companyDescription}
              onChange={(e) => setCompanyDescription(e.target.value)}
              placeholder="Describe what products or solutions you plan to showcase..."
              className="w-full bg-[#181818] text-white text-sm rounded-xl border border-white/[0.08] p-3.5 outline-none focus:border-[#49f264] resize-none"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setIsApplyModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Submit Application
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExpoDetailPage;
