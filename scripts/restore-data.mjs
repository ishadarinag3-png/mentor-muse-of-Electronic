#!/usr/bin/env node
// REM-012: restore a backup produced by scripts/backup-data.mjs.
//
// Usage:
//   node scripts/restore-data.mjs <backupDir> [--with-db]
//   npm run restore -- <backupDir> [--with-db]
//
// Safety:
//   - manifest.json must exist, and EVERY file listed in it is verified
//     (sha256) BEFORE anything is overwritten. Any mismatch aborts the
//     restore with the live files untouched.
//   - The Postgres dump is restored ONLY with --with-db AND SQL_HOST set.
//     Without --with-db this script prints the exact manual psql command
//     instead of running it. The dump was made with
//     `pg_dump --clean --if-exists`, so restoring drops and recreates the
//     dumped objects in the target database — it overwrites them.
//   - Stores that were absent at backup time are NOT deleted from the
//     live location; absence in a backup is not proof the live file
//     should be removed. They are reported so the operator can decide.
//
// Secrets: the database password is passed to psql ONLY through the
// PGPASSWORD environment variable. It is never a CLI argument and is
// never printed (the manual command shows a placeholder, not the value).

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
} from 'node:fs';
import path from 'node:path';

// ---------------------------------------------------------------------------
// Configuration: live locations (same resolution as backup-data.mjs / the app)
// ---------------------------------------------------------------------------

const STORES = [
  { id: 'entitlements', env: 'ENTITLEMENTS_STORE_PATH', fileName: 'entitlements.json' },
  { id: 'completion', env: 'COMPLETION_STORE_PATH', fileName: 'completion.json' },
  { id: 'certificates', env: 'CERTIFICATES_STORE_PATH', fileName: 'certificates.json' },
  { id: 'sales', env: 'SALES_STORE_PATH', fileName: 'sales.json' },
  { id: 'mock-attempts', env: 'MOCK_ATTEMPTS_STORE_PATH', fileName: 'mock-attempts.json' },
];

function resolveStorePath(store) {
  const override = process.env[store.env]?.trim();
  if (override) return path.resolve(override);
  return path.join(process.cwd(), 'data', store.fileName);
}

function resolveUploadsDir() {
  const override = process.env.BOOK_UPLOADS_DIR?.trim();
  if (override) return path.resolve(override);
  return path.join(process.cwd(), 'data', 'uploads');
}

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function findPgTool(tool) {
  const candidates = [];
  if (process.env.PG_BIN_DIR?.trim()) {
    candidates.push(path.join(process.env.PG_BIN_DIR.trim(), tool));
  }
  for (const dir of (process.env.PATH || '').split(path.delimiter).filter(Boolean)) {
    candidates.push(path.join(dir, tool));
  }
  const pgRoot = '/usr/lib/postgresql';
  if (existsSync(pgRoot)) {
    for (const version of readdirSync(pgRoot).sort().reverse()) {
      candidates.push(path.join(pgRoot, version, 'bin', tool));
    }
  }
  for (const candidate of candidates) {
    try {
      if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
    } catch {
      // keep looking
    }
  }
  return null;
}

