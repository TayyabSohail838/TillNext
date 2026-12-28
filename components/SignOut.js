'use client';
import { send } from './client.js';
export default function SignOut({ className = '' }) { return <button className={`tap ${className}`} onClick={async () => { await send('/api/auth/sign-out').catch(() => {}); location.href = '/login'; }}>Sign out</button>; }
