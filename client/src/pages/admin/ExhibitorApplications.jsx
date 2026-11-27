import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Eye, FileText, Search, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import { applicationService } from '../../services/applicationService';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import TextareaField from '../../components/forms/TextareaField';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const ExhibitorApplications = () => {
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'pending' | 'approved' | 'rejected'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Reject Reason Modal State
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchApplications = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = activeTab !== 'all' ? { status: activeTab } : {};
      const res = await applicationService.getAllApplications(params);
      const list = res?.data?.applications || res?.data || res || [];
      setApplications(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load exhibitor applications');
      setApplications([]);
    } finally {
      setIsLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleApprove = async (id) => {
    try {
      setIsActionLoading(true);
      try {
        await api.patch(`/applications/${id}/approve`);
      } catch (err) {
        if (err.status === 404 || err.status === 405) {
          await api.put(`/applications/${id}/status`, { status: 'approved' });
        } else {
          throw err;
        }
      }
      toast.success('Application approved');
      setSelectedApp(null);
      fetchApplications();
    } catch (err) {
      toast.error(err.message || 'Failed to approve application');
    } finally {
      setIsActionLoading(false);
    }
  };

  const openRejectModal = (app) => {
    setRejectTarget(app);
    setRejectReason('');
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    try {
      setIsActionLoading(true);
      try {
        await api.patch(`/applications/${rejectTarget._id}/reject`, {
          reason: rejectReason.trim(),
        });
      } catch (err) {
        if (err.status === 404 || err.status === 405) {
          await api.put(`/applications/${rejectTarget._id}/status`, {
            status: 'rejected',
            adminNotes: rejectReason.trim(),
          });
        } else {
          throw err;
        }
      }
      toast.success('Application rejected');
      setRejectTarget(null);
      setRejectReason('');
      setSelectedApp(null);
      fetchApplications();
    } catch (err) {
      toast.error(err.message || 'Failed to reject application');
    } finally {
      setIsActionLoading(false);
    }
  };

  const getCompanyName = (app) =>
    app.exhibitor?.companyName || app.companyName || app.user?.company || 'Exhibitor';

  const getContactEmail = (app) =>
    app.user?.email || app.contactEmail || app.exhibitor?.contactEmail || '—';

  const getExpoTitle = (app) =>
    app.expo?.title || app.expoTitle || 'Exhibition';

  const getBoothPref = (app) => {
    if (Array.isArray(app.boothPreferences) && app.boothPreferences.length > 0) {
      return app.boothPreferences.join(', ');
    }
    return app.boothPreference || 'Standard';
  };

  const getDocuments = (app) => {
    if (Array.isArray(app.documents) && app.documents.length > 0) return app.documents;
    if (Array.isArray(app.exhibitor?.documents) && app.exhibitor.documents.length > 0) {
      return app.exhibitor.documents;
    }
    return [];
  };

  const filtered = applications.filter((app) => {
    const matchesTab = activeTab === 'all' || app.status === activeTab;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      getCompanyName(app).toLowerCase().includes(q) ||
      getExpoTitle(app).toLowerCase().includes(q) ||
      getContactEmail(app).toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
          Vendor & Booth Review
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Exhibitor Applications
        </h2>
        <p className="text-xs text-[#A0A0A0] mt-1">
          Review, approve, or reject exhibitor space reservations
        </p>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#121212] border border-white/[0.08] rounded-3xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'pending', 'approved', 'rejected'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === tab
                  ? 'bg-[#49f264] text-black'
                  : 'bg-[#181818] text-[#A0A0A0] hover:text-white border border-white/[0.08]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search company or expo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#181818] text-white placeholder-[#666666] text-xs pl-10 pr-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          />
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-[#121212] border border-white/[0.08] rounded-3xl overflow-hidden">
        {isLoading ? (
          <div className="py-24 flex justify-center">
            <LoadingSpinner size="lg" text="Loading applications..." />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center text-[#A0A0A0] text-sm">
            No exhibitor applications found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#181818] text-[#A0A0A0] font-bold uppercase tracking-wider">
                  <th className="py-4 pl-6">Exhibitor Company</th>
                  <th className="py-4 px-4">Requested Expo</th>
                  <th className="py-4 px-4">Booth Preference</th>
                  <th className="py-4 px-4">Applied Date</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map((app) => (
                  <tr key={app._id} className="hover:bg-[#181818] transition-colors">
                    <td className="py-4 pl-6">
                      <p className="font-bold text-white text-sm">{getCompanyName(app)}</p>
                      <p className="text-[11px] text-[#A0A0A0]">{getContactEmail(app)}</p>
                    </td>
                    <td className="py-4 px-4 text-[#A0A0A0] font-medium">
                      {getExpoTitle(app)}
                    </td>
                    <td className="py-4 px-4 font-mono text-[#A0A0A0]">
                      {getBoothPref(app)}
                    </td>
                    <td className="py-4 px-4 text-[#A0A0A0]">
                      {formatDate(app.appliedAt || app.appliedDate || app.createdAt)}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${getStatusBadgeClass(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="py-4 pr-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedApp(app)}
                          className="p-2 rounded-xl bg-[#181818] border border-white/[0.08] hover:border-white/20 text-[#A0A0A0] hover:text-white transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {app.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              disabled={isActionLoading}
                              onClick={() => handleApprove(app._id)}
                              className="p-2 rounded-xl bg-[#49f264]/10 border border-[#49f264]/20 hover:bg-[#49f264]/20 text-[#49f264] transition-colors"
                              title="Approve"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={isActionLoading}
                              onClick={() => openRejectModal(app)}
                              className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 transition-colors"
                              title="Reject"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedApp && (
        <Modal
          isOpen={!!selectedApp}
          onClose={() => setSelectedApp(null)}
          title="Application Detail"
          subtitle={getCompanyName(selectedApp)}
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#181818] space-y-2.5 text-[#A0A0A0] border border-white/[0.08]">
              <p className="flex justify-between gap-4">
                <span>Target Expo:</span>
                <strong className="text-white text-right">{getExpoTitle(selectedApp)}</strong>
              </p>
              <p className="flex justify-between gap-4">
                <span>Requested Booth:</span>
                <strong className="text-white text-right">{getBoothPref(selectedApp)}</strong>
              </p>
              <p className="flex justify-between gap-4">
                <span>Contact Email:</span>
                <strong className="text-white text-right">{getContactEmail(selectedApp)}</strong>
              </p>
              {selectedApp.exhibitor?.industry && (
                <p className="flex justify-between gap-4">
                  <span>Industry:</span>
                  <strong className="text-white text-right">
                    {selectedApp.exhibitor.industry}
                  </strong>
                </p>
              )}
              {selectedApp.exhibitor?.website && (
                <p className="flex justify-between gap-4">
                  <span>Website:</span>
                  <a
                    href={selectedApp.exhibitor.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#49f264] hover:underline inline-flex items-center gap-1"
                  >
                    {selectedApp.exhibitor.website}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
              )}
              <p className="flex justify-between items-center gap-4">
                <span>Current Status:</span>
                <span
                  className={`px-2 py-0.5 rounded-full uppercase text-[10px] font-bold ${getStatusBadgeClass(
                    selectedApp.status
                  )}`}
                >
                  {selectedApp.status}
                </span>
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#A0A0A0] mb-2">
                Company & Exhibit Description
              </h4>
              <p className="p-4 rounded-2xl bg-[#181818] text-[#A0A0A0] leading-relaxed border border-white/[0.08]">
                {selectedApp.exhibitor?.description ||
                  selectedApp.description ||
                  selectedApp.notes ||
                  'No detailed exhibit summary provided.'}
              </p>
            </div>

            {/* Documents */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#A0A0A0] mb-2">
                Submitted Documents
              </h4>
              {getDocuments(selectedApp).length === 0 ? (
                <p className="p-4 rounded-2xl bg-[#181818] text-[#666666] border border-white/[0.08]">
                  No supporting documents attached.
                </p>
              ) : (
                <div className="space-y-2">
                  {getDocuments(selectedApp).map((doc, idx) => {
                    const docUrl = typeof doc === 'string' ? doc : doc.url || doc.path;
                    const docName =
                      typeof doc === 'string' ? `Document ${idx + 1}` : doc.name || doc.filename || `Document ${idx + 1}`;
                    return (
                      <a
                        key={idx}
                        href={docUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between p-3 rounded-xl bg-[#181818] border border-white/[0.08] hover:border-[#49f264]/40 text-white transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-[#49f264]" />
                          {docName}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#A0A0A0]" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            {(selectedApp.adminNotes || selectedApp.rejectionReason) && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#A0A0A0] mb-2">
                  Review Notes
                </h4>
                <p className="p-4 rounded-2xl bg-[#181818] text-[#A0A0A0] border border-white/[0.08]">
                  {selectedApp.adminNotes || selectedApp.rejectionReason}
                </p>
              </div>
            )}

            <div className="pt-4 flex justify-end gap-3">
              <Button variant="ghost" type="button" onClick={() => setSelectedApp(null)}>
                Close
              </Button>
              {selectedApp.status === 'pending' && (
                <>
                  <Button
                    variant="danger"
                    size="sm"
                    type="button"
                    isLoading={isActionLoading}
                    onClick={() => openRejectModal(selectedApp)}
                  >
                    Reject
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    type="button"
                    isLoading={isActionLoading}
                    onClick={() => handleApprove(selectedApp._id)}
                  >
                    Approve Application
                  </Button>
                </>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Reject Reason Modal */}
      <Modal
        isOpen={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="Reject Application"
        subtitle={rejectTarget ? getCompanyName(rejectTarget) : ''}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <TextareaField
            label="Rejection Reason"
            required
            rows={4}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Provide a clear reason for rejecting this exhibitor application..."
          />
          <div className="pt-2 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" type="submit" isLoading={isActionLoading}>
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default ExhibitorApplications;
