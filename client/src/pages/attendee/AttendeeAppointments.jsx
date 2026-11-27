import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar,
  Clock,
  Building2,
  RefreshCw,
  Plus,
  AlertCircle,
} from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const AttendeeAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [exhibitors, setExhibitors] = useState([]);
  const [expos, setExpos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    exhibitorId: '',
    expoId: '',
    requestedDate: '',
    duration: 30,
    notes: '',
  });

  const fetchAppointments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get('/appointments/my');
      const list = res?.data || res || [];
      setAppointments(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err?.message || 'Failed to load appointments');
      setAppointments([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const openRequestModal = async () => {
    setIsModalOpen(true);
    if (exhibitors.length === 0 || expos.length === 0) {
      const [exRes, expRes] = await Promise.allSettled([
        api.get('/exhibitors'),
        api.get('/expos?status=published'),
      ]);
      if (exRes.status === 'fulfilled') {
        const list = exRes.value?.data || exRes.value || [];
        const safe = Array.isArray(list) ? list : [];
        setExhibitors(safe);
        if (safe[0]?._id) setFormData((p) => ({ ...p, exhibitorId: p.exhibitorId || safe[0]._id }));
      }
      if (expRes.status === 'fulfilled') {
        const list = expRes.value?.data || expRes.value || [];
        const safe = Array.isArray(list) ? list : [];
        setExpos(safe);
        if (safe[0]?._id) setFormData((p) => ({ ...p, expoId: p.expoId || safe[0]._id }));
      }
    }
  };

  const handleRequestAppointment = async (e) => {
    e.preventDefault();
    if (!formData.exhibitorId || !formData.expoId || !formData.requestedDate) {
      toast.error('Please select an exhibitor, expo, and date/time');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/appointments', formData);
      toast.success('Appointment request sent');
      setIsModalOpen(false);
      setFormData((p) => ({ ...p, requestedDate: '', notes: '' }));
      await fetchAppointments();
    } catch (err) {
      toast.error(err?.message || 'Failed to request appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    try {
      try {
        await api.put(`/appointments/${id}/cancel`);
      } catch {
        await api.put(`/appointments/${id}/status`, { status: 'cancelled' });
      }
      toast.success('Appointment cancelled');
      await fetchAppointments();
    } catch (err) {
      toast.error(err?.message || 'Failed to cancel appointment');
    }
  };

  const getStatusBadge = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'confirmed':
      case 'approved':
        return 'bg-[#49f264]/15 text-[#49f264] border-[#49f264]/30';
      case 'rejected':
      case 'cancelled':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      default:
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            B2B Networking
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Appointments</h1>
          <p className="text-xs text-[#A0A0A0] mt-1">
            Schedule and track one-on-one consultations with participating exhibitors.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchAppointments}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={openRequestModal}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Request Meeting
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-48 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-[#121212] border border-white/[0.08] p-8">
          <Calendar className="w-12 h-12 text-[#A0A0A0] mx-auto mb-3" />
          <h3 className="text-xl font-bold text-white mb-2">No Scheduled Appointments</h3>
          <p className="text-[#A0A0A0] text-xs max-w-md mx-auto mb-6">
            Request a one-on-one meeting with an exhibitor to discuss products, demos, or partnerships.
          </p>
          <Button variant="primary" size="md" onClick={openRequestModal} leftIcon={<Plus className="w-4 h-4" />}>
            Request Your First Meeting
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {appointments.map((appt) => {
            const meetingDate = appt.requestedDate || appt.preferredDate;
            return (
              <div
                key={appt._id}
                className="bg-[#121212] border border-white/[0.08] rounded-3xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${getStatusBadge(appt.status)}`}>
                      {appt.status || 'pending'}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-[#A0A0A0] font-mono">
                      <Clock className="w-3.5 h-3.5 text-[#49f264]" />
                      <span>{appt.duration ? `${appt.duration} min` : '30 min'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#181818] border border-white/[0.08] flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-6 h-6 text-[#49f264]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-white truncate">
                        {appt.exhibitor?.companyName || 'Exhibitor'}
                      </h3>
                      <p className="text-xs text-[#49f264] font-medium truncate">
                        {appt.expo?.title || 'Expo Consultation'}
                      </p>
                    </div>
                  </div>

                  {appt.notes && (
                    <div className="p-3.5 rounded-2xl bg-[#181818] border border-white/[0.08] mb-4 text-xs">
                      <span className="text-[#A0A0A0] block mb-1 font-semibold uppercase text-[10px]">
                        Meeting Notes
                      </span>
                      <p className="text-white">{appt.notes}</p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs">
                  <span className="text-[#A0A0A0]">
                    Date: <strong className="text-white">{formatDate(meetingDate)}</strong>
                  </span>

                  {appt.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(appt._id)}
                      className="text-rose-400 hover:underline font-semibold"
                    >
                      Cancel Request
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Request Meeting Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Request Exhibitor Meeting"
        subtitle="Schedule a one-on-one booth consultation"
      >
        <form onSubmit={handleRequestAppointment} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
              Exhibitor
            </label>
            <select
              required
              value={formData.exhibitorId}
              onChange={(e) => setFormData({ ...formData, exhibitorId: e.target.value })}
              className="w-full bg-[#181818] text-white text-xs p-3.5 rounded-2xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            >
              <option value="">Select Exhibitor</option>
              {exhibitors.map((ex) => (
                <option key={ex._id} value={ex._id}>
                  {ex.companyName} {ex.industry ? `(${ex.industry})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
              Expo
            </label>
            <select
              required
              value={formData.expoId}
              onChange={(e) => setFormData({ ...formData, expoId: e.target.value })}
              className="w-full bg-[#181818] text-white text-xs p-3.5 rounded-2xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            >
              <option value="">Select Expo</option>
              {expos.map((exp) => (
                <option key={exp._id} value={exp._id}>
                  {exp.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
                Preferred Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={formData.requestedDate}
                onChange={(e) => setFormData({ ...formData, requestedDate: e.target.value })}
                className="w-full bg-[#181818] text-white text-xs p-3.5 rounded-2xl border border-white/[0.08] outline-none focus:border-[#49f264]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
                Duration
              </label>
              <select
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                className="w-full bg-[#181818] text-white text-xs p-3.5 rounded-2xl border border-white/[0.08] outline-none focus:border-[#49f264]"
              >
                <option value={15}>15 Minutes</option>
                <option value={30}>30 Minutes</option>
                <option value={45}>45 Minutes</option>
                <option value={60}>60 Minutes</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
              Agenda / Notes
            </label>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Topics you would like to discuss..."
              className="w-full bg-[#181818] text-white text-xs p-3.5 rounded-2xl border border-white/[0.08] outline-none focus:border-[#49f264] resize-none"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Send Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AttendeeAppointments;
