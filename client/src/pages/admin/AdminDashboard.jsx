import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Users,
  Building2,
  Grid3X3,
  TrendingUp,
  ArrowUpRight,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  UserCheck,
  Ticket,
  Shield,
  Briefcase
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { StatCard } from '../../components/common/Card';
import ProfileAvatar from '../../components/common/ProfileAvatar';
import api from '../../services/api';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';

const CATEGORY_COLORS = ['#49f264', '#38bdf8', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6'];

export const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrganizers: 0,
    totalExhibitors: 0,
    totalAttendees: 0,
    totalExpos: 0,
    totalRegistrations: 0,
    pendingApplications: 0,
    availableBooths: 0,
    registrationTrends: [],
    categoryDistribution: [],
  });
  const [applications, setApplications] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAdminDashboard = async () => {
      try {
        setIsLoading(true);
        const res = await api.get('/admin/dashboard');
        const data = res?.data || res;
        if (data?.stats) {
          const rawTrends = data.stats.registrationTrends || data.registrationTrends || [];
          const rawCats = data.stats.categoryDistribution || data.categoryDistribution || [];
          setStats({
            ...data.stats,
            registrationTrends: Array.isArray(rawTrends)
              ? rawTrends.map((item) => ({
                  name: item.name || item.date || item.month || item._id || '',
                  attendees: item.attendees ?? item.registrations ?? item.count ?? 0,
                  exhibitors: item.exhibitors ?? 0,
                }))
              : [],
            categoryDistribution: Array.isArray(rawCats)
              ? rawCats.map((cat, idx) => ({
                  name: cat.name || cat._id || 'Other',
                  value: cat.value ?? cat.count ?? 0,
                  color: cat.color || CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                }))
              : [],
          });
        }
        const pendingList = Array.isArray(data?.pendingApplicationsList)
          ? data.pendingApplicationsList
          : Array.isArray(data?.pendingApplications)
          ? data.pendingApplications
          : [];
        setApplications(pendingList);
        if (Array.isArray(data?.recentUsers)) {
          setRecentUsers(data.recentUsers);
        }
        if (Array.isArray(data?.recentActivity)) {
          setRecentActivity(data.recentActivity);
        }
      } catch {
        // Keep zeroed state on failure
      } finally {
        setIsLoading(false);
      }
    };
    fetchAdminDashboard();
  }, []);

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Platform Command Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Administrator Overview
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-xl">
            Complete platform-level telemetry across expos, registered delegates, enterprise exhibitors, and spatial booth allocations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/admin/expos">
            <Button variant="primary" size="md">
              Create New Expo
            </Button>
          </Link>
          <Link to="/admin/users">
            <Button variant="secondary" size="md">
              Manage Users
            </Button>
          </Link>
        </div>
      </div>

      {/* 8 Platform Overview Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Total Platform Users"
          value={stats.totalUsers}
          icon={Users}
          color="lime"
        />
        <StatCard
          title="Total Organizers"
          value={stats.totalOrganizers}
          icon={Shield}
          color="amber"
        />
        <StatCard
          title="Total Exhibitors"
          value={stats.totalExhibitors}
          icon={Building2}
          color="neon"
        />
        <StatCard
          title="Total Attendees"
          value={stats.totalAttendees}
          icon={UserCheck}
          color="lime"
        />
        <StatCard
          title="Total Expos"
          value={stats.totalExpos}
          icon={Calendar}
          color="violet"
        />
        <StatCard
          title="Total Registrations"
          value={stats.totalRegistrations}
          icon={Ticket}
          color="neon"
        />
        <StatCard
          title="Pending Applications"
          value={stats.pendingApplications}
          icon={Clock}
          color="rose"
        />
        <StatCard
          title="Available Booths"
          value={stats.availableBooths}
          icon={Grid3X3}
          color="lime"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Registration Trends Chart */}
        <div className="lg:col-span-8 p-6 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Registration Trends</h3>
              <p className="text-xs text-gray-400">Monthly attendee & exhibitor growth</p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-[#49f264]/10 text-[#49f264] border border-[#49f264]/30 font-bold">
              Live Telemetry
            </span>
          </div>

          <div className="h-72 w-full">
            {isLoading ? (
              <div className="h-full flex items-center justify-center">
                <LoadingSpinner />
              </div>
            ) : stats.registrationTrends.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500">
                <TrendingUp className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm font-medium text-gray-400">No registration trend data yet</p>
                <p className="text-xs text-gray-500 mt-1">Trends will appear as attendees and exhibitors register.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.registrationTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222222" vertical={false} />
                  <XAxis dataKey="name" stroke="#6B7280" fontSize={11} tickLine={false} />
                  <YAxis stroke="#6B7280" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#181818',
                      borderColor: '#49f264',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="attendees" fill="#49f264" radius={[6, 6, 0, 0]} name="Attendees" />
                  <Bar dataKey="exhibitors" fill="#F59E0B" radius={[6, 6, 0, 0]} name="Exhibitors" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Expo Categories Breakdown */}
        <div className="lg:col-span-4 p-6 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Industry Distribution</h3>
            <p className="text-xs text-gray-400 mb-4">Active expos across key sectors</p>

            <div className="h-52 w-full flex items-center justify-center">
              {isLoading ? (
                <LoadingSpinner />
              ) : stats.categoryDistribution.length === 0 ? (
                <div className="text-center text-gray-500">
                  <Calendar className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-xs text-gray-400">No category data available yet</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.categoryDistribution}
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {stats.categoryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#181818',
                        borderColor: '#333333',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {stats.categoryDistribution.length > 0 && (
            <div className="grid grid-cols-2 gap-2 pt-4 border-t border-white/10 text-xs">
              {stats.categoryDistribution.map((cat) => (
                <div key={cat.name} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="text-gray-300 truncate">{cat.name}</span>
                  <span className="text-gray-500 font-mono">({cat.value}%)</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Applications & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Applications Table */}
        <div className="lg:col-span-8 p-6 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Pending Exhibitor Applications</h3>
              <p className="text-xs text-gray-400">Applications awaiting committee review</p>
            </div>
            <Link to="/admin/applications">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                View All
              </Button>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
                  <th className="pb-3 pl-2">Company</th>
                  <th className="pb-3">Expo Target</th>
                  <th className="pb-3">Applicant</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right pr-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-500">
                      No applications currently awaiting review.
                    </td>
                  </tr>
                ) : (
                  applications.map((app) => (
                    <tr key={app._id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3.5 pl-2 font-bold text-white">
                        {app.exhibitor?.companyName || app.companyName || 'Exhibitor Company'}
                      </td>
                      <td className="py-3.5 text-gray-300">{app.expo?.title || 'Global Tech Summit'}</td>
                      <td className="py-3.5 text-gray-400">{app.user?.name || 'Applicant'}</td>
                      <td className="py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${getStatusBadgeClass(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right pr-2">
                        <Link
                          to="/admin/applications"
                          className="text-[#49f264] hover:underline font-bold"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="lg:col-span-4 p-6 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark">
          <h3 className="text-lg font-bold text-white mb-1">Live Audit Feed</h3>
          <p className="text-xs text-gray-400 mb-6">Platform events & operational logs</p>

          <div className="space-y-4">
            {recentActivity.length === 0 ? (
              <div className="py-8 text-center text-xs text-gray-500">
                No recent activity records.
              </div>
            ) : (
              recentActivity.map((item, idx) => (
                <div key={item._id || idx} className="flex items-start gap-3 text-xs">
                  <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-[#49f264] mt-0.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white truncate">{item.action?.replace(/_/g, ' ')}</p>
                    <p className="text-gray-400 text-[11px] truncate">
                      {item.user?.name || 'System Operator'} • {item.entityType}
                    </p>
                    <span className="text-[10px] text-gray-500 font-mono">
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Users Section */}
      <div className="p-6 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-white">Recently Registered Platform Users</h3>
            <p className="text-xs text-gray-400">Newly onboarded delegates, organizers, and exhibitors</p>
          </div>
          <Link to="/admin/users">
            <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              View User Directory
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentUsers.map((u) => (
            <div key={u._id} className="p-4 rounded-2xl bg-[#181818] border border-white/5 flex items-center gap-3">
              <ProfileAvatar user={u} size="md" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">{u.name}</p>
                <p className="text-[11px] text-gray-400 truncate">{u.email}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white/5 text-[#49f264] border border-white/10">
                  {u.role}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
