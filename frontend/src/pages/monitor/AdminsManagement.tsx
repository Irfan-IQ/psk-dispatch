import { useState, FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';
import { PageHeader, LoadingBlock, Alert } from '@/components/ui';
import type { Role, User } from '@/types';
import { Plus, Edit3 } from 'lucide-react';
import { formatDateTime } from '@/lib/format';

interface UserRow extends User {
  isActive: boolean;
  createdAt: string;
}

export default function AdminsManagement() {
  const qc = useQueryClient();
  const [open, setOpen] = useState<null | 'create' | { edit: UserRow }>(null);
  const [err, setErr] = useState<string | null>(null);

  const { data, isLoading } = useQuery<{ users: UserRow[] }>({
    queryKey: ['users'],
    queryFn: () => api('/users'),
  });

  const createMut = useMutation({
    mutationFn: (body: { name: string; username: string; password: string; role: Role }) =>
      api('/users', { method: 'POST', body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      setOpen(null);
    },
    onError: (e: unknown) => setErr((e as ApiError).message),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, ...body }: { id: string; name?: string; role?: Role; isActive?: boolean; password?: string }) =>
      api(`/users/${id}`, { method: 'PUT', body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      setOpen(null);
    },
    onError: (e: unknown) => setErr((e as ApiError).message),
  });

  return (
    <div>
      <PageHeader
        title="Administrators"
        subtitle="Manage users of the dispatch system"
        actions={
          <button
            className="btn-primary"
            onClick={() => {
              setErr(null);
              setOpen('create');
            }}
          >
            <Plus size={16} /> Add User
          </button>
        }
      />

      {isLoading ? (
        <LoadingBlock />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data?.users.map((u) => (
                <tr key={u.id}>
                  <td className="font-medium">{u.name}</td>
                  <td className="text-slate-600">@{u.username}</td>
                  <td>
                    <span
                      className={`badge ${u.role === 'HEAD_MONITOR' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}
                    >
                      {u.role === 'HEAD_MONITOR' ? 'Head Monitor' : 'Admin'}
                    </span>
                  </td>
                  <td>
                    {u.isActive ? (
                      <span className="badge bg-emerald-100 text-emerald-700">Active</span>
                    ) : (
                      <span className="badge bg-slate-100 text-slate-500">Inactive</span>
                    )}
                  </td>
                  <td className="text-slate-500">{formatDateTime(u.createdAt)}</td>
                  <td className="text-right">
                    <button
                      className="text-slate-400 hover:text-brand-700 p-1"
                      onClick={() => {
                        setErr(null);
                        setOpen({ edit: u });
                      }}
                    >
                      <Edit3 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open === 'create' && (
        <UserModal
          title="Add User"
          onClose={() => setOpen(null)}
          err={err}
          onSubmit={(data) => createMut.mutate(data)}
          pending={createMut.isPending}
        />
      )}
      {open && typeof open === 'object' && 'edit' in open && (
        <UserModal
          title="Edit User"
          initial={open.edit}
          onClose={() => setOpen(null)}
          err={err}
          onSubmit={(data) => updateMut.mutate({ id: open.edit.id, ...data })}
          pending={updateMut.isPending}
          isEdit
        />
      )}
    </div>
  );
}

function UserModal({
  title,
  initial,
  onClose,
  onSubmit,
  pending,
  err,
  isEdit,
}: {
  title: string;
  initial?: UserRow;
  onClose: () => void;
  onSubmit: (data: { name: string; username: string; password: string; role: Role; isActive?: boolean }) => void;
  pending: boolean;
  err: string | null;
  isEdit?: boolean;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [username, setUsername] = useState(initial?.username ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(initial?.role ?? 'ADMIN');
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);

  function submit(e: FormEvent) {
    e.preventDefault();
    const payload: { name: string; username: string; password: string; role: Role; isActive?: boolean } = {
      name: name.trim(),
      username: username.toLowerCase().trim(),
      password,
      role,
    };
    if (isEdit) payload.isActive = isActive;
    if (isEdit && !password) {
      onSubmit({ name: payload.name, username: payload.username, password: '', role: payload.role, isActive });
    } else {
      onSubmit(payload);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 grid place-items-center p-4" onClick={onClose}>
      <form className="card max-w-md w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2 className="text-lg font-semibold">{title}</h2>
        <div>
          <label className="label">Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label className="label">Username</label>
          <input
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            disabled={isEdit}
            pattern="[a-z0-9_.-]+"
          />
        </div>
        <div>
          <label className="label">{isEdit ? 'New password (optional)' : 'Password'}</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={!isEdit}
            minLength={isEdit ? 0 : 8}
          />
        </div>
        <div>
          <label className="label">Role</label>
          <select className="input" value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="ADMIN">Admin</option>
            <option value="HEAD_MONITOR">Head Monitor</option>
          </select>
        </div>
        {isEdit && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            Active
          </label>
        )}
        {err && <Alert type="error">{err}</Alert>}
        <div className="flex gap-2 justify-end">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={pending}>
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
