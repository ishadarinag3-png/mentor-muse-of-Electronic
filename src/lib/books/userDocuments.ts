// src/lib/books/userDocuments.ts
//
// REM-002/003/004 — private user-document store (server-only).
//
// Before this module, book uploads were written to the publicly served
// <cwd>/public/books/<filename> directory: any signed-in user could publish
// a file under the site domain, a same-name upload silently overwrote
// another user's file, the unauthenticated /api/books/discover endpoint
// enumerated every upload, and there was no ownership record that was ever
// read back and no delete route at all.
//
// Now:
//   - Uploaded binaries live in a PRIVATE directory (BOOK_UPLOADS_DIR or
//     <cwd>/data/uploads) under an unguessable UUID storage key — never in
//     public/ and never under the caller's filename.
//   - Every upload has an ownership record (this store) carrying ownerUid;
//     reads go through the authenticated, owner-checked content route in
//     server.ts, and non-owners (and anonymous callers) get a plain 404.
//   - Uploads are validated beyond magic bytes: the file must actually
//     parse as a PDF (pdf-lib) with at least one page.
//   - Per-user quotas bound document count and total bytes.
//
// STORAGE: the same dual-backend pattern as src/lib/paid/entitlements.ts —
// Postgres (the existing `documents` table, via src/db/users.ts helpers)
// when SQL_HOST is set, otherwise a JSON file (USER_DOCUMENTS_STORE_PATH or
// <cwd>/data/user-documents.json) with an in-memory cache and atomic
// tmp-file + rename writes serialised through a write chain.
//
// This module must NOT import serverBookRegistry (the registry imports the
// pure path helpers from here — keeping the dependency one-way avoids a
// cycle).

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { PDFDocument } from 'pdf-lib';

// ---------------------------------------------------------------------------
// Path helpers
// ---------------------------------------------------------------------------

export function getBookUploadsDir(): string {
  const override = process.env.BOOK_UPLOADS_DIR?.trim();
  if (override) return override;
  return path.join(process.cwd(), 'data', 'uploads');
}

export function privateStorageUri(key: string): string {
  return `private://uploads/${key}.pdf`;
}

/** Recover the storage key from a `private://uploads/<key>.pdf` URI. */
export function storageKeyFromPrivateUri(storageUri: string | null | undefined): string | null {
  if (!storageUri || !storageUri.startsWith('private://uploads/')) return null;
  const rest = storageUri.slice('private://uploads/'.length);
  const key = rest.toLowerCase().endsWith('.pdf') ? rest.slice(0, -4) : rest;
  return key || null;
}

/**
 * Resolve a storage key to its on-disk path inside the uploads dir.
 * Throws on anything that could escape the directory (traversal guard).
 */
export function resolvePrivateKeyPath(key: string): string {
  if (!key || !/^[a-zA-Z0-9-]+$/.test(key)) {
    throw new Error('INVALID_STORAGE_KEY');
  }
  const dir = path.resolve(getBookUploadsDir());
  const resolved = path.resolve(dir, `${key}.pdf`);
  if (!resolved.startsWith(dir + path.sep)) {
    throw new Error('PATH_TRAVERSAL_BLOCKED');
  }
  return resolved;
}

