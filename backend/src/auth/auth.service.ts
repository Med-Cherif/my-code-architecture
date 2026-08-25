import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AppConfigService } from '../config/config.service';
import { SessionService } from '../session/session.service';
import { User } from '../entity/user.entity';
import { UserStatus } from '../common/enums/user.enums';
import { hash, verify } from '../common/utils/hash.utils';
import {
  InvalidCredentialsException,
  TokenInvalidException,
  UserSuspendedException,
} from '../exceptions/common.exceptions';
import type { DeviceContext } from './interfaces/device.interface';
import type { JwtPayload, Tokens } from './interfaces/jwt-payload.interface';
import type { LoginDto } from './dto/login.dto';
import type { ForgotPasswordDto } from './dto/forgot-password.dto';
import type { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: AppConfigService,
    private readonly sessionService: SessionService,
  ) {}

  private async signTokens(userId: string, sessionId: string): Promise<Tokens> {
    const basePayload = { id: userId, sid: sessionId };

    const [access_token, refresh_token] = await Promise.all([
      this.jwtService.signAsync(
        { ...basePayload, type: 'access' } satisfies JwtPayload,
        {
          secret: this.configService.accessTokenSecret,
          expiresIn: this.configService.accessTokenExpiry,
        },
      ),
      this.jwtService.signAsync(
        { ...basePayload, type: 'refresh' } satisfies JwtPayload,
        {
          secret: this.configService.refreshTokenSecret,
          expiresIn: this.configService.refreshTokenExpiry,
        },
      ),
    ]);

    return { access_token, refresh_token };
  }

  private async issueSession(
    userId: string,
    device: DeviceContext,
  ): Promise<Tokens> {
    const session = await this.sessionService.createOrReplace(userId, device);
    const tokens = await this.signTokens(userId, session.id);

    await this.sessionService.storeRefreshToken(
      session.id,
      tokens.refresh_token,
    );

    return tokens;
  }

  async login(dto: LoginDto, device: DeviceContext): Promise<Tokens> {
    const user = await this.userRepository.findOne({
      where: { email: dto.email },
      select: { id: true, email: true, passwordHash: true, status: true },
    });

    if (!user) throw new InvalidCredentialsException();

    const passwordMatches = await verify(user.passwordHash, dto.password);
    if (!passwordMatches) throw new InvalidCredentialsException();

    if (user.status === UserStatus.SUSPENDED) {
      throw new UserSuspendedException();
    }

    return this.issueSession(user.id, device);
  }

  async refreshTokens(
    payload: JwtPayload,
    refreshToken: string,
    device: DeviceContext,
  ): Promise<Tokens> {
    await this.sessionService.validateRefreshToken(
      payload.sid,
      payload.id,
      refreshToken,
    );

    const user = await this.userRepository.findOne({
      where: { id: payload.id },
      select: { id: true, status: true },
    });

    if (!user) throw new TokenInvalidException();

    if (user.status === UserStatus.SUSPENDED) {
      await this.sessionService.revokeAllForUser(user.id);
      throw new UserSuspendedException();
    }

    return this.issueSession(user.id, device);
  }

  async logout(sessionId: string) {
    await this.sessionService.revoke(sessionId);
  }

  async logoutAllDevices(userId: string) {
    await this.sessionService.revokeAllForUser(userId);
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ sent: true }> {
    const user = await this.userRepository.findOne({
      where: { email: dto.email },
      select: { id: true, email: true },
    });

    if (user) {
      const token = await this.jwtService.signAsync(
        { id: user.id, sid: 'reset', type: 'access' } satisfies JwtPayload,
        {
          secret: this.configService.resetPasswordTokenSecret,
          expiresIn: this.configService.resetPasswordTokenExpiry,
        },
      );

      void token;
    }

    return { sent: true };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ updated: true }> {
    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(dto.token, {
        secret: this.configService.resetPasswordTokenSecret,
      });
    } catch {
      throw new TokenInvalidException();
    }

    await this.userRepository.update(
      { id: payload.id },
      { passwordHash: await hash(dto.password) },
    );

    await this.sessionService.revokeAllForUser(payload.id);

    return { updated: true };
  }
}
