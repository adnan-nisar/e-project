import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Eye, Check, X, Building2, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { applicationService } from '../../services/applicationService';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import SelectField from '../../components/forms/SelectField';
import TextareaField from '../../components/forms/TextareaField';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';

const STATUS_TABS = ['all', 'pending', 'approved', 'rejected'];

export const OrganizerApplications = () => {
  const [applications, setApplications] = useState([]);
  const [expos, setExpos] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedExpoId, setSelectedExpoId] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [detailApp, setDetailApp] = useState(null);
  const [rejectApp, setRejectApp] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [appsRes, exposRes] = await Promise.all([
        api.get('/dashboard/organizer/applications'),
        api.get('/dashboard/organizer/expos').catch(() => api.get('/expos')),
      ]);

      const appsList = Array.isArray(appsRes)
        ? appsRes
        : appsRes?.data?.applications || appsRes?.applications || appsRes?.data || [];
      setApplications(Array.isArray(appsList) ? appsList : []);

      const exposList = Array.isArray(exposRes)
        ? exposRes
        : exposRes?.data?.expos || exposRes?.expos || exposRes?.data || [];
      setExpos(Array.isArray(exposList) ? exposList : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load applications');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesStatus =
        statusFilter === 'all' || app.status?.toLowerCase() === statusFilter;
      const appExpoId = app.expo?._id || app.expoId || app.expo;
      const matchesExpo = selectedExpoId === 'all' || appExpoId === selectedExpoId;
      return matchesStatus && matchesExpo;
    });
  }, [applications, statusFilter, selectedExpoId]);

  const handleApprove = async (app) => {
    setProcessingId(app._id);
    try {
      await applicationService.approveApplication(app._id);
      toast.success('Application approved');
      setApplications((prev) =>
        prev.map((item) =>
          item._id === app._id ? { ...item, status: 'approved' } : item
        )
      );
    } catch (err) {
      toast.error(err.message || 'Failed to approve application');
    } finally {
      setProcessingId(null);
    }
  };

  const openRejectModal = (app) => {
    setRejectApp(app);
    setRejectReason('');
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectApp) return;

    setProcessingId(rejectApp._id);
    try {
      await applicationService.rejectApplication(rejectApp._id, rejectReason.trim());
      toast.success('Application rejected');
      setApplications((prev) =>
        prev.map((item) =>
          item._id === rejectApp._id
            ? { ...item, status: 'rejected', rejectionReason: rejectReason.trim() }
            : item
        )
      );
      setRejectApp(null);
      setRejectReason('');
    } catch (err) {
      toast.error(err.message || 'Failed to reject application');
    } finally {
      setProcessingId(null);
    }
  };

  const expoOptions = [
    { value: 'all', label: 'All Expos' },
    ...expos.map((expo) => ({ value: expo._id, label: expo.title })),
  ];

  const getCompanyName = (app) =>
    app.companyName ||
    app.exhibitor?.companyName ||
    app.exhibitor?.name ||
    app.applicant?.name ||
    'Unknown Company';

  const getExpoName = (app) =>
    app.expo?.title || app.expoTitle || 'Unknown Expo';

  return (
    <div className="space-y-6 pb-12 text-white">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08]">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Exhibitor Applications
        </h1>
        <p className="text-sm text-[#A0A0A0] mt-1">
          Review exhibitor proposals, inspect booth preferences, and approve or reject requests.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-[#121212] border border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-4 py-2 rounded-full text-xs font-semibold capitalize transition-colors ${
                  isActive
                    ? 'bg-[#49f264] text-black'
                    : 'bg-[#181818] text-[#A0A0A0] hover:text-white border border-white/[0.08]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="w-full md:w-64">
          <SelectField
            placeholder=""
            options={expoOptions}
            value={selectedExpoId}
            onChange={(e) => setSelectedExpoId(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#121212] border border-white/[0.08] overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-14 rounded-xl bg-[#181818] animate-pulse"
              />
            ))}
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-10 h-10 text-[#666666] mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white">No applications found</h3>
            <p className="text-sm text-[#A0A0A0] mt-1">
              No exhibitor applications match your current filter selection.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#181818] text-xs font-semibold uppercase tracking-wider text-[#A0A0A0]">
                  <th className="py-3.5 px-5">Company Name</th>
                  <th className="py-3.5 px-5">Expo Name</th>
                  <th className="py-3.5 px-5">Applied Date</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08] text-sm">
                {filteredApplications.map((app, idx) => {
                  const isPending = app.status?.toLowerCase() === 'pending';
                  const isBusy = processingId === app._id;

                  return (
                    <motion.tr
                      key={app._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2, delay: idx * 0.03 }}
                      className="hover:bg-[#181818]/60 transition-colors"
                    >
                      <td className="py-4 px-5 font-medium text-white">
                        <div className="flex items-center gap-2.5">
                          <Building2 className="w-4 h-4 text-[#666666] shrink-0" />
                          <span>{getCompanyName(app)}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-[#A0A0A0]">{getExpoName(app)}</td>
                      <td className="py-4 px-5 text-[#A0A0A0]">
                        {formatDate(app.createdAt || app.appliedAt)}
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusBadgeClass(
                            app.status
                          )}`}
                        >
                          {app.status || 'pending'}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailApp(app)}
                            title="View Details"
                            className="p-2 rounded-lg bg-[#181818] hover:bg-white/10 text-[#A0A0A0] hover:text-white border border-white/[0.08] transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={!isPending || isBusy}
                            onClick={() => handleApprove(app)}
                            title="Approve"
                            className="p-2 rounded-lg bg-[#181818] hover:bg-[#49f264]/20 text-[#49f264] border border-white/[0.08] transition-colors disabled:opacity-30 disabled:pointer-events-none"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={!isPending || isBusy}
                            onClick={() => openRejectModal(app)}
                            title="Reject"
                            className="p-2 rounded-lg bg-[#181818] hover:bg-rose-500/20 text-rose-400 border border-white/[0.08] transition-colors disabled:opacity-30 disabled:pointer-events-none"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Details Modal */}
      <Modal
        isOpen={Boolean(detailApp)}
        onClose={() => setDetailApp(null)}
        title="Application Details"
        subtitle={detailApp ? getExpoName(detailApp) : ''}
        maxWidth="max-w-lg"
      >
        {detailApp && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[#181818] border border-white/[0.08] space-y-2">
              <p className="text-xs uppercase tracking-wider text-[#666666] font-semibold">
                Company Info
              </p>
              <p className="text-base font-bold text-white">{getCompanyName(detailApp)}</p>
              {detailApp.exhibitor?.email && (
                <p className="text-[#A0A0A0]">{detailApp.exhibitor.email}</p>
              )}
              {detailApp.companyDescription && (
                <p className="text-[#A0A0A0] pt-1">{detailApp.companyDescription}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#181818] border border-white/[0.08]">
                <p className="text-xs text-[#666666]">Expo</p>
                <p className="text-white font-medium mt-0.5">{getExpoName(detailApp)}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#181818] border border-white/[0.08]">
                <p className="text-xs text-[#666666]">Applied Date</p>
                <p className="text-white font-medium mt-0.5">
                  {formatDate(detailApp.createdAt || detailApp.appliedAt)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#181818] border border-white/[0.08]">
                <p className="text-xs text-[#666666]">Booth Preference</p>
                <p className="text-white font-medium mt-0.5">
                  {detailApp.boothPreference || detailApp.preferredBoothSize || 'Standard'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#181818] border border-white/[0.08]">
                <p className="text-xs text-[#666666]">Status</p>
                <span
                  className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusBadgeClass(
                    detailApp.status
                  )}`}
                >
                  {detailApp.status}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#181818] border border-white/[0.08]">
              <p className="text-xs uppercase tracking-wider text-[#666666] font-semibold mb-1.5">
                Notes
              </p>
              <p className="text-[#A0A0A0] whitespace-pre-wrap">
                {detailApp.notes || detailApp.message || 'No additional notes provided.'}
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="secondary" size="md" onClick={() => setDetailApp(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={Boolean(rejectApp)}
        onClose={() => setRejectApp(null)}
        title="Reject Application"
        subtitle={rejectApp ? getCompanyName(rejectApp) : ''}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <TextareaField
            label="Rejection Reason"
            rows={4}
            placeholder="Provide a brief reason for rejecting this application..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            required
          />
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => setRejectApp(null)}
              disabled={Boolean(processingId)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="md"
              isLoading={Boolean(processingId)}
            >
              Confirm Reject
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default OrganizerApplications;
