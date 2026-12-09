import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Icon from '../components/Icon.jsx';

const ToastContext = createContext(null);
let uid = 0;
const ICONS = { success: 'check', error: 'x', warn: 'alert', info: 'info' };

function Toast({ toast, onDismiss }) {
  const { id, type, title, message, duration, action, leaving } = toast;
  return (
    <div
      className={`toast toast-${type} ${leaving ? 'leaving' : ''}`}
      role={type === 'error' ? 'alert' : 'status'}
      style={{ '--dur': `${duration}ms` }}
    >
      <span className="toast-icon"><Icon name={ICONS[type]} size={16} /></span>
      <div className="toast-body">
        <strong>{title}</strong>
        {message && <p>{message}</p>}
      </div>
      {action && (
        <button className="toast-action" onClick={() => { action.onClick?.(); onDismiss(id); }}>{action.label}</button>
      )}
      <button className="toast-x" aria-label="Dismiss notification" onClick={() => onDismiss(id)}><Icon name="x" size={16} /></button>
      {duration > 0 && <i className="toast-bar" onAnimationEnd={() => onDismiss(id)} />}
    </div>
  );
}

/**
 * Toast notifications: useToast().success('Title', 'Message', { action: { label, onClick }, duration })
 * Also error / warn / info and promise(). Toasts pause while hovered and stack top-right.
 */
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const dismiss = useCallback((id) => {
    setItems((l) => l.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 260);
  }, []);

  const push = useCallback((type, title, message, opts = {}) => {
    const id = ++uid;
    setItems((l) => [{ id, type, title, message, duration: opts.duration ?? 5000, action: opts.action }, ...l].slice(0, 5));
    return id;
  }, []);

  const api = useMemo(() => ({
    success: (t, m, o) => push('success', t, m, o),
    error: (t, m, o) => push('error', t, m, { duration: 7000, ...o }),
    warn: (t, m, o) => push('warn', t, m, o),
    info: (t, m, o) => push('info', t, m, o),
    dismiss,
    /** toast.promise(fetch(), { loading: 'Saving…', success: 'Saved', error: (e) => e.message }) */
    async promise(promise, msgs) {
      const id = push('info', msgs.loading || 'Working…', '', { duration: 0 });
      try {
        const res = await promise;
        dismiss(id);
        push('success', typeof msgs.success === 'function' ? msgs.success(res) : msgs.success || 'Done');
        return res;
      } catch (e) {
        dismiss(id);
        push('error', typeof msgs.error === 'function' ? msgs.error(e) : msgs.error || 'Something went wrong');
        throw e;
      }
    },
  }), [push, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-label="Notifications">
        {items.map((t) => <Toast key={t.id} toast={t} onDismiss={dismiss} />)}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
