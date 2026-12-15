import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { api, API_URL } from '@/lib/api';
import { PageHeader, StatCard, LoadingBlock, EmptyState } from '@/components/ui';
import { CHANNEL_META, type Channel, type ChannelTotals, type DispatchEntry, type Product } from '@/types';
import { ArrowLeft, Download, Boxes } from 'lucide-react';
import { formatDay, num, todayISO } from '@/lib/format';

interface ProductReportResp {
  product: Product;
  period: { startDate?: string; endDate?: string };
  total: { quantity: number; entries: number };
  channels: ChannelTotals;
  trend: { date: string; quantity: number }[];
  entries: DispatchEntry[];
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [startDate, setStartDate] = useState(dayjs().subtract(29, 'day').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(todayISO());

  const { data, isLoading } = useQuery<ProductReportResp>({
    queryKey: ['product-report', id, startDate, endDate],
    queryFn: () => api(`/reports/product/${id}?startDate=${startDate}&endDate=${endDate}`),
    enabled: Boolean(id),
  });

  const exportUrl = `${API_URL}/reports/export?type=product&productId=${id}&startDate=${startDate}&endDate=${endDate}`;

  return (
    <div>
      <div className="mb-3">
        <Link to="/monitor/products" className="text-sm text-slate-500 hover:text-brand-700 inline-flex items-center gap-1">
          <ArrowLeft size={14} /> All products
        </Link>
      </div>
      <PageHeader
        title={data?.product.name ?? 'Product'}
        subtitle={data?.product.unit ? `Unit: ${data.product.unit}` : undefined}
        actions={
          <>
            <input type="date" className="input" value={startDate} max={endDate} onChange={(e) => setStartDate(e.target.value)} />
            <input type="date" className="input" value={endDate} max={todayISO()} min={startDate} onChange={(e) => setEndDate(e.target.value)} />
            <a href={exportUrl} className="btn-secondary" target="_blank" rel="noreferrer">
              <Download size={16} /> Export
            </a>
          </>
        }
      />

      {isLoading || !data ? (
        <LoadingBlock />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <StatCard label="Total" value={num(data.total.quantity)} accent="bg-brand-800" icon={<Boxes size={18} />} />
            {(Object.keys(CHANNEL_META) as Channel[]).map((ch) => (
              <StatCard
                key={ch}
                label={CHANNEL_META[ch].label}
                value={num(data.channels[ch].quantity)}
                sub={`${data.channels[ch].entries} entries`}
                accent={CHANNEL_META[ch].accent}
              />
            ))}
          </div>

          <div className="card mb-6">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-semibold">Dispatch trend</h2>
            </div>
            <div className="p-3 h-64">
              {data.trend.length === 0 ? (
                <EmptyState title="No activity in this period" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.trend.map((t) => ({ ...t, label: dayjs(t.date).format('DD MMM') }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                    <Line type="monotone" dataKey="quantity" stroke="#1f2d3d" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="card">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-semibold">Historical entries</h2>
            </div>
            {data.entries.length === 0 ? (
              <EmptyState title="No entries in period" />
            ) : (
              <div className="overflow-x-auto">
                <table className="table-base">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Channel</th>
                      <th className="text-right">Quantity</th>
                      <th>By</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.entries.map((e) => (
                      <tr key={e.id}>
                        <td>{formatDay(e.dispatchDate)}</td>
                        <td>
                          <span className={`badge text-white ${CHANNEL_META[e.channel].accent}`}>
                            {CHANNEL_META[e.channel].label}
                          </span>
                        </td>
                        <td className="text-right font-semibold">{num(e.quantity)}</td>
                        <td className="text-slate-500">{e.createdBy.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
