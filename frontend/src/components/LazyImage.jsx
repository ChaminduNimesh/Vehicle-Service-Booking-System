import { useState } from 'react';
import useInView from '../hooks/useInView.js';

/** Image that loads when it nears the viewport, shows a shimmer while loading and fades in. */
export default function LazyImage({ src, alt = '', className = '', ratio, eager = false, ...rest }) {
  const [loaded, setLoaded] = useState(false);
  const [ref, inView] = useInView({ threshold: 0.01, rootMargin: '300px' });
  return (
    <div ref={ref} className={`lazy ${loaded ? 'loaded' : ''} ${className}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      {(eager || inView) && <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onLoad={() => setLoaded(true)} {...rest} />}
    </div>
  );
}
