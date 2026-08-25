import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Permission } from '../entity/permission.entity';
import { User } from '../entity/user.entity';
import { UserPermission } from '../entity/user-permission.entity';
import { UserRole } from '../common/enums/user.enums';
import { UserNotFoundException } from '../exceptions/user.exceptions';
import { InsufficientPermissionsException } from '../exceptions/permission.exceptions';
import { DEFAULT_ROLE_PERMISSIONS, PermissionType } from './permissions.constants';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    @InjectRepository(UserPermission)
    private readonly userPermissionRepository: Repository<UserPermission>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async getUserRole(userId: string): Promise<{ role: UserRole }> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: { id: true, role: true },
    });

    if (!user) throw new UserNotFoundException();

    return { role: user.role };
  }

  async getUserPermissionNames(userId: string): Promise<Set<string>> {
    const userPermissions = await this.userPermissionRepository.find({
      where: { user: { id: userId } },
    });

    return new Set(userPermissions.map((item) => item.permission.name));
  }

  async getUserPermissions(userId: string): Promise<UserPermission[]> {
    return this.userPermissionRepository.find({
      where: { user: { id: userId } },
    });
  }

  async assignPermissions(
    targetUserId: string,
    permissionNames: PermissionType[],
    actor: { id: string; role: UserRole },
  ): Promise<UserPermission[]> {
    if (actor.role !== UserRole.OWNER) {
      const actorPermissions = await this.getUserPermissionNames(actor.id);

      const notHeld = permissionNames.filter(
        (name) => !actorPermissions.has(name),
      );

      if (notHeld.length) {
        throw new InsufficientPermissionsException({
          message: 'You cannot grant a permission you do not hold',
          attempted: notHeld,
        });
      }
    }

    const permissions = await this.permissionRepository.find({
      where: { name: In(permissionNames) },
    });

    await this.userPermissionRepository.delete({ user: { id: targetUserId } });

    const rows = permissions.map((permission) =>
      this.userPermissionRepository.create({
        user: { id: targetUserId },
        permission,
        assignedBy: { id: actor.id },
        assignedAt: new Date(),
      }),
    );

    return this.userPermissionRepository.save(rows);
  }

  async assignDefaultPermissions(
    targetUserId: string,
    role: UserRole,
  ): Promise<UserPermission[]> {
    const names = DEFAULT_ROLE_PERMISSIONS[role] ?? [];
    if (!names.length) return [];

    const permissions = await this.permissionRepository.find({
      where: { name: In(names) },
    });

    const rows = permissions.map((permission) =>
      this.userPermissionRepository.create({
        user: { id: targetUserId },
        permission,
        assignedAt: new Date(),
      }),
    );

    return this.userPermissionRepository.save(rows);
  }

  async getAll(): Promise<Permission[]> {
    return this.permissionRepository.find({ order: { name: 'ASC' } });
  }
}
