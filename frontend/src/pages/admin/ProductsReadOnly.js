import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader, LoadingBlock, EmptyState } from '@/components/ui';
import { Package } from 'lucide-react';
export default function ProductsReadOnly() {
    const { data, isLoading } = useQuery({
        queryKey: ['products', 'all'],
        queryFn: () => api('/products?includeInactive=true'),
    });
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: "Products", subtitle: "Product catalogue (read only)" }), isLoading ? (_jsx(LoadingBlock, {})) : !data?.products.length ? (_jsx(EmptyState, { title: "No products", icon: _jsx(Package, { size: 20 }) })) : (_jsx("div", { className: "card overflow-x-auto", children: _jsxs("table", { className: "table-base", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Name" }), _jsx("th", { children: "Category" }), _jsx("th", { children: "Unit" }), _jsx("th", { children: "Status" })] }) }), _jsx("tbody", { children: data.products.map((p) => (_jsxs("tr", { children: [_jsx("td", { className: "font-medium", children: p.name }), _jsx("td", { className: "text-slate-500", children: p.category ?? '—' }), _jsx("td", { className: "text-slate-600", children: p.unit }), _jsx("td", { children: p.isActive ? (_jsx("span", { className: "badge bg-emerald-100 text-emerald-700", children: "Active" })) : (_jsx("span", { className: "badge bg-slate-100 text-slate-600", children: "Inactive" })) })] }, p.id))) })] }) }))] }));
}
