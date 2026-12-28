import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, ShieldCheck, Sparkles } from 'lucide-react';
import { Brand } from '../../components/shared/Brand';
import { IntelligenceVisual } from '../../components/shared/IntelligenceVisual';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { browserConfig } from '../../lib/supabase/client';
import { useAuth } from './AuthProvider';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string(),
  name: z.string().trim().max(100),
});
type Values = z.infer<typeof schema>;
type Mode = 'login' | 'signup' | 'forgot';
export function AuthPage() {
  const [mode, setMode] = useState<Mode>('login');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { session, loading, error: authError } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', name: '' },
  });
  const switchMode = (next: Mode) => {
    setMode(next);
    setMessage('');
    setError('');
    form.clearErrors();
  };
  const submit = form.handleSubmit(async (values) => {
    const client = browserConfig.client;
    if (!client) return;
    setError('');
    setMessage('');
    if (mode !== 'forgot' && values.password.length < 8) {
      form.setError('password', { message: 'Use at least 8 characters' });
      return;
    }
    if (mode === 'signup' && !values.name) {
      form.setError('name', { message: 'Enter your name' });
      return;
    }
    try {
      const result =
        mode === 'signup'
          ? await client.auth.signUp({
              email: values.email,
              password: values.password,
              options: {
                data: { full_name: values.name },
                emailRedirectTo: window.location.origin + '/auth',
              },
            })
          : mode === 'forgot'
            ? await client.auth.resetPasswordForEmail(values.email, {
                redirectTo: window.location.origin + '/reset-password',
              })
            : await client.auth.signInWithPassword({
                email: values.email,
                password: values.password,
              });
      if (result.error) {
        setError(result.error.message);
        return;
      }
      if (mode === 'forgot') setMessage('If an account exists, a reset link has been sent.');
      else if (mode === 'signup' && !('session' in result.data && result.data.session))
        setMessage('Check your email to confirm your account.');
      else navigate('/overview', { replace: true });
    } catch {
      setError('Unable to connect. Please try again.');
    }
  });
  if (!loading && session)
    return (
      <Navigate to={(location.state as { from?: string } | null)?.from || '/overview'} replace />
    );
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden border-r border-line bg-surface p-10 lg:flex xl:p-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_40%_45%,rgba(0,229,255,.09),transparent_55%),radial-gradient(ellipse_at_90%_85%,rgba(139,92,246,.12),transparent_45%)]" />
        <div className="relative">
          <Brand />
        </div>
        <div className="relative mx-auto w-full max-w-lg py-8">
          <IntelligenceVisual />
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
            <Sparkles size={15} /> Real estate workspace
          </div>
          <h1 className="text-4xl font-semibold leading-[1.12] tracking-[-.05em] xl:text-5xl">
            Intelligence for your agency.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
            Manage your team and workspace in one secure place.
          </p>
        </div>
        <div className="relative flex items-center gap-2 text-sm text-muted">
          <ShieldCheck size={18} className="text-primary" /> Secure agency access
        </div>
      </section>
      <section className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Brand />
          </div>
          <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl border border-primary/25 bg-primary-soft text-primary">
            <Building2 size={24} />
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-ink">
            {mode === 'login'
              ? 'Welcome back'
              : mode === 'signup'
                ? 'Create your account'
                : 'Reset your password'}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {mode === 'login'
              ? 'Sign in to your agency workspace.'
              : mode === 'signup'
                ? 'Set up your LeadPilot account.'
                : 'Enter your email to receive a reset link.'}
          </p>
          {(error || authError) && (
            <p role="alert" className="mt-4 rounded-lg bg-red-950/40 p-3 text-sm text-red-300">
              {error || authError}
            </p>
          )}
          {!browserConfig.client && (
            <p className="mt-3 text-sm text-muted">
              Configure Supabase in .env.local to enable sign in.
            </p>
          )}
          {message && (
            <p role="status" className="mt-4 rounded-lg bg-primary/10 p-3 text-sm text-primary">
              {message}
            </p>
          )}
          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="name">
                  Full name
                </label>
                <Input id="name" autoComplete="name" {...form.register('name')} />
                <p className="text-xs text-red-300">{form.formState.errors.name?.message}</p>
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="email">
                Email address
              </label>
              <Input id="email" type="email" autoComplete="email" {...form.register('email')} />
              <p className="text-xs text-red-300">{form.formState.errors.email?.message}</p>
            </div>
            {mode !== 'forgot' && (
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="password">
                  Password
                </label>
                <Input
                  id="password"
                  type="password"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  {...form.register('password')}
                />
                <p className="text-xs text-red-300">{form.formState.errors.password?.message}</p>
              </div>
            )}
            {mode === 'login' && (
              <button
                type="button"
                className="text-sm font-medium text-primary"
                onClick={() => switchMode('forgot')}
              >
                Forgot password?
              </button>
            )}
            <Button
              className="w-full"
              disabled={!browserConfig.client || form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Sign in'
                  : mode === 'signup'
                    ? 'Create account'
                    : 'Send reset link'}{' '}
              <ArrowRight size={16} />
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted">
            {mode === 'login' ? 'New to LeadPilot? ' : 'Already have an account? '}
            <button
              className="font-semibold text-primary"
              onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
            >
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
