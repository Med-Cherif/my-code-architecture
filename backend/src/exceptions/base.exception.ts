import { HttpException, HttpStatus } from '@nestjs/common';

import { ErrorCode } from '../common/enums/error.enums';

export class BaseException extends HttpException {
  public readonly timestamp: string;

  constructor(
    public readonly errorCode: ErrorCode,
    message: string,
    statusCode: HttpStatus,
    public readonly details?: Record<string, unknown>,
  ) {
    super({ statusCode, message, errorCode, details }, statusCode);
    this.timestamp = new Date().toISOString();
  }

  getResponse() {
    return {
      statusCode: this.getStatus(),
      message: this.message,
      errorCode: this.errorCode,
      details: this.details,
      timestamp: this.timestamp,
    };
  }
}
