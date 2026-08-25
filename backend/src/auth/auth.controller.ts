import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { SessionService } from '../session/session.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { Public } from './decorators/public.decorator';
import { Device } from './decorators/device.decorator';
import {
  CurrentSessionId,
  CurrentUser,
  CurrentUserId,
} from './decorators/current-user.decorator';
import {
  ApiForgotPassword,
  ApiGetSessions,
  ApiLogin,
  ApiLogout,
  ApiLogoutAllDevices,
  ApiRefreshToken,
  ApiResetPassword,
} from './docs/auth.swagger';
import type { DeviceContext } from './interfaces/device.interface';
import type { JwtPayload } from './interfaces/jwt-payload.interface';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionService: SessionService,
  ) {}

  @Public()
  @Post('login')
  @ApiLogin()
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto, @Device() device: DeviceContext) {
    return {
      data: await this.authService.login(dto, device),
    };
  }

  @Public()
  @Post('tokens/refresh')
  @ApiRefreshToken()
  @UseGuards(JwtRefreshGuard)
  @HttpCode(HttpStatus.OK)
  async refreshToken(
    @CurrentUser() user: JwtPayload,
    @Body() dto: RefreshTokenDto,
    @Device() device: DeviceContext,
  ) {
    return {
      data: await this.authService.refreshTokens(user, dto.refreshToken, device),
    };
  }

  @Post('logout')
  @ApiLogout()
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@CurrentSessionId() sessionId: string) {
    return this.authService.logout(sessionId);
  }

  @Post('logout/all')
  @ApiLogoutAllDevices()
  @HttpCode(HttpStatus.NO_CONTENT)
  logoutAllDevices(@CurrentUserId() userId: string) {
    return this.authService.logoutAllDevices(userId);
  }

  @Get('sessions')
  @ApiGetSessions()
  async getSessions(@CurrentUserId() userId: string) {
    return {
      data: await this.sessionService.listForUser(userId),
    };
  }

  @Public()
  @Post('forgot-password')
  @ApiForgotPassword()
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return {
      data: await this.authService.forgotPassword(dto),
    };
  }

  @Public()
  @Post('reset-password')
  @ApiResetPassword()
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return {
      data: await this.authService.resetPassword(dto),
    };
  }
}
