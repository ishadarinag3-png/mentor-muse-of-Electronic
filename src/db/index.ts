import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, type PoolConfig } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

const LOCAL_SQL_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);

/**
 * SSL for the pg Pool (DB-SSL-FIX, 2026-11-22 — Risk R1 in
 * DB-PROOF-RERUN-CHECKLIST.md): hosted Postgres providers such as Neon
 * refuse non-SSL connections, so a non-local SQL_HOST gets verified TLS
 * (`rejectUnauthorized: true`; Neon presents a publicly-rooted
 * certificate, so no custom CA is needed — a repo-wide search found no
 * SQL_CA_CERT pattern anywhere to follow). An unset SQL_HOST (the JSON
 * fallback mode) and local hosts return `undefined`, and buildPoolConfig
 * then omits the `ssl` key entirely — the pool config stays exactly what
 * it was before this fix, so local dev and every fallback proof are
 * untouched.
 */
export const resolvePoolSsl = (host: string | undefined): PoolConfig['ssl'] => {
  const normalized = host?.trim().toLowerCase();
  if (!normalized || LOCAL_SQL_HOSTS.has(normalized)) {
    return undefined;
  }
  return { rejectUnauthorized: true };
};

export const buildPoolConfig = (): PoolConfig => {
  const config: PoolConfig = {
    host: process.env.SQL_HOST,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    database: process.env.SQL_DB_NAME,
    max: 10,
    connectionTimeoutMillis: 15000,
  };
  const ssl = resolvePoolSsl(process.env.SQL_HOST);
  if (ssl !== undefined) {
    config.ssl = ssl;
  }
  return config;
};

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool(buildPoolConfig());

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();

export const db = drizzle(pool, { schema });
