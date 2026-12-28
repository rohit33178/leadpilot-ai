import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { ActivityChart, Funnel, MetricCards, RecentLeads } from './DashboardPanels';

it('changes chart ranges and exposes sample points to keyboard users', async () => {
  const user = userEvent.setup();
  render(<ActivityChart preview />);
  await user.selectOptions(screen.getByLabelText('Chart time range'), '7');
  const monday = screen.getByRole('button', { name: 'Mon: 15 enquiries' });
  act(() => monday.focus());
  expect(screen.getByText('Mon · 15 enquiries')).toBeInTheDocument();
});

it('filters the sample lead table by status', async () => {
  const user = userEvent.setup();
  render(<RecentLeads preview />);
  await user.selectOptions(screen.getByLabelText('Filter lead status'), 'New');
  expect(screen.getByText('Amelia Chen')).toBeInTheDocument();
  expect(screen.queryByText('Olivia Bennett')).not.toBeInTheDocument();
});

it('shows no sample metrics or funnel values in foundation mode', () => {
  render(
    <>
      <MetricCards preview={false} />
      <Funnel preview={false} />
    </>,
  );
  expect(screen.queryByText('128')).not.toBeInTheDocument();
  expect(screen.getByText('Lead stages are planned for a future phase.')).toBeInTheDocument();
});

