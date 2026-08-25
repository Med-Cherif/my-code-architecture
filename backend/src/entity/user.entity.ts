import { Column, Entity, OneToMany } from 'typeorm';

import { CoreEntity } from './core.entity';
import { Session } from './session.entity';
import { UserPermission } from './user-permission.entity';
import { UserRole, UserStatus } from '../common/enums/user.enums';

@Entity({ name: 'users' })
export class User extends CoreEntity {
  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ type: 'varchar' })
  phone: string;

  @Column({ type: 'varchar', select: false })
  passwordHash: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.MANAGER })
  role: UserRole;

  @Column({ type: 'enum', enum: UserStatus, default: UserStatus.ACTIVE })
  status: UserStatus;

  @OneToMany(() => UserPermission, (userPermission) => userPermission.user)
  userPermissions: UserPermission[];

  @OneToMany(() => Session, (session) => session.user)
  sessions: Session[];
}
