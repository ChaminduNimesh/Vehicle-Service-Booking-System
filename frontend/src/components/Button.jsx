import { useRef } from 'react';
import { Spinner } from './Loader.jsx';

/**
 * Button with micro-interactions: press-down scale, hover lift, click ripple and a built-in loading state.
 * Use `as={Link}` (react-router) to render a link that looks like a button.
 */
export default function Button({ as: Tag = 'button', variant = 'primary', size = 'md', loading = false, icon = null, iconRight = null, className = '', children, onClick, disabled, ...rest }) {
  const ref = useRef(null);

  const ripple = (e) => {
    const el = ref.current;
    if (!el || disabled || loading) return;
    const r = el.getBoundingClientRect();
    const d = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    el.appendChild(s);
    setTimeout(() => s.remove(), 650);
  };

  const props = Tag === 'button' ? { disabled: disabled || loading, type: rest.type || 'button' } : {};
  return (
    <Tag ref={ref} className={`btn btn-${variant} btn-${size} ${loading ? 'is-loading' : ''} ${className}`} aria-busy={loading || undefined}
      onClick={(e) => { ripple(e); onClick?.(e); }} {...props} {...rest}>
      {loading ? <Spinner size={16} /> : icon}
      {children}
      {iconRight && !loading ? iconRight : null}
    </Tag>
  );
}
