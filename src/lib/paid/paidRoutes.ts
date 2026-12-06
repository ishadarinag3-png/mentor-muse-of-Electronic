// src/lib/paid/paidRoutes.ts
//
// Paid Course Phase T1 — HTTP surface of the entitlement layer
// (PAID-COURSE-PLAN.md §4.2). Registered from server.ts. SERVER-ONLY.
//
// Routes:
//   GET  /api/paid/lessons/:id        requireAuth + entitlement check.
//                                     Entitled → 200 with the full lesson
//                                     body. Not entitled → 403 with the
//                                     public syllabus metadata ONLY (no
//                                     body). Unknown id → 404.
//   GET  /api/paid/catalog            No auth → syllabus metadata only,
//                                     including the Exam Pack metadata
//                                     block (counts + set titles — never
//                                     a question or an answer) and the
//                                     notes metadata block (lesson/module
//                                     counts only).
//   GET  /api/paid/exampack           requireAuth + entitlement check.
//                                     Entitled → 200 with the full Exam
//                                     Pack (viva, MCQ, mock compositions).
//                                     Not entitled → 403 with the Exam
//                                     Pack METADATA ONLY (counts + set
//                                     titles; no question or answer text
//                                     is ever serialised on this path).
//   GET  /api/paid/exampack/pdf       requireAuth + entitlement check.
//                                     Entitled → 200 application/pdf (the
//                                     printable pack, generated in-process
//                                     from the same data — never a static
//                                     file). Not entitled → 403 JSON.
//   GET  /api/paid/notes/pdf          requireAuth + entitlement check.
//                                     Entitled → 200 application/pdf (the
//                                     paid course notes, generated
//                                     in-process from the paid lesson
//                                     registry — never a static file).
//                                     Not entitled → 403 JSON with the
//                                     notes METADATA ONLY (lesson/module
//                                     counts; no lesson content).
//   GET  /api/paid/entitlements/me    requireAuth → the caller's own
//                                     entitlement records.
//   GET  /api/paid/payments/status    No auth → whether Razorpay payments
//                                     are configured, plus the publishable
//                                     Key ID when they are (never a secret).
//   POST /api/paid/checkout           requireAuth → create the sale record
//                                     + the Razorpay order for the ₹299
//                                     course and return the checkout
//                                     payload. 503 PAYMENTS_NOT_CONFIGURED
//                                     while no keys are set (enrolment
//                                     stays honestly closed, as before).
//   POST /api/paid/checkout/verify    requireAuth → verify the checkout
//                                     handler signature server-side
//                                     (Razorpay's documented step) and
//                                     report the sale's status. NEVER
//                                     grants — the webhook below is the
//                                     only payment path that writes
//                                     entitlements.
//   POST /api/paid/webhooks/razorpay  NO auth — Razorpay's servers call
//                                     it; the HMAC signature over the RAW
//                                     body is the credential (server.ts
//                                     gives this exact path a raw body
//                                     parser ahead of the JSON parser).
//                                     Bad signature → 400 and NO state
//                                     change; duplicate deliveries are
//                                     harmless no-ops (sales.ts
//                                     idempotency set); a confirmed
//                                     payment grants via grantEntitlement
//                                     and a processed refund revokes via
//                                     revokeEntitlement (razorpay.ts).
//   POST /api/paid/progress/lesson    requireAuth → record one paid
//                                     lesson complete (completion.ts
//                                     enforces entitlement itself).
//   POST /api/paid/exampack/mocks/:mockId/attempt
//                                     requireAuth + entitlement → start
//                                     a SERVER-GRADED mock attempt
//                                     (mockAttempts.ts): the server draws
//                                     the questions and returns them
//                                     WITHOUT the answer key.
//   POST /api/paid/exampack/mocks/:mockId/submit
//                                     requireAuth → submit answers for
//                                     the caller's own open attempt; the
//                                     server grades them and records
//                                     the result via recordMockPass().
//                                     (REM-001: the old POST
//                                     /api/paid/progress/mock, which
//                                     recorded a client-reported score,
//                                     is REMOVED — a claimed number can
//                                     no longer satisfy the certificate's
//                                     mock rule.)
//   GET  /api/paid/certificate        requireAuth → completion state +
//                                     eligibility + issued certificate
//                                     summary (any signed-in user; an
//                                     unentitled caller gets zero state).
//   POST /api/paid/certificate/issue  requireAuth → issue the certificate
//                                     when entitled + eligible.
//   GET  /api/paid/certificate/pdf    requireAuth → the caller's issued
//                                     certificate as a generated PDF
//                                     (404 JSON when none is issued, 403
//                                     JSON when entitlement has lapsed).
//   GET  /api/verify/:verifyId        PUBLIC (no auth) → only the
//                                     certificate's display name, course
//                                     title and issue date, plus the
//                                     disclaimer. Never the uid.
//   POST /api/admin/entitlements/grant   requireAuth + admin allowlist →
//                                     calls grantEntitlement() (the seam
//                                     the T2 payment webhook will call).
//   POST /api/admin/entitlements/revoke  requireAuth + admin allowlist →
//                                     calls revokeEntitlement().
//
// ADMIN ALLOWLIST: the ADMIN_UIDS environment variable (comma-separated
// Firebase UIDs). It fails CLOSED: when ADMIN_UIDS is unset or empty, every
// admin route answers 403 ADMIN_NOT_CONFIGURED and no grant is possible.
// There is no default admin and no client-side flag involved.

