import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PermissionsController } from './permissions.controller';
import { PermissionsService } from './permissions.service';
import { PermissionsGuard } from './guards/permissions.guard';
import { Permission } from '../entity/permission.entity';
import { User } from '../entity/user.entity';
import { UserPermission } from '../entity/user-permission.entity';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Permission, UserPermission, User])],
  controllers: [PermissionsController],
  providers: [PermissionsService, PermissionsGuard],
  exports: [PermissionsService, PermissionsGuard],
})
export class PermissionsModule {}
