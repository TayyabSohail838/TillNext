'use client';
import { useState } from 'react';
import { text } from '@/lib/text.js';
import { send } from '@/components/client.js';
import StampCard from '@/components/StampCard.js';
// Which box to send the customer back to when the server says no.
const FIELD = { bad_name: 'name', bad_phone: 'phone', already_member: 'phone', privacy: 'privacy' };
export default function Join({ shop }) {
  const [lang, setLang] = useState(shop.language), [error, setError] = useState(null), [busy, setBusy] = useState(false), t = text[lang];
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(null);
    const form = e.currentTarget, f = new FormData(form);
    try { location.href = (await send(`/api/join/${shop.slug}`, { name: f.get('name'), phone: f.get('phone'), privacy: f.has('privacy'), reminders: f.has('reminders') })).url + `?lang=${lang}`; }
    catch (x) { setError({ field: FIELD[x.code], code: x.code }); setBusy(false); form.elements[FIELD[x.code]]?.focus(); }
  }
  const bad = (k) => (error?.field === k ? { 'aria-invalid': true, 'aria-describedby': 'join-error' } : {});
  const problem = error && <p id="join-error" role="alert" className="err">{t.errors[error.code] ?? t.errors.other}</p>;
  return (
    <main lang={lang} dir={t.dir} className="mx-auto max-w-md px-5 py-6">
      <div className="mb-4 flex justify-end"><button className="btn btn-quiet" lang={t.otherCode} onClick={() => setLang(t.otherCode)}>{t.other}</button></div>
      <StampCard shop={shop} count={0} needed={shop.needed} reward={shop.reward} rewardLabel={t.reward} lang={lang} />
      <h1 className="mt-6">{t.joinTitle(shop.name)}</h1>
      <p className="mt-2 text-mute">{t.joinLead(shop.needed, shop.reward)}</p>
      <form onSubmit={submit} className="mt-5 grid gap-4">
        <label className="grid gap-1 font-semibold">{t.name}<input name="name" className="field" autoComplete="name" maxLength={60} required {...bad('name')} /></label>
        {error?.field === 'name' && problem}
        <label className="grid gap-1 font-semibold">{t.phone}<input name="phone" className="field" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="0300 1234567" required {...bad('phone')} /></label>
        {error?.field === 'phone' && problem}
        <label className="flex items-start gap-3"><input type="checkbox" name="privacy" required {...bad('privacy')} className="mt-1.5 size-5 shrink-0 accent-till" /><span>{t.privacyA} <a className="underline" href={`/privacy?lang=${lang}`} target="_blank">{t.privacyB}</a></span></label>
        <label className="flex items-start gap-3"><input type="checkbox" name="reminders" className="mt-1.5 size-5 shrink-0 accent-till" /><span>{t.remindersAsk}</span></label>
        {error && !['name', 'phone'].includes(error.field) && problem}
        <button className="btn text-lg" disabled={busy}>{busy ? t.getting : t.get}</button>
      </form>
    </main>
  );
}
