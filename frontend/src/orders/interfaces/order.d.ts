import type { CoreEntity } from "@/common/interfaces/core-entity";

export enum OrderStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  SHIPPED = "shipped",
  DELIVERED = "delivered",
  CANCELLED = "cancelled",
}

export interface OrderItem {
  id: string;
  label: string;
  quantity: number;

  unitPrice: number;
}

export interface Order extends CoreEntity {
  reference: string;
  status: OrderStatus;
  totalAmount: number;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
}

export interface OrderStatusHistory {
  id: string;
  status: OrderStatus;
  reason: string | null;
  createdAt: string;
}

export interface OrderStats {
  total: number;
  pending: number;
  delivered: number;
  revenue: number;
}
