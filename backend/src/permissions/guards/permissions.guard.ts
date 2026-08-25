import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';

import { PermissionsService } from '../permissions.service';
import { EDIT_IMPLIES_VIEW, PERMISSIONS_KEY, PermissionType } from '../permissions.constants';
import { ROLES_KEY } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user.enums';
import {
  ForbiddenRoleException,
  InsufficientPermissionsException,
} from '../../exceptions/permission.exceptions';
import { UnauthorizedException } from '../../exceptions/common.exceptions';
import type { JwtPayload } from '../../auth/interfaces/jwt-payload.interface';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permissionsService: PermissionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user as JwtPayload | undefined;

    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    const requiredPermissions = this.reflector.getAllAndOverride<
      PermissionType[]
    >(PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredRoles?.length && !requiredPermissions?.length) return true;

    if (!user) throw new UnauthorizedException();

    const { role } = await this.permissionsService.getUserRole(user.id);

    if (role === UserRole.OWNER) return true;

    if (requiredRoles?.length && !requiredRoles.includes(role)) {
      throw new ForbiddenRoleException({ required: requiredRoles, actual: role });
    }

    if (!requiredPermissions?.length) return true;

    const userPermissions = await this.permissionsService.getUserPermissionNames(
      user.id,
    );

    const hasAccess = requiredPermissions.some((required) =>
      this.holds(userPermissions, required),
    );

    if (!hasAccess) {
      throw new InsufficientPermissionsException({
        required: requiredPermissions,
      });
    }

    return true;
  }

  private holds(held: Set<string>, required: PermissionType): boolean {
    if (held.has(required)) return true;

    const implyingPermission = (
      Object.entries(EDIT_IMPLIES_VIEW) as [PermissionType, PermissionType][]
    ).find(([, implied]) => implied === required)?.[0];

    return !!implyingPermission && held.has(implyingPermission);
  }
}
