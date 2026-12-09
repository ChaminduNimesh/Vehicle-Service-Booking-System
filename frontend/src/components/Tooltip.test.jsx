import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '@testing-library/react';
import Tooltip from './Tooltip.jsx';

describe('tooltip', () => {
  it('appears on hover and on keyboard focus, and is linked with aria-describedby', async () => {
    render(<Tooltip content="Approve booking" delay={0}><button>Go</button></Tooltip>);
    await userEvent.hover(screen.getByText('Go'));
    const tip = await screen.findByRole('tooltip');
    expect(tip).toHaveTextContent('Approve booking');
    expect(screen.getByText('Go')).toHaveAttribute('aria-describedby', tip.id);
    await userEvent.unhover(screen.getByText('Go'));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    await userEvent.tab();
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
  });
});
