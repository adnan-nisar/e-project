import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  ExternalLink,
  Layers,
  Activity,
  FileClock,
  AlertTriangle
} from 'lucide-react';
import { expoService } from '../../services/expoService';
import { EXPO_CATEGORIES } from '../../utils/constants';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import InputField from '../../components/forms/InputField';
import SelectField from '../../components/forms/SelectField';
import TextareaField from '../../components/forms/TextareaField';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const EXPO_STATUS_OPTIONS = STATUS_FILTER_OPTIONS.filter((s) => s.value !== 'all');

export const ExpoManagement = () => {
  const [expos, setExpos] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  // Create / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpo, setEditingExpo] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Technology',
    startDate: '',
    endDate: '',
    venueName: '',
    venueAddress: '',
    city: '',
    country: '',
    capacity: 5000,
    status: 'draft',
    description: '',
  });

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchExpos = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = { limit: 100 };
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      const res = await expoService.getAllExpos(params);
      const list = res?.data?.expos || res?.data || res || [];
      setExpos(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load expos');
      setExpos([]);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchExpos();
  }, [fetchExpos]);

  const openCreateModal = () => {
    setEditingExpo(null);
    setFormData({
      title: '',
      category: 'Technology',
      startDate: '',
      endDate: '',
      venueName: '',
      venueAddress: '',
      city: '',
      country: '',
      capacity: 5000,
      status: 'draft',
      description: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (expo) => {
    setEditingExpo(expo);
    const venueObj = typeof expo.venue === 'object' && expo.venue !== null ? expo.venue : {};
    setFormData({
      title: expo.title || '',
      category: expo.category || 'Technology',
      startDate: expo.startDate ? expo.startDate.split('T')[0] : '',
      endDate: expo.endDate ? expo.endDate.split('T')[0] : '',
      venueName: venueObj.name || (typeof expo.venue === 'string' ? expo.venue : ''),
      venueAddress: venueObj.address || '',
      city: venueObj.city || expo.city || '',
      country: venueObj.country || expo.country || '',
      capacity: expo.maxAttendees || expo.capacity || 5000,
      status: expo.status || 'upcoming',
      description: expo.description || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveExpo = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const payload = {
        title: formData.title,
        category: formData.category,
        startDate: formData.startDate,
        endDate: formData.endDate,
        maxAttendees: Number(formData.capacity) || 5000,
        status: formData.status,
        description: formData.description,
        venue: {
          name: formData.venueName,
          address: formData.venueAddress || formData.venueName,
          city: formData.city,
          country: formData.country || 'USA',
        },
      };

      if (editingExpo) {
        await expoService.updateExpo(editingExpo._id, payload);
        toast.success('Expo updated successfully');
      } else {
        await expoService.createExpo(payload);
        toast.success('Expo created successfully');
      }
      setIsModalOpen(false);
      fetchExpos();
    } catch (err) {
      toast.error(err.message || 'Failed to save expo');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await expoService.deleteExpo(deleteTarget._id);
      toast.success('Expo deleted');
      setDeleteTarget(null);
      fetchExpos();
    } catch (err) {
      toast.error(err.message || 'Failed to delete expo');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredExpos = expos.filter((item) => {
    const q = searchTerm.toLowerCase();
    const venueName =
      typeof item.venue === 'object' ? item.venue?.name || '' : item.venue || '';
    const cityName =
      typeof item.venue === 'object' ? item.venue?.city || '' : item.city || '';
    return (
      item.title?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      venueName.toLowerCase().includes(q) ||
      cityName.toLowerCase().includes(q)
    );
  });

  const totalCount = expos.length;
  const activeOngoingCount = expos.filter((e) =>
    ['published', 'ongoing', 'upcoming'].includes(e.status?.toLowerCase())
  ).length;
  const draftCount = expos.filter((e) => e.status?.toLowerCase() === 'draft').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Exhibition Directory
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Expo Management
          </h2>
          <p className="text-xs text-[#A0A0A0] mt-1">
            Manage exhibitions, dates, venues, and publication status
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={openCreateModal}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Create New Expo
        </Button>
      </div>

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#121212] border border-white/[0.08] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A0A0A0]">
              Total Expos
            </p>
            <p className="text-2xl font-black text-white mt-1">{totalCount}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-[#181818] border border-white/[0.08] text-[#49f264]">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#121212] border border-white/[0.08] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A0A0A0]">
              Active / Ongoing
            </p>
            <p className="text-2xl font-black text-[#49f264] mt-1">{activeOngoingCount}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-[#181818] border border-white/[0.08] text-[#49f264]">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#121212] border border-white/[0.08] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A0A0A0]">
              Pending / Draft
            </p>
            <p className="text-2xl font-black text-amber-400 mt-1">{draftCount}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-[#181818] border border-white/[0.08] text-amber-400">
            <FileClock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 bg-[#121212] border border-white/[0.08] rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search exhibitions, venues, or cities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#181818] text-white placeholder-[#666666] text-xs pl-10 pr-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#181818] text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          >
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="text-xs text-[#A0A0A0] font-medium whitespace-nowrap">
            Showing {filteredExpos.length}
          </span>
        </div>
      </div>

      {/* Expos Table */}
      <div className="bg-[#121212] border border-white/[0.08] rounded-3xl overflow-hidden">
        {isLoading ? (
          <div className="py-24 flex justify-center">
            <LoadingSpinner size="lg" text="Loading expos..." />
          </div>
        ) : filteredExpos.length === 0 ? (
          <div className="py-20 text-center text-[#A0A0A0] text-sm">
            No exhibitions found matching your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#181818] text-[#A0A0A0] font-bold uppercase tracking-wider">
                  <th className="py-4 pl-6">Title & Category</th>
                  <th className="py-4 px-4">Dates</th>
                  <th className="py-4 px-4">Venue & City</th>
                  <th className="py-4 px-4">Capacity</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredExpos.map((expo) => {
                  const venueName =
                    typeof expo.venue === 'object' ? expo.venue?.name : expo.venue;
                  const cityName =
                    typeof expo.venue === 'object' ? expo.venue?.city : expo.city;
                  const capacity = expo.maxAttendees || expo.capacity;
                  return (
                    <tr key={expo._id} className="hover:bg-[#181818] transition-colors">
                      <td className="py-4 pl-6">
                        <p className="font-bold text-white text-sm">{expo.title}</p>
                        <span className="text-[11px] text-[#49f264] font-semibold">
                          {expo.category}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-[#A0A0A0]">
                        <p className="text-white">{formatDate(expo.startDate)}</p>
                        <p className="text-[10px] text-[#666666]">
                          to {formatDate(expo.endDate || expo.startDate)}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-[#A0A0A0]">
                        <p className="font-medium text-white">{venueName || 'TBA'}</p>
                        <p className="text-[10px] text-[#666666]">{cityName || '—'}</p>
                      </td>
                      <td className="py-4 px-4 font-mono font-bold text-white">
                        {capacity ? Number(capacity).toLocaleString() : '—'}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${getStatusBadgeClass(
                            expo.status || 'upcoming'
                          )}`}
                        >
                          {expo.status || 'upcoming'}
                        </span>
                      </td>
                      <td className="py-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/expo/${expo.slug || expo._id}`}
                            target="_blank"
                            className="inline-flex p-2 rounded-xl bg-[#181818] border border-white/[0.08] hover:border-white/20 text-[#A0A0A0] hover:text-white transition-colors"
                            title="View public page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditModal(expo)}
                            className="p-2 rounded-xl bg-[#49f264]/10 border border-[#49f264]/20 hover:bg-[#49f264]/20 text-[#49f264] transition-colors"
                            title="Edit expo"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(expo)}
                            className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 transition-colors"
                            title="Delete expo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingExpo ? 'Edit Exhibition' : 'Create New Exhibition'}
        subtitle="Configure summit scheduling, status, and capacity"
      >
        <form onSubmit={handleSaveExpo} className="space-y-4">
          <InputField
            label="Expo Title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. World Green Architecture Expo 2026"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SelectField
              label="Industry Category"
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              options={EXPO_CATEGORIES}
            />

            <SelectField
              label="Status"
              required
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              options={EXPO_STATUS_OPTIONS}
              placeholder={null}
            />

            <InputField
              label="Attendee Capacity"
              type="number"
              required
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Start Date"
              type="date"
              required
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            />

            <InputField
              label="End Date"
              type="date"
              required
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Venue Name"
              required
              value={formData.venueName}
              onChange={(e) => setFormData({ ...formData, venueName: e.target.value })}
              placeholder="e.g. Javits Convention Center"
            />

            <InputField
              label="Venue Address"
              required
              value={formData.venueAddress}
              onChange={(e) => setFormData({ ...formData, venueAddress: e.target.value })}
              placeholder="e.g. 429 11th Ave"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="City"
              required
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              placeholder="e.g. New York"
            />

            <InputField
              label="Country"
              required
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              placeholder="e.g. USA"
            />
          </div>

          <TextareaField
            label="Description & Highlights"
            rows={4}
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Detail the summit agenda, targeted industries, and international delegates..."
          />

          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              {editingExpo ? 'Update Expo' : 'Create Expo'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Expo Deletion"
        subtitle="This action cannot be undone"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#181818] border border-white/[0.08]">
            <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-[#A0A0A0] leading-relaxed">
              Are you sure you want to permanently delete{' '}
              <strong className="text-white">{deleteTarget?.title}</strong>? All associated booths
              and schedules may be affected.
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              type="button"
              isLoading={isDeleting}
              onClick={handleConfirmDelete}
            >
              Delete Expo
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
};

export default ExpoManagement;
