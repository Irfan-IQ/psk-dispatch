import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { api } from '@/lib/api';
import { PageHeader, Alert } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthContext';
export default function SettingsPage() {
    const { user } = useAuth();
    const [cur, setCur] = useState('');
    const [next, setNext] = useState('');
    const [confirm, setConfirm] = useState('');
    const [msg, setMsg] = useState(null);
    const [loading, setLoading] = useState(false);
    async function submit(e) {
        e.preventDefault();
        setMsg(null);
        if (next.length < 8)
            return setMsg({ type: 'error', text: 'Password must be at least 8 characters' });
        if (next !== confirm)
            return setMsg({ type: 'error', text: 'Passwords do not match' });
        setLoading(true);
        try {
            await api('/users/me/password', { method: 'POST', body: { currentPassword: cur, newPassword: next } });
            setMsg({ type: 'success', text: 'Password changed' });
            setCur('');
            setNext('');
            setConfirm('');
        }
        catch (e) {
            setMsg({ type: 'error', text: e.message });
        }
        finally {
            setLoading(false);
        }
    }
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: "Account Settings" }), _jsxs("div", { className: "grid gap-6 md:grid-cols-2", children: [_jsxs("div", { className: "card p-5", children: [_jsx("h2", { className: "font-semibold mb-3", children: "Profile" }), _jsxs("div", { className: "space-y-2 text-sm", children: [_jsxs("div", { children: [_jsx("span", { className: "text-slate-500", children: "Name:" }), " ", _jsx("span", { className: "font-medium", children: user?.name })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-500", children: "Username:" }), " ", _jsxs("span", { className: "font-medium", children: ["@", user?.username] })] }), _jsxs("div", { children: [_jsx("span", { className: "text-slate-500", children: "Role:" }), " ", _jsx("span", { className: "font-medium", children: user?.role === 'HEAD_MONITOR' ? 'Head Monitor' : 'Administrator' })] })] })] }), _jsxs("form", { onSubmit: submit, className: "card p-5 space-y-3", children: [_jsx("h2", { className: "font-semibold mb-1", children: "Change Password" }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Current password" }), _jsx("input", { type: "password", className: "input", value: cur, onChange: (e) => setCur(e.target.value), required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "New password" }), _jsx("input", { type: "password", className: "input", value: next, onChange: (e) => setNext(e.target.value), required: true, minLength: 8 })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Confirm new password" }), _jsx("input", { type: "password", className: "input", value: confirm, onChange: (e) => setConfirm(e.target.value), required: true, minLength: 8 })] }), msg && _jsx(Alert, { type: msg.type, children: msg.text }), _jsx("button", { className: "btn-primary", disabled: loading, children: loading ? 'Saving...' : 'Update password' })] })] })] }));
}
