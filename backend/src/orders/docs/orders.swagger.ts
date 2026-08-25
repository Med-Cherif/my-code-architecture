import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';

import { CancelOrderDto } from '../dto/cancel-order.dto';
import { CreateOrderDto } from '../dto/create-order.dto';
import { UpdateOrderStatusDto } from '../dto/update-order-status.dto';
import { OrderStatus } from '../../common/enums/order.enums';

const ORDER_EXAMPLE = {
  id: '7d4d92db-1d31-4f5f-b5d4-f3c17f7a7f50',
  reference: 'ORD-LT4F9K2M',
  status: OrderStatus.PENDING,
  totalAmount: '250000',
  customerName: '',
  customerEmail: '',
  createdAt: '',
  updatedAt: '',
};

const ID_PARAM = ApiParam({
  name: 'id',
  type: String,
  example: '7d4d92db-1d31-4f5f-b5d4-f3c17f7a7f50',
});

export function ApiGetOrders() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Orders',
      description: 'Retrieve a paginated list of orders.',
    }),

    ApiQuery({ name: 'search', required: false, type: String }),

    ApiQuery({ name: 'status', required: false, enum: OrderStatus }),
    ApiOkResponse({
      description: 'Orders retrieved successfully.',
      example: {
        data: [ORDER_EXAMPLE],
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

export function ApiGetOrdersStats() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Orders Stats',
      description: 'Retrieve order counts and delivered revenue.',
    }),

    ApiOkResponse({
      description: 'Stats retrieved successfully.',
      example: {
        data: { total: 0, pending: 0, delivered: 0, revenue: 0 },
      },
    }),
  );
}

export function ApiGetOrderDetails() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Order Details',
      description: 'Retrieve a single order with its items and payments.',
    }),

    ID_PARAM,

    ApiOkResponse({
      description: 'Order retrieved successfully.',
      example: { data: { ...ORDER_EXAMPLE, items: [], payments: [] } },
    }),

    ApiNotFoundResponse({ description: 'Order not found.' }),
  );
}

export function ApiGetOrderStatusHistory() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Order Status History',
      description: 'Retrieve the append-only timeline of status transitions.',
    }),

    ID_PARAM,

    ApiOkResponse({
      description: 'History retrieved successfully.',
      example: {
        data: [
          {
            id: '',
            status: OrderStatus.PENDING,
            reason: 'Order created',
            createdAt: '',
          },
        ],
      },
    }),
  );
}

export function ApiCreateOrder() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Create Order',
      description:
        'Create an order. The total is computed from the items and is not accepted from the client.',
    }),

    ApiBody({ type: CreateOrderDto }),

    ApiCreatedResponse({
      description: 'Order created successfully.',
      example: { data: ORDER_EXAMPLE },
    }),

    ApiBadRequestResponse({ description: 'Validation failed.' }),
  );
}

export function ApiUpdateOrderStatus() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Update Order Status',
      description:
        'Move an order to another status. Rejected unless the transition is legal.',
    }),

    ID_PARAM,

    ApiBody({ type: UpdateOrderStatusDto }),

    ApiOkResponse({
      description: 'Order status updated successfully.',
      example: { data: { ...ORDER_EXAMPLE, status: OrderStatus.SHIPPED } },
    }),

    ApiConflictResponse({
      description: 'Illegal status transition.',
      example: {
        statusCode: 409,
        message: 'Cannot move an order from delivered to pending',
        errorCode: 'ORDER_INVALID_TRANSITION',
        details: { from: 'delivered', to: 'pending', allowed: [] },
      },
    }),

    ApiNotFoundResponse({ description: 'Order not found.' }),
  );
}

export function ApiCancelOrder() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Cancel Order',
      description: 'Cancel an order and record the reason on the timeline.',
    }),

    ID_PARAM,

    ApiBody({ type: CancelOrderDto }),

    ApiOkResponse({
      description: 'Order cancelled successfully.',
      example: { data: { ...ORDER_EXAMPLE, status: OrderStatus.CANCELLED } },
    }),

    ApiConflictResponse({
      description: 'The order has already shipped or been delivered.',
    }),

    ApiNotFoundResponse({ description: 'Order not found.' }),
  );
}
