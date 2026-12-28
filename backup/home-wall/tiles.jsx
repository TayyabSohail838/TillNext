import s from './tiles.module.css';

// Photos are free to use for business under the Unsplash licence (unsplash.com/license).
// They show kinds of shops, not customers of TillNext, so the captions name the trade only.
const photo = (file, group, en, ur) => ({ id: file, group, en, ur, art: <img src={`/shops/${file}.webp`} alt="" width="480" height="738" draggable="false" decoding="async" /> }); // eslint-disable-line @next/next/no-img-element
const drawn = (id, en, ur, art) => ({ id, group: 'card', en, ur, art: <div className={`${s.art} ${s[id]}`}>{art}</div> });
const dots = (n, on) => Array.from({ length: n }, (_, i) => <i key={i} data-on={i < on || undefined} />);
const QR = '1110111101001110010111101001001110100111011100101'; // a pattern, not a working code

export const tiles = [
  photo('barber', 'salon', 'Barber', 'حجام'),
  drawn('phone', 'The stamp card', 'مہروں والا کارڈ', <div><b>Noor</b><p>{dots(8, 5)}</p></div>),
  photo('fabric', 'shop', 'Fabric shop', 'کپڑے کی دکان'),
  photo('burger', 'food', 'Burger place', 'برگر شاپ'),
  drawn('full', 'A full card', 'مکمل کارڈ', <><b>8/8</b><span /></>),
  photo('nails', 'salon', 'Nail studio', 'نیل اسٹوڈیو'),
  photo('chai', 'food', 'Chai dhaba', 'چائے کا ڈھابہ'),
  drawn('glow', 'Counter sign', 'کاؤنٹر سائن', <p>{[...QR].map((x, i) => <i key={i} data-on={x === '1' || undefined} />)}</p>),
  photo('flowers', 'shop', 'Flower shop', 'پھولوں کی دکان'),
  photo('coffee', 'food', 'Coffee bar', 'کافی بار'),
  drawn('thanks', 'Cards in Urdu', 'اردو میں کارڈ', <b lang="ur" dir="rtl">شکریہ</b>),
  photo('hair', 'salon', 'Hair salon', 'ہیئر سیلون'),
  photo('juice', 'food', 'Juice corner', 'جوس کارنر'),
  drawn('grid', 'Every visit counts', 'ہر وزٹ کی مہر', <p>{dots(24, 15)}</p>),
  photo('perfume', 'shop', 'Perfume shop', 'عطر کی دکان'),
  photo('bakery', 'food', 'Bakery', 'بیکری'),
  drawn('chat', 'WhatsApp reminders', 'واٹس ایپ یاد دہانی', <><span /><span /><span /></>),
  photo('cafe', 'food', 'Café', 'کیفے'),
  drawn('waves', 'Live card', 'لائیو کارڈ', <span />),
  photo('cake', 'food', 'Cake shop', 'کیک شاپ'),
  drawn('mark', 'TillNext', 'TillNext', <b lang="en">TillNext</b>),
  photo('kulhar', 'food', 'Kulhar chai', 'کلہڑ چائے'),
];
