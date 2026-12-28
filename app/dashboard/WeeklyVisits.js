'use client';
import { useState } from 'react';
const label = (w) => new Date(w + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export default function WeeklyVisits({ weeks }) {
  const [on, setOn] = useState(null), top = Math.max(4, ...weeks.map((w) => w.first + w.again)), step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((s) => top / s <= 4) ?? Math.ceil(top / 4), max = Math.ceil(top / step) * step;
  const w = on === null ? null : weeks[on];
  return (
    <section className="panel">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"><h2>Visits each week</h2>
        <ul className="flex gap-5 text-sm">{[['bg-again', 'Returning customers'], ['bg-first', 'First visits']].map(([c, l]) => <li key={l} className="flex items-center gap-2"><span className={`size-3 rounded-sm ${c}`} />{l}</li>)}</ul></div>
      <p className="mt-2 h-6 text-sm text-mute" aria-live="polite">{w ? `Week of ${label(w.week)}: ${w.again} returning, ${w.first} first visits` : 'Point at or tap a week for its numbers.'}</p>
      <div className="relative mt-2 ms-8 h-52" onPointerLeave={() => setOn(null)}>
        {Array.from({ length: max / step + 1 }, (_, i) => <div key={i} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${(i * step / max) * 100}%` }}><span className="absolute -start-8 -top-2.5 w-6 text-end text-sm text-mute tabular-nums">{i * step}</span></div>)}
        <div className="absolute inset-0 flex">{weeks.map((x, i) => (
          <button key={x.week} type="button" className={`flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-0.5 rounded ${on === i ? 'bg-till/8' : ''}`} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} aria-label={`Week of ${label(x.week)}: ${x.again} returning, ${x.first} first visits`}>
            {x.first > 0 && <span className="w-3/5 max-w-6 rounded-t bg-first" style={{ height: `${(x.first / max) * 100}%` }} />}
            {x.again > 0 && <span className={`w-3/5 max-w-6 bg-again ${x.first ? '' : 'rounded-t'}`} style={{ height: `${(x.again / max) * 100}%` }} />}
          </button>))}</div>
      </div>
      <div className="ms-8 mt-2 flex text-sm text-mute">{weeks.map((x, i) => <span key={x.week} className="flex-1 text-center whitespace-nowrap">{i % 4 === 3 ? label(x.week) : ''}</span>)}</div>
      <details className="mt-3 text-sm"><summary className="text-mute underline">Show as a table</summary><table className="tbl mt-2 tabular-nums"><thead><tr><th>Week of</th><th>Returning</th><th>First visits</th></tr></thead><tbody>{weeks.map((x) => <tr key={x.week}><td>{label(x.week)}</td><td>{x.again}</td><td>{x.first}</td></tr>)}</tbody></table></details>
    </section>
  );
}
