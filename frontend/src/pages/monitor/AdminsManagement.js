import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader, LoadingBlock, Alert } from '@/components/ui';
import { Plus, Edit3 } from 'lucide-react';
import { formatDateTime } from '@/lib/format';
export default function AdminsManagement() {
    const qc = useQueryClient();
    const [open, setOpen] = useState(null);
    const [err, setErr] = useState(null);
    const { data, isLoading } = useQuery({
        queryKey: ['users'],
        queryFn: () => api('/users'),
    });
    const createMut = useMutation({
        mutationFn: (body) => api('/users', { method: 'POST', body }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['users'] });
            setOpen(null);
        },
        onError: (e) => setErr(e.message),
    });
    const updateMut = useMutation({
        mutationFn: ({ id, ...body }) => api(`/users/${id}`, { method: 'PUT', body }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['users'] });
            setOpen(null);
        },
        onError: (e) => setErr(e.message),
    });
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: "Administrators", subtitle: "Manage users of the dispatch system", actions: _jsxs("button", { className: "btn-primary", onClick: () => {
                        setErr(null);
                        setOpen('create');
                    }, children: [_jsx(Plus, { size: 16 }), " Add User"] }) }), isLoading ? (_jsx(LoadingBlock, {})) : (_jsx("div", { className: "card overflow-x-auto", children: _jsxs("table", { className: "table-base", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Name" }), _jsx("th", { children: "Username" }), _jsx("th", { children: "Role" }), _jsx("th", { children: "Status" }), _jsx("th", { children: "Created" }), _jsx("th", {})] }) }), _jsx("tbody", { children: data?.users.map((u) => (_jsxs("tr", { children: [_jsx("td", { className: "font-medium", children: u.name }), _jsxs("td", { className: "text-slate-600", children: ["@", u.username] }), _jsx("td", { children: _jsx("span", { className: `badge ${u.role === 'HEAD_MONITOR' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`, children: u.role === 'HEAD_MONITOR' ? 'Head Monitor' : 'Admin' }) }), _jsx("td", { children: u.isActive ? (_jsx("span", { className: "badge bg-emerald-100 text-emerald-700", children: "Active" })) : (_jsx("span", { className: "badge bg-slate-100 text-slate-500", children: "Inactive" })) }), _jsx("td", { className: "text-slate-500", children: formatDateTime(u.createdAt) }), _jsx("td", { className: "text-right", children: _jsx("button", { className: "text-slate-400 hover:text-brand-700 p-1", onClick: () => {
                                                setErr(null);
                                                setOpen({ edit: u });
                                            }, children: _jsx(Edit3, { size: 14 }) }) })] }, u.id))) })] }) })), open === 'create' && (_jsx(UserModal, { title: "Add User", onClose: () => setOpen(null), err: err, onSubmit: (data) => createMut.mutate(data), pending: createMut.isPending })), open && typeof open === 'object' && 'edit' in open && (_jsx(UserModal, { title: "Edit User", initial: open.edit, onClose: () => setOpen(null), err: err, onSubmit: (data) => updateMut.mutate({ id: open.edit.id, ...data }), pending: updateMut.isPending, isEdit: true }))] }));
}
function UserModal({ title, initial, onClose, onSubmit, pending, err, isEdit, }) {
    const [name, setName] = useState(initial?.name ?? '');
    const [username, setUsername] = useState(initial?.username ?? '');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState(initial?.role ?? 'ADMIN');
    const [isActive, setIsActive] = useState(initial?.isActive ?? true);
    function submit(e) {
        e.preventDefault();
        const payload = {
            name: name.trim(),
            username: username.toLowerCase().trim(),
            password,
            role,
        };
        if (isEdit)
            payload.isActive = isActive;
        if (isEdit && !password) {
            onSubmit({ name: payload.name, username: payload.username, password: '', role: payload.role, isActive });
        }
        else {
            onSubmit(payload);
        }
    }
    return (_jsx("div", { className: "fixed inset-0 bg-black/50 z-50 grid place-items-center p-4", onClick: onClose, children: _jsxs("form", { className: "card max-w-md w-full p-5 space-y-3", onClick: (e) => e.stopPropagation(), onSubmit: submit, children: [_jsx("h2", { className: "text-lg font-semibold", children: title }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Name" }), _jsx("input", { className: "input", value: name, onChange: (e) => setName(e.target.value), required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Username" }), _jsx("input", { className: "input", value: username, onChange: (e) => setUsername(e.target.value), required: true, disabled: isEdit, pattern: "[a-z0-9_.-]+" })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: isEdit ? 'New password (optional)' : 'Password' }), _jsx("input", { className: "input", type: "password", value: password, onChange: (e) => setPassword(e.target.value), required: !isEdit, minLength: isEdit ? 0 : 8 })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Role" }), _jsxs("select", { className: "input", value: role, onChange: (e) => setRole(e.target.value), children: [_jsx("option", { value: "ADMIN", children: "Admin" }), _jsx("option", { value: "HEAD_MONITOR", children: "Head Monitor" })] })] }), isEdit && (_jsxs("label", { className: "flex items-center gap-2 text-sm", children: [_jsx("input", { type: "checkbox", checked: isActive, onChange: (e) => setIsActive(e.target.checked) }), "Active"] })), err && _jsx(Alert, { type: "error", children: err }), _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx("button", { type: "button", className: "btn-secondary", onClick: onClose, children: "Cancel" }), _jsx("button", { type: "submit", className: "btn-primary", disabled: pending, children: "Save" })] })] }) }));
}
