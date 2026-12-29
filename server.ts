import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { disconnectPrisma } from './src/db/prisma.ts';
import { ensureSeededOnce } from './src/db/seed.ts';
import { ensureLocalPostgresRunning, stopLocalPostgres } from './src/db/localPostgres.ts';
import { syncAdminCredentials, syncStudentCredentials } from './src/db/syncAdmin.ts';
import { createApiApp } from './src/server/app.ts';
import { env } from './src/server/config/env.ts';
import { logger } from './src/server/config/logger.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const rawDb = (process.env.DATABASE_URL || '').trim();
  const shouldUseLocalDb =
    !rawDb ||
    rawDb.includes('127.0.0.1:5433') ||
    rawDb.includes('localhost:5433') ||
    rawDb.includes('USER:PASSWORD@ep-example');

  if (shouldUseLocalDb) {
    process.env.DATABASE_URL =
      'postgresql://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable&connection_limit=5&pgbouncer=true';
    await ensureLocalPostgresRunning(5433);
  }

  await syncAdminCredentials().catch((err) => {
    logger.warn({ err }, 'Admin credentials sync deferred');
  });
  await syncStudentCredentials().catch((err) => {
    logger.warn({ err }, 'Student credentials sync deferred');
  });
  await ensureSeededOnce().catch((err) => {
    logger.warn({ err }, 'Startup seed check deferred');
  });

  const app = createApiApp();

  if (env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    logger.info({ port: PORT, env: env.NODE_ENV }, 'Placement Bridge full-stack server listening');
  });

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Graceful shutdown initiated');
    server.close(async () => {
      await disconnectPrisma();
      await stopLocalPostgres();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

startServer().catch((err) => {
  logger.error({ err }, 'Fatal error starting Placement Bridge server');
  process.exit(1);
});