export function ensureBookUploadsDir(): string {
  const dir = getBookUploadsDir();
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

// ---------------------------------------------------------------------------
// Admin allowlist (same fail-closed pattern as src/lib/paid/paidRoutes.ts)
// ---------------------------------------------------------------------------

export function isBookAdminUid(uid: string | null | undefined): boolean {
  if (!uid) return false;
  const allowlist = new Set(
    (process.env.ADMIN_UIDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
  if (allowlist.size === 0) return false; // fail closed: nobody is admin
  return allowlist.has(uid);
}

// ---------------------------------------------------------------------------
// Document record
// ---------------------------------------------------------------------------

export interface UserDocumentRecord {
  /** Public identifier, `user-doc-<uuid>`. */
  bookId: string;
  /** `doc-<uuid>`. */
  documentId: string;
  /** Unguessable on-disk key; the file is `<uploadsDir>/<storageKey>.pdf`. */
  storageKey: string;
  ownerUid: string | null;
  /** Display filename chosen by the uploader (never used as a path). */
  filename: string;
  mimeType: string;
  byteLength: number;
  sha256: string;
  pageCount: number;
  indexingStatus: string;
  /** True for files migrated out of the legacy public/books directory whose
   *  owner could not be determined; only admins can reach them. */
  legacyUnclaimed?: boolean;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

/** Alias — the record type under its generic name. */
export type DocumentRecord = UserDocumentRecord;

export interface CreateDocumentParams {
  ownerUid: string | null;
  filename: string;
  mimeType?: string;
  byteLength: number;
  sha256: string;
  pageCount: number;
  indexingStatus?: string;
  legacyUnclaimed?: boolean;
  bookId?: string;
  documentId?: string;
  storageKey?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ---------------------------------------------------------------------------
// Quotas
// ---------------------------------------------------------------------------

function envPositiveInt(name: string, fallback: number): number {
  const raw = Number(process.env[name]);
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : fallback;
}

export const MAX_DOCS_PER_USER = envPositiveInt('BOOK_UPLOADS_MAX_DOCS_PER_USER', 20);
export const MAX_BYTES_PER_USER = envPositiveInt(
  'BOOK_UPLOADS_MAX_BYTES_PER_USER',
  500 * 1024 * 1024
);

export async function getOwnerUsage(
  uid: string
): Promise<{ count: number; bytes: number }> {
  const docs = await listDocumentsByOwner(uid);
  return {
    count: docs.length,
    bytes: docs.reduce((sum, d) => sum + (d.byteLength || 0), 0),
  };
}

export async function checkUploadQuota(
  uid: string,
  incomingBytes: number
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const usage = await getOwnerUsage(uid);
  if (usage.count >= MAX_DOCS_PER_USER) {
    return {
      ok: false,
      reason: `Document limit reached: you may store at most ${MAX_DOCS_PER_USER} uploaded documents.`,
    };
  }
  if (usage.bytes + incomingBytes > MAX_BYTES_PER_USER) {
    return {
      ok: false,
      reason: `Storage limit reached: uploads may total at most ${MAX_BYTES_PER_USER} bytes per user.`,
    };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// PDF validation (magic bytes AND a real parse — REM-002/003/004)
// ---------------------------------------------------------------------------

export async function validatePdfBuffer(
  buf: Buffer | Uint8Array
): Promise<{ ok: true; pageCount: number } | { ok: false }> {
  try {
    if (!buf || buf.length < 5) return { ok: false };
    const header = Buffer.from(buf.subarray(0, 5)).toString('ascii');
    if (header !== '%PDF-') return { ok: false };
    // Encrypted PDFs fail this load — refused by design.
    const doc = await PDFDocument.load(buf, { updateMetadata: false });
    const pageCount = doc.getPageCount();
    if (!Number.isFinite(pageCount) || pageCount < 1) return { ok: false };
    return { ok: true, pageCount };
  } catch {
    return { ok: false };
  }
}

export async function validatePdfFile(
  filePath: string
): Promise<{ ok: true; pageCount: number } | { ok: false }> {
  try {
    const buf = fs.readFileSync(filePath);
    return validatePdfBuffer(buf);
  } catch {
    return { ok: false };
  }
}

// ---------------------------------------------------------------------------
// Store — JSON file backend (local/dev fallback)
// ---------------------------------------------------------------------------

function jsonStorePath(): string {
  const override = process.env.USER_DOCUMENTS_STORE_PATH?.trim();
  if (override) return override;
  return path.join(process.cwd(), 'data', 'user-documents.json');
}

class JsonFileDocumentStore {
  private cache: UserDocumentRecord[] | null = null;
  private cachePath: string | null = null;
  private writeChain: Promise<unknown> = Promise.resolve();

  private readAll(): UserDocumentRecord[] {
    const file = jsonStorePath();
    if (this.cache && this.cachePath === file) return this.cache;
    try {
      const raw = fs.readFileSync(file, 'utf-8');
      const parsed = JSON.parse(raw);
      this.cache = Array.isArray(parsed) ? parsed : [];
    } catch {
      this.cache = [];
    }
    this.cachePath = file;
    return this.cache;
  }

  private writeAll(records: UserDocumentRecord[]): void {
    const file = jsonStorePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(records, null, 2), 'utf-8');
    fs.renameSync(tmp, file);
    this.cache = records;
    this.cachePath = file;
  }

  private mutate<T>(fn: (records: UserDocumentRecord[]) => T): Promise<T> {
    const run = this.writeChain.then(() => {
      const records = [...this.readAll()];
      const result = fn(records);
      this.writeAll(records);
      return result;
    });
    this.writeChain = run.catch(() => {});
    return run as Promise<T>;
  }

  async create(record: UserDocumentRecord): Promise<UserDocumentRecord> {
    return this.mutate((records) => {
      const idx = records.findIndex((r) => r.bookId === record.bookId);
      if (idx >= 0) records[idx] = record;
      else records.push(record);
      return record;
    });
  }

  async getByBookId(bookId: string): Promise<UserDocumentRecord | null> {
    return this.readAll().find((r) => r.bookId === bookId) || null;
  }

  async listByOwner(ownerUid: string): Promise<UserDocumentRecord[]> {
    return this.readAll().filter((r) => r.ownerUid === ownerUid);
  }

  async findByFilename(filename: string): Promise<UserDocumentRecord | null> {
    return this.readAll().find((r) => r.filename === filename) || null;
  }

  async delete(bookId: string): Promise<boolean> {
    return this.mutate((records) => {
      const idx = records.findIndex((r) => r.bookId === bookId);
      if (idx < 0) return false;
      records.splice(idx, 1);
      return true;
    });
  }
}

// ---------------------------------------------------------------------------
// Store — Postgres backend (existing `documents` table via src/db/users.ts)
// ---------------------------------------------------------------------------

function rowToRecord(row: any): UserDocumentRecord {
  const iso = (v: unknown): string =>
    v instanceof Date ? v.toISOString() : String(v ?? new Date().toISOString());
  const storageKey =
    storageKeyFromPrivateUri(row.storageUri) || row.bookId || '';
  return {
    bookId: row.bookId,
    documentId: row.documentId,
    storageKey,
    ownerUid: row.ownerUid ?? null,
    filename: row.filename,
    mimeType: row.mimeType || 'application/pdf',
    byteLength: row.byteLength || 0,
    sha256: row.sha256 || '',
    pageCount: row.actualPageCount ?? 0,
    indexingStatus: row.indexingStatus || 'UPLOADED',
    // Rows in this store with no owner are legacy migrations nobody claimed.
    legacyUnclaimed: row.ownerUid ? undefined : true,
    createdAt: iso(row.createdAt),
    updatedAt: iso(row.updatedAt),
  };
}

class PostgresDocumentStore {
  async create(record: UserDocumentRecord): Promise<UserDocumentRecord> {
    const { insertDocumentRecord } = await import('../../db/users.ts');
    const row = await insertDocumentRecord({
      documentId: record.documentId,
      bookId: record.bookId,
      ownerUid: record.ownerUid,
      filename: record.filename,
      mimeType: record.mimeType,
      byteLength: record.byteLength,
      sha256: record.sha256,
      storageBackend: 'private-local',
      storageUri: privateStorageUri(record.storageKey),
      uploadStatus: 'UPLOADED',
      indexingStatus: record.indexingStatus,
      actualPageCount: record.pageCount,
    });
    return row ? rowToRecord(row) : record;
  }

  async getByBookId(bookId: string): Promise<UserDocumentRecord | null> {
    const { getDocumentRecordByBookId } = await import('../../db/users.ts');
    const row = await getDocumentRecordByBookId(bookId);
    return row ? rowToRecord(row) : null;
  }

  async listByOwner(ownerUid: string): Promise<UserDocumentRecord[]> {
    const { listDocumentRecordsByOwnerUid } = await import('../../db/users.ts');
    const rows = await listDocumentRecordsByOwnerUid(ownerUid);
    // Only private uploads belong to this store — seeded catalog rows share
    // the table but carry legacy storage URIs, not private:// ones.
    return rows
      .filter((r: any) => typeof r.storageUri === 'string' && r.storageUri.startsWith('private://'))
      .map(rowToRecord);
  }

  async findByFilename(filename: string): Promise<UserDocumentRecord | null> {
    const { findDocumentRecordByFilename } = await import('../../db/users.ts');
    const row = await findDocumentRecordByFilename(filename);
    return row ? rowToRecord(row) : null;
  }

  async delete(bookId: string): Promise<boolean> {
    const { deleteDocumentRecord } = await import('../../db/users.ts');
    const row = await deleteDocumentRecord(bookId);
    return !!row;
  }
}

// ---------------------------------------------------------------------------
// Backend selection + public API
// ---------------------------------------------------------------------------

interface DocumentStore {
  create(record: UserDocumentRecord): Promise<UserDocumentRecord>;
  getByBookId(bookId: string): Promise<UserDocumentRecord | null>;
  listByOwner(ownerUid: string): Promise<UserDocumentRecord[]>;
  findByFilename(filename: string): Promise<UserDocumentRecord | null>;
  delete(bookId: string): Promise<boolean>;
}

let storeInstance: DocumentStore | null = null;
let storeBackendName: 'postgres' | 'json-file' | null = null;

function getDocumentStore(): DocumentStore {
  const backend = process.env.SQL_HOST?.trim() ? 'postgres' : 'json-file';
  if (!storeInstance || storeBackendName !== backend) {
    storeInstance =
      backend === 'postgres' ? new PostgresDocumentStore() : new JsonFileDocumentStore();
    storeBackendName = backend;
  }
  return storeInstance;
}

/** Which backend is live — surfaced in diagnostics/tests, never to clients. */
export function userDocumentStoreBackend(): 'postgres' | 'json-file' {
  return process.env.SQL_HOST?.trim() ? 'postgres' : 'json-file';
}

export async function createDocument(
  params: CreateDocumentParams
): Promise<UserDocumentRecord> {
  const now = new Date().toISOString();
  const record: UserDocumentRecord = {
    bookId: params.bookId || `user-doc-${crypto.randomUUID()}`,
    documentId: params.documentId || `doc-${crypto.randomUUID()}`,
    storageKey: params.storageKey || crypto.randomUUID(),
    ownerUid: params.ownerUid ?? null,
    filename: params.filename,
    mimeType: params.mimeType || 'application/pdf',
    byteLength: params.byteLength,
    sha256: params.sha256,
    pageCount: params.pageCount,
    indexingStatus: params.indexingStatus || 'UPLOADED',
    legacyUnclaimed: params.legacyUnclaimed,
    createdAt: params.createdAt || now,
    updatedAt: params.updatedAt || now,
  };
  return getDocumentStore().create(record);
}

export async function getDocumentByBookId(
  bookId: string
): Promise<UserDocumentRecord | null> {
  return getDocumentStore().getByBookId(bookId);
}

export async function listDocumentsByOwner(
  ownerUid: string
): Promise<UserDocumentRecord[]> {
  return getDocumentStore().listByOwner(ownerUid);
}

export async function findDocumentByFilename(
  filename: string
): Promise<UserDocumentRecord | null> {
  return getDocumentStore().findByFilename(filename);
}

export async function deleteDocument(bookId: string): Promise<boolean> {
  return getDocumentStore().delete(bookId);
}

// ---------------------------------------------------------------------------
// Legacy migration: public/books/*.pdf → private uploads dir (REM-002/003/004)
// ---------------------------------------------------------------------------

export interface LegacyMigrationDeps {
  listIdentities(): { bookId: string; filename: string; ownerUid?: string | null }[];
  updateIdentity(
    bookId: string,
    updates: { ownerUid: string | null; storageUri: string; filename: string }
  ): void;
  findDbOwnerByFilename(filename: string): Promise<string | null>;
}

/**
 * Move every PDF still sitting in the legacy public/books directory into the
 * private uploads dir under a fresh UUID key, creating an ownership record
 * for each. Owner resolution order: registry identity → DB lookup → null
 * (legacyUnclaimed, admin-only). Stale `.temp_*` files are deleted.
 * Idempotent: migrated files are gone from public/, so re-runs no-op.
 * Never throws — boot must survive a failed migration.
 */
export async function migrateLegacyPublicBooks(
  deps: LegacyMigrationDeps
): Promise<{ migrated: number; unclaimed: number }> {
  let migrated = 0;
  let unclaimed = 0;
  try {
    const publicDir = path.join(process.cwd(), 'public', 'books');
    if (!fs.existsSync(publicDir)) return { migrated, unclaimed };

    const entries = fs.readdirSync(publicDir);
    const identities = deps.listIdentities();

    for (const entry of entries) {
      const fullPath = path.join(publicDir, entry);
      try {
        if (entry.startsWith('.temp_')) {
          // Stale interrupted-upload temp file — never a real document.
          try { fs.unlinkSync(fullPath); } catch { /* already gone */ }
          continue;
        }
        if (!entry.toLowerCase().endsWith('.pdf')) continue;
        if (!fs.statSync(fullPath).isFile()) continue;

        const identity = identities.find((i) => i.filename === entry);
        let ownerUid: string | null = identity?.ownerUid ?? null;
        if (!ownerUid) {
          try {
            ownerUid = await deps.findDbOwnerByFilename(entry);
          } catch {
            ownerUid = null;
          }
        }

        const buffer = fs.readFileSync(fullPath);
        const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
        const validation = await validatePdfBuffer(buffer);
        const pageCount = validation.ok ? validation.pageCount : 0;

        const storageKey = crypto.randomUUID();
        ensureBookUploadsDir();
        const destPath = resolvePrivateKeyPath(storageKey);
        try {
          fs.renameSync(fullPath, destPath);
        } catch {
          fs.copyFileSync(fullPath, destPath);
          fs.unlinkSync(fullPath);
        }

        const bookId = identity?.bookId || `user-doc-${crypto.randomUUID()}`;
        const record = await createDocument({
          bookId,
          ownerUid,
          filename: entry,
          mimeType: 'application/pdf',
          byteLength: buffer.length,
          sha256,
          pageCount,
          indexingStatus: 'UPLOADED',
          legacyUnclaimed: ownerUid ? undefined : true,
          storageKey,
        });

        try {
          deps.updateIdentity(record.bookId, {
            ownerUid,
            storageUri: privateStorageUri(storageKey),
            filename: entry,
          });
        } catch (err) {
          console.warn(
            'Legacy book migration: registry identity update failed for',
            entry,
            (err as Error)?.message
          );
        }

        migrated += 1;
        if (!ownerUid) unclaimed += 1;
      } catch (err) {
        console.warn('Legacy book migration skipped file', entry, (err as Error)?.message);
      }
    }
  } catch (err) {
    console.warn('Legacy public books migration failed (continuing boot):', (err as Error)?.message);
  }
  if (migrated > 0) {
    console.log(
      `📚 [books] Migrated ${migrated} legacy public book(s) to private storage (${unclaimed} unclaimed).`
    );
  }
  return { migrated, unclaimed };
}
