// src/lib/paid/entitlements.ts
//
// Paid Course Phase T1 — the entitlement layer (PAID-COURSE-PLAN.md §4.2).
//
// SERVER-ONLY MODULE. This file is imported by server.ts (via
// src/lib/paid/paidRoutes.ts) and by operator/test scripts. It must never be
// imported from client code: the client bundle is public, and entitlement
// logic — like paid lesson bodies — is a server-side concern.
//
// THE SEAM: grantEntitlement() below is the single function that creates an
// entitlement. Today it is called by the manual admin grant route (and the
// scripts/grant-entitlement.ts operator CLI). In Phase T2 the payment
// webhook will call exactly this function after signature verification —
// the design is deliberately payment-provider-agnostic (Razorpay, Stripe,
// or anything else only ever supplies {provider, providerPaymentId}).
//
// STORAGE: two backends behind one interface, selected by environment,
// following this codebase's existing convention that Postgres is optional
// infrastructure guarded on SQL_HOST (see src/lib/books/serverBookRegistry.ts):
//   - SQL_HOST set   → the Drizzle `entitlements` table (src/db/schema.ts).
//                      This is the production backend the plan specifies;
//                      it activates when Postgres is provisioned (plan T1
//                      step 1: SQL_* env vars on the deployment).
//   - SQL_HOST unset → a server-side JSON file (default
//                      <cwd>/data/entitlements.json, override with
//                      ENTITLEMENTS_STORE_PATH). This is a local/dev and
//                      pre-provisioning fallback ONLY: a host filesystem
//                      is ephemeral, so it is not a production store. It
//                      exists so the layer is fully exercisable — and its
//                      security properties testable — before provisioning.

import fs from 'fs';
import path from 'path';

export type EntitlementStatus = 'active' | 'revoked';

export interface EntitlementRecord {
  uid: string;
  productId: string;
  status: EntitlementStatus;
  /** 'manual' | 'razorpay' | 'stripe' | 'fixture' — who/what created this grant. */
  provider: string;
  providerPaymentId: string | null;
  /** Admin uid for manual grants; null/system marker otherwise. */
  grantedBy: string | null;
  grantedAt: string; // ISO 8601
  revokedAt: string | null; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface GrantEntitlementParams {
  uid: string;
  productId: string;
  provider: string;
  providerPaymentId?: string | null;
  grantedBy?: string | null;
}

interface EntitlementStore {
  get(uid: string, productId: string): Promise<EntitlementRecord | null>;
  listByUid(uid: string): Promise<EntitlementRecord[]>;
  upsert(record: EntitlementRecord): Promise<EntitlementRecord>;
}

// ---------------------------------------------------------------------------
// JSON file backend (local/dev fallback — see header)
// ---------------------------------------------------------------------------

function jsonStorePath(): string {
  const override = process.env.ENTITLEMENTS_STORE_PATH?.trim();
  if (override) return override;
  return path.join(process.cwd(), 'data', 'entitlements.json');
}

class JsonFileEntitlementStore implements EntitlementStore {
  // Serialise read-modify-write cycles inside this process so concurrent
  // grants cannot lose each other's records.
  private writeChain: Promise<unknown> = Promise.resolve();

  private readAll(): EntitlementRecord[] {
    try {
      const raw = fs.readFileSync(jsonStorePath(), 'utf-8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      // Missing or unreadable file = no entitlements recorded yet.
      return [];
    }
  }

  private writeAll(records: EntitlementRecord[]): void {
    const file = jsonStorePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(records, null, 2), 'utf-8');
    fs.renameSync(tmp, file);
  }

  async get(uid: string, productId: string): Promise<EntitlementRecord | null> {
    return this.readAll().find((r) => r.uid === uid && r.productId === productId) || null;
  }

  async listByUid(uid: string): Promise<EntitlementRecord[]> {
    return this.readAll().filter((r) => r.uid === uid);
  }

