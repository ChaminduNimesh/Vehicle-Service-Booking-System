import useParallax from '../hooks/useParallax.js';

/** Moves its children at a different speed than the page while scrolling. Put it inside a positioned parent. */
export default function Parallax({ speed = 0.2, className = '', children, ...rest }) {
  const ref = useParallax(speed);
  return <div ref={ref} className={`parallax ${className}`} {...rest}>{children}</div>;
}
