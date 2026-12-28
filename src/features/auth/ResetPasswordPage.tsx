import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { browserConfig } from '../../lib/supabase/client';
import { useAuth } from './AuthProvider';

const schema = z.object({ password: z.string().min(8, 'Use at least 8 characters') });
export function ResetPasswordPage() {
  const { session, loading } = useAuth();
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const submit = form.handleSubmit(async ({ password }) => {
    setError('');
    try {
      const result = await browserConfig.client!.auth.updateUser({ password });
      if (result.error) setError(result.error.message);
      else navigate('/overview', { replace: true });
    } catch {
      setError('Unable to connect. Please try again.');
    }
  });
  return (
    <main className="grid min-h-screen place-items-center bg-canvas p-6">
      <section className="panel w-full max-w-md space-y-4 p-7">
        <h1 className="text-2xl font-semibold">Set a new password</h1>
        {loading ? (
          <p role="status">Checking reset link…</p>
        ) : !session ? (
          <p>
            Open the password reset link from your email.{' '}
            <Link className="text-primary underline" to="/auth">
              Back to sign in
            </Link>
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <label className="field-label" htmlFor="new-password">
              New password
            </label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              {...form.register('password')}
            />
            <p className="field-error">{form.formState.errors.password?.message}</p>
            {error && (
              <p role="alert" className="field-error">
                {error}
              </p>
            )}
            <Button disabled={form.formState.isSubmitting}>Update password</Button>
          </form>
        )}
      </section>
    </main>
  );
}
