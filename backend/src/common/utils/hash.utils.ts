import * as argon2 from 'argon2';

export const hash = (payload: string): Promise<string> => argon2.hash(payload);

export const verify = (hashed: string, payload: string): Promise<boolean> =>
  argon2.verify(hashed, payload);
