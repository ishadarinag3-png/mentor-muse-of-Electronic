// scripts/runPaymentsCoreTests.ts
//
// Paid Course Phase T2 (Stage 1) — payments CORE proof suite.
// Built standalone (the core stage did not edit the shared runner);
// the T2 wiring stage (2026-12-04) registered it in runAllTests.mjs as
// suite 21. It still runs directly —
//     npx tsx scripts/runPaymentsCoreTests.ts
//
// What it proves, in-process against throwaway JSON stores (no server
// boot: the payments modules are imported by no route yet; NO network —
// the one HTTPS call sits behind an injected fake):
//   Part A — the sale store: create → attach order → markPaid
//            (idempotent) → markRefunded; the processed-event
//            idempotency set; lookup by order id and by payment id.
//   Part B — webhook signature verification (Razorpay's documented
//            scheme: HMAC-SHA256 hex of the raw body, webhook secret):
//            a correctly signed body passes; a tampered body, a wrong
//            secret, a malformed signature and a missing secret all fail
//            closed without throwing.
//   Part C — order creation: the request builder (amount in paise —
//            ₹299 = 29900 — currency, receipt = sale id, buyer uid in
//            notes) and creation through the injected HTTP seam (URL,
//            Basic-auth credentials from env, provider order id bound
//            back onto the sale); provider refusal and unconfigured env
//            both fail closed with NO network call in the latter case.
//   Part D — the webhook state machine, with fixture payloads signed at
//            test time: payment.captured grants the entitlement to the
//            buyer and ONLY the buyer; a duplicate delivery is a
//            harmless no-op (still exactly one grant); order.paid also
//            grants; refund.processed refunds the sale and revokes the
//            entitlement; unknown events are acknowledged-and-ignored;
//            a bad signature is refused and NOT recorded (a corrected
//            redelivery still processes); a payload whose uid or amount
//            disagrees with the sale grants nothing; an unconfigured
//            webhook secret refuses the handler outright.
//
// The Postgres backends are not exercised (no database exists in this
// environment — the same honest limit as T1/T3); the JSON backends are
// the ones proven here.

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.EEM_UNIT_TEST = '1';
delete process.env.SQL_HOST; // deterministic: JSON backends for this suite

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eem-payments-core-'));
process.env.ENTITLEMENTS_STORE_PATH = path.join(tmpDir, 'entitlements.json');
process.env.SALES_STORE_PATH = path.join(tmpDir, 'sales.json');

// Fixture credentials — test values only, never real keys. The modules
// read them from the environment exactly as production will.
const KEY_ID = 'rzp_test_fixture_key_id';
const KEY_SECRET = 'fixture-key-secret';
const WEBHOOK_SECRET = 'fixture-webhook-secret';
process.env.RAZORPAY_KEY_ID = KEY_ID;
process.env.RAZORPAY_KEY_SECRET = KEY_SECRET;
process.env.RAZORPAY_WEBHOOK_SECRET = WEBHOOK_SECRET;

let passCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function assert(cond: unknown, label: string) {
  if (!cond) throw new Error(`ASSERT FAILED: ${label}`);
  pass(label);
}

function sign(body: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(body, 'utf-8').digest('hex');
}

