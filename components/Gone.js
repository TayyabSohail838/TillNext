import { text } from '@/lib/text.js';
// For a card or shop link that leads nowhere. Customers see this, so it is in both languages.
export default function Gone() {
  return <main className="mx-auto grid min-h-screen max-w-md content-center gap-3 px-5"><h1>{text.en.gone}</h1><p>{text.en.goneBody}</p><div lang="ur" dir="rtl"><h2>{text.ur.gone}</h2><p>{text.ur.goneBody}</p></div></main>;
}
