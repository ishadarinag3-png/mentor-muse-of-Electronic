// src/components/paidcourse/paidApi.ts
//
// Client-side types + fetch helpers for the paid course.
//
// HARD RULE (paid-course plan): client code must NEVER import from the
// server-only paid module — the paid lesson bodies live on the server only and
// reach the client exclusively through the /api/paid/* endpoints at
// runtime. The types below are therefore local copies of the server
// shapes, kept in sync by hand. No lesson ids, titles or descriptions
// are hardcoded here (or anywhere in this folder).

export interface PaidCatalogProduct {
  id: string;
  title: string;
  description: string;
  priceInr: number;
  currency: string;
  priceLabel: string;
}

export interface PaidCatalogLesson {
  id: string;
  title: string;
  description: string;
  estimatedMinutes?: number;
  isPreview: boolean;
}

export interface PaidCatalogModule {
  id: string;
  title: string;
  description: string;
  lessons: PaidCatalogLesson[];
}

export interface PaidCatalog {
  product: PaidCatalogProduct;
  modules: PaidCatalogModule[];
  totalLessons: number;
  examPack: ExamPackMetadata;
  notes: PaidNotesMetadata;
}

/** Public notes metadata: lesson counts per module only — no notes content. */
export interface PaidNotesMetadata {
  lessonCount: number;
  modules: { id: string; title: string; lessonCount: number }[];
}

export interface PaidLessonSection {
  heading: string;
  paragraphs: string[];
  code?: string;
}

export interface PaidDiagramSpec {
  id: string;
  title: string;
  caption: string;
  elements: string[];
  connections: string[];
  labels: string[];
  formula?: string;
}

export interface PaidWorkedExample {
  title: string;
  given: string[];
  steps: string[];
  answer: string;
}

export interface PaidTroubleshootingRow {
  symptom: string;
  likelyCause: string;
  fix: string;
}

export interface PaidPracticeQuestion {
  question: string;
  answer: string;
}

export interface PaidCircuitTestRecord {
  circuit: string;
  method: string;
  expected: string;
  simulated: string;
  verdict: 'PASS';
}

export interface PaidLessonBody {
  objectives?: string[];
  sections: PaidLessonSection[];
  diagrams?: PaidDiagramSpec[];
  workedExamples?: PaidWorkedExample[];
  troubleshooting?: PaidTroubleshootingRow[];
  practiceQuestions?: PaidPracticeQuestion[];
  circuitTests?: PaidCircuitTestRecord[];
}

/** Public metadata view of a paid lesson: everything except the body. */
export interface PaidLessonMetadata {
  id: string;
  productId: string;
  title: string;
  description: string;
  isFixture: boolean;
}

/** A full paid lesson as served to entitled / preview readers. */
export interface PaidLessonFull {
  id: string;
  productId: string;
  title: string;
  description: string;
  isFixture: boolean;
  moduleId?: string;
  extendsFreeLessons?: string[];
  estimatedMinutes?: number;
  body: PaidLessonBody;
}

export interface EntitlementRecord {
  uid: string;
  productId: string;
  status: 'active' | 'revoked';
  provider: string;
  providerPaymentId: string | null;
  grantedBy: string | null;
  grantedAt: string;
  revokedAt: string | null;
  updatedAt: string;
}

/* ------------------------- Exam Pack (local copies) ------------------------ */
// Same house rule as the lesson types above: these are hand-kept local
// copies of the server Exam Pack shapes (src/lib/paid/exampack), never
// imported from the server module.

export type PaidMcqDifficulty = 'recall' | 'application' | 'calculation';

export interface PaidVivaQuestion {
  id: string;
  moduleId: string;
  lessonId: string;
  question: string;
  answer: string;
}

export interface PaidVivaSet {
  id: string;
  moduleId: string;
  title: string;
  questions: PaidVivaQuestion[];
}

export interface PaidMcqQuestion {
  id: string;
  lessonId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint: string;
  difficulty: PaidMcqDifficulty;
}

export interface PaidMcqSet {
  id: string;
  title: string;
  questions: PaidMcqQuestion[];
}

export interface PaidMockDraw {
  setId: string;
  count: number;
}

export interface PaidMockComposition {
  id: string;
  title: string;
  kind: 'mcq' | 'viva';
  draws: PaidMockDraw[];
  timeLimitMinutes: number;
  passPercent?: number;
  notes: string;
}

/** Public Exam Pack metadata: counts, set titles and mock compositions only — no Q/A text. */
export interface ExamPackMetadata {
  vivaPairs: number;
  mcqQuestions: number;
  mocks: number;
  vivaSets: { id: string; title: string; questionCount: number }[];
  mcqSets: { id: string; title: string; questionCount: number }[];
  mockCompositions: PaidMockComposition[];
}

