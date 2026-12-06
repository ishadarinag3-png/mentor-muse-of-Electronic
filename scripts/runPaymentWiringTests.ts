// scripts/runPaymentWiringTests.ts
//
// Paid Course Phase T2 (wiring stage, 2026-12-04) — HTTP-level proof
// suite for the payment wiring: the checkout route, the checkout-verify
// route, the payments-status route and the Razorpay webhook route in
// src/lib/paid/paidRoutes.ts, exercised against the REAL server (booted
// as a subprocess, the runPaidEntitlementsTests pattern) with the
// Razorpay Orders API replaced by a local stub (no real network: the
// server's order creation is pointed at the stub through the guarded
// EEM_RAZORPAY_ORDERS_URL test seam, which cannot activate when
// NODE_ENV=production).
//
//   Part A — in-process units: the checkout payment-signature verifier
//            (Razorpay's documented order_id + "|" + payment_id HMAC),
//            the orders-URL test-seam guard (production always gets the
//            real URL), the public-key-id discipline, and the webhook
//            handler's tolerance of the docs-pass nuance that an empty
//            `notes` can arrive as [] instead of {}.
//   Part B — full HTTP flow against JSON stores + the stub provider:
//            status → checkout (stub asserts Basic auth + amount 29900
//            + currency INR + receipt = sale id + buyer uid in notes)
//            → signed payment.captured webhook grants the buyer and
//            ONLY the buyer → the SAME delivery again is a duplicate
//            no-op (still exactly one grant) → checkout-verify accepts
//            the genuine handler signature and refuses a tampered one →
//            a second checkout while entitled is refused → a failed
//            payment grants nothing → refund.processed revokes.
//            Tampered webhook signatures answer 400 with zero state
//            change; unknown events are acknowledged and ignored.
//   Part C — unconfigured server (no RAZORPAY_* env): the status route
//            reports configured:false with a null key id, checkout
//            answers 503 PAYMENTS_NOT_CONFIGURED, the webhook answers
//            503, and NO sale state is written — the honest
//            enrolment-closed behaviour the live site has today.
//   Part D — the same grant flow against a throwaway Postgres (the
//            production store pattern), self-provisioned from local PG
//            binaries like runSmallerItemsTests; self-skips LOUDLY when
//            no Postgres binaries exist.
//
// Fixture credentials are test values only — never real keys. Real
// test-mode end-to-end verification (Knight's rzp_test_ keys in Render)
// remains the go-live gate and is NOT replaced by this suite.

import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, ChildProcess, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const projectRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

process.env.EEM_UNIT_TEST = '1';

const KEY_ID = 'rzp_test_wiring_fixture';
const KEY_SECRET = ['wiring', 'fixture', 'key', 'secret'].join('-');
const WEBHOOK_SECRET = ['wiring', 'fixture', 'webhook', 'secret'].join('-');
const PRODUCT_ID = 'arduino-circuit-projects';

let passCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function assert(cond: unknown, label: string) {
  if (!cond) throw new Error(`ASSERT FAILED: ${label}`);
  pass(label);
}

