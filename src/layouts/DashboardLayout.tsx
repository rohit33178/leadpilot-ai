import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronsUpDown,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  X,
  Building2,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { Brand } from '../components/shared/Brand';
import { Dialog } from '../components/shared/Dialog';
import { Input } from '../components/ui/input';
import { useAuth } from '../features/auth/AuthProvider';
import { useProfile } from '../features/auth/useProfile';
import { AgencyDialog } from '../features/dashboard/AgencyDialog';
import { navigation } from '../features/dashboard/navigation';
import { useAgency, WorkspaceProvider } from '../features/dashboard/WorkspaceContext';
import { browserConfig } from '../lib/supabase/client';
import { cn } from '../lib/utils';

function Shell() {
  const { session } = useAuth();
  const profile = useProfile();
  const [signOutError, setSignOutError] = useState('');
  const { agency, data, selectAgency } = useAgency();
  const [agencyMode, setAgencyMode] = useState<'create' | 'join' | null>(null);
  const [menu, setMenu] = useState<'agency' | 'profile' | 'notifications' | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [sidebar, setSidebar] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(null);
        setSidebar(false);
      }
    };
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest('[data-menu-root]'))
        setMenu(null);
    };
    document.addEventListener('pointerdown', dismiss);
    window.addEventListener('keydown', close);
    return () => {
      window.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', dismiss);
    };
  }, []);
  const email = session?.user.email ?? '';
  const fullName = profile.data?.full_name;
  const initials =
    (typeof fullName === 'string'
      ? fullName
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join('')
          .toUpperCase()
      : '') || email.slice(0, 2).toUpperCase();
  const openAgency = (mode: 'create' | 'join') => {
    setMenu(null);
    setAgencyMode(mode);
  };
  return (
    <div className="min-h-screen bg-canvas text-ink">
      {sidebar && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebar(false)}
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 flex w-64 flex-col overflow-y-auto border-r border-line bg-[#0D1320] px-4 py-6 transition-[width,transform] duration-200 lg:translate-x-0',
          collapsed && 'lg:w-20 lg:px-3',
          sidebar ? 'translate-x-0' : 'invisible -translate-x-full lg:visible',
        )}
      >
        <div className="mb-10 flex items-center justify-between px-2">
          <div className={cn(collapsed && 'lg:hidden')}>
            <Brand />
          </div>
          {collapsed && (
            <div className="hidden lg:block">
              <Brand compact />
            </div>
          )}
          <button
            className="lg:hidden"
            aria-label="Close navigation"
            onClick={() => setSidebar(false)}
          >
            <X size={20} />
          </button>
        </div>
        <div className={cn('eyebrow mb-3 px-3', collapsed && 'lg:invisible')}>Workspace</div>
        <nav aria-label="Main navigation" className="space-y-1">
          {navigation
            .filter((item) => item.label !== 'Settings')
            .map(({ label, path, icon: Icon, available }) => (
              <NavLink
                key={path}
                title={collapsed ? label : undefined}
                aria-label={label}
                to={path}
                onClick={() => setSidebar(false)}
                className={({ isActive }) =>
                  cn(
                    'relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
                    collapsed && 'lg:justify-center lg:px-0',
                    isActive
                      ? 'bg-primary/10 text-primary before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary before:shadow-glow'
                      : 'text-muted hover:bg-elevated hover:text-ink',
                  )
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                <span className={cn('flex-1', collapsed && 'lg:hidden')}>{label}</span>
                {!available && (
                  <span
                    className={cn(
                      'text-[10px] font-medium text-muted/70',
                      collapsed && 'lg:hidden',
                    )}
                  >
                    Soon
                  </span>
                )}
              </NavLink>
            ))}
        </nav>
        <div className="mt-auto border-t border-line pt-4">
          <NavLink
            to="/settings"
            aria-label="Settings"
            title={collapsed ? 'Settings' : undefined}
            onClick={() => setSidebar(false)}
            className={({ isActive }) =>
              cn(
                'flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium',
                collapsed && 'lg:justify-center lg:px-0',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted hover:bg-elevated hover:text-ink',
              )
            }
          >
            <Settings size={19} />
            <span className={cn(collapsed && 'lg:hidden')}>Settings</span>
          </NavLink>
          <div
            className={cn(
              'mt-4 rounded-xl border border-line bg-surface p-3',
              collapsed && 'lg:hidden',
            )}
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-ink">
              <span className="h-2 w-2 rounded-full bg-success" /> Foundation workspace
            </div>
            <p className="mt-1 text-xs text-muted">LeadPilot AI · Phase 0</p>
          </div>
        </div>
      </aside>
      <div
        className={cn('lg:transition-[padding] lg:duration-200 lg:pl-64', collapsed && 'lg:pl-20')}
      >
        <header className="sticky top-0 z-10 flex h-[72px] items-center gap-3 border-b border-line bg-canvas/90 backdrop-blur-xl px-4 sm:px-7 xl:px-10">
          <button
            aria-label="Open navigation"
            onClick={() => setSidebar(true)}
            className="rounded-lg p-2 lg:hidden"
          >
            <Menu size={22} />
          </button>
          <button
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed(!collapsed)}
            className="hidden h-9 w-9 place-items-center rounded-lg text-muted hover:bg-elevated hover:text-ink lg:grid"
          >
            {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
          </button>
          <span className="hidden h-6 w-px bg-line sm:block" />
          <div data-menu-root className="relative">
            <button
              onClick={() => setMenu(menu === 'agency' ? null : 'agency')}
              aria-expanded={menu === 'agency'}
              className="flex items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-elevated"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                <Building2 size={19} />
              </span>
              <span className="max-w-20 truncate text-sm font-semibold sm:max-w-52">
                {agency?.name ?? 'Select agency'}
              </span>
              <ChevronsUpDown size={15} className="text-muted" />
            </button>
            {menu === 'agency' && (
              <div className="popover left-0 w-64">
                <p className="popover-label">Your agencies</p>
                {data?.map((item) => (
                  <button
                    className="popover-item"
                    key={item.id}
                    onClick={() => {
                      selectAgency(item.id);
                      setMenu(null);
                    }}
                  >
                    <Building2 size={16} />
                    <span className="flex-1 truncate">{item.name}</span>
                    {agency?.id === item.id && <Check size={15} />}
                  </button>
                ))}
                <div className="my-1 border-t border-line" />
                <button className="popover-item" onClick={() => openAgency('create')}>
                  <Plus size={16} /> Create agency
                </button>
                <button className="popover-item" onClick={() => openAgency('join')}>
                  <Building2 size={16} /> Join agency
                </button>
              </div>
            )}
          </div>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => {
                setSearch('');
                setSearchOpen(true);
                setMenu(null);
              }}
              className="flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm text-muted hover:bg-canvas"
              aria-label="Search navigation"
            >
              <Search size={18} />
              <span className="hidden md:inline">Search</span>
            </button>
            <div data-menu-root className="relative">
              <button
                aria-label="Notifications"
                aria-expanded={menu === 'notifications'}
                onClick={() => setMenu(menu === 'notifications' ? null : 'notifications')}
                className="grid h-10 w-10 place-items-center rounded-lg text-muted hover:bg-canvas"
              >
                <Bell size={20} />
              </button>
              {menu === 'notifications' && (
                <div className="popover right-0 w-60">
                  <p className="popover-label">Notifications</p>
                  <p className="px-3 py-3 text-sm text-muted">No notifications yet.</p>
                </div>
              )}
            </div>
            <div data-menu-root className="relative border-l border-line pl-3">
              <button
                aria-label="User menu"
                aria-expanded={menu === 'profile'}
                onClick={() => setMenu(menu === 'profile' ? null : 'profile')}
                className="flex items-center gap-2"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full border border-violet/40 bg-violet/20 text-xs font-semibold text-ink">
                  {initials}
                </span>
                <ChevronDown size={15} className="hidden text-muted sm:block" />
              </button>
              {menu === 'profile' && (
                <div className="popover right-0 w-64">
                  <p className="truncate px-3 py-2 text-sm font-medium">{email}</p>
                  <div className="my-1 border-t border-line" />
                  <Link to="/settings" className="popover-item" onClick={() => setMenu(null)}>
                    <Settings size={16} /> Settings
                  </Link>
                  <button
                    className="popover-item"
                    onClick={async () => {
                      const result = await browserConfig.client?.auth.signOut();
                      if (result?.error) {
                        setSignOutError(result.error.message);
                        setMenu(null);
                        return;
                      }
                      setMenu(null);
                      navigate('/auth', { replace: true });
                    }}
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-7 xl:px-10 xl:py-9">
          {signOutError && (
            <p role="alert" className="mb-4 rounded-lg bg-red-950/40 p-3 text-sm text-red-300">
              {signOutError}
            </p>
          )}
          <Outlet />
        </main>
      </div>
      {agencyMode && <AgencyDialog mode={agencyMode} onClose={() => setAgencyMode(null)} />}
      {searchOpen && (
        <Dialog title="Search workspace" onClose={() => setSearchOpen(false)}>
          <Input
            aria-label="Search navigation"
            placeholder="Search pages…"
            autoFocus
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="mt-3 space-y-1">
            {navigation
              .filter((item) => item.label.toLowerCase().includes(search.toLowerCase()))
              .map(({ label, path, icon: Icon }) => (
                <button
                  key={path}
                  className="popover-item"
                  onClick={() => {
                    navigate(path);
                    setSearchOpen(false);
                  }}
                >
                  <Icon size={17} />
                  {label}
                </button>
              ))}
          </div>
        </Dialog>
      )}
    </div>
  );
}
export function DashboardLayout() {
  return (
    <WorkspaceProvider>
      <Shell />
    </WorkspaceProvider>
  );
}
