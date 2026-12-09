import { Link, useLocation, useParams } from 'react-router-dom';
import LiveBooking from '../components/BookingView.jsx';
import Icon from '../components/Icon.jsx';

export default function BookingConfirmation() {
  const { id } = useParams();
  const { state } = useLocation();
  return (
    <div className="container page-pad">
      <Link to="/track" className="back-link noprint"><Icon name="arrow" size={16} className="flip" /> Track another booking</Link>
      <LiveBooking id={decodeURIComponent(id)} created={!!state?.created} />
    </div>
  );
}
