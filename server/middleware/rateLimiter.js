const rateLimit = require('express-rate-limit');

/**
 * Rate limiter for sensitive authentication endpoints (login, register, forgot-password)
 * Limit: 10 requests per 15 minutes window
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 30 : 200,
  skip: (req) => process.env.NODE_ENV === 'test', // Do not throttle during automated tests
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.'
  }
});

/**
 * General API rate limiter for standard public endpoints
 * Limit: 500 requests per 15 minutes in production (2000 in development)
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 500 : 2000,
  skip: (req) => process.env.NODE_ENV === 'test',
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests created from this IP. Please try again after 15 minutes.'
  }
});

module.exports = {
  authLimiter,
  apiLimiter
};
