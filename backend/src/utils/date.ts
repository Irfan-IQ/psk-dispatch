import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

export const TZ = 'Asia/Kolkata';

export function todayInTZ(): string {
  return dayjs().tz(TZ).format('YYYY-MM-DD');
}

export function parseBusinessDate(input: string): Date {
  // Treat input as YYYY-MM-DD in Asia/Kolkata and return a Date at 00:00 of that day stored as UTC midnight
  const d = dayjs.tz(input, 'YYYY-MM-DD', TZ);
  if (!d.isValid()) throw new Error(`Invalid date: ${input}`);
  // Store as UTC midnight of the same calendar date (Prisma @db.Date keeps only date part)
  return new Date(Date.UTC(d.year(), d.month(), d.date()));
}

export function monthRange(year: number, month: number): { start: Date; end: Date; days: string[] } {
  // month is 1-12
  const start = dayjs.tz(`${year}-${String(month).padStart(2, '0')}-01`, 'YYYY-MM-DD', TZ);
  const end = start.endOf('month');
  const days: string[] = [];
  for (let d = start; d.isBefore(end) || d.isSame(end, 'day'); d = d.add(1, 'day')) {
    days.push(d.format('YYYY-MM-DD'));
  }
  return {
    start: new Date(Date.UTC(start.year(), start.month(), start.date())),
    end: new Date(Date.UTC(end.year(), end.month(), end.date())),
    days,
  };
}

export function rangeDays(startStr: string, endStr: string): string[] {
  const s = dayjs.tz(startStr, 'YYYY-MM-DD', TZ);
  const e = dayjs.tz(endStr, 'YYYY-MM-DD', TZ);
  if (!s.isValid() || !e.isValid() || e.isBefore(s)) throw new Error('Invalid range');
  const out: string[] = [];
  for (let d = s; d.isBefore(e) || d.isSame(e, 'day'); d = d.add(1, 'day')) {
    out.push(d.format('YYYY-MM-DD'));
  }
  return out;
}

export function formatDate(d: Date | string): string {
  return dayjs(d).tz(TZ).format('YYYY-MM-DD');
}
