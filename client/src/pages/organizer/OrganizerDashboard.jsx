import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Building2,
  Users,
  Grid3X3,
  Clock,
  ArrowRight,
  Plus,
  MapPin,
  Sparkles,
  DollarSign,
  AlertCircle,
  RefreshCw,
  Activity,
  CheckCircle2,
  XCircle,
  ClipboardList
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { StatCard } from '../../components/common/Card';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { formatDate, formatCurrency, getStatusBadgeClass } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';

export const OrganizerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalExpos: 0,
    activeExpos: 0,
    totalRegistrations: 0,
    pendingApplications: 0,
    totalExhibitors: 0,
    revenue: 0
  });
  const [myExpos, setMyExpos] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrganizerData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [exposRes, analyticsRes, appsRes] = await Promise.allSettled([
        api.get('/dashboard/organizer/expos'),
        api.get('/dashboard/organizer/analytics'),
        api.get('/dashboard/organizer/applications')
      ]);

      let exposList = [];
      if (exposRes.status === 'fulfilled') {
        const raw = exposRes.value?.data || exposRes.value;
        exposList = Array.isArray(raw) ? raw : raw?.expos || raw?.data || [];
      }

      let analyticsData = {};
      if (analyticsRes.status === 'fulfilled') {
        analyticsData = analyticsRes.value?.data || analyticsRes.value || {};
      }

      let appsList = [];
      if (appsRes.status === 'fulfilled') {
        const rawApps = appsRes.value?.data || appsRes.value;
        appsList = Array.isArray(rawApps) ? rawApps : rawApps?.applications || rawApps?.data || [];
      }

      if (
        exposRes.status === 'rejected' &&
        analyticsRes.status === 'rejected' &&
        appsRes.status === 'rejected'
      ) {
        throw new Error('Unable to load organizer dashboard data. Please try again.');
      }

      setMyExpos(exposList);
      setRecentApplications(appsList.slice(0, 6));

      // Compute KPIs from live responses
      const activeCount = exposList.filter((e) =>
        ['published', 'ongoing', 'upcoming'].includes((e.status || '').toLowerCase())
      ).length;

      const totalRegs =
        analyticsData.totalRegistrations ??
        exposList.reduce((sum, e) => sum + (e.registrationsCount ?? e.stats?.attendeeCount ?? 0), 0);

      const totalExh =
        analyticsData.totalExhibitors ??
        exposList.reduce((sum, e) => sum + (e.exhibitorsCount ?? e.stats?.exhibitorCount ?? 0), 0);

      const pendingApps =
        analyticsData.pendingApplications ??
        appsList.filter((a) => a.status === 'pending').length;

      const totalRevenue =
        analyticsData.totalRevenue ??
        analyticsData.revenue ??
        exposList.reduce(
          (sum, e) =>
            sum + (e.revenue ?? (e.ticketPrice || 0) * (e.registrationsCount ?? e.stats?.attendeeCount ?? 0)),
          0
        );

      setStats({
        totalExpos: analyticsData.totalExpos ?? exposList.length,
        activeExpos: analyticsData.activeExpos ?? activeCount,
        totalRegistrations: totalRegs,
        pendingApplications: pendingApps,
        totalExhibitors: totalExh,
        revenue: totalRevenue
      });

      const rawTrend =
        analyticsData.registrationTrend ||
        analyticsData.trend ||
        analyticsData.dailyRegistrations ||
        [];

      const formattedTrend = Array.isArray(rawTrend)
        ? rawTrend.map((item) => ({
            date: item.date || item._id || item.label || '',
            registrations: item.count ?? item.registrations ?? item.value ?? 0
          }))
        : [];
      setTrendData(formattedTrend);
    } catch (err) {
      setError(err.message || 'Failed to load organizer dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizerData();
  }, []);

  const upcomingExpos = myExpos.filter(
    (e) => !['completed', 'cancelled'].includes((e.status || '').toLowerCase())
  );

  const activityFeed = recentApplications.map((app) => ({
    id: app._id,
    title: app.exhibitor?.companyName || app.companyName || app.user?.name || 'Exhibitor',
    subtitle: `Applied to ${app.expo?.title || app.expoTitle || 'Exhibition'}`,
    status: app.status || 'pending',
    time: app.createdAt || app.appliedDate
  }));

  if (isLoading) {
    return (
      <div className="space-y-8 pb-12">
        <div className="h-36 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 h-80 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          <div className="lg:col-span-4 h-80 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8 pb-12"
    >
      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-rose-400 text-xs font-medium">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchOrganizerData}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="p-8 rounded-3xl bg-[#121212] border border-white/[0.08] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Organizer Command Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Organizer'}
          </h1>
          <p className="text-xs sm:text-sm text-[#A0A0A0] mt-1 max-w-xl">
            Monitor exhibition performance, track 30-day registration velocity, and manage floor plans and schedules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/organizer/expos">
            <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />}>
              Create Expo
            </Button>
          </Link>
          <Link to="/organizer/applications">
            <Button variant="secondary" size="md" leftIcon={<ClipboardList className="w-4 h-4" />}>
              View Applications
            </Button>
          </Link>
          <Link to="/organizer/schedule">
            <Button variant="secondary" size="md" leftIcon={<Clock className="w-4 h-4" />}>
              Manage Schedule
            </Button>
          </Link>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard title="Total Expos" value={stats.totalExpos} icon={Calendar} color="lime" />
        <StatCard title="Active Expos" value={stats.activeExpos} icon={Sparkles} color="neon" />
        <StatCard title="Total Registrations" value={stats.totalRegistrations} icon={Users} color="lime" />
        <StatCard title="Pending Applications" value={stats.pendingApplications} icon={Clock} color="amber" />
        <StatCard title="Total Exhibitors" value={stats.totalExhibitors} icon={Building2} color="neon" />
        <StatCard
          title="Revenue"
          value={formatCurrency(stats.revenue)}
          icon={DollarSign}
          color="lime"
        />
      </div>

      {/* Chart + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Registration Trend Bar Chart (Last 30 Days) */}
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Registration Trend (Last 30 Days)</h3>
              <p className="text-xs text-[#A0A0A0]">Daily attendee registrations across your expos</p>
            </div>
            <span className="text-xs font-mono text-[#49f264] bg-[#49f264]/10 border border-[#49f264]/20 px-3 py-1 rounded-full">
              30D Window
            </span>
          </div>

          {trendData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center rounded-2xl bg-[#181818] border border-white/[0.08] text-center p-6">
              <Activity className="w-8 h-8 text-[#666666] mb-2" />
              <p className="text-sm font-semibold text-white">No registration trend data yet</p>
              <p className="text-xs text-[#666666] mt-1">
                Registration bars will appear here as attendees register for your published expos.
              </p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#666666"
                    tick={{ fill: '#A0A0A0', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#666666"
                    tick={{ fill: '#A0A0A0', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    contentStyle={{
                      backgroundColor: '#181818',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '12px',
                      color: '#FFFFFF',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="registrations" fill="#49f264" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Quick Actions & Recent Activity */}
        <div className="lg:col-span-4 p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08] flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Quick Actions</h3>
            <p className="text-xs text-[#A0A0A0] mb-5">Direct operational shortcuts</p>

            <div className="space-y-2.5">
              <Link
                to="/organizer/expos"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#181818] hover:bg-white/5 border border-white/[0.08] transition-colors text-xs font-semibold text-white"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#49f264]/10 text-[#49f264]">
                    <Plus className="w-4 h-4" />
                  </div>
                  <span>Create Expo</span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#666666]" />
              </Link>

              <Link
                to="/organizer/applications"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#181818] hover:bg-white/5 border border-white/[0.08] transition-colors text-xs font-semibold text-white"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                    <ClipboardList className="w-4 h-4" />
                  </div>
                  <span>View Applications</span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#666666]" />
              </Link>

              <Link
                to="/organizer/schedule"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#181818] hover:bg-white/5 border border-white/[0.08] transition-colors text-xs font-semibold text-white"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#49f264]/10 text-[#49f264]">
                    <Clock className="w-4 h-4" />
                  </div>
                  <span>Manage Schedule</span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#666666]" />
              </Link>

              <Link
                to="/organizer/floorplan"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#181818] hover:bg-white/5 border border-white/[0.08] transition-colors text-xs font-semibold text-white"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white/5 text-white">
                    <Grid3X3 className="w-4 h-4" />
                  </div>
                  <span>Floor Plan Grid</span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#666666]" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Expos + Recent Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Upcoming Expos List */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Upcoming Expos</h3>
              <p className="text-xs text-[#A0A0A0]">Your scheduled and active exhibitions</p>
            </div>
            <Link to="/organizer/expos">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Manage All
              </Button>
            </Link>
          </div>

          <div className="space-y-3">
            {upcomingExpos.length === 0 ? (
              <div className="py-12 text-center text-[#666666] text-xs rounded-2xl bg-[#181818] border border-white/[0.08]">
                No upcoming expos found. Create an expo to get started.
              </div>
            ) : (
              upcomingExpos.slice(0, 5).map((expo) => (
                <div
                  key={expo._id}
                  className="p-4 rounded-2xl bg-[#181818] border border-white/[0.08] hover:border-white/20 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#49f264]">
                        {expo.category || 'Exhibition'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${getStatusBadgeClass(
                          expo.status
                        )}`}
                      >
                        {expo.status || 'draft'}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white truncate">{expo.title}</h4>
                    <p className="text-xs text-[#A0A0A0] mt-1 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#666666]" />
                        {expo.venue?.name || expo.venue?.city || expo.city || 'TBA'}
                      </span>
                      <span className="text-[#666666]">|</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#666666]" />
                        {formatDate(expo.startDate)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Link to={`/organizer/floorplan?expo=${expo._id}`}>
                      <Button variant="secondary" size="sm" className="text-xs">
                        Floor Plan
                      </Button>
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Recent Activity</h3>
              <p className="text-xs text-[#A0A0A0]">Latest exhibitor application updates</p>
            </div>
            <Link to="/organizer/applications">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                View All
              </Button>
            </Link>
          </div>

          <div className="space-y-3">
            {activityFeed.length === 0 ? (
              <div className="py-12 text-center text-[#666666] text-xs rounded-2xl bg-[#181818] border border-white/[0.08]">
                No recent activity recorded yet.
              </div>
            ) : (
              activityFeed.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-[#181818] border border-white/[0.08] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-xl bg-white/5 flex-shrink-0">
                      {item.status === 'approved' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#49f264]" />
                      ) : item.status === 'rejected' ? (
                        <XCircle className="w-4 h-4 text-rose-400" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{item.title}</p>
                      <p className="text-[11px] text-[#A0A0A0] truncate">{item.subtitle}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${getStatusBadgeClass(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                    <p className="text-[10px] text-[#666666] mt-1">{formatDate(item.time)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default OrganizerDashboard;
