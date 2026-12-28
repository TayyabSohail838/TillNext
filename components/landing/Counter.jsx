import fs from 'node:fs';
import path from 'node:path';
import CounterStory from './CounterStory.jsx';

// Your own photo, with the sign already standing in it, goes at
// public/salon-counter.jpg and takes the place of the stock photo.
const OWN = 'salon-counter.jpg';
// Stock: Max Vakhtbovych, pexels.com/photo/7195809, free under the Pexels licence.
const STOCK = 'salon-stock.jpg';

export default function Counter({ lang, qr }) {
  const own = fs.existsSync(path.join(process.cwd(), 'public', OWN));
  return <CounterStory lang={lang} qr={qr} own={own} src={`/${own ? OWN : STOCK}`} />;
}
