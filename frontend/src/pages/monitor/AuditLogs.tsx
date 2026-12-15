import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader, LoadingBlock, EmptyState } from '@/components/ui';
import type { AuditLog } from '@/types';
import { formatDateTime } from '@/lib/format';

interface AuditResp {
  logs: AuditLog[];
  pagination: { total: number; page: number; pageSize: number; pages: number };
}

export default function AuditLogs() {
  const [entityType, setEntityType] = useState('');
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);

  const p = new URLSearchParams();
  if (entityType) p.set('entityType', entityType);
  if (action) p.set('action', action);
  p.set('page', String(page));
  p.set('pageSize', '50');

  const { data, isLoading } = useQuery<AuditResp>({
    queryKey: ['audit', p.toString()],
    queryFn: () => api(`/audit?${p.toString()}`),
  });

  return (
    <div>
      <PageHeader title="Audit Logs" subtitle="Track changes made across the system" />
      <div className="card p-4 mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="label">Entity</label>
          <select className="input" value={entityType} onChange={(e) => { setEntityType(e.target.value); setPage(1); }}>
            <option value="">All</option>
            <option value="DispatchEntry">Dispatch</option>
            <option value="Product">Product</option>
            <option value="User">User</option>
          </select>
        </div>
        <div>
          <label className="label">Action</label>
          <select className="input" value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }}>
            <option value="">All</option>
            <option value="CREATE">Create</option>
            <option value="UPDATE">Update</option>
            <option value="DELETE">Delete</option>
            <option value="ACTIVATE">Activate</option>
            <option value="DEACTIVATE">Deactivate</option>
            <option value="PASSWORD_CHANGE">Password change</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : !data?.logs.length ? (
        <EmptyState title="No audit entries" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>When</th>
                <th>User</th>
                <th>Entity</th>
                <th>Action</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {data.logs.map((l) => (
                <tr key={l.id}>
                  <td className="text-slate-500 whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                  <td>
                    <span className="font-medium">{l.user.name}</span>
                    <span className="text-slate-400 text-xs ml-1">@{l.user.username}</span>
                  </td>
                  <td>
                    <span className="badge bg-slate-100 text-slate-700">{l.entityType}</span>
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[180px]">{l.entityId}</p>
                  </td>
                  <td>
                    <span className="badge bg-blue-100 text-blue-700">{l.action}</span>
                  </td>
                  <td className="max-w-xl">
                    <ChangePreview oldVal={l.oldValues} newVal={l.newValues} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between p-3 border-t border-slate-200 text-sm">
            <span className="text-slate-500">
              {data.pagination.total} entries · page {data.pagination.page} of {data.pagination.pages}
            </span>
            <div className="flex gap-2">
              <button className="btn-secondary px-3 py-1" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </button>
              <button
                className="btn-secondary px-3 py-1"
                disabled={page >= data.pagination.pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ChangePreview({ oldVal, newVal }: { oldVal: unknown; newVal: unknown }) {
  if (!oldVal && !newVal) return <span className="text-slate-400 text-xs">—</span>;
  const text = JSON.stringify(newVal ?? oldVal);
  return <code className="text-[11px] text-slate-500 break-all">{text.slice(0, 200)}{text.length > 200 ? '…' : ''}</code>;
}
