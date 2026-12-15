import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { api, API_URL } from '@/lib/api';
import { PageHeader, StatCard, LoadingBlock, EmptyState } from '@/components/ui';
import { CHANNEL_META, type Channel, type DispatchEntry, type ProductSummary } from '@/types';
import { ArrowLeft, Download, Boxes } from 'lucide-react';
import { formatDay, num, todayISO } from '@/lib/format';

const slugToChannel: Record<string, Channel> = {
  whatsapp: 'WHATSAPP',
  shopify: 'SHOPIFY',
  website: 'WEBSITE',
  local: 'LOCAL',
};

interface ChannelReportResp {
  channel: Channel;
  period: { startDate?: string; endDate?: string };
  total: { quantity: number; entries: number };
  products: ProductSummary[];
  trend: { date: string; quantity: number }[];
  entries: DispatchEntry[];
}

export default function ChannelDetail() {
  const { channel: slug } = useParams<{ channel: string }>();
  const channel = slug ? slugToChannel[slug] : undefined;
  const [startDate, setStartDate] = useState(dayjs().subtract(29, 'day').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(todayISO());

  const { data, isLoading } = useQuery<ChannelReportResp>({
    queryKey: ['channel-report', channel, startDate, endDate],
    queryFn: () => api(`/reports/channel/${channel}?startDate=${startDate}&endDate=${endDate}`),
    enabled: Boolean(channel),
  });

  if (!channel) return <EmptyState title="Unknown channel" />;
  const meta = CHANNEL_META[channel];
  const exportUrl = `${API_URL}/reports/export?type=channel&channel=${channel}&startDate=${startDate}&endDate=${endDate}`;

  return (
    <div>
      <div className="mb-3">
        <Link to="/monitor" className="text-sm text-slate-500 hover:text-brand-700 inline-flex items-center gap-1">
          <ArrowLeft size={14} /> Overview
        </Link>
      </div>
      <PageHeader
        title={meta.label}
        subtitle="Channel analytics"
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
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <StatCard label={`${meta.label} total`} value={num(data.total.quantity)} accent={meta.accent} icon={<Boxes size={18} />} />
            <StatCard label="Entries" value={data.total.entries} />
            <StatCard label="Products dispatched" value={data.products.length} />
          </div>

          <div className="card mb-6">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-semibold">Daily trend</h2>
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
                    <Line type="monotone" dataKey="quantity" stroke={meta.color} strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            <div className="card">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-semibold">Product quantities</h2>
              </div>
              {data.products.length === 0 ? (
                <EmptyState title="No activity" />
              ) : (
                <table className="table-base">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th className="text-right">Quantity</th>
                      <th className="text-right">Entries</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.products.map((p) => (
                      <tr key={p.productId}>
                        <td className="font-medium">{p.productName}</td>
                        <td className="text-right font-semibold">{num(p.quantity)}</td>
                        <td className="text-right text-slate-500">{p.entries}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="card">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-semibold">Recent entries</h2>
              </div>
              {data.entries.length === 0 ? (
                <EmptyState title="No entries" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="table-base">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Product</th>
                        <th className="text-right">Qty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.entries.slice(0, 30).map((e) => (
                        <tr key={e.id}>
                          <td>{formatDay(e.dispatchDate)}</td>
                          <td className="font-medium">{e.product.name}</td>
                          <td className="text-right font-semibold">{num(e.quantity)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
