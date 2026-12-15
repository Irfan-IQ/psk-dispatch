import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { api, API_URL } from '@/lib/api';
import { PageHeader, StatCard, LoadingBlock, EmptyState } from '@/components/ui';
import { CHANNEL_META, type Channel, type ChannelTotals, type DispatchEntry, type ProductSummary } from '@/types';
import { Download, Boxes } from 'lucide-react';
import { formatDay, num, todayISO } from '@/lib/format';

interface ProductMatrix {
  productId: string;
  productName: string;
  unit: string;
  channels: Record<Channel, number>;
  total: number;
}

interface CustomResp {
  period: { startDate: string; endDate: string };
  total: { quantity: number; entries: number };
  channels: ChannelTotals;
  products: ProductSummary[];
  productMatrix: ProductMatrix[];
  trend: { date: string; quantity: number }[];
  entries: DispatchEntry[];
}

export default function CustomReports() {
  const [startDate, setStartDate] = useState(dayjs().subtract(6, 'day').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(todayISO());

  const { data, isLoading } = useQuery<CustomResp>({
    queryKey: ['custom', startDate, endDate],
    queryFn: () => api(`/reports/custom?startDate=${startDate}&endDate=${endDate}`),
    enabled: Boolean(startDate && endDate && endDate >= startDate),
  });

  const exportUrl = `${API_URL}/reports/export?type=custom&startDate=${startDate}&endDate=${endDate}`;

  return (
    <div>
      <PageHeader
        title="Custom Date Range Report"
        subtitle={`${formatDay(startDate)} – ${formatDay(endDate)}`}
        actions={
          <>
            <input type="date" className="input" value={startDate} max={endDate} onChange={(e) => setStartDate(e.target.value)} />
            <input type="date" className="input" value={endDate} max={todayISO()} min={startDate} onChange={(e) => setEndDate(e.target.value)} />
            <a href={exportUrl} className="btn-secondary" target="_blank" rel="noreferrer">
              <Download size={16} /> Export CSV
            </a>
          </>
        }
      />

      {isLoading || !data ? (
        <LoadingBlock />
      ) : data.total.entries === 0 ? (
        <EmptyState title="No dispatches in this range" icon={<Boxes size={20} />} />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard label="Total units" value={num(data.total.quantity)} accent="bg-brand-800" icon={<Boxes size={18} />} />
            <StatCard label="Total entries" value={data.total.entries} />
            <StatCard label="Products" value={data.products.length} />
            <StatCard
              label="Channels used"
              value={`${Object.values(data.channels).filter((c) => c.quantity > 0).length}/4`}
            />
          </div>

          <div className="card mb-6">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-semibold">Daily trend</h2>
            </div>
            <div className="p-3 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.trend.map((t) => ({ ...t, label: dayjs(t.date).format('DD MMM') }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                  <Bar dataKey="quantity" fill="#1f2d3d" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            <div className="card">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-semibold">Channel totals</h2>
              </div>
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Channel</th>
                    <th className="text-right">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {(Object.keys(CHANNEL_META) as Channel[]).map((ch) => (
                    <tr key={ch}>
                      <td>
                        <span className={`badge text-white ${CHANNEL_META[ch].accent}`}>
                          {CHANNEL_META[ch].label}
                        </span>
                      </td>
                      <td className="text-right font-semibold">{num(data.channels[ch].quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-semibold">Product totals</h2>
              </div>
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th className="text-right">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {data.products.map((p) => (
                    <tr key={p.productId}>
                      <td className="font-medium">{p.productName}</td>
                      <td className="text-right font-semibold">
                        {num(p.quantity)} <span className="text-xs text-slate-500">{p.unit}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-semibold">Product matrix (by channel)</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th className="text-right">WhatsApp</th>
                    <th className="text-right">Shopify</th>
                    <th className="text-right">Website</th>
                    <th className="text-right">Local</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {data.productMatrix.map((p) => (
                    <tr key={p.productId}>
                      <td className="font-medium">{p.productName}</td>
                      <td className="text-right">{num(p.channels.WHATSAPP)}</td>
                      <td className="text-right">{num(p.channels.SHOPIFY)}</td>
                      <td className="text-right">{num(p.channels.WEBSITE)}</td>
                      <td className="text-right">{num(p.channels.LOCAL)}</td>
                      <td className="text-right font-bold">{num(p.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
