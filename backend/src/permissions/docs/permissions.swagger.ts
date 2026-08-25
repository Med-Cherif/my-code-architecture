import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';

import { AssignPermissionsDto } from '../dto/assign-permissions.dto';
import { PermissionType } from '../permissions.constants';

export function ApiGetPermissions() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Permissions',
      description: 'Retrieve every grantable permission.',
    }),

    ApiOkResponse({
      description: 'Permissions retrieved successfully.',
      example: {
        data: [
          {
            id: '',
            name: PermissionType.USERS_VIEW,
            description: 'View users',
          },
        ],
      },
    }),
  );
}

export function ApiAssignPermissions() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Assign Permissions',
      description:
        'Replace the permission set of a user. Anything omitted is revoked. A non-owner can only grant permissions they hold themselves.',
    }),

    ApiParam({
      name: 'id',
      type: String,
      example: '7d4d92db-1d31-4f5f-b5d4-f3c17f7a7f50',
    }),

    ApiBody({ type: AssignPermissionsDto }),

    ApiOkResponse({
      description: 'Permissions assigned successfully.',
      example: {
        data: [
          {
            id: '',
            permission: { id: '', name: PermissionType.ORDERS_EDIT },
            assignedAt: '',
          },
        ],
      },
    }),

    ApiForbiddenResponse({
      description:
        'Missing the users:edit permission, or attempting to grant a permission the actor does not hold.',
    }),

    ApiBadRequestResponse({ description: 'Validation failed.' }),
  );
}
