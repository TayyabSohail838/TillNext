'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Dialog } from './Ask.js';
import s from './dash.module.css';
// Asks before a link or a closed tab throws away changes that are not saved.
export default function Leave({ dirty }) {
  const router = useRouter(), [to, setTo] = useState(null);
  useEffect(() => {
    if (!dirty) return;
    const unload = (e) => e.preventDefault();
    const click = (e) => {
      const a = e.target.closest?.('a[href]');
      if (!a || a.target === '_blank' || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.origin !== location.origin || a.pathname === location.pathname) return;
      e.preventDefault(); e.stopPropagation(); setTo(a.pathname + a.search);
    };
    addEventListener('beforeunload', unload); addEventListener('click', click, true);
    return () => { removeEventListener('beforeunload', unload); removeEventListener('click', click, true); };
  }, [dirty]);
  return <Dialog open={!!to} onClose={() => setTo(null)} title="Leave without saving?"><p>The changes you made to your card are not saved yet.</p>
    <div className={s.actions}><button type="button" className={s.button} onClick={() => setTo(null)}>Keep editing</button><button type="button" className={`${s.button} ${s.quiet}`} onClick={() => { setTo(null); router.push(to); }}>Leave without saving</button></div></Dialog>;
}
