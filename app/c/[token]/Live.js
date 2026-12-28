'use client';
import { useEffect, useRef, useState } from 'react';
import { text } from '@/lib/text.js';
import { send } from '@/components/client.js';
import StampCard from '@/components/StampCard.js';

const keyBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));

export default function Live({ token, card, qr, vapid, startLang }) {
  const [lang, setLang] = useState(startLang), [count, setCount] = useState(card.count), [needed, setNeeded] = useState(card.needed);
  const [fresh, setFresh] = useState(Infinity), [offline, setOffline] = useState(false), [reminders, setReminders] = useState(card.reminders);
  const [push, setPush] = useState('unknown'), [note, setNote] = useState(null), last = useRef(card.count), t = text[lang];

  // Checks for a new stamp while the card is on screen.
  useEffect(() => {
    let stop = false, timer;
    const tick = async () => {
      if (!document.hidden) try {
        const s = await send(`/api/cards/${token}/live`, null, 'GET');
        if (stop) return;
        setOffline(false); setNeeded(s.needed);
        if (s.count !== last.current) { setFresh(s.count > last.current ? last.current : Infinity); if (s.count > last.current) navigator.vibrate?.(60); last.current = s.count; setCount(s.count); }
      } catch (e) { if (stop) return; if (e.code === 'card_not_found') return location.reload(); setOffline(e.code === 'offline'); }
      if (!stop) timer = setTimeout(tick, 3000);
    };
    timer = setTimeout(tick, 1500);
    return () => { stop = true; clearTimeout(timer); };
  }, [token]);

  useEffect(() => { (async () => {
    const iphone = /iPhone|iPad/.test(navigator.userAgent) && !matchMedia('(display-mode: standalone)').matches;
    if (!('serviceWorker' in navigator)) return setPush(iphone ? 'iphone' : 'none');
    const reg = await navigator.serviceWorker.register('/sw.js').catch(() => null);
    if (iphone) return setPush('iphone');
    if (!reg || !('PushManager' in window) || !vapid) return setPush('none');
    setPush((await reg.pushManager.getSubscription()) ? 'on' : 'ask');
  })(); }, [vapid]);

  async function turnOn() {
    setNote(null);
    if ((await Notification.requestPermission()) !== 'granted') return setNote(t.denied);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(vapid) });
      await send(`/api/cards/${token}/push`, sub.toJSON()); setPush('on'); setReminders(true);
    } catch { setNote(t.errors.other); }
  }
  async function turnOff() {
    try {
      await send(`/api/cards/${token}/reminders`, { on: false }); setReminders(false);
      if (push === 'on') { await (await (await navigator.serviceWorker.ready).pushManager.getSubscription())?.unsubscribe(); setPush('ask'); }
    } catch { setNote(t.errors.other); }
  }
  const left = needed - count;
  return (
    <main lang={lang} dir={t.dir} className="mx-auto max-w-md px-5 py-6">
      <div className="mb-4 flex justify-end"><button className="btn btn-quiet" lang={t.otherCode} onClick={() => setLang(t.otherCode)}>{t.other}</button></div>
      <StampCard shop={card.shop} count={count} needed={needed} reward={card.reward} name={card.name} rewardLabel={t.reward} lang={lang} freshFrom={fresh} />
      <h1 className="mt-6 text-center" aria-live="polite">{left > 0 ? t.left(left) : t.full}</h1>
      {offline && <p role="status" className="err mt-2 text-center">{t.offline}</p>}
      <div className="panel mt-5 text-center">
        <div className="mx-auto w-52" role="img" aria-label="QR" dangerouslySetInnerHTML={{ __html: qr }} />
        <p className="mt-4 font-semibold">{t.show}</p>
      </div>
      <div className="mt-5 grid gap-3 text-center">
        {card.wallet && <a className="btn" href={card.wallet}>{t.wallet}</a>}
        {push === 'ask' && <button className="btn btn-quiet" onClick={turnOn}>{t.notify}</button>}
        {push === 'iphone' && <p className="text-mute">{t.iphone}</p>}
        {note && <p role="alert" className="err">{note}</p>}
        {reminders && <p className="text-mute">{t.notifyOn}{lang === 'ur' ? '۔' : '.'} <button className="underline" onClick={turnOff}>{t.stop}</button></p>}
        <p className="text-mute">{t.keep}</p><p className="text-mute">{t.remove}</p>
      </div>
    </main>
  );
}
