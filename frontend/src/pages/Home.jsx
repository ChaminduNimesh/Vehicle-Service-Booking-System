import { Link } from 'react-router-dom';
import { servicesApi } from '../api/index.js';
import useAsync from '../hooks/useAsync.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import Reveal from '../components/Reveal.jsx';
import CountUp from '../components/CountUp.jsx';
import Parallax from '../components/Parallax.jsx';
import Marquee from '../components/Marquee.jsx';
import FAQ from '../components/FAQ.jsx';
import LazyImage from '../components/LazyImage.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import { SkeletonServiceCard } from '../components/Skeleton.jsx';

const HEADLINE = 'Book your vehicle service in under a minute';

const STEPS = [
  ['Choose a service', 'Pick what your vehicle needs from the service list.', 'list'],
  ['Pick a free slot', 'Only available times are shown, so bookings never clash.', 'calendar'],
  ['Get approved', 'The workshop reviews and approves your request.', 'shield'],
  ['Track and collect', 'Follow your booking until the service is completed.', 'car'],
];

const TRUST = ['Live slot availability', 'Real-time status tracking', 'No account needed', 'Fast approvals', 'Works on every device'];

const SHOWCASE = [
  { img: '/images/workshop.jpg', title: 'Drop-off', text: 'Your car arrives and is checked in.' },
  { img: '/images/tyre-rotation.jpg', title: 'Repair', text: 'Our mechanics get to work while you track progress.' },
  { img: '/images/brake-inspection.jpg', title: 'Ready', text: 'Approved, completed and ready to collect.' },
];

const FAQS = [
  { q: 'How do I know my booking is approved?', a: 'Use your reference on the tracking page. The status changes from Pending to Approved once the workshop confirms, and the page refreshes by itself.' },
  { q: 'Can I book a slot that is already taken?', a: 'No. Taken times are shown as unavailable, so two customers never get the same slot.' },
  { q: 'What if my booking is rejected?', a: 'The tracking page shows the update and you can book a different time.' },
  { q: 'Do I need an account?', a: 'No. Booking and tracking only need your name, phone number and vehicle number.' },
];

export default function Home() {
  const { data: services, loading } = useAsync(() => servicesApi.list(), []);

  return (
    <>
      <section className="hero">
        <Parallax speed={0.25} className="hero-bg"><img src="/images/hero.jpg" alt="" /></Parallax>
        <div className="hero-shade" />
        <Parallax speed={-0.14} className="blob blob-a" />
        <Parallax speed={0.38} className="blob blob-b" />
        <div className="container hero-in">
          <div className="hero-copy">
            <span className="eyebrow rise"><Icon name="bolt" size={15} /> Online service booking</span>
            <h1 aria-label={HEADLINE}>
              {HEADLINE.split(' ').map((w, i) => <span key={i} className="word" aria-hidden="true" style={{ '--i': i }}>{w}</span>)}
            </h1>
            <p className="lead rise" style={{ '--d': '500ms' }}>Pick a service, choose a free time slot and follow your booking from request to completion.</p>
            <div className="row rise" style={{ '--d': '650ms' }}>
              <Button as={Link} to="/book" size="lg" iconRight={<Icon name="arrow" size={18} />}>Book a service</Button>
              <Button as={Link} to="/track" size="lg" variant="glass">Track booking</Button>
            </div>
            <div className="hero-stats rise" style={{ '--d': '800ms' }}>
              <div><strong><CountUp value={services?.length || 5} /></strong><span>Service types</span></div>
              <div><strong>24/7</strong><span>Online booking</span></div>
              <div><strong>Live</strong><span>Status tracking</span></div>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <Parallax speed={-0.1} className="glass glass-a">
              <span className="glass-ico ok"><Icon name="check" size={18} strokeWidth={3} /></span>
              <div><b>Booking confirmed</b><small>BK-4821 · Full Service</small></div>
            </Parallax>
            <Parallax speed={0.2} className="glass glass-b">
              <div><b>Status</b><small>Approved</small></div>
              <span className="glass-pill">Live</span>
            </Parallax>
          </div>
        </div>
        <a href="#services" className="scroll-cue" aria-label="Scroll to services"><Icon name="chevron" size={22} /></a>
      </section>

      <section className="strip" aria-label="Highlights">
        <Marquee speed={30}>
          {TRUST.map((t) => <span key={t} className="strip-item"><Icon name="check" size={16} strokeWidth={3} />{t}</span>)}
        </Marquee>
      </section>

      <section id="services" className="section container">
        <Reveal><h2 className="section-title">Services for every vehicle</h2></Reveal>
        <Reveal delay={80}><p className="mu section-sub">Tap a service to start your booking with it selected.</p></Reveal>
        <div className="grid grid-services">
          {loading
            ? Array.from({ length: 5 }, (_, i) => <SkeletonServiceCard key={i} />)
            : (services || []).map((s, i) => <Reveal key={s._id} delay={i * 80}><ServiceCard service={s} /></Reveal>)}
        </div>
      </section>

      <section className="section container showcase">
        <div className="showcase-sticky">
          <Reveal variant="left"><span className="eyebrow dark">Your car in expert hands</span></Reveal>
          <Reveal variant="left" delay={80}><h2 className="section-title">From drop-off to a finished service</h2></Reveal>
          <Reveal variant="left" delay={160}><p className="mu">You stay informed at every step. Your booking moves from Pending to Approved to Completed and the tracking page updates automatically.</p></Reveal>
          <Reveal variant="left" delay={240}><Button as={Link} to="/book" iconRight={<Icon name="arrow" size={18} />}>Book your slot</Button></Reveal>
        </div>
        <div className="showcase-imgs">
          {SHOWCASE.map((s, i) => (
            <Reveal key={s.title} variant="right" delay={i * 60}>
              <figure className="showcase-fig">
                <LazyImage src={s.img} alt={s.title} />
                <figcaption><strong>{i + 1}. {s.title}</strong><span>{s.text}</span></figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="how" className="section container">
        <Reveal><h2 className="section-title">How booking works</h2></Reveal>
        <div className="steps">
          <Reveal as="span" variant="fade" className="steps-line" aria-hidden="true" />
          {STEPS.map(([t, d, icon], i) => (
            <Reveal key={t} delay={i * 110} className="step-card">
              <span className="step-no"><Icon name={icon} size={22} /></span>
              <h3>{i + 1}. {t}</h3>
              <p className="mu">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section container narrow">
        <Reveal><h2 className="section-title">Questions, answered</h2></Reveal>
        <Reveal delay={100}><FAQ items={FAQS} /></Reveal>
      </section>

      <section className="container">
        <Reveal variant="zoom" className="cta-band">
          <h2>Ready to book your service?</h2>
          <p>It takes about a minute and no account is needed.</p>
          <Button as={Link} to="/book" size="lg" variant="white">Book now</Button>
        </Reveal>
      </section>
    </>
  );
}
