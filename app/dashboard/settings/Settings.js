'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { send } from '@/components/client.js';
import StampCard, { lum } from '@/components/StampCard.js';
import { Dialog } from '@/components/dash/Ask.js';
import Leave from '@/components/dash/Leave.js';
import d from '@/components/dash/dash.module.css';
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
async function shrink(file) {
  const img = await createImageBitmap(file), c = document.createElement('canvas'), side = Math.min(img.width, img.height);
  c.width = c.height = 256; c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
  return c.toDataURL('image/png');
}
export default function Settings({ shop }) {
  const [s, setS] = useState(shop), [saved, setSaved] = useState(shop), [note, setNote] = useState(null), [busy, setBusy] = useState(false), [ask, setAsk] = useState(null), router = useRouter();
  const set = (k) => (e) => { setNote(null); setS({ ...s, [k]: e.target.value }); };
  const dirty = Object.keys(s).some((k) => String(s[k] ?? '') !== String(saved[k] ?? ''));
  // The server answers with a question when the change gives or takes away a reward.
  async function save(confirmed) { setBusy(true); setNote(null); setAsk(null); try { await send('/api/shop/settings', { ...s, confirmed }); setSaved(s); setNote({ ok: true, m: 'Saved' }); router.refresh(); } catch (x) { if (x.code === 'confirm') setAsk(x.message); else setNote({ m: x.message }); } setBusy(false); }
  return (
    <section className={d.settings}><Leave dirty={dirty} /><form onSubmit={(e) => { e.preventDefault(); save(false); }} className={`${d.panel} ${d.form}`}><h2 className={d.h2}>Your card</h2>
        <label className={d.field}>Shop name<input className={d.input} value={s.name} onChange={set('name')} maxLength={60} autoComplete="off" required /></label>
        <label className={d.field}>Reward<input className={d.input} value={s.reward} onChange={set('reward')} maxLength={80} autoComplete="off" required /></label>
        <div className={d.pair}><label className={d.field}>Stamps needed<input className={d.input} type="number" min={2} max={20} value={s.stamps_needed} onChange={set('stamps_needed')} required /></label>
          <label className={d.field}>First language<select className={d.input} value={s.language} onChange={set('language')}><option value="ur">Urdu</option><option value="en">English</option></select></label>
          <label className={d.field}>Card colour<input className={d.input} type="color" value={s.card_colour} onChange={set('card_colour')} /></label>
          <label className={d.field}>Stamp colour<input className={d.input} type="color" value={s.stamp_colour} onChange={set('stamp_colour')} /></label></div>
        {contrast(s.card_colour, s.stamp_colour) < 3 && <p role="status" className={d.error}>Stamps in this colour are hard to see on your card. Choose a stamp colour that is much lighter or darker.</p>}
        <label className={d.field}>Hours before the same card can be stamped again<input className={d.input} type="number" min={0} max={720} value={s.repeat_limit_hours} onChange={set('repeat_limit_hours')} required /><span>A stamp sooner than this needs your approval.</span></label>
        <div className={d.field}><label htmlFor="logo">Logo</label><input id="logo" type="file" accept="image/*" className={d.input} onChange={async (e) => { const f = e.target.files[0]; if (f) try { const logo = await shrink(f); setS((x) => ({ ...x, logo })); setNote(null); } catch { setNote({ m: 'That picture could not be opened. Try a PNG or JPG.' }); } }} />{s.logo && <button type="button" className={`${d.text} justify-self-start`} onClick={() => setS({ ...s, logo: null })}>Remove logo</button>}</div>
        <div className="flex flex-wrap items-center gap-4"><button className={d.button} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>{note && <p role={note.ok ? 'status' : 'alert'} className={note.ok ? d.good : d.error}>{note.m}</p>}</div>
      </form><div className={d.preview}><StampCard shop={s} count={Math.min(3, s.stamps_needed)} needed={Math.min(20, Math.max(2, Number(s.stamps_needed) || 2))} reward={s.reward} name="Ayesha" /></div>
      <Dialog open={!!ask} onClose={() => setAsk(null)} title={`Change to ${s.stamps_needed} stamps?`}><p>{ask}</p><div className={d.actions}><button type="button" className={d.button} onClick={() => save(true)}>Change it</button><button type="button" className={`${d.button} ${d.quiet}`} onClick={() => setAsk(null)}>Keep it as it was</button></div></Dialog></section>
  );
}
