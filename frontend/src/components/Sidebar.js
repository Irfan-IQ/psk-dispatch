import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, MessageCircle, ShoppingBag, Globe, MapPin, History, Package, Settings, LogOut, Users, ScrollText, CalendarDays, CalendarRange, CalendarClock, ChefHat, Menu, X, } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import clsx from 'clsx';
const ADMIN_ITEMS = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/dispatch/whatsapp', label: 'WhatsApp', icon: MessageCircle },
    { to: '/admin/dispatch/shopify', label: 'Shopify', icon: ShoppingBag },
    { to: '/admin/dispatch/website', label: 'Official Website', icon: Globe },
    { to: '/admin/dispatch/local', label: 'Local Orders', icon: MapPin },
    { to: '/admin/history', label: 'Dispatch History', icon: History },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
];
const MONITOR_ITEMS = [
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
export function Sidebar({ role }) {
    const items = role === 'ADMIN' ? ADMIN_ITEMS : MONITOR_ITEMS;
    const { user, logout } = useAuth();
    const nav = useNavigate();
    const [open, setOpen] = useState(false);
    const handleLogout = async () => {
        await logout();
        nav('/login', { replace: true });
    };
    return (_jsxs(_Fragment, { children: [_jsx("button", { className: "lg:hidden fixed top-3 left-3 z-40 h-10 w-10 rounded-lg bg-brand-800 text-white grid place-items-center shadow-md", onClick: () => setOpen(true), "aria-label": "Open menu", children: _jsx(Menu, { size: 20 }) }), open && _jsx("div", { className: "fixed inset-0 bg-black/40 z-40 lg:hidden", onClick: () => setOpen(false) }), _jsxs("aside", { className: clsx('fixed lg:static top-0 left-0 z-50 h-full w-64 bg-brand-900 text-slate-200 flex flex-col transition-transform', open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'), children: [_jsxs("div", { className: "flex items-center justify-between p-5 border-b border-brand-800", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "h-9 w-9 rounded-lg bg-amber-500 text-brand-900 grid place-items-center", children: _jsx(ChefHat, { size: 20 }) }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-white leading-tight", children: "Papa's Kitchen" }), _jsx("p", { className: "text-[11px] text-slate-400 uppercase tracking-wider", children: role === 'HEAD_MONITOR' ? 'Head Monitor' : 'Admin' })] })] }), _jsx("button", { className: "lg:hidden text-slate-300", onClick: () => setOpen(false), "aria-label": "Close", children: _jsx(X, { size: 20 }) })] }), _jsx("nav", { className: "flex-1 overflow-y-auto p-3 space-y-1", children: items.map((it) => (_jsxs(NavLink, { to: it.to, end: it.end, onClick: () => setOpen(false), className: ({ isActive }) => clsx('flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors', isActive
                                ? 'bg-brand-700 text-white'
                                : 'text-slate-300 hover:bg-brand-800 hover:text-white'), children: [_jsx(it.icon, { size: 18 }), _jsx("span", { children: it.label })] }, it.to))) }), _jsxs("div", { className: "p-3 border-t border-brand-800", children: [_jsxs("div", { className: "px-3 py-2 mb-2 text-xs", children: [_jsx("p", { className: "text-white font-medium truncate", children: user?.name }), _jsxs("p", { className: "text-slate-400 truncate", children: ["@", user?.username] })] }), _jsxs("button", { onClick: handleLogout, className: "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-red-600 hover:text-white transition-colors", children: [_jsx(LogOut, { size: 16 }), " Logout"] })] })] })] }));
}