import type { Express, Response, NextFunction } from 'express';
import { requireAuth, AuthRequest } from '../../middleware/auth.ts';
import { createRateLimiter, getSafeClientErrorMessage } from '../server/geminiSecurity.ts';
import {
  grantEntitlement,
  revokeEntitlement,
  hasActiveEntitlement,
  listEntitlements,
} from './entitlements.ts';
import {
  getPaidLesson,
  getPaidProduct,
  toPaidLessonMetadata,
  PAID_LESSONS,
  PAID_MODULES,
  PAID_PRODUCTS,
} from './paidLessons.ts';
import {
  EXAM_PACK_MCQ_SETS,
  EXAM_PACK_MOCKS,
  EXAM_PACK_TOTALS,
  EXAM_PACK_VIVA_SETS,
} from './exampack/examPackData.ts';
import { getExamPackPdfBytes } from './exampack/examPackPdf.ts';
import { getPaidNotesPdfBytes } from './paidNotesPdf.ts';
import { getCompletionState, markLessonComplete } from './completion.ts';
import {
  createRazorpayOrderForSale,
  getPublicKeyId,
  getRazorpayConfigStatus,
  handleRazorpayWebhook,
  paymentsConfigured,
  verifyPaymentSignature,
} from './razorpay.ts';
import { createSale, getSaleByOrderId } from './sales.ts';
import { createMockAttempt, submitMockAttempt } from './mockAttempts.ts';
import {
  CERTIFICATE_DISCLAIMER,
  evaluateEligibility,
  getCertificateByVerifyId,
  getCertificateForUser,
  issueCertificate,
} from './certificates.ts';
import { generateCertificatePdf } from './certificatePdf.ts';

/**
 * The Exam Pack's public metadata: totals, set titles + counts, and the
 * mock compositions (which contain no questions or answers — only draw
 * counts, time limits and pass marks). This is the ONLY Exam Pack shape a
 * non-entitled caller ever receives, here and in the public catalog.
 */
function examPackMetadata() {
  return {
    vivaPairs: EXAM_PACK_TOTALS.vivaPairs,
    mcqQuestions: EXAM_PACK_TOTALS.mcqQuestions,
    mocks: EXAM_PACK_TOTALS.mocks,
    vivaSets: EXAM_PACK_VIVA_SETS.map((s) => ({
      id: s.id,
      title: s.title,
      questionCount: s.questions.length,
    })),
    mcqSets: EXAM_PACK_MCQ_SETS.map((s) => ({
      id: s.id,
      title: s.title,
      questionCount: s.questions.length,
    })),
    mockCompositions: EXAM_PACK_MOCKS,
  };
}

/**
 * The paid course notes' public metadata: the lesson count and the
 * per-module lesson counts, computed from the registry for the real
 * product. This is the ONLY notes shape a non-entitled caller ever
 * receives, here and in the public catalog — counts only, never content.
 */
