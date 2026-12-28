import { Mark } from './Icon.js';
import s from './dash.module.css';
export function Top({ title, of, shape, colour, lead, children }) {
  return <header className={`${s.top} no-print`}><div><h1>{title}<Mark of={of} shape={shape} colour={colour} className={s.mark} /></h1>{lead && <p className={s.lead}>{lead}</p>}</div>{children}</header>;
}
