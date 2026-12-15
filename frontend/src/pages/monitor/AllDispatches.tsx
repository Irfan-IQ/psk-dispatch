import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CHANNELS, CHANNEL_META, type Channel, type DispatchEntry, type Product } from '@/types';
import { PageHeader, LoadingBlock, EmptyState, Alert } from '@/components/ui';
import { formatDateTime, formatDay, num } from '@/lib/format';
import { Edit3, Trash2 } from 'lucide-react';

interface ListResp {
  entries: DispatchEntry[];
  pagination: { total: number; page: number; pageSize: number; pages: number };
}

export default function AllDispatches() {
  const qc = useQueryClient();
  const [date, setDate] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [channel, setChannel] = useState<Channel | ''>('');
  const [productId, setProductId] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<DispatchEntry | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const productsQ = useQuery<{ products: Product[] }>({
    queryKey: ['products', 'all-filter2'],
    queryFn: () => api('/products?includeInactive=true'),
  });

  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (startDate) params.set('startDate', startDate);
  if (endDate) params.set('endDate', endDate);
  if (channel) params.set('channel', channel);
  if (productId) params.set('productId', productId);
  params.set('page', String(page));
  params.set('pageSize', '50');

  const { data, isLoading } = useQuery<ListResp>({
    queryKey: ['all-dispatches', params.toString()],
    queryFn: () => api(`/dispatch?${params.toString()}`),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api(`/dispatch/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['all-dispatches'] }),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<DispatchEntry> & { dispatchDate?: string; productId?: string } }) =>
      api(`/dispatch/${id}`, { method: 'PUT', body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['all-dispatches'] });
      setEditing(null);
    },
    onError: (e: unknown) => setErr((e as Error).message),
  });

  return (
    <div>
      <PageHeader title="All Dispatches" subtitle="Inspect, edit or remove records" />

      <div className="card p-4 mb-4 grid grid-cols-1 md:grid-cols-5 gap-3">
        <div>
          <label className="label">Specific date</label>
          <input
            type="date"
            className="input"
            value={date}
            onChange={(e) => { setDate(e.target.value); setStartDate(''); setEndDate(''); setPage(1); }}
          />
        </div>
        <div>
          <label className="label">From</label>
          <input type="date" className="input" value={startDate} onChange={(e) => { setStartDate(e.target.value); setDate(''); setPage(1); }} />
        </div>
        <div>
          <label className="label">To</label>
          <input type="date" className="input" value={endDate} onChange={(e) => { setEndDate(e.target.value); setDate(''); setPage(1); }} />
        </div>
        <div>
          <label className="label">Channel</label>
          <select className="input" value={channel} onChange={(e) => { setChannel(e.target.value as Channel | ''); setPage(1); }}>
            <option value="">All channels</option>
            {CHANNELS.map((c) => (
              <option key={c} value={c}>{CHANNEL_META[c].label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Product</label>
          <select className="input" value={productId} onChange={(e) => { setProductId(e.target.value); setPage(1); }}>
            <option value="">All products</option>
            {productsQ.data?.products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : !data?.entries.length ? (
        <EmptyState title="No records match filters" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Dispatch Date</th>
                  <th>Product</th>
                  <th className="text-right">Quantity</th>
                  <th>Channel</th>
                  <th>Recorded By</th>
                  <th>Created</th>
                  <th>Last Modified</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.entries.map((e) => (
                  <tr key={e.id}>
                    <td>{formatDay(e.dispatchDate)}</td>
                    <td className="font-medium">{e.product.name}</td>
                    <td className="text-right font-semibold">{num(e.quantity)} {e.product.unit}</td>
                    <td>
                      <span className={`badge text-white ${CHANNEL_META[e.channel].accent}`}>
                        {CHANNEL_META[e.channel].label}
                      </span>
                    </td>
                    <td className="text-slate-500">{e.createdBy.name}</td>
                    <td className="text-slate-500 text-xs">{formatDateTime(e.createdAt)}</td>
                    <td className="text-slate-500 text-xs">{formatDateTime(e.updatedAt)}</td>
                    <td className="whitespace-nowrap">
                      <button className="text-slate-400 hover:text-brand-700 p-1" onClick={() => { setErr(null); setEditing(e); }}>
                        <Edit3 size={14} />
                      </button>
                      <button
                        className="text-slate-400 hover:text-red-600 p-1"
                        onClick={() => confirm('Delete this record?') && deleteMut.mutate(e.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between p-3 border-t border-slate-200 text-sm">
            <span className="text-slate-500">{data.pagination.total} records · page {data.pagination.page} of {data.pagination.pages}</span>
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

      {editing && (
        <EditModal
          entry={editing}
          products={productsQ.data?.products ?? []}
          err={err}
          pending={updateMut.isPending}
          onClose={() => setEditing(null)}
          onSave={(body) => updateMut.mutate({ id: editing.id, body })}
        />
      )}
    </div>
  );
}

function EditModal({
  entry,
  products,
  err,
  pending,
  onClose,
  onSave,
}: {
  entry: DispatchEntry;
  products: Product[];
  err: string | null;
  pending: boolean;
  onClose: () => void;
  onSave: (body: { productId: string; quantity: number; channel: Channel; dispatchDate: string }) => void;
}) {
  const [productId, setProductId] = useState(entry.productId);
  const [quantity, setQuantity] = useState(String(entry.quantity));
  const [channel, setChannel] = useState<Channel>(entry.channel);
  const [dispatchDate, setDispatchDate] = useState(entry.dispatchDate.slice(0, 10));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 grid place-items-center p-4" onClick={onClose}>
      <form
        className="card max-w-md w-full p-5 space-y-3"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          const q = Number(quantity);
          if (!Number.isInteger(q) || q <= 0) return;
          onSave({ productId, quantity: q, channel, dispatchDate });
        }}
      >
        <h2 className="text-lg font-semibold">Edit dispatch entry</h2>
        <div>
          <label className="label">Date</label>
          <input type="date" className="input" value={dispatchDate} onChange={(e) => setDispatchDate(e.target.value)} />
        </div>
        <div>
          <label className="label">Product</label>
          <select className="input" value={productId} onChange={(e) => setProductId(e.target.value)}>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Channel</label>
          <select className="input" value={channel} onChange={(e) => setChannel(e.target.value as Channel)}>
            {CHANNELS.map((c) => (
              <option key={c} value={c}>{CHANNEL_META[c].label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Quantity</label>
          <input type="number" min={1} className="input" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </div>
        {err && <Alert type="error">{err}</Alert>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={pending}>Save</button>
        </div>
      </form>
    </div>
  );
}
