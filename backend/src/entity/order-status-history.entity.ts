import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

import { CoreEntity } from './core.entity';
import { Order } from './order.entity';
import { User } from './user.entity';
import { OrderStatus } from '../common/enums/order.enums';

@Entity({ name: 'order_status_history' })
export class OrderStatusHistory extends CoreEntity {
  @ManyToOne(() => Order, (order) => order.statusHistory, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column({ type: 'enum', enum: OrderStatus })
  status: OrderStatus;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'changedById' })
  changedBy: User | null;
}
