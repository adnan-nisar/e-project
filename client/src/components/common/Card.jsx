import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, ArrowUpRight, Clock, Star, Building2 } from 'lucide-react';
import { formatDate, formatTime, getStatusBadgeClass } from '../../utils/formatters';
import { Link } from 'react-router-dom';

export const Card = ({ children, className = '', hover = true, onClick }) => {
  return (
    <motion.div
      whileHover={hover ? { y: -6, transition: { duration: 0.2 } } : {}}
      onClick={onClick}
      className={`relative bg-[#121212] border border-white/10 rounded-3xl overflow-hidden shadow-card-dark ${className}`}
    >
      {children}
    </motion.div>
  );
};

export const ExpoCard = ({ expo, onRegister, isLight = false }) => {
  if (!expo) return null;

  const bgClasses = isLight
    ? 'bg-white border-gray-200 text-gray-900 shadow-card-light'
    : 'bg-[#121212] border-white/10 text-white shadow-card-dark';

  const defaultCover =
    expo.coverImage ||
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80';

  // Safely extract location string without object crash
  const locationText =
    typeof expo.venue === 'string'
      ? expo.venue
      : expo.venue?.city
      ? `${expo.venue.city}${expo.venue.country ? `, ${expo.venue.country}` : ''}`
      : expo.city || 'Global Showcase';

  const organizerName =
    expo.organizer?.name ||
    expo.organizer?.company ||
    'EventSphere Verified Host';

  const attendeeCount =
    expo.stats?.attendeeCount ||
    expo.attendeeCount ||
    expo.maxAttendees ||
    1500;

  const detailPath = `/explore/${expo.slug || expo._id}`;

  return (
    <motion.div
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className={`group relative flex flex-col justify-between rounded-3xl border overflow-hidden ${bgClasses} transition-all duration-300 hover:border-[#49f264]/40`}
    >
      {/* Cover Image */}
      <div className="relative h-52 w-full overflow-hidden bg-black">
        <img
          src={defaultCover}
          alt={expo.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-black/30 to-transparent" />

        {/* Category Pill */}
        <span className="absolute top-4 left-4 px-3.5 py-1 text-xs font-bold rounded-full bg-[#49f264] text-black shadow-md tracking-wide">
          {expo.category || 'Expo'}
        </span>

        {/* Status Badge */}
        {expo.status && (
          <span
            className={`absolute top-4 right-4 px-3 py-1 text-xs font-semibold rounded-full capitalize ${getStatusBadgeClass(
              expo.status
            )}`}
          >
            {expo.status === 'published' ? 'Registration Open' : expo.status}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 text-xs text-[#49f264] font-semibold mb-2">
            <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{formatDate(expo.startDate)}</span>
            <span>•</span>
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate max-w-[150px]">{locationText}</span>
          </div>

          <h3 className="text-xl font-bold tracking-tight mb-2 line-clamp-1 group-hover:text-[#49f264] transition-colors">
            {expo.title}
          </h3>

          <p className="text-sm text-gray-400 line-clamp-2 mb-4">
            {expo.shortDescription || expo.description || 'Join industry leaders and innovators at this premier showcase.'}
          </p>

          {/* Organizer Info */}
          <div className="flex items-center gap-2 mb-4 text-xs text-gray-400">
            <Building2 className="w-3.5 h-3.5 text-[#49f264] flex-shrink-0" />
            <span className="truncate">Hosted by <strong className="text-gray-300 font-medium">{organizerName}</strong></span>
          </div>
        </div>

        {/* Footer info & CTA */}
        <div className="pt-4 border-t border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Users className="w-4 h-4 text-[#49f264]" />
            <span>{attendeeCount.toLocaleString()}+ Capacity</span>
          </div>

          <Link
            to={detailPath}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-black bg-[#49f264] hover:bg-[#3de057] px-4 py-2 rounded-full transition-all shadow-[0_0_15px_rgba(73,242,100,0.25)] hover:shadow-[0_0_20px_rgba(73,242,100,0.45)]"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export const ExhibitorCard = ({ exhibitor }) => {
  if (!exhibitor) return null;
  const defaultLogo =
    exhibitor.logo ||
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200&auto=format&fit=crop&q=80';

  return (
    <motion.div
      whileHover={{ y: -6 }}
      className="p-6 rounded-3xl bg-[#121212] border border-white/10 hover:border-[#49f264]/40 transition-all flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center gap-4 mb-4">
          <img
            src={defaultLogo}
            alt={exhibitor.companyName || exhibitor.name}
            className="w-14 h-14 rounded-2xl object-cover border border-white/10 bg-white/5"
          />
          <div>
            <h4 className="font-bold text-white text-lg tracking-tight">
              {exhibitor.companyName || exhibitor.name}
            </h4>
            <span className="text-xs text-[#49f264] font-medium">
              {exhibitor.industry || 'Technology Solutions'}
            </span>
          </div>
        </div>

        <p className="text-xs text-gray-400 line-clamp-3 mb-4 leading-relaxed">
          {exhibitor.description ||
            'Leading pioneer delivering next-generation digital transformation and industrial hardware.'}
        </p>
      </div>

      <div className="pt-4 border-t border-white/10 flex items-center justify-between">
        <span className="text-xs text-gray-400 flex items-center gap-1">
          <Building2 className="w-3.5 h-3.5 text-[#49f264]" />
          Booth: {exhibitor.boothNumber || 'Hall A - #102'}
        </span>
        <Link
          to={`/exhibitors/${exhibitor._id || exhibitor.id}`}
          className="text-xs font-semibold text-[#49f264] hover:text-white transition-colors flex items-center gap-1"
        >
          Profile <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>
    </motion.div>
  );
};

export const SessionCard = ({ session, onBookmark, isBookmarked = false }) => {
  if (!session) return null;
  return (
    <div className="p-5 rounded-2xl bg-[#121212] border border-white/10 hover:border-white/20 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-4">
        <div className="px-3 py-2 rounded-xl bg-[#49f264]/10 border border-[#49f264]/30 text-center flex-shrink-0">
          <Clock className="w-4 h-4 text-[#49f264] mx-auto mb-1" />
          <span className="text-xs font-mono font-bold text-white">
            {formatTime(session.startTime || '09:00 AM')}
          </span>
        </div>
        <div>
          <span className="text-xs font-bold text-[#49f264] uppercase tracking-wider">
            {session.track || 'Keynote Presentation'}
          </span>
          <h4 className="text-base font-bold text-white mt-0.5">{session.title}</h4>
          <p className="text-xs text-gray-400 mt-1 line-clamp-1">{session.speaker || 'Featured Industry Speaker'}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 self-end sm:self-center">
        {onBookmark && (
          <button
            onClick={() => onBookmark(session)}
            className={`p-2.5 rounded-full border transition-all ${
              isBookmarked
                ? 'bg-[#49f264] text-black border-[#49f264]'
                : 'bg-white/5 border-white/10 text-gray-300 hover:text-white'
            }`}
            aria-label="Bookmark session"
          >
            <Star className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>
    </div>
  );
};

export const StatCard = ({ title, value, icon: Icon, change = null, color = 'lime' }) => {
  const colorMap = {
    lime: 'bg-[#49f264]/10 text-[#49f264] border-[#49f264]/30',
    violet: 'bg-[#49f264]/10 text-[#49f264] border-[#49f264]/30',
    amber: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20',
    neon: 'bg-[#49f264]/10 text-[#49f264] border-[#49f264]/30',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  };

  return (
    <div className="p-6 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-gray-400">{title}</span>
        {Icon && (
          <div className={`p-3 rounded-2xl border ${colorMap[color] || colorMap.lime}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      <div className="text-3xl font-black text-white tracking-tight">{value}</div>
      {change && (
        <p className="text-xs text-[#49f264] font-semibold mt-2 flex items-center gap-1">
          <span>↑ {change}</span>
          <span className="text-gray-400 font-normal">from previous period</span>
        </p>
      )}
    </div>
  );
};

export default Card;