function signWebhook(body: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(body, 'utf-8').digest('hex');
}
function signPayment(orderId: string, paymentId: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`, 'utf-8').digest('hex');
}

// ---------------------------------------------------------------------------
// Part A — in-process units
// ---------------------------------------------------------------------------

async function partA(tmpDir: string) {
  console.log('\n--- Part A: in-process units (signature verifier, URL seam, config) ---');
  delete process.env.SQL_HOST;
  process.env.ENTITLEMENTS_STORE_PATH = path.join(tmpDir, 'entitlements-a.json');
  process.env.SALES_STORE_PATH = path.join(tmpDir, 'sales-a.json');
  process.env.RAZORPAY_KEY_ID = KEY_ID;
  process.env.RAZORPAY_KEY_SECRET = KEY_SECRET;
  process.env.RAZORPAY_WEBHOOK_SECRET = WEBHOOK_SECRET;

  const rzp = await import('../src/lib/paid/razorpay.ts');
  const sales = await import('../src/lib/paid/sales.ts');
  const ent = await import('../src/lib/paid/entitlements.ts');

  // A1–A4: the checkout payment-signature verifier.
  const good = signPayment('order_A', 'pay_A', KEY_SECRET);
  assert(rzp.verifyPaymentSignature('order_A', 'pay_A', good) === true, 'A1: genuine payment signature verifies');
  assert(rzp.verifyPaymentSignature('order_A', 'pay_A', signPayment('order_A', 'pay_B', KEY_SECRET)) === false, 'A2: signature for a different payment is refused');
  assert(rzp.verifyPaymentSignature('order_A', 'pay_A', signPayment('order_A', 'pay_A', 'wrong-secret')) === false, 'A3: signature under the wrong secret is refused');
  assert(rzp.verifyPaymentSignature('order_A', 'pay_A', null) === false && rzp.verifyPaymentSignature(null, 'pay_A', good) === false, 'A4: missing pieces fail closed without throwing');

  // A5–A7: the orders-URL test seam can never activate in production.
  const savedNodeEnv = process.env.NODE_ENV;
  process.env.EEM_RAZORPAY_ORDERS_URL = 'http://127.0.0.1:9/stub-orders';
  process.env.NODE_ENV = 'production';
  assert(rzp.ordersApiUrl() === rzp.RAZORPAY_ORDERS_URL, 'A5: NODE_ENV=production → the real Razorpay URL, override ignored');
  process.env.NODE_ENV = 'development';
  assert(rzp.ordersApiUrl() === 'http://127.0.0.1:9/stub-orders', 'A6: test mode → the stub override is honoured');
  delete process.env.EEM_RAZORPAY_ORDERS_URL;
  assert(rzp.ordersApiUrl() === rzp.RAZORPAY_ORDERS_URL, 'A7: no override set → the real Razorpay URL');
  process.env.NODE_ENV = savedNodeEnv;

  // A8–A9: config status + public key discipline.
  const status = rzp.getRazorpayConfigStatus();
  assert(status.configured && status.ordersConfigured && status.webhookConfigured, 'A8: full fixture env → payments configured');
  assert(rzp.getPublicKeyId() === KEY_ID, 'A9: the publishable Key ID is exposed when configured');

  // A10: the webhook handler tolerates notes arriving as [] (docs-pass
  // nuance) and still grants the sale's buyer.
  const sale = await sales.createSale({
    uid: 'buyer-a10',
    productId: PRODUCT_ID,
    provider: 'razorpay',
    amountPaise: 29900,
    currency: 'INR',
  });
  await sales.attachProviderOrder(sale.id, 'order_A10');
  const body = JSON.stringify({
    entity: 'event',
    event: 'payment.captured',
    contains: ['payment'],
    payload: {
      payment: {
        entity: {
          id: 'pay_A10',
          order_id: 'order_A10',
          amount: 29900,
          currency: 'INR',
          status: 'captured',
          notes: [],
        },
      },
    },
    created_at: 1760000000,
  });
  const handled = await rzp.handleRazorpayWebhook({
    rawBody: body,
    signature: signWebhook(body, WEBHOOK_SECRET),
    eventId: 'evt_A10',
  });
  assert(handled.ok && handled.action === 'granted', 'A10: payment.captured with notes: [] still grants (no crash, no false uid refusal)');
  assert(await ent.hasActiveEntitlement('buyer-a10', PRODUCT_ID), 'A10b: the buyer holds the entitlement after the []-notes webhook');
}

// ---------------------------------------------------------------------------
// Shared server-boot + stub-provider helpers (Parts B, C, D)
// ---------------------------------------------------------------------------

interface StubProvider {
  port: number;
  requests: Array<{ auth: string | null; body: any }>;
  close: () => Promise<void>;
}

async function startStubProvider(): Promise<StubProvider> {
  const requests: StubProvider['requests'] = [];
  let counter = 0;
  const server = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (d) => (raw += d));
    req.on('end', () => {
      let body: any = null;
      try {
        body = JSON.parse(raw);
      } catch { /* keep null */ }
      requests.push({ auth: req.headers.authorization ?? null, body });
      counter += 1;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          id: `order_stub_${counter}`,
          entity: 'order',
          amount: body?.amount ?? 0,
          currency: body?.currency ?? 'INR',
          receipt: body?.receipt ?? null,
          status: 'created',
        })
      );
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as any).port as number;
  return {
    port,
    requests,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

async function waitForServer(base: string, child: ChildProcess, timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let lastErr: unknown = null;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`server exited early with code ${child.exitCode}`);
    try {
      const res = await fetch(`${base}/api/ping`);
      if (res.ok) return;
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`server did not come up within ${timeoutMs}ms (${String(lastErr)})`);
}

interface BootOptions {
  port: number;
  env: Record<string, string>;
}

async function bootServer(opts: BootOptions): Promise<{ child: ChildProcess; log: () => string }> {
  const tsx = path.join(projectRoot, 'node_modules', '.bin', 'tsx');
  let serverLog = '';
  const child = spawn(tsx, ['server.ts'], {
    cwd: projectRoot,
    env: { ...process.env, NODE_ENV: 'development', EEM_UNIT_TEST: '1', PORT: String(opts.port), ...opts.env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout?.on('data', (d) => (serverLog += d));
  child.stderr?.on('data', (d) => (serverLog += d));
  return { child, log: () => serverLog };
}

async function stopServer(child: ChildProcess): Promise<void> {
  child.kill('SIGTERM');
  await new Promise((r) => setTimeout(r, 500));
  if (child.exitCode === null) child.kill('SIGKILL');
}

const tokenHeaders = (uid: string) => ({
  Authorization: ['Bearer', 'eem-test-' + 'token:' + uid].join(' '),
  'Content-Type': 'application/json',
});

function capturedBody(orderId: string, paymentId: string, uid: string): string {
  return JSON.stringify({
    entity: 'event',
    event: 'payment.captured',
    contains: ['payment'],
    payload: {
      payment: {
        entity: {
          id: paymentId,
          order_id: orderId,
          amount: 29900,
          currency: 'INR',
          status: 'captured',
          notes: { uid, product_id: PRODUCT_ID },
        },
      },
    },
    created_at: 1760000000,
  });
}

async function postWebhook(base: string, body: string, secret: string, eventId: string): Promise<{ status: number; json: any }> {
  const res = await fetch(`${base}/api/paid/webhooks/razorpay`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-razorpay-signature': signWebhook(body, secret),
      'x-razorpay-event-id': eventId,
    },
    body,
  });
  return { status: res.status, json: await res.json().catch(() => null) };
}

// ---------------------------------------------------------------------------
// Part B — full HTTP flow, JSON stores + stub provider
// ---------------------------------------------------------------------------

const PORT_B = 3231;
const BASE_B = `http://127.0.0.1:${PORT_B}`;

async function partB(tmpDir: string) {
  console.log('\n--- Part B: HTTP flow (JSON stores, stub Razorpay Orders API) ---');
  const stub = await startStubProvider();
  const salesPath = path.join(tmpDir, 'sales-b.json');
  const { child, log } = await bootServer({
    port: PORT_B,
    env: {
      ENTITLEMENTS_STORE_PATH: path.join(tmpDir, 'entitlements-b.json'),
      SALES_STORE_PATH: salesPath,
      SQL_HOST: '',
      SQL_USER: '',
      SQL_PASSWORD: '',
      SQL_DB_NAME: '',
      RAZORPAY_KEY_ID: KEY_ID,
      RAZORPAY_KEY_SECRET: KEY_SECRET,
      RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
      EEM_RAZORPAY_ORDERS_URL: `http://127.0.0.1:${stub.port}/v1/orders`,
    },
  });
  try {
    await waitForServer(BASE_B, child, 90_000);
    pass('B0: server booted on the scratch port');

    // B1: status route reports configured + the publishable key id only.
    const statusRes = await fetch(`${BASE_B}/api/paid/payments/status`);
    const statusJson: any = await statusRes.json();
    assert(statusRes.status === 200 && statusJson.payments?.configured === true, 'B1: status reports payments configured');
    assert(statusJson.payments?.keyId === KEY_ID, 'B1b: status carries the publishable Key ID');
    assert(!JSON.stringify(statusJson).includes(KEY_SECRET) && !JSON.stringify(statusJson).includes(WEBHOOK_SECRET), 'B1c: status leaks NO secret');

    // B2: checkout requires sign-in.
    const anon = await fetch(`${BASE_B}/api/paid/checkout`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    assert(anon.status === 401, 'B2: checkout without a token → 401');

    // B3: buyer-1 checkout — the stub must see the documented request.
    const co1 = await fetch(`${BASE_B}/api/paid/checkout`, { method: 'POST', headers: tokenHeaders('buyer-1'), body: '{}' });
    const co1Json: any = await co1.json();
    assert(co1.status === 200 && co1Json.checkout?.orderId === 'order_stub_1', 'B3: checkout returns the provider order id');
    assert(co1Json.checkout?.amount === 29900 && co1Json.checkout?.currency === 'INR', 'B3b: checkout payload is ₹299 in INR (29900 paise)');
    assert(co1Json.checkout?.keyId === KEY_ID, 'B3c: checkout payload carries the publishable Key ID');
    assert(stub.requests.length === 1, 'B3d: exactly one Orders API call reached the stub');
    const stubReq = stub.requests[0];
    const expectedAuth = `Basic ${Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString('base64')}`;
    assert(stubReq.auth === expectedAuth, 'B3e: the stub saw HTTP Basic auth (Key ID : Key Secret)');
    assert(stubReq.body?.amount === 29900 && stubReq.body?.currency === 'INR', 'B3f: the order request is 29900 paise / INR');
    assert(typeof stubReq.body?.receipt === 'string' && stubReq.body.receipt.startsWith('sale_'), 'B3g: the order receipt is our sale id');
    assert(stubReq.body?.notes?.uid === 'buyer-1' && stubReq.body?.notes?.product_id === PRODUCT_ID, 'B3h: the order notes carry the buyer uid + product');
    const sale1 = JSON.parse(fs.readFileSync(salesPath, 'utf-8')).sales.find((s: any) => s.uid === 'buyer-1');
    assert(sale1 && sale1.providerOrderId === 'order_stub_1' && sale1.status === 'created' && sale1.amountPaise === 29900, 'B3i: the sale record is bound to the provider order, status created');

    // B4: the signed payment.captured webhook grants buyer-1.
    const capBody = capturedBody('order_stub_1', 'pay_stub_1', 'buyer-1');
    const wh1 = await postWebhook(BASE_B, capBody, WEBHOOK_SECRET, 'evt_wiring_1');
    assert(wh1.status === 200 && wh1.json?.action === 'granted', 'B4: signed payment.captured → 200 granted');
    const mine1 = await fetch(`${BASE_B}/api/paid/entitlements/me`, { headers: tokenHeaders('buyer-1') });
    const mine1Json: any = await mine1.json();
    assert(mine1Json.entitlements?.filter((e: any) => e.status === 'active').length === 1, 'B4b: buyer-1 holds exactly one active entitlement');
    const mineOther = await fetch(`${BASE_B}/api/paid/entitlements/me`, { headers: tokenHeaders('buyer-2') });
    const mineOtherJson: any = await mineOther.json();
    assert(!mineOtherJson.entitlements?.some((e: any) => e.status === 'active'), 'B4c: no other user was granted');

    // B5: the SAME delivery again → duplicate no-op, still one grant.
    const whDup = await postWebhook(BASE_B, capBody, WEBHOOK_SECRET, 'evt_wiring_1');
    assert(whDup.status === 200 && whDup.json?.action === 'duplicate', 'B5: duplicate delivery (same event id) is a no-op');
    const mine1b = await fetch(`${BASE_B}/api/paid/entitlements/me`, { headers: tokenHeaders('buyer-1') });
    const mine1bJson: any = await mine1b.json();
    assert(mine1bJson.entitlements?.length === 1, 'B5b: still exactly one entitlement record after the duplicate');

    // B6: checkout-verify — genuine handler signature accepted, tampered refused.
    const verifyOk = await fetch(`${BASE_B}/api/paid/checkout/verify`, {
      method: 'POST',
      headers: tokenHeaders('buyer-1'),
      body: JSON.stringify({ orderId: 'order_stub_1', paymentId: 'pay_stub_1', signature: signPayment('order_stub_1', 'pay_stub_1', KEY_SECRET) }),
    });
    const verifyOkJson: any = await verifyOk.json();
    assert(verifyOk.status === 200 && verifyOkJson.verified === true && verifyOkJson.saleStatus === 'paid' && verifyOkJson.entitled === true, 'B6: genuine handler signature verifies; sale paid; buyer entitled');
    const verifyBad = await fetch(`${BASE_B}/api/paid/checkout/verify`, {
      method: 'POST',
      headers: tokenHeaders('buyer-1'),
      body: JSON.stringify({ orderId: 'order_stub_1', paymentId: 'pay_stub_1', signature: signPayment('order_stub_1', 'pay_stub_1', 'wrong-secret') }),
    });
    assert(verifyBad.status === 400, 'B6b: tampered handler signature → 400');

    // B7: an entitled buyer cannot buy twice.
    const coAgain = await fetch(`${BASE_B}/api/paid/checkout`, { method: 'POST', headers: tokenHeaders('buyer-1'), body: '{}' });
    assert(coAgain.status === 409, 'B7: checkout while entitled → 409 ALREADY_ENTITLED');
    assert(stub.requests.length === 1, 'B7b: no second provider order was created');

    // B8: a tampered webhook signature changes NOTHING.
    const co3 = await fetch(`${BASE_B}/api/paid/checkout`, { method: 'POST', headers: tokenHeaders('buyer-3'), body: '{}' });
    const co3Json: any = await co3.json();
    const order3 = co3Json.checkout?.orderId;
    assert(co3.status === 200 && order3 === 'order_stub_2', 'B8: buyer-3 checkout created order_stub_2');
    const capBody3 = capturedBody(order3, 'pay_stub_3', 'buyer-3');
    const whBad = await postWebhook(BASE_B, capBody3, 'wrong-webhook-secret', 'evt_wiring_bad');
    assert(whBad.status === 400 && whBad.json?.error === 'INVALID_SIGNATURE', 'B8b: tampered webhook signature → 400 INVALID_SIGNATURE');
    const mine3 = await fetch(`${BASE_B}/api/paid/entitlements/me`, { headers: tokenHeaders('buyer-3') });
    const mine3Json: any = await mine3.json();
    assert(!mine3Json.entitlements?.some((e: any) => e.status === 'active'), 'B8c: the tampered webhook granted nothing');

    // B9: payment.failed marks the sale failed and grants nothing.
    const failBody = JSON.stringify({
      entity: 'event',
      event: 'payment.failed',
      contains: ['payment'],
      payload: {
        payment: {
          entity: { id: 'pay_stub_3', order_id: order3, amount: 29900, currency: 'INR', status: 'failed', notes: { uid: 'buyer-3', product_id: PRODUCT_ID } },
        },
      },
      created_at: 1760000000,
    });
    const whFail = await postWebhook(BASE_B, failBody, WEBHOOK_SECRET, 'evt_wiring_2');
    assert(whFail.status === 200 && whFail.json?.action === 'sale-failed', 'B9: signed payment.failed → sale marked failed');
    const sale3 = JSON.parse(fs.readFileSync(salesPath, 'utf-8')).sales.find((s: any) => s.uid === 'buyer-3');
    assert(sale3?.status === 'failed', 'B9b: the sale record shows failed');
    const mine3b = await fetch(`${BASE_B}/api/paid/entitlements/me`, { headers: tokenHeaders('buyer-3') });
    const mine3bJson: any = await mine3b.json();
    assert(!mine3bJson.entitlements?.some((e: any) => e.status === 'active'), 'B9c: the failed payment granted nothing');

    // B10: an unknown event is acknowledged and ignored.
    const unknownBody = JSON.stringify({ entity: 'event', event: 'payment.authorized', contains: ['payment'], payload: { payment: { entity: { id: 'pay_x', order_id: order3, amount: 29900, currency: 'INR' } } }, created_at: 1760000000 });
    const whUnknown = await postWebhook(BASE_B, unknownBody, WEBHOOK_SECRET, 'evt_wiring_3');
    assert(whUnknown.status === 200 && whUnknown.json?.action === 'ignored-unknown-event', 'B10: unknown event → 200 acknowledged-and-ignored');

    // B11: refund.processed revokes buyer-1.
    const refundBody = JSON.stringify({
      entity: 'event',
      event: 'refund.processed',
      contains: ['refund', 'payment'],
      payload: {
        refund: { entity: { id: 'rfnd_stub_1', payment_id: 'pay_stub_1', amount: 29900, currency: 'INR', status: 'processed' } },
        payment: { entity: { id: 'pay_stub_1', order_id: 'order_stub_1', amount: 29900, currency: 'INR' } },
      },
      created_at: 1760000000,
    });
    const whRefund = await postWebhook(BASE_B, refundBody, WEBHOOK_SECRET, 'evt_wiring_4');
    assert(whRefund.status === 200 && whRefund.json?.action === 'refunded-revoked', 'B11: signed refund.processed → refunded + revoked');
    const mine1c = await fetch(`${BASE_B}/api/paid/entitlements/me`, { headers: tokenHeaders('buyer-1') });
    const mine1cJson: any = await mine1c.json();
    assert(!mine1cJson.entitlements?.some((e: any) => e.status === 'active') && mine1cJson.entitlements?.some((e: any) => e.status === 'revoked'), 'B11b: buyer-1 entitlement is revoked after the refund');
    const sale1b = JSON.parse(fs.readFileSync(salesPath, 'utf-8')).sales.find((s: any) => s.uid === 'buyer-1');
    assert(sale1b?.status === 'refunded' && sale1b?.providerRefundId === 'rfnd_stub_1', 'B11c: the sale record shows refunded with the refund id');
  } catch (err) {
    console.error('\n--- server log tail ---\n' + log().slice(-3000));
    throw err;
  } finally {
    await stopServer(child);
    await stub.close();
  }
}

// ---------------------------------------------------------------------------
// Part C — unconfigured server: honest refusals, no state written
// ---------------------------------------------------------------------------

const PORT_C = 3232;
const BASE_C = `http://127.0.0.1:${PORT_C}`;

async function partC(tmpDir: string) {
  console.log('\n--- Part C: unconfigured server (no RAZORPAY_* env) ---');
  const salesPath = path.join(tmpDir, 'sales-c.json');
  const { child, log } = await bootServer({
    port: PORT_C,
    env: {
      ENTITLEMENTS_STORE_PATH: path.join(tmpDir, 'entitlements-c.json'),
      SALES_STORE_PATH: salesPath,
      SQL_HOST: '',
      SQL_USER: '',
      SQL_PASSWORD: '',
      SQL_DB_NAME: '',
      RAZORPAY_KEY_ID: '',
      RAZORPAY_KEY_SECRET: '',
      RAZORPAY_WEBHOOK_SECRET: '',
      EEM_RAZORPAY_ORDERS_URL: '',
    },
  });
  try {
    await waitForServer(BASE_C, child, 90_000);
    pass('C0: unconfigured server booted');

    const statusRes = await fetch(`${BASE_C}/api/paid/payments/status`);
    const statusJson: any = await statusRes.json();
    assert(statusJson.payments?.configured === false && statusJson.payments?.keyId === null, 'C1: status reports configured:false, keyId null');

    const co = await fetch(`${BASE_C}/api/paid/checkout`, { method: 'POST', headers: tokenHeaders('buyer-c'), body: '{}' });
    const coJson: any = await co.json();
    assert(co.status === 503 && coJson.error === 'PAYMENTS_NOT_CONFIGURED', 'C2: checkout → 503 PAYMENTS_NOT_CONFIGURED (honest refusal)');

    const wh = await fetch(`${BASE_C}/api/paid/webhooks/razorpay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': 'deadbeef' },
      body: capturedBody('order_none', 'pay_none', 'buyer-c'),
    });
    const whJson: any = await wh.json();
    assert(wh.status === 503 && whJson.error === 'PAYMENTS_NOT_CONFIGURED', 'C3: webhook → 503 PAYMENTS_NOT_CONFIGURED while no secret is set');

    assert(!fs.existsSync(salesPath), 'C4: no sale state was written by the refused calls');
  } catch (err) {
    console.error('\n--- server log tail ---\n' + log().slice(-3000));
    throw err;
  } finally {
    await stopServer(child);
  }
}

// ---------------------------------------------------------------------------
// Part D — Postgres backend (throwaway cluster, self-skips without binaries)
// ---------------------------------------------------------------------------

function findPgBin(): string | null {
  if (process.env.PAYMENT_WIRING_PG_BIN) return process.env.PAYMENT_WIRING_PG_BIN;
  try {
    for (const d of fs.readdirSync('/usr/lib/postgresql')) {
      const p = `/usr/lib/postgresql/${d}/bin`;
      if (fs.existsSync(path.join(p, 'initdb'))) return p;
    }
  } catch { /* not present */ }
  try {
    const w = execFileSync('which', ['initdb'], { encoding: 'utf-8' }).trim();
    if (w) return path.dirname(w);
  } catch { /* not on PATH */ }
  return null;
}

const PG_PORT = 54415;
const PORT_D = 3233;
const BASE_D = `http://127.0.0.1:${PORT_D}`;

async function partD() {
  const pgBin = findPgBin();
  if (!pgBin) {
    console.log('\nSKIPPED — Part D (Postgres flow): no Postgres binaries found (set PAYMENT_WIRING_PG_BIN or install postgresql); the PG-backed grant flow is NOT covered by this run.');
    return;
  }
  console.log('\n--- Part D: HTTP flow against a throwaway Postgres ---');
  const isRoot = typeof process.getuid === 'function' && process.getuid() === 0;
  let postgresUserExists = false;
  if (isRoot) {
    try {
      execFileSync('id', ['postgres'], { stdio: 'pipe' });
      postgresUserExists = true;
    } catch { /* no postgres user */ }
  }
  const runAsPg = (cmd: string): string => {
    if (isRoot && postgresUserExists) {
      return execFileSync('su', ['postgres', '-c', cmd], { encoding: 'utf-8' });
    }
    return execFileSync('bash', ['-c', cmd], { encoding: 'utf-8' });
  };

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eem-paywire-pg-'));
  const dataDir = path.join(dir, 'data');
  fs.mkdirSync(dataDir);
  if (isRoot && postgresUserExists) execFileSync('chown', ['-R', 'postgres:postgres', dir]);
  let pgStarted = false;
  const stub = await startStubProvider();
  let child: ChildProcess | null = null;
  let log: () => string = () => '';
  try {
    runAsPg(`${pgBin}/initdb -D ${dataDir} -U postgres --auth=trust`);
    runAsPg(`${pgBin}/pg_ctl -D ${dataDir} -o "-p ${PG_PORT} -k ${dir}" -l ${dir}/pg.log start`);
    pgStarted = true;
    pass('D0: throwaway Postgres cluster initialised + started');

    const booted = await bootServer({
      port: PORT_D,
      env: {
        SQL_HOST: '127.0.0.1',
        SQL_USER: 'postgres',
        SQL_PASSWORD: '',
        SQL_DB_NAME: 'postgres',
        PGPORT: String(PG_PORT),
        RAZORPAY_KEY_ID: KEY_ID,
        RAZORPAY_KEY_SECRET: KEY_SECRET,
        RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
        EEM_RAZORPAY_ORDERS_URL: `http://127.0.0.1:${stub.port}/v1/orders`,
      },
    });
    child = booted.child;
    log = booted.log;
    await waitForServer(BASE_D, child, 90_000);
    pass('D0b: server booted against Postgres');

    const co = await fetch(`${BASE_D}/api/paid/checkout`, { method: 'POST', headers: tokenHeaders('buyer-pg'), body: '{}' });
    const coJson: any = await co.json();
    assert(co.status === 200 && coJson.checkout?.orderId === 'order_stub_1', 'D1: PG-backed checkout created the order');

    const wh = await postWebhook(BASE_D, capturedBody('order_stub_1', 'pay_pg_1', 'buyer-pg'), WEBHOOK_SECRET, 'evt_pg_1');
    assert(wh.status === 200 && wh.json?.action === 'granted', 'D2: PG-backed webhook granted the buyer');

    const mine = await fetch(`${BASE_D}/api/paid/entitlements/me`, { headers: tokenHeaders('buyer-pg') });
    const mineJson: any = await mine.json();
    assert(mineJson.entitlements?.some((e: any) => e.status === 'active'), 'D3: the PG entitlement reads back active');

    const statusOut = runAsPg(
      `${pgBin}/psql -p ${PG_PORT} -h ${dir} -U postgres -d postgres -tAc "SELECT status || ':' || amount_paise FROM paid_sales WHERE uid='buyer-pg'"`
    ).trim();
    assert(statusOut === 'paid:29900', `D4: the paid_sales row in Postgres is paid:29900 (got "${statusOut}")`);
  } catch (err) {
    console.error('\n--- server log tail ---\n' + log().slice(-3000));
    throw err;
  } finally {
    if (child) await stopServer(child);
    await stub.close();
    if (pgStarted) {
      try {
        runAsPg(`${pgBin}/pg_ctl -D ${dataDir} stop -m fast`);
      } catch { /* already stopped */ }
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------

async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eem-payment-wiring-'));
  try {
    await partA(tmpDir);
    await partB(tmpDir);
    await partC(tmpDir);
    await partD();
    console.log(`\n✅ Payment wiring suite: ${passCount} assertions passed`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('\n❌ Payment wiring suite FAILED:', err);
  process.exit(1);
});
