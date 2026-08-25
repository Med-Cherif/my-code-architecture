import { HttpStatus } from '@nestjs/common';

import { BaseException } from './base.exception';
import { ErrorCode } from '../common/enums/error.enums';

export class ValidationBadRequestException extends BaseException {
  constructor(message = 'Validation failed', details?: Record<string, unknown>) {
    super(
      ErrorCode.VALIDATION_BAD_REQUEST,
      message,
      HttpStatus.BAD_REQUEST,
      details,
    );
  }
}

export class InvalidCredentialsException extends BaseException {
  constructor() {
    super(
      ErrorCode.INVALID_CREDENTIALS,
      'Invalid credentials',
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class TokenInvalidException extends BaseException {
  constructor(message = 'This token is invalid or has expired') {
    super(ErrorCode.TOKEN_INVALID, message, HttpStatus.UNAUTHORIZED);
  }
}

export class SessionExpiredException extends BaseException {
  constructor() {
    super(
      ErrorCode.SESSION_EXPIRED,
      'Session expired',
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class UserSuspendedException extends BaseException {
  constructor() {
    super(
      ErrorCode.AUTH401_USER_SUSPENDED,
      'This account has been suspended',
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class UnauthorizedException extends BaseException {
  constructor() {
    super(
      ErrorCode.AUTH401_UNAUTHORIZED,
      'Unauthorized',
      HttpStatus.UNAUTHORIZED,
    );
  }
}