function manualPsqlCommand(dumpPath) {
  const host = process.env.SQL_HOST?.trim() || '<SQL_HOST>';
  const port = process.env.PGPORT?.trim() || '5432';
  const user = process.env.SQL_USER?.trim() || '<SQL_USER>';
  const db = process.env.SQL_DB_NAME?.trim() || '<SQL_DB_NAME>';
  return (
    `PGPASSWORD='<SQL_PASSWORD>' psql --host=${host} --port=${port} ` +
    `--username=${user} --dbname=${db} --file=${dumpPath}`
  );
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main() {
  const argv = process.argv.slice(2);
  const withDb = argv.includes('--with-db');
  const positional = argv.filter((a) => a !== '--with-db');
  if (positional.length !== 1 || positional[0] === '--help' || positional[0] === '-h') {
    console.log('Usage: node scripts/restore-data.mjs <backupDir> [--with-db]');
    return positional[0] === '--help' || positional[0] === '-h' ? 0 : 1;
  }
  const backupDir = path.resolve(positional[0]);

  const manifestPath = path.join(backupDir, 'manifest.json');
  if (!existsSync(manifestPath)) {
    console.error(`ERROR: no manifest.json in ${backupDir} — not a backup made by backup-data.mjs. Aborting; nothing was touched.`);
    return 1;
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const entries = Array.isArray(manifest.files) ? manifest.files : [];
  console.log(`Backup created at: ${manifest.createdAt || '(unknown)'}`);
  console.log(`Verifying ${entries.length} file(s) against manifest.json before overwriting anything...`);

  // --- Verify everything BEFORE overwriting anything -----------------------
  for (const entry of entries) {
    const filePath = path.join(backupDir, entry.relativePath);
    if (!existsSync(filePath)) {
      console.error(`ERROR: manifest lists ${entry.relativePath} but it is missing from the backup. Aborting; live files untouched.`);
      return 1;
    }
    const actual = sha256File(filePath);
    if (actual !== entry.sha256) {
      console.error(`ERROR: sha256 mismatch for ${entry.relativePath}`);
      console.error(`  manifest: ${entry.sha256}`);
      console.error(`  actual:   ${actual}`);
      console.error('Aborting; live files untouched.');
      return 1;
    }
  }
  console.log('Verification passed: every file matches its manifest sha256.');

  // --- Restore files ---------------------------------------------------------
  const storeById = new Map(STORES.map((s) => [s.id, s]));
  const uploadsDir = resolveUploadsDir();
  let restored = 0;

  for (const entry of entries) {
    if (entry.kind === 'database') continue; // handled below
    let livePath;
    if (entry.kind === 'store') {
      const store = storeById.get(entry.id);
      if (!store) {
        console.error(`ERROR: unknown store id in manifest: ${entry.id}. Aborting.`);
        return 1;
      }
      livePath = resolveStorePath(store);
    } else if (entry.kind === 'upload') {
      livePath = path.join(uploadsDir, ...(entry.uploadRelativePath || '').split('/'));
    } else {
      console.error(`ERROR: unknown file kind in manifest: ${entry.kind}. Aborting.`);
      return 1;
    }
    const source = path.join(backupDir, entry.relativePath);
    const existed = existsSync(livePath);
    mkdirSync(path.dirname(livePath), { recursive: true });
    copyFileSync(source, livePath);
    restored += 1;
    console.log(`  ${existed ? 'overwrote' : 'created  '} ${livePath}  <-  ${entry.relativePath} (${entry.bytes} bytes)`);
  }

  for (const absentEntry of manifest.absent || []) {
    console.log(
      `  note: ${absentEntry.id} was absent at backup time; any live file at ${absentEntry.livePath} was left as-is (not deleted).`,
    );
  }
  console.log(`File restore complete: ${restored} file(s) restored.`);

  // --- Postgres ---------------------------------------------------------------
  const dbEntry = entries.find((e) => e.kind === 'database');
  if (!dbEntry) {
    if (manifest.postgres && manifest.postgres.configured) {
      console.log('Note: this backup recorded Postgres as configured but contains no database.sql (its dump failed or was not attempted). No database restore is possible from this backup.');
    } else {
      console.log('No database.sql in this backup (Postgres was not configured at backup time). Nothing to restore for the database.');
    }
    return 0;
  }

  const dumpPath = path.join(backupDir, dbEntry.relativePath);
  const sqlHost = process.env.SQL_HOST?.trim();

  if (!withDb) {
    console.log('');
    console.log('Database NOT restored (--with-db was not passed). To restore it manually, run:');
    console.log(`  ${manualPsqlCommand(dumpPath)}`);
    console.log('WARNING: that command overwrites the target database\'s dumped tables (the dump uses DROP ... IF EXISTS + CREATE).');
    return 0;
  }
  if (!sqlHost) {
    console.log('');
    console.log('Database NOT restored: --with-db was passed but SQL_HOST is not set. Set SQL_HOST (and SQL_USER / SQL_DB_NAME / SQL_PASSWORD / PGPORT as needed) and re-run, or restore manually:');
    console.log(`  ${manualPsqlCommand(dumpPath)}`);
    return 0;
  }

  const psql = findPgTool('psql');
  if (!psql) {
    console.error('ERROR: --with-db was passed but psql was not found (looked in PG_BIN_DIR, PATH, /usr/lib/postgresql/*/bin). File restore already completed; database NOT restored.');
    return 1;
  }

  console.log('');
  console.log('********************************************************************************');
  console.log('WARNING: restoring the database dump now.');
  console.log(`  Target: host=${sqlHost} db=${process.env.SQL_DB_NAME?.trim() || '(default)'}`);
  console.log('  This OVERWRITES the dumped tables in the target database: the dump');
  console.log('  was made with --clean --if-exists, so each dumped object is dropped');
  console.log('  (if present) and recreated from the backup.');
  console.log('********************************************************************************');

  const psqlArgs = [
    '--host', sqlHost,
    '--port', process.env.PGPORT?.trim() || '5432',
    '--no-password',
    '--set', 'ON_ERROR_STOP=1',
  ];
  if (process.env.SQL_USER?.trim()) psqlArgs.push('--username', process.env.SQL_USER.trim());
  if (process.env.SQL_DB_NAME?.trim()) psqlArgs.push('--dbname', process.env.SQL_DB_NAME.trim());
  psqlArgs.push('--file', dumpPath);

  const result = spawnSync(psql, psqlArgs, {
    encoding: 'utf8',
    env: {
      ...process.env,
      PGPASSWORD: process.env.SQL_PASSWORD ?? '',
      PGCONNECT_TIMEOUT: process.env.PGCONNECT_TIMEOUT || '10',
    },
  });
  if (result.error || result.status !== 0) {
    const summary = (result.stderr || result.error?.message || 'psql failed')
      .split('\n').filter(Boolean).slice(0, 5).join('\n');
    console.error(`ERROR: database restore failed:\n${summary}`);
    return 1;
  }
  console.log('Database restore complete.');
  return 0;
}

try {
  process.exit(main());
} catch (err) {
  console.error(`ERROR: restore failed: ${err?.message || err}`);
  process.exit(1);
}
