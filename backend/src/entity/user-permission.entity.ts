import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';

import { CoreEntity } from './core.entity';
import { Permission } from './permission.entity';
import { User } from './user.entity';

@Entity({ name: 'user_permissions' })
@Unique('UQ_user_permission', ['user', 'permission'])
export class UserPermission extends CoreEntity {
  @ManyToOne(() => User, (user) => user.userPermissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Permission, (permission) => permission.userPermissions, {
    eager: true,
  })
  @JoinColumn({ name: 'permissionId' })
  permission: Permission;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assignedById' })
  assignedBy: User | null;

  @Column({ type: 'timestamptz', nullable: true })
  assignedAt: Date | null;
}
