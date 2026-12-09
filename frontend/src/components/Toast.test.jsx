import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test/utils.jsx';
import { useToast } from '../context/ToastContext.jsx';

function Trigger({ onUndo }) {
  const toast = useToast();
  return <button onClick={() => toast.success('Saved', 'All good', { action: { label: 'Undo', onClick: onUndo } })}>fire</button>;
}

describe('toast notifications', () => {
  it('shows a toast with title, message and a working action button', async () => {
    const onUndo = vi.fn();
    renderWithProviders(<Trigger onUndo={onUndo} />);
    await userEvent.click(screen.getByText('fire'));
    expect(screen.getByText('Saved')).toBeInTheDocument();
    expect(screen.getByText('All good')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalled();
  });

  it('can be dismissed', async () => {
    renderWithProviders(<Trigger onUndo={() => {}} />);
    await userEvent.click(screen.getByText('fire'));
    await userEvent.click(screen.getByLabelText('Dismiss notification'));
    await act(async () => { await new Promise((r) => setTimeout(r, 320)); });
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
  });
});
