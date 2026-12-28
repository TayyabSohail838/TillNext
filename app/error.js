'use client';
import { useEffect } from 'react';
export default function ErrorPage({ error, retry }) {
  useEffect(() => { console.error(error); }, [error]);
  return <main className="mx-auto grid min-h-[70vh] max-w-md content-center px-5">
    <h1>This page did not load</h1><p className="mt-2 text-mute">Check your internet and try again. If it keeps happening, wait a few minutes.</p>
    {/* A full load on purpose: it also clears whatever broke. */}
    <div className="mt-6 flex flex-wrap gap-3"><button className="btn" onClick={() => retry()}>Try again</button><a href="/" className="btn btn-quiet">Go to the home page</a></div></main>;
}
