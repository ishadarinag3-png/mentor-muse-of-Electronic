// src/lib/paid/razorpay.ts
//
// Paid Course Phase T2 (Stage 1) — the Razorpay payments core
// (PAID-COURSE-PLAN.md §4.3): server-side order creation → Razorpay
// hosted checkout → signed webhook → grantEntitlement (the T1 seam, the
// ONLY writer of entitlements) → per-sale record (sales.ts). Refund →
// entitlement revoked (the refund reverses the purchase — T4 policy).
//
// SERVER-ONLY MODULE, like every file in src/lib/paid/. The T2 wiring
// stage (2026-12-04) exposes it through the checkout, checkout-verify,
// payments-status and webhook routes in paidRoutes.ts. NO real network
// calls are made by the tests: the one HTTPS call sits behind an
// injectable function (see RazorpayHttpPost), and the HTTP-level suite
// points the Orders API URL at a local stub through the guarded test
// seam below (ordersApiUrl).
//
// FAIL-CLOSED CONFIGURATION: all credentials come from the environment —
// RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET (Orders API) and
// RAZORPAY_WEBHOOK_SECRET (webhook verification). No key material exists
// in code, ever. When the env vars are absent — as on the live site
// today — every entry point reports a clear PAYMENTS_NOT_CONFIGURED
// result and changes no state, so the deployed app behaves exactly as it
// does now (enrolment closed) until Knight places test-mode keys in
// Render's environment at the wiring stage.
//
// BUYER IDENTITY BINDING: the checkout flow creates the sale record from
// the signed-in user FIRST (sales.ts createSale), then creates the
// Razorpay order with that sale's id as `receipt` and the buyer's uid in
// the order `notes`. The webhook handler grants entitlement to the SALE's
// uid — recovered via the order id → sale lookup, never trusted from the
// webhook payload alone — and additionally refuses if the payload's
// notes uid (when present) disagrees with the sale's uid. A webhook can
// therefore only ever unlock the course for the person who paid for it.
//
// DOC-VERIFICATION NOTE: written from memory at the core stage and
// flagged [UNVERIFIED] there; RE-VERIFIED against Razorpay's official
// documentation at the wiring stage (2026-12-04, docs pass recorded in
// T2-PAYMENT-WIRING-REPORT.md). Every load-bearing detail was CONFIRMED:
// webhook signature = HMAC-SHA256 hex of the RAW request body with the
// webhook secret, in the `X-Razorpay-Signature` header; the per-event
// idempotency header is `x-razorpay-event-id` (the wiring route passes
// it through; the body-hash fallback below covers its absence); event
// names payment.captured / order.paid / payment.failed /
// refund.processed are exact and current; payload entities sit at
// payload.payment.entity / payload.order.entity / payload.refund.entity
// exactly as read below (refund.processed also carries a payment
// entity, which processRefundEvent already reads; an empty `notes`
// arrives as [] rather than {} in some samples, which the defensive
// notes reads below tolerate); Orders API POST /v1/orders with HTTP
// Basic auth (key id : key secret), amount in paise, receipt ≤ 40 chars
// (our sale ids are 25), notes ≤ 15 pairs. The test-mode end-to-end run
// (plan §4.3.4) remains the other half of the verification and is still
// outstanding — it needs Knight's test keys in Render.

import crypto from 'crypto';
import { grantEntitlement, revokeEntitlement } from './entitlements';
import {
  attachProviderOrder,
  getSaleByOrderId,
  getSaleByPaymentId,
  hasProcessedEvent,
  markFailed,
  markPaid,
  markRefunded,
  recordProcessedEvent,
  type SaleRecord,
} from './sales';

// ---------------------------------------------------------------------------
// Configuration (environment only — never code)
// ---------------------------------------------------------------------------

export interface RazorpayConfigStatus {
  /** Key id + key secret present → orders can be created. */
  ordersConfigured: boolean;
  /** Webhook secret present → webhooks can be verified + handled. */
  webhookConfigured: boolean;
  /** Both halves present → payments are fully configured. */
  configured: boolean;
}

function env(name: string): string | null {
  const v = process.env[name]?.trim();
  return v ? v : null;
}

