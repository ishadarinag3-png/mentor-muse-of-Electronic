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
import { getPaidLesson, getPaidProduct, toPaidLessonMetadata } from './paidLessons.ts';

const LESSON_ID_PATTERN = /^[a-zA-Z0-9._-]+$/;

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
        // 403 + syllabus metadata only — the body is never serialised here.
        return res.status(403).json({
          success: false,
          error: 'NOT_ENTITLED',
          message: 'This lesson is part of a paid course and is not included in your account.',
          lesson: toPaidLessonMetadata(lesson),
        });
      }
      return res.json({ success: true, lesson });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'PAID_LESSON_FETCH_FAILED',
        message: getSafeClientErrorMessage(err, 'Failed to fetch the paid lesson.'),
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
