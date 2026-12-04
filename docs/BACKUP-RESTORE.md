# Backup & Restore — operator guide (REM-012)

Server-side data for Electronics Engineering Mentor now has a backup and
restore path: `scripts/backup-data.mjs` and `scripts/restore-data.mjs`
(plain Node, no extra dependencies), also wired as `npm run backup` and
`npm run restore`.

## What is covered

| Data | Where it lives | How it is backed up |
| --- | --- | --- |
| Entitlements (paid access) | `ENTITLEMENTS_STORE_PATH`, else `<cwd>/data/entitlements.json` — or Postgres when `SQL_HOST` is set | Copied to `stores/entitlements.json`; also inside `database.sql` when Postgres is configured |
| Paid lesson completions | `COMPLETION_STORE_PATH`, else `<cwd>/data/completion.json` — or Postgres | Same as above |
| Certificates | `CERTIFICATES_STORE_PATH`, else `<cwd>/data/certificates.json` — or Postgres | Same as above |
| Sales | `SALES_STORE_PATH`, else `<cwd>/data/sales.json` — or Postgres | Same as above |
| Mock-exam attempts | `MOCK_ATTEMPTS_STORE_PATH`, else `<cwd>/data/mock-attempts.json` — or Postgres | Same as above |
| Uploaded book binaries | `BOOK_UPLOADS_DIR`, else `<cwd>/data/uploads/` | Copied recursively to `uploads/` |
| Postgres database (all tables, `src/db/schema.ts`) | `SQL_HOST` / `SQL_USER` / `SQL_PASSWORD` / `SQL_DB_NAME` (+ `PGPORT`, default 5432) | `pg_dump` to `database.sql`, when `SQL_HOST` is set |

A store file that does not exist yet (a fresh install has none) is recorded
in the manifest as **absent** — that is not an error.

Each backup is a single directory:

```
backups/<YYYYMMDD-HHMMSS>/
  manifest.json     createdAt, per-file {relativePath, bytes, sha256},
                    postgres result, completeness summary
  stores/           the JSON stores that existed
  uploads/          uploaded book binaries, paths preserved
  database.sql      only when Postgres was configured and the dump succeeded
```

## Running a backup

From the app directory, on a machine where the live data (or database
credentials) is reachable:

```sh
npm run backup
# or, with an explicit destination:
node scripts/backup-data.mjs --out /path/to/backup-dir
```

- Default destination: `<cwd>/backups/<YYYYMMDD-HHMMSS>/`.
- An existing non-empty `--out` directory is refused, so a backup is never
  silently overwritten.
- The database password is passed to `pg_dump` **only** via the
  `PGPASSWORD` environment variable — never as a command-line argument,
  never printed.
- `pg_dump` is located via `PG_BIN_DIR`, then `PATH`, then
  `/usr/lib/postgresql/*/bin`.
- Exit codes: `0` = backup complete. If `SQL_HOST` is set but the dump
  cannot be produced (tool missing, database unreachable, dump error),
  the file backup and manifest are still written, the manifest records
  the failure, and the script **exits non-zero** so cron/monitoring can
  see it. If `SQL_HOST` is unset, Postgres is recorded as
  `not-configured` and a successful file backup exits `0`.

## Restoring

```sh
node scripts/restore-data.mjs <backupDir>            # files only
node scripts/restore-data.mjs <backupDir> --with-db # files + database
```

- `manifest.json` must exist and **every** listed file's sha256 is
  verified **before anything is overwritten**. Any mismatch aborts the
  restore with live files untouched.
- The JSON stores and uploads are restored to their live locations,
  resolved with the same env overrides as the app uses; the script
  prints exactly what it overwrites/creates.
- Stores that were absent at backup time are **not** deleted from the
  live location — they are reported, and the operator decides.
- The database is restored **only** with `--with-db` **and** `SQL_HOST`
  set. Backups are made with `pg_dump --clean --if-exists`, so the dump
  drops each dumped object (if present) before recreating it: restoring
  **overwrites those tables** in the target database. The script prints
  a loud warning before doing it. Without `--with-db` it prints the
  exact manual `psql` command (with a password placeholder, never the
  real password) instead of running it.

## Scheduling (Postgres backup from any machine that can reach the DB)

Once Postgres is provisioned (REM-005), the database holds the durable
paid data, and it can be backed up from **any** machine that can reach
the database and has the credentials in its environment — it does not
need to run on the web service. Example cron line (daily at 02:30,
adjust paths/env to the machine):

```cron
30 2 * * *  cd /path/to/electronics-engineering-mentor && SQL_HOST=<host> SQL_USER=<user> SQL_PASSWORD=<password> SQL_DB_NAME=<db> PGPORT=5432 node scripts/backup-data.mjs --out /path/to/backups/$(date +\%Y\%m\%d-\%H\%M\%S) >> /path/to/backups/backup.log 2>&1
```

Prefer keeping the credentials in that machine's protected environment /
cron file permissions rather than in shared scripts, and check the log:
a failed database dump exits non-zero and is recorded in the manifest.

## Retention advice

- Keep at least: daily backups for 7 days, weekly backups for 4 weeks,
  and one monthly backup kept indefinitely — adjust to taste, but never
  keep only the newest copy.
- Keep at least one copy **off** the machine that produced it (a backup
  on the same disk dies with the disk).
- Test a restore occasionally (into a scratch directory / throwaway
  database). An untested backup is a hope, not a backup.

## Honest platform note — Render free plan

`render.yaml` runs this app on Render's **free plan, with no persistent
disk**. That means:

- The service filesystem is **ephemeral**: it is wiped on redeploys and
  restarts, and there is **no way to reach into the running service's
  disk from outside**.
- Therefore (a) the JSON-fallback data on the live service **cannot be
  backed up externally** — no external job can read those files. While
  the app runs on JSON fallback on Render free, that data is effectively
  un-backed-up and can be lost on any redeploy/restart. These scripts
  cover the JSON stores fully when run where the files actually live
  (e.g. a local/self-hosted deployment); they cannot reach inside
  Render.
- The durable cure is **(b) REM-005 — provision Postgres** (e.g. Neon)
  and set `SQL_HOST` etc. on the service. The paid stores then live in
  the database, which this backup *does* cover from any machine that can
  reach it.

### Remaining steps that need Knight's console / paid actions

These are not done by these scripts and cannot be automated from here:

1. **Provision Neon Postgres (REM-005)** and set `SQL_HOST`,
   `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` on the Render service.
   Until this happens, the live paid data has no durable, externally
   back-up-able home.
2. **Optionally:** add a **Render persistent disk** (paid) if the JSON
   files / uploads themselves must survive on the service, and/or set up
   a **scheduled external backup job** (e.g. the cron above on a machine
   Knight controls) once Postgres exists.

Nothing else is required for the scripts themselves: they are in the
repo, need no new dependencies, and are proven against fixture JSON
stores/uploads and a throwaway Postgres cluster.
