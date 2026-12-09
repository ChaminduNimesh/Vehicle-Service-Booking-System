import { Link } from 'react-router-dom';
import { servicesApi } from '../api/index.js';
import useAsync from '../hooks/useAsync.js';
import Reveal from '../components/Reveal.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import { SkeletonServiceCard } from '../components/Skeleton.jsx';

export default function Services() {
  const { data, loading, error, reload } = useAsync(() => servicesApi.list(), []);
  return (
    <div className="container page-pad">
      <Reveal as="header" className="page-head">
        <span className="eyebrow dark">What we do</span>
        <h1>Our services</h1>
        <p className="lead mu">Clear, simple service options. Choose one and book a free time slot online.</p>
      </Reveal>

      {error ? (
        <EmptyState icon="alert" title="Services could not be loaded" message={error.message} action={<Button onClick={() => reload()} icon={<Icon name="refresh" size={16} />} style={{ marginTop: 16 }}>Try again</Button>} />
      ) : (
        <div className="grid grid-services">
          {loading
            ? Array.from({ length: 5 }, (_, i) => <SkeletonServiceCard key={i} />)
            : data.map((s, i) => <Reveal key={s._id} delay={i * 70}><ServiceCard service={s} /></Reveal>)}
        </div>
      )}

      <Reveal className="tip-box wide"><Icon name="info" size={18} /> Not sure what your vehicle needs? Choose Full Service and our team will inspect everything and tell you what is needed. <Link to="/book">Book now</Link></Reveal>
    </div>
  );
}
