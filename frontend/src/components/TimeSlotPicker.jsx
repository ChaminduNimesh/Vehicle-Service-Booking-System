import { useEffect, useState } from 'react';
import { bookingsApi } from '../api/index.js';
import { CLOSED_WEEKDAYS, TIME_SLOTS } from '../utils/constants.js';
import { formatTime12, todayISO, weekdayOf } from '../utils/format.js';
import { Skeleton } from './Skeleton.jsx';

/** Shows the day's time slots. Taken slots (from the API) and past times today are disabled. */
export default function TimeSlotPicker({ date, value, onChange, error }) {
  const [state, setState] = useState({ loading: false, booked: [] });
  const closed = !!date && CLOSED_WEEKDAYS.includes(weekdayOf(date));

  useEffect(() => {
    if (!date || closed) { setState({ loading: false, booked: [] }); return undefined; }
    let alive = true;
    setState({ loading: true, booked: [] });
    bookingsApi.availability(date)
      .then((r) => alive && setState({ loading: false, booked: r?.booked || [] }))
      .catch(() => alive && setState({ loading: false, booked: [] }));
    return () => { alive = false; };
  }, [date, closed]);

  useEffect(() => { if (value && (state.booked.includes(value) || closed)) onChange(''); }, [state.booked, closed]); // eslint-disable-line

  const now = new Date();
  const nowHM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const past = (t) => date === todayISO() && t <= nowHM;

  if (!date) return <p className="mu">Choose a date to see the available times.</p>;
  if (closed) return <p className="slot-note">We’re closed on that day. Please choose another date.</p>;
  if (state.loading) return <div className="slots" aria-busy="true">{TIME_SLOTS.map((t) => <Skeleton key={t} h={58} r={14} />)}</div>;

  return (
    <div>
      <div className="slots" role="radiogroup" aria-label="Available times">
        {TIME_SLOTS.map((t) => {
          const taken = state.booked.includes(t) || past(t);
          return (
            <button key={t} type="button" role="radio" aria-checked={value === t} disabled={taken}
              className={`slot ${value === t ? 'sel' : ''}`} onClick={() => onChange(t)}>
              {formatTime12(t)}<small>{taken ? 'Unavailable' : 'Available'}</small>
            </button>
          );
        })}
      </div>
      {error && <span className="field-err" role="alert">{error}</span>}
    </div>
  );
}
