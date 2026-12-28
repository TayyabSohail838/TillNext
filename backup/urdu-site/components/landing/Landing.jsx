import Link from 'next/link';
import './landing.css';
import QRCode from 'qrcode';
import CardWheel from '@/components/card-wheel/CardWheel.jsx';
import { cards, cardsUr } from '@/components/card-wheel/cards.jsx';
import { whatsappLink } from '@/lib/text.js';
import { copy, PRICE } from './copy.js';
import HeroPhone from './HeroPhone.jsx';
import Counter from './Counter.jsx';
import Calculator from './Calculator.jsx';
import OwnerView from './OwnerView.jsx';
import StampWall from './StampWall.jsx';

const wrap = 'mx-auto max-w-6xl px-5';
const big = 'text-[clamp(1.9rem,4.2vw,3.2rem)]';

export default async function Landing({ lang }) {
  const c = copy[lang], number = process.env.CONTACT_WHATSAPP;
  const href = number ? whatsappLink(number, c.waText) : '#contact';
  const qr = await QRCode.toString(process.env.APP_URL || 'https://tillnext.invalid', { type: 'svg', margin: 0 });
  const Cta = ({ className = '' }) => <a className={`btn min-h-14 px-6 text-center sm:text-lg ${className}`} href={href} {...(number ? { target: '_blank', rel: 'noreferrer' } : {})}>{c.cta}</a>;
  return (
    <div lang={lang} dir={c.dir} className="landing overflow-x-clip">
      <a href="#main" className="skip btn btn-genda">{c.skip}</a>
      <div className="bg-till text-white">
        <header className={`${wrap} flex items-center justify-between py-3`}>
          <Link href={c.home} className="font-display inline-flex min-h-11 items-center text-2xl font-bold" lang="en" translate="no">TillNext</Link>
          <nav className="flex items-center gap-6"><Link href={c.otherHref} lang={c.otherCode} className="inline-flex min-h-11 min-w-11 items-center justify-center underline-offset-4 hover:underline">{c.other}</Link><Link href="/login" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{c.signIn}</Link></nav>
        </header>
      </div>
      <main id="main">
      <div className="overflow-hidden bg-till text-white">
        <section className={`${wrap} grid items-center gap-12 pt-8 md:grid-cols-[1.25fr_1fr] md:gap-10 md:pt-6`}>
          <div className="md:pb-16">
            <h1 className="text-[clamp(2.7rem,6.6vw,5.4rem)] leading-[1.03]">{c.title}</h1>
            <p className="mt-6 max-w-lg text-lg text-white/85">{c.lead}</p>
            <Cta className="btn-genda mt-8" />
            <p className="mt-4 text-white/75">{c.under}</p>
          </div>
          <div className="self-end"><HeroPhone lang={lang} qr={qr} /></div>
        </section>
      </div>
        <Counter lang={lang} qr={qr} />
        <section className="bg-white"><div className={`${wrap} py-20 md:py-28`}><h2 className="text-2xl text-mute">{c.calcTitle}</h2><Calculator lang={lang} /></div></section>
        <section className="overflow-clip bg-[#8f1d3f] text-white">
          <StampWall lang={lang} />
          <div className={`${wrap} pb-20 pt-6 md:pb-28`}><p className="mb-8 max-w-2xl text-lg text-white/85">{c.ownerLead}</p><OwnerView lang={lang} /></div>
        </section>
        <CardWheel title={c.wheel} cards={lang === 'ur' ? cardsUr : cards} />
        <section id="price" className={`${wrap} grid gap-10 py-20 md:grid-cols-2 md:gap-14 md:py-28`}>
          <div><h2 className={big}>{c.priceTitle}</h2>
            <p className="mt-6 flex flex-wrap items-baseline gap-x-3 text-till"><bdi className="font-display text-[clamp(2.8rem,6vw,4.6rem)] font-bold leading-none tabular-nums">PKR {PRICE.toLocaleString('en-US')}</bdi><span className="text-xl">{c.perMonth}</span></p>
            <p className="mt-4 text-lg font-semibold">{c.priceLead}</p></div>
          <ul className="self-start divide-y divide-line border-y border-line text-lg">{c.includes.map((x) => <li key={x} className="py-3">{x}</li>)}</ul>
        </section>
        <section className={`${wrap} grid gap-8 pb-20 md:grid-cols-[1fr_1.6fr] md:gap-14 md:pb-28`}>
          <h2 className={big}>{c.faqTitle}</h2>
          <div className="divide-y divide-line border-y border-line">{c.faq.map(([q, a]) => <details key={q} className="group"><summary className="flex list-none items-center justify-between gap-6 py-4 text-lg hover:text-till font-semibold [&::-webkit-details-marker]:hidden">{q}<svg viewBox="0 0 16 16" className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-45" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M8 2v12M2 8h12" /></svg></summary><p className="max-w-xl pb-5 text-mute">{a}</p></details>)}</div>
        </section>
        <section id="contact" className="scroll-mt-8 bg-genda"><div className={`${wrap} py-20 md:py-24`}>
          <h2 className="max-w-3xl text-[clamp(2.2rem,5.4vw,4.2rem)]">{c.endTitle}</h2><p className="mt-5 max-w-lg text-lg">{c.endLead}</p>
          {number ? <Cta className="mt-8" /> : <p className="mt-8 w-fit rounded-lg bg-white p-4" lang="en" dir="ltr">{c.noNumber}</p>}
        </div></section>
      </main>
      <footer className="bg-till-deep text-white/80"><div className={`${wrap} flex flex-wrap items-center justify-between gap-4 py-8`}><span lang="en" translate="no" className="font-display text-lg font-bold text-white">TillNext</span><Link className="inline-flex min-h-11 items-center underline" href={lang === 'ur' ? '/privacy?lang=ur' : '/privacy'}>{c.privacy}</Link></div></footer>
    </div>
  );
}
