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
