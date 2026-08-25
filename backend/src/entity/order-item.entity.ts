import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

import { CoreEntity } from './core.entity';
import { Order } from './order.entity';

@Entity({ name: 'order_items' })
export class OrderItem extends CoreEntity {
  @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column({ type: 'varchar' })
  label: string;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'bigint' })
  unitPrice: string;
}
