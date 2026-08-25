import { HttpStatus } from '@nestjs/common';

import { BaseException } from './base.exception';
import { ErrorCode } from '../common/enums/error.enums';
import { OrderStatus } from '../common/enums/order.enums';

export class OrderNotFoundException extends BaseException {
  constructor() {
    super(ErrorCode.ORDER_NOT_FOUND, 'Order not found', HttpStatus.NOT_FOUND);
  }
}

export class OrderInvalidTransitionException extends BaseException {
  constructor(from: OrderStatus, to: OrderStatus, allowed: OrderStatus[]) {
    super(
      ErrorCode.ORDER_INVALID_TRANSITION,
      `Cannot move an order from ${from} to ${to}`,
      HttpStatus.CONFLICT,
      { from, to, allowed },
    );
  }
}

export class OrderNotCancellableException extends BaseException {
  constructor(status: OrderStatus) {
    super(
      ErrorCode.ORDER_NOT_CANCELLABLE,
      `An order with status ${status} can no longer be cancelled`,
      HttpStatus.CONFLICT,
      { status },
    );
  }
}
