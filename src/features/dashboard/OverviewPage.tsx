import { useState } from 'react';
import { Building2, CircleHelp, Plus, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { AgencyDialog } from './AgencyDialog';
import {
  ActivityChart,
  ActivityPanels,
  Funnel,
  MetricCards,
  PropertyEnquiries,
  RecentLeads,
} from './DashboardPanels';
import { useAgency } from './WorkspaceContext';

export function OverviewPage() {
  const { agency, isLoading, error, refresh, data, selectAgency } = useAgency();
  const [mode, setMode] = useState<'create' | 'join' | null>(null);
  const [preview, setPreview] = useState(false);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-glow" /> Workspace
            intelligence
          </div>
          <h1 className="text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Overview</h1>
          <p className="mt-2 text-sm text-muted">
            Your agency performance and activity at a glance.
          </p>
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-muted">
          <Sparkles size={15} className="text-violet" /> Sample data
          <input
            type="checkbox"
            checked={preview}
            onChange={(e) => setPreview(e.target.checked)}
            className="h-4 w-4 accent-[#00E5FF]"
          />
        </label>
      </div>
      {preview && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-xs text-muted"
        >
          <Sparkles size={16} className="shrink-0 text-primary" />
          <span>
            <span className="font-semibold text-primary">Sample workspace preview.</span> Dashboard
            metrics and activity are illustrative.
          </span>
        </div>
      )}
      {isLoading ? (
        <div role="status" aria-label="Loading agency" className="skeleton h-16" />
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-400/25 bg-red-950/25 p-4 text-sm text-red-300"
        >
          Unable to load your agencies.{' '}
          <button className="font-semibold underline" onClick={() => void refresh()}>
            Try again
          </button>
        </div>
      ) : !agency ? (
        <div className="panel flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <span className="icon-tile h-10 w-10 border-primary/25 bg-primary/10 text-primary">
              <Building2 size={19} />
            </span>
            <div>
              <p className="text-sm font-semibold">Set up your agency</p>
              <p className="mt-0.5 text-xs text-muted">
                Create a workspace or join with an invitation.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setMode('join')}>
              Join agency
            </Button>
            <Button size="sm" onClick={() => setMode('create')}>
              <Plus size={15} /> Create agency
            </Button>
          </div>
        </div>
      ) : null}
      <MetricCards preview={preview} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(260px,1fr)]">
        <ActivityChart preview={preview} />
        <Funnel preview={preview} />
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(260px,1fr)]">
        <RecentLeads preview={preview} />
        <ActivityPanels preview={preview} />
      </div>
      <PropertyEnquiries preview={preview} />
      {data && data.length > 0 && (
        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-lg font-semibold">Agency access</h2>
              <p className="mt-1 text-sm text-muted">Workspaces associated with your account.</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setMode('create')}>
              <Plus size={15} /> Create
            </Button>
          </div>
          <div className="divide-y divide-line">
            {data.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-5 py-3 sm:px-6">
                <span className="icon-tile h-9 w-9 border-line bg-elevated text-primary">
                  <Building2 size={17} />
                </span>
                <span className="flex-1 text-sm font-medium">{item.name}</span>
                <span className="rounded-full bg-elevated px-3 py-1 text-xs capitalize text-muted">
                  {item.role}
                </span>
                {agency?.id !== item.id && (
                  <Button variant="ghost" size="sm" onClick={() => selectAgency(item.id)}>
                    Switch
                  </Button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      {!isLoading && !error && !data?.length && !agency && (
        <p className="flex items-center gap-2 text-xs text-muted">
          <CircleHelp size={15} /> Agency memberships will appear here after setup.
        </p>
      )}
      {mode && <AgencyDialog mode={mode} onClose={() => setMode(null)} />}
    </div>
  );
}