  async upsert(record: EntitlementRecord): Promise<EntitlementRecord> {
    const run = this.writeChain.then(() => {
      const records = this.readAll();
      const idx = records.findIndex((r) => r.uid === record.uid && r.productId === record.productId);
      if (idx >= 0) records[idx] = record;
      else records.push(record);
      this.writeAll(records);
      return record;
    });
    this.writeChain = run.catch(() => {});
    return run as Promise<EntitlementRecord>;
  }
}

// ---------------------------------------------------------------------------
// Postgres backend (Drizzle) — the production store, active when SQL_HOST set
// ---------------------------------------------------------------------------

class PostgresEntitlementStore implements EntitlementStore {
  private ready: Promise<void> | null = null;

  // REM-011 (Fix 4) added the boot migration runner (src/db/migrate.ts),
  // which provisions this table from the committed drizzle/ migrations
  // when SQL_HOST is set. This idempotent lazy DDL remains as a fallback
  // for direct store use (operator scripts, tests) outside the server
  // boot path, matching the Drizzle schema in src/db/schema.ts exactly.
  private ensureReady(): Promise<void> {
    if (!this.ready) {
      const pending = (async () => {
        const { sql } = await import('drizzle-orm');
        const { db } = await import('../../db/index.ts');
        await db.execute(sql`
          CREATE TABLE IF NOT EXISTS entitlements (
            id SERIAL PRIMARY KEY,
            uid TEXT NOT NULL,
            product_id TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'active',
            provider TEXT NOT NULL DEFAULT 'manual',
            provider_payment_id TEXT,
            granted_by TEXT,
            granted_at TIMESTAMP NOT NULL DEFAULT NOW(),
            revoked_at TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT NOW()
          )
        `);
        await db.execute(sql`
          CREATE UNIQUE INDEX IF NOT EXISTS entitlements_uid_product_unique
          ON entitlements (uid, product_id)
        `);
      })();
      this.ready = pending;
      // REM-022: never cache a REJECTED promise. The original code
      // cached the promise unconditionally, so one transient DDL
      // failure (e.g. the DB briefly unreachable at first use) poisoned
      // the store for the whole process lifetime. The rejection still
      // propagates to the current caller; the cache is cleared so the
      // next call retries the DDL.
      pending.catch(() => {
        if (this.ready === pending) this.ready = null;
      });
    }
    return this.ready;
  }

  private toRecord(row: any): EntitlementRecord {
    const iso = (v: unknown): string =>
      v instanceof Date ? v.toISOString() : String(v ?? '');
    return {
      uid: row.uid,
      productId: row.productId,
      status: row.status === 'revoked' ? 'revoked' : 'active',
      provider: row.provider,
      providerPaymentId: row.providerPaymentId ?? null,
      grantedBy: row.grantedBy ?? null,
      grantedAt: iso(row.grantedAt),
      revokedAt: row.revokedAt ? iso(row.revokedAt) : null,
      updatedAt: iso(row.updatedAt),
    };
  }

  async get(uid: string, productId: string): Promise<EntitlementRecord | null> {
    await this.ensureReady();
    const { db } = await import('../../db/index.ts');
    const { entitlements } = await import('../../db/schema.ts');
    const { and, eq } = await import('drizzle-orm');
    const rows = await db
      .select()
      .from(entitlements)
      .where(and(eq(entitlements.uid, uid), eq(entitlements.productId, productId)));
    return rows[0] ? this.toRecord(rows[0]) : null;
  }

  async listByUid(uid: string): Promise<EntitlementRecord[]> {
    await this.ensureReady();
    const { db } = await import('../../db/index.ts');
    const { entitlements } = await import('../../db/schema.ts');
    const { eq } = await import('drizzle-orm');
    const rows = await db.select().from(entitlements).where(eq(entitlements.uid, uid));
    return rows.map((r) => this.toRecord(r));
  }

