import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from './ProtectedRoute';
import { useAuth } from '../features/auth/AuthProvider';

vi.mock('../features/auth/AuthProvider', () => ({ useAuth: vi.fn() }));
function renderRoute() {
  return render(
    <MemoryRouter initialEntries={['/overview']}>
      <Routes>
        <Route path="/auth" element={<div>Sign in page</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/overview" element={<div>Private workspace</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}
describe('protected routes', () => {
  beforeEach(() => vi.mocked(useAuth).mockReset());
  it('waits for session restoration', () => {
    vi.mocked(useAuth).mockReturnValue({ session: null, loading: true, error: null });
    renderRoute();
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });
  it('redirects signed out users', () => {
    vi.mocked(useAuth).mockReturnValue({ session: null, loading: false, error: null });
    renderRoute();
    expect(screen.getByText('Sign in page')).toBeInTheDocument();
  });
  it('renders the workspace with a session', () => {
    vi.mocked(useAuth).mockReturnValue({
      session: { user: { id: 'user' } } as ReturnType<typeof useAuth>['session'],
      loading: false,
      error: null,
    });
    renderRoute();
    expect(screen.getByText('Private workspace')).toBeInTheDocument();
  });
});
