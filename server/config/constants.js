/**
 * EventSphere System Constants
 */

const USER_ROLES = {
  ADMIN: 'admin',
  ORGANIZER: 'organizer',
  EXHIBITOR: 'exhibitor',
  ATTENDEE: 'attendee'
};

const EXPO_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

const BOOTH_STATUS = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  OCCUPIED: 'occupied',
  MAINTENANCE: 'maintenance'
};

const BOOTH_SIZES = {
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large',
  CORNER: 'corner',
  PREMIUM: 'premium'
};

const APPLICATION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn'
};

const REGISTRATION_STATUS = {
  REGISTERED: 'registered',
  CANCELLED: 'cancelled',
  ATTENDED: 'attended'
};

const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled'
};

const NOTIFICATION_TYPES = {
  MESSAGE: 'message',
  APPLICATION: 'application',
  BOOTH: 'booth',
  REGISTRATION: 'registration',
  SCHEDULE: 'schedule',
  SYSTEM: 'system'
};

const EXPO_CATEGORIES = [
  'Technology',
  'Healthcare',
  'Education',
  'Automotive',
  'Fashion',
  'Food & Agriculture',
  'Construction',
  'Business & Finance',
  'Renewable Energy',
  'Manufacturing',
  'Fashion & Retail',
  'Food & Beverage',
  'Finance & FinTech',
  'Gaming & Entertainment',
  'Real Estate',
  'Logistics & Supply Chain'
];

module.exports = {
  USER_ROLES,
  EXPO_STATUS,
  BOOTH_STATUS,
  BOOTH_SIZES,
  APPLICATION_STATUS,
  REGISTRATION_STATUS,
  APPOINTMENT_STATUS,
  NOTIFICATION_TYPES,
  EXPO_CATEGORIES
};
