import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { CHANNEL_META, type Channel, type ChannelTotals, type DispatchEntry } from '@/types';
import { PageHeader, StatCard, LoadingBlock, EmptyState } from '@/components/ui';
import { MessageCircle, ShoppingBag, Globe, MapPin, Package, Clock } from 'lucide-react';
import { formatDateTime, num, todayISO, formatDay } from '@/lib/format';

const ICONS: Record<Channel, typeof MessageCircle> = {
  WHATSAPP: MessageCircle,
  SHOPIFY: ShoppingBag,
  WEBSITE: Globe,
  LOCAL: MapPin,
};

interface AdminDashboardData {
  date: string;
  channels: ChannelTotals;
  total: { quantity: number; entries: number };
  recent: DispatchEntry[];
}

export default function AdminDashboard() {
  const today = todayISO();
  const { data, isLoading } = useQuery<AdminDashboardData>({
    queryKey: ['admin-dashboard', today],
    queryFn: () => api(`/dashboard/admin?date=${today}`),
    refetchInterval: 30_000,
  });

  if (isLoading || !data) return <LoadingBlock />;

  return (
    <div>
      <PageHeader
        title="Today's Dispatches"
        subtitle={formatDay(today)}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {(Object.keys(CHANNEL_META) as Channel[]).map((ch) => {
          const meta = CHANNEL_META[ch];
          const Icon = ICONS[ch];
          const stat = data.channels[ch];
          return (
            <Link
              key={ch}
              to={`/admin/dispatch/${meta.slug}`}
              className="card p-5 hover:shadow-md transition-shadow block group"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`h-9 w-9 rounded-lg ${meta.accent} text-white grid place-items-center`}>
                      <Icon size={18} />
                    </div>
                    <p className="font-semibold text-slate-900">{meta.label}</p>
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{num(stat.quantity)}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {stat.entries} {stat.entries === 1 ? 'entry' : 'entries'} today
                  </p>
                </div>
                <div className="text-xs font-medium text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  Open →
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Total units today"
          value={num(data.total.quantity)}
          sub={`${data.total.entries} ${data.total.entries === 1 ? 'entry' : 'entries'}`}
          icon={<Package size={18} />}
          accent="bg-brand-800"
        />
        <StatCard
          label="Top channel today"
          value={topChannel(data.channels)}
          icon={<Clock size={18} />}
          accent="bg-emerald-600"
        />
        <StatCard
          label="Channels used"
          value={Object.values(data.channels).filter((c) => c.quantity > 0).length}
          sub="out of 4"
          icon={<Globe size={18} />}
          accent="bg-amber-500"
        />
      </div>

      <div className="card">
        <div className="p-5 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Recent entries</h2>
          <p className="text-xs text-slate-500 mt-0.5">Latest 10 dispatches for today</p>
        </div>
        {data.recent.length === 0 ? (
          <EmptyState title="No dispatches yet today" hint="Open a channel above to add one." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Product</th>
                  <th className="text-right">Quantity</th>
                  <th>Channel</th>
                  <th>By</th>
                </tr>
              </thead>
              <tbody>
                {data.recent.map((e) => (
                  <tr key={e.id}>
                    <td className="text-slate-500">{formatDateTime(e.createdAt)}</td>
                    <td className="font-medium">{e.product.name}</td>
                    <td className="text-right font-semibold">{num(e.quantity)} {e.product.unit}</td>
                    <td>
                      <span className={`badge text-white ${CHANNEL_META[e.channel].accent}`}>
                        {CHANNEL_META[e.channel].label}
                      </span>
                    </td>
                    <td className="text-slate-500">{e.createdBy.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function topChannel(ch: ChannelTotals): string {
  const entries = (Object.entries(ch) as [Channel, { quantity: number }][]).sort(
    (a, b) => b[1].quantity - a[1].quantity,
  );
  if (!entries[0] || entries[0][1].quantity === 0) return '—';
  return CHANNEL_META[entries[0][0]].label;
}
