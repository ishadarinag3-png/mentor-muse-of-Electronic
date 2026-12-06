// src/lib/paid/sales.ts
//
// Paid Course Phase T2 (Stage 1) — the per-sale record store
// (PAID-COURSE-PLAN.md §4.3 + §3.2: a per-sale record is kept for every
// purchase — provider order id, payment id, amount, currency, buyer
// uid/email, status, timestamps — so invoicing/tax questions have records
// to stand on whichever way Knight's CA advises).
//
// SERVER-ONLY MODULE, like every file in src/lib/paid/. The T2 wiring
// stage (2026-12-04) exposes it through the checkout + webhook routes in
// paidRoutes.ts. This module delivers the store, the sale state
// machine's write functions, and the webhook idempotency set; tests:
// scripts/runPaymentsCoreTests.ts (core) and
// scripts/runPaymentWiringTests.ts (HTTP wiring).
//
// WHAT LIVES HERE:
//   - Sales: one record per purchase attempt, created by the server when
//     a signed-in user starts checkout (BEFORE the provider order exists),
//     then bound to the provider's order id. The sale's own id is the
//     Razorpay `receipt`, so a webhook can always be traced back to the
//     exact signed-in user who started the purchase — the handler grants
//     entitlement to the sale's uid and to no one else.
//   - Processed webhook events: an idempotency set of provider event ids
//     already handled. Razorpay delivers webhooks at-least-once; a
//     duplicate delivery must be a harmless no-op (plan §4.3.4).
//
// STORAGE: the same dual-backend pattern as T1 entitlements.ts and T3
// completion.ts, selected by the codebase's SQL_HOST convention:
//   - SQL_HOST set   → Postgres (Drizzle), tables `paid_sales` and
//                      `paid_processed_webhook_events`, created
//                      idempotently on first use (the repo has no
//                      migration runner). DML is raw SQL via db.execute
//                      because src/db/schema.ts is a shared file this
//                      stage must not edit; the wiring stage may add
//                      Drizzle schema entries to match — the table shapes
//                      below are the contract.
//   - SQL_HOST unset → a server-side JSON file (default
//                      <cwd>/data/sales.json, override with
//                      SALES_STORE_PATH). Local/dev and pre-provisioning
//                      fallback ONLY, exactly as in T1/T3: a host
//                      filesystem is ephemeral, so it is not a production
//                      store.

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

export type SaleStatus = 'created' | 'paid' | 'failed' | 'refunded';

export interface SaleRecord {
  /** Our sale id — sent to the provider as the order `receipt`. */
  id: string;
  /** Firebase uid of the signed-in user who started the purchase. The
   *  entitlement, when the webhook confirms payment, goes to THIS uid. */
  uid: string;
  /** Buyer email from the account at order-creation time (sale record for
   *  receipts/invoicing, plan §3.2); null when the account has none. */
  email: string | null;
  productId: string;
  /** Payment provider that created the order ('razorpay' today). */
  provider: string;
  /** Provider order id (Razorpay `order_…`), set once the order exists. */
  providerOrderId: string | null;
  /** Provider payment id (Razorpay `pay_…`), set when payment is captured. */
  providerPaymentId: string | null;
  /** Provider refund id (Razorpay `rfnd_…`), set when a refund is processed. */
  providerRefundId: string | null;
  /** Amount in the currency's smallest unit (paise for INR): ₹299 = 29900. */
  amountPaise: number;
  currency: string; // 'INR'
  status: SaleStatus;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  paidAt: string | null; // ISO 8601
  refundedAt: string | null; // ISO 8601
}

export interface CreateSaleParams {
  uid: string;
  email?: string | null;
  productId: string;
  provider: string;
  /** Amount in paise (smallest unit). */
  amountPaise: number;
  currency: string;
}

export interface ProcessedWebhookEvent {
  /** Provider event id (Razorpay sends one per delivery — see razorpay.ts). */
  eventId: string;
  /** Provider event type, e.g. 'payment.captured' (diagnostics). */
  eventType: string;
  receivedAt: string; // ISO 8601
}

