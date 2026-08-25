import { Body, Controller, Get, Param, ParseUUIDPipe, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { PermissionsService } from './permissions.service';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { Permissions } from './decorators/permissions.decorator';
import { PermissionType } from './permissions.constants';
import {
  ApiAssignPermissions,
  ApiGetPermissions,
} from './docs/permissions.swagger';
import { CurrentUserId } from '../auth/decorators/current-user.decorator';

@ApiTags('Permissions')
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  @ApiGetPermissions()
  async getAll() {
    return {
      data: await this.permissionsService.getAll(),
    };
  }

  @Put('users/:id')
  @ApiAssignPermissions()
  @Permissions(PermissionType.USERS_EDIT)
  async assign(
    @Param('id', new ParseUUIDPipe()) targetUserId: string,
    @Body() body: AssignPermissionsDto,
    @CurrentUserId() actorId: string,
  ) {
    const { role } = await this.permissionsService.getUserRole(actorId);

    return {
      data: await this.permissionsService.assignPermissions(
        targetUserId,
        body.permissions,
        { id: actorId, role },
      ),
    };
  }
}
