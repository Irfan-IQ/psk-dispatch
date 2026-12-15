import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { PageHeader, StatCard, LoadingBlock, EmptyState } from '@/components/ui';
import { DateSelector, makePeriod } from '@/components/DateSelector';
import { CHANNEL_META } from '@/types';
import { Package, Layers, Boxes, TrendingUp } from 'lucide-react';
import { num } from '@/lib/format';
export default function MonitorOverview() {
    const [period, setPeriod] = useState(makePeriod('today'));
    const params = useMemo(() => {
        const p = new URLSearchParams();
        if (period.date)
            p.set('date', period.date);
        if (period.startDate)
            p.set('startDate', period.startDate);
        if (period.endDate)
            p.set('endDate', period.endDate);
        return p.toString();
    }, [period]);
    const { data, isLoading } = useQuery({
        queryKey: ['monitor', params],
        queryFn: () => api(`/dashboard/monitor?${params}`),
    });
    const totalQty = data?.total.quantity ?? 0;
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: "Business Overview", subtitle: "Dispatch activity across all channels" }), _jsx(DateSelector, { value: period, onChange: setPeriod }), isLoading || !data ? (_jsx(LoadingBlock, {})) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6", children: [_jsx(StatCard, { label: "Total units", value: num(totalQty), sub: `${data.total.entries} entries`, icon: _jsx(Boxes, { size: 18 }), accent: "bg-brand-800" }), _jsx(StatCard, { label: "Products dispatched", value: data.productsCount, icon: _jsx(Package, { size: 18 }), accent: "bg-emerald-600" }), _jsx(StatCard, { label: "Channels used", value: `${data.channelsUsed}/4`, icon: _jsx(Layers, { size: 18 }), accent: "bg-blue-600" }), _jsx(StatCard, { label: "Avg per entry", value: data.total.entries ? Math.round(totalQty / data.total.entries) : 0, icon: _jsx(TrendingUp, { size: 18 }), accent: "bg-amber-500" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6", children: [_jsxs("div", { className: "card", children: [_jsx("div", { className: "p-5 border-b border-slate-200", children: _jsx("h2", { className: "font-semibold", children: "Channel breakdown" }) }), _jsx("div", { className: "p-5 space-y-3", children: Object.keys(CHANNEL_META).map((ch) => {
                                            const meta = CHANNEL_META[ch];
                                            const stat = data.channels[ch];
                                            const pct = totalQty ? Math.round((stat.quantity / totalQty) * 100) : 0;
                                            return (_jsxs(Link, { to: `/monitor/channels/${meta.slug}`, className: "block hover:bg-slate-50 rounded-lg p-2 -m-2 transition-colors", children: [_jsxs("div", { className: "flex items-center justify-between mb-1", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: `h-3 w-3 rounded-sm ${meta.accent}` }), _jsx("span", { className: "text-sm font-medium", children: meta.label })] }), _jsxs("span", { className: "text-sm font-semibold", children: [num(stat.quantity), " ", _jsxs("span", { className: "text-xs text-slate-500", children: ["(", pct, "%)"] })] })] }), _jsx("div", { className: "h-2 bg-slate-100 rounded-full overflow-hidden", children: _jsx("div", { className: `h-full ${meta.accent}`, style: { width: `${pct}%` } }) })] }, ch));
                                        }) })] }), _jsxs("div", { className: "card", children: [_jsx("div", { className: "p-5 border-b border-slate-200", children: _jsx("h2", { className: "font-semibold", children: "Product breakdown" }) }), data.products.length === 0 ? (_jsx(EmptyState, { title: "No dispatches in this period" })) : (_jsx("div", { className: "divide-y divide-slate-100", children: data.products.slice(0, 10).map((p) => {
                                            const pct = totalQty ? Math.round((p.quantity / totalQty) * 100) : 0;
                                            return (_jsxs(Link, { to: `/monitor/products/${p.productId}`, className: "flex items-center justify-between p-4 hover:bg-slate-50 transition-colors", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium", children: p.productName }), _jsxs("p", { className: "text-xs text-slate-500", children: [p.entries, " entries \u00B7 ", pct, "%"] })] }), _jsxs("p", { className: "text-sm font-semibold", children: [num(p.quantity), " ", _jsx("span", { className: "text-xs text-slate-500", children: p.unit })] })] }, p.productId));
                                        }) }))] })] })] }))] }));
}
