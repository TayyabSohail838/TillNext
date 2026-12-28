'use client';
import s from '@/components/dash/dash.module.css';
export default function Print() { return <button type="button" className={s.button} onClick={() => print()}>Print</button>; }
