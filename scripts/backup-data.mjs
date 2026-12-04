#!/usr/bin/env node
// REM-012: server-side data backup for Electronics Engineering Mentor.
//
// Backs up:
//   - the five JSON fallback stores (entitlements, completion, certificates,
//     sales, mock-attempts), honouring their *_STORE_PATH env overrides,
//   - uploaded book binaries (BOOK_UPLOADS_DIR, recursively),
//   - the Postgres database, when SQL_HOST is set, via pg_dump.
//
// Usage:
//   node scripts/backup-data.mjs [--out <dir>]
//   npm run backup -- [--out <dir>]
//
// Exit codes: 0 = backup complete (Postgres not configured counts as
// complete for the file part); 1 = something required failed — in
// particular, if SQL_HOST is set but the database dump could not be
// produced, the file backup is still written but the exit code is 1.
//
// Secrets: the database password is passed to pg_dump ONLY through the
// PGPASSWORD environment variable. It is never a CLI argument and is
// never printed.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

// ---------------------------------------------------------------------------
// Configuration: live locations (same resolution as the app itself)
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

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function walkFiles(dir, base = dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, base));
    else if (entry.isFile()) out.push({ full, rel: path.relative(base, full) });
  }
  return out;
}

function timestampSlug(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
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

function parseArgs(argv) {
  const args = { out: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--out') {
      if (!argv[i + 1]) throw new Error('--out requires a directory argument');
      args.out = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--help' || argv[i] === '-h') {
      args.help = true;
    } else {
      throw new Error(`unknown argument: ${argv[i]}`);
    }
  }
  return args;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage: node scripts/backup-data.mjs [--out <dir>]');
    return 0;
  }

  const backupDir = args.out
    ? path.resolve(args.out)
    : path.join(process.cwd(), 'backups', timestampSlug());

  if (existsSync(backupDir) && readdirSync(backupDir).length > 0) {
    console.error(`ERROR: backup directory already exists and is not empty: ${backupDir}`);
    console.error('Refusing to overwrite an existing backup. Choose another --out directory.');
    return 1;
  }
  mkdirSync(backupDir, { recursive: true });
  console.log(`Backup directory: ${backupDir}`);

  const files = [];
  const absent = [];

  // --- JSON stores ---------------------------------------------------------
  for (const store of STORES) {
    const livePath = resolveStorePath(store);
    const relativePath = path.posix.join('stores', store.fileName);
    if (!existsSync(livePath)) {
      absent.push({ id: store.id, kind: 'store', livePath, relativePath, reason: 'not present at backup time' });
      console.log(`  absent  ${store.id}: ${livePath} (recorded as absent, not an error)`);
      continue;
    }
    const dest = path.join(backupDir, relativePath);
    mkdirSync(path.dirname(dest), { recursive: true });
    copyFileSync(livePath, dest);
    const bytes = statSync(dest).size;
    files.push({ id: store.id, kind: 'store', relativePath, livePath, bytes, sha256: sha256File(dest) });
    console.log(`  copied  ${store.id}: ${livePath} -> ${relativePath} (${bytes} bytes)`);
  }

  // --- Uploaded book binaries ---------------------------------------------
  const uploadsDir = resolveUploadsDir();
  if (!existsSync(uploadsDir)) {
    absent.push({ id: 'uploads', kind: 'uploads', livePath: uploadsDir, relativePath: 'uploads', reason: 'uploads directory not present at backup time' });
    console.log(`  absent  uploads: ${uploadsDir} (recorded as absent, not an error)`);
  } else {
    const uploadFiles = walkFiles(uploadsDir);
    if (uploadFiles.length === 0) {
      console.log(`  empty   uploads: ${uploadsDir} (no files)`);
    }
    for (const { full, rel } of uploadFiles) {
      const relativePath = path.posix.join('uploads', ...rel.split(path.sep));
      const dest = path.join(backupDir, relativePath);
      mkdirSync(path.dirname(dest), { recursive: true });
      copyFileSync(full, dest);
      const bytes = statSync(dest).size;
      files.push({
        id: 'upload',
        kind: 'upload',
        relativePath,
        uploadRelativePath: rel.split(path.sep).join(path.posix.sep),
        livePath: full,
        bytes,
        sha256: sha256File(dest),
      });
      console.log(`  copied  upload: ${full} -> ${relativePath} (${bytes} bytes)`);
    }
  }

  // --- Postgres ------------------------------------------------------------
  const sqlHost = process.env.SQL_HOST?.trim();
  let postgres;
  let postgresFailed = false;

  if (!sqlHost) {
    postgres = { configured: false, attempted: false, ok: false, status: 'not-configured' };
    console.log('  skipped postgres: SQL_HOST is not set (JSON fallback mode; nothing to dump)');
  } else {
    const pgDump = findPgTool('pg_dump');
    if (!pgDump) {
      postgres = {
        configured: true,
        attempted: false,
        ok: false,
        status: 'failed',
        error: 'pg_dump not found (looked in PG_BIN_DIR, PATH, /usr/lib/postgresql/*/bin)',
      };
      postgresFailed = true;
      console.error('  FAILED  postgres: pg_dump not found (looked in PG_BIN_DIR, PATH, /usr/lib/postgresql/*/bin)');
    } else {
      const dumpRelativePath = 'database.sql';
      const dumpPath = path.join(backupDir, dumpRelativePath);
      const dumpArgs = [
        '--host', sqlHost,
        '--port', process.env.PGPORT?.trim() || '5432',
        // --clean --if-exists makes restore well-defined: the dump drops
        // each object (if present) before recreating it, so restoring
        // into a database that already has the tables replaces them
        // instead of failing on duplicate CREATE statements.
        '--clean',
        '--if-exists',
        '--no-password',
      ];
      if (process.env.SQL_USER?.trim()) dumpArgs.push('--username', process.env.SQL_USER.trim());
      if (process.env.SQL_DB_NAME?.trim()) dumpArgs.push('--dbname', process.env.SQL_DB_NAME.trim());
      dumpArgs.push('--file', dumpPath);

      console.log(`  dumping postgres: host=${sqlHost} db=${process.env.SQL_DB_NAME?.trim() || '(default)'} via ${pgDump}`);
      const result = spawnSync(pgDump, dumpArgs, {
        encoding: 'utf8',
        env: {
          ...process.env,
          // Password ONLY via the environment — never a CLI argument.
          PGPASSWORD: process.env.SQL_PASSWORD ?? '',
          PGCONNECT_TIMEOUT: process.env.PGCONNECT_TIMEOUT || '10',
        },
      });

      if (result.error || result.status !== 0) {
        const stderrSummary = (result.stderr || result.error?.message || 'pg_dump failed')
          .split('\n').filter(Boolean).slice(0, 3).join(' | ').slice(0, 500);
        // Remove any partial dump so a failed backup never looks restorable.
        if (existsSync(dumpPath)) rmSync(dumpPath);
        postgres = { configured: true, attempted: true, ok: false, status: 'failed', error: stderrSummary };
        postgresFailed = true;
        console.error(`  FAILED  postgres dump: ${stderrSummary}`);
      } else {
        const bytes = statSync(dumpPath).size;
        const entry = { id: 'database', kind: 'database', relativePath: dumpRelativePath, bytes, sha256: sha256File(dumpPath) };
        files.push(entry);
        postgres = { configured: true, attempted: true, ok: true, status: 'ok', file: dumpRelativePath, bytes, sha256: entry.sha256 };
        console.log(`  dumped  postgres -> ${dumpRelativePath} (${bytes} bytes)`);
      }
    }
  }

  // --- Manifest --------------------------------------------------------------
  const storeCount = files.filter((f) => f.kind === 'store').length;
  const uploadCount = files.filter((f) => f.kind === 'upload').length;
  const manifest = {
    version: 1,
    tool: 'scripts/backup-data.mjs (REM-012)',
    createdAt: new Date().toISOString(),
    files,
    absent,
    postgres,
    completeness: {
      fileBackupComplete: true,
      storesBackedUp: storeCount,
      storesExpected: STORES.length,
      storesAbsent: absent.filter((a) => a.kind === 'store').map((a) => a.id),
      uploadsBackedUp: uploadCount,
      uploadsPresent: !absent.some((a) => a.kind === 'uploads'),
      postgres: postgres.status,
      // Overall complete means: every file that existed was copied AND,
      // when Postgres is configured, its dump succeeded.
      overallComplete: !postgresFailed,
    },
  };
  writeFileSync(path.join(backupDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Manifest written: ${path.join(backupDir, 'manifest.json')}`);
  console.log(
    `Summary: ${storeCount}/${STORES.length} stores, ${uploadCount} upload file(s), ` +
    `postgres=${postgres.status}, absent=${absent.length}`,
  );

  if (postgresFailed) {
    console.error('ERROR: file backup completed, but the Postgres backup FAILED (see manifest). Exiting non-zero.');
    return 1;
  }
  console.log('Backup complete.');
  return 0;
}

try {
  process.exit(main());
} catch (err) {
  console.error(`ERROR: backup failed: ${err?.message || err}`);
  process.exit(1);
}
