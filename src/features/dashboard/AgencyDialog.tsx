import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog } from '../../components/shared/Dialog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { browserConfig } from '../../lib/supabase/client';
import { useAgency } from './WorkspaceContext';

const schema = z.object({ value: z.string().trim().min(2).max(100) });
export function AgencyDialog({ mode, onClose }: { mode: 'create' | 'join'; onClose: () => void }) {
  const { refresh, selectAgency } = useAgency();
  const [error, setError] = useState('');
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const submit = form.handleSubmit(async ({ value }) => {
    setError('');
    if (mode === 'join' && !/^[a-f0-9]{64}$/.test(value)) {
      form.setError('value', { message: 'Enter the 64 character invitation token.' });
      return;
    }
    try {
      const client = browserConfig.client!;
      const result =
        mode === 'create'
          ? await client.rpc('create_tenant', { p_name: value })
          : await client.rpc('accept_invitation', { p_token: value });
      if (result.error) {
        setError(result.error.message);
        return;
      }
      await refresh();
      selectAgency(result.data);
      onClose();
    } catch {
      setError('Unable to connect. Please try again.');
    }
  });
  return (
    <Dialog title={mode === 'create' ? 'Create an agency' : 'Join an agency'} onClose={onClose}>
      <p className="mb-4 text-sm text-muted">
        {mode === 'create'
          ? 'Set up a new workspace. You will be its owner.'
          : 'Enter the invitation token shared by your agency administrator. Use the email address it was created for.'}
      </p>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium" htmlFor="agency-value">
          {mode === 'create' ? 'Agency name' : 'Invitation token'}
        </label>
        <Input id="agency-value" {...form.register('value')} />
        {form.formState.errors.value && (
          <p className="text-sm text-red-300">{form.formState.errors.value.message}</p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
        <Button disabled={form.formState.isSubmitting}>
          {mode === 'create' ? 'Create agency' : 'Join agency'}
        </Button>
      </form>
    </Dialog>
  );
}
