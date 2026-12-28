'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { send } from '@/components/client.js';
import Shell from '@/components/home/Shell.jsx';
import { CardInitial, CardStamps, Shape } from '@/components/home/Shapes.jsx';
import s from '@/components/home/home.module.css';
export default function Login() {
  const [error, setError] = useState(null), [busy, setBusy] = useState(false), [shown, setShown] = useState(false), [why, setWhy] = useState(null);
  useEffect(() => { const q = new URLSearchParams(location.search); setWhy(q.has('ended') ? 'ended' : q.has('admin') ? 'admin' : null); }, []);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(null);
    const f = new FormData(e.currentTarget);
    try { await send('/api/auth/sign-in/username', { username: String(f.get('username')).trim().toLowerCase(), password: f.get('password') }); location.href = '/start'; }
    catch (x) { setError(x.code === 'offline' ? x.message : /many/i.test(x.message) ? 'Too many tries. Wait a minute and try again.' : 'That username and password do not match.'); setBusy(false); }
  }
  const latin = { placeholder: ' ', dir: 'ltr', autoCapitalize: 'none', spellCheck: false, required: true };
  return (
    <Shell lang="en" page="login">
      <main id="main" className={`${s.sheet} ${s.gate}`}>
        <div>
          <h1 className={s.title}>Welcome <br />back <Shape icon="T" colour="pink" /></h1>
          <p className={s.body}>Sign in to your shop. For owners and staff.</p>
          <form onSubmit={submit} className={s.lines}>
            <div className={s.line}><input id="username" name="username" autoComplete="username" {...latin} /><label htmlFor="username">Username</label></div>
            <div className={`${s.line} ${s.secret}`}><input id="password" name="password" type={shown ? 'text' : 'password'} autoComplete="current-password" {...latin} /><label htmlFor="password">Password</label>
              <button type="button" aria-label={shown ? 'Hide password' : 'Show password'} aria-controls="password" onClick={() => setShown(!shown)}>{shown ? 'Hide' : 'Show'}</button></div>
            <Link href="/forgot" className={s.plain}>Forgot your password?</Link>
            {why && !error && <p role="status" className={s.wrong}>{why === 'admin' ? 'This login cannot open the admin panel. Sign in with the admin login.' : 'You were signed out. Sign in again to go on.'}</p>}
            {error && <p role="alert" className={s.wrong}>{error}</p>}
            <button className={s.button} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>
          <p className={s.newHere}>New to TillNext? <Link href="/register" className={s.plain}>Register your shop</Link></p>
        </div>
        {/* The two cards of the home page. They fly off when you sign in, and shake if the password is wrong. */}
        <div className={s.duo} data-state={busy ? 'go' : error ? 'no' : undefined} aria-hidden><div><CardStamps /></div><div><CardInitial /></div></div>
      </main>
    </Shell>
  );
}
