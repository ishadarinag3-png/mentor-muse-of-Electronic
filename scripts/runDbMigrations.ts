// scripts/runDbMigrations.ts
//
// REM-011 — operator CLI for the database migration runner
// (src/db/migrate.ts). The deliberate provisioning step of the DB proof
// checklist: run it once against a fresh Postgres (SQL_HOST/SQL_USER/
// SQL_PASSWORD/SQL_DB_NAME set) to create all tables, and again any time
// new migrations are committed.
//
//   npm run db:migrate
//
// Exit codes: 0 on skipped (no SQL_HOST — JSON backend, nothing to do),
// applied, or up-to-date; 1 on failed. Unlike the fail-soft boot call,
// a failure here is a hard failure — provisioning was asked for
// explicitly, so a silent success would be a lie.

import { runDatabaseMigrations } from '../src/db/migrate.ts';

async function main() {
  const result = await runDatabaseMigrations();
  console.log(`db:migrate — status: ${result.status}`);
  if (result.status === 'failed') {
    process.exit(1);
  }
  // The shared pool in src/db/index.ts is global; end it so the CLI
  // process can exit promptly instead of waiting on idle sockets.
  try {
    await (globalThis as any)._postgresPool?.end();
  } catch {
    /* pool already closed — nothing to do */
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('db:migrate failed:', err?.message || err);
  process.exit(1);
});
