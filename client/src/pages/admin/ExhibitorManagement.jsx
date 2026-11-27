import React, { useState, useEffect, useCallback } from 'react';
import { Search, Building2, Mail, Globe, Eye, CheckCircle2, Clock } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const INDUSTRY_OPTIONS = [
  'Technology',
  'Healthcare',
  'Automotive',
  'Finance',
  'Energy',
  'Manufacturing',
  'Retail',
  'Education',
];

export const ExhibitorManagement = () => {
  const [exhibitors, setExhibitors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');
  const [selectedExhibitor, setSelectedExhibitor] = useState(null);

  const fetchExhibitors = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (searchQuery.trim()) params.q = searchQuery.trim();
      if (industryFilter) params.industry = industryFilter;

      const res = await api.get('/exhibitors', { params });
      const list = res?.data || res;
      setExhibitors(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load exhibitors');
      setExhibitors([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, industryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchExhibitors();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchExhibitors]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">Exhibitor Management</h2>
          <p className="text-xs text-gray-400">
            Browse registered exhibitor organizations, industry sectors, and booth allocations
          </p>
        </div>
        <div className="px-3.5 py-2 rounded-xl bg-[#121212] border border-white/[0.08] text-xs text-gray-300 font-semibold">
          {exhibitors.length} Exhibitor{exhibitors.length === 1 ? '' : 's'}
        </div>
      </div>

      {/* Search & Industry Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#121212] border border-white/[0.08] rounded-2xl p-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by company, industry, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#181818] text-white text-xs pl-10 pr-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          />
        </div>

        <select
          value={industryFilter}
          onChange={(e) => setIndustryFilter(e.target.value)}
          className="w-full sm:w-60 bg-[#181818] text-white text-xs px-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
        >
          <option value="">All Industries</option>
          {INDUSTRY_OPTIONS.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>
      </div>

      {/* Exhibitors Table */}
      <div className="bg-[#121212] border border-white/[0.08] rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : exhibitors.length === 0 ? (
          <div className="py-16 text-center text-gray-500">
            <Building2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium text-gray-300">No exhibitors found</p>
            <p className="text-xs text-gray-500 mt-1">Try adjusting your search query or industry filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-[#181818]/60 text-gray-400 font-bold uppercase tracking-wider">
                  <th className="py-4 pl-6">Company</th>
                  <th className="py-4">Industry</th>
                  <th className="py-4">Contact Email</th>
                  <th className="py-4">Booth</th>
                  <th className="py-4">Status</th>
                  <th className="py-4 pr-6 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {exhibitors.map((ex) => {
                  const contactEmail = ex.contactEmail || ex.email || ex.user?.email || '—';
                  const boothLabel =
                    ex.assignedBooth?.boothNumber ||
                    ex.booth?.boothNumber ||
                    ex.boothNumber ||
                    'Unassigned';
                  const isVerified = ex.isVerified || ex.status === 'approved' || ex.status === 'verified';

                  return (
                    <tr key={ex._id} className="hover:bg-white/5 transition-colors">
                      <td className="py-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#181818] border border-white/[0.08] flex items-center justify-center text-[#49f264] font-bold shrink-0">
                            {(ex.companyName || 'E').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-white text-sm">{ex.companyName}</p>
                            {ex.user?.name && (
                              <p className="text-[11px] text-gray-400">{ex.user.name}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-[#181818] text-gray-200 border border-white/[0.08]">
                          {ex.industry || 'General'}
                        </span>
                      </td>
                      <td className="py-4 text-gray-300">{contactEmail}</td>
                      <td className="py-4 font-mono text-gray-300">{boothLabel}</td>
                      <td className="py-4">
                        {isVerified ? (
                          <span className="inline-flex items-center gap-1.5 text-[#49f264] font-semibold">
                            <CheckCircle2 className="w-4 h-4" /> Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-amber-400 font-semibold">
                            <Clock className="w-4 h-4" /> {ex.status || 'Active'}
                          </span>
                        )}
                      </td>
                      <td className="py-4 pr-6 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedExhibitor(ex)}
                          leftIcon={<Eye className="w-3.5 h-3.5" />}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Exhibitor Details Modal */}
      {selectedExhibitor && (
        <Modal
          isOpen={!!selectedExhibitor}
          onClose={() => setSelectedExhibitor(null)}
          title={selectedExhibitor.companyName}
          subtitle={selectedExhibitor.industry || 'Exhibitor Profile'}
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#181818] border border-white/[0.08] space-y-2.5 text-gray-300">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Primary Contact:</span>
                <span className="text-white font-semibold">
                  {selectedExhibitor.user?.name || 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> Email:
                </span>
                <span className="text-white">
                  {selectedExhibitor.contactEmail || selectedExhibitor.email || selectedExhibitor.user?.email || '—'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" /> Website:
                </span>
                {selectedExhibitor.website ? (
                  <a
                    href={selectedExhibitor.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#49f264] hover:underline"
                  >
                    {selectedExhibitor.website}
                  </a>
                ) : (
                  <span className="text-gray-500">Not provided</span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Assigned Booth:</span>
                <span className="font-mono text-white">
                  {selectedExhibitor.assignedBooth?.boothNumber ||
                    selectedExhibitor.booth?.boothNumber ||
                    selectedExhibitor.boothNumber ||
                    'Unassigned'}
                </span>
              </div>
            </div>

            {selectedExhibitor.description && (
              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Company Overview
                </h4>
                <p className="p-3.5 rounded-xl bg-[#0A0A0A] border border-white/[0.08] text-gray-300 leading-relaxed">
                  {selectedExhibitor.description}
                </p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button variant="secondary" size="sm" onClick={() => setSelectedExhibitor(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ExhibitorManagement;
