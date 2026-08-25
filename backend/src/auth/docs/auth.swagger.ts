import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';

export function ApiLogin() {
  return applyDecorators(
    ApiOperation({
      summary: 'Login',
      description: 'Authenticate a user using email and password.',
    }),

    ApiBody({ type: LoginDto }),

    ApiOkResponse({
      description: 'Authentication successful.',
      example: {
        data: {
          access_token: '',
          refresh_token: '',
        },
      },
    }),

    ApiUnauthorizedResponse({
      description: 'Invalid email or password, or the account is suspended.',
    }),

    ApiBadRequestResponse({ description: 'Validation failed.' }),
  );
}

export function ApiRefreshToken() {
  return applyDecorators(
    ApiOperation({
      summary: 'Refresh Token',
      description:
        'Rotate the token pair. The presented refresh token is invalidated.',
    }),

    ApiBody({ type: RefreshTokenDto }),

    ApiOkResponse({
      description: 'Tokens rotated successfully.',
      example: {
        data: {
          access_token: '',
          refresh_token: '',
        },
      },
    }),

    ApiUnauthorizedResponse({
      description: 'Session revoked, already rotated, or idle for too long.',
    }),
  );
}

export function ApiLogout() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Logout',
      description: 'Revoke the session of the current device.',
    }),

    ApiNoContentResponse({ description: 'Session revoked.' }),
  );
}

export function ApiLogoutAllDevices() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Logout All Devices',
      description: 'Revoke every session belonging to the current user.',
    }),

    ApiNoContentResponse({ description: 'All sessions revoked.' }),
  );
}

export function ApiGetSessions() {
  return applyDecorators(
    ApiBearerAuth('accessToken'),
    ApiOperation({
      summary: 'Get Sessions',
      description: 'List the active sessions of the current user.',
    }),

    ApiOkResponse({
      description: 'Sessions retrieved successfully.',
      example: {
        data: [
          {
            id: '',
            deviceId: '',
            userAgent: '',
            ipAddress: '',
            lastActive: '',
          },
        ],
      },
    }),
  );
}

export function ApiForgotPassword() {
  return applyDecorators(
    ApiOperation({
      summary: 'Forgot Password',
      description:
        'Send a reset password link. Always succeeds, whether or not the address exists.',
    }),

    ApiBody({ type: ForgotPasswordDto }),

    ApiOkResponse({
      description: 'Reset password email has been sent.',
      example: { data: { sent: true } },
    }),

    ApiBadRequestResponse({ description: 'Validation failed.' }),
  );
}

export function ApiResetPassword() {
  return applyDecorators(
    ApiOperation({
      summary: 'Reset Password',
      description:
        'Set a new password using a valid reset token. Revokes every session.',
    }),

    ApiBody({ type: ResetPasswordDto }),

    ApiOkResponse({
      description: 'Password reset successfully.',
      example: { data: { updated: true } },
    }),

    ApiUnauthorizedResponse({
      description: 'Reset token is invalid or expired.',
    }),

    ApiBadRequestResponse({ description: 'Validation failed.' }),
  );
}
