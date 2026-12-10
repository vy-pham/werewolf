import { z } from 'zod';

const csv = z
  .string()
  .default('')
  .transform((s) =>
    s
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean),
  );

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().default(4000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  /** `1` behind a reverse proxy (Render): client IPs come from X-Forwarded-For, for rate limits. */
  TRUST_PROXY: z
    .enum(['0', '1'])
    .default('0')
    .transform((v) => v === '1'),
  MONGO_URI: z.string().min(1),
  CORS_ORIGINS: csv,
  JWT_SECRET: z.string().min(32),
  /** LiveKit (voice chat). Leave all three unset to run without voice: rooms then never enable it. */
  LIVEKIT_URL: z.string().min(1).optional(),
  LIVEKIT_API_KEY: z.string().min(1).optional(),
  LIVEKIT_API_SECRET: z.string().min(1).optional(),
  GOOGLE_CLIENT_IDS: csv,
  /** Shared secret of the captions worker (apps/captions). Unset = captions disabled. */
  CAPTIONS_SECRET: z.string().min(16).optional(),
});

export type Env = z.infer<typeof EnvSchema>;

/** Reads `.env` (if present) and validates process.env. Fails fast on bad config. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  if (source === process.env) {
    try {
      process.loadEnvFile();
    } catch {
      // no .env file — rely on real environment variables (e.g. on Render)
    }
  }
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error(`Invalid environment:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}
