import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
dayjs.extend(utc);
dayjs.extend(timezone);
export const TZ = 'Asia/Kolkata';
export function todayISO() {
    return dayjs().tz(TZ).format('YYYY-MM-DD');
}
export function formatDate(d, fmt = 'DD MMM YYYY') {
    if (!d)
        return '';
    return dayjs(d).tz(TZ).format(fmt);
}
export function formatDateTime(d) {
    return dayjs(d).tz(TZ).format('DD MMM YYYY, hh:mm A');
}
export function formatDay(d) {
    return dayjs(d).tz(TZ).format('DD MMM YYYY');
}
export function monthLabel(month, year) {
    return dayjs(`${year}-${String(month).padStart(2, '0')}-01`).format('MMMM YYYY');
}
export function num(n) {
    return n.toLocaleString('en-IN');
}
