import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';

import type { Environment } from './environment.validation';
import type { TokenExpiry } from '../auth/interfaces/jwt-payload.interface';

@Injectable()
export class AppConfigService {
  constructor(private readonly configService: NestConfigService<Environment>) {}

  private get<K extends keyof Environment>(key: K): Environment[K] {
    return this.configService.getOrThrow(key, { infer: true });
  }

  get nodeEnv() {
    return this.get('NODE_ENV');
  }

  get isProduction() {
    return this.nodeEnv === 'production';
  }

  get port() {
    return this.get('PORT');
  }

  get corsOrigins(): string[] {
    return this.get('CORS_ORIGINS')
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0);
  }

  get accessTokenSecret() {
    return this.get('ACCESS_TOKEN_SECRET');
  }

  get accessTokenExpiry(): TokenExpiry {
    return this.get('ACCESS_TOKEN_EXPIRY') as TokenExpiry;
  }

  get refreshTokenSecret() {
    return this.get('REFRESH_TOKEN_SECRET');
  }

  get refreshTokenExpiry(): TokenExpiry {
    return this.get('REFRESH_TOKEN_EXPIRY') as TokenExpiry;
  }

  get resetPasswordTokenSecret() {
    return this.get('RESET_PASSWORD_TOKEN_SECRET');
  }

  get resetPasswordTokenExpiry(): TokenExpiry {
    return this.get('RESET_PASSWORD_TOKEN_EXPIRY') as TokenExpiry;
  }

  get sessionTimeoutInMinutes() {
    return this.get('SESSION_TIMEOUT_IN_MINUTES');
  }

  get ownerEmail() {
    return this.get('OWNER_EMAIL');
  }

  get ownerPassword() {
    return this.get('OWNER_PASSWORD');
  }
}
