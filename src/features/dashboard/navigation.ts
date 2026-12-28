import {
  LayoutDashboard,
  UsersRound,
  Building2,
  Inbox,
  Bot,
  CalendarDays,
  ShieldCheck,
  ChartNoAxesCombined,
  Settings,
} from 'lucide-react';
export const navigation = [
  { label: 'Overview', path: '/overview', icon: LayoutDashboard, available: true },
  { label: 'Leads', path: '/leads', icon: UsersRound, available: false },
  { label: 'Properties', path: '/properties', icon: Building2, available: false },
  { label: 'Inbox', path: '/inbox', icon: Inbox, available: false },
  { label: 'AI Agents', path: '/ai-agents', icon: Bot, available: false },
  { label: 'Appointments', path: '/appointments', icon: CalendarDays, available: false },
  { label: 'Approval Center', path: '/approvals', icon: ShieldCheck, available: false },
  { label: 'Analytics', path: '/analytics', icon: ChartNoAxesCombined, available: false },
  { label: 'Settings', path: '/settings', icon: Settings, available: true },
];
