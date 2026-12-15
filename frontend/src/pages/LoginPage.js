import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { Navigate, useLocation } from 'react-router-dom';
import { ChefHat, LogIn } from 'lucide-react';
export default function LoginPage() {
    const { user, login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [err, setErr] = useState(null);
    const [loading, setLoading] = useState(false);
    const loc = useLocation();
    if (user) {
        const target = user.role === 'HEAD_MONITOR' ? '/monitor' : '/admin';
        return _jsx(Navigate, { to: loc.state?.from ?? target, replace: true });
    }
    async function onSubmit(e) {
        e.preventDefault();
        setErr(null);
        setLoading(true);
        try {
            await login(username.trim(), password);
        }
        catch (e) {
            setErr(e.message || 'Login failed');
        }
        finally {
            setLoading(false);
        }
    }
    return (_jsx("div", { className: "min-h-screen grid place-items-center bg-gradient-to-br from-slate-100 via-white to-amber-50 p-4", children: _jsxs("div", { className: "w-full max-w-md", children: [_jsxs("div", { className: "flex items-center gap-3 mb-6 justify-center", children: [_jsx("div", { className: "h-12 w-12 rounded-xl bg-brand-800 text-white grid place-items-center", children: _jsx(ChefHat, { size: 24 }) }), _jsxs("div", { children: [_jsx("h1", { className: "text-xl font-bold text-slate-900", children: "Papa's Kitchen" }), _jsx("p", { className: "text-xs text-slate-500", children: "Dispatch Management" })] })] }), _jsxs("form", { onSubmit: onSubmit, className: "card p-6 space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Username" }), _jsx("input", { className: "input", autoComplete: "username", value: username, onChange: (e) => setUsername(e.target.value), required: true, autoFocus: true })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Password" }), _jsx("input", { className: "input", type: "password", autoComplete: "current-password", value: password, onChange: (e) => setPassword(e.target.value), required: true })] }), err && _jsx("div", { className: "text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2", children: err }), _jsxs("button", { type: "submit", className: "btn-primary w-full", disabled: loading, children: [_jsx(LogIn, { size: 16 }), loading ? 'Signing in...' : 'Sign in'] })] }), _jsx("p", { className: "text-center text-xs text-slate-500 mt-4", children: "For authorized staff only" })] }) }));
}
