import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { CoreEntity } from './core.entity';
import { User } from './user.entity';

@Entity({ name: 'sessions' })
export class Session extends CoreEntity {
  @ManyToOne(() => User, (user) => user.sessions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'text', select: false })
  refreshTokenHash: string;

  @Index()
  @Column({ type: 'varchar', length: 128 })
  deviceId: string;

  @Column({ type: 'varchar', length: 512, nullable: true })
  userAgent: string | null;

  @Column({ type: 'varchar', length: 45, nullable: true })
  ipAddress: string | null;

  @Index()
  @Column({ type: 'timestamptz' })
  lastActive: Date;
}
