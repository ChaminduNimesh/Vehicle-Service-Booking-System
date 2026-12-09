import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api/index.js';
import useAsync from '../hooks/useAsync.js';
import useBookingActions from '../hooks/useBookingActions.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import Tooltip from '../components/Tooltip.jsx';
import StatCard from '../components/StatCard.jsx';
import BarChart from '../components/BarChart.jsx';
import Donut from '../components/Donut.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { addDaysISO, formatDate, formatTime12, formatWeekday, shortRef, todayISO } from '../utils/format.js';

const COLORS = { Pending: '#fbbf24', Approved: '#22d3ee', Completed: '#22c58b', Rejected: '#f87171' };

export default function AdminDashboard() {
  const { data, loading, error, reload, setData } = useAsync(() => bookingsApi.list(), []);
  const { changeStatus, busyId } = useBookingActions(setData);

  const m = useMemo(() => {
    const list = data || [];
    const count = (s) => list.filter((b) => b.status === s).length;
    const today = todayISO();
    return {
      total: list.length, pending: count('Pending'), approved: count('Approved'), completed: count('Completed'), rejected: count('Rejected'),
      today: list.filter((b) => b.date === today).sort((a, b) => a.time.localeCompare(b.time)),
      pendingList: list.filter((b) => b.status === 'Pending').slice(0, 5),
      days: [-6, -5, -4, -3, -2, -1, 0].map((o) => { const d = addDaysISO(o); return { label: formatWeekday(d), value: list.filter((b) => b.date === d).length }; }),
    };
  }, [data]);

  if (error) {
    return <EmptyState icon="alert" title="Could not load the dashboard" message={error.message} action={<Button onClick={() => reload()} icon={<Icon name="refresh" size={16} />} style={{ marginTop: 16 }}>Try again</Button>} />;
  }

  return (
    <>
      <section className="stat-grid" aria-label="Summary">
        <StatCard loading={loading} icon="list" label="Total bookings" value={m.total} delay={0} hint="Every booking ever submitted" />
        <StatCard loading={loading} icon="clock" label="Pending approvals" value={m.pending} tone="warn" delay={70} hint="Waiting for you to approve or reject" />
        <StatCard loading={loading} icon="shield" label="Approved" value={m.approved} tone="info" delay={140} />
        <StatCard loading={loading} icon="check" label="Completed services" value={m.completed} tone="ok" delay={210} />
        <StatCard loading={loading} icon="calendar" label="Today’s bookings" value={m.today.length} tone="brand" delay={280} hint="Bookings scheduled for today" />
      </section>

      <div className="dash-grid">
        <section className="card">
          <h2 className="card-title">Daily bookings <small className="mu">last 7 days</small></h2>
          {loading ? <Skeleton h={200} r={16} /> : <BarChart data={m.days} />}
        </section>
        <section className="card">
          <h2 className="card-title">Status split</h2>
          {loading ? <Skeleton h={200} r={100} w={200} style={{ margin: '0 auto' }} /> : (
            <Donut total={m.total} segments={Object.keys(COLORS).map((s) => ({ label: s, value: (data || []).filter((b) => b.status === s).length, color: COLORS[s] }))} />
          )}
        </section>
      </div>

      <div className="dash-grid even">
        <section className="card">
          <h2 className="card-title">Pending approvals <Link to="/admin/bookings" className="link-sm">View all</Link></h2>
          {loading ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} h={48} style={{ marginBottom: 12 }} />)
            : m.pendingList.length === 0 ? <p className="mu pad-sm">No pending approvals. You’re all caught up.</p>
              : m.pendingList.map((b) => (
                <div key={b._id} className="list-row">
                  <div><b>{b.customerName}</b><small className="mu">{b.serviceType} · {formatDate(b.date)}, {formatTime12(b.time)}</small></div>
                  <div className="row-actions">
                    <Tooltip content="Approve booking"><Button size="sm" loading={busyId === b._id} onClick={() => changeStatus(b, 'Approved')}>Approve</Button></Tooltip>
                    <Tooltip content="Reject booking"><Button size="sm" variant="danger-ghost" disabled={busyId === b._id} onClick={() => changeStatus(b, 'Rejected')}>Reject</Button></Tooltip>
                  </div>
                </div>
              ))}
        </section>
        <section className="card">
          <h2 className="card-title">Today’s schedule</h2>
          {loading ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} h={48} style={{ marginBottom: 12 }} />)
            : m.today.length === 0 ? <p className="mu pad-sm">Nothing scheduled today.</p>
              : m.today.map((b) => (
                <div key={b._id} className="list-row">
                  <div><b>{formatTime12(b.time)}</b><small className="mu">{b.customerName} · {b.serviceType} · {b.vehicleNumber}</small></div>
                  <Tooltip content={shortRef(b._id)}><span><StatusBadge status={b.status} /></span></Tooltip>
                </div>
              ))}
        </section>
      </div>
    </>
  );
}
