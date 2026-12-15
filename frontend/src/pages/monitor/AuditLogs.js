import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader, LoadingBlock, EmptyState } from '@/components/ui';
import { formatDateTime } from '@/lib/format';
export default function AuditLogs() {
    const [entityType, setEntityType] = useState('');
    const [action, setAction] = useState('');
    const [page, setPage] = useState(1);
    const p = new URLSearchParams();
    if (entityType)
        p.set('entityType', entityType);
    if (action)
        p.set('action', action);
    p.set('page', String(page));
    p.set('pageSize', '50');
    const { data, isLoading } = useQuery({
        queryKey: ['audit', p.toString()],
        queryFn: () => api(`/audit?${p.toString()}`),
    });
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: "Audit Logs", subtitle: "Track changes made across the system" }), _jsxs("div", { className: "card p-4 mb-4 grid grid-cols-1 md:grid-cols-3 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Entity" }), _jsxs("select", { className: "input", value: entityType, onChange: (e) => { setEntityType(e.target.value); setPage(1); }, children: [_jsx("option", { value: "", children: "All" }), _jsx("option", { value: "DispatchEntry", children: "Dispatch" }), _jsx("option", { value: "Product", children: "Product" }), _jsx("option", { value: "User", children: "User" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Action" }), _jsxs("select", { className: "input", value: action, onChange: (e) => { setAction(e.target.value); setPage(1); }, children: [_jsx("option", { value: "", children: "All" }), _jsx("option", { value: "CREATE", children: "Create" }), _jsx("option", { value: "UPDATE", children: "Update" }), _jsx("option", { value: "DELETE", children: "Delete" }), _jsx("option", { value: "ACTIVATE", children: "Activate" }), _jsx("option", { value: "DEACTIVATE", children: "Deactivate" }), _jsx("option", { value: "PASSWORD_CHANGE", children: "Password change" })] })] })] }), isLoading ? (_jsx(LoadingBlock, {})) : !data?.logs.length ? (_jsx(EmptyState, { title: "No audit entries" })) : (_jsxs("div", { className: "card overflow-x-auto", children: [_jsxs("table", { className: "table-base", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "When" }), _jsx("th", { children: "User" }), _jsx("th", { children: "Entity" }), _jsx("th", { children: "Action" }), _jsx("th", { children: "Details" })] }) }), _jsx("tbody", { children: data.logs.map((l) => (_jsxs("tr", { children: [_jsx("td", { className: "text-slate-500 whitespace-nowrap", children: formatDateTime(l.createdAt) }), _jsxs("td", { children: [_jsx("span", { className: "font-medium", children: l.user.name }), _jsxs("span", { className: "text-slate-400 text-xs ml-1", children: ["@", l.user.username] })] }), _jsxs("td", { children: [_jsx("span", { className: "badge bg-slate-100 text-slate-700", children: l.entityType }), _jsx("p", { className: "text-[11px] text-slate-400 mt-0.5 truncate max-w-[180px]", children: l.entityId })] }), _jsx("td", { children: _jsx("span", { className: "badge bg-blue-100 text-blue-700", children: l.action }) }), _jsx("td", { className: "max-w-xl", children: _jsx(ChangePreview, { oldVal: l.oldValues, newVal: l.newValues }) })] }, l.id))) })] }), _jsxs("div", { className: "flex items-center justify-between p-3 border-t border-slate-200 text-sm", children: [_jsxs("span", { className: "text-slate-500", children: [data.pagination.total, " entries \u00B7 page ", data.pagination.page, " of ", data.pagination.pages] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { className: "btn-secondary px-3 py-1", disabled: page <= 1, onClick: () => setPage((p) => p - 1), children: "Previous" }), _jsx("button", { className: "btn-secondary px-3 py-1", disabled: page >= data.pagination.pages, onClick: () => setPage((p) => p + 1), children: "Next" })] })] })] }))] }));
}
function ChangePreview({ oldVal, newVal }) {
    if (!oldVal && !newVal)
        return _jsx("span", { className: "text-slate-400 text-xs", children: "\u2014" });
    const text = JSON.stringify(newVal ?? oldVal);
    return _jsxs("code", { className: "text-[11px] text-slate-500 break-all", children: [text.slice(0, 200), text.length > 200 ? '…' : ''] });
}
