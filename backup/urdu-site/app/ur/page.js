import QRCode from 'qrcode';
import Home from '@/components/home/Home.jsx';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'اردو', description: 'دکان کے لیے ڈیجیٹل مہروں والا کارڈ۔ گاہک اسے اپنے فون پر رکھتے ہیں اور آپ دیکھتے ہیں کون واپس آیا۔' };
export default async function Page() { return <Home lang="ur" qr={await QRCode.toString(process.env.APP_URL || 'https://tillnext.invalid', { type: 'svg', margin: 0 })} />; }
