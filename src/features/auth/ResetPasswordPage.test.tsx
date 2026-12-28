import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { ResetPasswordPage } from './ResetPasswordPage';

const mocks = vi.hoisted(() => ({
  updateUser: vi.fn(),
  session: { user: { id: 'user' } } as unknown,
}));
vi.mock('../../lib/supabase/client', () => ({ browserConfig: { client: { auth: mocks } } }));
vi.mock('./AuthProvider', () => ({ useAuth: () => ({ session: mocks.session, loading: false }) }));

function renderPage() {
  return render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<ResetPasswordPage />} />
        <Route path="/overview" element={<div>Overview</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

it('requires a session to update a password', () => {
  mocks.session = null;
  renderPage();
  expect(screen.getByText('Open the password reset link from your email.')).toBeInTheDocument();
  expect(screen.queryByLabelText('New password')).not.toBeInTheDocument();
});

it('updates the password and returns to the workspace', async () => {
  mocks.session = { user: { id: 'user' } };
  mocks.updateUser.mockResolvedValue({ error: null });
  const user = userEvent.setup();
  renderPage();
  await user.type(screen.getByLabelText('New password'), 'newpassword123');
  await user.click(screen.getByRole('button', { name: 'Update password' }));
  await waitFor(() =>
    expect(mocks.updateUser).toHaveBeenCalledWith({ password: 'newpassword123' }),
  );
  expect(await screen.findByText('Overview')).toBeInTheDocument();
});

it('shows a connection error when password update fails', async () => {
  mocks.updateUser.mockRejectedValue(new Error('offline'));
  const user = userEvent.setup();
  renderPage();
  await user.type(screen.getByLabelText('New password'), 'newpassword123');
  await user.click(screen.getByRole('button', { name: 'Update password' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to connect');
});
