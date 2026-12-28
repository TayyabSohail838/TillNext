'use client';
import { useEffect, useRef, useState } from 'react';
import StampCard from '@/components/StampCard.js';
import { text } from '@/lib/text.js';
import { copy } from './copy.js';
import useScrub, { part } from './useScrub.js';
import s from './CounterStory.module.css';

const NEEDED = 8, W = 344, H = 690; // the phones are drawn at one size and scaled to fit

const Finder = ({ qr, live }) => <div className={s.finder} data-live={live || undefined}><div className={s.code} dangerouslySetInnerHTML={{ __html: qr }} /><i /><i /><i /><i /><b /></div>;

export default function CounterStory({ lang, qr, src, own }) {
  const c = copy[lang], t = text[lang], section = useRef(null), view = useRef(null), photo = useRef(null), dim = useRef(null), theirs = useRef(null), ours = useRef(null), fit = useRef(1), at = useRef(0);
  const [scene, setScene] = useState({ step: 0, open: false, asked: false, count: 0 });

  // Each layer gets its own transform. A shared variable would restyle every
  // stamp in both phones on every frame, which cheap phones cannot keep up with.
  const place = (p) => {
    if (!photo.current) return; // the page is being left
    const near = part(p, 0, 0.26), low = 1 - part(p, 0.03, 0.19), staff = part(p, 0.36, 0.48) - part(p, 0.66, 0.76), k = fit.current;
    photo.current.style.transform = own ? `translate(-50%, -50%) scale(${1 + near * 0.3})` : `translate(-62%, calc(-36% - ${(1 - near) * 9.5}cqh)) scale(${0.8 + near * 0.5})`;
    dim.current.style.opacity = part(p, 0.12, 0.26) * 0.84;
    theirs.current.style.transform = `translate(${staff * -21}cqw, ${low * 115}cqh) scale(${k}) rotate(${low * 14 - staff * 4}deg)`;
    ours.current.style.transform = `translate(${23 + (1 - staff) * 90}cqw, 4cqh) scale(${k * 0.84}) rotate(${5 + (1 - staff) * 18}deg)`;
  };

  useScrub(section, (p) => {
    at.current = p;
    place(p);
    const next = {
      step: p < 0.38 ? 0 : p < 0.6 ? 1 : 2,
      open: p > 0.25,
      asked: p > 0.52,
      count: p < 0.6 ? 0 : Math.min(NEEDED, 1 + Math.floor(Math.max(0, p - 0.76) / 0.024)),
    };
    setScene((old) => (Object.keys(next).every((k) => old[k] === next[k]) ? old : next));
  });

  useEffect(() => {
    const el = view.current, size = () => { fit.current = Math.min((el.clientHeight * 0.88) / H, (el.clientWidth * 0.6) / W); place(at.current); };
    size();
    const o = new ResizeObserver(size); o.observe(el);
    return () => o.disconnect();
  }, [own]); // eslint-disable-line react-hooks/exhaustive-deps

  const { step, open, asked, count } = scene;
  return (
    <section ref={section} className={s.section}>
      <div className={s.stage}>
        <div className={s.words}>
          <h2 className="text-[clamp(1.7rem,3.8vw,3.2rem)]">{c.counterTitle}</h2>
          <ol className={s.steps}>{c.steps.map(([h, p], i) => (
            <li key={h} data-on={step === i || undefined} data-done={i <= step || undefined}><span className="font-display font-bold tabular-nums">{i + 1}</span><div><h3 className="text-xl">{h}</h3><p className="mt-1">{p}</p></div></li>))}</ol>
        </div>
        <figure className={s.figure}>
          <div ref={view} className={s.view} role="img" aria-label={c.counterAlt} dir="ltr">
            <div ref={photo} className={`${s.scene} ${own ? s.own : ''} @container`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" width="1963" height="1472" loading="lazy" decoding="async" />
              {!own && <><div className={s.sign}>
                <p className="font-display text-[2.7cqw] font-bold leading-tight lang-ur" dir="auto">{c.shop}</p>
                <p className="text-balance text-[1.85cqw] font-semibold leading-snug lang-ur" dir="auto">{c.signCollect}</p>
                <div className="w-[62%]" dangerouslySetInnerHTML={{ __html: qr }} />
                <p className="text-balance text-[1.6cqw] leading-snug lang-ur" dir="auto">{c.signScan}</p>
              </div><div className={s.foot} /></>}
            </div>
            <div ref={dim} className={s.dim} />
            <div ref={theirs} className={s.phone}><div className={s.screen}>
              <Finder qr={qr} live={step === 0 && !open} />
              <div className={s.card} data-open={open || undefined} dir={c.dir}>
                <StampCard shop={{ name: c.shop, card_colour: '#8f1d3f', stamp_colour: '#f5b21a' }} count={count} needed={NEEDED} name={c.customer} reward={c.reward} rewardLabel={t.reward} lang={lang} freshFrom={count ? count - 1 : Infinity} />
                <p className="mt-4 text-center font-display text-lg font-bold lang-ur">{count >= NEEDED ? t.full : t.left(NEEDED - count)}</p>
                <div className="panel mt-4"><div className="mx-auto w-44" dangerouslySetInnerHTML={{ __html: qr }} /></div>
              </div></div></div>
            <div ref={ours} className={s.phone}><div className={s.screen}>
              <Finder qr={qr} live={step === 1 && !asked} />
              <div className={s.ask} data-open={asked || undefined} dir={c.dir}>
                <p className="font-display text-3xl font-bold lang-ur">{c.customer}</p>
                <p className="mt-1 text-mute"><bdi dir="ltr">{count} / {NEEDED}</bdi></p>
                <span className="btn mt-5 w-full" data-done={count > 0 || undefined}>{count > 0 ? t.stamped : c.confirm}</span>
              </div></div></div>
          </div>
          {!own && <figcaption className="mt-2 text-sm text-mute">{c.photoNote}</figcaption>}
        </figure>
      </div>
    </section>
  );
}
