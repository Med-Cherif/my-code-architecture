import { Column, Entity, OneToMany } from 'typeorm';

import { CoreEntity } from './core.entity';
import { OrderItem } from './order-item.entity';
import { OrderStatusHistory } from './order-status-history.entity';
import { Payment } from './payment.entity';
import { OrderStatus } from '../common/enums/order.enums';

@Entity({ name: 'orders' })
export class Order extends CoreEntity {
  @Column({ type: 'varchar', unique: true })
  reference: string;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  @Column({ type: 'bigint' })
  totalAmount: string;

  @Column({ type: 'varchar' })
  customerName: string;

  @Column({ type: 'varchar' })
  customerEmail: string;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];

  @OneToMany(() => OrderStatusHistory, (history) => history.order)
  statusHistory: OrderStatusHistory[];

  @OneToMany(() => Payment, (payment) => payment.order)
  payments: Payment[];
}
