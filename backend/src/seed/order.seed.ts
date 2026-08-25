import { DataSource } from 'typeorm';

import SeedInterface from './seed.interface';
import { Order } from '../entity/order.entity';
import { OrderItem } from '../entity/order-item.entity';
import { OrderStatusHistory } from '../entity/order-status-history.entity';
import { OrderStatus } from '../common/enums/order.enums';
import { generateReference } from '../common/utils/reference.utils';

export class OrderSeed extends SeedInterface {
  async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(Order);

    const count = await repository.count();
    if (count > 0) {
      console.log('Orders already seeded, skipping...');
      return;
    }

    const samples = [
      {
        customerName: 'Amina Belkacem',
        customerEmail: 'amina@example.com',
        status: OrderStatus.DELIVERED,
        items: [{ label: 'Blue mug', quantity: 2, unitPrice: 125000 }],
      },
      {
        customerName: 'Yacine Haddad',
        customerEmail: 'yacine@example.com',
        status: OrderStatus.PENDING,
        items: [
          { label: 'Notebook', quantity: 1, unitPrice: 45000 },
          { label: 'Pen set', quantity: 3, unitPrice: 30000 },
        ],
      },
      {
        customerName: 'Sofia Meziane',
        customerEmail: 'sofia@example.com',
        status: OrderStatus.CANCELLED,
        items: [{ label: 'Desk lamp', quantity: 1, unitPrice: 480000 }],
      },
    ];

    for (const sample of samples) {
      const totalAmount = sample.items.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      );

      const order = await repository.save(
        repository.create({
          reference: generateReference('ORD'),
          status: sample.status,
          totalAmount: String(totalAmount),
          customerName: sample.customerName,
          customerEmail: sample.customerEmail,
          items: sample.items.map((item) =>
            dataSource.getRepository(OrderItem).create({
              label: item.label,
              quantity: item.quantity,
              unitPrice: String(item.unitPrice),
            }),
          ),
        }),
      );

      const historyRepository = dataSource.getRepository(OrderStatusHistory);

      const transitions: { status: OrderStatus; reason: string }[] = [
        { status: OrderStatus.PENDING, reason: 'Order created' },
      ];

      if (sample.status !== OrderStatus.PENDING) {
        transitions.push({
          status: sample.status,
          reason: `Seeded as ${sample.status}`,
        });
      }

      await historyRepository.save(
        transitions.map((transition) =>
          historyRepository.create({
            order: { id: order.id },
            status: transition.status,
            reason: transition.reason,
          }),
        ),
      );
    }

    console.log(`Seeded ${samples.length} orders`);
  }
}
