import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, API_URL } from '@/lib/api';
import { PageHeader, StatCard, LoadingBlock, EmptyState } from '@/components/ui';
import { CHANNEL_META, type Channel, type ChannelTotals, type DispatchEntry, type ProductSummary } from '@/types';
import { Download, Boxes } from 'lucide-react';
import { formatDay, formatDateTime, num, todayISO } from '@/lib/format';

interface DailyResp {
  date: string;
  total: { quantity: number; entries: number };
  channels: ChannelTotals;
  products: ProductSummary[];
  entries: DispatchEntry[];
}

export default function DailyReports() {
  const [date, setDate] = useState(todayISO());

  const { data, isLoading } = useQuery<DailyResp>({
    queryKey: ['daily', date],
    queryFn: () => api(`/reports/daily?date=${date}`),
  });

  const exportUrl = `${API_URL}/reports/export?type=daily&date=${date}`;

  return (
    <div>
      <PageHeader
        title="Daily Report"
        subtitle={formatDay(date)}
        actions={
          <>
            <input
              type="date"
              className="input"
              value={date}
              max={todayISO()}
              onChange={(e) => setDate(e.target.value)}
            />
            <a
              href={exportUrl}
              className="btn-secondary"
              target="_blank"
              rel="noreferrer"
            >
              <Download size={16} /> Export CSV
            </a>
          </>
        }
      />

      {isLoading || !data ? (
        <LoadingBlock />
      ) : data.total.entries === 0 ? (
        <EmptyState title="No dispatches on this date" hint="Try a different date." icon={<Boxes size={20} />} />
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            <div className="card">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-semibold">Channel breakdown</h2>
              </div>
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Channel</th>
                    <th className="text-right">Quantity</th>
                    <th className="text-right">Entries</th>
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
                      <td className="text-right text-slate-500">{data.channels[ch].entries}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-semibold">
                    <td>Total</td>
                    <td className="text-right">{num(data.total.quantity)}</td>
                    <td className="text-right">{data.total.entries}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="card">
              <div className="p-5 border-b border-slate-200">
                <h2 className="font-semibold">Product breakdown</h2>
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
              <h2 className="font-semibold">All entries on {formatDay(date)}</h2>
            </div>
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
                  {data.entries.map((e) => (
                    <tr key={e.id}>
                      <td className="text-slate-500">{formatDateTime(e.createdAt)}</td>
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
