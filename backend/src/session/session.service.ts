import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as argon2 from 'argon2';

import { Session } from '../entity/session.entity';
import { AppConfigService } from '../config/config.service';
import { SessionExpiredException } from '../exceptions/common.exceptions';
import type { DeviceContext } from '../auth/interfaces/device.interface';

@Injectable()
export class SessionService {
  constructor(
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
    private readonly configService: AppConfigService,
  ) {}

  async createOrReplace(
    userId: string,
    device: DeviceContext,
  ): Promise<Session> {
    const existing = await this.sessionRepository.findOne({
      where: { user: { id: userId }, deviceId: device.deviceId },
    });

    const session =
      existing ??
      this.sessionRepository.create({
        user: { id: userId },
        deviceId: device.deviceId,
      });

    session.userAgent = device.userAgent;
    session.ipAddress = device.ipAddress;
    session.lastActive = new Date();

    session.refreshTokenHash = session.refreshTokenHash ?? 'pending';

    return this.sessionRepository.save(session);
  }

  async storeRefreshToken(sessionId: string, refreshToken: string) {
    await this.sessionRepository.update(
      { id: sessionId },
      {
        refreshTokenHash: await argon2.hash(refreshToken),
        lastActive: new Date(),
      },
    );
  }

  async validateRefreshToken(
    sessionId: string,
    userId: string,
    refreshToken: string,
  ): Promise<Session> {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, user: { id: userId } },
    });

    if (!session) throw new SessionExpiredException();

    const matches = await argon2.verify(session.refreshTokenHash, refreshToken);
    if (!matches) throw new SessionExpiredException();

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
      order: { lastActive: 'DESC' },
    });
  }
}