// ---------------------------------------------------------------------------
// Store interface + backends
// ---------------------------------------------------------------------------

interface SaleStore {
  insertSale(record: SaleRecord): Promise<SaleRecord>;
  updateSale(record: SaleRecord): Promise<SaleRecord>;
  getSaleById(id: string): Promise<SaleRecord | null>;
  getSaleByOrderId(providerOrderId: string): Promise<SaleRecord | null>;
  getSaleByPaymentId(providerPaymentId: string): Promise<SaleRecord | null>;
  listSalesByUid(uid: string): Promise<SaleRecord[]>;
  hasProcessedEvent(eventId: string): Promise<boolean>;
  recordProcessedEvent(event: ProcessedWebhookEvent): Promise<void>;
}

// --- JSON file backend (local/dev fallback — see header) -------------------

function jsonStorePath(): string {
  const override = process.env.SALES_STORE_PATH?.trim();
  if (override) return override;
  return path.join(process.cwd(), 'data', 'sales.json');
}

interface SalesFileShape {
  sales: SaleRecord[];
  processedEvents: ProcessedWebhookEvent[];
}

class JsonFileSaleStore implements SaleStore {
  // Serialise read-modify-write cycles inside this process (T1 pattern).
  private writeChain: Promise<unknown> = Promise.resolve();

  private readAll(): SalesFileShape {
    try {
      const parsed = JSON.parse(fs.readFileSync(jsonStorePath(), 'utf-8'));
      return {
        sales: Array.isArray(parsed?.sales) ? parsed.sales : [],
        processedEvents: Array.isArray(parsed?.processedEvents) ? parsed.processedEvents : [],
      };
    } catch {
      // Missing or unreadable file = nothing recorded yet.
      return { sales: [], processedEvents: [] };
    }
  }

  private writeAll(data: SalesFileShape): void {
    const file = jsonStorePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, file);
  }

  private mutate<T>(fn: (data: SalesFileShape) => T): Promise<T> {
    const run = this.writeChain.then(() => {
      const data = this.readAll();
      const out = fn(data);
      this.writeAll(data);
      return out;
    });
    this.writeChain = run.catch(() => {});
    return run as Promise<T>;
  }

  async insertSale(record: SaleRecord): Promise<SaleRecord> {
    return this.mutate((data) => {
      data.sales.push(record);
      return record;
    });
  }

  async updateSale(record: SaleRecord): Promise<SaleRecord> {
    return this.mutate((data) => {
      const idx = data.sales.findIndex((s) => s.id === record.id);
      if (idx >= 0) data.sales[idx] = record;
      else data.sales.push(record);
      return record;
    });
  }

  async getSaleById(id: string): Promise<SaleRecord | null> {
    return this.readAll().sales.find((s) => s.id === id) || null;
  }

  async getSaleByOrderId(providerOrderId: string): Promise<SaleRecord | null> {
    return this.readAll().sales.find((s) => s.providerOrderId === providerOrderId) || null;
  }

  async getSaleByPaymentId(providerPaymentId: string): Promise<SaleRecord | null> {
    return this.readAll().sales.find((s) => s.providerPaymentId === providerPaymentId) || null;
  }

  async listSalesByUid(uid: string): Promise<SaleRecord[]> {
    return this.readAll().sales.filter((s) => s.uid === uid);
  }

  async hasProcessedEvent(eventId: string): Promise<boolean> {
    return this.readAll().processedEvents.some((e) => e.eventId === eventId);
  }

  async recordProcessedEvent(event: ProcessedWebhookEvent): Promise<void> {
    await this.mutate((data) => {
      if (!data.processedEvents.some((e) => e.eventId === event.eventId)) {
        data.processedEvents.push(event);
      }
    });
  }
}

// --- Postgres backend (Drizzle) — production store, active on SQL_HOST -----

class PostgresSaleStore implements SaleStore {
  private ready: Promise<void> | null = null;

