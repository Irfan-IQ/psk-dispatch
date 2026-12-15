import { useState, FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';
import { CHANNEL_META, type Channel, type DispatchEntry, type Product } from '@/types';
import { PageHeader, LoadingBlock, EmptyState, Alert } from '@/components/ui';
import { MessageCircle, ShoppingBag, Globe, MapPin, Plus, Trash2, Edit3 } from 'lucide-react';
import { formatDateTime, num, todayISO, formatDay } from '@/lib/format';
import { useAuth } from '@/features/auth/AuthContext';

const ICONS: Record<Channel, typeof MessageCircle> = {
  WHATSAPP: MessageCircle,
  SHOPIFY: ShoppingBag,
  WEBSITE: Globe,
  LOCAL: MapPin,
};

interface ListResp {
  entries: DispatchEntry[];
}

export default function ChannelDispatchPage({ channel }: { channel: Channel }) {
  const meta = CHANNEL_META[channel];
  const Icon = ICONS[channel];
  const qc = useQueryClient();
  const today = todayISO();
  const [dispatchDate, setDispatchDate] = useState(today);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const { user } = useAuth();

  const productsQ = useQuery<{ products: Product[] }>({
    queryKey: ['products', 'active'],
    queryFn: () => api('/products'),
  });

  const entriesQ = useQuery<ListResp>({
    queryKey: ['dispatch', channel, dispatchDate],
    queryFn: () => api(`/dispatch?channel=${channel}&date=${dispatchDate}&pageSize=200`),
  });

  const createMut = useMutation({
    mutationFn: (body: { productId: string; quantity: number; channel: Channel; dispatchDate: string }) =>
      api('/dispatch', { method: 'POST', body }),
    onSuccess: () => {
      setMsg({ type: 'success', text: 'Dispatch recorded' });
      setQuantity('');
      qc.invalidateQueries({ queryKey: ['dispatch', channel, dispatchDate] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
    onError: (e: unknown) => {
      const err = e as ApiError;
      setMsg({ type: 'error', text: err.message || 'Failed to record' });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api(`/dispatch/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['dispatch', channel, dispatchDate] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });

  const editMut = useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      api(`/dispatch/${id}`, { method: 'PUT', body: { quantity } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['dispatch', channel, dispatchDate] });
    },
  });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    const q = Number(quantity);
    if (!productId) return setMsg({ type: 'error', text: 'Select a product' });
    if (!Number.isInteger(q) || q <= 0) return setMsg({ type: 'error', text: 'Quantity must be positive' });
    createMut.mutate({ productId, quantity: q, channel, dispatchDate });
  }

  const totalQty = entriesQ.data?.entries.reduce((a, b) => a + b.quantity, 0) ?? 0;
  const canModify = (e: DispatchEntry) => user?.role === 'HEAD_MONITOR' || e.createdBy.id === user?.id;

  return (
    <div>
      <PageHeader
        title={`${meta.label} Dispatch`}
        subtitle={`Recording for ${formatDay(dispatchDate)}`}
        actions={
          <div className={`h-12 w-12 rounded-xl ${meta.accent} text-white grid place-items-center`}>
            <Icon size={22} />
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-1">
          <form onSubmit={onSubmit} className="card p-5 space-y-4">
            <h2 className="font-semibold text-slate-900">Add Dispatch</h2>
            <div>
              <label className="label">Date</label>
              <input
                type="date"
                className="input"
                value={dispatchDate}
                max={today}
                onChange={(e) => setDispatchDate(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Product</label>
              <select className="input" value={productId} onChange={(e) => setProductId(e.target.value)}>
                <option value="">Select product...</option>
                {productsQ.data?.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.unit})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Quantity</label>
              <input
                type="number"
                className="input"
                min={1}
                step={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 5"
              />
            </div>
            {msg && <Alert type={msg.type}>{msg.text}</Alert>}
            <button className="btn-primary w-full" disabled={createMut.isPending}>
              <Plus size={16} /> {createMut.isPending ? 'Saving...' : 'Add Dispatch'}
            </button>
            <p className="text-[11px] text-slate-500">
              Channel is <span className="font-semibold">{meta.label}</span>. Every submission creates a separate record.
            </p>
          </form>
        </div>

        <div className="lg:col-span-2">
          <div className="card">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">Entries for {formatDay(dispatchDate)}</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {entriesQ.data?.entries.length ?? 0} entries · total{' '}
                  <span className="font-semibold text-slate-700">{num(totalQty)}</span> units
                </p>
              </div>
            </div>
            {entriesQ.isLoading ? (
              <LoadingBlock />
            ) : !entriesQ.data?.entries.length ? (
              <EmptyState title="No entries yet" hint="Use the form to record a dispatch." />
            ) : (
              <div className="overflow-x-auto">
                <table className="table-base">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Product</th>
                      <th className="text-right">Quantity</th>
                      <th>By</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {entriesQ.data.entries.map((e) => (
                      <EntryRow
                        key={e.id}
                        entry={e}
                        canEdit={canModify(e)}
                        onDelete={() => deleteMut.mutate(e.id)}
                        onEdit={(q) => editMut.mutate({ id: e.id, quantity: q })}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EntryRow({
  entry,
  canEdit,
  onDelete,
  onEdit,
}: {
  entry: DispatchEntry;
  canEdit: boolean;
  onDelete: () => void;
  onEdit: (q: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(String(entry.quantity));
  return (
    <tr>
      <td className="text-slate-500">{formatDateTime(entry.createdAt)}</td>
      <td className="font-medium">{entry.product.name}</td>
      <td className="text-right">
        {editing ? (
          <input
            type="number"
            min={1}
            className="input w-24 text-right inline-block"
            value={val}
            onChange={(e) => setVal(e.target.value)}
          />
        ) : (
          <span className="font-semibold">
            {num(entry.quantity)} {entry.product.unit}
          </span>
        )}
      </td>
      <td className="text-slate-500">{entry.createdBy.name}</td>
      <td className="text-right whitespace-nowrap">
        {canEdit &&
          (editing ? (
            <div className="flex gap-1 justify-end">
              <button
                className="btn-primary px-2 py-1 text-xs"
                onClick={() => {
                  const q = Number(val);
                  if (Number.isInteger(q) && q > 0) {
                    onEdit(q);
                    setEditing(false);
                  }
                }}
              >
                Save
              </button>
              <button className="btn-secondary px-2 py-1 text-xs" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex gap-1 justify-end">
              <button className="text-slate-400 hover:text-brand-700 p-1" onClick={() => setEditing(true)} title="Edit">
                <Edit3 size={14} />
              </button>
              <button
                className="text-slate-400 hover:text-red-600 p-1"
                onClick={() => {
                  if (confirm('Delete this entry?')) onDelete();
                }}
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
      </td>
    </tr>
  );
}
