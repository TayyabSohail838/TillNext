import CardWheel from '@/components/card-wheel/CardWheel.jsx';
import { cards } from '@/components/card-wheel/cards.jsx';

export const metadata = { title: 'What your card can do' };

export default function Showcase() {
  return <main><CardWheel title="Everything your loyalty card can do" cards={cards} /></main>;
}
