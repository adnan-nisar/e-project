import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import ProfileImageUpload from '../../components/common/ProfileImageUpload';
import InputField from '../../components/forms/InputField';
import Button from '../../components/common/Button';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/formatters';
import { User, Mail, Shield, Building, Phone, Calendar, Briefcase, FileText, CheckCircle2 } from 'lucide-react';

export const UserProfilePage = () => {
  const { user, refetchUser, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [company, setCompany] = useState(user?.company || '');
  const [title, setTitle] = useState(user?.title || '');
  const [bio, setBio] = useState(user?.bio || '');

  const [isSavingDetails, setIsSavingDetails] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const handleAvatarSelect = async (file) => {
    setIsUploadingAvatar(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const res = await api.post('/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Profile picture updated successfully!');
      if (refetchUser) await refetchUser();
    } catch (err) {
      toast.error(err.message || 'Failed to upload profile picture.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleAvatarRemove = async () => {
    setIsUploadingAvatar(true);
    try {
      await api.delete('/users/me/avatar');
      toast.success('Profile picture removed.');
      if (refetchUser) await refetchUser();
    } catch (err) {
      toast.error(err.message || 'Failed to remove profile picture.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    setIsSavingDetails(true);
    try {
      const res = await api.put('/users/me', {
        name,
        phone,
        company,
        title,
        bio,
      });
      toast.success('Profile details saved successfully!');
      if (refetchUser) await refetchUser();
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setIsSavingDetails(false);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      case 'organizer':
        return 'bg-[#49f264]/15 text-[#49f264] border-[#49f264]/30';
      case 'exhibitor':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'attendee':
      default:
        return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
    }
  };

  return (
    <div className="space-y-8 max-w-4xl pb-12">
      {/* Page Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
          Account Identification
        </span>
        <h1 className="text-3xl font-black text-white tracking-tight">My Profile</h1>
        <p className="text-xs text-gray-400 mt-1">
          Manage your personal credentials, digital badge avatar, and professional contact details.
        </p>
      </div>

      {/* Profile Photo Card */}
      <ProfileImageUpload
        initialUrl={user?.profileImage?.url || user?.avatar}
        onFileSelect={handleAvatarSelect}
        onRemove={handleAvatarRemove}
        isUploading={isUploadingAvatar}
      />

      {/* Profile Details Card */}
      <div className="p-8 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-white/10 mb-8 gap-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <User className="w-5 h-5 text-[#49f264]" /> Personal Information
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Updates here will be reflected across badges, chat conversations, and directory listings.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Account Role:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getRoleBadge(user?.role)}`}>
              {user?.role || 'Attendee'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSaveDetails} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InputField
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Elena Rostova"
            />

            {/* Email is read-only for identity safety */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full bg-[#181818]/60 text-gray-400 text-xs px-4 py-3 rounded-2xl border border-white/5 cursor-not-allowed font-mono"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-500">
                  Verified Identity
                </span>
              </div>
            </div>

            <InputField
              label="Contact Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
            />

            <InputField
              label="Company / Organization"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. NovaTech Robotics"
            />

            <div className="sm:col-span-2">
              <InputField
                label="Professional Job Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Chief Innovation Officer"
              />
            </div>
          </div>

          {/* Bio / Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
              Professional Bio
            </label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Brief overview of your industrial focus, expertise, or exhibition background..."
              className="w-full bg-[#181818] border border-white/10 rounded-2xl p-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#49f264] transition-colors leading-relaxed"
            />
          </div>

          {/* Account Meta Strip */}
          <div className="p-4 rounded-2xl bg-[#181818]/40 border border-white/5 flex flex-wrap items-center justify-between text-xs text-gray-400 gap-3">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#49f264]" /> Member Since: {formatDate(user?.createdAt || new Date())}
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Authenticated & Active
            </span>
          </div>

          {/* Submit Actions */}
          <div className="pt-4 border-t border-white/10 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSavingDetails}
            >
              Save Profile Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserProfilePage;
