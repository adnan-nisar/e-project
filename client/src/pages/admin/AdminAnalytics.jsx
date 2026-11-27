import React, { useState, useEffect, useCallback } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Download, TrendingUp, Grid3X3, Bookmark } from 'lucide-react';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';

const RANGE_TO_DAYS = {
  '30d': 30,
  '6m': 180,
  '1y': 365,
};

export const AdminAnalytics = () => {
  const [timeRange, setTimeRange] = useState('6m');
  const [isLoading, setIsLoading] = useState(true);
  const [dashboard, setDashboard] = useState({
    totalExpos: 0,
    publishedExpos: 0,
    totalExhibitors: 0,
    totalAttendees: 0,
    totalBooths: 0,
    occupiedBooths: 0,
    occupancyRate: 0,
    totalRegistrations: 0,
  });
  const [registrationTrends, setRegistrationTrends] = useState([]);
  const [boothOccupancy, setBoothOccupancy] = useState([]);
  const [sessionPopularity, setSessionPopularity] = useState([]);

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    const days = RANGE_TO_DAYS[timeRange] || 180;
    try {
      const [dashRes, trendsRes, boothsRes, sessionsRes] = await Promise.allSettled([
        api.get('/analytics/dashboard'),
        api.get('/analytics/registration-trends', { params: { days } }),
        api.get('/analytics/booth-occupancy'),
        api.get('/analytics/session-popularity'),
      ]);

      if (dashRes.status === 'fulfilled') {
        const d = dashRes.value?.data || dashRes.value;
        if (d) setDashboard((prev) => ({ ...prev, ...d }));
      }
      if (trendsRes.status === 'fulfilled') {
        const t = trendsRes.value?.data || trendsRes.value;
        setRegistrationTrends(Array.isArray(t) ? t : []);
      }
      if (boothsRes.status === 'fulfilled') {
        const b = boothsRes.value?.data || boothsRes.value;
        setBoothOccupancy(Array.isArray(b) ? b : []);
      }
      if (sessionsRes.status === 'fulfilled') {
        const s = sessionsRes.value?.data || sessionsRes.value;
        setSessionPopularity(Array.isArray(s) ? s : []);
      }
    } catch {
      toast.error('Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handleExport = () => {
    const escapeCsv = (val) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = [
      ['Section', 'Metric / Label', 'Value 1', 'Value 2', 'Value 3'],
      ['Overview', 'Total Expos', dashboard.totalExpos, 'Published', dashboard.publishedExpos],
      ['Overview', 'Total Exhibitors', dashboard.totalExhibitors, 'Total Attendees', dashboard.totalAttendees],
      ['Overview', 'Total Registrations', dashboard.totalRegistrations, '', ''],
      ['Overview', 'Booth Occupancy Rate (%)', dashboard.occupancyRate, `${dashboard.occupiedBooths} occupied`, `${dashboard.totalBooths} total`],
      [],
      ['Registration Trends', 'Date', 'Registrations', '', ''],
      ...registrationTrends.map((r) => ['Registration Trends', r.date, r.registrations, '', '']),
      [],
      ['Booth Occupancy', 'Expo', 'Occupied', 'Total', 'Occupancy Rate (%)'],
      ...boothOccupancy.map((b) => ['Booth Occupancy', b.title, b.occupied, b.total, b.occupancyRate]),
      [],
      ['Session Popularity', 'Session', 'Category', 'Bookmarks', ''],
      ...sessionPopularity.map((s) => ['Session Popularity', s.title, s.category || '', s.bookmarkCount, '']),
    ];

    const csvContent = rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `eventsphere-analytics-${timeRange}-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Analytics CSV report downloaded.');
  };

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">Executive Analytics & Telemetry</h2>
          <p className="text-xs text-gray-400">Registration velocity, hall occupancy, and session engagement metrics</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="bg-[#181818] text-white text-xs px-4 py-2.5 rounded-2xl border border-white/10 outline-none focus:border-[#49f264]"
          >
            <option value="30d">Last 30 Days</option>
            <option value="6m">Last 6 Months</option>
            <option value="1y">Last 12 Months</option>
          </select>

          <Button
            variant="secondary"
            size="md"
            onClick={handleExport}
            leftIcon={<Download className="w-4 h-4" />}
          >
            Export Report
          </Button>
        </div>
      </div>

      {/* Top High-level KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08]">
          <span className="text-xs text-gray-400 font-medium">Total Expos</span>
          <p className="text-3xl font-black text-white mt-2">{dashboard.totalExpos}</p>
          <span className="text-[11px] text-[#49f264] font-semibold mt-1 inline-block">
            {dashboard.publishedExpos} published
          </span>
        </div>
        <div className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08]">
          <span className="text-xs text-gray-400 font-medium">Global Registrations</span>
          <p className="text-3xl font-black text-white mt-2">{dashboard.totalRegistrations}</p>
          <span className="text-[11px] text-gray-400 font-semibold mt-1 inline-block">
            {dashboard.totalAttendees} registered attendees
          </span>
        </div>
        <div className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08]">
          <span className="text-xs text-gray-400 font-medium">Overall Booth Fill Rate</span>
          <p className="text-3xl font-black text-white mt-2">{dashboard.occupancyRate}%</p>
          <span className="text-[11px] text-[#49f264] font-semibold mt-1 inline-block">
            {dashboard.occupiedBooths} / {dashboard.totalBooths} occupied
          </span>
        </div>
        <div className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08]">
          <span className="text-xs text-gray-400 font-medium">Active Exhibitors</span>
          <p className="text-3xl font-black text-white mt-2">{dashboard.totalExhibitors}</p>
          <span className="text-[11px] text-amber-400 font-semibold mt-1 inline-block">
            {sessionPopularity.length} tracked sessions
          </span>
        </div>
      </div>

      {/* Chart 1: Registration Trends Area Chart */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#121212] border border-white/[0.08]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-white">Registration Velocity</h3>
            <p className="text-xs text-gray-400">Daily delegate registrations for selected window</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-[#49f264]">
              <span className="w-3 h-3 rounded-full bg-[#49f264]" /> Registrations
            </span>
          </div>
        </div>

        <div className="h-80 w-full">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : registrationTrends.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500">
              <TrendingUp className="w-8 h-8 mb-2 opacity-40" />
              <p className="text-sm text-gray-400">No registration activity in this time range.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={registrationTrends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorReg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#49f264" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#49f264" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="date" stroke="#6B7280" fontSize={11} tickLine={false} />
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
                <Area
                  type="monotone"
                  dataKey="registrations"
                  stroke="#49f264"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorReg)"
                  name="Registrations"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Chart 2 & 3: Booth Occupancy & Keynote Popularity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Booth Occupancy Bar Chart */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#121212] border border-white/[0.08]">
          <h3 className="text-lg font-bold text-white mb-1">Booth Occupancy by Expo</h3>
          <p className="text-xs text-gray-400 mb-6">Occupied vs total booth capacity</p>

          <div className="h-72 w-full">
            {isLoading ? (
              <div className="h-full flex items-center justify-center">
                <LoadingSpinner />
              </div>
            ) : boothOccupancy.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <Grid3X3 className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm text-gray-400">No booth occupancy data available.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={boothOccupancy} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                  <XAxis dataKey="title" stroke="#6B7280" fontSize={10} tickLine={false} />
                  <YAxis stroke="#6B7280" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#181818',
                      borderColor: '#1F2937',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="total" fill="#1F2937" radius={[4, 4, 0, 0]} name="Total Booths" />
                  <Bar dataKey="occupied" fill="#F59E0B" radius={[4, 4, 0, 0]} name="Occupied" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Keynote Session Popularity */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#121212] border border-white/[0.08]">
          <h3 className="text-lg font-bold text-white mb-1">Session Popularity & Bookmarks</h3>
          <p className="text-xs text-gray-400 mb-6">Top sessions by attendee bookmarks</p>

          <div className="h-72 w-full">
            {isLoading ? (
              <div className="h-full flex items-center justify-center">
                <LoadingSpinner />
              </div>
            ) : sessionPopularity.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <Bookmark className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm text-gray-400">No session bookmark data available yet.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sessionPopularity}
                  layout="vertical"
                  margin={{ top: 10, right: 20, left: 40, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" horizontal={false} />
                  <XAxis type="number" stroke="#6B7280" fontSize={11} tickLine={false} />
                  <YAxis dataKey="title" type="category" stroke="#6B7280" fontSize={10} tickLine={false} width={110} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#181818',
                      borderColor: '#1F2937',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="bookmarkCount" fill="#49f264" radius={[0, 6, 6, 0]} name="Bookmarks" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
