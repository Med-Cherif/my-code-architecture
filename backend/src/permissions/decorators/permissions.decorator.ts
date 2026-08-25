import { SetMetadata } from '@nestjs/common';

import { PERMISSIONS_KEY, PermissionType } from '../permissions.constants';

export const Permissions = (...permissions: PermissionType[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
