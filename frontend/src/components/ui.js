import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import clsx from 'clsx';
export function PageHeader({ title, subtitle, actions, }) {
    return (_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-slate-900 tracking-tight", children: title }), subtitle && _jsx("p", { className: "text-sm text-slate-500 mt-1", children: subtitle })] }), actions && _jsx("div", { className: "flex gap-2 flex-wrap", children: actions })] }));
}
export function StatCard({ label, value, sub, accent, icon, }) {
    return (_jsx("div", { className: "card p-5", children: _jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase tracking-wider text-slate-500 font-medium", children: label }), _jsx("p", { className: "text-2xl font-bold text-slate-900 mt-2", children: value }), sub && _jsx("p", { className: "text-xs text-slate-500 mt-1", children: sub })] }), icon && (_jsx("div", { className: clsx('h-10 w-10 rounded-lg grid place-items-center text-white', accent ?? 'bg-brand-700'), children: icon }))] }) }));
}
export function EmptyState({ title, hint, icon }) {
    return (_jsxs("div", { className: "card p-10 text-center", children: [icon && _jsx("div", { className: "mx-auto h-12 w-12 rounded-full bg-slate-100 text-slate-400 grid place-items-center mb-3", children: icon }), _jsx("p", { className: "text-slate-700 font-medium", children: title }), hint && _jsx("p", { className: "text-sm text-slate-500 mt-1", children: hint })] }));
}
export function LoadingBlock({ label = 'Loading...' }) {
    return _jsx("div", { className: "card p-8 text-center text-sm text-slate-500", children: label });
}
export function Spinner() {
    return _jsx("div", { className: "inline-block h-4 w-4 rounded-full border-2 border-slate-300 border-t-brand-800 animate-spin" });
}
export function Alert({ type = 'info', children }) {
    const styles = {
        info: 'bg-blue-50 text-blue-800 border-blue-200',
        error: 'bg-red-50 text-red-800 border-red-200',
        success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    }[type];
    return _jsx("div", { className: clsx('rounded-lg border px-3 py-2 text-sm', styles), children: children });
}
