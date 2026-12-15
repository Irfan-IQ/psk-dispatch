import { useState, FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api, ApiError } from '@/lib/api';
import { PageHeader, LoadingBlock, Alert, EmptyState } from '@/components/ui';
import type { Product } from '@/types';
import { Plus, Edit3, Search, Package } from 'lucide-react';

const EMPTY_FORM = { id: '', name: '', category: '', unit: 'Packet', description: '', isActive: true };

export default function ProductsManagement() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const { data, isLoading } = useQuery<{ products: Product[] }>({
    queryKey: ['products', 'manage', search],
    queryFn: () => api(`/products?includeInactive=true${search ? `&search=${encodeURIComponent(search)}` : ''}`),
  });

  const createMut = useMutation({
    mutationFn: (body: { name: string; category: string | null; unit: string; description: string | null; isActive: boolean }) =>
      api('/products', { method: 'POST', body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      setModal(null);
      setForm(EMPTY_FORM);
      setErr(null);
    },
    onError: (e: unknown) => setErr((e as ApiError).message),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, ...body }: { id: string; name: string; category: string | null; unit: string; description: string | null; isActive: boolean }) =>
      api(`/products/${id}`, { method: 'PUT', body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      setModal(null);
      setForm(EMPTY_FORM);
      setErr(null);
    },
    onError: (e: unknown) => setErr((e as ApiError).message),
  });

  const toggleMut = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api(`/products/${id}/status`, { method: 'PATCH', body: { isActive } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    const payload = {
      name: form.name.trim(),
      category: form.category.trim() || null,
      unit: form.unit.trim(),
      description: form.description.trim() || null,
      isActive: form.isActive,
    };
    if (!payload.name) return setErr('Name is required');
    if (modal === 'create') createMut.mutate(payload);
    else updateMut.mutate({ ...payload, id: form.id });
  }

  return (
    <div>
      <PageHeader
        title="Product Management"
        subtitle="Only Head Monitor can add, edit, or toggle products"
        actions={
          <button
            className="btn-primary"
            onClick={() => {
              setForm(EMPTY_FORM);
              setErr(null);
              setModal('create');
            }}
          >
            <Plus size={16} /> Add Product
          </button>
        }
      />

      <div className="card p-3 mb-4 flex items-center gap-2">
        <Search size={16} className="text-slate-400 ml-2" />
        <input
          className="input border-0 focus:ring-0"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : !data?.products.length ? (
        <EmptyState title="No products" icon={<Package size={20} />} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link to={`/monitor/products/${p.id}`} className="font-medium hover:text-brand-700">
                      {p.name}
                    </Link>
                    {p.description && <p className="text-xs text-slate-500 mt-0.5">{p.description}</p>}
                  </td>
                  <td className="text-slate-500">{p.category ?? '—'}</td>
                  <td className="text-slate-600">{p.unit}</td>
                  <td>
                    {p.isActive ? (
                      <span className="badge bg-emerald-100 text-emerald-700">Active</span>
                    ) : (
                      <span className="badge bg-slate-100 text-slate-600">Inactive</span>
                    )}
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <button
                      className="text-slate-400 hover:text-brand-700 p-1"
                      onClick={() => {
                        setForm({
                          id: p.id,
                          name: p.name,
                          category: p.category ?? '',
                          unit: p.unit,
                          description: p.description ?? '',
                          isActive: p.isActive,
                        });
                        setErr(null);
                        setModal('edit');
                      }}
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      className="text-xs text-slate-500 hover:text-slate-800 ml-2"
                      onClick={() => toggleMut.mutate({ id: p.id, isActive: !p.isActive })}
                    >
                      {p.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 grid place-items-center p-4" onClick={() => setModal(null)}>
          <form
            className="card max-w-md w-full p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
            onSubmit={submit}
          >
            <h2 className="text-lg font-semibold">{modal === 'create' ? 'Add Product' : 'Edit Product'}</h2>
            <div>
              <label className="label">Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Category</label>
                <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </div>
              <div>
                <label className="label">Unit</label>
                <input className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active
            </label>
            {err && <Alert type="error">{err}</Alert>}
            <div className="flex gap-2 justify-end">
              <button type="button" className="btn-secondary" onClick={() => setModal(null)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={createMut.isPending || updateMut.isPending}>
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
