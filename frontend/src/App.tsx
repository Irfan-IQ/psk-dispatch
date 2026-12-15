import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import { useAuth } from './features/auth/AuthContext';
import type { Role } from './types';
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

function RequireRole({ role, children }: { role: Role; children: JSX.Element }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-sm text-slate-500">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === 'HEAD_MONITOR' ? '/monitor' : '/admin'} replace />;
  }
  return children;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-sm text-slate-500">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'HEAD_MONITOR' ? '/monitor' : '/admin'} replace />;
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/admin"
        element={
          <RequireRole role="ADMIN">
            <AdminLayout />
          </RequireRole>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="dispatch/whatsapp" element={<ChannelDispatchPage channel="WHATSAPP" />} />
        <Route path="dispatch/shopify" element={<ChannelDispatchPage channel="SHOPIFY" />} />
        <Route path="dispatch/website" element={<ChannelDispatchPage channel="WEBSITE" />} />
        <Route path="dispatch/local" element={<ChannelDispatchPage channel="LOCAL" />} />
        <Route path="history" element={<DispatchHistoryPage />} />
        <Route path="products" element={<ProductsReadOnly />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route
        path="/monitor"
        element={
          <RequireRole role="HEAD_MONITOR">
            <MonitorLayout />
          </RequireRole>
        }
      >
        <Route index element={<MonitorOverview />} />
        <Route path="products" element={<ProductsManagement />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="dispatches" element={<AllDispatches />} />
        <Route path="reports/daily" element={<DailyReports />} />
        <Route path="reports/monthly" element={<MonthlyReports />} />
        <Route path="reports/custom" element={<CustomReports />} />
        <Route path="channels/:channel" element={<ChannelDetail />} />
        <Route path="admins" element={<AdminsManagement />} />
        <Route path="audit" element={<AuditLogs />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
