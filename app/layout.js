import './globals.css';
import { Gabarito, Instrument_Sans, Noto_Nastaliq_Urdu } from 'next/font/google';
// Not preloaded: the home page has its own fonts and would download these for nothing.
const display = Gabarito({ subsets: ['latin'], variable: '--f-display', preload: false });
const body = Instrument_Sans({ subsets: ['latin'], variable: '--f-body', preload: false });
const urdu = Noto_Nastaliq_Urdu({ subsets: ['arabic'], weight: ['400', '700'], variable: '--f-urdu', preload: false });
export const metadata = { title: { default: 'TillNext', template: '%s · TillNext' }, description: 'A digital stamp card for your shop. Customers keep it on their phone, and you see who came back.' };
export const viewport = { themeColor: '#11403a' };
export default function Layout({ children }) {
  return <html lang="en" className={`${display.variable} ${body.variable} ${urdu.variable}`}><body>{children}</body></html>;
}
