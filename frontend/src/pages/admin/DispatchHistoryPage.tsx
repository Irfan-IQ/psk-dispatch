import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CHANNELS, CHANNEL_META, type Channel, type DispatchEntry, type Product } from '@/types';
import { PageHeader, LoadingBlock, EmptyState } from '@/components/ui';
import { formatDateTime, formatDay, num } from '@/lib/format';

interface ListResp {
  entries: DispatchEntry[];
  pagination: { total: number; page: number; pageSize: number; pages: number };
}

export default function DispatchHistoryPage() {
  const [date, setDate] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [channel, setChannel] = useState<Channel | ''>('');
  const [productId, setProductId] = useState('');
  const [page, setPage] = useState(1);

  const productsQ = useQuery<{ products: Product[] }>({
    queryKey: ['products', 'all-filter'],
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
    queryKey: ['history', params.toString()],
    queryFn: () => api(`/dispatch?${params.toString()}`),
  });

  return (
    <div>
      <PageHeader title="Dispatch History" subtitle="All your recorded dispatches" />

      <div className="card p-4 mb-4 grid grid-cols-1 md:grid-cols-5 gap-3">
        <div>
          <label className="label">Specific date</label>
          <input
            type="date"
            className="input"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setStartDate('');
              setEndDate('');
              setPage(1);
            }}
          />
        </div>
        <div>
          <label className="label">From</label>
          <input
            type="date"
            className="input"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setDate('');
              setPage(1);
            }}
          />
        </div>
        <div>
          <label className="label">To</label>
          <input
            type="date"
            className="input"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setDate('');
              setPage(1);
            }}
          />
        </div>
        <div>
          <label className="label">Channel</label>
          <select
            className="input"
            value={channel}
            onChange={(e) => {
              setChannel(e.target.value as Channel | '');
              setPage(1);
            }}
          >
            <option value="">All channels</option>
            {CHANNELS.map((c) => (
              <option key={c} value={c}>
                {CHANNEL_META[c].label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Product</label>
          <select
            className="input"
            value={productId}
            onChange={(e) => {
              setProductId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All products</option>
            {productsQ.data?.products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : !data?.entries.length ? (
        <EmptyState title="No records match these filters" />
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
                </tr>
              </thead>
              <tbody>
                {data.entries.map((e) => (
                  <tr key={e.id}>
                    <td>{formatDay(e.dispatchDate)}</td>
                    <td className="font-medium">{e.product.name}</td>
                    <td className="text-right font-semibold">
                      {num(e.quantity)} {e.product.unit}
                    </td>
                    <td>
                      <span className={`badge text-white ${CHANNEL_META[e.channel].accent}`}>
                        {CHANNEL_META[e.channel].label}
                      </span>
                    </td>
                    <td className="text-slate-500">{e.createdBy.name}</td>
                    <td className="text-slate-500">{formatDateTime(e.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between p-3 border-t border-slate-200 text-sm">
            <span className="text-slate-500">
              {data.pagination.total} records · page {data.pagination.page} of {data.pagination.pages}
            </span>
            <div className="flex gap-2">
              <button
                className="btn-secondary px-3 py-1"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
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