/** The full Exam Pack, served only to entitled users. */
export interface ExamPackFull {
  vivaSets: PaidVivaSet[];
  mcqSets: PaidMcqSet[];
  mocks: PaidMockComposition[];
  totals: { vivaPairs: number; mcqQuestions: number; mocks: number };
}

export type FetchExamPackResult =
  | { kind: 'ok'; pack: ExamPackFull }
  | { kind: 'locked'; message: string; meta: ExamPackMetadata }
  | { kind: 'unauthenticated' }
  | { kind: 'error'; message: string };

export type FetchPaidLessonResult =
  | { kind: 'ok'; access: 'preview' | 'entitled'; lesson: PaidLessonFull }
  | { kind: 'locked'; message: string; metadata?: PaidLessonMetadata }
  | { kind: 'unauthenticated' }
  | { kind: 'error'; message: string };

async function readJson(res: Response): Promise<Record<string, unknown> | null> {
  try {
    const data: unknown = await res.json();
    if (typeof data === 'object' && data !== null) return data as Record<string, unknown>;
    return null;
  } catch {
    return null;
  }
}

function messageFrom(data: Record<string, unknown> | null, fallback: string): string {
  return data && typeof data.message === 'string' && data.message ? data.message : fallback;
}

export async function fetchPaidCatalog(): Promise<PaidCatalog> {
  const res = await fetch('/api/paid/catalog');
  const data = await readJson(res);
  if (!res.ok || !data || data.success !== true || !data.catalog) {
    throw new Error(messageFrom(data, 'Failed to load the paid course catalog.'));
  }
  return data.catalog as PaidCatalog;
}

