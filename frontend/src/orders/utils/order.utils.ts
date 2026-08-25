import { orderStatuses, cancellableStatuses } from "../data/order-statuses.data";
import { OrderStatus } from "../interfaces/order.d";

export const getOrderStatusConfig = (status: OrderStatus) =>
  orderStatuses.find((item) => item.value === status) ?? orderStatuses[0];

export const isOrderCancellable = (status: OrderStatus) =>
  cancellableStatuses.includes(status);
