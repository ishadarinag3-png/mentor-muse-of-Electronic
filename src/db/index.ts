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

// ---------------------------------------------------------------------------
// REM-023 — database readiness for /api/health.
//
// Until now /api/health answered a static "ok" built from the AI
// provider registry: nothing anywhere checked whether the app's actual
// database was configured, let alone reachable, so Render's health
// check proved only that Express was up. checkDatabaseReadiness()
// reports honestly:
//   - SQL_HOST unset/empty → { configured: false, status:
//     'not-configured' } (the JSON-fallback mode — a legitimate state,
//     reported plainly, and the pool is never touched);
//   - SQL_HOST set → a real `SELECT 1` against the shared pool,
//     'reachable' on success, 'unreachable' on any error or timeout.
// The response carries NO connection details (no host, user, database
// name or error text) — only the two fields above.
//
// Two protections for the health path: the probe is time-boxed
// (default 2.5 s, well under the pool's 15 s connection timeout, so a
// dead DB cannot stall the health endpoint), and results are cached
// for 15 s so a down database is not connection-stormed by frequent
// health checks (Render polls /api/health as its healthCheckPath).
// ---------------------------------------------------------------------------

export type DatabaseReadinessStatus = 'not-configured' | 'reachable' | 'unreachable';

export interface DatabaseReadiness {
  configured: boolean;
  status: DatabaseReadinessStatus;
}

export const isDatabaseConfigured = (): boolean => Boolean(process.env.SQL_HOST?.trim());

const DB_READINESS_TIMEOUT_MS = 2_500;
const DB_READINESS_CACHE_MS = 15_000;
let readinessCache: { at: number; value: DatabaseReadiness } | null = null;

export async function checkDatabaseReadiness(
  timeoutMs: number = DB_READINESS_TIMEOUT_MS,
): Promise<DatabaseReadiness> {
  if (!isDatabaseConfigured()) {
    return { configured: false, status: 'not-configured' };
  }
  const now = Date.now();
  if (readinessCache && now - readinessCache.at < DB_READINESS_CACHE_MS) {
    return readinessCache.value;
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  let value: DatabaseReadiness;
  try {
    await Promise.race([
      pool.query('SELECT 1'),
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error('database readiness probe timed out')), timeoutMs);
        timer.unref?.();
      }),
    ]);
    value = { configured: true, status: 'reachable' };
  } catch {
    value = { configured: true, status: 'unreachable' };
  } finally {
    if (timer) clearTimeout(timer);
  }
  readinessCache = { at: Date.now(), value };
  return value;
}
