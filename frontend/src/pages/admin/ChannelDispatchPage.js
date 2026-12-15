import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CHANNEL_META } from '@/types';
import { PageHeader, LoadingBlock, EmptyState, Alert } from '@/components/ui';
import { MessageCircle, ShoppingBag, Globe, MapPin, Plus, Trash2, Edit3 } from 'lucide-react';
import { formatDateTime, num, todayISO, formatDay } from '@/lib/format';
import { useAuth } from '@/features/auth/AuthContext';
const ICONS = {
    WHATSAPP: MessageCircle,
    SHOPIFY: ShoppingBag,
    WEBSITE: Globe,
    LOCAL: MapPin,
};
export default function ChannelDispatchPage({ channel }) {
    const meta = CHANNEL_META[channel];
    const Icon = ICONS[channel];
    const qc = useQueryClient();
    const today = todayISO();
    const [dispatchDate, setDispatchDate] = useState(today);
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [msg, setMsg] = useState(null);
    const { user } = useAuth();
    const productsQ = useQuery({
        queryKey: ['products', 'active'],
        queryFn: () => api('/products'),
    });
    const entriesQ = useQuery({
        queryKey: ['dispatch', channel, dispatchDate],
        queryFn: () => api(`/dispatch?channel=${channel}&date=${dispatchDate}&pageSize=200`),
    });
    const createMut = useMutation({
        mutationFn: (body) => api('/dispatch', { method: 'POST', body }),
        onSuccess: () => {
            setMsg({ type: 'success', text: 'Dispatch recorded' });
            setQuantity('');
            qc.invalidateQueries({ queryKey: ['dispatch', channel, dispatchDate] });
            qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
        },
        onError: (e) => {
            const err = e;
            setMsg({ type: 'error', text: err.message || 'Failed to record' });
        },
    });
    const deleteMut = useMutation({
        mutationFn: (id) => api(`/dispatch/${id}`, { method: 'DELETE' }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['dispatch', channel, dispatchDate] });
            qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
        },
    });
    const editMut = useMutation({
        mutationFn: ({ id, quantity }) => api(`/dispatch/${id}`, { method: 'PUT', body: { quantity } }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['dispatch', channel, dispatchDate] });
        },
    });
    async function onSubmit(e) {
        e.preventDefault();
        setMsg(null);
        const q = Number(quantity);
        if (!productId)
            return setMsg({ type: 'error', text: 'Select a product' });
        if (!Number.isInteger(q) || q <= 0)
            return setMsg({ type: 'error', text: 'Quantity must be positive' });
        createMut.mutate({ productId, quantity: q, channel, dispatchDate });
    }
    const totalQty = entriesQ.data?.entries.reduce((a, b) => a + b.quantity, 0) ?? 0;
    const canModify = (e) => user?.role === 'HEAD_MONITOR' || e.createdBy.id === user?.id;
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: `${meta.label} Dispatch`, subtitle: `Recording for ${formatDay(dispatchDate)}`, actions: _jsx("div", { className: `h-12 w-12 rounded-xl ${meta.accent} text-white grid place-items-center`, children: _jsx(Icon, { size: 22 }) }) }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6", children: [_jsx("div", { className: "lg:col-span-1", children: _jsxs("form", { onSubmit: onSubmit, className: "card p-5 space-y-4", children: [_jsx("h2", { className: "font-semibold text-slate-900", children: "Add Dispatch" }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Date" }), _jsx("input", { type: "date", className: "input", value: dispatchDate, max: today, onChange: (e) => setDispatchDate(e.target.value) })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Product" }), _jsxs("select", { className: "input", value: productId, onChange: (e) => setProductId(e.target.value), children: [_jsx("option", { value: "", children: "Select product..." }), productsQ.data?.products.map((p) => (_jsxs("option", { value: p.id, children: [p.name, " (", p.unit, ")"] }, p.id)))] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Quantity" }), _jsx("input", { type: "number", className: "input", min: 1, step: 1, value: quantity, onChange: (e) => setQuantity(e.target.value), placeholder: "e.g. 5" })] }), msg && _jsx(Alert, { type: msg.type, children: msg.text }), _jsxs("button", { className: "btn-primary w-full", disabled: createMut.isPending, children: [_jsx(Plus, { size: 16 }), " ", createMut.isPending ? 'Saving...' : 'Add Dispatch'] }), _jsxs("p", { className: "text-[11px] text-slate-500", children: ["Channel is ", _jsx("span", { className: "font-semibold", children: meta.label }), ". Every submission creates a separate record."] })] }) }), _jsx("div", { className: "lg:col-span-2", children: _jsxs("div", { className: "card", children: [_jsx("div", { className: "p-5 border-b border-slate-200 flex items-center justify-between", children: _jsxs("div", { children: [_jsxs("h2", { className: "font-semibold text-slate-900", children: ["Entries for ", formatDay(dispatchDate)] }), _jsxs("p", { className: "text-xs text-slate-500 mt-0.5", children: [entriesQ.data?.entries.length ?? 0, " entries \u00B7 total", ' ', _jsx("span", { className: "font-semibold text-slate-700", children: num(totalQty) }), " units"] })] }) }), entriesQ.isLoading ? (_jsx(LoadingBlock, {})) : !entriesQ.data?.entries.length ? (_jsx(EmptyState, { title: "No entries yet", hint: "Use the form to record a dispatch." })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "table-base", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Time" }), _jsx("th", { children: "Product" }), _jsx("th", { className: "text-right", children: "Quantity" }), _jsx("th", { children: "By" }), _jsx("th", {})] }) }), _jsx("tbody", { children: entriesQ.data.entries.map((e) => (_jsx(EntryRow, { entry: e, canEdit: canModify(e), onDelete: () => deleteMut.mutate(e.id), onEdit: (q) => editMut.mutate({ id: e.id, quantity: q }) }, e.id))) })] }) }))] }) })] })] }));
}
function EntryRow({ entry, canEdit, onDelete, onEdit, }) {
    const [editing, setEditing] = useState(false);
    const [val, setVal] = useState(String(entry.quantity));
    return (_jsxs("tr", { children: [_jsx("td", { className: "text-slate-500", children: formatDateTime(entry.createdAt) }), _jsx("td", { className: "font-medium", children: entry.product.name }), _jsx("td", { className: "text-right", children: editing ? (_jsx("input", { type: "number", min: 1, className: "input w-24 text-right inline-block", value: val, onChange: (e) => setVal(e.target.value) })) : (_jsxs("span", { className: "font-semibold", children: [num(entry.quantity), " ", entry.product.unit] })) }), _jsx("td", { className: "text-slate-500", children: entry.createdBy.name }), _jsx("td", { className: "text-right whitespace-nowrap", children: canEdit &&
                    (editing ? (_jsxs("div", { className: "flex gap-1 justify-end", children: [_jsx("button", { className: "btn-primary px-2 py-1 text-xs", onClick: () => {
                                    const q = Number(val);
                                    if (Number.isInteger(q) && q > 0) {
                                        onEdit(q);
                                        setEditing(false);
                                    }
                                }, children: "Save" }), _jsx("button", { className: "btn-secondary px-2 py-1 text-xs", onClick: () => setEditing(false), children: "Cancel" })] })) : (_jsxs("div", { className: "flex gap-1 justify-end", children: [_jsx("button", { className: "text-slate-400 hover:text-brand-700 p-1", onClick: () => setEditing(true), title: "Edit", children: _jsx(Edit3, { size: 14 }) }), _jsx("button", { className: "text-slate-400 hover:text-red-600 p-1", onClick: () => {
                                    if (confirm('Delete this entry?'))
                                        onDelete();
                                }, title: "Delete", children: _jsx(Trash2, { size: 14 }) })] }))) })] }));
}
