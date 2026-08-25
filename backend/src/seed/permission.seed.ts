import { DataSource } from 'typeorm';

import SeedInterface from './seed.interface';
import { Permission } from '../entity/permission.entity';
import { PermissionType } from '../permissions/permissions.constants';

export class PermissionSeed extends SeedInterface {
  async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(Permission);

    const existing = await repository.find();
    const existingNames = new Set(existing.map((item) => item.name));

    const missing = Object.values(PermissionType).filter(
      (name) => !existingNames.has(name),
    );

    if (!missing.length) {
      console.log('Permissions already seeded, skipping...');
      return;
    }

    await repository.save(
      missing.map((name) =>
        repository.create({
          name,
          description: describePermission(name),
        }),
      ),
    );

    console.log(`Seeded ${missing.length} permission(s)`);
  }
}

function describePermission(name: string): string {
  const [resource, action] = name.split(':');
  return `${action === 'edit' ? 'Manage' : 'View'} ${resource}`;
}
