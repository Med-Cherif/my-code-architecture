import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';

import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserRole, UserStatus } from '../../common/enums/user.enums';

const USER_EXAMPLE = {
  id: '7d4d92db-1d31-4f5f-b5d4-f3c17f7a7f50',
  name: '',
  email: '',
  phone: '',
  role: UserRole.MANAGER,
  status: UserStatus.ACTIVE,
  createdAt: '',
  updatedAt: '',
};

const ID_PARAM = ApiParam({
  name: 'id',
  type: String,
  example: '7d4d92db-1d31-4f5f-b5d4-f3c17f7a7f50',
});

export function ApiGetUsers() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Users',
      description: 'Retrieve a paginated list of users.',
    }),

    ApiQuery({ name: 'search', required: false, type: String }),

    ApiQuery({ name: 'status', required: false, enum: UserStatus }),
    ApiQuery({ name: 'role', required: false, enum: UserRole }),

    ApiOkResponse({
      description: 'Users retrieved successfully.',
      example: {
        data: [USER_EXAMPLE],
        meta: {
          totalItems: 1,
          page: 1,
          limit: 20,
          totalPages: 1,
          hasNext: false,
          hasPrevious: false,
        },
      },
    }),

    ApiForbiddenResponse({ description: 'Missing the users:view permission.' }),
  );
}

export function ApiGetUsersStats() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Users Stats',
      description: 'Retrieve user counts grouped by status.',
    }),

    ApiOkResponse({
      description: 'Stats retrieved successfully.',
      example: { data: { total: 0, active: 0, suspended: 0 } },
    }),
  );
}

export function ApiGetUserDetails() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get User Details',
      description: 'Retrieve a single user with their permissions.',
    }),

    ID_PARAM,

    ApiOkResponse({
      description: 'User retrieved successfully.',
      example: { data: USER_EXAMPLE },
    }),

    ApiNotFoundResponse({ description: 'User not found.' }),
  );
}

export function ApiCreateUser() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Create User',
      description: 'Create a user and assign the default permissions of their role.',
    }),

    ApiBody({ type: CreateUserDto }),

    ApiCreatedResponse({
      description: 'User created successfully.',
      example: { data: USER_EXAMPLE },
    }),

    ApiConflictResponse({
      description: 'Email or phone already taken.',
      example: {
        statusCode: 409,
        message: 'Duplicate user fields detected',
        errorCode: 'USER_DUPLICATE_FIELDS',
        details: { duplicatedFields: ['email'] },
      },
    }),

    ApiBadRequestResponse({ description: 'Validation failed.' }),

    ApiForbiddenResponse({ description: 'Missing the users:edit permission.' }),
  );
}

export function ApiUpdateUser() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Update User',
      description: 'Update a user. The owner account cannot be modified.',
    }),

    ID_PARAM,

    ApiBody({ type: UpdateUserDto }),

    ApiOkResponse({
      description: 'User updated successfully.',
      example: { data: USER_EXAMPLE },
    }),

    ApiNotFoundResponse({ description: 'User not found.' }),

    ApiConflictResponse({
      description: 'Email or phone already taken, or the target is the owner.',
    }),
  );
}

export function ApiSuspendUser() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Suspend User',
      description: 'Suspend a user and revoke every session they hold.',
    }),

    ID_PARAM,

    ApiOkResponse({
      description: 'User suspended successfully.',
      example: { data: { ...USER_EXAMPLE, status: UserStatus.SUSPENDED } },
    }),

    ApiConflictResponse({ description: 'The owner account cannot be suspended.' }),
  );
}

export function ApiActivateUser() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Activate User',
      description: 'Reactivate a suspended user.',
    }),

    ID_PARAM,

    ApiOkResponse({
      description: 'User activated successfully.',
      example: { data: USER_EXAMPLE },
    }),
  );
}

export function ApiDeleteUser() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Delete User',
      description: 'Soft delete a user and revoke every session they hold.',
    }),

    ID_PARAM,

    ApiOkResponse({
      description: 'User deleted successfully.',
      example: { data: USER_EXAMPLE },
    }),

    ApiNotFoundResponse({ description: 'User not found.' }),

    ApiConflictResponse({ description: 'The owner account cannot be deleted.' }),
  );
}
