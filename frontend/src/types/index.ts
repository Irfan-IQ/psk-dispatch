export type Role = 'HEAD_MONITOR' | 'ADMIN';
export type Channel = 'WHATSAPP' | 'SHOPIFY' | 'WEBSITE' | 'LOCAL';

export const CHANNELS: Channel[] = ['WHATSAPP', 'SHOPIFY', 'WEBSITE', 'LOCAL'];

export const CHANNEL_META: Record<
  Channel,
  { label: string; slug: string; accent: string; color: string }
> = {
  WHATSAPP: { label: 'WhatsApp', slug: 'whatsapp', accent: 'bg-[#25D366]', color: '#25D366' },
  SHOPIFY: { label: 'Shopify', slug: 'shopify', accent: 'bg-violet-500', color: '#8b5cf6' },
  WEBSITE: { label: 'Official Website', slug: 'website', accent: 'bg-blue-600', color: '#2563eb' },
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
  WHATSAPP: Totals;
  SHOPIFY: Totals;
  WEBSITE: Totals;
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
