import 'dotenv/config';
import { PrismaClient, Prisma } from '@prisma/client';

/**
 * Normalizes Neon PostgreSQL connection strings for Prisma Client at runtime:
 * - Reads strictly from server-side `process.env.DATABASE_URL`.
 * - Enforces `sslmode=require` if omitted on Neon hosts.
 * - Automatically appends `pgbouncer=true` and `connect_timeout=15` when connected
 *   to a Neon `-pooler` (PgBouncer transaction-mode) endpoint so concurrent Prisma
 *   queries never encounter prepared-statement collisions.
 * - Never logs or exposes credentials.
 */
function buildNormalizedDatasourceUrl(): string {
  const raw = (process.env.DATABASE_URL || '').trim();
  if (!raw) {
    throw new Error(
      'Server configuration error: DATABASE_URL environment secret is missing. Configure your Neon PostgreSQL connection string as DATABASE_URL in Google AI Studio Secrets.'
    );
  }

  try {
    const parsed = new URL(raw);
    const isNeon = parsed.hostname.endsWith('.neon.tech');
    const isPooler = parsed.hostname.includes('-pooler');

    const isLocal = parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost';

    if (isNeon && !parsed.searchParams.has('sslmode')) {
      parsed.searchParams.set('sslmode', 'require');
    }
    if (isLocal && !parsed.searchParams.has('sslmode')) {
      parsed.searchParams.set('sslmode', 'disable');
    }
    // Neon PgBouncer does not support SCRAM channel binding; strip to prevent connection drops
    parsed.searchParams.delete('channel_binding');
    if ((isPooler || isLocal) && !parsed.searchParams.has('pgbouncer')) {
      parsed.searchParams.set('pgbouncer', 'true');
    }
    if (!parsed.searchParams.has('connect_timeout')) {
      parsed.searchParams.set('connect_timeout', '30');
    }
    if (!parsed.searchParams.has('pool_timeout')) {
      parsed.searchParams.set('pool_timeout', '60');
    }
    if (isLocal) {
      parsed.searchParams.set('connection_limit', '5');
    } else if (isPooler && !parsed.searchParams.has('connection_limit')) {
      // Allow sufficient pool size for concurrent dashboard queries without connection starvation
      parsed.searchParams.set('connection_limit', '12');
    }

    return parsed.toString();
  } catch {
    throw new Error(
      'Server configuration error: DATABASE_URL is not a valid PostgreSQL connection URI.'
    );
  }
}

declare global {
  var _placementBridgePrisma: PrismaClient | undefined;
}

function createPrismaSingleton(): PrismaClient {
  const datasourceUrl = buildNormalizedDatasourceUrl();
  const base = new PrismaClient({
    datasources: {
      db: {
        url: datasourceUrl,
      },
    },
    log: ['error'],
  });

  const retryClient = base.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          try {
            return await query(args);
          } catch (err: unknown) {
            const e = err as { code?: string; message?: string };
            const code = e?.code;
            const msg = String(e?.message || '');
            const isTransientConnError =
              code === 'P1001' ||
              code === 'P1017' ||
              msg.includes("Can't reach database server") ||
              msg.includes('Server has closed the connection');

            if (isTransientConnError) {
              await base.$disconnect().catch(() => undefined);
              await base.$connect().catch(() => undefined);
              return await query(args);
            }
            throw err;
          }
        },
      },
    },
  });

  return retryClient as unknown as PrismaClient;
}

export const prisma: PrismaClient =
  globalThis._placementBridgePrisma ?? createPrismaSingleton();

if (process.env.NODE_ENV !== 'production') {
  globalThis._placementBridgePrisma = prisma;
}

export async function disconnectPrisma(): Promise<void> {
  await prisma.$disconnect().catch(() => undefined);
}

export function toNumber(
  value: Prisma.Decimal | number | string | null | undefined
): number | null {
  if (value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

export { Prisma };
