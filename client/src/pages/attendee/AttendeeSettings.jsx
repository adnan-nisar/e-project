import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import InputField from '../../components/forms/InputField';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Download, Trash2, ShieldCheck, CheckCircle2, AlertTriangle, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AttendeeSettings = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // GDPR State
  const [isExporting, setIsExporting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');
  const [deleteReason, setDeleteReason] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Privacy consents state
  const [consents, setConsents] = useState({
    marketing_email: true,
    directory_listing: true,
    analytics_cookies: true,
  });
  const [savingConsents, setSavingConsents] = useState(false);

  useEffect(() => {
    // Fetch consents if available
    const fetchConsents = async () => {
      try {
        const res = await api.get('/privacy/consent');
        if (res?.data && Array.isArray(res.data)) {
          const map = { ...consents };
          res.data.forEach((c) => {
            if (c.consentType in map) {
              map[c.consentType] = c.granted;
            }
          });
          setConsents(map);
        }
      } catch (err) {
        // Fallback default
      }
    };
    fetchConsents();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await updateProfile({ name, email });
      toast.success('Attendee profile updated successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const data = await api.get('/privacy/export');
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(data, null, 2)
      )}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute(
        'download',
        `eventsphere-user-archive-${user?._id || 'data'}.json`
      );
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      toast.success('Personal archive exported successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to export your data archive.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleConsentToggle = async (consentType) => {
    const updated = !consents[consentType];
    const newConsents = { ...consents, [consentType]: updated };
    setConsents(newConsents);
    setSavingConsents(true);
    try {
      await api.post('/privacy/consent', {
        consents: [{ consentType, granted: updated }],
      });
      toast.success('Privacy preferences updated.');
    } catch (err) {
      toast.error('Failed to update consent.');
      // revert
      setConsents((prev) => ({ ...prev, [consentType]: !updated }));
    } finally {
      setSavingConsents(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmationText !== 'DELETE') {
      toast.error('Please type DELETE to confirm account erasure');
      return;
    }
    setIsDeleting(true);
    try {
      await api.post('/privacy/delete-request', {
        confirm: true,
        reason: deleteReason || 'User requested self-service erasure',
      });
      toast.success('Account anonymized and deleted. Goodbye.');
      setShowDeleteModal(false);
      await logout();
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Failed to erase account.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl pb-12">
      <div>
        <h2 className="text-3xl font-black text-white tracking-tight">Account & Privacy Settings</h2>
        <p className="text-xs text-gray-400 mt-1">
          Manage your credentials, GDPR compliance data, and digital permissions
        </p>
      </div>

      {/* Profile & Credentials */}
      <div className="p-8 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark">
        <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#49f264]" /> Profile Credentials
        </h3>
        <p className="text-xs text-gray-400 mb-6">
          Your public name and authentication credentials across EventSphere
        </p>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <InputField
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <InputField
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <InputField
            label="Change Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helperText="Leave empty to maintain existing password"
          />

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <Button type="submit" variant="primary" size="md" isLoading={isLoading}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </div>

      {/* GDPR Data Portability & Preferences */}
      <div className="p-8 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#49f264]" />
            GDPR & Privacy Rights (EU/UK/CCPA)
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Exercise your rights to data portability, consent controls, and account erasure.
          </p>
        </div>

        {/* Consents list */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/5">
            <div>
              <p className="text-sm font-semibold text-white">Event Recommendations & Updates</p>
              <p className="text-xs text-gray-400">
                Receive curated invitations and updates about trade shows in your sectors
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleConsentToggle('marketing_email')}
              className={`w-12 h-6 rounded-full transition-colors relative flex items-center p-1 ${
                consents.marketing_email ? 'bg-[#49f264]' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-black transition-transform ${
                  consents.marketing_email ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/5">
            <div>
              <p className="text-sm font-semibold text-white">Exhibitor Networking Directory</p>
              <p className="text-xs text-gray-400">
                Allow verified registered exhibitors to view your profile for B2B appointment requests
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleConsentToggle('directory_listing')}
              className={`w-12 h-6 rounded-full transition-colors relative flex items-center p-1 ${
                consents.directory_listing ? 'bg-[#49f264]' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-black transition-transform ${
                  consents.directory_listing ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/5">
            <div>
              <p className="text-sm font-semibold text-white">Analytics & Performance Cookies</p>
              <p className="text-xs text-gray-400">
                Help us improve platform reliability with anonymized telemetry
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleConsentToggle('analytics_cookies')}
              className={`w-12 h-6 rounded-full transition-colors relative flex items-center p-1 ${
                consents.analytics_cookies ? 'bg-[#49f264]' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-black transition-transform ${
                  consents.analytics_cookies ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Data Portability (Export) */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Download className="w-4 h-4 text-[#49f264]" />
              Data Portability (GDPR Article 20)
            </h4>
            <p className="text-xs text-gray-400 mt-0.5">
              Download a complete machine-readable JSON archive of your registrations, passes, and bookmarks.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleExportData}
            isLoading={isExporting}
            className="flex-shrink-0"
          >
            Export My Data
          </Button>
        </div>

        {/* Danger Zone: Right to Erasure */}
        <div className="pt-6 border-t border-rose-500/20 bg-rose-500/[0.02] -mx-8 -mb-8 p-8 rounded-b-3xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-rose-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Right to Erasure (GDPR Article 17)
              </h4>
              <p className="text-xs text-gray-400 mt-0.5 max-w-lg">
                Permanently anonymize your personal records and erase all badge identifiers and bookmarks.
                This action is irreversible.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowDeleteModal(true)}
              className="border-rose-500/40 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500 flex-shrink-0"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Account
            </Button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Erasure */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Confirm Account Erasure"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-rose-200 leading-relaxed">
              <strong>Warning:</strong> You are about to invoke the GDPR Right to Erasure. Your personal
              name, email, passes, and bookmarks will be completely anonymized or removed. You will be
              immediately logged out.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">
              Feedback or reason for leaving (optional):
            </label>
            <textarea
              rows={3}
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Tell us what we could have done better..."
              className="w-full bg-[#181818] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#49f264]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">
              To proceed, please type <span className="text-white font-mono font-bold">DELETE</span> below:
            </label>
            <input
              type="text"
              value={deleteConfirmationText}
              onChange={(e) => setDeleteConfirmationText(e.target.value)}
              placeholder="DELETE"
              className="w-full bg-[#181818] border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white placeholder-gray-600 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDeleteAccount}
              isLoading={isDeleting}
              disabled={deleteConfirmationText !== 'DELETE'}
              className="border-rose-500 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
            >
              Permanently Erase
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AttendeeSettings;
