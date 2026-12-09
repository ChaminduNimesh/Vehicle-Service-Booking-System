import { useCallback, useState } from 'react';
import { bookingsApi } from '../api/index.js';
import { useToast } from '../context/ToastContext.jsx';
import { shortRef } from '../utils/format.js';

/**
 * Shared admin actions (approve / reject / complete / delete) with optimistic updates,
 * rollback on failure, and an "Undo" button in the success toast.
 */
export default function useBookingActions(setData) {
  const toast = useToast();
  const [busyId, setBusyId] = useState(null);

  const patch = useCallback((id, status) => {
    setData((list) => (list || []).map((x) => (x._id === id ? { ...x, status } : x)));
  }, [setData]);

  const changeStatus = useCallback(async (booking, status, { undo = true } = {}) => {
    const prev = booking.status;
    setBusyId(booking._id);
    patch(booking._id, status);
    try {
      await bookingsApi.updateStatus(booking._id, status);
      toast.success(`Booking ${status.toLowerCase()}`, `${shortRef(booking._id)} · ${booking.customerName}`, undo ? {
        action: {
          label: 'Undo',
          onClick: async () => {
            patch(booking._id, prev);
            try { await bookingsApi.updateStatus(booking._id, prev); toast.info('Change undone', `${shortRef(booking._id)} is ${prev.toLowerCase()} again.`); }
            catch (e) { patch(booking._id, status); toast.error('Could not undo', e.message); }
          },
        },
      } : undefined);
    } catch (e) {
      patch(booking._id, prev);
      toast.error('Could not update booking', e.message);
    } finally {
      setBusyId(null);
    }
  }, [patch, toast]);

  const remove = useCallback(async (booking) => {
    setBusyId(booking._id);
    try {
      await bookingsApi.remove(booking._id);
      setData((list) => (list || []).filter((x) => x._id !== booking._id));
      toast.warn('Booking deleted', `${shortRef(booking._id)} was removed.`);
      return true;
    } catch (e) {
      toast.error('Could not delete booking', e.message);
      return false;
    } finally {
      setBusyId(null);
    }
  }, [setData, toast]);

  return { changeStatus, remove, busyId };
}
