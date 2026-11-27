export const ROLES = {
  ADMIN: 'admin',
  ORGANIZER: 'organizer',
  EXHIBITOR: 'exhibitor',
  ATTENDEE: 'attendee',
};

export const EXPO_CATEGORIES = [
  'Technology',
  'Healthcare',
  'Education',
  'Fashion',
  'Automotive',
  'Food & Agriculture',
  'Construction',
  'Business & Finance',
  'Gaming & Entertainment',
  'Renewable Energy',
];

export const BOOTH_SIZES = [
  { id: 'standard', name: 'Standard Booth', dimensions: '10ft x 10ft', area: '100 sq ft', basePrice: 1200 },
  { id: 'medium', name: 'Medium Double', dimensions: '10ft x 20ft', area: '200 sq ft', basePrice: 2200 },
  { id: 'large', name: 'Large Island', dimensions: '20ft x 20ft', area: '400 sq ft', basePrice: 4200 },
  { id: 'premium', name: 'Executive Pavilion', dimensions: '30ft x 30ft', area: '900 sq ft', basePrice: 8500 },
];

export const BOOTH_STATUS = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  OCCUPIED: 'occupied',
  MAINTENANCE: 'maintenance',
};

export const APPLICATION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  WAITLISTED: 'waitlisted',
};

export const EXPO_STATUS = {
  UPCOMING: 'upcoming',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const TICKET_TIERS = [
  { id: 'general', name: 'Standard Visitor Pass', price: 0, description: 'Access to exhibition floor & open presentations' },
  { id: 'vip', name: 'VIP All-Access', price: 149, description: 'Access to exclusive keynote lounge, VIP networking & fast-track entry' },
  { id: 'workshop', name: 'Executive & Workshops', price: 299, description: 'Full access + certified masterclasses and speaker dinner' },
];

export const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
