import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

import { LoggerService } from './logging.service';
import { BaseException } from '../exceptions/base.exception';
import { ErrorCode } from '../common/enums/error.enums';
import type { RequestWithId } from '../common/middlewares/request-logging.middleware';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly loggerService: LoggerService) {}

  private getHttpErrorCode(statusCode: number): ErrorCode {
    switch (statusCode) {
      case HttpStatus.UNAUTHORIZED:
        return ErrorCode.UNAUTHORIZED;
      case HttpStatus.FORBIDDEN:
        return ErrorCode.FORBIDDEN;
      case HttpStatus.NOT_FOUND:
        return ErrorCode.ROUTE_NOT_FOUND;
      case HttpStatus.PAYLOAD_TOO_LARGE:
        return ErrorCode.PAYLOAD_TOO_LARGE;
      case HttpStatus.TOO_MANY_REQUESTS:
        return ErrorCode.TOO_MANY_REQUESTS;
      default:
        return statusCode < HttpStatus.INTERNAL_SERVER_ERROR
          ? ErrorCode.BAD_REQUEST
          : ErrorCode.INTERNAL_SERVER_ERROR;
    }
  }

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & RequestWithId>();

    const requestId = request.requestId;
    const path = request.originalUrl;

    if (exception instanceof BaseException) {
      const body = exception.getResponse();

      this.loggerService.warn(exception.message, {
        requestId,
        path,
        method: request.method,
        statusCode: body.statusCode,
        errorCode: body.errorCode,
        details: body.details,
      });

      return response.status(body.statusCode).json({ ...body, path, requestId });
    }

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();

      this.loggerService.warn(exception.message, {
        requestId,
        path,
        method: request.method,
        statusCode,
      });

      return response.status(statusCode).json({
        statusCode,
        message: exception.message,
        errorCode: this.getHttpErrorCode(statusCode),
        timestamp: new Date().toISOString(),
        path,
        requestId,
      });
    }

    const error = exception as Error;

    this.loggerService.error(error?.message ?? 'Unhandled exception', error?.stack, {
      requestId,
      path,
      method: request.method,
    });

    return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      errorCode: ErrorCode.INTERNAL_SERVER_ERROR,
      timestamp: new Date().toISOString(),
      path,
      requestId,
    });
  }
}
