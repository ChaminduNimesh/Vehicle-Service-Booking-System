import { cloneElement, useId, useRef, useState } from 'react';

/**
 * Accessible tooltip: shows on hover and on keyboard focus, hides on blur / Escape / mouse leave.
 * Wrap exactly one element:  <Tooltip content="Approve booking"><button>…</button></Tooltip>
 */
export default function Tooltip({ content, placement = 'top', delay = 180, children }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const timer = useRef(0);

  const show = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), delay); };
  const hide = () => { clearTimeout(timer.current); setOpen(false); };

  if (!content) return children;
  return (
    <span className="tip-wrap" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide} onKeyDown={(e) => e.key === 'Escape' && hide()}>
      {cloneElement(children, { 'aria-describedby': open ? id : undefined })}
      {open && <span id={id} role="tooltip" className={`tip tip-${placement}`}>{content}</span>}
    </span>
  );
}
