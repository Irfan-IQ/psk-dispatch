import { useState, FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { PageHeader, Alert } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (next.length < 8) return setMsg({ type: 'error', text: 'Password must be at least 8 characters' });
    if (next !== confirm) return setMsg({ type: 'error', text: 'Passwords do not match' });
    setLoading(true);
    try {
      await api('/users/me/password', { method: 'POST', body: { currentPassword: cur, newPassword: next } });
      setMsg({ type: 'success', text: 'Password changed' });
      setCur('');
      setNext('');
      setConfirm('');
    } catch (e) {
      setMsg({ type: 'error', text: (e as ApiError).message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader title="Account Settings" />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-semibold mb-3">Profile</h2>
          <div className="space-y-2 text-sm">
            <div><span className="text-slate-500">Name:</span> <span className="font-medium">{user?.name}</span></div>
            <div><span className="text-slate-500">Username:</span> <span className="font-medium">@{user?.username}</span></div>
            <div><span className="text-slate-500">Role:</span> <span className="font-medium">{user?.role === 'HEAD_MONITOR' ? 'Head Monitor' : 'Administrator'}</span></div>
          </div>
        </div>
        <form onSubmit={submit} className="card p-5 space-y-3">
          <h2 className="font-semibold mb-1">Change Password</h2>
          <div>
            <label className="label">Current password</label>
            <input type="password" className="input" value={cur} onChange={(e) => setCur(e.target.value)} required />
          </div>
          <div>
            <label className="label">New password</label>
            <input type="password" className="input" value={next} onChange={(e) => setNext(e.target.value)} required minLength={8} />
          </div>
          <div>
            <label className="label">Confirm new password</label>
            <input type="password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={8} />
          </div>
          {msg && <Alert type={msg.type}>{msg.text}</Alert>}
          <button className="btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Update password'}</button>
        </form>
      </div>
    </div>
  );
}
