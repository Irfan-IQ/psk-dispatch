export type Role = 'HEAD_MONITOR' | 'ADMIN';
export type Channel = 'ONLINE' | 'LOCAL';

export const CHANNELS: Channel[] = ['ONLINE', 'LOCAL'];

export const CHANNEL_META: Record<
  Channel,
  { label: string; slug: string; accent: string; color: string }
> = {
  ONLINE: { label: 'Online Orders', slug: 'online', accent: 'bg-blue-600', color: '#2563eb' },
  LOCAL: { label: 'Local Orders', slug: 'local', accent: 'bg-amber-500', color: '#f59e0b' },
};

export interface User {
  id: string;
  name: string;
  username: string;
  role: Role;
  isActive?: boolean;
  createdAt?: string;
}

export interface Product {
  id: string;
  name: string;
  category?: string | null;
  unit: string;
  description?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DispatchEntry {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  channel: Channel;
  dispatchDate: string;
  createdBy: { id: string; name: string; username: string };
  createdAt: string;
  updatedAt: string;
}

export interface Totals {
  quantity: number;
  entries: number;
}

export interface ChannelTotals {
  ONLINE: Totals;
  LOCAL: Totals;
}

export interface ProductSummary {
  productId: string;
  productName: string;
  unit: string;
  quantity: number;
  entries: number;
}

export interface AuditLog {
  id: string;
  userId: string;
  entityType: string;
  entityId: string;
  action: string;
  oldValues: unknown;
  newValues: unknown;
  createdAt: string;
  user: { id: string; name: string; username: string; role: Role };
}
