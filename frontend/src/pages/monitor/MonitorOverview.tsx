import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { PageHeader, StatCard, LoadingBlock, EmptyState } from '@/components/ui';
import { DateSelector, makePeriod, type Period } from '@/components/DateSelector';
import { CHANNEL_META, type Channel, type ChannelTotals, type ProductSummary } from '@/types';
import { Package, Layers, Boxes, TrendingUp } from 'lucide-react';
import { num } from '@/lib/format';

interface MonitorResp {
  period: { date?: string; startDate?: string; endDate?: string };
  total: { quantity: number; entries: number };
  channels: ChannelTotals;
  products: ProductSummary[];
  productsCount: number;
  channelsUsed: number;
}

export default function MonitorOverview() {
  const [period, setPeriod] = useState<Period>(makePeriod('today'));

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (period.date) p.set('date', period.date);
    if (period.startDate) p.set('startDate', period.startDate);
    if (period.endDate) p.set('endDate', period.endDate);
    return p.toString();
  }, [period]);

  const { data, isLoading } = useQuery<MonitorResp>({
    queryKey: ['monitor', params],
    queryFn: () => api(`/dashboard/monitor?${params}`),
  });

  const totalQty = data?.total.quantity ?? 0;

  return (
    <div>
      <PageHeader title="Business Overview" subtitle="Dispatch activity across all channels" />
      <DateSelector value={period} onChange={setPeriod} />

      {isLoading || !data ? (
        <LoadingBlock />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              label="Total units"
              value={num(totalQty)}
              sub={`${data.total.entries} entries`}
              icon={<Boxes size={18} />}
              accent="bg-brand-800"
            />
            <StatCard
              label="Products dispatched"
              value={data.productsCount}
              icon={<Package size={18} />}
              accent="bg-emerald-600"
            />
            <StatCard
              label="Channels used"
              value={`${data.channelsUsed}/4`}
              icon={<Layers size={18} />}
              accent="bg-blue-600"
            />
            <StatCard
              label="Avg per entry"
              value={data.total.entries ? Math.round(totalQty / data.total.entries) : 0}
              icon={<TrendingUp size={18} />}
              accent="bg-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            <div className="card">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-semibold">Channel breakdown</h2>
              </div>
              <div className="p-5 space-y-3">
                {(Object.keys(CHANNEL_META) as Channel[]).map((ch) => {
                  const meta = CHANNEL_META[ch];
                  const stat = data.channels[ch];
                  const pct = totalQty ? Math.round((stat.quantity / totalQty) * 100) : 0;
                  return (
                    <Link
                      key={ch}
                      to={`/monitor/channels/${meta.slug}`}
                      className="block hover:bg-slate-50 rounded-lg p-2 -m-2 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <div className={`h-3 w-3 rounded-sm ${meta.accent}`} />
                          <span className="text-sm font-medium">{meta.label}</span>
                        </div>
                        <span className="text-sm font-semibold">
                          {num(stat.quantity)} <span className="text-xs text-slate-500">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${meta.accent}`} style={{ width: `${pct}%` }} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="card">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-semibold">Product breakdown</h2>
              </div>
              {data.products.length === 0 ? (
                <EmptyState title="No dispatches in this period" />
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.products.slice(0, 10).map((p) => {
                    const pct = totalQty ? Math.round((p.quantity / totalQty) * 100) : 0;
                    return (
                      <Link
                        to={`/monitor/products/${p.productId}`}
                        key={p.productId}
                        className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                      >
                        <div>
                          <p className="text-sm font-medium">{p.productName}</p>
                          <p className="text-xs text-slate-500">
                            {p.entries} entries · {pct}%
                          </p>
                        </div>
                        <p className="text-sm font-semibold">
                          {num(p.quantity)} <span className="text-xs text-slate-500">{p.unit}</span>
                        </p>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
