import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, MapPin, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const MyRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchRegistrations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get('/registrations/my');
      const list = res?.data || res || [];
      setRegistrations(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err?.message || 'Failed to load registrations');
      setRegistrations([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setIsCancelling(true);
    try {
      try {
        await api.delete(`/registrations/${cancelTarget._id}`);
      } catch {
        await api.put(`/registrations/${cancelTarget._id}/cancel`);
      }
      setRegistrations((prev) => prev.filter((r) => r._id !== cancelTarget._id));
      toast.success('Registration cancelled');
      setCancelTarget(null);
    } catch (err) {
      toast.error(err?.message || 'Failed to cancel registration');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Event Credentials
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">My Registered Passes</h2>
          <p className="text-xs text-[#A0A0A0]">Present your digital pass code at convention entry gates</p>
        </div>
        <Link to="/attendee/explore">
          <Button variant="primary" size="sm">Explore More Expos</Button>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-44 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : registrations.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-[#121212] border border-white/[0.08] p-8">
          <Ticket className="w-12 h-12 text-[#A0A0A0] mx-auto mb-3" />
          <h3 className="text-xl font-bold text-white mb-2">No Active Registrations</h3>
          <p className="text-xs text-[#A0A0A0] max-w-md mx-auto mb-6">
            You have not registered for any expos yet. Browse upcoming expos to reserve your pass.
          </p>
          <Link to="/attendee/explore">
            <Button variant="primary" size="md">Explore Expos</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {registrations.map((reg) => {
            const expo = reg.expo || {};
            const venueText =
              typeof expo.venue === 'string'
                ? expo.venue
                : expo.venue?.name || expo.venue?.city || 'Main Exhibition Center';
            const passCode = reg.registrationCode || reg._id?.slice(-8).toUpperCase();

            return (
              <div
                key={reg._id}
                className="p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08] flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#49f264]/15 text-[#49f264] border border-[#49f264]/30 uppercase">
                      {reg.ticketType || reg.ticketTier || 'Visitor Pass'}
                    </span>
                    <span className="text-xs text-[#49f264] font-semibold flex items-center gap-1 capitalize">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {reg.status || 'Confirmed'}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {expo.title || 'Registered Expo'}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#A0A0A0]">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#49f264]" />
                      {formatDate(expo.startDate)}
                      {expo.endDate ? ` - ${formatDate(expo.endDate)}` : ''}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#49f264]" /> {venueText}
                    </span>
                  </div>

                  <p className="text-xs font-mono text-[#A0A0A0] pt-1">
                    Pass Code: <span className="text-white font-bold">{passCode}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end md:self-center">
                  <Link to="/attendee/floor-plan">
                    <Button variant="secondary" size="sm">View Floor Plan</Button>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setCancelTarget(reg)}
                    className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors"
                    title="Cancel registration"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <Modal
          isOpen={Boolean(cancelTarget)}
          onClose={() => setCancelTarget(null)}
          title="Cancel Registration"
          subtitle={cancelTarget.expo?.title || 'Expo Pass'}
        >
          <div className="space-y-4">
            <p className="text-xs text-[#A0A0A0]">
              Are you sure you want to cancel your registration for{' '}
              <strong className="text-white">{cancelTarget.expo?.title || 'this expo'}</strong>?
              This will release your visitor pass.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={() => setCancelTarget(null)}>
                Keep Pass
              </Button>
              <Button variant="danger" isLoading={isCancelling} onClick={handleConfirmCancel}>
                Confirm Cancellation
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default MyRegistrations;
