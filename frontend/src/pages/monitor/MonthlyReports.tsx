import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { api, API_URL } from '@/lib/api';
import { PageHeader, StatCard, LoadingBlock, EmptyState } from '@/components/ui';
import { CHANNEL_META, type Channel, type ChannelTotals, type ProductSummary } from '@/types';
import { Download, Boxes, Trophy, TrendingDown, Zap, CalendarDays } from 'lucide-react';
import { num, monthLabel } from '@/lib/format';

interface ProductMatrix {
  productId: string;
  productName: string;
  unit: string;
  isActive: boolean;
  channels: Record<Channel, number>;
  total: number;
}

interface MonthlyResp {
  period: { month: number; year: number; label: string };
  total: { quantity: number; entries: number };
  channels: ChannelTotals;
  products: ProductSummary[];
  productsCount: number;
  channelsUsed: number;
  productMatrix: ProductMatrix[];
  trend: { date: string; quantity: number }[];
  insights: {
    mostDispatchedProduct: ProductSummary | null;
    leastDispatchedProduct: ProductSummary | null;
    mostActiveChannel: Channel | null;
    avgDailyQuantity: number;
    peakDay: { date: string; quantity: number } | null;
  };
}

export default function MonthlyReports() {
  const now = dayjs();
  const [month, setMonth] = useState(now.month() + 1);
  const [year, setYear] = useState(now.year());

  const { data, isLoading } = useQuery<MonthlyResp>({
    queryKey: ['monthly', month, year],
    queryFn: () => api(`/reports/monthly?month=${month}&year=${year}`),
  });

  const exportUrl = `${API_URL}/reports/export?type=monthly&month=${month}&year=${year}`;
  const totalQty = data?.total.quantity ?? 0;

  return (
    <div>
      <PageHeader
        title="Monthly Report"
        subtitle={monthLabel(month, year)}
        actions={
          <>
            <select className="input w-40" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {Array.from({ length: 12 }).map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {dayjs().month(i).format('MMMM')}
                </option>
              ))}
            </select>
            <select className="input w-28" value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {Array.from({ length: 6 }).map((_, i) => {
                const y = now.year() - i;
                return (
                  <option key={y} value={y}>
                    {y}
                  </option>
                );
              })}
            </select>
            <a href={exportUrl} className="btn-secondary" target="_blank" rel="noreferrer">
              <Download size={16} /> Export CSV
            </a>
          </>
        }
      />

      {isLoading || !data ? (
        <LoadingBlock />
      ) : data.total.entries === 0 ? (
        <EmptyState title="No dispatches in this month" />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard label="Total units" value={num(data.total.quantity)} accent="bg-brand-800" icon={<Boxes size={18} />} />
            <StatCard label="Total entries" value={data.total.entries} />
            <StatCard label="Products dispatched" value={data.productsCount} />
            <StatCard label="Channels used" value={`${data.channelsUsed}/4`} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
            <InsightCard icon={<Trophy size={16} />} label="Most dispatched" value={data.insights.mostDispatchedProduct?.productName ?? '—'} sub={data.insights.mostDispatchedProduct ? `${num(data.insights.mostDispatchedProduct.quantity)} units` : undefined} />
            <InsightCard icon={<TrendingDown size={16} />} label="Least dispatched" value={data.insights.leastDispatchedProduct?.productName ?? '—'} sub={data.insights.leastDispatchedProduct ? `${num(data.insights.leastDispatchedProduct.quantity)} units` : undefined} />
            <InsightCard icon={<Zap size={16} />} label="Top channel" value={data.insights.mostActiveChannel ? CHANNEL_META[data.insights.mostActiveChannel].label : '—'} />
            <InsightCard icon={<CalendarDays size={16} />} label="Avg daily" value={num(data.insights.avgDailyQuantity)} sub="units/day" />
            <InsightCard icon={<Trophy size={16} />} label="Peak day" value={data.insights.peakDay ? dayjs(data.insights.peakDay.date).format('DD MMM') : '—'} sub={data.insights.peakDay ? `${num(data.insights.peakDay.quantity)} units` : undefined} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            <div className="card lg:col-span-2">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-semibold">Daily trend</h2>
              </div>
              <div className="p-3 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.trend.map((t) => ({ ...t, day: dayjs(t.date).format('DD') }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                    <Bar dataKey="quantity" fill="#1f2d3d" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="card">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-semibold">Channel share</h2>
              </div>
              <div className="p-3 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={(Object.keys(CHANNEL_META) as Channel[]).map((c) => ({
                        name: CHANNEL_META[c].label,
                        value: data.channels[c].quantity,
                        channel: c,
                      }))}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {(Object.keys(CHANNEL_META) as Channel[]).map((c) => (
                        <Cell key={c} fill={CHANNEL_META[c].color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card mb-6">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-semibold">Channel breakdown</h2>
            </div>
            <table className="table-base">
              <thead>
                <tr>
                  <th>Channel</th>
                  <th className="text-right">Quantity</th>
                  <th className="text-right">Entries</th>
                  <th className="text-right">Share</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(CHANNEL_META) as Channel[]).map((ch) => {
                  const q = data.channels[ch].quantity;
                  const pct = totalQty ? ((q / totalQty) * 100).toFixed(1) : '0';
                  return (
                    <tr key={ch}>
                      <td>
                        <span className={`badge text-white ${CHANNEL_META[ch].accent}`}>
                          {CHANNEL_META[ch].label}
                        </span>
                      </td>
                      <td className="text-right font-semibold">{num(q)}</td>
                      <td className="text-right text-slate-500">{data.channels[ch].entries}</td>
                      <td className="text-right text-slate-500">{pct}%</td>
                    </tr>
                  );
                })}
                <tr className="bg-slate-50 font-semibold">
                  <td>Total</td>
                  <td className="text-right">{num(data.total.quantity)}</td>
                  <td className="text-right">{data.total.entries}</td>
                  <td className="text-right">100%</td>
                </tr>
              </tbody>
            </table>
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
                    <th className="text-right">Monthly Total</th>
                  </tr>
                </thead>
                <tbody>
                  {data.productMatrix.map((p) => (
                    <tr key={p.productId}>
                      <td className="font-medium">
                        {p.productName}
                        {!p.isActive && <span className="badge bg-slate-100 text-slate-500 ml-2">Inactive</span>}
                      </td>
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

function InsightCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  sub?: string;
}) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
        {icon}
        <span>{label}</span>
      </div>
      <p className="text-base font-semibold text-slate-900 truncate">{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
    </div>
  );
}
