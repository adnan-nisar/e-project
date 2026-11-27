import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Pencil,
  Map,
  Clock,
  Trash2,
  Calendar,
  Users,
  Building2,
  MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import InputField from '../../components/forms/InputField';
import SelectField from '../../components/forms/SelectField';
import TextareaField from '../../components/forms/TextareaField';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';
import { EXPO_CATEGORIES } from '../../utils/constants';

const INITIAL_FORM = {
  title: '',
  shortDescription: '',
  description: '',
  category: EXPO_CATEGORIES[0],
  startDate: '',
  endDate: '',
  registrationDeadline: '',
  venueName: '',
  venueAddress: '',
  venueCity: '',
  venueCountry: '',
  maxAttendees: '',
  maxExhibitors: '',
  ticketPrice: '',
  tags: '',
  theme: '',
};

const toDateInputValue = (value) => {
  if (!value) return '';
  try {
    const d = new Date(value);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().split('T')[0];
  } catch {
    return '';
  }
};

export const OrganizerExpos = () => {
  const navigate = useNavigate();
  const [expos, setExpos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingExpo, setEditingExpo] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const fetchExpos = async () => {
    setIsLoading(true);
    try {
      let res;
      try {
        res = await api.get('/dashboard/organizer/expos');
      } catch {
        res = await api.get('/expos');
      }
      const list = Array.isArray(res)
        ? res
        : res?.data?.expos || res?.expos || res?.data || [];
      setExpos(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load expos');
      setExpos([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExpos();
  }, []);

  const openCreateModal = () => {
    setEditingExpo(null);
    setFormData(INITIAL_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (expo) => {
    setEditingExpo(expo);
    setFormData({
      title: expo.title || '',
      shortDescription: expo.shortDescription || '',
      description: expo.description || '',
      category: expo.category || EXPO_CATEGORIES[0],
      startDate: toDateInputValue(expo.startDate),
      endDate: toDateInputValue(expo.endDate),
      registrationDeadline: toDateInputValue(expo.registrationDeadline),
      venueName: expo.venue?.name || '',
      venueAddress: expo.venue?.address || '',
      venueCity: expo.venue?.city || '',
      venueCountry: expo.venue?.country || '',
      maxAttendees: expo.maxAttendees ?? '',
      maxExhibitors: expo.maxExhibitors ?? '',
      ticketPrice: expo.ticketPrice ?? '',
      tags: Array.isArray(expo.tags) ? expo.tags.join(', ') : expo.tags || '',
      theme: expo.theme || '',
    });
    setIsModalOpen(true);
  };

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error('Expo title is required');
      return;
    }

    const payload = {
      title: formData.title.trim(),
      shortDescription: formData.shortDescription.trim(),
      description: formData.description.trim(),
      category: formData.category,
      startDate: formData.startDate || undefined,
      endDate: formData.endDate || undefined,
      registrationDeadline: formData.registrationDeadline || undefined,
      venue: {
        name: formData.venueName.trim(),
        address: formData.venueAddress.trim(),
        city: formData.venueCity.trim(),
        country: formData.venueCountry.trim(),
      },
      maxAttendees: formData.maxAttendees !== '' ? Number(formData.maxAttendees) : undefined,
      maxExhibitors: formData.maxExhibitors !== '' ? Number(formData.maxExhibitors) : undefined,
      ticketPrice: formData.ticketPrice !== '' ? Number(formData.ticketPrice) : 0,
      tags: formData.tags
        ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
      theme: formData.theme.trim(),
    };

    setIsSubmitting(true);
    try {
      if (editingExpo?._id) {
        await api.put(`/expos/${editingExpo._id}`, payload);
        toast.success('Expo updated successfully');
      } else {
        await api.post('/expos', payload);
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

  const handleDelete = async (expo) => {
    if (!window.confirm(`Delete "${expo.title}"? This action cannot be undone.`)) {
      return;
    }
    try {
      await api.delete(`/expos/${expo._id}`);
      toast.success('Expo deleted');
      setExpos((prev) => prev.filter((item) => item._id !== expo._id));
    } catch (err) {
      toast.error(err.message || 'Failed to delete expo');
    }
  };

  return (
    <div className="space-y-6 pb-12 text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#121212] border border-white/[0.08]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My Expos</h1>
          <p className="text-sm text-[#A0A0A0] mt-1">
            Create, configure, and manage your exhibitions, floor plans, and schedules.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={openCreateModal}
        >
          Create New Expo
        </Button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-[#121212] border border-white/[0.08] animate-pulse p-5 flex items-center justify-between"
            >
              <div className="space-y-2.5 w-1/2">
                <div className="h-4 bg-[#181818] rounded w-2/3" />
                <div className="h-3 bg-[#181818] rounded w-1/3" />
              </div>
              <div className="flex gap-2">
                <div className="h-8 w-8 bg-[#181818] rounded-lg" />
                <div className="h-8 w-8 bg-[#181818] rounded-lg" />
                <div className="h-8 w-8 bg-[#181818] rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : expos.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#121212] border border-white/[0.08] text-center">
          <Calendar className="w-10 h-10 text-[#666666] mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white">No expos found</h3>
          <p className="text-sm text-[#A0A0A0] mt-1 mb-5">
            Get started by creating your first exhibition event.
          </p>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={openCreateModal}
          >
            Create New Expo
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {expos.map((expo, index) => {
            const registrationsCount =
              expo.registrationsCount ?? expo.attendeeCount ?? expo.registeredCount ?? 0;
            const exhibitorsCount =
              expo.exhibitorsCount ?? expo.exhibitorCount ?? expo.approvedExhibitors ?? 0;

            return (
              <motion.div
                key={expo._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: index * 0.05 }}
                className="p-5 rounded-2xl bg-[#121212] border border-white/[0.08] hover:border-white/20 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-base font-bold text-white truncate">{expo.title}</h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusBadgeClass(
                        expo.status || 'draft'
                      )}`}
                    >
                      {expo.status || 'draft'}
                    </span>
                    {expo.category && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs bg-[#181818] text-[#A0A0A0] border border-white/[0.08]">
                        {expo.category}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#A0A0A0]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#666666]" />
                      {formatDate(expo.startDate)} - {formatDate(expo.endDate)}
                    </span>
                    {expo.venue?.city && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#666666]" />
                        {expo.venue.name ? `${expo.venue.name}, ` : ''}
                        {expo.venue.city}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#666666]" />
                      {registrationsCount} registrations
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#666666]" />
                      {exhibitorsCount} exhibitors
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(expo)}
                    title="Edit Expo"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#181818] hover:bg-white/10 text-xs font-medium text-white border border-white/[0.08] transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/organizer/floorplan?expo=${expo._id}`)}
                    title="Floor Plan"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#181818] hover:bg-white/10 text-xs font-medium text-white border border-white/[0.08] transition-colors"
                  >
                    <Map className="w-3.5 h-3.5 text-[#49f264]" />
                    <span>Floor Plan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/organizer/schedule?expo=${expo._id}`)}
                    title="Schedule"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#181818] hover:bg-white/10 text-xs font-medium text-white border border-white/[0.08] transition-colors"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#49f264]" />
                    <span>Schedule</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(expo)}
                    title="Delete Expo"
                    className="p-2 rounded-xl bg-[#181818] hover:bg-rose-500/20 text-[#A0A0A0] hover:text-rose-400 border border-white/[0.08] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingExpo ? 'Edit Expo' : 'Create New Expo'}
        subtitle="Fill in the exhibition details, schedule window, and venue information."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              label="Title"
              required
              placeholder="e.g. Global Tech Summit 2026"
              value={formData.title}
              onChange={handleChange('title')}
            />
            <SelectField
              label="Category"
              options={EXPO_CATEGORIES}
              value={formData.category}
              onChange={handleChange('category')}
            />
          </div>

          <TextareaField
            label="Short Description"
            rows={2}
            placeholder="Brief one-line summary for expo cards..."
            value={formData.shortDescription}
            onChange={handleChange('shortDescription')}
          />

          <TextareaField
            label="Full Description"
            rows={4}
            placeholder="Detailed overview of the expo, tracks, and highlights..."
            value={formData.description}
            onChange={handleChange('description')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField
              label="Start Date"
              type="date"
              value={formData.startDate}
              onChange={handleChange('startDate')}
            />
            <InputField
              label="End Date"
              type="date"
              value={formData.endDate}
              onChange={handleChange('endDate')}
            />
            <InputField
              label="Registration Deadline"
              type="date"
              value={formData.registrationDeadline}
              onChange={handleChange('registrationDeadline')}
            />
          </div>

          <div className="pt-2 border-t border-white/[0.08]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A0A0A0] mb-3">
              Venue Details
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Venue Name"
                placeholder="Convention Center"
                value={formData.venueName}
                onChange={handleChange('venueName')}
              />
              <InputField
                label="Address"
                placeholder="123 Expo Blvd"
                value={formData.venueAddress}
                onChange={handleChange('venueAddress')}
              />
              <InputField
                label="City"
                placeholder="San Francisco"
                value={formData.venueCity}
                onChange={handleChange('venueCity')}
              />
              <InputField
                label="Country"
                placeholder="United States"
                value={formData.venueCountry}
                onChange={handleChange('venueCountry')}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/[0.08]">
            <InputField
              label="Max Attendees"
              type="number"
              min="0"
              placeholder="5000"
              value={formData.maxAttendees}
              onChange={handleChange('maxAttendees')}
            />
            <InputField
              label="Max Exhibitors"
              type="number"
              min="0"
              placeholder="150"
              value={formData.maxExhibitors}
              onChange={handleChange('maxExhibitors')}
            />
            <InputField
              label="Ticket Price ($)"
              type="number"
              min="0"
              placeholder="0"
              value={formData.ticketPrice}
              onChange={handleChange('ticketPrice')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Tags"
              placeholder="AI, Cloud, Hardware"
              helperText="Comma-separated"
              value={formData.tags}
              onChange={handleChange('tags')}
            />
            <InputField
              label="Theme"
              placeholder="Future of Enterprise"
              value={formData.theme}
              onChange={handleChange('theme')}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
            <Button
              variant="secondary"
              size="md"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
            >
              {editingExpo ? 'Save Changes' : 'Create Expo'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default OrganizerExpos;
