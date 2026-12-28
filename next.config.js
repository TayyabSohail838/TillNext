const headers = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'same-origin' }, // card links are private
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
];
export default {
  poweredByHeader: false,
  allowedDevOrigins: process.env.APP_URL ? [new URL(process.env.APP_URL).hostname] : [],
  headers: async () => [
    { source: '/:path*', headers },
    // Homepage photos: kept for a day, then refreshed in the background
    { source: '/site/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
  ],
};
