import Link from 'next/link';
import Logo from '@/components/Logo.jsx';
export const metadata = { title: 'Page not found' };
export default function NotFound() {
  return <main className="mx-auto grid min-h-screen max-w-md content-center px-5"><Link href="/" className="tap mb-6 justify-self-start text-till"><Logo className="h-8 w-auto" /></Link>
    <h1>Page not found</h1><p className="mt-2 text-mute">The address may be mistyped, or the page may have moved.</p>
    <div className="mt-6 flex flex-wrap gap-3"><Link href="/" className="btn">Go to the home page</Link><Link href="/login" className="btn btn-quiet">Sign in</Link></div></main>;
}
