import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { AgencyDialog } from './AgencyDialog';

const mocks = vi.hoisted(() => ({
  rpc: vi.fn().mockResolvedValue({ data: 'agency-id', error: null }),
  refresh: vi.fn().mockResolvedValue(undefined),
  selectAgency: vi.fn(),
}));
vi.mock('../../lib/supabase/client', () => ({ browserConfig: { client: { rpc: mocks.rpc } } }));
vi.mock('./WorkspaceContext', () => ({
  useAgency: () => ({ refresh: mocks.refresh, selectAgency: mocks.selectAgency }),
}));
vi.mock('../../components/shared/Dialog', () => ({
  Dialog: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

it('creates an agency through the identity based database function', async () => {
  const user = userEvent.setup();
  render(<AgencyDialog mode="create" onClose={vi.fn()} />);
  await user.type(screen.getByLabelText('Agency name'), 'North Realty');
  await user.click(screen.getByRole('button', { name: 'Create agency' }));
  await waitFor(() =>
    expect(mocks.rpc).toHaveBeenCalledWith('create_tenant', { p_name: 'North Realty' }),
  );
});
it('rejects an agency ID in place of an invitation token', async () => {
  mocks.rpc.mockClear();
  const user = userEvent.setup();
  render(<AgencyDialog mode="join" onClose={vi.fn()} />);
  await user.type(
    screen.getByLabelText('Invitation token'),
    '10000000-0000-0000-0000-000000000001',
  );
  await user.click(screen.getByRole('button', { name: 'Join agency' }));
  expect(await screen.findByText('Enter the 64 character invitation token.')).toBeInTheDocument();
  expect(mocks.rpc).not.toHaveBeenCalled();
});
