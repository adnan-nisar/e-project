import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, Sliders } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import InputField from '../../components/forms/InputField';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const AdminSettings = () => {
  const { user, refetchUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Platform toggles
  const [allowRegistrations, setAllowRegistrations] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoadingProfile(true);
      try {
        const res = await api.get('/users/me');
        const profile = res?.data?.user || res?.data || res;
        if (profile) {
          setName(profile.name || '');
          setEmail(profile.email || '');
        }
      } catch (err) {
        if (user) {
          setName(user.name || '');
          setEmail(user.email || '');
        } else {
          toast.error(err.message || 'Failed to load profile');
        }
      } finally {
        setIsLoadingProfile(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      await api.put('/users/me', { name, email });
      if (refetchUser) {
        await refetchUser();
      }
      toast.success('Admin profile saved successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setIsUpdatingPassword(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(err.message || 'Failed to change password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8 max-w-4xl"
    >
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
          Configuration
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          System & Account Settings
        </h2>
        <p className="text-xs text-[#A0A0A0] mt-1">
          Manage administrator credentials and global platform parameters
        </p>
      </div>

      {/* Account Info Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08]">
        <div className="flex items-center gap-2.5 mb-6">
          <User className="w-5 h-5 text-[#49f264]" />
          <h3 className="text-lg font-bold text-white">Profile Information</h3>
        </div>
        {isLoadingProfile ? (
          <div className="py-8 flex justify-center">
            <LoadingSpinner size="md" text="Loading profile..." />
          </div>
        ) : (
          <form onSubmit={handleUpdateProfile} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Display Name"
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
            <Button type="submit" variant="primary" size="md" isLoading={isUpdatingProfile}>
              Save Changes
            </Button>
          </form>
        )}
      </div>

      {/* Change Password Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08]">
        <div className="flex items-center gap-2.5 mb-6">
          <Lock className="w-5 h-5 text-[#49f264]" />
          <h3 className="text-lg font-bold text-white">Security & Password</h3>
        </div>
        <form onSubmit={handleChangePassword} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Current Password"
              type="password"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
            <InputField
              label="New Password"
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" variant="secondary" size="md" isLoading={isUpdatingPassword}>
            Update Password
          </Button>
        </form>
      </div>

      {/* Global Platform Controls */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08]">
        <div className="flex items-center gap-2.5 mb-6">
          <Sliders className="w-5 h-5 text-[#49f264]" />
          <h3 className="text-lg font-bold text-white">Global Platform Controls</h3>
        </div>
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
            <div>
              <p className="text-sm font-bold text-white">Public Expo Registrations</p>
              <p className="text-xs text-[#A0A0A0]">
                Allow visitors to register for upcoming summits
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !allowRegistrations;
                setAllowRegistrations(next);
                toast.success(`Public registrations ${next ? 'enabled' : 'paused'}`);
              }}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                allowRegistrations ? 'bg-[#49f264]' : 'bg-[#181818] border border-white/[0.08]'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full transform transition-transform ${
                  allowRegistrations ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-white">Maintenance Mode</p>
              <p className="text-xs text-[#A0A0A0]">
                Display maintenance banner to non-admin visitors
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !maintenanceMode;
                setMaintenanceMode(next);
                toast.success(`Maintenance mode ${next ? 'enabled' : 'disabled'}`);
              }}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                maintenanceMode ? 'bg-amber-500' : 'bg-[#181818] border border-white/[0.08]'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full transform transition-transform ${
                  maintenanceMode ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminSettings;
