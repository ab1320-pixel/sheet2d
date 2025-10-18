import { z } from 'zod';

const envSchema = z.object({
  GOOGLE_SHEETS_API_KEY: z.string().min(1, 'GOOGLE_SHEETS_API_KEY is required').optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Do not throw in dev; instead log a concise message. In production you may prefer to throw.
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`Invalid environment variables: ${parsed.error.flatten().fieldErrors}`);
  } else {
    // eslint-disable-next-line no-console
    console.warn('Optional env not set:', parsed.error.flatten().fieldErrors);
  }
}

export const env = parsed.success ? parsed.data : ({} as z.infer<typeof envSchema>);
