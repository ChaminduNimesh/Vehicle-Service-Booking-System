import { STATUS_HELP } from '../utils/constants.js';
import { formatDateTime } from '../utils/format.js';
import useInView from '../hooks/useInView.js';

/** Vertical status timeline (Submitted -> Pending -> Approved -> Completed) that draws itself when scrolled into view. */
export default function BookingTimeline({ booking }) {
  const [ref, inView] = useInView({ threshold: 0.2 });
  const rejected = booking.status === 'Rejected';
  const steps = [
    { t: 'Request Submitted', d: formatDateTime(booking.createdAt) },
    ...(rejected
      ? [{ t: 'Request Declined', d: STATUS_HELP.Rejected }]
      : [
        { t: 'Pending Approval', d: 'Our team is reviewing your slot' },
        { t: 'Approved', d: 'You’ll see an update here' },
        { t: 'Service Completed', d: 'Vehicle ready for pickup' },
      ]),
  ];
  const done = rejected ? 1 : { Pending: 1, Approved: 3, Completed: 4 }[booking.status] ?? 1;
  return (
    <ol ref={ref} className={`timeline ${inView ? 'in' : ''}`} aria-label="Booking status">
      {steps.map((s, i) => (
        <li key={s.t} style={{ '--i': i }} className={rejected && i === 1 ? 'bad' : i < done ? 'done' : i === done ? 'cur' : ''}>
          <strong>{s.t}</strong><span>{s.d}</span>
        </li>
      ))}
    </ol>
  );
}
