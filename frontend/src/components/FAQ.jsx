import { useState } from 'react';
import Icon from './Icon.jsx';

/** Accessible accordion with a smooth height animation. */
export default function FAQ({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq">
      {items.map((it, i) => (
        <div key={it.q} className={`faq-item ${open === i ? 'open' : ''}`}>
          <h3>
            <button aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              {it.q}<Icon name="chevron" />
            </button>
          </h3>
          <div id={`faq-${i}`} className="faq-body" role="region"><div><p className="mu">{it.a}</p></div></div>
        </div>
      ))}
    </div>
  );
}
