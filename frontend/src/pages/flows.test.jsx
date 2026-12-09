import { screen, waitFor, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App.jsx';
import { renderWithProviders, loginAsAdmin } from '../test/utils.jsx';
import { addDaysISO, weekdayOf } from '../utils/format.js';

const openDay = () => { for (let i = 3; i < 12; i += 1) { const d = addDaysISO(i); if (weekdayOf(d) !== 0) return d; } return addDaysISO(3); };

describe('admin login', () => {
  it('shows an error for wrong credentials and signs in with the demo account', async () => {
    renderWithProviders(<App />, { route: '/admin/login' });
    await userEvent.type(await screen.findByLabelText('Username'), 'admin');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findAllByText('Invalid username or password')).not.toHaveLength(0);

    await userEvent.clear(screen.getByLabelText('Password'));
    await userEvent.type(screen.getByLabelText('Password'), 'admin123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Today’s schedule')).toBeInTheDocument();
  });

  it('toggles password visibility', async () => {
    renderWithProviders(<App />, { route: '/admin/login' });
    const pw = await screen.findByLabelText('Password');
    expect(pw).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(pw).toHaveAttribute('type', 'text');
  });

  it('redirects visitors away from admin pages', async () => {
    renderWithProviders(<App />, { route: '/admin/bookings' });
    expect(await screen.findByRole('heading', { name: 'Admin sign in' })).toBeInTheDocument();
  });
});

describe('customer booking flow', () => {
  it('walks through the wizard, creates a booking and shows the confirmation', async () => {
    renderWithProviders(<App />, { route: '/book?service=Oil%20Change' });
    await userEvent.type(await screen.findByLabelText('Full name'), 'Flow Tester');
    await userEvent.type(screen.getByLabelText('Phone number'), '077 123 9999');
    await userEvent.click(screen.getByRole('button', { name: /continue/i }));

    await userEvent.type(await screen.findByLabelText('Vehicle number'), 'flw-1234');
    await waitFor(() => expect(screen.getByRole('radio', { name: /Oil Change/ })).toHaveAttribute('aria-checked', 'true'));
    await userEvent.click(screen.getByRole('button', { name: /continue/i }));

    fireEvent.change(await screen.findByLabelText('Preferred date'), { target: { value: openDay() } });
    await userEvent.click(await screen.findByRole('radio', { name: /8:30 AM/ }));
    await userEvent.click(screen.getByRole('button', { name: /continue/i }));

    expect(await screen.findByText('Review your booking')).toBeInTheDocument();
    expect(screen.getAllByText('FLW-1234').length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByRole('heading', { name: 'Booking confirmed' })).toBeInTheDocument();
    expect(screen.getByText('Flow Tester')).toBeInTheDocument();
    expect(screen.getByText(/^BK-\d{4}$/, { selector: 'strong' })).toBeInTheDocument();
  });

  it('validates the first step before continuing', async () => {
    renderWithProviders(<App />, { route: '/book' });
    await userEvent.click(await screen.findByRole('button', { name: /continue/i }));
    expect((await screen.findAllByText('Enter your name')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Enter a valid phone number').length).toBeGreaterThan(0);
  });

  it('tracks a booking by reference and shows a not-found state', async () => {
    renderWithProviders(<App />, { route: '/track?ref=BK-4821' });
    expect(await screen.findByRole('heading', { name: 'Booking details' })).toBeInTheDocument();
  });

  it('shows an empty state for an unknown reference', async () => {
    renderWithProviders(<App />, { route: '/track?ref=BK-0000' });
    expect(await screen.findByText('We couldn’t find that booking')).toBeInTheDocument();
  });
});

describe('admin bookings', () => {
  it('approves a pending booking and offers an undo in the toast', async () => {
    loginAsAdmin();
    renderWithProviders(<App />, { route: '/admin/bookings' });
    const row = (await screen.findByText('John Perera')).closest('tr');
    expect(within(row).getByText('Pending')).toBeInTheDocument();
    await userEvent.click(within(row).getByRole('button', { name: /Approve BK-4821/ }));
    await waitFor(() => expect(within(row).getByText('Approved')).toBeInTheDocument());
    expect(await screen.findByText('Booking approved')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(within(row).getByText('Pending')).toBeInTheDocument());
  });

  it('filters by status and deletes after confirming', async () => {
    loginAsAdmin();
    renderWithProviders(<App />, { route: '/admin/bookings' });
    await screen.findByText('John Perera');
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'Rejected');
    await waitFor(() => expect(screen.queryByText('John Perera')).not.toBeInTheDocument());
    const row = screen.getByText('Maya Jayasuriya').closest('tr');
    await userEvent.click(within(row).getByRole('button', { name: /Delete/ }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete booking' }));
    await waitFor(() => expect(screen.queryByText('Maya Jayasuriya')).not.toBeInTheDocument());
    expect(await screen.findByText('Booking deleted')).toBeInTheDocument();
  });

  it('adds a service category', async () => {
    loginAsAdmin();
    renderWithProviders(<App />, { route: '/admin/services' });
    await screen.findByText('Oil Change');
    await userEvent.type(screen.getByLabelText('Service name'), 'Wheel Alignment');
    await userEvent.type(screen.getByLabelText('Description'), 'Four-wheel laser alignment');
    await userEvent.click(screen.getByRole('button', { name: /Add service/ }));
    expect(await screen.findByText('Customers can now choose Wheel Alignment when booking.')).toBeInTheDocument();
  });
});
