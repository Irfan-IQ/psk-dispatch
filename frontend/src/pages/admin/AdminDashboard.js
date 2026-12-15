import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { CHANNEL_META } from '@/types';
import { PageHeader, StatCard, LoadingBlock, EmptyState } from '@/components/ui';
import { MessageCircle, ShoppingBag, Globe, MapPin, Package, Clock } from 'lucide-react';
import { formatDateTime, num, todayISO, formatDay } from '@/lib/format';
const ICONS = {
    WHATSAPP: MessageCircle,
    SHOPIFY: ShoppingBag,
    WEBSITE: Globe,
    LOCAL: MapPin,
};
export default function AdminDashboard() {
    const today = todayISO();
    const { data, isLoading } = useQuery({
        queryKey: ['admin-dashboard', today],
        queryFn: () => api(`/dashboard/admin?date=${today}`),
        refetchInterval: 30_000,
    });
    if (isLoading || !data)
        return _jsx(LoadingBlock, {});
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: "Today's Dispatches", subtitle: formatDay(today) }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6", children: Object.keys(CHANNEL_META).map((ch) => {
                    const meta = CHANNEL_META[ch];
                    const Icon = ICONS[ch];
                    const stat = data.channels[ch];
                    return (_jsx(Link, { to: `/admin/dispatch/${meta.slug}`, className: "card p-5 hover:shadow-md transition-shadow block group", children: _jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 mb-2", children: [_jsx("div", { className: `h-9 w-9 rounded-lg ${meta.accent} text-white grid place-items-center`, children: _jsx(Icon, { size: 18 }) }), _jsx("p", { className: "font-semibold text-slate-900", children: meta.label })] }), _jsx("p", { className: "text-3xl font-bold text-slate-900", children: num(stat.quantity) }), _jsxs("p", { className: "text-xs text-slate-500 mt-1", children: [stat.entries, " ", stat.entries === 1 ? 'entry' : 'entries', " today"] })] }), _jsx("div", { className: "text-xs font-medium text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity", children: "Open \u2192" })] }) }, ch));
                }) }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6", children: [_jsx(StatCard, { label: "Total units today", value: num(data.total.quantity), sub: `${data.total.entries} ${data.total.entries === 1 ? 'entry' : 'entries'}`, icon: _jsx(Package, { size: 18 }), accent: "bg-brand-800" }), _jsx(StatCard, { label: "Top channel today", value: topChannel(data.channels), icon: _jsx(Clock, { size: 18 }), accent: "bg-emerald-600" }), _jsx(StatCard, { label: "Channels used", value: Object.values(data.channels).filter((c) => c.quantity > 0).length, sub: "out of 4", icon: _jsx(Globe, { size: 18 }), accent: "bg-amber-500" })] }), _jsxs("div", { className: "card", children: [_jsxs("div", { className: "p-5 border-b border-slate-200", children: [_jsx("h2", { className: "text-lg font-semibold text-slate-900", children: "Recent entries" }), _jsx("p", { className: "text-xs text-slate-500 mt-0.5", children: "Latest 10 dispatches for today" })] }), data.recent.length === 0 ? (_jsx(EmptyState, { title: "No dispatches yet today", hint: "Open a channel above to add one." })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "table-base", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Time" }), _jsx("th", { children: "Product" }), _jsx("th", { className: "text-right", children: "Quantity" }), _jsx("th", { children: "Channel" }), _jsx("th", { children: "By" })] }) }), _jsx("tbody", { children: data.recent.map((e) => (_jsxs("tr", { children: [_jsx("td", { className: "text-slate-500", children: formatDateTime(e.createdAt) }), _jsx("td", { className: "font-medium", children: e.product.name }), _jsxs("td", { className: "text-right font-semibold", children: [num(e.quantity), " ", e.product.unit] }), _jsx("td", { children: _jsx("span", { className: `badge text-white ${CHANNEL_META[e.channel].accent}`, children: CHANNEL_META[e.channel].label }) }), _jsx("td", { className: "text-slate-500", children: e.createdBy.name })] }, e.id))) })] }) }))] })] }));
}
function topChannel(ch) {
    const entries = Object.entries(ch).sort((a, b) => b[1].quantity - a[1].quantity);
    if (!entries[0] || entries[0][1].quantity === 0)
        return '—';
    return CHANNEL_META[entries[0][0]].label;
}
