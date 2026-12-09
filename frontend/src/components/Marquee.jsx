/** Infinite horizontal scroller (pauses on hover). Items are duplicated for a seamless loop. */
export default function Marquee({ children, speed = 45 }) {
  return (
    <div className="marquee">
      <div className="marquee-track" style={{ '--speed': `${speed}s` }}>
        {children}
        <span aria-hidden="true" style={{ display: 'contents' }}>{children}</span>
      </div>
    </div>
  );
}
