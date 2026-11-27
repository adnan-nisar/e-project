import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Clock,
  MapPin,
  Users,
  Pencil,
  Trash2,
  CalendarClock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { sessionService } from '../../services/sessionService';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import InputField from '../../components/forms/InputField';
import SelectField from '../../components/forms/SelectField';
import TextareaField from '../../components/forms/TextareaField';
import { formatDate, formatTime } from '../../utils/formatters';

const INITIAL_FORM = {
  title: '',
  description: '',
  startTime: '',
  endTime: '',
  location: '',
  speakers: '',
  capacity: '',
};

const toDateTimeLocal = (value) => {
  if (!value) return '';
  try {
    const d = new Date(value);
    if (isNaN(d.getTime())) return '';
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  } catch {
    return '';
  }
};

export const OrganizerSchedule = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState(searchParams.get('expo') || '');
  const [sessions, setSessions] = useState([]);
  const [isLoadingExpos, setIsLoadingExpos] = useState(true);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  useEffect(() => {
    const fetchExpos = async () => {
      setIsLoadingExpos(true);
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
        const normalized = Array.isArray(list) ? list : [];
        setExpos(normalized);

        const paramExpo = searchParams.get('expo');
        if (paramExpo) {
          setSelectedExpoId(paramExpo);
        } else if (normalized.length > 0) {
          setSelectedExpoId(normalized[0]._id);
        }
      } catch (err) {
        toast.error(err.message || 'Failed to load expos');
      } finally {
        setIsLoadingExpos(false);
      }
    };
    fetchExpos();
  }, []);

  const fetchSessions = async (expoId) => {
    if (!expoId) {
      setSessions([]);
      return;
    }
    setIsLoadingSessions(true);
    try {
      const res = await sessionService.getSessionsByExpoId(expoId);
      const list = Array.isArray(res)
        ? res
        : res?.data?.sessions || res?.sessions || res?.data || [];
      setSessions(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load sessions');
      setSessions([]);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  useEffect(() => {
    if (selectedExpoId) {
      fetchSessions(selectedExpoId);
    }
  }, [selectedExpoId]);

  const sortedSessions = useMemo(() => {
    return [...sessions].sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  }, [sessions]);

  const handleExpoChange = (e) => {
    const nextId = e.target.value;
    setSelectedExpoId(nextId);
    if (nextId) {
      setSearchParams({ expo: nextId });
    } else {
      setSearchParams({});
    }
  };

  const openCreateModal = () => {
    setEditingSession(null);
    setFormData(INITIAL_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (session) => {
    setEditingSession(session);
    const speakersStr = Array.isArray(session.speakers)
      ? session.speakers
          .map((s) => (typeof s === 'string' ? s : s?.name || ''))
          .filter(Boolean)
          .join(', ')
      : session.speakers || '';

    setFormData({
      title: session.title || '',
      description: session.description || '',
      startTime: toDateTimeLocal(session.startTime),
      endTime: toDateTimeLocal(session.endTime),
      location: session.location || '',
      speakers: speakersStr,
      capacity: session.capacity ?? '',
    });
    setIsModalOpen(true);
  };

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.startTime || !formData.endTime) {
      toast.error('Title, start time, and end time are required');
      return;
    }

    const speakersArray = formData.speakers
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      startTime: formData.startTime,
      endTime: formData.endTime,
      location: formData.location.trim(),
      speakers: speakersArray,
      capacity: formData.capacity !== '' ? Number(formData.capacity) : undefined,
      expoId: selectedExpoId,
    };

    setIsSubmitting(true);
    try {
      if (editingSession?._id) {
        await api.put(`/sessions/${editingSession._id}`, payload);
        toast.success('Session updated');
      } else {
        await api.post('/sessions', payload);
        toast.success('Session created');
      }
      setIsModalOpen(false);
      fetchSessions(selectedExpoId);
    } catch (err) {
      toast.error(err.message || 'Failed to save session');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (session) => {
    if (!window.confirm(`Delete session "${session.title}"?`)) {
      return;
    }
    try {
      await api.delete(`/sessions/${session._id}`);
      toast.success('Session deleted');
      setSessions((prev) => prev.filter((s) => s._id !== session._id));
    } catch (err) {
      toast.error(err.message || 'Failed to delete session');
    }
  };

  const expoOptions = expos.map((expo) => ({
    value: expo._id,
    label: expo.title,
  }));

  const formatSpeakers = (speakers) => {
    if (!speakers) return 'TBA';
    if (Array.isArray(speakers)) {
      const names = speakers
        .map((s) => (typeof s === 'string' ? s : s?.name))
        .filter(Boolean);
      return names.length > 0 ? names.join(', ') : 'TBA';
    }
    return String(speakers);
  };

  return (
    <div className="space-y-6 pb-12 text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#121212] border border-white/[0.08]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Schedule Management
          </h1>
          <p className="text-sm text-[#A0A0A0] mt-1">
            Organize keynotes, panels, and workshops for your selected expo.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="w-full sm:w-64">
            <SelectField
              placeholder={isLoadingExpos ? 'Loading expos...' : 'Select an expo'}
              options={expoOptions}
              value={selectedExpoId}
              onChange={handleExpoChange}
              disabled={isLoadingExpos}
            />
          </div>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            disabled={!selectedExpoId}
            onClick={openCreateModal}
          >
            Create Session
          </Button>
        </div>
      </div>

      {/* Timeline */}
      {isLoadingSessions ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-[#121212] border border-white/[0.08] animate-pulse"
            />
          ))}
        </div>
      ) : !selectedExpoId ? (
        <div className="p-12 rounded-2xl bg-[#121212] border border-white/[0.08] text-center">
          <CalendarClock className="w-10 h-10 text-[#666666] mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">Select an Expo</h3>
          <p className="text-sm text-[#A0A0A0] mt-1">
            Choose an expo from the dropdown above to view and manage its schedule.
          </p>
        </div>
      ) : sortedSessions.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#121212] border border-white/[0.08] text-center">
          <CalendarClock className="w-10 h-10 text-[#666666] mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">No sessions scheduled</h3>
          <p className="text-sm text-[#A0A0A0] mt-1 mb-5">
            Add your first session to start building the event timeline.
          </p>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={openCreateModal}
          >
            Create Session
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedSessions.map((session, idx) => (
            <motion.div
              key={session._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.04 }}
              className="p-5 rounded-2xl bg-[#121212] border border-white/[0.08] hover:border-white/20 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#49f264] font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDate(session.startTime)} · {formatTime(session.startTime)} -{' '}
                    {formatTime(session.endTime)}
                  </span>
                  {session.capacity !== undefined && session.capacity !== null && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#181818] text-[#A0A0A0] border border-white/[0.08]">
                      Capacity: {session.capacity}
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-white">{session.title}</h3>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#A0A0A0]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#666666]" />
                    {session.location || 'Main Hall'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#666666]" />
                    {formatSpeakers(session.speakers)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditModal(session)}
                  title="Edit Session"
                  className="p-2 rounded-xl bg-[#181818] hover:bg-white/10 text-[#A0A0A0] hover:text-white border border-white/[0.08] transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(session)}
                  title="Delete Session"
                  className="p-2 rounded-xl bg-[#181818] hover:bg-rose-500/20 text-[#A0A0A0] hover:text-rose-400 border border-white/[0.08] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSession ? 'Edit Session' : 'Create Session'}
        subtitle="Configure session timing, speakers, and room capacity."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="Session Title"
            required
            placeholder="e.g. Keynote: AI in Production"
            value={formData.title}
            onChange={handleChange('title')}
          />

          <TextareaField
            label="Description"
            rows={3}
            placeholder="What will attendees learn in this session?"
            value={formData.description}
            onChange={handleChange('description')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Start Time"
              type="datetime-local"
              required
              value={formData.startTime}
              onChange={handleChange('startTime')}
            />
            <InputField
              label="End Time"
              type="datetime-local"
              required
              value={formData.endTime}
              onChange={handleChange('endTime')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Location"
              placeholder="Hall A - Stage 1"
              value={formData.location}
              onChange={handleChange('location')}
            />
            <InputField
              label="Capacity"
              type="number"
              min="1"
              placeholder="200"
              value={formData.capacity}
              onChange={handleChange('capacity')}
            />
          </div>

          <InputField
            label="Speakers"
            placeholder="Jane Doe, John Smith"
            helperText="Comma-separated"
            value={formData.speakers}
            onChange={handleChange('speakers')}
          />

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
              {editingSession ? 'Save Changes' : 'Create Session'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default OrganizerSchedule;
