import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

export const TZ = 'Asia/Kolkata';

export function todayISO(): string {
  return dayjs().tz(TZ).format('YYYY-MM-DD');
}

export function formatDate(d: string | Date, fmt = 'DD MMM YYYY'): string {
  if (!d) return '';
  return dayjs(d).tz(TZ).format(fmt);
}

export function formatDateTime(d: string | Date): string {
  return dayjs(d).tz(TZ).format('DD MMM YYYY, hh:mm A');
}

export function formatDay(d: string | Date): string {
  return dayjs(d).tz(TZ).format('DD MMM YYYY');
}

export function monthLabel(month: number, year: number): string {
  return dayjs(`${year}-${String(month).padStart(2, '0')}-01`).format('MMMM YYYY');
}

export function num(n: number): string {
  return n.toLocaleString('en-IN');
}
