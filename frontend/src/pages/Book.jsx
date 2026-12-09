import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { bookingsApi, servicesApi } from '../api/index.js';
import useAsync from '../hooks/useAsync.js';
import useLocalStorage from '../hooks/useLocalStorage.js';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import Stepper from '../components/Stepper.jsx';
import { Input, Textarea } from '../components/Field.jsx';
import TimeSlotPicker from '../components/TimeSlotPicker.jsx';
import LazyImage from '../components/LazyImage.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Tooltip from '../components/Tooltip.jsx';
import { validators } from '../utils/validators.js';
import { CLOSED_WEEKDAYS, serviceImage } from '../utils/constants.js';
import { addDaysISO, formatDate, formatTime12, todayISO, weekdayOf } from '../utils/format.js';

const STEPS = ['Your details', 'Vehicle & service', 'Date & time', 'Review'];
const QUICK_DATES = [['Today', 0], ['Tomorrow', 1], ['In 3 days', 3], ['Next week', 7]];

export default function Book() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const [me, setMe] = useLocalStorage('vsb_me', {});
  const { data: services, loading: loadingServices } = useAsync(() => servicesApi.list(), []);

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(() => ({
    customerName: me.customerName || '', phone: me.phone || '', vehicleNumber: me.vehicleNumber || '',
    serviceType: params.get('service') || '', date: '', time: '', notes: '',
  }));

  useEffect(() => {
    if (me.customerName) toast.info('Welcome back', 'We filled in your details from last time.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); if (errors[k]) setErrors((e) => ({ ...e, [k]: '' })); };
  const chosen = (services || []).find((s) => s.name === form.serviceType);

  const check = (i) => {
    const e = {};
    if (i === 0) { e.customerName = validators.customerName(form.customerName); e.phone = validators.phone(form.phone); }
    if (i === 1) { e.vehicleNumber = validators.vehicleNumber(form.vehicleNumber); if (!form.serviceType) e.serviceType = 'Choose a service'; }
    if (i === 2) {
      if (!form.date) e.date = 'Choose a date';
      else if (CLOSED_WEEKDAYS.includes(weekdayOf(form.date))) e.date = 'We’re closed on that day';
      else if (form.date < todayISO()) e.date = 'Choose today or a future date';
      if (!form.time) e.time = 'Choose a time';
    }
    Object.keys(e).forEach((k) => !e[k] && delete e[k]);
    setErrors(e);
    if (Object.keys(e).length) toast.warn('Almost there', Object.values(e)[0]);
    return !Object.keys(e).length;
  };

  const next = async (ev) => {
    ev?.preventDefault();
    if (!check(step)) return;
    if (step < STEPS.length - 1) { setStep(step + 1); return; }
    setSubmitting(true);
    try {
      const booking = await bookingsApi.create({
        customerName: form.customerName.trim(), phone: form.phone.trim(),
        vehicleNumber: form.vehicleNumber.trim().toUpperCase(), serviceType: form.serviceType,
        date: form.date, time: form.time, ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
      });
      setMe({ customerName: form.customerName.trim(), phone: form.phone.trim(), vehicleNumber: form.vehicleNumber.trim().toUpperCase() });
      toast.success('Booking submitted', 'We’ll confirm your slot shortly.');
      navigate(`/booking/${encodeURIComponent(booking._id)}`, { state: { created: true } });
    } catch (e) {
      toast.error('Could not submit booking', e.message);
      if (e.status === 409) { set('time', ''); setStep(2); }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-pad">
      <header className="page-head">
        <h1>Book your service</h1>
        <p className="lead mu">Four quick steps. Taken time slots are hidden automatically.</p>
      </header>

      <div className="wizard">
        <form className="card wizard-card" onSubmit={next} noValidate>
          <Stepper steps={STEPS} current={step} />
          <div key={step} className="step-pane">
            {step === 0 && (
              <>
                <div className="grid-2">
                  <Input label="Full name" value={form.customerName} onChange={(e) => set('customerName', e.target.value)} error={errors.customerName} autoComplete="name" autoFocus />
                  <Input label="Phone number" type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} error={errors.phone} hint="We use this to contact you about your booking." autoComplete="tel" />
                </div>
              </>
            )}
            {step === 1 && (
              <>
                <Input label="Vehicle number" value={form.vehicleNumber} onChange={(e) => set('vehicleNumber', e.target.value)} error={errors.vehicleNumber} hint="As shown on your number plate, for example CAB-1234." />
                <p className="field-label">Service type</p>
                <div className="svc-options" role="radiogroup" aria-label="Service type">
                  {loadingServices
                    ? Array.from({ length: 5 }, (_, i) => <Skeleton key={i} h={72} r={16} />)
                    : services.map((s) => (
                      <button key={s._id} type="button" role="radio" aria-checked={form.serviceType === s.name} className={`svc-opt ${form.serviceType === s.name ? 'sel' : ''}`} onClick={() => set('serviceType', s.name)}>
                        <b>{s.name}</b><small>About {s.duration || '1 hour'}</small>
                        <span className="svc-check"><Icon name="check" size={14} strokeWidth={3} /></span>
                      </button>
                    ))}
                </div>
                {errors.serviceType && <span className="field-err" role="alert">{errors.serviceType}</span>}
                <Textarea label="Describe the problem (optional)" value={form.notes} onChange={(e) => set('notes', e.target.value)} maxLength={300} style={{ marginTop: 18 }} />
              </>
            )}
            {step === 2 && (
              <>
                <Input label="Preferred date" type="date" min={todayISO()} value={form.date} onChange={(e) => set('date', e.target.value)} error={errors.date} />
                <div className="row quick-dates">
                  {QUICK_DATES.map(([l, n]) => (
                    <Tooltip key={l} content={formatDate(addDaysISO(n))}>
                      <button type="button" className="chip-btn" onClick={() => set('date', addDaysISO(n))}>{l}</button>
                    </Tooltip>
                  ))}
                </div>
                <p className="field-label">Available times</p>
                <TimeSlotPicker date={form.date} value={form.time} onChange={(t) => set('time', t)} error={errors.time} />
              </>
            )}
            {step === 3 && (
              <>
                <h2 className="step-title">Review your booking</h2>
                <dl className="kv-list">
                  {[['Name', form.customerName], ['Phone', form.phone], ['Vehicle', form.vehicleNumber.toUpperCase()], ['Service', form.serviceType],
                    ['Date & time', `${formatDate(form.date)} · ${formatTime12(form.time)}`], ['Problem', form.notes || 'None']].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                </dl>
              </>
            )}
          </div>
          <div className="wizard-nav">
            {step > 0 ? <Button variant="ghost" icon={<Icon name="arrow" size={16} className="flip" />} onClick={() => setStep(step - 1)}>Back</Button> : <span />}
            <Button type="submit" loading={submitting} iconRight={step === STEPS.length - 1 ? <Icon name="check" size={18} /> : <Icon name="arrow" size={18} />}>
              {step === STEPS.length - 1 ? 'Confirm booking' : 'Continue'}
            </Button>
          </div>
        </form>

        <aside className="card summary" aria-label="Booking summary">
          <small className="mu">YOUR SERVICE TICKET</small>
          {chosen ? <LazyImage src={serviceImage(chosen.name)} alt="" className="summary-img" eager /> : <div className="summary-img placeholder"><Icon name="wrench" size={30} /></div>}
          <div className="plate">{form.vehicleNumber ? form.vehicleNumber.toUpperCase() : '— — —'}</div>
          <dl className="kv-list compact">
            <div><dt>Name</dt><dd>{form.customerName || '—'}</dd></div>
            <div><dt>Service</dt><dd>{form.serviceType || '—'}</dd></div>
            <div><dt>When</dt><dd>{form.date && form.time ? `${formatDate(form.date)} · ${formatTime12(form.time)}` : '—'}</dd></div>
            <div><dt>Status</dt><dd><StatusBadge status="Pending" /></dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
