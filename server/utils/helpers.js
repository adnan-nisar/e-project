/**
 * General Helper Utilities
 */

/**
 * Generate a clean URL-friendly slug from title
 * @param {string} title 
 * @returns {string}
 */
const generateSlug = (title) => {
  if (!title) return '';
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove non-word chars
    .replace(/[\s_-]+/g, '-') // Replace spaces/underscores with single dash
    .replace(/^-+|-+$/g, ''); // Strip leading/trailing dashes
};

/**
 * Generate a unique, professional registration code (e.g. ESP-8F9B2-2026)
 * @returns {string}
 */
const generateRegistrationCode = () => {
  const prefix = 'ESP';
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const year = new Date().getFullYear();
  return `${prefix}-${randomPart}-${year}`;
};

/**
 * Formats standard pagination helper
 * @param {number} page 
 * @param {number} limit 
 * @param {number} total 
 * @returns {object}
 */
const paginateResults = (page = 1, limit = 10, total = 0) => {
  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
  const totalPages = Math.ceil(total / parsedLimit);
  const skip = (parsedPage - 1) * parsedLimit;

  return {
    currentPage: parsedPage,
    limit: parsedLimit,
    totalPages,
    totalRecords: total,
    hasNext: parsedPage < totalPages,
    hasPrev: parsedPage > 1,
    skip
  };
};

/**
 * Format date to standard ISO human-readable format
 * @param {Date|string} date 
 * @returns {string}
 */
const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

module.exports = {
  generateSlug,
  generateRegistrationCode,
  paginateResults,
  formatDate
};
