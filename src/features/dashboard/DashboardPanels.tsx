import { useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  Building2,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  ClipboardCheck,
  Eye,
  Filter,
  MessageSquareText,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '../../lib/utils';

const metrics = [
  {
    label: 'New leads',
    value: '128',
    change: '+12.4%',
    icon: UsersRound,
    color: 'cyan',
    points: [12, 16, 14, 20, 17, 23, 21, 25, 22, 30, 27, 34],
  },
  {
    label: 'Property enquiries',
    value: '86',
    change: '+8.2%',
    icon: Building2,
    color: 'violet',
    points: [12, 15, 13, 18, 17, 19, 24, 20, 25, 23, 29, 30],
  },
  {
    label: 'Active conversations',
    value: '42',
    change: '+6.1%',
    icon: MessageSquareText,
    color: 'blue',
    points: [12, 14, 18, 16, 21, 18, 22, 20, 25, 24, 28, 30],
  },
  {
    label: 'Conversion rate',
    value: '25.0%',
    change: '+2.6%',
    icon: CircleDollarSign,
    color: 'green',
    points: [13, 16, 15, 19, 18, 22, 20, 23, 27, 25, 29, 32],
  },
] as const;
const tones = {
  cyan: 'border-primary/25 bg-primary/10 text-primary',
  violet: 'border-violet/25 bg-violet/10 text-[#B69AFF]',
  blue: 'border-sky-400/25 bg-sky-400/10 text-sky-400',
  green: 'border-success/25 bg-success/10 text-success',
};
function Sparkline({ points, color }: { points: readonly number[]; color: string }) {
  const line = points
    .map((n, i) => (i === 0 ? 'M' : 'L') + (i * 92) / (points.length - 1) + ' ' + (38 - n))
    .join(' ');
  return (
    <svg viewBox="0 0 92 38" className={cn('h-9 w-20 shrink-0', color)} aria-hidden="true">
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function MetricCards({ preview }: { preview: boolean }) {
  return (
    <section
      aria-label="Overview KPIs"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map(({ label, value, change, icon: Icon, color, points }) => (
        <article key={label} className="panel min-w-0 p-5">
          <div className="flex items-start justify-between gap-2">
            <span className={cn('icon-tile h-10 w-10', tones[color])}>
              <Icon size={20} />
            </span>
            {preview && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-1 text-xs font-semibold text-success">
                <ArrowUpRight size={13} />
                {change}
              </span>
            )}
          </div>
          <p className="mt-5 text-sm font-medium text-muted">{label}</p>
          <div className="mt-1 flex items-end justify-between gap-2">
            <p className="text-[30px] font-semibold leading-tight tracking-[-.05em]">
              {preview ? value : '—'}
            </p>
            {preview && (
              <Sparkline
                points={points}
                color={
                  color === 'cyan'
                    ? 'text-primary'
                    : color === 'violet'
                      ? 'text-[#B69AFF]'
                      : color === 'green'
                        ? 'text-success'
                        : 'text-sky-400'
                }
              />
            )}
          </div>
          <p className="mt-2 text-xs text-muted">
            {preview ? 'vs. previous 30 days' : 'Available in a future phase'}
          </p>
        </article>
      ))}
    </section>
  );
}

const activity = {
  '7': {
    values: [15, 23, 18, 32, 26, 38, 31],
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  '30': {
    values: [12, 17, 14, 24, 20, 18, 27, 22, 31, 26, 30, 38, 29, 35, 32],
    labels: ['1', '3', '5', '7', '9', '11', '13', '15', '17', '19', '21', '23', '25', '27', '30'],
  },
};
export function ActivityChart({ preview }: { preview: boolean }) {
  const [range, setRange] = useState<'7' | '30'>('30');
  const [selected, setSelected] = useState<number | null>(null);
  const { values, labels } = activity[range];
  const points = values.map((v, i) => [(i * 640) / (values.length - 1), 158 - v * 3.6]);
  const line = points.reduce((path, [x, y], i) => {
    if (!i) return 'M' + x + ' ' + y;
    const [previousX, previousY] = points[i - 1];
    const middle = (previousX + x) / 2;
    return path + ' C' + middle + ' ' + previousY + ' ' + middle + ' ' + y + ' ' + x + ' ' + y;
  }, '');
  return (
    <section className="panel min-w-0 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Enquiry activity</h2>
          <p className="mt-1 text-sm text-muted">Enquiries received over time</p>
        </div>
        <label className="relative inline-flex items-center">
          <span className="sr-only">Chart time range</span>
          <select
            value={range}
            onChange={(e) => {
              setRange(e.target.value as '7' | '30');
              setSelected(null);
            }}
            className="appearance-none rounded-lg border border-line bg-elevated py-2 pl-3 pr-8 text-xs font-medium text-ink"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-2.5 text-muted" />
        </label>
      </div>
      {preview ? (
        <>
          <div className="mb-3 mt-5 flex items-center gap-2 text-xs text-muted">
            <span className="h-2 w-2 rounded-full bg-primary" /> Enquiries{' '}
            <span className="ml-auto">
              {selected === null
                ? 'Sample activity'
                : labels[selected] + ' · ' + values[selected] + ' enquiries'}
            </span>
          </div>
          <div className="flex h-44 gap-3">
            <div
              aria-hidden="true"
              className="flex flex-col justify-between py-0.5 text-[10px] text-muted"
            >
              <span>40</span>
              <span>30</span>
              <span>20</span>
              <span>10</span>
              <span>0</span>
            </div>
            <div className="relative min-w-0 flex-1">
              <svg
                viewBox="0 0 640 160"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="activity-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#00E5FF" stopOpacity=".24" />
                    <stop offset="1" stopColor="#00E5FF" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[10, 47, 84, 121, 158].map((y) => (
                  <path key={y} d={'M0 ' + y + ' H640'} stroke="#263248" strokeDasharray="4 5" />
                ))}
                <path d={line + ' L640 160 L0 160 Z'} fill="url(#activity-fill)" />
                <path
                  d={line}
                  fill="none"
                  stroke="#00E5FF"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {selected !== null && (
                  <circle cx={points[selected][0]} cy={points[selected][1]} r="4" fill="#00E5FF" />
                )}
              </svg>
              {points.map(([x, y], i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={labels[i] + ': ' + values[i] + ' enquiries'}
                  onMouseEnter={() => setSelected(i)}
                  onMouseLeave={() => setSelected(null)}
                  onFocus={() => setSelected(i)}
                  onBlur={() => setSelected(null)}
                  onClick={() => setSelected(i)}
                  className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:bg-primary/20"
                  style={{ left: (x / 640) * 100 + '%', top: (y / 160) * 100 + '%' }}
                />
              ))}
            </div>
          </div>
          <div className="mt-3 flex justify-between text-[11px] text-muted">
            {(range === '7' ? labels : ['1', '7', '14', '21', '30']).map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon={MessageSquareText}
          text="Enquiry activity will appear when tracking is available."
        />
      )}
    </section>
  );
}

export function Funnel({ preview }: { preview: boolean }) {
  const stages = [
    { label: 'New leads', count: 128, width: 100 },
    { label: 'Contacted', count: 92, width: 76 },
    { label: 'Qualified', count: 54, width: 50 },
    { label: 'Converted', count: 32, width: 32 },
  ];
  return (
    <section className="panel min-w-0 p-5 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight">Lead conversion funnel</h2>
      <p className="mt-1 text-sm text-muted">Progress through lead stages</p>
      {preview ? (
        <div className="mt-6 space-y-4">
          {stages.map(({ label, count, width }, i) => (
            <div key={label}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-muted">{label}</span>
                <span className="font-semibold">{count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: width + '%',
                    background: ['#00E5FF', '#32B8F2', '#6685F5', '#8B5CF6'][i],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={Filter} text="Lead stages are planned for a future phase." />
      )}
    </section>
  );
}

export function EmptyState({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-xl px-3 py-5 text-center">
      <span className="icon-tile h-10 w-10 border-line bg-elevated text-muted">
        <Icon size={19} />
      </span>
      <p className="max-w-xs text-sm text-muted">{text}</p>
    </div>
  );
}

const leads = [
  {
    name: 'Olivia Bennett',
    property: 'Harbour View Residences',
    status: 'Qualified',
    initials: 'OB',
  },
  { name: 'Noah Williams', property: 'Parkside Lofts', status: 'Contacted', initials: 'NW' },
  { name: 'Amelia Chen', property: 'The Westwood', status: 'New', initials: 'AC' },
  {
    name: 'Ethan Carter',
    property: 'Harbour View Residences',
    status: 'Qualified',
    initials: 'EC',
  },
];
export function RecentLeads({ preview }: { preview: boolean }) {
  const [filter, setFilter] = useState('All');
  return (
    <section className="panel min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Recent leads</h2>
          <p className="mt-1 text-sm text-muted">Latest lead records</p>
        </div>
        {preview && (
          <label className="relative">
            <span className="sr-only">Filter lead status</span>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="appearance-none rounded-lg border border-line bg-elevated py-2 pl-3 pr-8 text-xs text-ink"
            >
              {['All', 'New', 'Contacted', 'Qualified'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-2.5 top-2 text-muted"
            />
          </label>
        )}
      </div>
      {preview ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-sm">
            <thead className="border-y border-line bg-canvas/40 text-xs text-muted">
              <tr>
                <th className="px-6 py-3 font-medium">Lead</th>
                <th className="px-3 py-3 font-medium">Property</th>
                <th className="px-3 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {leads
                .filter((l) => filter === 'All' || l.status === filter)
                .map((l, i) => (
                  <tr key={l.name} className="transition-colors hover:bg-elevated/60">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            'grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold',
                            i % 2 ? 'bg-violet/15 text-[#B69AFF]' : 'bg-primary/10 text-primary',
                          )}
                        >
                          {l.initials}
                        </span>
                        <span className="whitespace-nowrap font-medium">{l.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-muted">{l.property}</td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-1 text-xs font-medium',
                          l.status === 'Qualified'
                            ? 'bg-success/10 text-success'
                            : l.status === 'New'
                              ? 'bg-primary/10 text-primary'
                              : 'bg-violet/15 text-[#B69AFF]',
                        )}
                      >
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={UsersRound} text="Lead records will appear in a future phase." />
      )}
    </section>
  );
}

export function ActivityPanels({ preview }: { preview: boolean }) {
  return (
    <div className="grid gap-4">
      <section className="panel p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <Bot size={19} className="text-[#B69AFF]" /> AI agent activity
        </h2>
        {preview ? (
          <div className="mt-4 flex gap-3">
            <span className="icon-tile h-9 w-9 border-violet/25 bg-violet/10 text-[#B69AFF]">
              <Bot size={18} />
            </span>
            <div>
              <p className="text-sm font-medium">Enquiry assistant</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">Prepared a follow-up draft</p>
              <span className="mt-2 inline-block text-xs text-muted">Sample activity</span>
            </div>
          </div>
        ) : (
          <EmptyState icon={Bot} text="AI agents are planned for a future phase." />
        )}
      </section>
      <section className="panel p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <ClipboardCheck size={19} className="text-primary" /> Pending approvals
        </h2>
        {preview ? (
          <div className="mt-4 flex items-center gap-3">
            <span className="icon-tile h-9 w-9 border-primary/25 bg-primary/10 text-primary">
              <CheckCircle2 size={18} />
            </span>
            <div>
              <p className="text-sm font-medium">1 follow-up draft</p>
              <p className="mt-1 text-xs text-muted">Awaiting review · Sample</p>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={ClipboardCheck}
            text="Approval workflows are planned for a future phase."
          />
        )}
      </section>
    </div>
  );
}

export function PropertyEnquiries({ preview }: { preview: boolean }) {
  return (
    <section className="panel p-5 sm:px-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <Eye size={19} className="text-primary" /> Recent property enquiries
      </h2>
      {preview ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {['Harbour View Residences', 'Parkside Lofts', 'The Westwood'].map((name, i) => (
            <div
              key={name}
              className="flex items-center gap-3 rounded-xl border border-line bg-elevated/50 p-3"
            >
              <span className="icon-tile h-9 w-9 border-line bg-surface text-muted">
                <Building2 size={17} />
              </span>
              <div>
                <p className="text-sm font-medium">{name}</p>
                <p className="text-xs text-muted">{[12, 8, 5][i]} sample enquiries</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={Building2} text="Property enquiries are planned for a future phase." />
      )}
    </section>
  );
}