  // REM-011 (Fix 4) added the boot migration runner (src/db/migrate.ts),
  // which provisions these tables from the committed drizzle/
  // migrations when SQL_HOST is set. This idempotent lazy DDL remains
  // as a fallback for direct store use outside the server boot path
  // (the T1/T3 precedent).
  private ensureReady(): Promise<void> {
    if (!this.ready) {
      const pending = (async () => {
        const { sql } = await import('drizzle-orm');
        const { db } = await import('../../db/index.ts');
        await db.execute(sql`
          CREATE TABLE IF NOT EXISTS paid_sales (
            id TEXT PRIMARY KEY,
            uid TEXT NOT NULL,
            email TEXT,
            product_id TEXT NOT NULL,
            provider TEXT NOT NULL,
            provider_order_id TEXT,
            provider_payment_id TEXT,
            provider_refund_id TEXT,
            amount_paise INTEGER NOT NULL,
            currency TEXT NOT NULL DEFAULT 'INR',
            status TEXT NOT NULL DEFAULT 'created',
            created_at TIMESTAMP NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
            paid_at TIMESTAMP,
            refunded_at TIMESTAMP
          )
        `);
        await db.execute(sql`
          CREATE UNIQUE INDEX IF NOT EXISTS paid_sales_provider_order_unique
          ON paid_sales (provider_order_id) WHERE provider_order_id IS NOT NULL
        `);
        await db.execute(sql`
          CREATE TABLE IF NOT EXISTS paid_processed_webhook_events (
            event_id TEXT PRIMARY KEY,
            event_type TEXT NOT NULL,
            received_at TIMESTAMP NOT NULL DEFAULT NOW()
          )
        `);
      })();
      this.ready = pending;
      // REM-022: never cache a REJECTED promise — clear the cache on
      // failure so the next call retries the DDL instead of replaying
      // one transient failure for the process lifetime. The rejection
      // still propagates to the current caller.
      pending.catch(() => {
        if (this.ready === pending) this.ready = null;
      });
    }
    return this.ready;
  }

  private saleRow(row: any): SaleRecord {
    const iso = (v: unknown): string => (v instanceof Date ? v.toISOString() : String(v ?? ''));
    const isoOrNull = (v: unknown): string | null => (v ? iso(v) : null);
    return {
      id: row.id,
      uid: row.uid,
      email: row.email ?? null,
      productId: row.product_id,
      provider: row.provider,
      providerOrderId: row.provider_order_id ?? null,
      providerPaymentId: row.provider_payment_id ?? null,
      providerRefundId: row.provider_refund_id ?? null,
      amountPaise: Number(row.amount_paise),
      currency: row.currency,
      status: (['created', 'paid', 'failed', 'refunded'].includes(row.status)
        ? row.status
        : 'created') as SaleStatus,
      createdAt: iso(row.created_at),
      updatedAt: iso(row.updated_at),
      paidAt: isoOrNull(row.paid_at),
      refundedAt: isoOrNull(row.refunded_at),
    };
  }

