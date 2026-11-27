import React, { useState } from 'react';

export const ProfileAvatar = ({
  user,
  size = 'md',
  className = '',
  showRoleBadge = false,
}) => {
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-24 h-24 text-2xl',
    '2xl': 'w-32 h-32 text-4xl',
  };

  const getInitials = () => {
    if (!user) return 'U';
    if (user.name) {
      const parts = user.name.trim().split(' ');
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
      }
      return user.name.substring(0, 2).toUpperCase();
    }
    if (user.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  const getGradient = () => {
    const role = user?.role || 'attendee';
    switch (role) {
      case 'admin':
        return 'from-rose-500 to-[#49f264] text-black font-black';
      case 'organizer':
        return 'from-[#49f264] to-[#10B981] text-black font-black';
      case 'exhibitor':
        return 'from-[#F59E0B] to-[#49f264] text-black font-black';
      case 'attendee':
      default:
        return 'from-[#49f264] to-emerald-400 text-black font-black';
    }
  };

  const avatarUrl = user?.profileImage?.url || user?.avatar;
  const hasValidImage = Boolean(avatarUrl && !imageError);

  // If local upload path, ensure it targets host correctly
  const fullAvatarUrl =
    avatarUrl && avatarUrl.startsWith('/uploads/')
      ? `${import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api/v1', '') : 'http://localhost:5000'}${avatarUrl}`
      : avatarUrl;

  return (
    <div className={`relative inline-block flex-shrink-0 select-none ${className}`}>
      {hasValidImage ? (
        <img
          src={fullAvatarUrl}
          alt={user?.name || 'User Avatar'}
          onError={() => setImageError(true)}
          className={`${sizeClasses[size] || sizeClasses.md} rounded-full object-cover border border-white/15 bg-white/5 shadow-sm`}
        />
      ) : (
        <div
          className={`${sizeClasses[size] || sizeClasses.md} rounded-full bg-gradient-to-tr ${getGradient()} flex items-center justify-center font-bold tracking-tight shadow-sm border border-white/20`}
        >
          {getInitials()}
        </div>
      )}

      {showRoleBadge && user?.role && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#121212] bg-[#49f264]"
          title={`Role: ${user.role}`}
        />
      )}
    </div>
  );
};

export default ProfileAvatar;
