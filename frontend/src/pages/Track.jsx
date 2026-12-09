import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import Reveal from '../components/Reveal.jsx';
import { Input } from '../components/Field.jsx';
import LiveBooking from '../components/BookingView.jsx';
import useLocalStorage from '../hooks/useLocalStorage.js';

export default function Track() {
  const [params, setParams] = useSearchParams();
  const ref = params.get('ref') || '';
  const [input, setInput] = useState(ref);
  const [error, setError] = useState('');
  const [recent, setRecent] = useLocalStorage('vsb_recent', []);

  const search = (value = input) => {
    const v = value.trim();
    if (!v) { setError('Enter your booking reference, for example BK-4821'); return; }
    setError('');
    setInput(v);
    setParams({ ref: v });
    setRecent((r) => [v, ...r.filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 4));
  };

  return (
    <div className="container page-pad">
      <Reveal as="header" className="page-head">
        <h1>Where is my booking?</h1>
        <p className="lead mu">Enter the reference number from your confirmation.</p>
      </Reveal>
      <Reveal delay={100}>
        <form className="card track-form" onSubmit={(e) => { e.preventDefault(); search(); }} noValidate>
          <Input label="Booking reference" value={input} onChange={(e) => { setInput(e.target.value); setError(''); }} error={error} className="grow" />
          <Button type="submit" icon={<Icon name="search" size={18} />}>Find booking</Button>
        </form>
        {recent.length > 0 && (
          <div className="row recent">
            <span className="mu">Recent:</span>
            {recent.map((r) => <button key={r} className="chip-btn" onClick={() => search(r)}>{r}</button>)}
            <button className="chip-btn ghost" onClick={() => setRecent([])}>Clear</button>
          </div>
        )}
      </Reveal>
      <div className="track-result">{ref && <LiveBooking key={ref} id={ref} />}</div>
    </div>
  );
}
