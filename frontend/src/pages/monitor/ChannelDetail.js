import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { api, API_URL } from '@/lib/api';
import { PageHeader, StatCard, LoadingBlock, EmptyState } from '@/components/ui';
import { CHANNEL_META } from '@/types';
import { ArrowLeft, Download, Boxes } from 'lucide-react';
import { formatDay, num, todayISO } from '@/lib/format';
const slugToChannel = {
    whatsapp: 'WHATSAPP',
    shopify: 'SHOPIFY',
    website: 'WEBSITE',
    local: 'LOCAL',
};
export default function ChannelDetail() {
    const { channel: slug } = useParams();
    const channel = slug ? slugToChannel[slug] : undefined;
    const [startDate, setStartDate] = useState(dayjs().subtract(29, 'day').format('YYYY-MM-DD'));
    const [endDate, setEndDate] = useState(todayISO());
    const { data, isLoading } = useQuery({
        queryKey: ['channel-report', channel, startDate, endDate],
        queryFn: () => api(`/reports/channel/${channel}?startDate=${startDate}&endDate=${endDate}`),
        enabled: Boolean(channel),
    });
    if (!channel)
        return _jsx(EmptyState, { title: "Unknown channel" });
    const meta = CHANNEL_META[channel];
    const exportUrl = `${API_URL}/reports/export?type=channel&channel=${channel}&startDate=${startDate}&endDate=${endDate}`;
    return (_jsxs("div", { children: [_jsx("div", { className: "mb-3", children: _jsxs(Link, { to: "/monitor", className: "text-sm text-slate-500 hover:text-brand-700 inline-flex items-center gap-1", children: [_jsx(ArrowLeft, { size: 14 }), " Overview"] }) }), _jsx(PageHeader, { title: meta.label, subtitle: "Channel analytics", actions: _jsxs(_Fragment, { children: [_jsx("input", { type: "date", className: "input", value: startDate, max: endDate, onChange: (e) => setStartDate(e.target.value) }), _jsx("input", { type: "date", className: "input", value: endDate, max: todayISO(), min: startDate, onChange: (e) => setEndDate(e.target.value) }), _jsxs("a", { href: exportUrl, className: "btn-secondary", target: "_blank", rel: "noreferrer", children: [_jsx(Download, { size: 16 }), " Export"] })] }) }), isLoading || !data ? (_jsx(LoadingBlock, {})) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6", children: [_jsx(StatCard, { label: `${meta.label} total`, value: num(data.total.quantity), accent: meta.accent, icon: _jsx(Boxes, { size: 18 }) }), _jsx(StatCard, { label: "Entries", value: data.total.entries }), _jsx(StatCard, { label: "Products dispatched", value: data.products.length })] }), _jsxs("div", { className: "card mb-6", children: [_jsx("div", { className: "p-5 border-b border-slate-200", children: _jsx("h2", { className: "font-semibold", children: "Daily trend" }) }), _jsx("div", { className: "p-3 h-64", children: data.trend.length === 0 ? (_jsx(EmptyState, { title: "No activity in this period" })) : (_jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(LineChart, { data: data.trend.map((t) => ({ ...t, label: dayjs(t.date).format('DD MMM') })), children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#e2e8f0", vertical: false }), _jsx(XAxis, { dataKey: "label", stroke: "#94a3b8", fontSize: 11 }), _jsx(YAxis, { stroke: "#94a3b8", fontSize: 11 }), _jsx(Tooltip, { contentStyle: { borderRadius: 8, border: '1px solid #e2e8f0' } }), _jsx(Line, { type: "monotone", dataKey: "quantity", stroke: meta.color, strokeWidth: 2, dot: { r: 3 } })] }) })) })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6", children: [_jsxs("div", { className: "card", children: [_jsx("div", { className: "p-5 border-b border-slate-200", children: _jsx("h2", { className: "font-semibold", children: "Product quantities" }) }), data.products.length === 0 ? (_jsx(EmptyState, { title: "No activity" })) : (_jsxs("table", { className: "table-base", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Product" }), _jsx("th", { className: "text-right", children: "Quantity" }), _jsx("th", { className: "text-right", children: "Entries" })] }) }), _jsx("tbody", { children: data.products.map((p) => (_jsxs("tr", { children: [_jsx("td", { className: "font-medium", children: p.productName }), _jsx("td", { className: "text-right font-semibold", children: num(p.quantity) }), _jsx("td", { className: "text-right text-slate-500", children: p.entries })] }, p.productId))) })] }))] }), _jsxs("div", { className: "card", children: [_jsx("div", { className: "p-5 border-b border-slate-200", children: _jsx("h2", { className: "font-semibold", children: "Recent entries" }) }), data.entries.length === 0 ? (_jsx(EmptyState, { title: "No entries" })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "table-base", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Date" }), _jsx("th", { children: "Product" }), _jsx("th", { className: "text-right", children: "Qty" })] }) }), _jsx("tbody", { children: data.entries.slice(0, 30).map((e) => (_jsxs("tr", { children: [_jsx("td", { children: formatDay(e.dispatchDate) }), _jsx("td", { className: "font-medium", children: e.product.name }), _jsx("td", { className: "text-right font-semibold", children: num(e.quantity) })] }, e.id))) })] }) }))] })] })] }))] }));
}
