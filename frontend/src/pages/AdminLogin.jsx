import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { isMock } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { Input, PasswordInput } from '../components/Field.jsx';
import { validators } from '../utils/validators.js';

const SLIDES = ['/images/login.jpg', '/images/hero.jpg', '/images/brake-inspection.jpg'];

export default function AdminLogin() {
  const { login, isAuth } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  if (isAuth) return <Navigate to="/admin" replace />;

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })); };
  const fail = (e) => { setErrors(e); setShake(true); setTimeout(() => setShake(false), 500); };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = { username: validators.username(form.username), password: validators.password(form.password) };
    Object.keys(e).forEach((k) => !e[k] && delete e[k]);
    if (Object.keys(e).length) { fail(e); return; }
    setLoading(true);
    try {
      await login({ username: form.username.trim(), password: form.password });
      toast.success('Signed in', 'Welcome back!');
      navigate(state?.from || '/admin', { replace: true });
    } catch (err) {
      fail({ password: err.message });
      toast.error('Sign in failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="login-toggle"><ThemeToggle /></div>
      <div className={`login-card ${shake ? 'shake' : ''}`}>
        <div className="login-art">
          {SLIDES.map((s, i) => <img key={s} src={s} alt="" className={`slide s${i}`} />)}
          <div className="login-art-shade" />
          <Link to="/" className="brand"><img src="/images/logo.png" alt="DriveCare Auto Service" /></Link>
          <div className="login-art-copy">
            <h2>Run your workshop with confidence</h2>
            <p>Approve requests, manage services and keep every booking on schedule.</p>
          </div>
        </div>
        <form className="login-form stagger" onSubmit={submit} noValidate>
          <h1>Admin sign in</h1>
          <p className="mu">Manage bookings and service categories.</p>
          <Input label="Username" value={form.username} onChange={(e) => set('username', e.target.value)} error={errors.username} autoComplete="username" autoFocus />
          <PasswordInput label="Password" value={form.password} onChange={(e) => set('password', e.target.value)} error={errors.password} autoComplete="current-password" />
          <Button type="submit" size="lg" loading={loading} className="block shine">Sign in</Button>
          {isMock && <p className="demo-hint"><Icon name="info" size={15} /> Demo mode: use <b>admin</b> / <b>admin123</b></p>}
          <Link to="/" className="mu back-link center">← Back to website</Link>
        </form>
      </div>
    </div>
  );
}
