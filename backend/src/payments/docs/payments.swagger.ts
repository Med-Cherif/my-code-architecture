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

import { CreatePaymentDto } from '../dto/create-payment.dto';
import { RefundPaymentDto } from '../dto/refund-payment.dto';
import { PaymentMethod, PaymentStatus } from '../../common/enums/payment.enums';

const PAYMENT_EXAMPLE = {
  id: '7d4d92db-1d31-4f5f-b5d4-f3c17f7a7f50',
  reference: 'PAY-8QW3ZR7T',
  amount: '250000',
  refundedAmount: '0',
  status: PaymentStatus.CAPTURED,
  method: PaymentMethod.CARD,
  capturedAt: '',
  createdAt: '',
  updatedAt: '',
};

const ID_PARAM = ApiParam({
  name: 'id',
  type: String,
  example: '7d4d92db-1d31-4f5f-b5d4-f3c17f7a7f50',
});

export function ApiGetPayments() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Payments',
      description: 'Retrieve a paginated list of payments.',
    }),

    ApiQuery({ name: 'search', required: false, type: String }),

    ApiQuery({ name: 'status', required: false, enum: PaymentStatus }),
    ApiQuery({ name: 'method', required: false, enum: PaymentMethod }),

    ApiOkResponse({
      description: 'Payments retrieved successfully.',
      example: {
        data: [PAYMENT_EXAMPLE],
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

export function ApiGetPaymentsStats() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Payments Stats',
      description: 'Retrieve captured and refunded totals in centimes.',
    }),

    ApiOkResponse({
      description: 'Stats retrieved successfully.',
      example: { data: { captured: 0, refunded: 0, failedCount: 0 } },
    }),
  );
}

export function ApiGetPaymentDetails() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Payment Details',
      description: 'Retrieve a single payment with its order.',
    }),

    ID_PARAM,

    ApiOkResponse({
      description: 'Payment retrieved successfully.',
      example: { data: PAYMENT_EXAMPLE },
    }),

    ApiNotFoundResponse({ description: 'Payment not found.' }),
  );
}

export function ApiCapturePayment() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Capture Payment',
      description:
        'Capture a payment and advance a pending order to confirmed.',
    }),

    ApiBody({ type: CreatePaymentDto }),

    ApiCreatedResponse({
      description: 'Payment captured successfully.',
      example: { data: PAYMENT_EXAMPLE },
    }),

    ApiNotFoundResponse({ description: 'Order not found.' }),

    ApiBadRequestResponse({ description: 'Validation failed.' }),
  );
}

export function ApiRefundPayment() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Refund Payment',
      description:
        'Refund a payment fully or partially. Runs under a row lock so concurrent refunds cannot both pass the balance check.',
    }),

    ID_PARAM,

    ApiBody({ type: RefundPaymentDto }),

    ApiOkResponse({
      description: 'Refund issued successfully.',
      example: { data: { ...PAYMENT_EXAMPLE, refundedAmount: '50000' } },
    }),

    ApiConflictResponse({
      description:
        'The payment was never captured, or the refund exceeds the remaining balance.',
      example: {
        statusCode: 409,
        message: 'Refund amount exceeds the remaining balance',
        errorCode: 'REFUND_AMOUNT_EXCEEDS_BALANCE',
        details: { requested: 100000, available: 50000 },
      },
    }),

    ApiNotFoundResponse({ description: 'Payment not found.' }),
  );
}
