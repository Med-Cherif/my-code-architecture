import { HttpStatus } from '@nestjs/common';

import { BaseException } from './base.exception';
import { ErrorCode } from '../common/enums/error.enums';

export class InsufficientPermissionsException extends BaseException {
  constructor(details?: Record<string, unknown>) {
    super(
      ErrorCode.INSUFFICIENT_PERMISSIONS,
      'You do not have permission to perform this action',
      HttpStatus.FORBIDDEN,
      details,
    );
  }
}

export class ForbiddenRoleException extends BaseException {
  constructor(details?: Record<string, unknown>) {
    super(
      ErrorCode.FORBIDDEN_ROLE,
      'Your role does not allow this action',
      HttpStatus.FORBIDDEN,
      details,
    );
  }
}
