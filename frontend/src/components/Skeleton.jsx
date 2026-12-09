/** Skeleton screens: shimmering placeholders that match the shape of the real content. */
export function Skeleton({ w = '100%', h = 16, r = 10, className = '', style }) {
  return <span className={`sk ${className}`} style={{ width: w, height: h, borderRadius: r, ...style }} aria-hidden="true" />;
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`sk-text ${className}`} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => <Skeleton key={i} h={12} w={i === lines - 1 ? '60%' : '100%'} />)}
    </div>
  );
}

export function SkeletonServiceCard() {
  return (
    <div className="card sk-card" aria-hidden="true">
      <Skeleton h={150} r={0} />
      <div style={{ padding: 20, display: 'grid', gap: 12 }}>
        <Skeleton h={20} w="60%" />
        <SkeletonText lines={2} />
        <Skeleton h={14} w="40%" />
      </div>
    </div>
  );
}

export function SkeletonStat() {
  return (
    <div className="stat-card" aria-hidden="true">
      <Skeleton h={40} w={40} r={12} />
      <Skeleton h={30} w="50%" style={{ marginTop: 16 }} />
      <Skeleton h={12} w="70%" style={{ marginTop: 10 }} />
    </div>
  );
}

export function SkeletonRows({ rows = 6, cols = 7 }) {
  return Array.from({ length: rows }, (_, r) => (
    <tr key={r} aria-hidden="true">
      {Array.from({ length: cols }, (_, c) => <td key={c}><Skeleton h={14} w={c === 0 ? '70%' : c === cols - 1 ? 90 : '85%'} /></td>)}
    </tr>
  ));
}

export function BookingSkeleton() {
  return (
    <div className="booking-grid" aria-hidden="true" aria-busy="true">
      <div className="card" style={{ display: 'grid', gap: 18 }}>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}><Skeleton w={72} h={72} r={36} /><div style={{ flex: 1, display: 'grid', gap: 10 }}><Skeleton h={26} w="60%" /><Skeleton h={14} w="40%" /></div></div>
        <Skeleton h={96} r={20} />
        {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} h={18} />)}
      </div>
      <div className="card" style={{ display: 'grid', gap: 18 }}>
        <Skeleton h={120} r={18} />
        {Array.from({ length: 4 }, (_, i) => <div key={i} style={{ display: 'flex', gap: 14 }}><Skeleton w={26} h={26} r={13} /><div style={{ flex: 1, display: 'grid', gap: 8 }}><Skeleton h={14} w="50%" /><Skeleton h={12} w="70%" /></div></div>)}
      </div>
    </div>
  );
}