/** Read fresh on every call so configuration is never cached stale. */
export function getRazorpayConfigStatus(): RazorpayConfigStatus {
  const ordersConfigured = !!(env('RAZORPAY_KEY_ID') && env('RAZORPAY_KEY_SECRET'));
  const webhookConfigured = !!env('RAZORPAY_WEBHOOK_SECRET');
  return { ordersConfigured, webhookConfigured, configured: ordersConfigured && webhookConfigured };
}

/** True when payments are fully configured (both halves). */
export function paymentsConfigured(): boolean {
  return getRazorpayConfigStatus().configured;
}

/**
 * The publishable Key ID for the client checkout payload — Razorpay's
 * Key ID is designed to be embedded in web pages (it identifies the
 * account; it cannot move money without the secret). Returned only when
 * the Orders API half is configured; the SECRET is never exposed by any
 * function in this module.
 */
export function getPublicKeyId(): string | null {
  if (!getRazorpayConfigStatus().ordersConfigured) return null;
  return env('RAZORPAY_KEY_ID');
}

// ---------------------------------------------------------------------------
// Order creation — the request builder + the injectable HTTPS call
// ---------------------------------------------------------------------------

export const RAZORPAY_ORDERS_URL = 'https://api.razorpay.com/v1/orders';

/**
 * The Orders API URL for this call. Production ALWAYS gets the constant
 * above. The EEM_RAZORPAY_ORDERS_URL override exists solely so the
 * headless wiring suite can point order creation at a local stub of the
 * Razorpay API (no real network in tests), and it is honoured only
 * under the codebase's test-mode discipline — EEM_UNIT_TEST=1 AND
 * NODE_ENV not 'production', the same double guard as the auth test
 * seam (src/middleware/auth.ts). The deployed service sets
 * NODE_ENV=production and never sets either variable, so the override
 * cannot activate in production.
 */
export function ordersApiUrl(): string {
  if (process.env.EEM_UNIT_TEST === '1' && process.env.NODE_ENV !== 'production') {
    const override = process.env.EEM_RAZORPAY_ORDERS_URL?.trim();
    if (override) return override;
  }
  return RAZORPAY_ORDERS_URL;
}

/** The JSON body of a Razorpay Create Order request. */
export interface RazorpayOrderRequestBody {
  /** Amount in paise (smallest unit): ₹299 = 29900. */
  amount: number;
  currency: string;
  /** Our sale id — the thread that ties the webhook back to the buyer. */
  receipt: string;
  notes: Record<string, string>;
}

/**
 * Build the Create Order request body for a sale. Pure: no I/O, no env.
 * The buyer's uid travels in the order notes (plan §4.3.1: the order is
 * created "with the signed-in user's ID in the metadata"), and the sale
 * id travels as the receipt.
 */
export function buildOrderRequestBody(sale: SaleRecord): RazorpayOrderRequestBody {
  const notes: Record<string, string> = {
    uid: sale.uid,
    product_id: sale.productId,
    sale_id: sale.id,
  };
  if (sale.email) notes.email = sale.email;
  return {
    amount: sale.amountPaise,
    currency: sale.currency,
    receipt: sale.id,
    notes,
  };
}

export interface RazorpayHttpResponse {
  status: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  json: any;
}

/**
 * The single network seam. The wiring stage uses the default
 * implementation (global fetch, HTTP Basic auth with the env keys);
 * tests inject a fake and assert on the request — no test ever touches
 * the network.
 */
export type RazorpayHttpPost = (
  url: string,
  init: { username: string; password: string; body: unknown },
) => Promise<RazorpayHttpResponse>;

