import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/Sidebar';
export function AdminLayout() {
    return (_jsxs("div", { className: "min-h-screen flex bg-slate-50", children: [_jsx(Sidebar, { role: "ADMIN" }), _jsx("main", { className: "flex-1 min-w-0 lg:pl-0 pl-0", children: _jsx("div", { className: "max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8", children: _jsx(Outlet, {}) }) })] }));
}