async function main() {
  const {
    createSale,
    attachProviderOrder,
    markPaid,
    markFailed,
    markRefunded,
    getSaleById,
    getSaleByOrderId,
    getSaleByPaymentId,
    hasProcessedEvent,
    recordProcessedEvent,
    saleStoreBackend,
  } = await import('../src/lib/paid/sales.ts');
  const {
    buildOrderRequestBody,
    createRazorpayOrderForSale,
    verifyWebhookSignature,
    handleRazorpayWebhook,
    getRazorpayConfigStatus,
    RAZORPAY_ORDERS_URL,
  } = await import('../src/lib/paid/razorpay.ts');
  const { hasActiveEntitlement, listEntitlements } = await import(
    '../src/lib/paid/entitlements.ts'
  );
  const { PAID_PRODUCTS } = await import('../src/lib/paid/paidLessons.ts');
  const PRODUCT_ID = PAID_PRODUCTS.find((p) => !p.isFixture)!.id;
  const PRICE_PAISE = 29900; // ₹299 — plan §3, Knight's price

  // ------------------------------------------------------------- Part A
  console.log('\n— Part A: sale store —');
  assert(saleStoreBackend() === 'json-file', 'A1: sale store backend is the JSON fallback (SQL_HOST unset)');

  const saleA = await createSale({
    uid: 'buyer-a',
    email: 'a@example.test',
    productId: PRODUCT_ID,
    provider: 'razorpay',
    amountPaise: PRICE_PAISE,
    currency: 'INR',
  });
  assert(
    saleA.status === 'created' && saleA.id.startsWith('sale_') && saleA.amountPaise === PRICE_PAISE && saleA.currency === 'INR',
    'A2: createSale records a created sale (₹299 = 29900 paise, INR)',
  );
  const attached = await attachProviderOrder(saleA.id, 'order_A1');
  assert(attached?.providerOrderId === 'order_A1', 'A3: provider order id binds to the sale');
  assert((await getSaleByOrderId('order_A1'))?.id === saleA.id, 'A4: sale is findable by provider order id');

  const paidA = await markPaid({ providerOrderId: 'order_A1', providerPaymentId: 'pay_A1' });
  assert(paidA?.status === 'paid' && !!paidA.paidAt && paidA.providerPaymentId === 'pay_A1', 'A5: markPaid sets status/paidAt/payment id');
  const paidA2 = await markPaid({ providerOrderId: 'order_A1', providerPaymentId: 'pay_A1' });
  assert(paidA2?.paidAt === paidA?.paidAt, 'A6: markPaid is idempotent (paidAt preserved)');
  assert((await getSaleByPaymentId('pay_A1'))?.id === saleA.id, 'A7: sale is findable by provider payment id');

  const saleB = await createSale({ uid: 'buyer-b', productId: PRODUCT_ID, provider: 'razorpay', amountPaise: PRICE_PAISE, currency: 'INR' });
  await attachProviderOrder(saleB.id, 'order_B1');
  const failedB = await markFailed({ providerOrderId: 'order_B1' });
  assert(failedB?.status === 'failed', 'A8: markFailed marks a created sale failed');
  const failedAfterPaid = await markFailed({ providerOrderId: 'order_A1' });
  assert(failedAfterPaid?.status === 'paid', 'A9: markFailed never overrides a paid sale');

  const refundedA = await markRefunded({ providerOrderId: 'order_A1', providerRefundId: 'rfnd_A1' });
  assert(refundedA?.status === 'refunded' && !!refundedA.refundedAt && refundedA.providerRefundId === 'rfnd_A1', 'A10: markRefunded sets status/refundedAt/refund id');
  const refundedA2 = await markRefunded({ providerPaymentId: 'pay_A1' });
  assert(refundedA2?.refundedAt === refundedA?.refundedAt, 'A11: markRefunded is idempotent and findable by payment id');

  assert(!(await hasProcessedEvent('evt_none')), 'A12: unknown event id is not processed');
  await recordProcessedEvent('evt_none', 'payment.captured');
  assert(await hasProcessedEvent('evt_none'), 'A13: recorded event id reads back as processed');
  await recordProcessedEvent('evt_none', 'payment.captured');
  assert(await hasProcessedEvent('evt_none'), 'A14: recording the same event twice is harmless');

  // ------------------------------------------------------------- Part B
  console.log('\n— Part B: webhook signature verification —');
  const bodyB = JSON.stringify({ event: 'payment.captured', marker: 'B' });
  const goodSig = sign(bodyB, WEBHOOK_SECRET);
  assert(verifyWebhookSignature(bodyB, goodSig), 'B1: a correctly signed body verifies');
  assert(verifyWebhookSignature(Buffer.from(bodyB, 'utf-8'), goodSig), 'B2: a Buffer body verifies identically');
  assert(!verifyWebhookSignature(`${bodyB} `, goodSig), 'B3: a tampered body fails verification');
  assert(!verifyWebhookSignature(bodyB, sign(bodyB, 'some-other-secret')), 'B4: a signature from the wrong secret fails');
  assert(!verifyWebhookSignature(bodyB, 'deadbeef'), 'B5: a malformed signature fails without throwing');
  assert(!verifyWebhookSignature(bodyB, null), 'B6: a missing signature fails');
  delete process.env.RAZORPAY_WEBHOOK_SECRET;
  assert(!verifyWebhookSignature(bodyB, goodSig), 'B7: with no webhook secret configured, verification fails closed');
  process.env.RAZORPAY_WEBHOOK_SECRET = WEBHOOK_SECRET;

  // ------------------------------------------------------------- Part C
  console.log('\n— Part C: order creation —');
  assert(
    getRazorpayConfigStatus().configured === true,
    'C1: config status reports configured when all env keys are present',
  );
  const saleC = await createSale({
    uid: 'buyer-c',
    email: 'c@example.test',
    productId: PRODUCT_ID,
    provider: 'razorpay',
    amountPaise: PRICE_PAISE,
    currency: 'INR',
  });
  const built = buildOrderRequestBody(saleC);
  assert(
    built.amount === 29900 && built.currency === 'INR' && built.receipt === saleC.id,
    'C2: request body carries amount in paise (29900), INR, receipt = sale id',
  );
  assert(
    built.notes.uid === 'buyer-c' && built.notes.product_id === PRODUCT_ID && built.notes.sale_id === saleC.id && built.notes.email === 'c@example.test',
    'C3: request notes bind the order to the buyer uid, product and sale',
  );

  let seenUrl = '';
  let seenUser = '';
  let seenPass = '';
  let seenBody: unknown = null;
  const okHttp = async (url: string, init: { username: string; password: string; body: unknown }) => {
    seenUrl = url;
    seenUser = init.username;
    seenPass = init.password;
    seenBody = init.body;
    return { status: 200, json: { id: 'order_C1', status: 'created' } };
  };
  const created = await createRazorpayOrderForSale(saleC, okHttp);
  assert(created.ok && created.providerOrderId === 'order_C1', 'C4: order creation succeeds through the injected HTTP seam');
  assert(
    seenUrl === RAZORPAY_ORDERS_URL && seenUser === KEY_ID && seenPass === KEY_SECRET,
    'C5: the call targets the Orders API with the env credentials as Basic auth',
  );
  assert(
    (seenBody as typeof built).amount === 29900 && (seenBody as typeof built).receipt === saleC.id,
    'C6: the sent body is the built request (paise amount, sale receipt)',
  );
  assert((await getSaleById(saleC.id))?.providerOrderId === 'order_C1', 'C7: the provider order id is persisted on the sale');

  const refused = await createRazorpayOrderForSale(
    await createSale({ uid: 'buyer-c2', productId: PRODUCT_ID, provider: 'razorpay', amountPaise: PRICE_PAISE, currency: 'INR' }),
    async () => ({ status: 400, json: { error: { description: 'fixture refusal' } } }),
  );
  assert(!refused.ok && refused.error === 'PROVIDER_ERROR', 'C8: a provider refusal fails closed as PROVIDER_ERROR');

  let httpCalls = 0;
  delete process.env.RAZORPAY_KEY_SECRET;
  const unconfigured = await createRazorpayOrderForSale(saleC, async () => {
    httpCalls += 1;
    return { status: 200, json: { id: 'order_should_never_exist' } };
  });
  assert(
    !unconfigured.ok && unconfigured.error === 'PAYMENTS_NOT_CONFIGURED' && httpCalls === 0,
    'C9: unconfigured env refuses order creation and makes NO network call',
  );
  process.env.RAZORPAY_KEY_SECRET = KEY_SECRET;

  // ------------------------------------------------------------- Part D
  console.log('\n— Part D: webhook state machine —');

  async function newSaleWithOrder(uid: string, orderId: string, email?: string) {
    const sale = await createSale({
      uid,
      email: email ?? null,
      productId: PRODUCT_ID,
      provider: 'razorpay',
      amountPaise: PRICE_PAISE,
      currency: 'INR',
    });
    await attachProviderOrder(sale.id, orderId);
    return sale;
  }

  function capturedBody(orderId: string, paymentId: string, uid: string, amount = PRICE_PAISE) {
    return JSON.stringify({
      entity: 'event',
      event: 'payment.captured',
      contains: ['payment'],
      payload: {
        payment: {
          entity: { id: paymentId, order_id: orderId, amount, currency: 'INR', status: 'captured' },
        },
        order: {
          entity: { id: orderId, amount, amount_paid: amount, currency: 'INR', receipt: 'x', status: 'paid', notes: { uid } },
        },
      },
      created_at: 1763800000,
    });
  }

  // D1/D2 — captured grants the buyer only; duplicate delivery is a no-op.
  await newSaleWithOrder('buyer-d1', 'order_D1', 'd1@example.test');
  const bodyD1 = capturedBody('order_D1', 'pay_D1', 'buyer-d1');
  const r1 = await handleRazorpayWebhook({ rawBody: bodyD1, signature: sign(bodyD1, WEBHOOK_SECRET), eventId: 'evt_D1' });
  assert(r1.ok && r1.action === 'granted', 'D1: payment.captured grants (sale paid + entitlement via the T1 seam)');
  assert(await hasActiveEntitlement('buyer-d1', PRODUCT_ID), 'D2: the buyer is entitled after capture');
  assert(!(await hasActiveEntitlement('buyer-someone-else', PRODUCT_ID)), 'D3: no one else is entitled by that webhook');
  const grantsAfterFirst = await listEntitlements('buyer-d1');
  assert(grantsAfterFirst.length === 1, 'D4: exactly one entitlement record exists for the buyer');
  const r1dup = await handleRazorpayWebhook({ rawBody: bodyD1, signature: sign(bodyD1, WEBHOOK_SECRET), eventId: 'evt_D1' });
  assert(r1dup.ok && r1dup.action === 'duplicate', 'D5: a duplicate delivery is acknowledged as a no-op');
  const grantsAfterDup = await listEntitlements('buyer-d1');
  assert(
    grantsAfterDup.length === 1 && grantsAfterDup[0].grantedAt === grantsAfterFirst[0].grantedAt,
    'D6: the duplicate changed nothing (one grant, original grantedAt)',
  );
  assert((await getSaleByOrderId('order_D1'))?.status === 'paid', 'D7: the sale reads paid');

  // D8 — order.paid grants too (fresh buyer).
  await newSaleWithOrder('buyer-d2', 'order_D2');
  const bodyD2 = JSON.stringify({
    entity: 'event',
    event: 'order.paid',
    contains: ['payment', 'order'],
    payload: {
      payment: { entity: { id: 'pay_D2', order_id: 'order_D2', amount: PRICE_PAISE, currency: 'INR', status: 'captured' } },
      order: { entity: { id: 'order_D2', amount: PRICE_PAISE, amount_paid: PRICE_PAISE, currency: 'INR', status: 'paid', notes: { uid: 'buyer-d2' } } },
    },
    created_at: 1763800100,
  });
  const r2 = await handleRazorpayWebhook({ rawBody: bodyD2, signature: sign(bodyD2, WEBHOOK_SECRET), eventId: 'evt_D2' });
  assert(r2.ok && r2.action === 'granted' && (await hasActiveEntitlement('buyer-d2', PRODUCT_ID)), 'D8: order.paid also grants the entitlement');

  // D9/D10 — refund reverses: sale refunded + entitlement revoked.
  const bodyD3 = JSON.stringify({
    entity: 'event',
    event: 'refund.processed',
    contains: ['refund', 'payment'],
    payload: {
      refund: { entity: { id: 'rfnd_D1', payment_id: 'pay_D1', amount: PRICE_PAISE, currency: 'INR', status: 'processed' } },
      payment: { entity: { id: 'pay_D1', order_id: 'order_D1', amount: PRICE_PAISE, currency: 'INR' } },
    },
    created_at: 1763800200,
  });
  const r3 = await handleRazorpayWebhook({ rawBody: bodyD3, signature: sign(bodyD3, WEBHOOK_SECRET), eventId: 'evt_D3' });
  assert(r3.ok && r3.action === 'refunded-revoked', 'D9: refund.processed refunds the sale and revokes the entitlement');
  assert(!(await hasActiveEntitlement('buyer-d1', PRODUCT_ID)), 'D10: the refunded buyer is no longer entitled');
  assert((await getSaleByOrderId('order_D1'))?.status === 'refunded', 'D11: the sale reads refunded');
  const r3again = await handleRazorpayWebhook({ rawBody: bodyD3, signature: sign(bodyD3, WEBHOOK_SECRET), eventId: 'evt_D3b' });
  assert(r3again.ok && r3again.action === 'already-refunded', 'D12: a second refund event for the same sale is a harmless no-op');

  // D13 — unknown events are acknowledged and ignored (and deduped).
  const bodyD4 = JSON.stringify({ entity: 'event', event: 'subscription.charged', payload: {}, created_at: 1763800300 });
  const r4 = await handleRazorpayWebhook({ rawBody: bodyD4, signature: sign(bodyD4, WEBHOOK_SECRET), eventId: 'evt_D4' });
  assert(r4.ok && r4.action === 'ignored-unknown-event', 'D13: an unknown event type is acknowledged and ignored');
  const r4dup = await handleRazorpayWebhook({ rawBody: bodyD4, signature: sign(bodyD4, WEBHOOK_SECRET), eventId: 'evt_D4' });
  assert(r4dup.ok && r4dup.action === 'duplicate', 'D14: the ignored event was still recorded (its duplicate dedupes)');

  // D15/D16 — bad signature: refused, NOT recorded; corrected redelivery works.
  await newSaleWithOrder('buyer-d3', 'order_D3');
  const bodyD5 = capturedBody('order_D3', 'pay_D3', 'buyer-d3');
  const rBad = await handleRazorpayWebhook({ rawBody: bodyD5, signature: sign(bodyD5, 'attacker-secret'), eventId: 'evt_D5' });
  assert(!rBad.ok && rBad.error === 'INVALID_SIGNATURE', 'D15: a bad signature is refused');
  assert(!(await hasActiveEntitlement('buyer-d3', PRODUCT_ID)), 'D16: the refused delivery granted nothing');
  const rFixed = await handleRazorpayWebhook({ rawBody: bodyD5, signature: sign(bodyD5, WEBHOOK_SECRET), eventId: 'evt_D5' });
  assert(rFixed.ok && rFixed.action === 'granted', 'D17: the refused delivery was NOT recorded — a corrected redelivery processes');

  // D18 — uid mismatch: the payload names a different buyer than the sale.
  await newSaleWithOrder('buyer-d4', 'order_D4');
  const bodyD6 = capturedBody('order_D4', 'pay_D4', 'buyer-intruder');
  const r6 = await handleRazorpayWebhook({ rawBody: bodyD6, signature: sign(bodyD6, WEBHOOK_SECRET), eventId: 'evt_D6' });
  assert(r6.ok && r6.action === 'refused-uid-mismatch', 'D18: a payload uid that disagrees with the sale is refused');
  assert(
    !(await hasActiveEntitlement('buyer-d4', PRODUCT_ID)) && !(await hasActiveEntitlement('buyer-intruder', PRODUCT_ID)),
    'D19: the mismatch granted neither the buyer nor the named intruder',
  );

  // D20 — amount mismatch: paid amount disagrees with the sale price.
  await newSaleWithOrder('buyer-d5', 'order_D5');
  const bodyD7 = capturedBody('order_D5', 'pay_D5', 'buyer-d5', 100);
  const r7 = await handleRazorpayWebhook({ rawBody: bodyD7, signature: sign(bodyD7, WEBHOOK_SECRET), eventId: 'evt_D7' });
  assert(r7.ok && r7.action === 'refused-amount-mismatch', 'D20: a paid amount that disagrees with the sale price is refused');
  assert(!(await hasActiveEntitlement('buyer-d5', PRODUCT_ID)), 'D21: the amount mismatch granted nothing');

  // D22 — unconfigured webhook secret: the handler refuses outright.
  delete process.env.RAZORPAY_WEBHOOK_SECRET;
  const rOff = await handleRazorpayWebhook({ rawBody: bodyD1, signature: sign(bodyD1, WEBHOOK_SECRET), eventId: 'evt_D8' });
  assert(!rOff.ok && rOff.error === 'PAYMENTS_NOT_CONFIGURED', 'D22: with no webhook secret configured, the handler refuses (fail closed)');
  process.env.RAZORPAY_WEBHOOK_SECRET = WEBHOOK_SECRET;

  // D23 — derived event id (no header id supplied) still dedupes a repeat.
  await newSaleWithOrder('buyer-d6', 'order_D6');
  const bodyD8 = capturedBody('order_D6', 'pay_D6', 'buyer-d6');
  const r8a = await handleRazorpayWebhook({ rawBody: bodyD8, signature: sign(bodyD8, WEBHOOK_SECRET) });
  const r8b = await handleRazorpayWebhook({ rawBody: bodyD8, signature: sign(bodyD8, WEBHOOK_SECRET) });
  assert(
    r8a.ok && r8a.action === 'granted' && r8b.ok && r8b.action === 'duplicate',
    'D23: without a provider event id, the body-hash id still dedupes an exact duplicate',
  );

  console.log(`\nPayments core suite: ${passCount} passed, 0 failed.`);
}

main().catch((err) => {
  console.error(`\n❌ PAYMENTS CORE SUITE FAILED: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
