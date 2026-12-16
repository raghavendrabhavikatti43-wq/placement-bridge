import path from 'node:path';
import fs from 'node:fs';
import net from 'node:net';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { logger } from '../server/config/logger.ts';

let pgliteServer: PGLiteSocketServer | null = null;

export async function isPortInUse(port: number, host = '127.0.0.1'): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(600);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

export async function ensureLocalPostgresRunning(port = 5433, dataDir?: string): Promise<boolean> {
  const inUse = await isPortInUse(port);
  if (inUse) {
    logger.info({ port }, 'PostgreSQL wire server already active on port');
    return true;
  }

  const targetDir =
    dataDir ||
    (process.env.PGLITE_DATA_DIR
      ? path.resolve(process.env.PGLITE_DATA_DIR)
      : path.resolve(process.cwd(), 'storage/pgdata'));
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  logger.info({ port, targetDir }, 'Starting embedded local PostgreSQL engine');
  const db = await PGlite.create(targetDir);
  pgliteServer = new PGLiteSocketServer({
    db,
    port,
    host: '127.0.0.1',
    maxConnections: 25,
    idleTimeout: 0,
  });
  await pgliteServer.start();
  logger.info({ port }, 'Embedded local PostgreSQL ready and listening');
  return true;
}

export async function stopLocalPostgres(): Promise<void> {
  if (pgliteServer) {
    logger.info('Stopping embedded local PostgreSQL engine');
    await pgliteServer.stop().catch(() => undefined);
    pgliteServer = null;
  }
}