  async insertSale(record: SaleRecord): Promise<SaleRecord> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    await db.execute(sql`
      INSERT INTO paid_sales (id, uid, email, product_id, provider, provider_order_id,
        provider_payment_id, provider_refund_id, amount_paise, currency, status,
        created_at, updated_at, paid_at, refunded_at)
      VALUES (${record.id}, ${record.uid}, ${record.email}, ${record.productId},
        ${record.provider}, ${record.providerOrderId}, ${record.providerPaymentId},
        ${record.providerRefundId}, ${record.amountPaise}, ${record.currency},
        ${record.status}, ${new Date(record.createdAt)}, ${new Date(record.updatedAt)},
        ${record.paidAt ? new Date(record.paidAt) : null},
        ${record.refundedAt ? new Date(record.refundedAt) : null})
    `);
    return record;
  }

  async updateSale(record: SaleRecord): Promise<SaleRecord> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    await db.execute(sql`
      UPDATE paid_sales SET
        provider_order_id = ${record.providerOrderId},
        provider_payment_id = ${record.providerPaymentId},
        provider_refund_id = ${record.providerRefundId},
        status = ${record.status},
        updated_at = ${new Date(record.updatedAt)},
        paid_at = ${record.paidAt ? new Date(record.paidAt) : null},
        refunded_at = ${record.refundedAt ? new Date(record.refundedAt) : null}
      WHERE id = ${record.id}
    `);
    return record;
  }

  private async findOne(
    where: import('drizzle-orm').SQL,
  ): Promise<SaleRecord | null> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    const rows = (
      await db.execute(sql`SELECT * FROM paid_sales WHERE ${where} LIMIT 1`)
    ).rows;
    return rows[0] ? this.saleRow(rows[0]) : null;
  }

  async getSaleById(id: string): Promise<SaleRecord | null> {
    const { sql } = await import('drizzle-orm');
    return this.findOne(sql`id = ${id}`);
  }

  async getSaleByOrderId(providerOrderId: string): Promise<SaleRecord | null> {
    const { sql } = await import('drizzle-orm');
    return this.findOne(sql`provider_order_id = ${providerOrderId}`);
  }

  async getSaleByPaymentId(providerPaymentId: string): Promise<SaleRecord | null> {
    const { sql } = await import('drizzle-orm');
    return this.findOne(sql`provider_payment_id = ${providerPaymentId}`);
  }

  async listSalesByUid(uid: string): Promise<SaleRecord[]> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    const rows = (
      await db.execute(sql`
        SELECT * FROM paid_sales WHERE uid = ${uid} ORDER BY created_at ASC
      `)
    ).rows;
    return rows.map((r) => this.saleRow(r));
  }

  async hasProcessedEvent(eventId: string): Promise<boolean> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    const rows = (
      await db.execute(sql`
        SELECT event_id FROM paid_processed_webhook_events WHERE event_id = ${eventId} LIMIT 1
      `)
    ).rows;
    return rows.length > 0;
  }

  async recordProcessedEvent(event: ProcessedWebhookEvent): Promise<void> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    await db.execute(sql`
      INSERT INTO paid_processed_webhook_events (event_id, event_type, received_at)
      VALUES (${event.eventId}, ${event.eventType}, ${new Date(event.receivedAt)})
      ON CONFLICT (event_id) DO NOTHING
    `);
  }
}

// --- Backend selection ------------------------------------------------------

let storeInstance: SaleStore | null = null;

export function getSaleStore(): SaleStore {
  if (!storeInstance) {
    storeInstance = process.env.SQL_HOST?.trim()
      ? new PostgresSaleStore()
      : new JsonFileSaleStore();
  }
  return storeInstance;
}

/** Which backend is live — diagnostics/tests only, never for clients. */
export function saleStoreBackend(): 'postgres' | 'json-file' {
  return process.env.SQL_HOST?.trim() ? 'postgres' : 'json-file';
}

// ---------------------------------------------------------------------------
// Public API (what the T2 wiring stage's routes + webhook handler call)
// ---------------------------------------------------------------------------

/**
 * Create the sale record for a purchase that is about to start. Called by
 * the wiring stage's checkout route for the signed-in user, BEFORE the
 * provider order is created; the returned sale's id becomes the provider
 * order's `receipt`, which is what binds a later webhook back to this
 * exact user (see razorpay.ts).
 */
export async function createSale(params: CreateSaleParams): Promise<SaleRecord> {
  const now = new Date().toISOString();
  const record: SaleRecord = {
    // 25 chars — inside Razorpay's 40-char receipt limit.
    id: `sale_${crypto.randomBytes(10).toString('hex')}`,
    uid: params.uid,
    email: params.email ?? null,
    productId: params.productId,
    provider: params.provider,
    providerOrderId: null,
    providerPaymentId: null,
    providerRefundId: null,
    amountPaise: params.amountPaise,
    currency: params.currency,
    status: 'created',
    createdAt: now,
    updatedAt: now,
    paidAt: null,
    refundedAt: null,
  };
  return getSaleStore().insertSale(record);
}

