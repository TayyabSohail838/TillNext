import { AppError } from './db.js';

// Accepts 0300 1234567, 300 1234567, 92 300…, +92 300… and other countries with +.
export function normalisePhone(input) {
  let s = String(input ?? '')
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0).replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
    .replace(/[^\d+]/g, '');
  if (s.startsWith('00')) s = '+' + s.slice(2);
  else if (/^0\d{10}$/.test(s)) s = '+92' + s.slice(1);
  else if (/^3\d{9}$/.test(s)) s = '+92' + s;
  else if (/^92\d{10}$/.test(s)) s = '+' + s;
  if (!/^\+[1-9]\d{8,14}$/.test(s)) throw new AppError('bad_phone', 'Enter a full phone number, like 0300 1234567.');
  return s;
}
