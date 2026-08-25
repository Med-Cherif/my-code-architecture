import { ApiProperty } from '@nestjs/swagger';
import { ArrayUnique, IsArray, IsEnum } from 'class-validator';

import { PermissionType } from '../permissions.constants';

export class AssignPermissionsDto {
  @ApiProperty({
    enum: PermissionType,
    isArray: true,
    description:
      'The COMPLETE set the user should end up with. Omitting a permission revokes it.',
  })
  @IsArray()
  @ArrayUnique()

  @IsEnum(PermissionType, { each: true })
  permissions: PermissionType[];
}
