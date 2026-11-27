const { z } = require('zod');
const { USER_ROLES, EXPO_STATUS, EXPO_CATEGORIES, BOOTH_STATUS, BOOTH_SIZES, APPLICATION_STATUS } = require('../config/constants');

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum([USER_ROLES.ORGANIZER, USER_ROLES.EXHIBITOR, USER_ROLES.ATTENDEE]).optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
  title: z.string().optional(),
  avatar: z.string().optional(),
  profileImage: z.object({
    url: z.string().optional(),
    publicId: z.string().optional()
  }).optional()
});

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required')
});

const expoSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  shortDescription: z.string().max(300).optional(),
  category: z.enum(EXPO_CATEGORIES, { errorMap: () => ({ message: 'Invalid category' }) }),
  coverImage: z.string().url().optional(),
  startDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid start date' }),
  endDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid end date' }),
  registrationDeadline: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid registration deadline' }).optional(),
  venue: z.object({
    name: z.string().min(2, 'Venue name is required'),
    address: z.string().min(2, 'Address is required'),
    city: z.string().min(2, 'City is required'),
    country: z.string().min(2, 'Country is required'),
    coordinates: z.object({
      lat: z.number().optional(),
      lng: z.number().optional()
    }).optional()
  }),
  status: z.enum(Object.values(EXPO_STATUS)).optional(),
  maxExhibitors: z.number().int().positive().optional(),
  maxAttendees: z.number().int().positive().optional(),
  boothLayout: z.object({
    rows: z.number().int().min(1).max(20).optional(),
    cols: z.number().int().min(1).max(20).optional()
  }).optional(),
  tags: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
  registrationFee: z.number().min(0).optional()
});

const applicationSchema = z.object({
  expoId: z.string().min(1, 'Expo ID is required'),
  boothPreferences: z.array(z.string()).optional(),
  notes: z.string().optional()
});

const boothSchema = z.object({
  boothNumber: z.string().min(1, 'Booth number is required'),
  row: z.number().int().min(1),
  col: z.number().int().min(1),
  size: z.enum(Object.values(BOOTH_SIZES)).optional(),
  price: z.number().min(0).optional(),
  status: z.enum(Object.values(BOOTH_STATUS)).optional(),
  features: z.array(z.string()).optional(),
  notes: z.string().optional()
});

const sessionSchema = z.object({
  expoId: z.string().min(1, 'Expo ID is required'),
  title: z.string().min(3, 'Session title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  speakers: z.array(
    z.object({
      name: z.string().min(2, 'Speaker name is required'),
      title: z.string().optional(),
      company: z.string().optional(),
      avatar: z.string().optional(),
      bio: z.string().optional()
    })
  ).optional(),
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid start time' }),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid end time' }),
  location: z.string().optional(),
  category: z.string().optional(),
  maxAttendees: z.number().int().positive().optional(),
  isFeatured: z.boolean().optional(),
  tags: z.array(z.string()).optional()
});

module.exports = {
  registerSchema,
  loginSchema,
  expoSchema,
  applicationSchema,
  boothSchema,
  sessionSchema
};
