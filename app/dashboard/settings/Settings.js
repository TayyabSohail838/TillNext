'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { send } from '@/components/client.js';
import StampCard, { lum } from '@/components/StampCard.js';
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
async function shrink(file) {
  const img = await createImageBitmap(file), c = document.createElement('canvas'), side = Math.min(img.width, img.height);
  c.width = c.height = 256; c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
  return c.toDataURL('image/png');
}
export default function Settings({ shop }) {
  const [s, setS] = useState(shop), [note, setNote] = useState(null), [busy, setBusy] = useState(false), router = useRouter();
  const set = (k) => (e) => { setNote(null); setS({ ...s, [k]: e.target.value }); };
  async function save(e) { e.preventDefault(); setBusy(true); try { await send('/api/shop/settings', s); setNote({ ok: true, m: 'Saved' }); router.refresh(); } catch (x) { setNote({ m: x.message }); } setBusy(false); }
  return (
    <section><h1>Your card</h1>
      <div className="mt-5 grid gap-8 lg:grid-cols-2"><form onSubmit={save} className="grid gap-4">
        <label className="grid gap-1 font-semibold">Shop name<input className="field" value={s.name} onChange={set('name')} maxLength={60} required /></label>
        <label className="grid gap-1 font-semibold">Reward<input className="field" value={s.reward} onChange={set('reward')} maxLength={80} required /></label>
        <div className="grid grid-cols-2 gap-4"><label className="grid gap-1 font-semibold">Stamps needed<input className="field" type="number" min={2} max={20} value={s.stamps_needed} onChange={set('stamps_needed')} required /></label>
          <label className="grid gap-1 font-semibold">First language<select className="field" value={s.language} onChange={set('language')}><option value="ur">Urdu</option><option value="en">English</option></select></label>
          <label className="grid gap-1 font-semibold">Card colour<input className="field" type="color" value={s.card_colour} onChange={set('card_colour')} /></label>
          <label className="grid gap-1 font-semibold">Stamp colour<input className="field" type="color" value={s.stamp_colour} onChange={set('stamp_colour')} /></label></div>
        <div role="status">{contrast(s.card_colour, s.stamp_colour) < 3 && <p className="err">Stamps in this colour are hard to see on your card. Choose a stamp colour that is much lighter or darker.</p>}</div>
        <label className="grid gap-1 font-semibold">Hours before the same card can be stamped again<input className="field" type="number" min={0} max={720} value={s.repeat_limit_hours} onChange={set('repeat_limit_hours')} required /><span className="font-normal text-mute">A stamp sooner than this needs your approval.</span></label>
        <div className="grid gap-1"><label className="font-semibold" htmlFor="logo">Logo</label><input id="logo" type="file" accept="image/*" className="file:me-3 file:min-h-11 file:cursor-pointer file:rounded-lg file:border file:border-solid file:border-line file:bg-white file:px-4 file:font-semibold" onChange={async (e) => { const f = e.target.files[0]; if (f) try { setS({ ...s, logo: await shrink(f) }); setNote(null); } catch { setNote({ m: 'That picture could not be opened. Try a PNG or JPG.' }); } }} />{s.logo && <button type="button" className="tap justify-self-start underline" onClick={() => setS({ ...s, logo: null })}>Remove logo</button>}</div>
        <div className="flex items-center gap-4"><button className="btn" disabled={busy}>Save</button>{note && <p role="status" className={note.ok ? 'font-semibold' : 'err'}>{note.m}</p>}</div>
      </form><div><StampCard shop={s} count={Math.min(3, s.stamps_needed)} needed={Math.min(20, Math.max(2, Number(s.stamps_needed) || 2))} reward={s.reward} name="Ayesha" /></div></div></section>
  );
}
