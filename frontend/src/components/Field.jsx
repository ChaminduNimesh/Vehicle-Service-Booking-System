import { forwardRef, useId, useState } from 'react';
import Icon from './Icon.jsx';

/** Form controls with floating labels, inline validation messages and a shake on error. */
export const Input = forwardRef(function Input({ label, error, hint, className = '', id, ...props }, ref) {
  const uid = useId();
  const fid = id || uid;
  return (
    <div className={`field ${error ? 'invalid' : ''} ${className}`}>
      <input ref={ref} id={fid} placeholder=" " aria-invalid={!!error} aria-describedby={error ? `${fid}-e` : undefined} {...props} />
      <label htmlFor={fid}>{label}</label>
      {error && <span id={`${fid}-e`} className="field-err" role="alert">{error}</span>}
      {hint && !error && <span className="field-hint">{hint}</span>}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea({ label, error, hint, className = '', id, ...props }, ref) {
  const uid = useId();
  const fid = id || uid;
  return (
    <div className={`field ${error ? 'invalid' : ''} ${className}`}>
      <textarea ref={ref} id={fid} placeholder=" " aria-invalid={!!error} {...props} />
      <label htmlFor={fid}>{label}</label>
      {error && <span className="field-err" role="alert">{error}</span>}
      {hint && !error && <span className="field-hint">{hint}</span>}
    </div>
  );
});

export const Select = forwardRef(function Select({ label, error, className = '', id, children, ...props }, ref) {
  const uid = useId();
  const fid = id || uid;
  return (
    <div className={`field field-select ${error ? 'invalid' : ''} ${className}`}>
      <select ref={ref} id={fid} aria-invalid={!!error} {...props}>{children}</select>
      <label htmlFor={fid}>{label}</label>
      {error && <span className="field-err" role="alert">{error}</span>}
    </div>
  );
});

export function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw-wrap">
      <Input {...props} type={show ? 'text' : 'password'} />
      <button type="button" className="pw-eye" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} onClick={() => setShow((s) => !s)}>
        <Icon name={show ? 'eyeoff' : 'eye'} />
      </button>
    </div>
  );
}
