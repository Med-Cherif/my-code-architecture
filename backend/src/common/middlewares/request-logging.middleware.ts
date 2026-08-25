import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'crypto';

import { LoggerService } from '../../logging/logging.service';

export interface RequestWithId extends Request {
  requestId?: string;
}

@Injectable()
export class RequestLoggingMiddleware implements NestMiddleware {
  constructor(private readonly loggerService: LoggerService) {}

  use(req: RequestWithId, res: Response, next: NextFunction) {
    const requestId = randomUUID();
    req.requestId = requestId;
    res.setHeader('x-request-id', requestId);

    const startTime = Date.now();

    this.loggerService.log('Incoming request', {
      requestId,
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      query: req.query,
      body: sanitize(req.body),
    });

    res.on('finish', () => {
      this.loggerService.log('Request completed', {
        requestId,
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode,
        duration: Date.now() - startTime,
      });
    });

    next();
  }
}

const SENSITIVE_FIELDS = [
  'password',
  'token',
  'secret',
  'authorization',
  'cookie',
  'pin',
  'otp',
  'hash',
];

function sanitize(body: unknown): unknown {
  if (typeof body !== 'object' || body === null) return body;

  const sanitized: Record<string, unknown> = { ...(body as object) };

  for (const key of Object.keys(sanitized)) {
    if (SENSITIVE_FIELDS.some((field) => key.toLowerCase().includes(field))) {
      sanitized[key] = '[REDACTED]';
    }
  }

  return sanitized;
}
