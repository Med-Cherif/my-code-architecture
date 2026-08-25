import dataSource from '../database/data-source';
import { OrderSeed } from './order.seed';
import { PermissionSeed } from './permission.seed';
import { UserSeed } from './user.seed';

async function run() {
  await dataSource.initialize();

  try {
    await new PermissionSeed().run(dataSource);
    await new UserSeed().run(dataSource);
    await new OrderSeed().run(dataSource);

    console.log('Seeding complete.');
  } finally {
    await dataSource.destroy();
  }
}

run().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
