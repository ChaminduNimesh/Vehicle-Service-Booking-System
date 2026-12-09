import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api/index.js';
import useAsync from '../hooks/useAsync.js';
import usePolling from '../hooks/usePolling.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, formatTime12, shortRef } from '../utils/format.js';
import { STATUS_HELP } from '../utils/constants.js';
import { downloadICS } from '../utils/calendar.js';
import BookingTimeline from './BookingTimeline.jsx';
import StatusBadge from './StatusBadge.jsx';
import Tooltip from './Tooltip.jsx';
import Button from './Button.jsx';
import Icon from './Icon.jsx';
import Confetti from './Confetti.jsx';
import EmptyState from './EmptyState.jsx';
import { BookingSkeleton } from './Skeleton.jsx';

export function BookingView({ booking, created = false }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const ref = shortRef(booking._id);
  const bad = booking.status === 'Rejected';

  const copy = async () => {
    try { await navigator.clipboard.writeText(ref); } catch { /* clipboard may be blocked */ }
    setCopied(true);
    toast.success('Reference copied', ref);
    setTimeout(() => setCopied(false), 1800);
  };

  const rows = [
    ['Customer', booking.customerName], ['Phone', booking.phone], ['Vehicle', booking.vehicleNumber], ['Service', booking.serviceType],
    ['Date & time', `${formatDate(booking.date)} · ${formatTime12(booking.time)}`], ...(booking.notes ? [['Notes', booking.notes]] : []),
  ];

  return (
    <div className="booking-grid">
      <section className="card booking-main">
        {created && <Confetti />}
        <div className="success-head">
          <span className={`success-badge ${bad ? 'bad' : ''}`}>
            {bad ? <Icon name="x" size={34} strokeWidth={3} /> : (
              <svg viewBox="0 0 52 52" width="44" height="44" aria-hidden="true"><path className="draw" d="M14 27l8 8 16-17" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
          </span>
          <div>
            <h1>{bad ? 'Booking declined' : created ? 'Booking confirmed' : 'Booking details'}</h1>
            <p className="mu">{created ? 'We’ve received your service request.' : STATUS_HELP[booking.status]}</p>
          </div>
        </div>

        <div className="ticket">
          <small>Booking reference</small>
          <strong>{ref}</strong>
          <Tooltip content={copied ? 'Copied!' : 'Copy reference'} placement="left">
            <button className={`copy-btn ${copied ? 'ok' : ''}`} onClick={copy} aria-label="Copy booking reference"><Icon name={copied ? 'check' : 'copy'} size={18} /></button>
          </Tooltip>
        </div>

        <dl className="kv-list">
          {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          <div><dt>Status</dt><dd><StatusBadge status={booking.status} /></dd></div>
        </dl>

        <div className="row noprint" style={{ marginTop: 26 }}>
          <Button icon={<Icon name="print" size={18} />} onClick={() => window.print()}>Download / Print</Button>
          {!bad && <Button variant="ghost" icon={<Icon name="calendar" size={18} />} onClick={() => downloadICS(booking)}>Add to calendar</Button>}
          <Button as={Link} to="/book" variant="ghost">New booking</Button>
        </div>
      </section>

      <section className="card booking-side">
        <h2>Booking progress</h2>
        <BookingTimeline booking={booking} />
        <div className="tip-box"><Icon name="pin" size={18} /> Please arrive 10 minutes early and bring your vehicle registration documents.</div>
      </section>
    </div>
  );
}

/** Loads a booking by id, refreshes it every 15 s while it is still open, and toasts when the status changes. */
export default function LiveBooking({ id, created = false }) {
  const toast = useToast();
  const { data, loading, error } = useAsync(() => bookingsApi.get(id), [id]);
  const [live, setLive] = useState(null);
  const last = useRef(null);

  useEffect(() => { last.current = null; setLive(null); }, [id]);
  useEffect(() => { if (data) { setLive(data); if (!last.current) last.current = data.status; } }, [data]);

  usePolling(async () => {
    try {
      const fresh = await bookingsApi.get(id);
      if (last.current && fresh.status !== last.current) toast.info('Status updated', `${shortRef(fresh._id)} is now ${fresh.status.toLowerCase()}.`);
      last.current = fresh.status;
      setLive(fresh);
    } catch { /* keep showing the last known state */ }
  }, 15000, !!live && live.status !== 'Completed' && live.status !== 'Rejected');

  if (loading && !live) return <BookingSkeleton />;
  if (error || !live) {
    return (
      <EmptyState icon="search" title="We couldn’t find that booking" message={error?.message || 'Check the reference and try again.'}
        action={<Button as={Link} to="/track" variant="ghost" style={{ marginTop: 16 }}>Try another reference</Button>} />
    );
  }
  return <BookingView booking={live} created={created} />;
}
