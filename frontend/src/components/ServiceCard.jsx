import { Link } from 'react-router-dom';
import TiltCard from './TiltCard.jsx';
import LazyImage from './LazyImage.jsx';
import Tooltip from './Tooltip.jsx';
import Icon from './Icon.jsx';
import { serviceImage } from '../utils/constants.js';

export default function ServiceCard({ service }) {
  return (
    <TiltCard className="service-card">
      <Link to={`/book?service=${encodeURIComponent(service.name)}`} aria-label={`Book ${service.name}`}>
        <LazyImage src={serviceImage(service.name)} alt="" className="service-img" />
        <div className="service-body">
          <h3>{service.name}</h3>
          <p className="mu">{service.description}</p>
          <div className="service-meta">
            <Tooltip content="Typical time in the workshop"><span><Icon name="clock" size={15} /> About {service.duration || '1 hour'}</span></Tooltip>
            <span className="go">Book now <Icon name="arrow" size={15} /></span>
          </div>
        </div>
      </Link>
    </TiltCard>
  );
}
