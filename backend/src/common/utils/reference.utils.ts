import { randomBytes } from 'crypto';

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export const generateReference = (prefix: string, length = 8): string => {
  const bytes = randomBytes(length);

  const body = Array.from(bytes)
    .map((byte) => ALPHABET[byte % ALPHABET.length])
    .join('');

  return `${prefix}-${body}`;
};
