import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import clsx from 'clsx';
import { todayISO } from '@/lib/format';
import dayjs from 'dayjs';
export function makePeriod(mode, extra) {
    const today = todayISO();
    if (mode === 'today')
        return { mode, date: today, label: `Today · ${dayjs(today).format('DD MMM YYYY')}` };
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
export function DateSelector({ value, onChange, showMonthly = true, showCustom = true, }) {
    const [openPicker, setOpenPicker] = useState(null);
    const [tmpDate, setTmpDate] = useState(value.date ?? todayISO());
    const [tmpStart, setTmpStart] = useState(value.startDate ?? todayISO());
    const [tmpEnd, setTmpEnd] = useState(value.endDate ?? todayISO());
    const [tmpMonth, setTmpMonth] = useState(value.month ?? dayjs().month() + 1);
    const [tmpYear, setTmpYear] = useState(value.year ?? dayjs().year());
    const btn = (active) => clsx('px-3 py-1.5 text-sm rounded-md transition-colors', active ? 'bg-brand-800 text-white' : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50');
    return (_jsxs("div", { className: "card p-4 mb-6", children: [_jsx("div", { className: "flex flex-col sm:flex-row sm:items-center gap-3 justify-between", children: _jsxs("div", { children: [_jsx("p", { className: "text-xs text-slate-500 uppercase tracking-wider font-medium", children: "Reporting period" }), _jsx("p", { className: "text-lg font-semibold text-slate-900", children: value.label })] }) }), _jsxs("div", { className: "flex flex-wrap gap-2 mt-4", children: [_jsx("button", { className: btn(value.mode === 'today'), onClick: () => onChange(makePeriod('today')), children: "Today" }), _jsx("button", { className: btn(value.mode === 'yesterday'), onClick: () => onChange(makePeriod('yesterday')), children: "Yesterday" }), _jsx("button", { className: btn(value.mode === 'date'), onClick: () => setOpenPicker(openPicker === 'date' ? null : 'date'), children: "Select Date" }), showMonthly && (_jsxs(_Fragment, { children: [_jsx("button", { className: btn(value.mode === 'thisMonth'), onClick: () => onChange(makePeriod('thisMonth')), children: "This Month" }), _jsx("button", { className: btn(value.mode === 'lastMonth'), onClick: () => onChange(makePeriod('lastMonth')), children: "Previous Month" }), _jsx("button", { className: btn(value.mode === 'custom' && value.month !== undefined), onClick: () => setOpenPicker(openPicker === 'month' ? null : 'month'), children: "Select Month" })] })), showCustom && (_jsx("button", { className: btn(value.mode === 'custom' && !value.month), onClick: () => setOpenPicker(openPicker === 'range' ? null : 'range'), children: "Custom Range" }))] }), openPicker === 'date' && (_jsxs("div", { className: "mt-4 flex flex-wrap gap-2 items-end", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Date" }), _jsx("input", { type: "date", className: "input", value: tmpDate, onChange: (e) => setTmpDate(e.target.value), max: todayISO() })] }), _jsx("button", { className: "btn-primary", onClick: () => {
                            onChange(makePeriod('date', { date: tmpDate }));
                            setOpenPicker(null);
                        }, children: "Apply" })] })), openPicker === 'month' && (_jsxs("div", { className: "mt-4 flex flex-wrap gap-2 items-end", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Month" }), _jsx("select", { className: "input", value: tmpMonth, onChange: (e) => setTmpMonth(Number(e.target.value)), children: Array.from({ length: 12 }).map((_, i) => (_jsx("option", { value: i + 1, children: dayjs().month(i).format('MMMM') }, i + 1))) })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Year" }), _jsx("select", { className: "input", value: tmpYear, onChange: (e) => setTmpYear(Number(e.target.value)), children: Array.from({ length: 6 }).map((_, i) => {
                                    const y = dayjs().year() - i;
                                    return (_jsx("option", { value: y, children: y }, y));
                                }) })] }), _jsx("button", { className: "btn-primary", onClick: () => {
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
                        }, children: "Apply" })] })), openPicker === 'range' && (_jsxs("div", { className: "mt-4 flex flex-wrap gap-2 items-end", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "From" }), _jsx("input", { type: "date", className: "input", value: tmpStart, onChange: (e) => setTmpStart(e.target.value), max: todayISO() })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "To" }), _jsx("input", { type: "date", className: "input", value: tmpEnd, onChange: (e) => setTmpEnd(e.target.value), max: todayISO() })] }), _jsx("button", { className: "btn-primary", onClick: () => {
                            if (!tmpStart || !tmpEnd || tmpEnd < tmpStart)
                                return;
                            onChange(makePeriod('custom', { startDate: tmpStart, endDate: tmpEnd }));
                            setOpenPicker(null);
                        }, children: "Apply" })] }))] }));
}
