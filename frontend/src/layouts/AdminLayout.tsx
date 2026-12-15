import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/Sidebar';

export function AdminLayout() {
  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar role="ADMIN" />
      <main className="flex-1 min-w-0 lg:pl-0 pl-0">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
