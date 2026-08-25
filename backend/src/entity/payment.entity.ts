import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

import { CoreEntity } from './core.entity';
import { Order } from './order.entity';
import { PaymentMethod, PaymentStatus } from '../common/enums/payment.enums';

@Entity({ name: 'payments' })
export class Payment extends CoreEntity {
  @Column({ type: 'varchar', unique: true })
  reference: string;

  @ManyToOne(() => Order, (order) => order.payments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column({ type: 'bigint' })
  amount: string;

  @Column({ type: 'bigint', default: 0 })
  refundedAmount: string;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
  status: PaymentStatus;

  @Column({ type: 'enum', enum: PaymentMethod })
  method: PaymentMethod;

  @Column({ type: 'timestamptz', nullable: true })
  capturedAt: Date | null;
}
