import Icon from './Icon.jsx';
import CountUp from './CountUp.jsx';
import Tooltip from './Tooltip.jsx';
import { SkeletonStat } from './Skeleton.jsx';

export default function StatCard({ icon, label, value, tone = 'brand', hint, loading, delay = 0 }) {
  if (loading) return <SkeletonStat />;
  return (
    <div className={`stat-card tone-${tone}`} style={{ '--delay': `${delay}ms` }}>
      <span className="stat-icon"><Icon name={icon} size={20} /></span>
      <strong><CountUp value={value} /></strong>
      <span className="mu">{label}</span>
      {hint && <Tooltip content={hint} placement="bottom"><span className="stat-hint" tabIndex={0} aria-label={hint}><Icon name="info" size={15} /></span></Tooltip>}
    </div>
  );
}
