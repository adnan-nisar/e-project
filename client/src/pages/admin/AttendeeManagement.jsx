import React, { useState, useEffect, useCallback } from 'react';
import { Search, Download, CheckCircle2, Users, XCircle } from 'lucide-react';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { expoService } from '../../services/expoService';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const AttendeeManagement = () => {
  const [registrations, setRegistrations] = useState([]);
  const [expos, setExpos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [mutatingId, setMutatingId] = useState(null);

  const fetchExpos = useCallback(async () => {
    try {
      const res = await expoService.getAllExpos({ limit: 100 });
      const list = res?.data || res;
      setExpos(Array.isArray(list) ? list : []);
    } catch {
      setExpos([]);
    }
  }, []);

  const fetchRegistrations = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (selectedExpoId) params.expoId = selectedExpoId;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await api.get('/registrations', { params });
      const list = res?.data || res;
      setRegistrations(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load attendee registrations');
      setRegistrations([]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedExpoId, searchTerm]);

  useEffect(() => {
    fetchExpos();
  }, [fetchExpos]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRegistrations();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchRegistrations]);

  const handleMarkAttended = async (id) => {
    setMutatingId(id);
    try {
      await api.put(`/registrations/${id}/attend`);
      toast.success('Attendee marked as attended');
      await fetchRegistrations();
    } catch (err) {
      toast.error(err.message || 'Failed to mark attended');
    } finally {
      setMutatingId(null);
    }
  };

  const handleCancelRegistration = async (id) => {
    setMutatingId(id);
    try {
      await api.delete(`/registrations/${id}`);
      toast.success('Registration cancelled');
      await fetchRegistrations();
    } catch (err) {
      toast.error(err.message || 'Failed to cancel registration');
    } finally {
      setMutatingId(null);
    }
  };

  const handleExport = () => {
    if (registrations.length === 0) {
      toast.error('No registrations to export');
      return;
    }
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['Name', 'Email', 'Expo', 'Ticket Tier', 'Status', 'Registered At'],
      ...registrations.map((r) => [
        r.attendee?.name || r.user?.name || r.attendeeName || '',
        r.attendee?.email || r.user?.email || r.attendeeEmail || '',
        r.expo?.title || '',
        r.ticketTier || 'Standard',
        r.status || '',
        r.createdAt ? formatDate(r.createdAt) : '',
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `eventsphere-attendees-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Attendee roster exported to CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">Attendee Management</h2>
          <p className="text-xs text-gray-400">View registered delegates, credentials, and gate check-ins</p>
        </div>
        <Button
          variant="secondary"
          size="md"
          onClick={handleExport}
          leftIcon={<Download className="w-4 h-4" />}
        >
          Export Roster (CSV)
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#121212] border border-white/[0.08] rounded-2xl p-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search attendee by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#181818] text-white text-xs pl-10 pr-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          />
        </div>

        <select
          value={selectedExpoId}
          onChange={(e) => setSelectedExpoId(e.target.value)}
          className="w-full sm:w-72 bg-[#181818] text-white text-xs px-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
        >
          <option value="">All Expos</option>
          {expos.map((expo) => (
            <option key={expo._id} value={expo._id}>
              {expo.title}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-[#121212] border border-white/[0.08] rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : registrations.length === 0 ? (
          <div className="py-16 text-center text-gray-500">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium text-gray-300">No attendee registrations found</p>
            <p className="text-xs text-gray-500 mt-1">Try adjusting your search or expo filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-[#181818]/60 text-gray-400 font-bold uppercase tracking-wider">
                  <th className="py-4 pl-6">Attendee</th>
                  <th className="py-4">Target Expo</th>
                  <th className="py-4">Pass Tier</th>
                  <th className="py-4">Registered Date</th>
                  <th className="py-4">Status</th>
                  <th className="py-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {registrations.map((reg) => {
                  const name = reg.attendee?.name || reg.user?.name || reg.attendeeName || 'Attendee';
                  const email = reg.attendee?.email || reg.user?.email || reg.attendeeEmail || '';
                  const isAttended = reg.status === 'attended';
                  const isCancelled = reg.status === 'cancelled';

                  return (
                    <tr key={reg._id} className="hover:bg-white/5 transition-colors">
                      <td className="py-4 pl-6">
                        <p className="font-bold text-white text-sm">{name}</p>
                        {email && <p className="text-[11px] text-gray-400">{email}</p>}
                      </td>
                      <td className="py-4 text-gray-300">{reg.expo?.title || 'Expo'}</td>
                      <td className="py-4">
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-[#49f264]/15 text-[#49f264] border border-[#49f264]/30">
                          {reg.ticketTier || 'Standard'}
                        </span>
                      </td>
                      <td className="py-4 text-gray-400 font-mono">
                        {reg.createdAt ? formatDate(reg.createdAt) : '—'}
                      </td>
                      <td className="py-4">
                        {isAttended ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold text-xs">
                            <CheckCircle2 className="w-4 h-4" /> Attended
                          </span>
                        ) : isCancelled ? (
                          <span className="inline-flex items-center gap-1.5 text-rose-400 font-semibold text-xs">
                            <XCircle className="w-4 h-4" /> Cancelled
                          </span>
                        ) : (
                          <span className="text-gray-300 text-xs capitalize">{reg.status || 'registered'}</span>
                        )}
                      </td>
                      <td className="py-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!isAttended && !isCancelled && (
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={mutatingId === reg._id}
                              onClick={() => handleMarkAttended(reg._id)}
                            >
                              Mark Attended
                            </Button>
                          )}
                          {!isCancelled && (
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={mutatingId === reg._id}
                              onClick={() => handleCancelRegistration(reg._id)}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendeeManagement;