function notesMetadata() {
  const product = realProduct();
  if (!product) return { lessonCount: 0, modules: [] as { id: string; title: string; lessonCount: number }[] };
  const lessonsById = new Map(PAID_LESSONS.map((l) => [l.id, l]));
  const modules = PAID_MODULES.filter((m) => m.productId === product.id).map((mod) => ({
    id: mod.id,
    title: mod.title,
    lessonCount: mod.lessonIds
      .map((id) => lessonsById.get(id))
      .filter((l) => !!l && !l.isFixture).length,
  }));
  return {
    lessonCount: modules.reduce((sum, m) => sum + m.lessonCount, 0),
    modules,
  };
}

/** The paid course product (the single non-fixture product), if present. */
function realProduct() {
  return PAID_PRODUCTS.find((p) => !p.isFixture);
}

const LESSON_ID_PATTERN = /^[a-zA-Z0-9._-]+$/;

// Plan §2/§7 D7 — P1 Lesson 1 free preview for signed-in users; Knight
// vetoes by emptying this list.
export const PREVIEW_LESSON_IDS: readonly string[] = ['p1-powering-projects'];

// Plan §3: ₹299, Knight's figure — the paid course price (one-time).
const PAID_COURSE_PRICE_INR = 299;

function adminUidAllowlist(): Set<string> {
  return new Set(
    (process.env.ADMIN_UIDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
}

const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  const allowlist = adminUidAllowlist();
  if (allowlist.size === 0) {
    return res.status(403).json({
      success: false,
      error: 'ADMIN_NOT_CONFIGURED',
      message: 'Admin grants are not configured on this server (ADMIN_UIDS is not set).',
    });
  }
  if (!req.user || !allowlist.has(req.user.uid)) {
    return res.status(403).json({
      success: false,
      error: 'FORBIDDEN',
      message: 'This action requires an admin account.',
    });
  }
  return next();
};

function readGrantBody(req: AuthRequest):
  | { uid: string; productId: string; providerPaymentId: string | null }
  | { error: string } {
  const body = (req.body || {}) as Record<string, unknown>;
  const uid = typeof body.uid === 'string' ? body.uid.trim() : '';
  const productId = typeof body.productId === 'string' ? body.productId.trim() : '';
  const providerPaymentId =
    typeof body.providerPaymentId === 'string' && body.providerPaymentId.trim()
      ? body.providerPaymentId.trim().slice(0, 200)
      : null;
  if (!uid || uid.length > 200) return { error: 'A valid target uid is required.' };
  if (!productId || !getPaidProduct(productId)) {
    return { error: `Unknown productId. Known products: see PAID_PRODUCTS in src/lib/paid/paidLessons.ts.` };
  }
  return { uid, productId, providerPaymentId };
}

export function registerPaidRoutes(app: Express): void {
  const paidRateLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 120,
    endpointLabel: 'paid-lessons',
  });

  // Paid lesson delivery — the load-bearing route of the paid course.
  app.get('/api/paid/lessons/:id', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const lessonId = String(req.params.id || '').trim().slice(0, 120);
      if (!lessonId || !LESSON_ID_PATTERN.test(lessonId)) {
        return res.status(400).json({
          success: false,
          error: 'INVALID_LESSON_ID',
          message: 'Invalid lesson identifier format.',
        });
      }
      const lesson = getPaidLesson(lessonId);
      if (!lesson) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'No paid lesson exists with that id.',
        });
      }
      const entitled = await hasActiveEntitlement(req.user!.uid, lesson.productId);
      if (!entitled) {
        if (PREVIEW_LESSON_IDS.includes(lessonId)) {
          return res.json({ success: true, access: 'preview', lesson });
        }
        // 403 + syllabus metadata only — the body is never serialised here.
        return res.status(403).json({
          success: false,
          error: 'NOT_ENTITLED',
          message: 'This lesson is part of a paid course and is not included in your account.',
          lesson: toPaidLessonMetadata(lesson),
        });
      }
      return res.json({ success: true, access: 'entitled', lesson });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'PAID_LESSON_FETCH_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to fetch the paid lesson.'),
      });
    }
  });

  // Public catalog — syllabus metadata only, no auth, no bodies, no fixture.
  app.get('/api/paid/catalog', paidRateLimiter, async (_req: AuthRequest, res: Response) => {
    try {
      const product = PAID_PRODUCTS.find((p) => !p.isFixture);
      if (!product) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'No paid course catalog is available.',
        });
      }
      const lessonsById = new Map(PAID_LESSONS.map((l) => [l.id, l]));
      const modules = PAID_MODULES.filter((m) => m.productId === product.id).map((mod) => ({
        id: mod.id,
        title: mod.title,
        description: mod.description,
        lessons: mod.lessonIds
          .map((id) => lessonsById.get(id))
          .filter((l) => !!l && !l.isFixture)
          .map((l) => ({
            id: l!.id,
            title: l!.title,
            description: l!.description,
            ...(l!.estimatedMinutes !== undefined
              ? { estimatedMinutes: l!.estimatedMinutes }
              : {}),
            isPreview: PREVIEW_LESSON_IDS.includes(l!.id),
          })),
      }));
      const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0);
      return res.json({
        success: true,
        catalog: {
          product: {
            id: product.id,
            title: product.title,
            description: product.description,
            priceInr: PAID_COURSE_PRICE_INR,
            currency: 'INR',
            priceLabel: '₹299 one-time',
          },
          modules,
          totalLessons,
          examPack: examPackMetadata(),
          notes: notesMetadata(),
        },
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'PAID_CATALOG_FETCH_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to fetch the paid course catalog.'),
      });
    }
  });

  // Exam Pack delivery — same entitlement boundary as the paid lessons.
  // Entitled → the full pack. Not entitled → 403 + metadata only: the
  // questions/answers are never serialised on the refusal path.
  app.get('/api/paid/exampack', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const product = realProduct();
      if (!product) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'No paid course is available.',
        });
      }
      const entitled = await hasActiveEntitlement(req.user!.uid, product.id);
      if (!entitled) {
        return res.status(403).json({
          success: false,
          error: 'NOT_ENTITLED',
          message: 'The Exam Pack is part of the paid course and is not included in your account.',
          examPack: examPackMetadata(),
        });
      }
      return res.json({
        success: true,
        examPack: {
          vivaSets: EXAM_PACK_VIVA_SETS,
          mcqSets: EXAM_PACK_MCQ_SETS,
          mocks: EXAM_PACK_MOCKS,
          totals: EXAM_PACK_TOTALS,
        },
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'EXAMPACK_FETCH_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to fetch the Exam Pack.'),
      });
    }
  });

  // The printable Exam Pack PDF — entitled only, generated in-process
  // from the same data (examPackPdf.ts); never a static file.
  app.get('/api/paid/exampack/pdf', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const product = realProduct();
      if (!product) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'No paid course is available.',
        });
      }
      const entitled = await hasActiveEntitlement(req.user!.uid, product.id);
      if (!entitled) {
        return res.status(403).json({
          success: false,
          error: 'NOT_ENTITLED',
          message: 'The Exam Pack is part of the paid course and is not included in your account.',
          examPack: examPackMetadata(),
        });
      }
      const bytes = await getExamPackPdfBytes();
      return res
        .status(200)
        .set({
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="eem-exam-pack.pdf"',
          'Content-Length': String(bytes.length),
        })
        .send(Buffer.from(bytes));
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'EXAMPACK_PDF_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to generate the Exam Pack PDF.'),
      });
    }
  });

  // The paid course notes PDF — entitled only, generated in-process from
  // the paid lesson registry (paidNotesPdf.ts); never a static file.
  // Refusals carry the notes metadata only — no lesson content.
  app.get('/api/paid/notes/pdf', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const product = realProduct();
      if (!product) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'No paid course is available.',
        });
      }
      const entitled = await hasActiveEntitlement(req.user!.uid, product.id);
      if (!entitled) {
        return res.status(403).json({
          success: false,
          error: 'NOT_ENTITLED',
          message: 'The course notes are part of the paid course and are not included in your account.',
          notes: notesMetadata(),
        });
      }
      const bytes = await getPaidNotesPdfBytes();
      return res
        .status(200)
        .set({
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="eem-paid-course-notes.pdf"',
          'Content-Length': String(bytes.length),
        })
        .send(Buffer.from(bytes));
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'NOTES_PDF_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to generate the course notes PDF.'),
      });
    }
  });

  // The caller's own entitlements (account view / client lock state).
  app.get('/api/paid/entitlements/me', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const records = await listEntitlements(req.user!.uid);
      return res.json({ success: true, entitlements: records });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'ENTITLEMENTS_FETCH_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to fetch your entitlements.'),
      });
    }
  });

  // Paid Course Phase T2 — payments status for the client buy flow. The
  // Key ID is publishable by design (Razorpay embeds it in checkout
  // pages); it is returned only when the Orders API half is configured.
  // No secret of any kind is ever serialised here.
  app.get('/api/paid/payments/status', paidRateLimiter, async (_req: AuthRequest, res: Response) => {
    try {
      const status = getRazorpayConfigStatus();
      return res.json({
        success: true,
        payments: { configured: status.configured, keyId: getPublicKeyId() },
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'PAYMENTS_STATUS_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to read the payments status.'),
      });
    }
  });

  // Paid Course Phase T2 — start checkout for the signed-in user: create
  // the sale record FIRST (its id becomes the Razorpay order's receipt,
  // binding the later webhook to this exact buyer), then the provider
  // order. Fails closed with 503 while payments are unconfigured — the
  // client keeps the enrolment-closed state in that case.
  app.post('/api/paid/checkout', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      if (!paymentsConfigured()) {
        return res.status(503).json({
          success: false,
          error: 'PAYMENTS_NOT_CONFIGURED',
          message:
            'Online payment is not set up on this server yet, so enrolment is still closed.',
        });
      }
      const product = realProduct();
      if (!product) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'No paid course is available.',
        });
      }
      const uid = req.user!.uid;
      if (await hasActiveEntitlement(uid, product.id)) {
        return res.status(409).json({
          success: false,
          error: 'ALREADY_ENTITLED',
          message: 'You already own this course — every lesson is open on your account.',
        });
      }
      const email =
        typeof req.user!.email === 'string' && req.user!.email ? req.user!.email : null;
      const sale = await createSale({
        uid,
        email,
        productId: product.id,
        provider: 'razorpay',
        amountPaise: PAID_COURSE_PRICE_INR * 100,
        currency: 'INR',
      });
      const order = await createRazorpayOrderForSale(sale);
      if (!order.ok) {
        const status = order.error === 'PAYMENTS_NOT_CONFIGURED' ? 503 : 502;
        return res.status(status).json({ success: false, error: order.error, message: order.message });
      }
      return res.json({
        success: true,
        checkout: {
          keyId: getPublicKeyId(),
          orderId: order.providerOrderId,
          amount: sale.amountPaise,
          currency: sale.currency,
          productId: product.id,
          productTitle: product.title,
          priceLabel: '₹299 one-time',
        },
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'CHECKOUT_CREATE_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to start the checkout.'),
      });
    }
  });

  // Paid Course Phase T2 — verify the checkout handler's signature
  // server-side (Razorpay's documented verification step: HMAC-SHA256 of
  // order_id + "|" + payment_id with the Key Secret) and report the
  // sale's current status so the client can confirm honestly. This route
  // NEVER grants access — the signed webhook is the only payment path
  // that writes entitlements; the client polls entitlements afterwards.
  app.post('/api/paid/checkout/verify', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
      const paymentId = typeof body.paymentId === 'string' ? body.paymentId.trim() : '';
      const signature = typeof body.signature === 'string' ? body.signature.trim() : '';
      if (!orderId || !paymentId || !signature) {
        return res.status(400).json({
          success: false,
          error: 'INVALID_VERIFY_REQUEST',
          message: 'orderId, paymentId and signature are required.',
        });
      }
      if (!verifyPaymentSignature(orderId, paymentId, signature)) {
        return res.status(400).json({
          success: false,
          error: 'INVALID_SIGNATURE',
          message: 'The payment confirmation could not be verified.',
        });
      }
      const sale = await getSaleByOrderId(orderId);
      if (sale && sale.uid !== req.user!.uid) {
        return res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'That payment belongs to a different account.',
        });
      }
      const entitled = sale
        ? await hasActiveEntitlement(req.user!.uid, sale.productId)
        : false;
      return res.json({
        success: true,
        verified: true,
        saleStatus: sale ? sale.status : 'unknown',
        entitled,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'CHECKOUT_VERIFY_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to verify the payment.'),
      });
    }
  });

  // Paid Course Phase T2 — the Razorpay webhook. NO auth middleware:
  // Razorpay's servers are the caller and the HMAC signature over the
  // RAW body (req.body is a Buffer here — server.ts routes this exact
  // path through a raw parser before the JSON parser) is the
  // credential. A bad signature answers 400 with NO state change;
  // verified events are handled by razorpay.ts (grant on captured/paid,
  // revoke on refund, idempotent on duplicates).
  app.post('/api/paid/webhooks/razorpay', paidRateLimiter, async (req: AuthRequest, res: Response) => {
    try {
      if (!Buffer.isBuffer(req.body)) {
        return res.status(400).json({
          success: false,
          error: 'INVALID_PAYLOAD',
          message: 'Webhook body was not received as raw bytes.',
        });
      }
      const result = await handleRazorpayWebhook({
        rawBody: req.body,
        signature: req.header('x-razorpay-signature') ?? null,
        eventId: req.header('x-razorpay-event-id') ?? null,
      });
      if (!result.ok) {
        const status = result.error === 'PAYMENTS_NOT_CONFIGURED' ? 503 : 400;
        return res.status(status).json({ success: false, error: result.error, message: result.message });
      }
      return res.json({ success: true, action: result.action });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'WEBHOOK_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to handle the webhook.'),
      });
    }
  });

  // Paid Course Phase T3 — record one paid lesson as complete for the
  // caller. Entitlement is enforced inside markLessonComplete() itself;
  // this route validates the body and maps the result to HTTP.
  app.post('/api/paid/progress/lesson', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const lessonId = typeof body.lessonId === 'string' ? body.lessonId.trim() : '';
      if (!lessonId || lessonId.length > 120) {
        return res.status(400).json({
          success: false,
          error: 'INVALID_LESSON',
          message: 'A lessonId (non-empty string, up to 120 characters) is required.',
        });
      }
      const result = await markLessonComplete(req.user!.uid, lessonId);
      if (!result.ok) {
        const status = result.error === 'NOT_ENTITLED' ? 403 : 404;
        return res.status(status).json({ success: false, error: result.error, message: result.message });
      }
      return res.json({ success: true, record: result.record, alreadyRecorded: result.alreadyRecorded });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'PROGRESS_LESSON_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to record the lesson completion.'),
      });
    }
  });

  // REMEDIATION FIX REM-001 — start a server-graded mock attempt. The
  // server draws the questions (mockAttempts.ts) and returns them
  // WITHOUT the answer key: no correctIndex, no explanation, no hint is
  // serialised on this path. Only the pass-mark MCQ mocks can be
  // started; the self-checked viva mock is refused (MOCK_NOT_GRADED).
  app.post('/api/paid/exampack/mocks/:mockId/attempt', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const mockId = String(req.params.mockId || '').trim().slice(0, 120);
      if (!mockId || !LESSON_ID_PATTERN.test(mockId)) {
        return res.status(400).json({
          success: false,
          error: 'INVALID_MOCK_ID',
          message: 'Invalid mock identifier format.',
        });
      }
      const result = await createMockAttempt(req.user!.uid, mockId);
      if (!result.ok) {
        const status =
          result.error === 'NOT_ENTITLED' ? 403 : result.error === 'UNKNOWN_MOCK' ? 404 : 400;
        return res.status(status).json({ success: false, error: result.error, message: result.message });
      }
      return res.json({
        success: true,
        attempt: {
          id: result.attempt.id,
          mockId: result.attempt.mockId,
          title: result.mock.title,
          timeLimitMinutes: result.mock.timeLimitMinutes,
          passPercent: typeof result.mock.passPercent === 'number' ? result.mock.passPercent : null,
          startedAt: result.attempt.startedAt,
          expiresAt: result.attempt.expiresAt,
          questions: result.questions,
        },
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'MOCK_ATTEMPT_CREATE_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to start the mock attempt.'),
      });
    }
  });

  // REMEDIATION FIX REM-001 — submit answers for grading. The attempt
  // must be the caller's own, still open, and inside its window
  // (startedAt + authored limit + 5-minute grace; see mockAttempts.ts).
  // The server grades against the key and records the result through
  // recordMockPass() — the score in the certificate rule is now always
  // one the server computed from submitted answers. Per-question
  // feedback (correct answers + explanations) is returned only now,
  // after the attempt is closed.
  app.post('/api/paid/exampack/mocks/:mockId/submit', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const mockId = String(req.params.mockId || '').trim().slice(0, 120);
      if (!mockId || !LESSON_ID_PATTERN.test(mockId)) {
        return res.status(400).json({
          success: false,
          error: 'INVALID_MOCK_ID',
          message: 'Invalid mock identifier format.',
        });
      }
      const body = (req.body || {}) as Record<string, unknown>;
      const attemptId = typeof body.attemptId === 'string' ? body.attemptId.trim() : '';
      if (!attemptId || attemptId.length > 120) {
        return res.status(400).json({
          success: false,
          error: 'INVALID_ATTEMPT',
          message: 'An attemptId (non-empty string) is required.',
        });
      }
      const result = await submitMockAttempt(req.user!.uid, mockId, attemptId, body.answers);
      if (!result.ok) {
        const status =
          result.error === 'ATTEMPT_NOT_FOUND'
            ? 404
            : result.error === 'ATTEMPT_NOT_OWNED' || result.error === 'NOT_ENTITLED'
              ? 403
              : result.error === 'ATTEMPT_CLOSED'
                ? 409
                : result.error === 'ATTEMPT_EXPIRED'
                  ? 410
                  : 400;
        return res.status(status).json({ success: false, error: result.error, message: result.message });
      }
      return res.json({
        success: true,
        result: {
          attemptId: result.attempt.id,
          mockId: result.attempt.mockId,
          totalQuestions: result.totalQuestions,
          correctCount: result.correctCount,
          scorePct: result.scorePct,
          passPercent: result.passPercent,
          passed: result.passed,
          submittedAt: result.attempt.submittedAt,
          feedback: result.feedback,
        },
        record: result.record,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'MOCK_ATTEMPT_SUBMIT_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to grade the mock attempt.'),
      });
    }
  });

  // Paid Course Phase T3 — the caller's certificate status: completion
  // state + eligibility + the issued certificate summary, if any. Works
  // for ANY signed-in user: an unentitled caller simply has zero state.
  app.get('/api/paid/certificate', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const uid = req.user!.uid;
      const state = await getCompletionState(uid);
      const eligibility = evaluateEligibility(state);
      const cert = await getCertificateForUser(uid);
      return res.json({
        success: true,
        certificate: {
          completedLessonIds: state.completedLessonIds,
          completedCount: eligibility.completedLessons,
          totalLessons: eligibility.totalLessons,
          capstoneCompleted: eligibility.capstoneCompleted,
          completedCapstoneIds: eligibility.completedCapstoneIds,
          mockPass: eligibility.mockPass,
          eligible: eligibility.eligible,
          issued: cert
            ? {
                verifyId: cert.verifyId,
                displayName: cert.displayName,
                courseTitle: cert.courseTitle,
                issuedDate: cert.issuedAt.slice(0, 10),
              }
            : null,
          disclaimer: CERTIFICATE_DISCLAIMER,
        },
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'CERTIFICATE_FETCH_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to fetch your certificate status.'),
      });
    }
  });

  // Paid Course Phase T3 — issue the caller's certificate. Eligibility
  // and entitlement are re-checked inside issueCertificate() at issue
  // time; this route validates the display name and maps the result.
  app.post('/api/paid/certificate/issue', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const rawName = body.displayName;
      const collapsedName = typeof rawName === 'string' ? rawName.replace(/\s+/g, ' ').trim() : '';
      if (typeof rawName !== 'string' || !collapsedName || collapsedName.length > 80) {
        return res.status(400).json({
          success: false,
          error: 'INVALID_NAME',
          message: 'A displayName (non-empty, up to 80 characters) is required.',
        });
      }
      const result = await issueCertificate(req.user!.uid, rawName);
      if (!result.ok) {
        if (result.error === 'NOT_ELIGIBLE') {
          return res.status(403).json({
            success: false,
            error: result.error,
            message: result.message,
            // The core report names the count completedLessons; the
            // completedCount alias mirrors the GET certificate shape.
            eligibility: result.eligibility
              ? { ...result.eligibility, completedCount: result.eligibility.completedLessons }
              : result.eligibility,
          });
        }
        const status = result.error === 'INVALID_NAME' ? 400 : 403;
        return res.status(status).json({ success: false, error: result.error, message: result.message });
      }
      const cert = result.certificate;
      return res.json({
        success: true,
        certificate: {
          verifyId: cert.verifyId,
          displayName: cert.displayName,
          courseTitle: cert.courseTitle,
          issuedDate: cert.issuedAt.slice(0, 10),
        },
        alreadyIssued: result.alreadyIssued,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'CERTIFICATE_ISSUE_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to issue the certificate.'),
      });
    }
  });

  // Paid Course Phase T3 — the caller's issued certificate as a PDF,
  // generated in-process from the issued record (certificatePdf.ts);
  // never a static file. No certificate → 404 JSON; a lapsed
  // entitlement (e.g. after a refund revoke) → 403 JSON, never PDF bytes.
  app.get('/api/paid/certificate/pdf', paidRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const cert = await getCertificateForUser(req.user!.uid);
      if (!cert) {
        return res.status(404).json({
          success: false,
          error: 'NO_CERTIFICATE',
          message: 'No certificate has been issued for your account yet.',
        });
      }
      const entitled = await hasActiveEntitlement(req.user!.uid, cert.productId);
      if (!entitled) {
        return res.status(403).json({
          success: false,
          error: 'NOT_ENTITLED',
          message: 'The certificate PDF is available only while your paid course entitlement is active.',
        });
      }
      const bytes = await generateCertificatePdf(cert);
      return res
        .status(200)
        .set({
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="eem-certificate-${cert.verifyId}.pdf"`,
          'Content-Length': String(bytes.length),
        })
        .send(Buffer.from(bytes));
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'CERTIFICATE_PDF_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to generate the certificate PDF.'),
      });
    }
  });

  // Paid Course Phase T3 — PUBLIC certificate verification. No auth:
  // anyone holding a verify ID (e.g. printed on a certificate) can check
  // it. The view contains ONLY displayName / courseTitle / issuedDate.
  app.get('/api/verify/:verifyId', paidRateLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const view = await getCertificateByVerifyId(String(req.params.verifyId || ''));
      if (!view) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'No certificate found with this ID.',
        });
      }
      return res.json({ success: true, certificate: view, disclaimer: CERTIFICATE_DISCLAIMER });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'CERTIFICATE_VERIFY_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to verify the certificate.'),
      });
    }
  });

  // Manual admin grant — for testing and for Knight to grant access by hand
  // before payments exist (T2's webhook calls the same grantEntitlement()).
  app.post('/api/admin/entitlements/grant', paidRateLimiter, requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const parsed = readGrantBody(req);
      if ('error' in parsed) {
        return res.status(400).json({ success: false, error: 'INVALID_GRANT', message: parsed.error });
      }
      const record = await grantEntitlement({
        uid: parsed.uid,
        productId: parsed.productId,
        provider: 'manual',
        providerPaymentId: parsed.providerPaymentId,
        grantedBy: req.user!.uid,
      });
      return res.json({ success: true, entitlement: record });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'GRANT_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to grant the entitlement.'),
      });
    }
  });

  // Manual admin revoke (the same function the T2 refund path will call).
  app.post('/api/admin/entitlements/revoke', paidRateLimiter, requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const parsed = readGrantBody(req);
      if ('error' in parsed) {
        return res.status(400).json({ success: false, error: 'INVALID_REVOKE', message: parsed.error });
      }
      const record = await revokeEntitlement({ uid: parsed.uid, productId: parsed.productId });
      if (!record) {
        return res.status(404).json({
          success: false,
          error: 'NOT_FOUND',
          message: 'No entitlement exists for that user and product.',
        });
      }
      return res.json({ success: true, entitlement: record });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'REVOKE_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to revoke the entitlement.'),
      });
    }
  });
}
