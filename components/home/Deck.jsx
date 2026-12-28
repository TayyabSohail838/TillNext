import s from './home.module.css';

// What a shop gets, one card for each. The heading rises, all the cards turn past on a wheel twice, and the second set settles in two rows.
// Colour of the card, colour of its words, and its drawing. The words are in copy.js, in the same order.
const tick = (x, y) => <path key={`t${x}${y}`} d={`M${x - 7} ${y}l5 5 9-10`} />;
const CARDS = [
  ['#ff4d97', '#161111', <>{[[30, 30], [80, 30], [130, 30], [55, 78], [105, 78]].map(([x, y], i) => <g key={x}><circle cx={x} cy={y} r="20" fill={i < 3 ? 'currentColor' : 'none'} strokeDasharray={i < 3 ? undefined : '6 6'} />{i < 3 && <g stroke="#ff4d97">{tick(x, y)}</g>}</g>)}</>],
  ['#ffe600', '#161111', <><path d="M124 60a45 45 0 1 1-12-37M116 5v21H95" strokeWidth="9" /><g fill="currentColor"><circle cx="80" cy="44" r="8" /><path d="M67 76v-5a13 13 0 0 1 26 0v5z" /></g></>],
  ['#0e4b40', '#f6f1e4', <><path d="M34 20h92v78H34zM34 42h92M56 10v18M104 10v18" /><text x="80" y="86" textAnchor="middle" stroke="none" fill="currentColor" fontSize="36" fontWeight="800">30</text></>],
  ['#a9d4ff', '#161111', <><path d="M30 12h100a10 10 0 0 1 10 10v50a10 10 0 0 1-10 10H62L40 102V82H30a10 10 0 0 1-10-10V22a10 10 0 0 1 10-10z" fill="currentColor" /><path d="M42 36h76M42 56h46" stroke="#a9d4ff" /></>],
  ['#ff5a2b', '#161111', <>{[34, 80, 126].map((x) => <g key={x} fill="currentColor"><circle cx={x} cy="32" r="14" /><path d={`M${x - 18} 92V76a18 18 0 0 1 36 0v16z`} /></g>)}</>],
  ['#2a4bff', '#fff', <><path d="M32 38h96v20H32zM40 58h80v42H40z" fill="currentColor" /><path d="M80 38v62" stroke="#2a4bff" /><path d="M80 36C50 36 48 8 63 8c12 0 17 16 17 28zM80 36c30 0 32-28 17-28-12 0-17 16-17 28z" /></>],
  ['#ffb59e', '#161111', <><rect x="22" y="22" width="46" height="70" rx="6" fill="#7d1a38" transform="rotate(-14 45 57)" /><rect x="57" y="14" width="46" height="70" rx="6" fill="#ffe600" /><rect x="92" y="22" width="46" height="70" rx="6" fill="#2a4bff" transform="rotate(14 115 57)" /></>],
  ['#d7f04a', '#161111', <><path d="M24 12h112v84H24zM24 40h112M24 68h112M66 12v84" /><path d="M24 12h112v28H24z" fill="currentColor" /></>],
  ['#7d1a38', '#ffd9c7', <><circle cx="80" cy="55" r="43" /><path d="M80 28v28l18 12" strokeWidth="8" /></>],
  ['#1fe26c', '#161111', <><rect x="50" y="4" width="60" height="100" rx="12" fill="currentColor" /><rect x="60" y="30" width="40" height="48" rx="5" fill="#1fe26c" /><path d="M70 54l7 7 13-14" /></>],
];

export default function Deck({ t }) {
  return (
    <div className={s.deck}>
      <div className={s.deckHead}><h2>{t.deck}</h2><p>{t.deckText}</p></div>
      <ul className={s.wheel}>{[...CARDS, ...CARDS].map(([colour, ink, art], k) => [colour, ink, art, k, k % 10]).map(([colour, ink, art, k, i]) => (
        <li key={k} className={s.perk} data-first={k < 10 || undefined} aria-hidden={k < 10 || undefined} style={{ background: colour, color: ink }}>
          <h3>{t.perks[i][0]}</h3>
          <svg viewBox="0 0 160 110" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{art}</svg>
          <p>{t.perks[i][1]}</p>
        </li>))}</ul>
    </div>
  );
}
