import { useState, FormEvent } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { Navigate, useLocation } from 'react-router-dom';
import { ChefHat, LogIn } from 'lucide-react';

export default function LoginPage() {
  const { user, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const loc = useLocation();

  if (user) {
    const target = user.role === 'HEAD_MONITOR' ? '/monitor' : '/admin';
    return <Navigate to={(loc.state as { from?: string } | null)?.from ?? target} replace />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      await login(username.trim(), password);
    } catch (e) {
      setErr((e as Error).message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-slate-100 via-white to-amber-50 p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-6 justify-center">
          <div className="h-12 w-12 rounded-xl bg-brand-800 text-white grid place-items-center">
            <ChefHat size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Papa's Kitchen</h1>
            <p className="text-xs text-slate-500">Dispatch Management</p>
          </div>
        </div>
        <form onSubmit={onSubmit} className="card p-6 space-y-4">
          <div>
            <label className="label">Username</label>
            <input
              className="input"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {err && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">{err}</div>}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            <LogIn size={16} />
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p className="text-center text-xs text-slate-500 mt-4">For authorized staff only</p>
      </div>
    </div>
  );
}
