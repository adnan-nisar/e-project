import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileCheck2,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Calendar,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import Button from '../../components/common/Button';

const getBadgeStyle = (status) => {
  switch ((status || '').toLowerCase()) {
    case 'approved':
      return 'bg-[#49f264]/15 text-[#49f264] border-[#49f264]/30';
    case 'rejected':
      return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
    default:
      return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
  }
};

export const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMyApps = async () => {
    setIsLoading(true);
    setError(null);
    try {
      let res;
      try {
        res = await api.get('/exhibitors/me/applications');
      } catch {
        res = await api.get('/applications/my');
      }
      const list = res?.data?.applications || res?.data || res || [];
      setApplications(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err?.message || 'Failed to load applications');
      setApplications([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyApps();
  }, []);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Application History
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">My Expo Applications</h2>
          <p className="text-xs text-[#A0A0A0]">Track submission status, assigned booths, and organizer feedback</p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchMyApps}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
          <Link to="/exhibitor/browse-expos">
            <Button variant="primary" size="sm">
              Apply for Expo
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs text-rose-300">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </span>
          <button type="button" onClick={fetchMyApps} className="font-bold text-white hover:text-[#49f264]">
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-[#121212] border border-white/[0.08] p-8">
          <FileCheck2 className="w-12 h-12 text-[#A0A0A0] mx-auto mb-3" />
          <h3 className="text-xl font-bold text-white mb-2">No Applications Yet</h3>
          <p className="text-xs text-[#A0A0A0] max-w-md mx-auto mb-6">
            You have not applied to any expos yet. Browse open exhibitions to submit your booth application.
          </p>
          <Link to="/exhibitor/browse-expos">
            <Button variant="primary" size="md">Browse Open Expos</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app, index) => {
            const expoTitle = app.expo?.title || app.expoTitle || 'Exhibition Application';
            const appliedDate = app.createdAt || app.appliedDate;
            const boothPref = app.boothPreference || (Array.isArray(app.boothPreferences) ? app.boothPreferences[0] : null);
            const assignedBooth = app.assignedBooth?.boothNumber || app.booth?.boothNumber || (typeof app.assignedBooth === 'string' ? app.assignedBooth : null);
            const rejectionReason = app.rejectionReason || app.reviewNotes || (app.status === 'rejected' ? app.notes : null);

            return (
              <motion.div
                key={app._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.04 }}
                className="p-6 rounded-3xl bg-[#121212] border border-white/[0.08] flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${getBadgeStyle(app.status)}`}>
                      {app.status || 'pending'}
                    </span>
                    <span className="text-xs text-[#A0A0A0] font-mono flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Applied {formatDate(appliedDate)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white">{expoTitle}</h3>

                  {boothPref && (
                    <p className="text-xs text-[#A0A0A0]">
                      Requested Tier: <span className="text-white font-medium">{boothPref}</span>
                    </p>
                  )}

                  {app.status === 'approved' && (
                    <p className="text-xs text-[#49f264] font-semibold flex items-center gap-1.5 pt-1">
                      <CheckCircle2 className="w-4 h-4" />
                      {assignedBooth ? `Assigned Booth: ${assignedBooth}` : 'Approved — Ready for booth selection'}
                    </p>
                  )}

                  {app.status === 'rejected' && rejectionReason && (
                    <div className="mt-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-start gap-2">
                      <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold block text-[10px] uppercase tracking-wider text-rose-400">
                          Rejection Reason
                        </span>
                        <span>{rejectionReason}</span>
                      </div>
                    </div>
                  )}

                  {app.status === 'pending' && (
                    <p className="text-xs text-amber-400/90 flex items-center gap-1.5 pt-1">
                      <Clock className="w-3.5 h-3.5" /> Under organizer review
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 self-end md:self-center">
                  {app.status === 'approved' && (
                    <Link to="/exhibitor/booth-selection">
                      <Button variant="primary" size="sm" leftIcon={<MapPin className="w-3.5 h-3.5" />}>
                        Select Booth
                      </Button>
                    </Link>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
