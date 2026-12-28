import QRCode from 'qrcode';
import Home from '@/components/home/Home.jsx';
export const dynamic = 'force-dynamic';
export default async function Page() { return <Home lang="en" qr={await QRCode.toString(process.env.APP_URL || 'https://tillnext.invalid', { type: 'svg', margin: 0 })} />; }
