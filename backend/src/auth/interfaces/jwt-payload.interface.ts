export interface JwtPayload {
  id: string;

  sid: string;
  type: 'access' | 'refresh';
}

export interface Tokens {
  access_token: string;
  refresh_token: string;
}

export type TokenExpiry = `${number}${'s' | 'm' | 'h' | 'd'}`;
