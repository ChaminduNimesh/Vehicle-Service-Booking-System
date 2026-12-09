import { useState } from 'react';
import { servicesApi } from '../api/index.js';
import useAsync from '../hooks/useAsync.js';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import Reveal from '../components/Reveal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LazyImage from '../components/LazyImage.jsx';
import { Input, Select, Textarea } from '../components/Field.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { validators } from '../utils/validators.js';
import { serviceImage } from '../utils/constants.js';

const DURATIONS = ['30 min', '45 min', '1 hour', '2 hours', '3 hours'];

// Photo box shown on the left of every service card (new services without their own photo get the workshop photo).
const thumbBox = { width: 150, flex: 'none', borderRadius: 16, overflow: 'hidden', boxShadow: 'var(--shadow)' };

export default function AdminServices() {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => servicesApi.list(), []);
  const [form, setForm] = useState({ name: '', description: '', duration: '1 hour' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })); };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = { name: validators.serviceName(form.name), description: validators.description(form.description) };
    Object.keys(e).forEach((k) => !e[k] && delete e[k]);
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      const created = await servicesApi.create(form);
      setData((list) => [...(list || []), created]);
      setForm({ name: '', description: '', duration: '1 hour' });
      toast.success('Service added', `Customers can now choose ${created.name} when booking.`);
    } catch (err) {
      if (err.status === 409) setErrors({ name: err.message });
      toast.error('Could not add service', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="split-grid">
      <section>
        <h2 className="card-title">Service categories {data && <small className="mu">{data.length} active</small>}</h2>
        {error ? (
          <EmptyState icon="alert" title="Could not load services" message={error.message} action={<Button onClick={() => reload()} icon={<Icon name="refresh" size={16} />} style={{ marginTop: 16 }}>Try again</Button>} />
        ) : (
          <div className="svc-list">
            {loading
              ? Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="card svc-item" style={{ alignItems: 'center' }}>
                  <div style={thumbBox}><Skeleton h={112} r={0} /></div>
                  <div style={{ flex: 1, display: 'grid', gap: 12 }}><Skeleton h={22} w="50%" /><Skeleton h={14} /><Skeleton h={12} w="30%" /></div>
                </div>
              ))
              : data.map((s, i) => (
                <Reveal key={s._id} delay={i * 50} className="card svc-item" style={{ alignItems: 'center' }}>
                  <div style={thumbBox}>
                    <LazyImage src={serviceImage(s.name)} alt={`${s.name} service`} ratio="4 / 3" eager />
                  </div>
                  <div>
                    <h3>{s.name}</h3>
                    <p className="mu">{s.description}</p>
                    <small className="mu"><Icon name="clock" size={14} /> About {s.duration || '1 hour'}</small>
                  </div>
                </Reveal>
              ))}
          </div>
        )}
      </section>
      <form className="card add-form sticky-card" onSubmit={submit} noValidate>
        <h2 className="card-title">Add a service</h2>
        <Input label="Service name" value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} />
        <Textarea label="Description" value={form.description} onChange={(e) => set('description', e.target.value)} error={errors.description} />
        <Select label="Typical duration" value={form.duration} onChange={(e) => set('duration', e.target.value)}>
          {DURATIONS.map((d) => <option key={d}>{d}</option>)}
        </Select>
        <Button type="submit" loading={saving} className="block" icon={<Icon name="plus" size={18} />}>Add service</Button>
      </form>
    </div>
  );
}