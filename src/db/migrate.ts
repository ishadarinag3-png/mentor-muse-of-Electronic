// src/db/migrate.ts
//
// REM-011 — the database migration runner.
//
// Until now the Postgres tables existed only because individual stores
// created them lazily (`CREATE TABLE IF NOT EXISTS` in each store's
// ensureReady) or because drizzle-kit was run by hand against
// src/db/schema.ts. This module is the single provisioning path: it
// applies the committed drizzle-kit migrations in `drizzle/` (the folder
// holding meta/_journal.json) through drizzle-orm's migrator, using the
// shared pool from src/db/index.ts.
//
// Backend convention (unchanged everywhere else in the codebase):
// SQL_HOST set + non-empty → Postgres; unset/empty → JSON files. When
// SQL_HOST is unset this runner is a no-op and touches neither the DB
// nor the filesystem.
//
// FAIL-SOFT CONTRACT: runDatabaseMigrations() NEVER throws. Boot calls it
// before any store or registry sync touches the DB; a database problem
// must log loudly (greppable `[db-migrate]` prefix) but never take the
// site down — the same posture as migrateLegacyPublicBooks() at boot.
// The CLI (scripts/runDbMigrations.ts) is the deliberate provisioning
// step: it turns a 'failed' result into a non-zero exit code.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db } from './index.ts';

export interface DatabaseMigrationResult {
  status: 'skipped' | 'applied' | 'up-to-date' | 'failed';
  appliedCount?: number;
  error?: unknown;
}

/**
 * Directory of the module file, defensively resolved for both runtime
 * shapes this code executes in:
 *   - dev / tsx: a real ESM module — `import.meta.url` is available and
 *     `__dirname` is not defined;
 *   - the production bundle (esbuild --format=cjs → dist-server/
 *     server.cjs): `__dirname` is defined and `import.meta` does not
 *     survive the cjs output.
 * Returns null when neither source yields a directory.
 */
function moduleDir(): string | null {
  try {
    // In the cjs bundle this identifier is Node's per-module __dirname;
    // in ESM it is undeclared and the typeof guard yields 'undefined'
    // without throwing.
    if (typeof __dirname === 'string' && __dirname) return __dirname;
  } catch {
    /* not a cjs context — fall through to import.meta */
  }
  try {
    const url = import.meta.url;
    if (typeof url === 'string' && url) return path.dirname(fileURLToPath(url));
  } catch {
    /* import.meta unavailable (cjs bundle) */
  }
  return null;
}

/**
 * Locate the committed `drizzle/` migrations folder — identified by the
 * meta/_journal.json inside it. Candidates, in order:
 *   1. <cwd>/drizzle — both Render (`node dist-server/server.cjs`) and
 *      dev (`tsx server.ts`) run with cwd = project root, so this is
 *      the reliable anchor and is always checked first;
 *   2. <module dir>/../../drizzle — src/db/ → project root (dev/tsx);
 *   3. <module dir>/../drizzle — dist-server/ → project root (bundled).
 * Returns null when no candidate holds a journal.
 */
export function resolveMigrationsFolder(): string | null {
  const candidates: string[] = [path.join(process.cwd(), 'drizzle')];
  const dir = moduleDir();
  if (dir) {
    candidates.push(path.resolve(dir, '../../drizzle'));
    candidates.push(path.resolve(dir, '../drizzle'));
  }
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(path.join(candidate, 'meta', '_journal.json'))) {
        return candidate;
      }
    } catch {
      /* an unreadable candidate is simply not the folder */
    }
  }
  return null;
}

/** Rows recorded in drizzle's own bookkeeping table (0 before it exists). */
async function countAppliedMigrations(): Promise<number> {
  try {
    const result = await db.execute(
      sql`SELECT count(*)::int AS count FROM drizzle.__drizzle_migrations`,
    );
    const row = result.rows[0] as { count?: unknown } | undefined;
    return Number(row?.count ?? 0) || 0;
  } catch {
    return 0;
  }
}

/**
 * Apply any pending migrations. See the header for the fail-soft
 * contract: this function never throws.
 */
export async function runDatabaseMigrations(): Promise<DatabaseMigrationResult> {
  if (!process.env.SQL_HOST?.trim()) {
    return { status: 'skipped' };
  }
  try {
    const migrationsFolder = resolveMigrationsFolder();
    if (!migrationsFolder) {
      throw new Error(
        'Could not locate the drizzle migrations folder (no meta/_journal.json ' +
          'under <cwd>/drizzle or relative to the server module).',
      );
    }
    const before = await countAppliedMigrations();
    await migrate(db, { migrationsFolder });
    const after = await countAppliedMigrations();
    const appliedCount = Math.max(0, after - before);
    if (appliedCount > 0) {
      console.log(
        `[db-migrate] applied ${appliedCount} migration(s) from ${migrationsFolder} ` +
          `(${after} recorded in drizzle.__drizzle_migrations)`,
      );
      return { status: 'applied', appliedCount };
    }
    console.log(
      `[db-migrate] already up to date (${after} migration(s) recorded, folder ${migrationsFolder})`,
    );
    return { status: 'up-to-date', appliedCount: 0 };
  } catch (error) {
    console.error(
      '[db-migrate] FAILED to apply database migrations — continuing without them; ' +
        'stores may fail until the database is provisioned:',
      error,
    );
    return { status: 'failed', error };
  }
}
