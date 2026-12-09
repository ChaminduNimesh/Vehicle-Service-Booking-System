import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';

export default function NotFound() {
  return (
    <div className="container page-pad notfound">
      <strong className="big-404">404</strong>
      <h1>We couldn’t find that page</h1>
      <p className="mu">The link may be broken or the page may have moved.</p>
      <Button as={Link} to="/" style={{ marginTop: 20 }}>Back to home</Button>
    </div>
  );
}
