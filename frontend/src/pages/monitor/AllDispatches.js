import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CHANNELS, CHANNEL_META } from '@/types';
import { PageHeader, LoadingBlock, EmptyState, Alert } from '@/components/ui';
import { formatDateTime, formatDay, num } from '@/lib/format';
import { Edit3, Trash2 } from 'lucide-react';
export default function AllDispatches() {
    const qc = useQueryClient();
    const [date, setDate] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [channel, setChannel] = useState('');
    const [productId, setProductId] = useState('');
    const [page, setPage] = useState(1);
    const [editing, setEditing] = useState(null);
    const [err, setErr] = useState(null);
    const productsQ = useQuery({
        queryKey: ['products', 'all-filter2'],
        queryFn: () => api('/products?includeInactive=true'),
    });
    const params = new URLSearchParams();
    if (date)
        params.set('date', date);
    if (startDate)
        params.set('startDate', startDate);
    if (endDate)
        params.set('endDate', endDate);
    if (channel)
        params.set('channel', channel);
    if (productId)
        params.set('productId', productId);
    params.set('page', String(page));
    params.set('pageSize', '50');
    const { data, isLoading } = useQuery({
        queryKey: ['all-dispatches', params.toString()],
        queryFn: () => api(`/dispatch?${params.toString()}`),
    });
    const deleteMut = useMutation({
        mutationFn: (id) => api(`/dispatch/${id}`, { method: 'DELETE' }),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['all-dispatches'] }),
    });
    const updateMut = useMutation({
        mutationFn: ({ id, body }) => api(`/dispatch/${id}`, { method: 'PUT', body }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['all-dispatches'] });
            setEditing(null);
        },
        onError: (e) => setErr(e.message),
    });
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: "All Dispatches", subtitle: "Inspect, edit or remove records" }), _jsxs("div", { className: "card p-4 mb-4 grid grid-cols-1 md:grid-cols-5 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Specific date" }), _jsx("input", { type: "date", className: "input", value: date, onChange: (e) => { setDate(e.target.value); setStartDate(''); setEndDate(''); setPage(1); } })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "From" }), _jsx("input", { type: "date", className: "input", value: startDate, onChange: (e) => { setStartDate(e.target.value); setDate(''); setPage(1); } })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "To" }), _jsx("input", { type: "date", className: "input", value: endDate, onChange: (e) => { setEndDate(e.target.value); setDate(''); setPage(1); } })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Channel" }), _jsxs("select", { className: "input", value: channel, onChange: (e) => { setChannel(e.target.value); setPage(1); }, children: [_jsx("option", { value: "", children: "All channels" }), CHANNELS.map((c) => (_jsx("option", { value: c, children: CHANNEL_META[c].label }, c)))] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Product" }), _jsxs("select", { className: "input", value: productId, onChange: (e) => { setProductId(e.target.value); setPage(1); }, children: [_jsx("option", { value: "", children: "All products" }), productsQ.data?.products.map((p) => (_jsx("option", { value: p.id, children: p.name }, p.id)))] })] })] }), isLoading ? (_jsx(LoadingBlock, {})) : !data?.entries.length ? (_jsx(EmptyState, { title: "No records match filters" })) : (_jsxs("div", { className: "card overflow-hidden", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "table-base", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Dispatch Date" }), _jsx("th", { children: "Product" }), _jsx("th", { className: "text-right", children: "Quantity" }), _jsx("th", { children: "Channel" }), _jsx("th", { children: "Recorded By" }), _jsx("th", { children: "Created" }), _jsx("th", { children: "Last Modified" }), _jsx("th", {})] }) }), _jsx("tbody", { children: data.entries.map((e) => (_jsxs("tr", { children: [_jsx("td", { children: formatDay(e.dispatchDate) }), _jsx("td", { className: "font-medium", children: e.product.name }), _jsxs("td", { className: "text-right font-semibold", children: [num(e.quantity), " ", e.product.unit] }), _jsx("td", { children: _jsx("span", { className: `badge text-white ${CHANNEL_META[e.channel].accent}`, children: CHANNEL_META[e.channel].label }) }), _jsx("td", { className: "text-slate-500", children: e.createdBy.name }), _jsx("td", { className: "text-slate-500 text-xs", children: formatDateTime(e.createdAt) }), _jsx("td", { className: "text-slate-500 text-xs", children: formatDateTime(e.updatedAt) }), _jsxs("td", { className: "whitespace-nowrap", children: [_jsx("button", { className: "text-slate-400 hover:text-brand-700 p-1", onClick: () => { setErr(null); setEditing(e); }, children: _jsx(Edit3, { size: 14 }) }), _jsx("button", { className: "text-slate-400 hover:text-red-600 p-1", onClick: () => confirm('Delete this record?') && deleteMut.mutate(e.id), children: _jsx(Trash2, { size: 14 }) })] })] }, e.id))) })] }) }), _jsxs("div", { className: "flex items-center justify-between p-3 border-t border-slate-200 text-sm", children: [_jsxs("span", { className: "text-slate-500", children: [data.pagination.total, " records \u00B7 page ", data.pagination.page, " of ", data.pagination.pages] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { className: "btn-secondary px-3 py-1", disabled: page <= 1, onClick: () => setPage((p) => p - 1), children: "Previous" }), _jsx("button", { className: "btn-secondary px-3 py-1", disabled: page >= data.pagination.pages, onClick: () => setPage((p) => p + 1), children: "Next" })] })] })] })), editing && (_jsx(EditModal, { entry: editing, products: productsQ.data?.products ?? [], err: err, pending: updateMut.isPending, onClose: () => setEditing(null), onSave: (body) => updateMut.mutate({ id: editing.id, body }) }))] }));
}
function EditModal({ entry, products, err, pending, onClose, onSave, }) {
    const [productId, setProductId] = useState(entry.productId);
    const [quantity, setQuantity] = useState(String(entry.quantity));
    const [channel, setChannel] = useState(entry.channel);
    const [dispatchDate, setDispatchDate] = useState(entry.dispatchDate.slice(0, 10));
    return (_jsx("div", { className: "fixed inset-0 bg-black/50 z-50 grid place-items-center p-4", onClick: onClose, children: _jsxs("form", { className: "card max-w-md w-full p-5 space-y-3", onClick: (e) => e.stopPropagation(), onSubmit: (e) => {
                e.preventDefault();
                const q = Number(quantity);
                if (!Number.isInteger(q) || q <= 0)
                    return;
                onSave({ productId, quantity: q, channel, dispatchDate });
            }, children: [_jsx("h2", { className: "text-lg font-semibold", children: "Edit dispatch entry" }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Date" }), _jsx("input", { type: "date", className: "input", value: dispatchDate, onChange: (e) => setDispatchDate(e.target.value) })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Product" }), _jsx("select", { className: "input", value: productId, onChange: (e) => setProductId(e.target.value), children: products.map((p) => (_jsx("option", { value: p.id, children: p.name }, p.id))) })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Channel" }), _jsx("select", { className: "input", value: channel, onChange: (e) => setChannel(e.target.value), children: CHANNELS.map((c) => (_jsx("option", { value: c, children: CHANNEL_META[c].label }, c))) })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Quantity" }), _jsx("input", { type: "number", min: 1, className: "input", value: quantity, onChange: (e) => setQuantity(e.target.value) })] }), err && _jsx(Alert, { type: "error", children: err }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx("button", { type: "button", className: "btn-secondary", onClick: onClose, children: "Cancel" }), _jsx("button", { type: "submit", className: "btn-primary", disabled: pending, children: "Save" })] })] }) }));
}