/** Bind the provider's order id to a sale (right after order creation). */
export async function attachProviderOrder(
  saleId: string,
  providerOrderId: string,
): Promise<SaleRecord | null> {
  const store = getSaleStore();
  const sale = await store.getSaleById(saleId);
  if (!sale) return null;
  if (sale.providerOrderId === providerOrderId) return sale;
  return store.updateSale({ ...sale, providerOrderId, updatedAt: new Date().toISOString() });
}

/**
 * Mark a sale paid (webhook: payment captured / order paid). Idempotent:
 * an already-paid sale keeps its original paidAt and payment id.
 */
export async function markPaid(params: {
  providerOrderId: string;
  providerPaymentId?: string | null;
}): Promise<SaleRecord | null> {
  const store = getSaleStore();
  const sale = await store.getSaleByOrderId(params.providerOrderId);
  if (!sale) return null;
  if (sale.status === 'paid') return sale;
  if (sale.status === 'refunded') return sale; // a refund already closed this sale
  const now = new Date().toISOString();
  return store.updateSale({
    ...sale,
    status: 'paid',
    providerPaymentId: params.providerPaymentId ?? sale.providerPaymentId,
    paidAt: now,
    updatedAt: now,
  });
}

/** Mark a sale failed (webhook: payment failed). Never overrides paid/refunded. */
export async function markFailed(params: {
  providerOrderId: string;
}): Promise<SaleRecord | null> {
  const store = getSaleStore();
  const sale = await store.getSaleByOrderId(params.providerOrderId);
  if (!sale) return null;
  if (sale.status !== 'created') return sale;
  return store.updateSale({ ...sale, status: 'failed', updatedAt: new Date().toISOString() });
}

/**
 * Mark a sale refunded (webhook: refund processed). The caller
 * (razorpay.ts) revokes the entitlement alongside this — the refund
 * reverses the purchase, so course access ends (T4 refund policy text).
 * Idempotent: an already-refunded sale is returned unchanged.
 */
export async function markRefunded(params: {
  providerOrderId?: string | null;
  providerPaymentId?: string | null;
  providerRefundId?: string | null;
}): Promise<SaleRecord | null> {
  const store = getSaleStore();
  let sale: SaleRecord | null = null;
  if (params.providerOrderId) sale = await store.getSaleByOrderId(params.providerOrderId);
  if (!sale && params.providerPaymentId) sale = await store.getSaleByPaymentId(params.providerPaymentId);
  if (!sale) return null;
  if (sale.status === 'refunded') return sale;
  const now = new Date().toISOString();
  return store.updateSale({
    ...sale,
    status: 'refunded',
    providerRefundId: params.providerRefundId ?? sale.providerRefundId,
    refundedAt: now,
    updatedAt: now,
  });
}

export async function getSaleById(id: string): Promise<SaleRecord | null> {
  return getSaleStore().getSaleById(id);
}

export async function getSaleByOrderId(providerOrderId: string): Promise<SaleRecord | null> {
  return getSaleStore().getSaleByOrderId(providerOrderId);
}

export async function getSaleByPaymentId(providerPaymentId: string): Promise<SaleRecord | null> {
  return getSaleStore().getSaleByPaymentId(providerPaymentId);
}

export async function listSalesByUid(uid: string): Promise<SaleRecord[]> {
  return getSaleStore().listSalesByUid(uid);
}

/** True when this provider event id has already been fully handled. */
export async function hasProcessedEvent(eventId: string): Promise<boolean> {
  return getSaleStore().hasProcessedEvent(eventId);
}

/** Record a provider event id as handled (webhook idempotency). */
export async function recordProcessedEvent(eventId: string, eventType: string): Promise<void> {
  return getSaleStore().recordProcessedEvent({
    eventId,
    eventType,
    receivedAt: new Date().toISOString(),
  });
}
