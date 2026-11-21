import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'UNAUTHORIZED',
      message: 'Unauthorized: Missing Bearer token'
    });
  }

  const token = authHeader.split('Bearer ')[1];

  // EEM_UNIT_TEST test seam (the codebase's existing test-mode convention —
  // see src/lib/ai/aiClient.ts and src/lib/books/serverBookRegistry.ts):
  // headless suites run with EEM_UNIT_TEST=1 and may present synthetic
  // tokens of the form `eem-test-token:<uid>`. Honoured ONLY when
  // EEM_UNIT_TEST=1 AND NODE_ENV is not 'production'. The deployed service
  // sets NODE_ENV=production (render.yaml) and no production process sets
  // EEM_UNIT_TEST, so deployed behaviour is unchanged: every real token
  // still goes through Firebase verification below. This seam exists so the
  // T1 entitlement suite can exercise the real routes end-to-end
  // (scripts/runPaidEntitlementsTests.ts) without a live Firebase user.
  if (
    process.env.EEM_UNIT_TEST === '1' &&
    process.env.NODE_ENV !== 'production' &&
    token.startsWith('eem-test-token:')
  ) {
    const testUid = token.slice('eem-test-token:'.length).trim();
    if (testUid) {
      req.user = { uid: testUid } as unknown as DecodedIdToken;
      return next();
    }
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({
      success: false,
      error: 'INVALID_TOKEN',
      message: 'Unauthorized: Invalid or expired authentication token'
    });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
  } catch {
    // Proceed as unauthenticated if optional token is invalid
  }
  next();
};
