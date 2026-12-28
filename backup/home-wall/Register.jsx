'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import StampCard from '@/components/StampCard.js';
import { send } from '@/components/client.js';
import { text } from '@/lib/text.js';
import { home } from './copy.js';
import Shell from './Shell.jsx';
import s from './home.module.css';

const COLOURS = ['#11403a', '#8f1d3f', '#1d3a70', '#43285f', '#16211e'];
// Which box to send the owner back to when the server says no.
const FIELD = { bad_phone: 'phone', bad_username: 'username', username_taken: 'username', bad_password: 'password' };

export default function Register({ lang }) {
  const t = home[lang], form = useRef(null), [name, setName] = useState(''), [reward, setReward] = useState(''), [colour, setColour] = useState(COLOURS[0]), [error, setError] = useState(null), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(null);
    const f = Object.fromEntries(new FormData(form.current)), username = f.username.trim().toLowerCase();
    try { await send('/api/register', { ...f, username, language: lang }); }
    catch (x) { setError({ code: x.code, m: t.errors[x.code] ?? t.errors.other }); setBusy(false); form.current.elements[FIELD[x.code]]?.focus(); return; }
    // The shop exists now. If signing in fails, the sign-in page is the way on.
    try { await send('/api/auth/sign-in/username', { username, password: f.password }); location.href = '/start'; } catch { location.href = '/login'; }
  }
  // The label sits on the line like a placeholder and moves up once the box is in use.
  const field = (key, label, hint, props) => (
    <div className={s.line}><input id={`r-${key}`} name={key} placeholder=" " required aria-describedby={hint ? `h-${key}` : undefined} aria-invalid={FIELD[error?.code] === key || undefined} {...props} />
      <label htmlFor={`r-${key}`}>{label}</label>{hint && <p id={`h-${key}`}>{hint}</p>}</div>);
  const latin = { dir: 'ltr', autoCapitalize: 'none', spellCheck: false };
  return (
    <Shell lang={lang} action="signIn">
      <main className={s.sheet}>
        <div className={s.heat} />
        <h1 className={s.big}>{[t.titleTop, t.titleEnd].map((line, i) => <span key={line} className={`${s.mask} ${i ? s.slant : ''}`}><span style={{ animationDelay: `${0.1 + i * 0.1}s` }}>{line}</span></span>)}</h1>
        <div className={s.columns}>
          <form ref={form} onSubmit={submit} className={s.lines}>
            {field('name', t.shopName, null, { value: name, onChange: (e) => setName(e.target.value), maxLength: 60, autoComplete: 'organization', dir: 'auto' })}
            {field('reward', t.reward, t.rewardHint, { value: reward, onChange: (e) => setReward(e.target.value), maxLength: 80, autoComplete: 'off', dir: 'auto' })}
            <fieldset><legend>{t.colour}</legend>
              <div className={s.colours}>{COLOURS.map((c, i) => <label key={c} style={{ background: c }}><input type="radio" name="card_colour" value={c} checked={c === colour} onChange={() => setColour(c)} aria-label={t.colours[i]} /></label>)}</div></fieldset>
            {field('owner_name', t.owner, null, { maxLength: 60, autoComplete: 'name', dir: 'auto' })}
            {field('phone', t.phone, t.phoneHint, { type: 'tel', autoComplete: 'tel', dir: 'ltr' })}
            {field('username', t.username, t.usernameHint, { ...latin, minLength: 3, maxLength: 30, autoComplete: 'username' })}
            {field('password', t.password, t.passwordHint, { type: 'password', dir: 'ltr', minLength: 8, maxLength: 128, autoComplete: 'new-password' })}
            {error && <p role="alert" className={s.wrong}>{error.m}</p>}
            <button className={s.pill} disabled={busy}>{busy ? t.going : t.go}</button>
          </form>
          <aside className={s.notes}>
            <h2>{t.yourCard}</h2>
            <div className={s.preview}><StampCard shop={{ name: name.trim() || t.yourShop, card_colour: colour, stamp_colour: '#f5b21a' }} count={3} needed={8} reward={reward.trim() || t.yourReward} rewardLabel={text[lang].reward} lang={lang} /></div>
            <p>{t.later}</p>
            <h2>{t.cost}</h2>{t.costLines.map((x) => <p key={x}>{x}</p>)}
            <h2>{t.account}</h2><p>{t.have} <Link href="/login">{t.signIn}</Link></p>
          </aside>
        </div>
      </main>
    </Shell>
  );
}
