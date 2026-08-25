import { PaymentMethod, PaymentStatus } from "../interfaces/payment.d";

export const paymentStatuses = [
  { value: PaymentStatus.PENDING, label: "statuses.pending", color: "warning" },
  { value: PaymentStatus.CAPTURED, label: "statuses.captured", color: "success" },
  { value: PaymentStatus.FAILED, label: "statuses.failed", color: "destructive" },
  { value: PaymentStatus.REFUNDED, label: "statuses.refunded", color: "secondary" },
] as const;

export const paymentMethods = [
  { value: PaymentMethod.CARD, label: "methods.card" },
  { value: PaymentMethod.WALLET, label: "methods.wallet" },
  { value: PaymentMethod.TRANSFER, label: "methods.transfer" },
] as const;
