import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { GetUsersDto } from './dto/get-users.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  ApiActivateUser,
  ApiCreateUser,
  ApiDeleteUser,
  ApiGetUserDetails,
  ApiGetUsers,
  ApiGetUsersStats,
  ApiSuspendUser,
  ApiUpdateUser,
} from './docs/users.swagger';
import { CurrentUserId } from '../auth/decorators/current-user.decorator';
import { Permissions } from '../permissions/decorators/permissions.decorator';
import { PermissionType } from '../permissions/permissions.constants';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiGetUsers()
  @Permissions(PermissionType.USERS_VIEW)
  getAll(@Query() query: GetUsersDto) {
    return this.usersService.getAll(query);
  }

  @Get('stats')
  @ApiGetUsersStats()
  @Permissions(PermissionType.USERS_VIEW)
  async getStats() {
    return {
      data: await this.usersService.getStats(),
    };
  }

  @Get(':id')
  @ApiGetUserDetails()
  @Permissions(PermissionType.USERS_VIEW)
  async getDetails(@Param('id', new ParseUUIDPipe()) id: string) {
    return {
      data: await this.usersService.getDetails({
        where: { id },
        relations: { userPermissions: true },
      }),
    };
  }

  @Post()
  @ApiCreateUser()
  @Permissions(PermissionType.USERS_EDIT)
  async create(@Body() body: CreateUserDto) {
    return {
      data: await this.usersService.create(body),
    };
  }

  @Patch(':id/suspend')
  @ApiSuspendUser()
  @Permissions(PermissionType.USERS_EDIT)
  async suspend(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUserId() actorId: string,
  ) {
    return {
      data: await this.usersService.suspend(id, actorId),
    };
  }

  @Patch(':id/activate')
  @ApiActivateUser()
  @Permissions(PermissionType.USERS_EDIT)
  async activate(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUserId() actorId: string,
  ) {
    return {
      data: await this.usersService.activate(id, actorId),
    };
  }

  @Patch(':id')
  @ApiUpdateUser()
  @Permissions(PermissionType.USERS_EDIT)
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUserId() actorId: string,
    @Body() body: UpdateUserDto,
  ) {
    return {
      data: await this.usersService.update(id, actorId, body),
    };
  }

  @Delete(':id')
  @ApiDeleteUser()
  @Permissions(PermissionType.USERS_EDIT)
  async delete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUserId() actorId: string,
  ) {
    return {
      data: await this.usersService.delete(id, actorId),
    };
  }
}
