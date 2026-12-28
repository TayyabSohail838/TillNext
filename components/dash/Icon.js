// The line icons of the menu, and the coloured shape that ends each page heading.
const LINES = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8', away: 'M12 7v5l3 2M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z',
  people: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-3.500 2.500-6 6-6s6 2.500 6 6M16 4.500a3.500 3.500 0 0 1 0 6M18 14.500c2 .8 3 2.800 3 5.500', list: 'M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01',
  code: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM20 14v6h-4', settings: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM8 14.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z', more: 'M5 12h.01M12 12h.01M19 12h.01', gift: 'M4 9h16v4H4zM6 13v7h12v-7M12 9v11M12 9C7 9 7 4 9.500 4 11.500 4 12 7 12 9zM12 9c5 0 5-5 2.500-5C12.500 4 12 7 12 9z', shop: 'M4 9l1.500-5h13L20 9M4 9a2.670 2.670 0 0 0 5.330 0 2.670 2.670 0 0 0 5.340 0A2.670 2.670 0 0 0 20 9M5.500 12v8h13v-8M10 20v-4.500h4V20', plus: 'M12 5v14M5 12h14', search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l4.500 4.500', money: 'M3 6h18v12H3zM12 9.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM6.500 12h.01M17.500 12h.01',
  tick: 'M5 12.500l4.500 4.500L19 7.500',
};
const SHAPE = {
  square: 'M14 0h72a14 14 0 0 1 14 14v72a14 14 0 0 1-14 14H14A14 14 0 0 1 0 86V14A14 14 0 0 1 14 0z',
  bean: 'M28 0c9 0 17 4 22 10C55 4 63 0 72 0a28 28 0 0 1 28 28v44a28 28 0 0 1-28 28c-9 0-17-4-22-10-5 6-13 10-22 10A28 28 0 0 1 0 72V28A28 28 0 0 1 28 0z',
  ticket: 'M0 0h100v22c-7 5-10 16-10 28s3 23 10 28v22H0V78c7-5 10-16 10-28S7 27 0 22z',
};
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
export const Icon = ({ of, className }) => <svg viewBox="0 0 24 24" className={className} aria-hidden><path d={LINES[of]} {...line} strokeWidth={of === 'more' ? 3 : 2} /></svg>;
export const Mark = ({ of, shape = 'square', colour, className }) => <svg viewBox="0 0 100 100" className={className} aria-hidden><path d={SHAPE[shape]} style={{ fill: `var(--${colour})` }} /><g transform="translate(23 23) scale(2.250)" color="#161111"><path d={LINES[of]} {...line} strokeWidth="2.200" /></g></svg>;
