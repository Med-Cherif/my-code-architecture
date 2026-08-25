import { ExecutionContext, createParamDecorator } from '@nestjs/common';
import { Request } from 'express';

import type { DeviceContext } from '../interfaces/device.interface';

export const Device = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): DeviceContext => {
    const request = ctx.switchToHttp().getRequest<Request>();

    return {
      deviceId: (request.headers['x-device-id'] as string) ?? 'unknown',
      userAgent: request.headers['user-agent'] ?? null,
      ipAddress: request.ip ?? null,
    };
  },
);
