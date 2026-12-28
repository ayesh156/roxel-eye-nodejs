import { PrismaClient } from '@prisma/client';
import { config } from './env';

// Reuse a single PrismaClient instance across hot-reloads in dev and warm serverless invocations.
const globalForPrisma = globalThis as unknown as {
  __serendiaPrisma?: PrismaClient;
};

export const prisma: PrismaClient =
  globalForPrisma.__serendiaPrisma ??
  new PrismaClient({
    log: config.nodeEnv === 'development' ? ['warn', 'error'] : ['error'],
  });

if (config.nodeEnv !== 'production') {
  globalForPrisma.__serendiaPrisma = prisma;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(config.databaseUrl && config.databaseUrl.trim().length > 0);
}

export async function checkDatabaseHealth(): Promise<{
  configured: boolean;
  connected: boolean;
  latencyMs?: number;
  error?: string;
}> {
  if (!isDatabaseConfigured()) {
    return {
      configured: false,
      connected: false,
      error: 'DATABASE_URL is not configured in .env',
    };
  }

  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return {
      configured: true,
      connected: true,
      latencyMs: Date.now() - start,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      error: err instanceof Error ? err.message : 'Unable to reach MySQL server',
    };
  }
}
