import { DataSource } from 'typeorm';

import SeedInterface from './seed.interface';
import { User } from '../entity/user.entity';
import { UserRole, UserStatus } from '../common/enums/user.enums';
import { hash } from '../common/utils/hash.utils';

export class UserSeed extends SeedInterface {
  async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(User);

    const count = await repository.count();
    if (count > 0) {
      console.log('Users already seeded, skipping...');
      return;
    }

    const owner = repository.create({
      name: 'Owner',
      email: process.env.OWNER_EMAIL ?? 'owner@example.com',
      phone: '0550000000',
      passwordHash: await hash(process.env.OWNER_PASSWORD ?? 'ChangeMe123!'),
      role: UserRole.OWNER,
      status: UserStatus.ACTIVE,
    });

    await repository.save(owner);

    console.log(`Seeded owner: ${owner.email}`);
  }
}
