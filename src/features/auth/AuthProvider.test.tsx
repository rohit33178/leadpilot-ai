import { act, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { Session } from '@supabase/supabase-js';
import { AuthProvider, useAuth } from './AuthProvider';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  unsubscribe: vi.fn(),
}));
vi.mock('../../lib/supabase/client', () => ({ browserConfig: { client: { auth: mocks } } }));

function SessionStatus() {
  const { session, loading, error } = useAuth();
  return <div>{loading ? 'Loading' : (error ?? session?.user.id ?? 'Signed out')}</div>;
}

it('uses auth events for recovery and sign-out even if session restoration finishes later', async () => {
  let finishRestore!: (value: unknown) => void;
  mocks.getSession.mockReturnValue(
    new Promise((resolve) => {
      finishRestore = resolve;
    }),
  );
  let onChange!: (event: string, session: Session | null) => void;
  mocks.onAuthStateChange.mockImplementation((callback) => {
    onChange = callback;
    return { data: { subscription: { unsubscribe: mocks.unsubscribe } } };
  });
  const view = render(
    <AuthProvider>
      <SessionStatus />
    </AuthProvider>,
  );
  expect(screen.getByText('Loading')).toBeInTheDocument();
  act(() => onChange('PASSWORD_RECOVERY', { user: { id: 'recovery-user' } } as Session));
  expect(screen.getByText('recovery-user')).toBeInTheDocument();
  act(() => onChange('SIGNED_OUT', null));
  await act(async () => finishRestore({ data: { session: null }, error: null }));
  await waitFor(() => expect(screen.getByText('Signed out')).toBeInTheDocument());
  view.unmount();
  expect(mocks.unsubscribe).toHaveBeenCalled();
});
