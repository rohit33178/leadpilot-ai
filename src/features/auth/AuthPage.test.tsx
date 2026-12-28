import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { AuthPage } from './AuthPage';

const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn().mockResolvedValue({ data: {}, error: null }),
  resetPasswordForEmail: vi.fn().mockResolvedValue({ data: {}, error: null }),
  signUp: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
}));
vi.mock('../../lib/supabase/client', () => ({ browserConfig: { client: { auth } } }));
vi.mock('./AuthProvider', () => ({
  useAuth: () => ({ session: null, loading: false, error: null }),
}));
it('requests a password reset without requiring a password', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <AuthPage />
    </MemoryRouter>,
  );
  await user.click(screen.getByRole('button', { name: 'Forgot password?' }));
  await user.type(screen.getByLabelText('Email address'), 'agent@example.com');
  await user.click(screen.getByRole('button', { name: 'Send reset link' }));
  await waitFor(() =>
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith(
      'agent@example.com',
      expect.any(Object),
    ),
  );
  expect(await screen.findByRole('status')).toHaveTextContent('reset link');
});
it('submits login credentials to Supabase', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <AuthPage />
    </MemoryRouter>,
  );
  await user.type(screen.getByLabelText('Email address'), 'agent@example.com');
  await user.type(screen.getByLabelText('Password'), 'password123');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
  await waitFor(() =>
    expect(auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'agent@example.com',
      password: 'password123',
    }),
  );
});

it('requests email confirmation after signup without a session', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <AuthPage />
    </MemoryRouter>,
  );
  await user.click(screen.getByRole('button', { name: 'Create an account' }));
  await user.type(screen.getByLabelText('Full name'), 'Alex Agent');
  await user.type(screen.getByLabelText('Email address'), 'alex@example.com');
  await user.type(screen.getByLabelText('Password'), 'password123');
  await user.click(screen.getByRole('button', { name: 'Create account' }));
  await waitFor(() =>
    expect(auth.signUp).toHaveBeenCalledWith({
      email: 'alex@example.com',
      password: 'password123',
      options: {
        data: { full_name: 'Alex Agent' },
        emailRedirectTo: window.location.origin + '/auth',
      },
    }),
  );
  expect(await screen.findByRole('status')).toHaveTextContent('confirm your account');
});
