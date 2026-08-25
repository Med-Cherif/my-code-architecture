import { HttpStatus } from '@nestjs/common';

import { BaseException } from './base.exception';
import { ErrorCode } from '../common/enums/error.enums';

export class PaymentNotFoundException extends BaseException {
  constructor() {
    super(
      ErrorCode.PAYMENT_NOT_FOUND,
      'Payment not found',
      HttpStatus.NOT_FOUND,
    );
  }
}

export class PaymentNotRefundableException extends BaseException {
  constructor(status: string) {
    super(
      ErrorCode.PAYMENT_NOT_REFUNDABLE,
      `A payment with status ${status} cannot be refunded`,
      HttpStatus.CONFLICT,
      { status },
    );
  }
}

export class RefundAmountExceedsBalanceException extends BaseException {
  constructor(requested: number, available: number) {
    super(
      ErrorCode.REFUND_AMOUNT_EXCEEDS_BALANCE,
      'Refund amount exceeds the remaining balance',
      HttpStatus.CONFLICT,
      { requested, available },
    );
  }
}
