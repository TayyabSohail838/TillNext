const tz = 'Asia/Karachi';
export const day = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { timeZone: tz, day: 'numeric', month: 'short', year: 'numeric' }) : 'Never');
export const dayTime = (d) => new Date(d).toLocaleString('en-GB', { timeZone: tz, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });
export const daysAgo = (d) => Math.floor((Date.now() - new Date(d)) / 86400000);
