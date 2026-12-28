import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { WorkspaceProvider, useAgency } from './WorkspaceContext';
import { OverviewPage } from './OverviewPage';

const mocks = vi.hoisted(() => ({
  workspace: {
    data: [
      { id: 'one', name: 'North Realty', role: 'owner' },
      { id: 'two', name: 'South Realty', role: 'agent' },
    ],
    isLoading: false,
    error: null,
    refresh: vi.fn(),
  },
}));
vi.mock('./useWorkspace', () => ({ useWorkspace: () => mocks.workspace }));

function Selection() {
  const { agency, selectAgency } = useAgency();
  return (
    <>
      <p>{agency?.name}</p>
      <button onClick={() => selectAgency('two')}>Switch agency</button>
    </>
  );
}

it('selects among the signed-in user’s agencies', async () => {
  const user = userEvent.setup();
  render(
    <WorkspaceProvider>
      <Selection />
    </WorkspaceProvider>,
  );
  expect(screen.getByText('North Realty')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Switch agency' }));
  expect(screen.getByText('South Realty')).toBeInTheDocument();
});

it('shows foundation states by default and keeps the sample preview optional', async () => {
  const user = userEvent.setup();
  render(
    <WorkspaceProvider>
      <OverviewPage />
    </WorkspaceProvider>,
  );
  const preview = screen.getByRole('checkbox', { name: 'Sample data' });
  expect(preview).not.toBeChecked();
  expect(screen.queryByText('128')).not.toBeInTheDocument();
  await user.click(preview);
  expect(screen.getAllByText('128').length).toBeGreaterThan(0);
  expect(screen.getByText('Sample workspace preview.')).toBeInTheDocument();
});
