import useInView from '../hooks/useInView.js';

/**
 * Scroll-triggered animation wrapper. variant: up | down | left | right | zoom | fade.
 * `delay` (ms) lets you stagger siblings: delay={index * 90}.
 */
export default function Reveal({ as: Tag = 'div', variant = 'up', delay = 0, className = '', style, children, ...rest }) {
  const [ref, inView] = useInView();
  return (
    <Tag ref={ref} className={`reveal reveal-${variant} ${inView ? 'in' : ''} ${className}`} style={{ '--delay': `${delay}ms`, ...style }} {...rest}>
      {children}
    </Tag>
  );
}
