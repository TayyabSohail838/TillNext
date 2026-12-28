// The card itself. Each stamp is drawn like an inked rubber stamp, a little
// crooked, with the shop's name around the ring.
export const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const TILT = [-11, 7, -4, 13, -8, 4, 10, -13, 6, -6];

function Ink({ name, colour, i, fresh }) {
  const latin = /^[\x20-\x7e’]+$/.test(name), ring = latin ? `${name.toUpperCase()} • `.repeat(Math.max(1, Math.round(26 / (name.length + 3)))) : '';
  return (
    <svg viewBox="0 0 100 100" className={`absolute inset-0 size-full ${fresh ? 'thunk' : ''}`} style={{ '--r': `${TILT[i % 10]}deg`, transform: `rotate(${TILT[i % 10]}deg)`, color: colour }} aria-hidden>
      <defs>
        <filter id={`ink${i % 3}`}><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed={i % 3 + 2} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" result="d" />
          <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 5.7" result="m" /><feComposite in="d" in2="m" operator="in" /></filter>
        <path id="ringpath" d="M50 50 m-35.5 0 a35.5 35.5 0 1 1 71 0 a35.5 35.5 0 1 1 -71 0" />
      </defs>
      <g filter={`url(#ink${i % 3})`} fill="none" stroke="currentColor">
        <circle cx="50" cy="50" r="47" strokeWidth="3.5" /><circle cx="50" cy="50" r="29" strokeWidth="2" />
        {latin ? <text fill="currentColor" stroke="none" fontSize="11" fontWeight="700" style={{ fontFamily: 'var(--font-display)' }}><textPath href="#ringpath" textLength="220" lengthAdjust="spacing">{ring}</textPath></text>
          : <circle cx="50" cy="50" r="38" strokeWidth="8" strokeDasharray="3 5" />}
        <text x="50" y="50" dy=".36em" textAnchor="middle" fill="currentColor" stroke="none" fontSize="36" fontWeight="800" style={{ fontFamily: 'var(--font-display)' }}>{[...name][0]?.toUpperCase()}</text>
      </g>
    </svg>
  );
}

export default function StampCard({ shop, count, needed, reward, name, rewardLabel = 'Reward', lang = 'en', freshFrom = Infinity }) {
  const light = lum(shop.card_colour) > 0.35, fg = light ? '#16211e' : '#ffffff';
  const cols = needed <= 5 ? needed : needed <= 12 ? Math.ceil(needed / 2) : 5;
  return (
    <div className="w-full rounded-[1.4rem] p-5 shadow-[0_14px_34px_-18px_rgb(11_45_41/.7)]" style={{ background: shop.card_colour, color: fg }}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {shop.logo && <img src={shop.logo} alt="" className="size-10 shrink-0 rounded-lg object-cover" />}
          <p className="truncate font-display text-xl font-bold" dir="auto">{shop.name}</p>
        </div>
        {name && <p className="max-w-[45%] truncate" dir="auto">{name}</p>}
      </div>
      <div className="my-5 grid gap-2.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} role="img" aria-label={`${Math.min(count, needed)} / ${needed}`} dir="ltr">
        {Array.from({ length: needed }, (_, i) => (
          <div key={i} className="relative mx-auto aspect-square w-full max-w-20">
            {i < count ? <Ink name={shop.name} colour={shop.stamp_colour} i={i} fresh={i >= freshFrom} />
              : <span className="absolute inset-[4%] grid place-items-center rounded-full border-2 border-dashed text-sm font-semibold tabular-nums opacity-55" style={{ borderColor: fg }}>{i + 1}</span>}
          </div>
        ))}
      </div>
      <p lang={lang} dir="auto" className="text-[.95rem]"><span className="opacity-75">{rewardLabel}: </span><strong>{reward}</strong></p>
    </div>
  );
}
