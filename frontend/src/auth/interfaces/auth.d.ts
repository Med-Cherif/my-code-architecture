export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export type LoginResult =
  | ({ twoFactorAuthEnabled: false } & AuthTokens)
  | { twoFactorAuthEnabled: true }
  | { needsPasswordReset: true; resetToken: string };
