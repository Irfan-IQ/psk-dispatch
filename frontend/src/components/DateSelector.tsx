import { useState } from 'react';
import clsx from 'clsx';
import { todayISO } from '@/lib/format';
import dayjs from 'dayjs';

export type PeriodMode = 'today' | 'yesterday' | 'date' | 'thisMonth' | 'lastMonth' | 'custom';

export interface Period {
  mode: PeriodMode;
  date?: string;
  startDate?: string;
  endDate?: string;
  month?: number;
  year?: number;
  label: string;
}

export function makePeriod(mode: PeriodMode, extra?: Partial<Period>): Period {
  const today = todayISO();
  if (mode === 'today') return { mode, date: today, label: `Today · ${dayjs(today).format('DD MMM YYYY')}` };
  if (mode === 'yesterday') {
    const y = dayjs(today).subtract(1, 'day').format('YYYY-MM-DD');
    return { mode, date: y, label: `Yesterday · ${dayjs(y).format('DD MMM YYYY')}` };
  }
  if (mode === 'date' && extra?.date) {
    return { mode, date: extra.date, label: dayjs(extra.date).format('DD MMM YYYY') };
  }
  if (mode === 'thisMonth') {
    const s = dayjs(today).startOf('month');
    return {
      mode,
      month: s.month() + 1,
      year: s.year(),
      startDate: s.format('YYYY-MM-DD'),
      endDate: dayjs(today).endOf('month').format('YYYY-MM-DD'),
      label: s.format('MMMM YYYY'),
    };
  }
  if (mode === 'lastMonth') {
    const s = dayjs(today).subtract(1, 'month').startOf('month');
    return {
      mode,
      month: s.month() + 1,
      year: s.year(),
      startDate: s.format('YYYY-MM-DD'),
      endDate: s.endOf('month').format('YYYY-MM-DD'),
      label: s.format('MMMM YYYY'),
    };
  }
  if (mode === 'custom' && extra?.startDate && extra?.endDate) {
    return {
      mode,
      startDate: extra.startDate,
      endDate: extra.endDate,
      label: `${dayjs(extra.startDate).format('DD MMM')} – ${dayjs(extra.endDate).format('DD MMM YYYY')}`,
    };
  }
  return makePeriod('today');
}

export function DateSelector({
  value,
  onChange,
  showMonthly = true,
  showCustom = true,
}: {
  value: Period;
  onChange: (p: Period) => void;
  showMonthly?: boolean;
  showCustom?: boolean;
}) {
  const [openPicker, setOpenPicker] = useState<null | 'date' | 'month' | 'range'>(null);
  const [tmpDate, setTmpDate] = useState(value.date ?? todayISO());
  const [tmpStart, setTmpStart] = useState(value.startDate ?? todayISO());
  const [tmpEnd, setTmpEnd] = useState(value.endDate ?? todayISO());
  const [tmpMonth, setTmpMonth] = useState(value.month ?? dayjs().month() + 1);
  const [tmpYear, setTmpYear] = useState(value.year ?? dayjs().year());

  const btn = (active: boolean) =>
    clsx(
      'px-3 py-1.5 text-sm rounded-md transition-colors',
      active ? 'bg-brand-800 text-white' : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50',
    );

  return (
    <div className="card p-4 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Reporting period</p>
          <p className="text-lg font-semibold text-slate-900">{value.label}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        <button className={btn(value.mode === 'today')} onClick={() => onChange(makePeriod('today'))}>
          Today
        </button>
        <button className={btn(value.mode === 'yesterday')} onClick={() => onChange(makePeriod('yesterday'))}>
          Yesterday
        </button>
        <button className={btn(value.mode === 'date')} onClick={() => setOpenPicker(openPicker === 'date' ? null : 'date')}>
          Select Date
        </button>
        {showMonthly && (
          <>
            <button className={btn(value.mode === 'thisMonth')} onClick={() => onChange(makePeriod('thisMonth'))}>
              This Month
            </button>
            <button className={btn(value.mode === 'lastMonth')} onClick={() => onChange(makePeriod('lastMonth'))}>
              Previous Month
            </button>
            <button
              className={btn(value.mode === 'custom' && value.month !== undefined)}
              onClick={() => setOpenPicker(openPicker === 'month' ? null : 'month')}
            >
              Select Month
            </button>
          </>
        )}
        {showCustom && (
          <button
            className={btn(value.mode === 'custom' && !value.month)}
            onClick={() => setOpenPicker(openPicker === 'range' ? null : 'range')}
          >
            Custom Range
          </button>
        )}
      </div>
      {openPicker === 'date' && (
        <div className="mt-4 flex flex-wrap gap-2 items-end">
          <div>
            <label className="label">Date</label>
            <input type="date" className="input" value={tmpDate} onChange={(e) => setTmpDate(e.target.value)} max={todayISO()} />
          </div>
          <button
            className="btn-primary"
            onClick={() => {
              onChange(makePeriod('date', { date: tmpDate }));
              setOpenPicker(null);
            }}
          >
            Apply
          </button>
        </div>
      )}
      {openPicker === 'month' && (
        <div className="mt-4 flex flex-wrap gap-2 items-end">
          <div>
            <label className="label">Month</label>
            <select className="input" value={tmpMonth} onChange={(e) => setTmpMonth(Number(e.target.value))}>
              {Array.from({ length: 12 }).map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {dayjs().month(i).format('MMMM')}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Year</label>
            <select className="input" value={tmpYear} onChange={(e) => setTmpYear(Number(e.target.value))}>
              {Array.from({ length: 6 }).map((_, i) => {
                const y = dayjs().year() - i;
                return (
                  <option key={y} value={y}>
                    {y}
                  </option>
                );
              })}
            </select>
          </div>
          <button
            className="btn-primary"
            onClick={() => {
              const s = dayjs(`${tmpYear}-${String(tmpMonth).padStart(2, '0')}-01`);
              onChange({
                mode: 'custom',
                month: tmpMonth,
                year: tmpYear,
                startDate: s.startOf('month').format('YYYY-MM-DD'),
                endDate: s.endOf('month').format('YYYY-MM-DD'),
                label: s.format('MMMM YYYY'),
              });
              setOpenPicker(null);
            }}
          >
            Apply
          </button>
        </div>
      )}
      {openPicker === 'range' && (
        <div className="mt-4 flex flex-wrap gap-2 items-end">
          <div>
            <label className="label">From</label>
            <input type="date" className="input" value={tmpStart} onChange={(e) => setTmpStart(e.target.value)} max={todayISO()} />
          </div>
          <div>
            <label className="label">To</label>
            <input type="date" className="input" value={tmpEnd} onChange={(e) => setTmpEnd(e.target.value)} max={todayISO()} />
          </div>
          <button
            className="btn-primary"
            onClick={() => {
              if (!tmpStart || !tmpEnd || tmpEnd < tmpStart) return;
              onChange(makePeriod('custom', { startDate: tmpStart, endDate: tmpEnd }));
              setOpenPicker(null);
            }}
          >
            Apply
          </button>
        </div>
      )}
    </div>
  );
}
