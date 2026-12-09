import Icon from './Icon.jsx';

export default function EmptyState({ icon = 'search', title, message, action }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon name={icon} size={28} /></span>
      <h3>{title}</h3>
      {message && <p className="mu">{message}</p>}
      {action}
    </div>
  );
}
