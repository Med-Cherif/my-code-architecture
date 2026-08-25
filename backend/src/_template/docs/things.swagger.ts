import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';

const THING_EXAMPLE = {
  id: '7d4d92db-1d31-4f5f-b5d4-f3c17f7a7f50',
  name: '',
  createdAt: '',
  updatedAt: '',
};

export function ApiGetThings() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Things',
      description: 'Retrieve a paginated list of things.',
    }),

    ApiQuery({ name: 'search', required: false, type: String }),

    ApiOkResponse({
      description: 'Things retrieved successfully.',
      example: {
        data: [THING_EXAMPLE],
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
  );
}

export function ApiGetThingDetails() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Thing Details',
      description: 'Retrieve a single thing.',
    }),

    ApiParam({
      name: 'id',
      type: String,
      example: '7d4d92db-1d31-4f5f-b5d4-f3c17f7a7f50',
    }),

    ApiOkResponse({
      description: 'Thing retrieved successfully.',
      example: { data: THING_EXAMPLE },
    }),

    ApiNotFoundResponse({ description: 'Thing not found.' }),
  );
}
