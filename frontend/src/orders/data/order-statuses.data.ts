import { OrderStatus } from "../interfaces/order.d";

export const orderStatuses = [
  { value: OrderStatus.PENDING, label: "statuses.pending", color: "warning" },
  { value: OrderStatus.CONFIRMED, label: "statuses.confirmed", color: "primary" },
  { value: OrderStatus.SHIPPED, label: "statuses.shipped", color: "primary" },
  { value: OrderStatus.DELIVERED, label: "statuses.delivered", color: "success" },
  { value: OrderStatus.CANCELLED, label: "statuses.cancelled", color: "destructive" },
] as const;

export const cancellableStatuses: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
];