const defaultHttpPost: RazorpayHttpPost = async (url, init) => {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${Buffer.from(`${init.username}:${init.password}`).toString('base64')}`,
    },
    body: JSON.stringify(init.body),
  });
  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status, json };
};

export type CreateOrderResult =
  | { ok: true; sale: SaleRecord; providerOrderId: string }
  | {
      ok: false;
      error: 'PAYMENTS_NOT_CONFIGURED' | 'PROVIDER_ERROR' | 'INVALID_SALE';
      message: string;
    };

/**
 * Create the Razorpay order for an existing sale record and bind the
 * provider order id back onto the sale. Fails closed (no network call,
 * no state change) when the Orders API credentials are not configured.
 */
export async function createRazorpayOrderForSale(
  sale: SaleRecord,
  httpPost: RazorpayHttpPost = defaultHttpPost,
): Promise<CreateOrderResult> {
  const keyId = env('RAZORPAY_KEY_ID');
  const keySecret = env('RAZORPAY_KEY_SECRET');
  if (!keyId || !keySecret) {
    return {
      ok: false,
      error: 'PAYMENTS_NOT_CONFIGURED',
      message:
        'Razorpay API keys are not configured (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET). Payments are closed.',
    };
  }
  if (!Number.isInteger(sale.amountPaise) || sale.amountPaise <= 0 || !sale.currency || !sale.uid) {
    return {
      ok: false,
      error: 'INVALID_SALE',
      message: 'The sale record is missing a valid amount, currency or buyer uid.',
    };
  }
  let response: RazorpayHttpResponse;
  try {
    response = await httpPost(ordersApiUrl(), {
      username: keyId,
      password: keySecret,
      body: buildOrderRequestBody(sale),
    });
  } catch (err) {
    return {
      ok: false,
      error: 'PROVIDER_ERROR',
      message: `Razorpay order creation request failed: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
  const providerOrderId =
    response.json && typeof response.json.id === 'string' ? response.json.id : null;
  if (response.status < 200 || response.status >= 300 || !providerOrderId) {
    return {
      ok: false,
      error: 'PROVIDER_ERROR',
      message: `Razorpay order creation was refused (HTTP ${response.status}).`,
    };
  }
  const updated = await attachProviderOrder(sale.id, providerOrderId);
  if (!updated) {
    return {
      ok: false,
      error: 'PROVIDER_ERROR',
      message: 'The provider order was created but the sale record could not be updated.',
    };
  }
  return { ok: true, sale: updated, providerOrderId };
}

// ---------------------------------------------------------------------------
// Webhook signature verification
// ---------------------------------------------------------------------------

/**
 * Verify a Razorpay webhook signature: the hex HMAC-SHA256 of the RAW
 * request body, keyed with RAZORPAY_WEBHOOK_SECRET, compared in constant
 * time. `rawBody` MUST be the exact bytes Razorpay sent — the wiring
 * stage's route must hand over the unparsed body (a re-serialised JSON
 * object will not verify). Returns false (never throws) for a missing
 * secret, a malformed signature, or any mismatch.
 */
export function verifyWebhookSignature(
  rawBody: string | Buffer,
  signature: string | null | undefined,
): boolean {
  const secret = env('RAZORPAY_WEBHOOK_SECRET');
  if (!secret || !signature) return false;
  const body = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody, 'utf-8');
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf-8');
  const givenBuf = Buffer.from(signature.trim(), 'utf-8');
  if (expectedBuf.length !== givenBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, givenBuf);
}

/**
 * Verify a Checkout handler signature (Razorpay's documented payment
 * verification step, confirmed in the 2026-12-04 docs pass): the hex
 * HMAC-SHA256 of `order_id + "|" + payment_id`, keyed with the KEY
 * SECRET (not the webhook secret), compared in constant time against
 * the `razorpay_signature` the checkout handler received. This proves
 * the browser's success callback really came from Razorpay for OUR
 * order — it never grants anything by itself: the webhook remains the
 * only path that writes entitlements. Returns false (never throws) when
 * unconfigured or on any mismatch.
 */
