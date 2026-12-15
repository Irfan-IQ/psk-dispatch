import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Product } from '@/types';
import { PageHeader, LoadingBlock, EmptyState } from '@/components/ui';
import { Package } from 'lucide-react';

export default function ProductsReadOnly() {
  const { data, isLoading } = useQuery<{ products: Product[] }>({
    queryKey: ['products', 'all'],
    queryFn: () => api('/products?includeInactive=true'),
  });

  return (
    <div>
      <PageHeader title="Products" subtitle="Product catalogue (read only)" />
      {isLoading ? (
        <LoadingBlock />
      ) : !data?.products.length ? (
        <EmptyState title="No products" icon={<Package size={20} />} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.products.map((p) => (
                <tr key={p.id}>
                  <td className="font-medium">{p.name}</td>
                  <td className="text-slate-500">{p.category ?? '—'}</td>
                  <td className="text-slate-600">{p.unit}</td>
                  <td>
                    {p.isActive ? (
                      <span className="badge bg-emerald-100 text-emerald-700">Active</span>
                    ) : (
                      <span className="badge bg-slate-100 text-slate-600">Inactive</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
