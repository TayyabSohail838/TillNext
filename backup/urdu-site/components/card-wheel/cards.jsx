// Title lines, one short promise, the two gradient colours, and a line icon
// drawn on a 100 x 100 grid. `light` puts white text on the dark cards.
export const cards = [
  { id: 'stamps', title: ['Stamp', 'Cards'], note: 'Collect stamps, get the reward', from: '#d3dcf8', to: '#fff0c4',
    icon: <><rect x="8" y="24" width="84" height="54" rx="9" /><circle cx="29" cy="42" r="7" /><circle cx="50" cy="42" r="7" /><circle cx="71" cy="42" r="7" /><circle cx="29" cy="61" r="7" /><circle cx="50" cy="61" r="7" /><path d="m66 61 4 4 8-9" /></> },
  { id: 'join', title: ['Join in', 'Seconds'], note: 'No app, no password', from: '#ff7d84', to: '#fbeecb',
    icon: <><rect x="27" y="7" width="46" height="86" rx="10" /><path d="M43 17h14M50 38v28M36 52h28" /></> },
  { id: 'scan', title: ['Counter', 'Scan'], note: 'One scan, one stamp', from: '#effdd6', to: '#f5b21a',
    icon: <><path d="M10 30V18a8 8 0 0 1 8-8h12M70 10h12a8 8 0 0 1 8 8v12M90 70v12a8 8 0 0 1-8 8H70M30 90H18a8 8 0 0 1-8-8V70" /><rect x="27" y="27" width="17" height="17" rx="3" /><rect x="56" y="27" width="17" height="17" rx="3" /><rect x="27" y="56" width="17" height="17" rx="3" /><path d="M57 57h6M73 57v7M58 73h15" /></> },
  { id: 'live', title: ['Live', 'Card'], note: 'The stamp lands as they watch', from: '#ece9ff', to: '#b9e4e2',
    icon: <><rect x="10" y="38" width="80" height="50" rx="9" /><circle cx="32" cy="63" r="9" /><path d="M54 56h22M54 70h14M36 25a20 20 0 0 1 28 0M25 14a35 35 0 0 1 50 0" /></> },
  { id: 'reminders', title: ['Reminders'], note: 'Bring quiet regulars back', from: '#f5b21a', to: '#ee5a2a',
    icon: <><path d="M50 12a26 26 0 0 1 26 26c0 24 10 32 10 32H14s10-8 10-32a26 26 0 0 1 26-26ZM40 82a11 11 0 0 0 20 0" /><path d="M10 30a42 42 0 0 1 9-18M90 30a42 42 0 0 0-9-18" /></> },
  { id: 'whatsapp', title: ['WhatsApp', 'Messages'], note: 'Sent from your own phone', from: '#ffe5ca', to: '#85cdd8',
    icon: <><path d="M10 90l6-22a40 40 0 1 1 16 16Z" /><path d="M34 42h32M34 58h20" /></> },
  { id: 'approvals', title: ['Repeat', 'Approvals'], note: 'You decide on a second stamp', from: '#11403a', to: '#2f9c86', light: true,
    icon: <><path d="M50 8 86 21v27c0 23-16 37-36 45-20-8-36-22-36-45V21Z" /><path d="m33 50 12 12 23-25" /></> },
  { id: 'staff', title: ['Staff', 'Logins'], note: 'Owner, manager and cashier', from: '#fcf5c4', to: '#cfeee8',
    icon: <><circle cx="38" cy="32" r="17" /><path d="M8 86c0-18 13-29 30-29s30 11 30 29M66 16a17 17 0 0 1 0 32M76 61c10 4 16 13 16 25" /></> },
  { id: 'undo', turns: true, title: ['Undo'], note: 'Mistakes come off the card', from: '#c4effd', to: '#79dfb5',
    icon: <><path d="M30 14 10 34l20 20" /><path d="M10 34h48a27 27 0 0 1 0 54H28" /></> },
  { id: 'languages', title: ['Urdu and', 'English'], note: 'Cards your customers can read', from: '#fff1c6', to: '#ffcdb8',
    icon: <><circle cx="50" cy="50" r="40" /><path d="M10 50h80M50 10c14 12 20 25 20 40S64 78 50 90C36 78 30 65 30 50s6-28 20-40Z" /></> },
  { id: 'brand', title: ['Your', 'Colours'], note: 'Your logo on every card', from: '#ff7d84', to: '#f9f1ca',
    icon: <><path d="M50 10a40 40 0 1 0 0 80c8 0 9-6 6-11-4-7 0-14 8-14h12c9 0 14-7 14-16 0-22-18-39-40-39Z" /><circle cx="30" cy="48" r="5" /><circle cx="43" cy="29" r="5" /><circle cx="66" cy="32" r="5" /></> },
  { id: 'export', title: ['Customer', 'List'], note: 'Download it whenever you like', from: '#e4e6ff', to: '#a9dcec',
    icon: <><path d="M60 8H26a8 8 0 0 0-8 8v68a8 8 0 0 0 8 8h48a8 8 0 0 0 8-8V30ZM60 8v22h22" /><path d="M50 42v32M37 62l13 13 13-13" /></> },
];

const ur = {
  stamps: ['مہروں والا کارڈ', 'مہریں جمع کریں، انعام پائیں'], join: ['فوراً شمولیت', 'نہ ایپ، نہ پاس ورڈ'], scan: ['کاؤنٹر اسکین', 'ایک اسکین، ایک مہر'],
  live: ['لائیو کارڈ', 'دیکھتے ہی دیکھتے مہر لگ جائے'], reminders: ['یاد دہانی', 'پرانے گاہکوں کو واپس لائیں'], whatsapp: ['واٹس ایپ پیغام', 'آپ کے اپنے فون سے'],
  approvals: ['دوبارہ مہر', 'دوسری مہر آپ کی اجازت سے'], staff: ['عملے کے لاگ اِن', 'مالک، مینیجر اور کیشیئر'], undo: ['واپسی', 'غلط مہر ہٹائی جا سکتی ہے'],
  languages: ['اردو اور انگریزی', 'کارڈ جو گاہک پڑھ سکیں'], brand: ['آپ کے رنگ', 'ہر کارڈ پر آپ کا لوگو'], export: ['گاہکوں کی فہرست', 'جب چاہیں ڈاؤن لوڈ کریں'],
};
export const cardsUr = cards.map((c) => ({ ...c, title: [ur[c.id][0]], note: ur[c.id][1] }));
