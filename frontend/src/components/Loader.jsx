export function Spinner({ size = 18, className = '' }) {
  return <span className={`spinner ${className}`} style={{ width: size, height: size }} role="status" aria-label="Loading" />;
}

/** Full page loader used as the Suspense fallback while a lazy route loads. */
export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <img src="/images/logo.png" alt="DriveCare" width="150" />
      <div className="loader-bar"><i /></div>
      <span className="mu">{label}…</span>
    </div>
  );
}
