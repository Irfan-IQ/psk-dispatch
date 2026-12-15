import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import { useAuth } from './features/auth/AuthContext';
import { AdminLayout } from './layouts/AdminLayout';
import { MonitorLayout } from './layouts/MonitorLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ChannelDispatchPage from './pages/admin/ChannelDispatchPage';
import DispatchHistoryPage from './pages/admin/DispatchHistoryPage';
import ProductsReadOnly from './pages/admin/ProductsReadOnly';
import MonitorOverview from './pages/monitor/MonitorOverview';
import ProductsManagement from './pages/monitor/ProductsManagement';
import AllDispatches from './pages/monitor/AllDispatches';
import DailyReports from './pages/monitor/DailyReports';
import MonthlyReports from './pages/monitor/MonthlyReports';
import CustomReports from './pages/monitor/CustomReports';
import AdminsManagement from './pages/monitor/AdminsManagement';
import AuditLogs from './pages/monitor/AuditLogs';
import SettingsPage from './pages/SettingsPage';
import ProductDetail from './pages/monitor/ProductDetail';
import ChannelDetail from './pages/monitor/ChannelDetail';
function RequireRole({ role, children }) {
    const { user, loading } = useAuth();
    if (loading)
        return _jsx("div", { className: "p-8 text-sm text-slate-500", children: "Loading..." });
    if (!user)
        return _jsx(Navigate, { to: "/login", replace: true });
    if (user.role !== role) {
        return _jsx(Navigate, { to: user.role === 'HEAD_MONITOR' ? '/monitor' : '/admin', replace: true });
    }
    return children;
}
function HomeRedirect() {
    const { user, loading } = useAuth();
    if (loading)
        return _jsx("div", { className: "p-8 text-sm text-slate-500", children: "Loading..." });
    if (!user)
        return _jsx(Navigate, { to: "/login", replace: true });
    return _jsx(Navigate, { to: user.role === 'HEAD_MONITOR' ? '/monitor' : '/admin', replace: true });
}
export function App() {
    return (_jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(HomeRedirect, {}) }), _jsx(Route, { path: "/login", element: _jsx(LoginPage, {}) }), _jsxs(Route, { path: "/admin", element: _jsx(RequireRole, { role: "ADMIN", children: _jsx(AdminLayout, {}) }), children: [_jsx(Route, { index: true, element: _jsx(AdminDashboard, {}) }), _jsx(Route, { path: "dispatch/whatsapp", element: _jsx(ChannelDispatchPage, { channel: "WHATSAPP" }) }), _jsx(Route, { path: "dispatch/shopify", element: _jsx(ChannelDispatchPage, { channel: "SHOPIFY" }) }), _jsx(Route, { path: "dispatch/website", element: _jsx(ChannelDispatchPage, { channel: "WEBSITE" }) }), _jsx(Route, { path: "dispatch/local", element: _jsx(ChannelDispatchPage, { channel: "LOCAL" }) }), _jsx(Route, { path: "history", element: _jsx(DispatchHistoryPage, {}) }), _jsx(Route, { path: "products", element: _jsx(ProductsReadOnly, {}) }), _jsx(Route, { path: "settings", element: _jsx(SettingsPage, {}) })] }), _jsxs(Route, { path: "/monitor", element: _jsx(RequireRole, { role: "HEAD_MONITOR", children: _jsx(MonitorLayout, {}) }), children: [_jsx(Route, { index: true, element: _jsx(MonitorOverview, {}) }), _jsx(Route, { path: "products", element: _jsx(ProductsManagement, {}) }), _jsx(Route, { path: "products/:id", element: _jsx(ProductDetail, {}) }), _jsx(Route, { path: "dispatches", element: _jsx(AllDispatches, {}) }), _jsx(Route, { path: "reports/daily", element: _jsx(DailyReports, {}) }), _jsx(Route, { path: "reports/monthly", element: _jsx(MonthlyReports, {}) }), _jsx(Route, { path: "reports/custom", element: _jsx(CustomReports, {}) }), _jsx(Route, { path: "channels/:channel", element: _jsx(ChannelDetail, {}) }), _jsx(Route, { path: "admins", element: _jsx(AdminsManagement, {}) }), _jsx(Route, { path: "audit", element: _jsx(AuditLogs, {}) }), _jsx(Route, { path: "settings", element: _jsx(SettingsPage, {}) })] }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }));
}
