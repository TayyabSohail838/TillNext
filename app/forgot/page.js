import Link from 'next/link';
import { whatsappLink } from '@/lib/text.js';
import Shell from '@/components/home/Shell.jsx';
import { Shape } from '@/components/home/Shapes.jsx';
import s from '@/components/home/home.module.css';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Forgot your password' };
export default function Page() {
  const number = process.env.CONTACT_WHATSAPP;
  return <Shell lang="en" page="login"><main id="main" className={s.sheet}>
    <h1 className={`${s.title} ${s.medium}`}>Forgot your <br />password? <Shape of="bean" icon="clock" colour="sky" /></h1>
    <div className={s.ways}>
      <section style={{ background: 'var(--yellow)' }}><h2>You work at a shop</h2><p>Ask the shop owner for a new password. They can set one under Settings, in Staff logins.</p></section>
      <section style={{ background: 'var(--mint)' }}><h2>You own the shop</h2><p>We set a new password for you. {number ? 'Message us from the WhatsApp number you registered with.' : 'Ask the person at TillNext who set up your account.'}</p>
        {number && <a className={s.button} href={whatsappLink(number, 'Assalam o Alaikum. I forgot my TillNext password. My shop is called: ')} target="_blank" rel="noreferrer">Message us on WhatsApp</a>}</section>
    </div>
    <Link href="/login" className={s.plain}>Back to sign in</Link>
  </main></Shell>;
}
