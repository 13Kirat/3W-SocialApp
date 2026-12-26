const UNITS = [
  ['year', 31536000],
  ['month', 2592000],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

export function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  for (const [unit, size] of UNITS) {
    const value = Math.floor(seconds / size);
    if (value >= 1) return `${value} ${unit}${value > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

/** "Liked by a, b and 3 others" */
export function likedBySummary(usernames, total) {
  if (!total || !usernames.length) return '';
  const shown = usernames.slice(0, 2);
  const others = total - shown.length;
  if (others > 0) return `Liked by ${shown.join(', ')} and ${others} other${others > 1 ? 's' : ''}`;
  return `Liked by ${shown.join(' and ')}`;
}
