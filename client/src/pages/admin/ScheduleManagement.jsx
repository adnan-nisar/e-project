import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Clock, Users, MapPin, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { expoService } from '../../services/expoService';
import { sessionService } from '../../services/sessionService';
import { formatDate, formatTime } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import InputField from '../../components/forms/InputField';
import TextareaField from '../../components/forms/TextareaField';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const toDateTimeLocal = (isoStr) => {
  if (!isoStr) return '';
  const date = new Date(isoStr);
  if (isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
};

export const ScheduleManagement = () => {
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [sessions, setSessions] = useState([]);
  const [isLoadingExpos, setIsLoadingExpos] = useState(true);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);

  // Create / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    location: '',
    speakers: '',
    capacity: '',
  });

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchExpos = async () => {
      setIsLoadingExpos(true);
      try {
        const res = await expoService.getAllExpos({ limit: 100 });
        const list = res?.data?.expos || res?.data || res || [];
        const expoList = Array.isArray(list) ? list : [];
        setExpos(expoList);
        if (expoList.length > 0) {
          setSelectedExpoId(expoList[0]._id);
        }
      } catch (err) {
        toast.error(err.message || 'Failed to load expos');
        setExpos([]);
      } finally {
        setIsLoadingExpos(false);
      }
    };
    fetchExpos();
  }, []);

  const fetchSessions = useCallback(async () => {
    if (!selectedExpoId) {
      setSessions([]);
      return;
    }
    setIsLoadingSessions(true);
    try {
      const res = await api.get('/sessions', { params: { expoId: selectedExpoId } });
      const list = res?.data?.sessions || res?.data || res || [];
      setSessions(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load sessions');
      setSessions([]);
    } finally {
      setIsLoadingSessions(false);
    }
  }, [selectedExpoId]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleOpenCreate = () => {
    setEditingSession(null);
    setFormData({
      title: '',
      description: '',
      startTime: '',
      endTime: '',
      location: '',
      speakers: '',
      capacity: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sess) => {
    setEditingSession(sess);
    const speakersStr = Array.isArray(sess.speakers)
      ? sess.speakers.map((s) => (typeof s === 'string' ? s : s.name)).filter(Boolean).join(', ')
      : sess.speaker || '';

    setFormData({
      title: sess.title || '',
      description: sess.description || '',
      startTime: toDateTimeLocal(sess.startTime),
      endTime: toDateTimeLocal(sess.endTime),
      location: sess.location || sess.room || '',
      speakers: speakersStr,
      capacity: sess.maxAttendees || sess.capacity || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveSession = async (e) => {
    e.preventDefault();
    if (!selectedExpoId) {
      toast.error('Please select an expo first');
      return;
    }

    const parsedSpeakers = formData.speakers
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ name }));

    const payload = {
      title: formData.title,
      description: formData.description,
      startTime: new Date(formData.startTime).toISOString(),
      endTime: new Date(formData.endTime).toISOString(),
      location: formData.location,
      expoId: selectedExpoId,
      speakers: parsedSpeakers,
    };

    if (formData.capacity) {
      payload.maxAttendees = Number(formData.capacity);
      payload.capacity = Number(formData.capacity);
    }

    try {
      setIsSubmitting(true);
      if (editingSession) {
        await sessionService.updateSession(editingSession._id, payload);
        toast.success('Session updated');
      } else {
        await sessionService.createSession(payload);
        toast.success('Session scheduled successfully');
      }
      setIsModalOpen(false);
      fetchSessions();
    } catch (err) {
      toast.error(err.message || 'Failed to save session');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await sessionService.deleteSession(deleteTarget._id);
      toast.success('Session removed');
      setDeleteTarget(null);
      fetchSessions();
    } catch (err) {
      toast.error(err.message || 'Failed to delete session');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatSpeakers = (sess) => {
    if (Array.isArray(sess.speakers) && sess.speakers.length > 0) {
      return sess.speakers
        .map((s) => (typeof s === 'string' ? s : s.name))
        .filter(Boolean)
        .join(', ');
    }
    return sess.speaker || 'TBA';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Program & Keynotes
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Schedule & Agenda Management
          </h2>
          <p className="text-xs text-[#A0A0A0] mt-1">
            Configure stages, speaker sessions, and keynote itineraries per expo
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          disabled={!selectedExpoId}
          onClick={handleOpenCreate}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add Session
        </Button>
      </div>

      {/* Expo Selector Bar */}
      <div className="p-4 bg-[#121212] border border-white/[0.08] rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <label
            htmlFor="expo-selector"
            className="text-xs font-bold uppercase tracking-wider text-[#A0A0A0] whitespace-nowrap"
          >
            Select Expo:
          </label>
          <select
            id="expo-selector"
            value={selectedExpoId}
            onChange={(e) => setSelectedExpoId(e.target.value)}
            disabled={isLoadingExpos || expos.length === 0}
            className="w-full sm:max-w-md bg-[#181818] text-white text-xs p-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          >
            {expos.length === 0 ? (
              <option value="">No expos available</option>
            ) : (
              expos.map((expo) => (
                <option key={expo._id} value={expo._id}>
                  {expo.title}
                </option>
              ))
            )}
          </select>
        </div>
        <span className="text-xs text-[#A0A0A0]">
          {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'} scheduled
        </span>
      </div>

      {/* Session Timeline View */}
      {isLoadingExpos || isLoadingSessions ? (
        <div className="py-24 flex justify-center bg-[#121212] border border-white/[0.08] rounded-3xl">
          <LoadingSpinner size="lg" text="Loading schedule..." />
        </div>
      ) : sessions.length === 0 ? (
        <div className="py-20 text-center bg-[#121212] border border-white/[0.08] rounded-3xl text-[#A0A0A0] text-sm">
          {selectedExpoId
            ? 'No sessions scheduled for this expo yet.'
            : 'Select an expo to view and manage its schedule.'}
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((sess) => (
            <div
              key={sess._id}
              className="p-6 rounded-3xl bg-[#121212] border border-white/[0.08] hover:border-[#49f264]/40 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-5">
                <div className="p-3 rounded-2xl bg-[#181818] border border-[#49f264]/30 text-[#49f264] text-center flex-shrink-0 min-w-[90px]">
                  <Clock className="w-4 h-4 mx-auto mb-1" />
                  <span className="text-xs font-mono font-bold block">
                    {formatTime(sess.startTime)}
                  </span>
                  <span className="text-[10px] text-[#A0A0A0] block mt-0.5">
                    {formatDate(sess.startTime)}
                  </span>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    {sess.location && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#181818] border border-white/[0.08] text-[#A0A0A0]">
                        <MapPin className="w-3 h-3 text-[#49f264]" />
                        {sess.location}
                      </span>
                    )}
                    {(sess.maxAttendees || sess.capacity) && (
                      <span className="text-[11px] font-mono text-[#666666]">
                        Capacity: {sess.maxAttendees || sess.capacity}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-white">{sess.title}</h3>
                  {sess.description && (
                    <p className="text-xs text-[#A0A0A0] mt-1 line-clamp-2">{sess.description}</p>
                  )}
                  <p className="text-xs text-[#A0A0A0] mt-2 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#49f264]" />
                    <span>{formatSpeakers(sess)}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(sess)}
                  className="p-2 rounded-xl bg-[#181818] border border-white/[0.08] hover:border-[#49f264]/40 text-[#A0A0A0] hover:text-[#49f264] transition-colors"
                  title="Edit session"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(sess)}
                  className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 transition-colors"
                  title="Delete session"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSession ? 'Edit Agenda Session' : 'Schedule New Session'}
        subtitle="Manage session timing, stage location, and speakers"
      >
        <form onSubmit={handleSaveSession} className="space-y-4">
          <InputField
            label="Session Title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. NextGen Industrial Automation"
          />

          <TextareaField
            label="Description"
            required
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the session topics and takeaways (min 10 characters)..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Start Time"
              type="datetime-local"
              required
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            />
            <InputField
              label="End Time"
              type="datetime-local"
              required
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Location / Stage"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g. Hall A, Stage 1"
            />
            <InputField
              label="Capacity"
              type="number"
              min="1"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              placeholder="e.g. 250"
            />
          </div>

          <InputField
            label="Speakers (comma-separated)"
            value={formData.speakers}
            onChange={(e) => setFormData({ ...formData, speakers: e.target.value })}
            placeholder="e.g. Dr. Jane Smith, Marcus Vance"
          />

          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              {editingSession ? 'Update Session' : 'Add to Schedule'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Session Removal"
        subtitle="This action cannot be undone"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#181818] border border-white/[0.08]">
            <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-[#A0A0A0] leading-relaxed">
              Are you sure you want to delete{' '}
              <strong className="text-white">{deleteTarget?.title}</strong> from the schedule?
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
              Delete Session
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
};

export default ScheduleManagement;
