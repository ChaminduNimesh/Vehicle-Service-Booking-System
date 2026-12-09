import { useEffect, useMemo, useRef, useState } from 'react';
import { bookingsApi } from '../api/index.js';
import useAsync from '../hooks/useAsync.js';
import useBookingActions from '../hooks/useBookingActions.js';
import useDebounce from '../hooks/useDebounce.js';
import useKeyPress from '../hooks/useKeyPress.js';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import Tooltip from '../components/Tooltip.jsx';
import Modal, { ConfirmDialog } from '../components/Modal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import BookingTimeline from '../components/BookingTimeline.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { Input, Select } from '../components/Field.jsx';
import { SkeletonRows } from '../components/Skeleton.jsx';
import { STATUSES } from '../utils/constants.js';
import { formatDate, formatTime12, shortRef } from '../utils/format.js';
import { downloadBookingsCSV } from '../utils/csv.js';

const PER_PAGE = 8;

export default function AdminBookings() {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => bookingsApi.list(), []);
  const { changeStatus, remove, busyId } = useBookingActions(setData);
  const [filters, setFilters] = useState({ q: '', status: '', date: '' });
  const [page, setPage] = useState(1);
  const [viewId, setViewId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const searchRef = useRef(null);
  const dq = useDebounce(filters.q, 200);

  useKeyPress('k', (e) => { e.preventDefault(); searchRef.current?.focus(); }, { ctrl: true });

  const filtered = useMemo(() => (data || []).filter((b) => {
    const hay = `${b.customerName} ${b._id} ${b.vehicleNumber} ${b.phone}`.toLowerCase();
    return (!dq || hay.includes(dq.toLowerCase())) && (!filters.status || b.status === filters.status) && (!filters.date || b.date === filters.date);
  }), [data, dq, filters.status, filters.date]);

  useEffect(() => setPage(1), [dq, filters.status, filters.date]);
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const rows = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const viewing = (data || []).find((b) => b._id === viewId);
  const set = (k, v) => setFilters((f) => ({ ...f, [k]: v }));
  const hasFilters = filters.q || filters.status || filters.date;

  const confirmDelete = async () => { if (await remove(toDelete)) { setToDelete(null); if (viewId === toDelete._id) setViewId(null); } };
  const actionsFor = (b) => (
    <>
      {b.status === 'Pending' && (
        <>
          <Tooltip content="Approve"><button className="icon-btn ok" aria-label={`Approve ${shortRef(b._id)}`} disabled={busyId === b._id} onClick={() => changeStatus(b, 'Approved')}><Icon name="check" size={17} /></button></Tooltip>
          <Tooltip content="Reject"><button className="icon-btn bad" aria-label={`Reject ${shortRef(b._id)}`} disabled={busyId === b._id} onClick={() => changeStatus(b, 'Rejected')}><Icon name="x" size={17} /></button></Tooltip>
        </>
      )}
      {b.status === 'Approved' && (
        <Tooltip content="Mark as completed"><button className="icon-btn ok" aria-label={`Complete ${shortRef(b._id)}`} disabled={busyId === b._id} onClick={() => changeStatus(b, 'Completed')}><Icon name="check" size={17} /></button></Tooltip>
      )}
    </>
  );

  return (
    <>
      <div className="toolbar">
        <Input ref={searchRef} label="Search name, reference or vehicle (Ctrl K)" value={filters.q} onChange={(e) => set('q', e.target.value)} className="grow" />
        <Select label="Status" value={filters.status} onChange={(e) => set('status', e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </Select>
        <Input label="Date" type="date" value={filters.date} onChange={(e) => set('date', e.target.value)} />
        {hasFilters && <Button variant="ghost" onClick={() => setFilters({ q: '', status: '', date: '' })}>Clear</Button>}
        <Tooltip content="Download the filtered bookings as CSV">
          <Button variant="ghost" icon={<Icon name="download" size={17} />} disabled={!filtered.length} onClick={() => { downloadBookingsCSV(filtered); toast.success('Export ready', `${filtered.length} bookings exported.`); }}>Export</Button>
        </Tooltip>
      </div>

      {error ? (
        <EmptyState icon="alert" title="Could not load bookings" message={error.message} action={<Button onClick={() => reload()} icon={<Icon name="refresh" size={16} />} style={{ marginTop: 16 }}>Try again</Button>} />
      ) : (
        <div className="card table-card">
          <div className="table-scroll">
            <table className="table">
              <thead><tr><th>Ref</th><th>Customer</th><th>Vehicle</th><th>Service</th><th>Date &amp; time</th><th>Status</th><th className="right">Actions</th></tr></thead>
              <tbody>
                {loading ? <SkeletonRows rows={7} cols={7} /> : rows.map((b) => (
                  <tr key={b._id}>
                    <td><b>{shortRef(b._id)}</b></td>
                    <td><b>{b.customerName}</b><small className="mu block">{b.phone}</small></td>
                    <td>{b.vehicleNumber}</td>
                    <td>{b.serviceType}</td>
                    <td>{formatDate(b.date)}<small className="mu block">{formatTime12(b.time)}</small></td>
                    <td><StatusBadge status={b.status} /></td>
                    <td className="right"><div className="row-actions">
                      {actionsFor(b)}
                      <Tooltip content="View details"><button className="icon-btn" aria-label={`View ${shortRef(b._id)}`} onClick={() => setViewId(b._id)}><Icon name="eye" size={17} /></button></Tooltip>
                      <Tooltip content="Delete booking"><button className="icon-btn bad" aria-label={`Delete ${shortRef(b._id)}`} onClick={() => setToDelete(b)}><Icon name="trash" size={17} /></button></Tooltip>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && filtered.length === 0 && (
              <EmptyState title="No bookings match these filters" message="Try a different search or clear the filters." action={hasFilters ? <Button variant="ghost" onClick={() => setFilters({ q: '', status: '', date: '' })} style={{ marginTop: 14 }}>Clear filters</Button> : null} />
            )}
          </div>
          {!loading && filtered.length > 0 && (
            <div className="pager">
              <span className="mu">Showing {(page - 1) * PER_PAGE + 1}-{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}</span>
              <div className="row">
                <Button size="sm" variant="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
                <span className="mu">Page {page} of {pages}</span>
                <Button size="sm" variant="ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal drawer open={!!viewing} onClose={() => setViewId(null)} title={viewing ? shortRef(viewing._id) : ''}>
        {viewing && (
          <>
            <StatusBadge status={viewing.status} />
            <BookingTimeline booking={viewing} />
            <dl className="kv-list">
              {[['Customer', viewing.customerName], ['Phone', viewing.phone], ['Vehicle', viewing.vehicleNumber], ['Service', viewing.serviceType],
                ['Date & time', `${formatDate(viewing.date)} · ${formatTime12(viewing.time)}`], ...(viewing.notes ? [['Problem', viewing.notes]] : [])].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <div className="row" style={{ marginTop: 24 }}>
              {viewing.status === 'Pending' && <><Button loading={busyId === viewing._id} onClick={() => changeStatus(viewing, 'Approved')}>Approve</Button><Button variant="danger-ghost" onClick={() => changeStatus(viewing, 'Rejected')}>Reject</Button></>}
              {viewing.status === 'Approved' && <Button loading={busyId === viewing._id} onClick={() => changeStatus(viewing, 'Completed')}>Mark completed</Button>}
              <Button variant="danger-ghost" icon={<Icon name="trash" size={16} />} onClick={() => setToDelete(viewing)}>Delete</Button>
            </div>
          </>
        )}
      </Modal>

      <ConfirmDialog open={!!toDelete} title="Delete this booking?" confirmLabel="Delete booking" loading={toDelete ? busyId === toDelete._id : false}
        message={toDelete ? `${shortRef(toDelete._id)} for ${toDelete.customerName} will be removed permanently. This cannot be undone.` : ''}
        onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
    </>
  );
}
