import { head, text } from '@/components/home/font.js';
import Menu from './Menu.js';
import s from './dash.module.css';
// What the dashboard, the scanner and the Inovix admin panel share: the menu and top bar around every page.
export default function Frame({ who, shop, children }) {
  return (
    <div className={`${head.variable} ${text.variable} ${s.dash}`} data-menu={who.role === 'cashier' ? undefined : ''}>
      <a href="#main" className={`${s.skip} ${s.button} no-print`}>Skip to the page</a>
      <Menu role={who.role} shop={shop} name={who.name} />
      <main id="main" className={s.main}><div>{children}</div></main>
    </div>
  );
}
