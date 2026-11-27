export const formatDate = (dateString, options = {}) => {
  if (!dateString) return 'TBA';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      ...options,
    }).format(date);
  } catch {
    return dateString;
  }
};

export const formatTime = (timeString) => {
  if (!timeString) return '';
  try {
    if (timeString.includes('T')) {
      const date = new Date(timeString);
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
    return timeString;
  } catch {
    return timeString;
  }
};

export const formatDateTimeRange = (start, end) => {
  if (!start) return 'TBA';
  const startDate = formatDate(start);
  if (!end) return startDate;
  const endDate = formatDate(end);
  if (startDate === endDate) return startDate;
  return `${startDate} — ${endDate}`;
};

export const formatCurrency = (amount, currency = 'USD') => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatNumber = (num) => {
  const n = Number(num) || 0;
  if (n >= 1000000) {
    return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (n >= 1000) {
    return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return n.toLocaleString();
};

export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
};

export const getStatusBadgeClass = (status) => {
  switch (status?.toLowerCase()) {
    case 'approved':
    case 'active':
    case 'available':
    case 'completed':
      return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    case 'pending':
    case 'reserved':
    case 'upcoming':
      return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    case 'rejected':
    case 'occupied':
    case 'cancelled':
      return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
    case 'maintenance':
    case 'waitlisted':
    default:
      return 'bg-gray-500/10 text-gray-400 border border-gray-500/20';
  }
};
