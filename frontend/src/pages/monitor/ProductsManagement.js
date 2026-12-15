import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { PageHeader, LoadingBlock, Alert, EmptyState } from '@/components/ui';
import { Plus, Edit3, Search, Package } from 'lucide-react';
const EMPTY_FORM = { id: '', name: '', category: '', unit: 'Packet', description: '', isActive: true };
export default function ProductsManagement() {
    const qc = useQueryClient();
    const [search, setSearch] = useState('');
    const [form, setForm] = useState(EMPTY_FORM);
    const [modal, setModal] = useState(null);
    const [err, setErr] = useState(null);
    const { data, isLoading } = useQuery({
        queryKey: ['products', 'manage', search],
        queryFn: () => api(`/products?includeInactive=true${search ? `&search=${encodeURIComponent(search)}` : ''}`),
    });
    const createMut = useMutation({
        mutationFn: (body) => api('/products', { method: 'POST', body }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['products'] });
            setModal(null);
            setForm(EMPTY_FORM);
            setErr(null);
        },
        onError: (e) => setErr(e.message),
    });
    const updateMut = useMutation({
        mutationFn: ({ id, ...body }) => api(`/products/${id}`, { method: 'PUT', body }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['products'] });
            setModal(null);
            setForm(EMPTY_FORM);
            setErr(null);
        },
        onError: (e) => setErr(e.message),
    });
    const toggleMut = useMutation({
        mutationFn: ({ id, isActive }) => api(`/products/${id}/status`, { method: 'PATCH', body: { isActive } }),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
    });
    function submit(e) {
        e.preventDefault();
        setErr(null);
        const payload = {
            name: form.name.trim(),
            category: form.category.trim() || null,
            unit: form.unit.trim(),
            description: form.description.trim() || null,
            isActive: form.isActive,
        };
        if (!payload.name)
            return setErr('Name is required');
        if (modal === 'create')
            createMut.mutate(payload);
        else
            updateMut.mutate({ ...payload, id: form.id });
    }
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: "Product Management", subtitle: "Only Head Monitor can add, edit, or toggle products", actions: _jsxs("button", { className: "btn-primary", onClick: () => {
                        setForm(EMPTY_FORM);
                        setErr(null);
                        setModal('create');
                    }, children: [_jsx(Plus, { size: 16 }), " Add Product"] }) }), _jsxs("div", { className: "card p-3 mb-4 flex items-center gap-2", children: [_jsx(Search, { size: 16, className: "text-slate-400 ml-2" }), _jsx("input", { className: "input border-0 focus:ring-0", placeholder: "Search products...", value: search, onChange: (e) => setSearch(e.target.value) })] }), isLoading ? (_jsx(LoadingBlock, {})) : !data?.products.length ? (_jsx(EmptyState, { title: "No products", icon: _jsx(Package, { size: 20 }) })) : (_jsx("div", { className: "card overflow-x-auto", children: _jsxs("table", { className: "table-base", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Name" }), _jsx("th", { children: "Category" }), _jsx("th", { children: "Unit" }), _jsx("th", { children: "Status" }), _jsx("th", {})] }) }), _jsx("tbody", { children: data.products.map((p) => (_jsxs("tr", { children: [_jsxs("td", { children: [_jsx(Link, { to: `/monitor/products/${p.id}`, className: "font-medium hover:text-brand-700", children: p.name }), p.description && _jsx("p", { className: "text-xs text-slate-500 mt-0.5", children: p.description })] }), _jsx("td", { className: "text-slate-500", children: p.category ?? '—' }), _jsx("td", { className: "text-slate-600", children: p.unit }), _jsx("td", { children: p.isActive ? (_jsx("span", { className: "badge bg-emerald-100 text-emerald-700", children: "Active" })) : (_jsx("span", { className: "badge bg-slate-100 text-slate-600", children: "Inactive" })) }), _jsxs("td", { className: "text-right whitespace-nowrap", children: [_jsx("button", { className: "text-slate-400 hover:text-brand-700 p-1", onClick: () => {
                                                    setForm({
                                                        id: p.id,
                                                        name: p.name,
                                                        category: p.category ?? '',
                                                        unit: p.unit,
                                                        description: p.description ?? '',
                                                        isActive: p.isActive,
                                                    });
                                                    setErr(null);
                                                    setModal('edit');
                                                }, children: _jsx(Edit3, { size: 14 }) }), _jsx("button", { className: "text-xs text-slate-500 hover:text-slate-800 ml-2", onClick: () => toggleMut.mutate({ id: p.id, isActive: !p.isActive }), children: p.isActive ? 'Deactivate' : 'Activate' })] })] }, p.id))) })] }) })), modal && (_jsx("div", { className: "fixed inset-0 bg-black/50 z-50 grid place-items-center p-4", onClick: () => setModal(null), children: _jsxs("form", { className: "card max-w-md w-full p-5 space-y-3", onClick: (e) => e.stopPropagation(), onSubmit: submit, children: [_jsx("h2", { className: "text-lg font-semibold", children: modal === 'create' ? 'Add Product' : 'Edit Product' }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Name" }), _jsx("input", { className: "input", value: form.name, onChange: (e) => setForm({ ...form, name: e.target.value }), required: true })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Category" }), _jsx("input", { className: "input", value: form.category, onChange: (e) => setForm({ ...form, category: e.target.value }) })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Unit" }), _jsx("input", { className: "input", value: form.unit, onChange: (e) => setForm({ ...form, unit: e.target.value }), required: true })] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Description" }), _jsx("textarea", { className: "input", rows: 2, value: form.description, onChange: (e) => setForm({ ...form, description: e.target.value }) })] }), _jsxs("label", { className: "flex items-center gap-2 text-sm", children: [_jsx("input", { type: "checkbox", checked: form.isActive, onChange: (e) => setForm({ ...form, isActive: e.target.checked }) }), "Active"] }), err && _jsx(Alert, { type: "error", children: err }), _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx("button", { type: "button", className: "btn-secondary", onClick: () => setModal(null), children: "Cancel" }), _jsx("button", { type: "submit", className: "btn-primary", disabled: createMut.isPending || updateMut.isPending, children: "Save" })] })] }) }))] }));
}
