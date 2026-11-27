import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Building2,
  Grid3X3,
  Package,
  ArrowRight,
  CheckCircle2,
  Clock,
  XCircle,
  FileCheck2,
  MapPin,
  Calendar,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { StatCard } from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';

const STEPPER_STEPS = ['Submitted', 'Under Review', 'Decision'];

const getStepperState = (status) => {
  const s = (status || 'pending').toLowerCase();
  if (s === 'approved') return { step: 3, decision: 'approved' };
  if (s === 'rejected') return { step: 3, decision: 'rejected' };
  if (s === 'under_review' || s === 'reviewing') return { step: 2, decision: null };
  return { step: 1, decision: null };
};

export const ExhibitorDashboard = () => {
  const { user } = useAuth();
  const [exhibitor, setExhibitor] = useState(null);
  const [applications, setApplications] = useState([]);
  const [booths, setBooths] = useState([]);
  const [upcomingExposCount, setUpcomingExposCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [meRes, appsRes, boothRes, exposRes] = await Promise.allSettled([
        api.get('/exhibitors/me'),
        api.get('/exhibitors/me/applications').catch(() => api.get('/applications/my')),
        api.get('/exhibitors/me/booth'),
        api.get('/expos?status=published'),
      ]);

      if (meRes.status === 'fulfilled') {
        const profile = meRes.value?.data || meRes.value;
        if (profile && profile._id) setExhibitor(profile);
      }

      if (appsRes.status === 'fulfilled') {
        const raw = appsRes.value?.data?.applications || appsRes.value?.data || appsRes.value || [];
        setApplications(Array.isArray(raw) ? raw : []);
      }

      if (boothRes.status === 'fulfilled') {
        const rawBooth = boothRes.value?.data || boothRes.value;
        if (Array.isArray(rawBooth)) {
          setBooths(rawBooth);
        } else if (rawBooth && rawBooth._id) {
          setBooths([rawBooth]);
        }
      }

      if (exposRes.status === 'fulfilled') {
        const rawExpos = exposRes.value?.data || exposRes.value || [];
        setUpcomingExposCount(Array.isArray(rawExpos) ? rawExpos.length : 0);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load exhibitor dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const approvedCount = applications.filter((a) => a.status === 'approved').length;
  const productsCount = Array.isArray(exhibitor?.products) ? exhibitor.products.length : 0;
  const assignedBoothCount = booths.length > 0
    ? booths.length
    : applications.filter((a) => a.assignedBooth || a.booth).length;

  const companyTitle = exhibitor?.companyName || user?.company || user?.name || 'Exhibitor Company';
  const latestApp = applications[0] || null;
  const stepper = latestApp ? getStepperState(latestApp.status) : null;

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
            Exhibitor Command Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Welcome, {companyTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[#A0A0A0] mt-1 max-w-xl">
            Manage your exhibition booth spaces, showcase products, and track convention applications in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/exhibitor/browse-expos">
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Apply for Expo
            </Button>
          </Link>
          <Link to="/exhibitor/company">
            <Button variant="secondary" size="md">
              Update Profile
            </Button>
          </Link>
          <Link to="/exhibitor/booth-selection">
            <Button variant="ghost" size="md">
              Manage Booth
            </Button>
          </Link>
        </div>
      </motion.div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs text-rose-300">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </span>
          <button
            type="button"
            onClick={fetchDashboard}
            className="flex items-center gap-1 font-bold text-white hover:text-[#49f264]"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* 5 Exhibitor Overview KPIs */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatCard
            title="My Applications"
            value={applications.length}
            icon={FileCheck2}
            color="lime"
          />
          <StatCard
            title="Approved"
            value={approvedCount}
            icon={CheckCircle2}
            color="neon"
          />
          <StatCard
            title="Assigned Booth"
            value={assignedBoothCount}
            icon={Grid3X3}
            color="amber"
          />
          <StatCard
            title="Products Listed"
            value={productsCount}
            icon={Package}
            color="violet"
          />
          <StatCard
            title="Upcoming Expos"
            value={upcomingExposCount}
            icon={Calendar}
            color="lime"
          />
        </div>
      )}

      {/* Application Status Stepper */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="text-lg font-bold text-white">Application Status Tracker</h3>
            <p className="text-xs text-[#A0A0A0]">
              {latestApp
                ? `Latest submission: ${latestApp.expo?.title || 'Expo Application'}`
                : 'Submit an expo application to track organizer review progress'}
            </p>
          </div>
          {latestApp && (
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase self-start ${getStatusBadgeClass(latestApp.status)}`}>
              {latestApp.status}
            </span>
          )}
        </div>

        {latestApp && stepper ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {STEPPER_STEPS.map((label, idx) => {
              const stepNum = idx + 1;
              const isCompleted = stepper.step >= stepNum;
              const isDecisionRejected = stepNum === 3 && stepper.decision === 'rejected';
              const displayLabel =
                stepNum === 3 && stepper.decision
                  ? stepper.decision === 'approved'
                    ? 'Approved'
                    : 'Rejected'
                  : label;

              return (
                <div
                  key={label}
                  className={`p-4 rounded-2xl border flex items-center gap-3 ${
                    isDecisionRejected
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                      : isCompleted
                      ? 'bg-[#49f264]/10 border-[#49f264]/40 text-white'
                      : 'bg-[#181818] border-white/[0.08] text-[#A0A0A0]'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      isDecisionRejected
                        ? 'bg-rose-500 text-white'
                        : isCompleted
                        ? 'bg-[#49f264] text-black'
                        : 'bg-white/10 text-[#A0A0A0]'
                    }`}
                  >
                    {isDecisionRejected ? (
                      <XCircle className="w-4 h-4" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      stepNum
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold">{displayLabel}</p>
                    <p className="text-[11px] text-[#A0A0A0]">
                      {stepNum === 1
                        ? formatDate(latestApp.createdAt)
                        : stepNum === 2
                        ? 'Committee Evaluation'
                        : stepper.decision
                        ? 'Final Outcome'
                        : 'Awaiting Review'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-[#181818] border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#A0A0A0]">No active applications found. Apply to a published expo to get started.</p>
            <Link to="/exhibitor/browse-expos">
              <Button variant="primary" size="sm">Browse Expos</Button>
            </Link>
          </div>
        )}
      </div>

      {/* Main Two Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Active Booth Allocations */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Assigned & Requested Booths</h3>
              <p className="text-xs text-[#A0A0A0]">Your booth allocations and exhibition contracts</p>
            </div>
            <Link to="/exhibitor/booth-selection">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Floor Plan
              </Button>
            </Link>
          </div>

          <div className="space-y-4">
            {isLoading ? (
              <div className="h-32 rounded-2xl bg-[#181818] animate-pulse" />
            ) : booths.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#181818] border border-white/[0.08] text-center text-xs text-[#A0A0A0]">
                <p>No booth assigned or requested yet.</p>
                <Link to="/exhibitor/booth-selection" className="inline-block mt-3 text-[#49f264] font-bold hover:underline">
                  Open interactive floor plan to request a booth
                </Link>
              </div>
            ) : (
              booths.map((b) => (
                <div key={b._id} className="p-6 rounded-2xl bg-[#181818] border border-white/[0.08] space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-semibold text-[#49f264]">Booth Allocation</span>
                      <h4 className="text-xl font-bold text-white mt-0.5">{b.expo?.title || 'Exhibition Floor'}</h4>
                      <p className="text-xs text-[#A0A0A0] mt-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{b.expo?.venue?.name || b.expo?.venue?.city || 'Exhibition Hall'}</span>
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${getStatusBadgeClass(b.status)}`}>
                      {b.status || 'Assigned'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/[0.08] text-xs">
                    <div>
                      <span className="text-[#A0A0A0] block text-[10px] uppercase">Booth Number</span>
                      <strong className="text-white font-mono text-sm">{b.boothNumber}</strong>
                    </div>
                    <div>
                      <span className="text-[#A0A0A0] block text-[10px] uppercase">Size</span>
                      <strong className="text-white capitalize">{b.size || 'medium'}</strong>
                    </div>
                    <div>
                      <span className="text-[#A0A0A0] block text-[10px] uppercase">Rate</span>
                      <strong className="text-[#49f264] font-mono">${b.price ?? 0} USD</strong>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/exhibitor/products">
              <Button variant="secondary" size="sm">
                Manage Products
              </Button>
            </Link>
            <Link to="/exhibitor/staff">
              <Button variant="ghost" size="sm">
                Manage Booth Staff
              </Button>
            </Link>
          </div>
        </div>

        {/* Applications Status List */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Recent Applications</h3>
              <Link to="/exhibitor/applications" className="text-xs text-[#49f264] hover:underline font-semibold">
                View All
              </Link>
            </div>
            <p className="text-xs text-[#A0A0A0] mb-6">Track status with convention organizers</p>

            <div className="space-y-3">
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 rounded-2xl bg-[#181818] animate-pulse" />
                  ))}
                </div>
              ) : applications.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#A0A0A0]">
                  No applications submitted yet.
                </div>
              ) : (
                applications.slice(0, 4).map((app) => (
                  <div key={app._id} className="p-4 rounded-2xl bg-[#181818] border border-white/[0.08] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{app.expo?.title || 'Expo Application'}</p>
                      <p className="text-[11px] text-[#A0A0A0] mt-0.5">{formatDate(app.createdAt)}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${getStatusBadgeClass(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-white/[0.08] mt-6">
            <Link to="/exhibitor/browse-expos" className="w-full block">
              <Button variant="primary" size="sm" className="w-full">
                Apply to Upcoming Expos
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExhibitorDashboard;
