import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, Copy, UserRound } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { browserConfig } from '../../lib/supabase/client';
import { useAuth } from '../auth/AuthProvider';
import { useProfile } from '../auth/useProfile';
import { useAgency } from '../dashboard/WorkspaceContext';

const nameSchema = z.object({ name: z.string().trim().min(1).max(100) });
const inviteSchema = z.object({ email: z.string().email(), role: z.enum(['agent', 'admin']) });
type InviteValues = z.infer<typeof inviteSchema>;

function ProfileSettings() {
  const { session } = useAuth();
  const [notice, setNotice] = useState('');
  const profile = useProfile();
  if (profile.isLoading) return <p role="status">Loading profile…</p>;
  if (profile.error)
    return (
      <p role="alert">
        Unable to load profile.{' '}
        <button onClick={() => void profile.refetch()} className="underline">
          Retry
        </button>
      </p>
    );
  return (
    <ProfileForm
      key={profile.data?.updated_at}
      initialName={profile.data?.full_name ?? ''}
      email={session?.user.email ?? ''}
      notice={notice}
      onSave={async (name) => {
        const { error } = await browserConfig.client!.rpc('update_profile', { p_name: name });
        if (error) {
          setNotice(error.message);
          return;
        }
        setNotice('Profile saved.');
        await profile.refetch();
      }}
    />
  );
}
function ProfileForm({
  initialName,
  email,
  notice,
  onSave,
}: {
  initialName: string;
  email: string;
  notice: string;
  onSave: (name: string) => Promise<void>;
}) {
  const form = useForm<z.infer<typeof nameSchema>>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: initialName },
  });
  return (
    <section className="panel space-y-4 p-6">
      <h2 className="section-title">
        <UserRound size={20} /> Personal profile
      </h2>
      <form onSubmit={form.handleSubmit(({ name }) => onSave(name))} className="max-w-lg space-y-4">
        <div>
          <label className="field-label" htmlFor="profile-name">
            Full name
          </label>
          <Input id="profile-name" {...form.register('name')} />
          <p className="field-error">{form.formState.errors.name?.message}</p>
        </div>
        <div>
          <label className="field-label" htmlFor="profile-email">
            Email
          </label>
          <Input id="profile-email" value={email} readOnly />
        </div>
        <Button disabled={form.formState.isSubmitting}>Save profile</Button>
        {notice && (
          <p role="status" className="text-sm text-muted">
            {notice}
          </p>
        )}
      </form>
    </section>
  );
}
function AgencySettings() {
  const { agency, refresh } = useAgency();
  const [notice, setNotice] = useState('');
  const [token, setToken] = useState('');
  const nameForm = useForm<z.infer<typeof nameSchema>>({
    resolver: zodResolver(nameSchema.extend({ name: z.string().trim().min(2).max(100) })),
    defaultValues: { name: agency?.name ?? '' },
  });
  const inviteForm = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { email: '', role: 'agent' },
  });
  if (!agency)
    return (
      <section className="panel p-6 text-sm text-muted">
        Select or create an agency to manage its settings.
      </section>
    );
  const admin = agency.role === 'owner' || agency.role === 'admin';
  const rename = nameForm.handleSubmit(async ({ name }) => {
    const { error } = await browserConfig.client!.rpc('rename_tenant', {
      p_tenant_id: agency.id,
      p_name: name,
    });
    setNotice(error?.message ?? 'Agency saved.');
    if (!error) await refresh();
  });
  const invite = inviteForm.handleSubmit(async ({ email, role }) => {
    setToken('');
    setNotice('');
    const { data, error } = await browserConfig.client!.rpc('create_invitation', {
      p_tenant_id: agency.id,
      p_email: email,
      p_role: role,
    });
    if (error) {
      setNotice(error.message);
      return;
    }
    setToken(data);
    setNotice('Invitation created. Share the token privately with the recipient.');
    inviteForm.reset();
  });
  return (
    <section className="panel space-y-5 p-6">
      <h2 className="section-title">
        <Building2 size={20} /> Agency settings
      </h2>
      <p className="text-sm text-muted">
        Your role in {agency.name} is{' '}
        <span className="font-semibold capitalize text-ink">{agency.role}</span>.
      </p>
      {admin && (
        <>
          <form onSubmit={rename} className="max-w-lg space-y-3">
            <label className="field-label" htmlFor="agency-name">
              Agency name
            </label>
            <Input id="agency-name" {...nameForm.register('name')} />
            <p className="field-error">{nameForm.formState.errors.name?.message}</p>
            <Button disabled={nameForm.formState.isSubmitting}>Save agency</Button>
          </form>
          <form onSubmit={invite} className="max-w-lg space-y-3 border-t border-line pt-5">
            <h3 className="font-semibold">Invite a team member</h3>
            <label className="field-label" htmlFor="invite-email">
              Email address
            </label>
            <Input id="invite-email" type="email" {...inviteForm.register('email')} />
            <p className="field-error">{inviteForm.formState.errors.email?.message}</p>
            <label className="field-label" htmlFor="invite-role">
              Role
            </label>
            <select
              id="invite-role"
              className="h-11 w-full rounded-lg border border-line bg-canvas px-3 text-sm"
              {...inviteForm.register('role')}
            >
              <option value="agent">Agent</option>
              <option value="admin">Admin</option>
            </select>
            <Button variant="outline" disabled={inviteForm.formState.isSubmitting}>
              Create invitation
            </Button>
          </form>
        </>
      )}
      {notice && (
        <p role="status" className="text-sm text-muted">
          {notice}
        </p>
      )}
      {token && (
        <div className="space-y-2 rounded-lg bg-canvas p-3">
          <p className="break-all font-mono text-xs">{token}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void navigator.clipboard
                .writeText(token)
                .then(() => setNotice('Token copied.'))
                .catch(() => setNotice('Copy the token manually.'));
            }}
          >
            <Copy size={14} /> Copy token
          </Button>
        </div>
      )}
    </section>
  );
}
export function SettingsPage() {
  const { agency, isLoading, error } = useAgency();
  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-medium text-primary">Workspace</div>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-2 text-sm text-muted">Manage your profile and agency access.</p>
      </div>
      <ProfileSettings />
      {isLoading ? (
        <p role="status">Loading agency…</p>
      ) : error ? (
        <p role="alert">Unable to load agency settings.</p>
      ) : (
        <AgencySettings key={agency?.id ?? 'none'} />
      )}
    </div>
  );
}
