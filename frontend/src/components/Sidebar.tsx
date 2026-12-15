import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageCircle,
  ShoppingBag,
  Globe,
  MapPin,
  History,
  Package,
  Settings,
  LogOut,
  Users,
  ScrollText,
  CalendarDays,
  CalendarRange,
  CalendarClock,
  ChefHat,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import clsx from 'clsx';

interface Item {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const ADMIN_ITEMS: Item[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/dispatch/whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { to: '/admin/dispatch/shopify', label: 'Shopify', icon: ShoppingBag },
  { to: '/admin/dispatch/website', label: 'Official Website', icon: Globe },
  { to: '/admin/dispatch/local', label: 'Local Orders', icon: MapPin },
  { to: '/admin/history', label: 'Dispatch History', icon: History },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const MONITOR_ITEMS: Item[] = [
  { to: '/monitor', label: 'Business Overview', icon: LayoutDashboard, end: true },
  { to: '/monitor/products', label: 'Products', icon: Package },
  { to: '/monitor/dispatches', label: 'All Dispatches', icon: History },
  { to: '/monitor/reports/daily', label: 'Daily Reports', icon: CalendarDays },
  { to: '/monitor/reports/monthly', label: 'Monthly Reports', icon: CalendarRange },
  { to: '/monitor/reports/custom', label: 'Custom Reports', icon: CalendarClock },
  { to: '/monitor/admins', label: 'Administrators', icon: Users },
  { to: '/monitor/audit', label: 'Audit Logs', icon: ScrollText },
  { to: '/monitor/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ role }: { role: 'ADMIN' | 'HEAD_MONITOR' }) {
  const items = role === 'ADMIN' ? ADMIN_ITEMS : MONITOR_ITEMS;
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    nav('/login', { replace: true });
  };

  return (
    <>
      <button
        className="lg:hidden fixed top-3 left-3 z-40 h-10 w-10 rounded-lg bg-brand-800 text-white grid place-items-center shadow-md"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>
      {open && <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside
        className={clsx(
          'fixed lg:static top-0 left-0 z-50 h-full w-64 bg-brand-900 text-slate-200 flex flex-col transition-transform',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex items-center justify-between p-5 border-b border-brand-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-amber-500 text-brand-900 grid place-items-center">
              <ChefHat size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-white leading-tight">Papa's Kitchen</p>
              <p className="text-[11px] text-slate-400 uppercase tracking-wider">
                {role === 'HEAD_MONITOR' ? 'Head Monitor' : 'Admin'}
              </p>
            </div>
          </div>
          <button className="lg:hidden text-slate-300" onClick={() => setOpen(false)} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                  isActive
                    ? 'bg-brand-700 text-white'
                    : 'text-slate-300 hover:bg-brand-800 hover:text-white',
                )
              }
            >
              <it.icon size={18} />
              <span>{it.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-brand-800">
          <div className="px-3 py-2 mb-2 text-xs">
            <p className="text-white font-medium truncate">{user?.name}</p>
            <p className="text-slate-400 truncate">@{user?.username}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-red-600 hover:text-white transition-colors"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
