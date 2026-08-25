import { Column, Entity, OneToMany } from 'typeorm';

import { CoreEntity } from './core.entity';
import { UserPermission } from './user-permission.entity';

@Entity({ name: 'permissions' })
export class Permission extends CoreEntity {
  @Column({ type: 'varchar', length: 50, unique: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @OneToMany(() => UserPermission, (userPermission) => userPermission.permission)
  userPermissions: UserPermission[];
}