  async upsert(record: EntitlementRecord): Promise<EntitlementRecord> {
    await this.ensureReady();
    const { db } = await import('../../db/index.ts');
    const { entitlements } = await import('../../db/schema.ts');
    const values = {
      uid: record.uid,
      productId: record.productId,
      status: record.status,
      provider: record.provider,
      providerPaymentId: record.providerPaymentId,
      grantedBy: record.grantedBy,
      grantedAt: new Date(record.grantedAt),
      revokedAt: record.revokedAt ? new Date(record.revokedAt) : null,
      updatedAt: new Date(record.updatedAt),
    };
    const rows = await db
      .insert(entitlements)
      .values(values)
      .onConflictDoUpdate({
        target: [entitlements.uid, entitlements.productId],
        set: {
          status: values.status,
          provider: values.provider,
          providerPaymentId: values.providerPaymentId,
          grantedBy: values.grantedBy,
          grantedAt: values.grantedAt,
          revokedAt: values.revokedAt,
          updatedAt: values.updatedAt,
        },
      })
      .returning();
    return this.toRecord(rows[0]);
  }
}

// ---------------------------------------------------------------------------
// Backend selection + the public seam
// ---------------------------------------------------------------------------

let storeInstance: EntitlementStore | null = null;

export function getEntitlementStore(): EntitlementStore {
  if (!storeInstance) {
    storeInstance = process.env.SQL_HOST?.trim()
      ? new PostgresEntitlementStore()
      : new JsonFileEntitlementStore();
  }
  return storeInstance;
}

/** Which backend is live — surfaced in diagnostics/tests, never to clients. */
export function entitlementStoreBackend(): 'postgres' | 'json-file' {
  return process.env.SQL_HOST?.trim() ? 'postgres' : 'json-file';
}

/**
 * THE GRANT SEAM. Every entitlement in the system is created here: by the
 * manual admin route today, and by the T2 payment webhook (after provider
 * signature verification) tomorrow. Idempotent: granting an already-active
 * (uid, productId) pair keeps the original grantedAt and only refreshes
 * provider/payment metadata when new values are supplied.
 */
export async function grantEntitlement(params: GrantEntitlementParams): Promise<EntitlementRecord> {
  const store = getEntitlementStore();
  const now = new Date().toISOString();
  const existing = await store.get(params.uid, params.productId);
  if (existing && existing.status === 'active') {
    return store.upsert({
      ...existing,
      provider: params.provider || existing.provider,
      providerPaymentId: params.providerPaymentId ?? existing.providerPaymentId,
      grantedBy: params.grantedBy ?? existing.grantedBy,
      updatedAt: now,
    });
  }
  return store.upsert({
    uid: params.uid,
    productId: params.productId,
    status: 'active',
    provider: params.provider || 'manual',
    providerPaymentId: params.providerPaymentId ?? null,
    grantedBy: params.grantedBy ?? null,
    grantedAt: now,
    revokedAt: null,
    updatedAt: now,
  });
}

/** Revoke an entitlement (refund path in T2; manual admin action today). */
export async function revokeEntitlement(params: {
  uid: string;
  productId: string;
}): Promise<EntitlementRecord | null> {
  const store = getEntitlementStore();
  const existing = await store.get(params.uid, params.productId);
  if (!existing) return null;
  if (existing.status === 'revoked') return existing;
  const now = new Date().toISOString();
  return store.upsert({ ...existing, status: 'revoked', revokedAt: now, updatedAt: now });
}

/** The check the paid-content API performs before serving any lesson body. */
export async function hasActiveEntitlement(uid: string, productId: string): Promise<boolean> {
  const record = await getEntitlementStore().get(uid, productId);
  return !!record && record.status === 'active';
}

/** All entitlement records for a user (active and revoked), for account views. */
export async function listEntitlements(uid: string): Promise<EntitlementRecord[]> {
  return getEntitlementStore().listByUid(uid);
}
