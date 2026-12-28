const tz = 'Asia/Karachi';
export const day = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { timeZone: tz, day: 'numeric', month: 'short', year: 'numeric' }) : 'Never');
const year = (d) => new Date(d).toLocaleDateString('en-GB', { timeZone: tz, year: 'numeric' });
// 2026-12-29, for spreadsheets.
export const isoDay = (d) => (d ? new Date(d).toLocaleDateString('en-CA', { timeZone: tz }) : '');
// The year is only said when it is not this year.
export const dayTime = (d) => new Date(d).toLocaleString('en-GB', { timeZone: tz, day: 'numeric', month: 'short', year: year(d) === year(Date.now()) ? undefined : 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
export const daysAgo = (d) => Math.floor((Date.now() - new Date(d)) / 86400000);