export function verifyPaymentSignature(
  providerOrderId: string | null | undefined,
  providerPaymentId: string | null | undefined,
  signature: string | null | undefined,
): boolean {
  const keySecret = env('RAZORPAY_KEY_SECRET');
  if (!keySecret || !providerOrderId || !providerPaymentId || !signature) return false;
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${providerOrderId}|${providerPaymentId}`, 'utf-8')
    .digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf-8');
  const givenBuf = Buffer.from(signature.trim(), 'utf-8');
  if (expectedBuf.length !== givenBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, givenBuf);
}

// ---------------------------------------------------------------------------
// Webhook event handling — the state machine
// ---------------------------------------------------------------------------

/** The subset of the Razorpay webhook payload this handler reads. The
 *  payload is provider data: every field is treated as untrusted and
 *  read defensively. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type WebhookPayload = any;

export type WebhookAction =
  | 'granted' // payment confirmed → sale paid + entitlement granted
  | 'refunded-revoked' // refund confirmed → sale refunded + entitlement revoked
  | 'sale-failed' // payment failed → sale marked failed (no grant)
  | 'duplicate' // this event id was already handled — harmless no-op
  | 'already-refunded' // refund for a sale already refunded — no-op
  | 'ignored-unknown-event' // an event type we do not act on — acknowledged
  | 'ignored-unknown-order' // no sale of ours matches the order — acknowledged
  | 'ignored-sale-not-paid' // refund for a sale that was never paid — acknowledged
  | 'refused-uid-mismatch' // payload uid ≠ sale uid — NO grant, flagged
  | 'refused-amount-mismatch'; // paid amount/currency ≠ sale — NO grant, flagged

export type WebhookHandleResult =
  | { ok: true; action: WebhookAction; eventId: string; eventType: string; saleId?: string }
  | {
      ok: false;
      error: 'PAYMENTS_NOT_CONFIGURED' | 'INVALID_SIGNATURE' | 'INVALID_PAYLOAD';
      message: string;
    };

export interface HandleWebhookParams {
  /** The exact raw request body bytes (signature is computed over these). */
  rawBody: string | Buffer;
  /** The `X-Razorpay-Signature` header value. */
  signature: string | null | undefined;
  /**
   * The provider's per-delivery event id (Razorpay sends one with each
   * webhook — the wiring stage passes the header value). When absent, a
   * deterministic id is derived from the body hash: an exact duplicate
   * delivery still dedupes, and distinct events have distinct bodies.
   */
  eventId?: string | null;
}

function deriveEventId(rawBody: string | Buffer): string {
  const body = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody, 'utf-8');
  return `sha256:${crypto.createHash('sha256').update(body).digest('hex')}`;
}

/**
 * Handle one verified Razorpay webhook delivery. Pure-ish: all effects go
 * through the sales store and the T1 entitlement seam. The webhook — not
 * the browser's redirect — is the source of truth for access (plan
 * §4.3.3): a buyer who closes the tab after paying still gets the course.
 *
 * Order of operations is deliberate: verify → dedupe → act → record.
 * An event is recorded as processed only after its handling completes
 * (including the acknowledged-and-ignored outcomes), so a crash mid-
 * handling leaves the delivery eligible for a provider retry, while a
 * completed handling makes any duplicate delivery a no-op.
 */
export async function handleRazorpayWebhook(
  params: HandleWebhookParams,
): Promise<WebhookHandleResult> {
  if (!env('RAZORPAY_WEBHOOK_SECRET')) {
    return {
      ok: false,
      error: 'PAYMENTS_NOT_CONFIGURED',
      message:
        'Razorpay webhook secret is not configured (RAZORPAY_WEBHOOK_SECRET). Webhooks are refused.',
    };
  }
  if (!verifyWebhookSignature(params.rawBody, params.signature)) {
    return { ok: false, error: 'INVALID_SIGNATURE', message: 'Webhook signature verification failed.' };
  }
  let payload: WebhookPayload;
  try {
    const text = Buffer.isBuffer(params.rawBody)
      ? params.rawBody.toString('utf-8')
      : params.rawBody;
    payload = JSON.parse(text);
  } catch {
    return { ok: false, error: 'INVALID_PAYLOAD', message: 'Webhook body is not valid JSON.' };
  }
  const eventType = typeof payload?.event === 'string' ? payload.event : '';
  if (!eventType) {
    return { ok: false, error: 'INVALID_PAYLOAD', message: 'Webhook payload carries no event type.' };
  }
  const eventId = params.eventId?.trim() || deriveEventId(params.rawBody);

  if (await hasProcessedEvent(eventId)) {
    return { ok: true, action: 'duplicate', eventId, eventType };
  }

  let action: WebhookAction;
  let saleId: string | undefined;
  switch (eventType) {
    case 'payment.captured':
    case 'order.paid': {
      const r = await processPaidEvent(payload);
      action = r.action;
      saleId = r.saleId;
      break;
    }
    case 'payment.failed': {
      const r = await processFailedEvent(payload);
      action = r.action;
      saleId = r.saleId;
      break;
    }
    case 'refund.processed': {
      const r = await processRefundEvent(payload);
      action = r.action;
      saleId = r.saleId;
      break;
    }
    default:
      action = 'ignored-unknown-event';
  }

  await recordProcessedEvent(eventId, eventType);
  return { ok: true, action, eventId, eventType, ...(saleId ? { saleId } : {}) };
}

// --- event processors -------------------------------------------------------

function paymentEntity(payload: WebhookPayload) {
  return payload?.payload?.payment?.entity ?? null;
}

function orderEntity(payload: WebhookPayload) {
  return payload?.payload?.order?.entity ?? null;
}

function refundEntity(payload: WebhookPayload) {
  return payload?.payload?.refund?.entity ?? null;
}

async function processPaidEvent(
  payload: WebhookPayload,
): Promise<{ action: WebhookAction; saleId?: string }> {
  const payment = paymentEntity(payload);
  const order = orderEntity(payload);
  const providerOrderId: string | null = payment?.order_id ?? order?.id ?? null;
  const providerPaymentId: string | null = payment?.id ?? null;
  if (!providerOrderId) return { action: 'ignored-unknown-order' };

  const sale = await getSaleByOrderId(providerOrderId);
  if (!sale) return { action: 'ignored-unknown-order' };

  // Identity cross-check: if the payload carries the uid it was created
  // with (order notes / payment notes), it must be the sale's buyer.
  // (Docs pass nuance: an empty `notes` can arrive as [] rather than {}
  // — only a plain object can carry a uid; anything else reads as null.)
  const notesUidOf = (entity: WebhookPayload): string | null => {
    const notes = entity?.notes;
    if (!notes || typeof notes !== 'object' || Array.isArray(notes)) return null;
    return typeof notes.uid === 'string' ? notes.uid : null;
  };
  const notesUid: string | null = notesUidOf(order) ?? notesUidOf(payment);
  if (notesUid && notesUid !== sale.uid) {
    return { action: 'refused-uid-mismatch', saleId: sale.id };
  }

  // Amount/currency cross-check: never grant for a payment that does not
  // match the sale's price exactly.
  const paidAmount: unknown = order?.amount_paid ?? payment?.amount ?? order?.amount;
  if (typeof paidAmount === 'number' && paidAmount !== sale.amountPaise) {
    return { action: 'refused-amount-mismatch', saleId: sale.id };
  }
  const paidCurrency: unknown = payment?.currency ?? order?.currency;
  if (typeof paidCurrency === 'string' && paidCurrency !== sale.currency) {
    return { action: 'refused-amount-mismatch', saleId: sale.id };
  }

  await markPaid({ providerOrderId, providerPaymentId });
  // THE GRANT — through the T1 seam, the only writer of entitlements,
  // and only ever to the sale's uid (the signed-in buyer).
  await grantEntitlement({
    uid: sale.uid,
    productId: sale.productId,
    provider: 'razorpay',
    providerPaymentId,
  });
  return { action: 'granted', saleId: sale.id };
}

async function processFailedEvent(
  payload: WebhookPayload,
): Promise<{ action: WebhookAction; saleId?: string }> {
  const payment = paymentEntity(payload);
  const order = orderEntity(payload);
  const providerOrderId: string | null = payment?.order_id ?? order?.id ?? null;
  if (!providerOrderId) return { action: 'ignored-unknown-order' };
  const sale = await markFailed({ providerOrderId });
  if (!sale) return { action: 'ignored-unknown-order' };
  return { action: 'sale-failed', saleId: sale.id };
}

async function processRefundEvent(
  payload: WebhookPayload,
): Promise<{ action: WebhookAction; saleId?: string }> {
  const refund = refundEntity(payload);
  const payment = paymentEntity(payload);
  const providerPaymentId: string | null = refund?.payment_id ?? payment?.id ?? null;
  const providerOrderId: string | null = payment?.order_id ?? null;
  const providerRefundId: string | null = refund?.id ?? null;

  let sale: SaleRecord | null = null;
  if (providerPaymentId) sale = await getSaleByPaymentId(providerPaymentId);
  if (!sale && providerOrderId) sale = await getSaleByOrderId(providerOrderId);
  if (!sale) return { action: 'ignored-unknown-order' };
  if (sale.status === 'refunded') return { action: 'already-refunded', saleId: sale.id };
  if (sale.status !== 'paid') return { action: 'ignored-sale-not-paid', saleId: sale.id };

  await markRefunded({ providerOrderId, providerPaymentId, providerRefundId });
  // The refund reverses the purchase → the entitlement ends with it
  // (T4 refund policy, Text 1: "your access to the paid course ends").
  await revokeEntitlement({ uid: sale.uid, productId: sale.productId });
  return { action: 'refunded-revoked', saleId: sale.id };
}
