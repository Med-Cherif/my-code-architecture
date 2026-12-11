import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as argon2 from 'argon2';
import { randomUUID } from 'node:crypto';

import { Session } from '../entity/session.entity';
import { AppConfigService } from '../config/config.service';
import { SessionExpiredException } from '../exceptions/common.exceptions';
import type { DeviceContext } from '../auth/interfaces/device.interface';
import type { Tokens } from '../auth/interfaces/jwt-payload.interface';

@Injectable()
export class SessionService {
  constructor(
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
    private readonly configService: AppConfigService,
  ) {}

  async issue(
    userId: string,
    device: DeviceContext,
    signTokens: (sessionId: string) => Promise<Tokens>,
  ): Promise<Tokens> {
    const existing = await this.sessionRepository.findOne({
      where: { user: { id: userId }, deviceId: device.deviceId },
      select: { id: true },
    });

    const sessionId = existing?.id ?? randomUUID();
    const tokens = await signTokens(sessionId);

    await this.sessionRepository.save(
      this.sessionRepository.create({
        id: sessionId,
        user: { id: userId },
        deviceId: device.deviceId,
        userAgent: device.userAgent,
        ipAddress: device.ipAddress,
        lastActive: new Date(),
        refreshTokenHash: await argon2.hash(tokens.refresh_token),
      }),
    );

    return tokens;
  }

  async validateRefreshToken(
    sessionId: string,
    userId: string,
    refreshToken: string,
  ): Promise<Session> {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, user: { id: userId } },
      select: { id: true, lastActive: true, refreshTokenHash: true },
    });

    if (!session) throw new SessionExpiredException();

    const matches = await argon2.verify(session.refreshTokenHash, refreshToken);

    if (!matches) {
      await this.sessionRepository.delete({ id: session.id });
      throw new SessionExpiredException();
    }

    const idleCutoff = new Date();
    idleCutoff.setMinutes(
      idleCutoff.getMinutes() - this.configService.sessionTimeoutInMinutes,
    );

    if (session.lastActive < idleCutoff) {
      await this.sessionRepository.delete({ id: session.id });
      throw new SessionExpiredException();
    }

    return session;
  }

  async revoke(sessionId: string) {
    await this.sessionRepository.delete({ id: sessionId });
  }

  async revokeAllForUser(userId: string) {
    await this.sessionRepository.delete({ user: { id: userId } });
  }

  async listForUser(userId: string): Promise<Session[]> {
    return this.sessionRepository.find({
      where: { user: { id: userId } },
      select: {
        id: true,
        deviceId: true,
        userAgent: true,
        ipAddress: true,
        lastActive: true,
        createdAt: true,
      },
      order: { lastActive: 'DESC' },
    });
  }
}
