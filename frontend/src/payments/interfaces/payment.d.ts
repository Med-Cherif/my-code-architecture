import type { CoreEntity } from "@/common/interfaces/core-entity";

export enum PaymentStatus {
  PENDING = "pending",
  CAPTURED = "captured",
  FAILED = "failed",
  REFUNDED = "refunded",
}

export enum PaymentMethod {
  CARD = "card",
  WALLET = "wallet",
  TRANSFER = "transfer",
}

export interface Payment extends CoreEntity {
  reference: string;
  orderId: string;
  orderReference: string;

  amount: number;
  refundedAmount: number;
  status: PaymentStatus;
  method: PaymentMethod;
  capturedAt: string | null;
}

export interface PaymentStats {
  captured: number;
  refunded: number;
  failedCount: number;
}