export async function fetchMyEntitlements(token: string): Promise<EntitlementRecord[]> {
  const res = await fetch('/api/paid/entitlements/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await readJson(res);
  if (!res.ok || !data || data.success !== true || !Array.isArray(data.entitlements)) {
    throw new Error(messageFrom(data, 'Failed to load your enrolments.'));
  }
  return data.entitlements as EntitlementRecord[];
}

export async function fetchPaidLesson(
  id: string,
  token: string | null
): Promise<FetchPaidLessonResult> {
  if (!token) return { kind: 'unauthenticated' };
  let res: Response;
  try {
    res = await fetch(`/api/paid/lessons/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    return { kind: 'error', message: 'Network error — the lesson could not be loaded.' };
  }
  const data = await readJson(res);
  if (res.status === 401) return { kind: 'unauthenticated' };
  if (res.status === 403) {
    return {
      kind: 'locked',
      message: messageFrom(data, 'This lesson is part of a paid course and is not included in your account.'),
      metadata: data && data.lesson ? (data.lesson as PaidLessonMetadata) : undefined,
    };
  }
  if (!res.ok || !data || data.success !== true || !data.lesson) {
    return { kind: 'error', message: messageFrom(data, 'Failed to load the paid lesson.') };
  }
  return {
    kind: 'ok',
    access: data.access === 'preview' ? 'preview' : 'entitled',
    lesson: data.lesson as PaidLessonFull,
  };
}

export async function fetchExamPack(token: string | null): Promise<FetchExamPackResult> {
  if (!token) return { kind: 'unauthenticated' };
  let res: Response;
  try {
    res = await fetch('/api/paid/exampack', {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    return { kind: 'error', message: 'Network error — the Exam Pack could not be loaded.' };
  }
  const data = await readJson(res);
  if (res.status === 401) return { kind: 'unauthenticated' };
  if (res.status === 403) {
    if (data && data.examPack) {
      return {
        kind: 'locked',
        message: messageFrom(
          data,
          'The Exam Pack is part of the paid course and is not included in your account.'
        ),
        meta: data.examPack as ExamPackMetadata,
      };
    }
    return { kind: 'error', message: messageFrom(data, 'Failed to load the Exam Pack.') };
  }
  if (!res.ok || !data || data.success !== true || !data.examPack) {
    return { kind: 'error', message: messageFrom(data, 'Failed to load the Exam Pack.') };
  }
  return { kind: 'ok', pack: data.examPack as ExamPackFull };
}

export async function fetchExamPackPdf(token: string): Promise<Blob> {
  let res: Response;
  try {
    res = await fetch('/api/paid/exampack/pdf', {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    throw new Error('Network error — the Exam Pack PDF could not be downloaded.');
  }
  if (!res.ok) {
    const data = await readJson(res);
    throw new Error(messageFrom(data, 'Failed to download the Exam Pack PDF.'));
  }
  return res.blob();
}

/* --------------------- Certificate (local copies) --------------------- */
// Same house rule: hand-kept local copies of the server certificate shapes
// (progress + certificate endpoints), never imported from a server module.

export interface PaidCertificateIssued {
  verifyId: string;
  displayName: string;
  courseTitle: string;
  issuedDate: string;
}

export interface PaidCertificateStatus {
  completedLessonIds: string[];
  completedCount: number;
  totalLessons: number;
  capstoneCompleted: boolean;
  completedCapstoneIds: string[];
  mockPass: boolean;
  eligible: boolean;
  issued: PaidCertificateIssued | null;
  disclaimer: string;
}

export type FetchCertificateStatusResult =
  | { kind: 'ok'; status: PaidCertificateStatus }
  | { kind: 'unauthenticated' }
  | { kind: 'error'; message: string };

export type FetchVerifyCertificateResult =
  | {
      kind: 'ok';
      view: { displayName: string; courseTitle: string; issuedDate: string };
      disclaimer: string;
    }
  | { kind: 'not-found' }
  | { kind: 'error'; message: string };

export async function fetchCertificateStatus(
  token: string | null
): Promise<FetchCertificateStatusResult> {
  if (!token) return { kind: 'unauthenticated' };
  let res: Response;
  try {
    res = await fetch('/api/paid/certificate', {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    return { kind: 'error', message: 'Network error — your certificate progress could not be loaded.' };
  }
  const data = await readJson(res);
  if (res.status === 401) return { kind: 'unauthenticated' };
  if (!res.ok || !data || data.success !== true || !data.certificate) {
    return { kind: 'error', message: messageFrom(data, 'Failed to load your certificate progress.') };
  }
  return { kind: 'ok', status: data.certificate as PaidCertificateStatus };
}

export async function postLessonComplete(
  token: string,
  lessonId: string
): Promise<{ alreadyRecorded: boolean }> {
  let res: Response;
  try {
    res = await fetch('/api/paid/progress/lesson', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ lessonId }),
    });
  } catch {
    throw new Error('Network error — the lesson completion could not be recorded.');
  }
  const data = await readJson(res);
  if (!res.ok || !data || data.success !== true) {
    throw new Error(messageFrom(data, 'Failed to record the lesson completion.'));
  }
  return { alreadyRecorded: data.alreadyRecorded === true };
}

/* ---------------- Server-graded mock attempts (REM-001) ---------------- */
// Since the REM-001 fix, a timed MCQ mock runs as a server attempt: the
// server draws the questions and returns them WITHOUT the answer key
// (no correctIndex / explanation / hint fields exist on these shapes),
// and grading happens on the server when the answers are submitted.
// There is deliberately no client-side score posting anymore — the old
// POST /api/paid/progress/mock route has been removed server-side.

/** One question as served for a graded attempt — key-free by design. */
export interface PaidMcqAttemptQuestion {
  id: string;
  lessonId: string;
  question: string;
  options: string[];
  difficulty: PaidMcqDifficulty;
  setTitle: string;
}

export interface MockAttemptStart {
  attemptId: string;
  mockId: string;
  title: string;
  timeLimitMinutes: number;
  passPercent: number | null;
  startedAt: string;
  expiresAt: string;
  questions: PaidMcqAttemptQuestion[];
}

/** Per-question feedback — available only after the server has graded. */
export interface MockAttemptFeedback {
  questionId: string;
  chosenIndex: number | null;
  correctIndex: number;
  correct: boolean;
  explanation: string;
}

export interface MockAttemptResult {
  attemptId: string;
  mockId: string;
  totalQuestions: number;
  correctCount: number;
  scorePct: number;
  passPercent: number | null;
  passed: boolean;
  submittedAt: string;
  feedback: MockAttemptFeedback[];
}

/** An attempt-API failure carrying the server's error code (e.g.
 *  ATTEMPT_EXPIRED) so the UI can answer honestly per failure kind. */
export class MockAttemptError extends Error {
  code: string;
  status: number;
  constructor(code: string, status: number, message: string) {
    super(message);
    this.name = 'MockAttemptError';
    this.code = code;
    this.status = status;
  }
}

async function attemptError(res: Response, fallback: string): Promise<MockAttemptError> {
  const data = await readJson(res);
  return new MockAttemptError(
    data && typeof data.error === 'string' ? data.error : 'MOCK_ATTEMPT_FAILED',
    res.status,
    messageFrom(data, fallback)
  );
}

export async function startMockAttempt(
  token: string,
  mockId: string
): Promise<MockAttemptStart> {
  let res: Response;
  try {
    res = await fetch(`/api/paid/exampack/mocks/${encodeURIComponent(mockId)}/attempt`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
  } catch {
    throw new MockAttemptError('NETWORK', 0, 'Network error — the mock attempt could not be started.');
  }
  if (!res.ok) throw await attemptError(res, 'Failed to start the mock attempt.');
  const data = await readJson(res);
  if (!data || data.success !== true || !data.attempt) {
    throw new MockAttemptError('MOCK_ATTEMPT_FAILED', res.status, 'Failed to start the mock attempt.');
  }
  const attempt = data.attempt as Record<string, unknown>;
  return {
    attemptId: String(attempt.id || ''),
    mockId: String(attempt.mockId || mockId),
    title: String(attempt.title || ''),
    timeLimitMinutes: typeof attempt.timeLimitMinutes === 'number' ? attempt.timeLimitMinutes : 0,
    passPercent: typeof attempt.passPercent === 'number' ? attempt.passPercent : null,
    startedAt: String(attempt.startedAt || ''),
    expiresAt: String(attempt.expiresAt || ''),
    questions: Array.isArray(attempt.questions)
      ? (attempt.questions as PaidMcqAttemptQuestion[])
      : [],
  };
}

export async function submitMockAttempt(
  token: string,
  mockId: string,
  attemptId: string,
  answers: (number | null)[]
): Promise<MockAttemptResult> {
  let res: Response;
  try {
    res = await fetch(`/api/paid/exampack/mocks/${encodeURIComponent(mockId)}/submit`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ attemptId, answers }),
    });
  } catch {
    throw new MockAttemptError('NETWORK', 0, 'Network error — your answers could not be submitted for grading.');
  }
  if (!res.ok) throw await attemptError(res, 'Failed to grade the mock attempt.');
  const data = await readJson(res);
  if (!data || data.success !== true || !data.result) {
    throw new MockAttemptError('MOCK_ATTEMPT_FAILED', res.status, 'Failed to grade the mock attempt.');
  }
  const result = data.result as Record<string, unknown>;
  return {
    attemptId: String(result.attemptId || attemptId),
    mockId: String(result.mockId || mockId),
    totalQuestions: typeof result.totalQuestions === 'number' ? result.totalQuestions : 0,
    correctCount: typeof result.correctCount === 'number' ? result.correctCount : 0,
    scorePct: typeof result.scorePct === 'number' ? result.scorePct : 0,
    passPercent: typeof result.passPercent === 'number' ? result.passPercent : null,
    passed: result.passed === true,
    submittedAt: String(result.submittedAt || ''),
    feedback: Array.isArray(result.feedback) ? (result.feedback as MockAttemptFeedback[]) : [],
  };
}

export async function issueCertificateRequest(
  token: string,
  displayName: string
): Promise<{ certificate: PaidCertificateIssued; alreadyIssued: boolean }> {
  let res: Response;
  try {
    res = await fetch('/api/paid/certificate/issue', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ displayName }),
    });
  } catch {
    throw new Error('Network error — the certificate could not be issued.');
  }
  const data = await readJson(res);
  if (!res.ok || !data || data.success !== true || !data.certificate) {
    throw new Error(messageFrom(data, 'Failed to issue the certificate.'));
  }
  return {
    certificate: data.certificate as PaidCertificateIssued,
    alreadyIssued: data.alreadyIssued === true,
  };
}

export async function fetchCertificatePdf(token: string): Promise<Blob> {
  let res: Response;
  try {
    res = await fetch('/api/paid/certificate/pdf', {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    throw new Error('Network error — the certificate PDF could not be downloaded.');
  }
  if (!res.ok) {
    const data = await readJson(res);
    throw new Error(messageFrom(data, 'Failed to download the certificate PDF.'));
  }
  return res.blob();
}

export async function fetchVerifyCertificate(
  verifyId: string
): Promise<FetchVerifyCertificateResult> {
  let res: Response;
  try {
    res = await fetch(`/api/verify/${encodeURIComponent(verifyId)}`);
  } catch {
    return { kind: 'error', message: 'Network error — this certificate could not be checked.' };
  }
  const data = await readJson(res);
  if (res.status === 404) return { kind: 'not-found' };
  if (!res.ok || !data || data.success !== true || !data.certificate) {
    return { kind: 'error', message: messageFrom(data, 'Failed to check this certificate.') };
  }
  const cert = data.certificate as Record<string, unknown>;
  return {
    kind: 'ok',
    view: {
      displayName: typeof cert.displayName === 'string' ? cert.displayName : '',
      courseTitle: typeof cert.courseTitle === 'string' ? cert.courseTitle : '',
      issuedDate: typeof cert.issuedDate === 'string' ? cert.issuedDate : '',
    },
    disclaimer: typeof data.disclaimer === 'string' ? data.disclaimer : '',
  };
}

/* --------------------- Payments (T2 wiring) --------------------- */
// The buy flow: the server creates the sale + Razorpay order, the
// browser pays on Razorpay's own checkout, and the server's signed
// webhook — never this client — grants access. These helpers only move
// the payloads; the Key ID they carry is Razorpay's publishable key.

export interface PaymentsStatus {
  configured: boolean;
  keyId: string | null;
}

export interface CheckoutSession {
  keyId: string;
  orderId: string;
  amount: number; // paise
  currency: string;
  productId: string;
  productTitle: string;
  priceLabel: string;
}

export type CreateCheckoutResult =
  | { kind: 'ok'; session: CheckoutSession }
  | { kind: 'not-configured'; message: string }
  | { kind: 'already-entitled'; message: string }
  | { kind: 'unauthenticated' }
  | { kind: 'error'; message: string };

export async function fetchPaymentsStatus(): Promise<PaymentsStatus> {
  const res = await fetch('/api/paid/payments/status');
  const data = await readJson(res);
  if (!res.ok || !data || data.success !== true || !data.payments) {
    throw new Error(messageFrom(data, 'Failed to read the payments status.'));
  }
  const payments = data.payments as Record<string, unknown>;
  return {
    configured: payments.configured === true,
    keyId: typeof payments.keyId === 'string' ? payments.keyId : null,
  };
}

export async function createCheckoutSession(
  token: string | null
): Promise<CreateCheckoutResult> {
  if (!token) return { kind: 'unauthenticated' };
  let res: Response;
  try {
    res = await fetch('/api/paid/checkout', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
  } catch {
    return { kind: 'error', message: 'Network error — the checkout could not be started.' };
  }
  const data = await readJson(res);
  if (res.status === 401) return { kind: 'unauthenticated' };
  if (res.status === 503 && data && data.error === 'PAYMENTS_NOT_CONFIGURED') {
    return {
      kind: 'not-configured',
      message: messageFrom(data, 'Online payment is not set up yet, so enrolment is still closed.'),
    };
  }
  if (res.status === 409 && data && data.error === 'ALREADY_ENTITLED') {
    return {
      kind: 'already-entitled',
      message: messageFrom(data, 'You already own this course.'),
    };
  }
  if (!res.ok || !data || data.success !== true || !data.checkout) {
    return { kind: 'error', message: messageFrom(data, 'Failed to start the checkout.') };
  }
  const checkout = data.checkout as Record<string, unknown>;
  return {
    kind: 'ok',
    session: {
      keyId: String(checkout.keyId || ''),
      orderId: String(checkout.orderId || ''),
      amount: typeof checkout.amount === 'number' ? checkout.amount : 0,
      currency: String(checkout.currency || 'INR'),
      productId: String(checkout.productId || ''),
      productTitle: String(checkout.productTitle || ''),
      priceLabel: String(checkout.priceLabel || ''),
    },
  };
}

export interface CheckoutVerifyResult {
  verified: boolean;
  saleStatus: string;
  entitled: boolean;
}

/**
 * Ask the server to verify the checkout handler's signature (it checks
 * the HMAC server-side and reports the sale's status). A failure here
 * never means access — the webhook decides that; this only lets the UI
 * confirm the payment honestly while the unlock lands.
 */
export async function verifyCheckoutPayment(
  token: string,
  params: { orderId: string; paymentId: string; signature: string }
): Promise<CheckoutVerifyResult> {
  const res = await fetch('/api/paid/checkout/verify', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });
  const data = await readJson(res);
  if (!res.ok || !data || data.success !== true) {
    throw new Error(messageFrom(data, 'The payment confirmation could not be verified.'));
  }
  return {
    verified: data.verified === true,
    saleStatus: typeof data.saleStatus === 'string' ? data.saleStatus : 'unknown',
    entitled: data.entitled === true,
  };
}

export async function fetchPaidNotesPdf(token: string): Promise<Blob> {
  let res: Response;
  try {
    res = await fetch('/api/paid/notes/pdf', {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    throw new Error('Network error — the course notes PDF could not be downloaded.');
  }
  if (!res.ok) {
    const data = await readJson(res);
    throw new Error(messageFrom(data, 'Failed to download the course notes PDF.'));
  }
  return res.blob();
}
