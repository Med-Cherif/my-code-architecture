import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  PORT: z
    .string()
    .transform((value) => parseInt(value, 10))
    .pipe(z.number().int().positive())
    .default(3000),

  CORS_ORIGINS: z.string().default('http://localhost:5173'),
  DB_HOST: z.string().min(1, 'Database host is required'),
  DB_PORT: z
    .string()
    .transform((value) => parseInt(value, 10))
    .pipe(z.number().int().positive())
    .default(5432),
  DB_USERNAME: z.string().min(1, 'Database username is required'),
  DB_PASSWORD: z.string().min(1, 'Database password is required'),
  DB_NAME: z.string().min(1, 'Database name is required'),
  ACCESS_TOKEN_SECRET: z.string().min(1, 'Access token secret is required'),
  ACCESS_TOKEN_EXPIRY: z.string().default('15m'),
  REFRESH_TOKEN_SECRET: z.string().min(1, 'Refresh token secret is required'),
  REFRESH_TOKEN_EXPIRY: z.string().default('7d'),
  RESET_PASSWORD_TOKEN_SECRET: z
    .string()
    .min(1, 'Reset password token secret is required'),
  RESET_PASSWORD_TOKEN_EXPIRY: z.string().default('15m'),
  SESSION_TIMEOUT_IN_MINUTES: z
    .string()
    .transform((value) => parseInt(value, 10))
    .pipe(z.number().int().positive())
    .default(60),

  OWNER_EMAIL: z.string().email().default('owner@example.com'),
  OWNER_PASSWORD: z.string().min(8).default('ChangeMe123!'),
});

export type Environment = z.infer<typeof environmentSchema>;

export function validateEnvironment(config: Record<string, unknown>) {
  const result = environmentSchema.safeParse(config);

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');

    throw new Error(`Invalid environment configuration:\n${issues}`);
  }

  return result.data;
}
