import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Lock,
  LogIn,
  RefreshCw,
  Rocket,
} from 'lucide-react';
import { getAuthIdToken, type User } from '../../lib/firebase';
import {
  createCheckoutSession,
  fetchCertificateStatus,
  fetchMyEntitlements,
  fetchPaidCatalog,
  fetchPaidLesson,
  fetchPaidNotesPdf,
  fetchPaymentsStatus,
  postLessonComplete,
  verifyCheckoutPayment,
  type PaidCatalog,
  type PaidCatalogLesson,
  type PaidCertificateStatus,
  type PaidLessonFull,
  type PaymentsStatus,
} from './paidApi';
import { openRazorpayCheckout } from './razorpayCheckout';
import { PaidLessonView } from './PaidLessonView';
import { PaidExamPackSection } from './PaidExamPack';
import { PaidCertificatePanel } from './PaidCertificatePanel';

type SelectedLesson =
  | { catalogLesson: PaidCatalogLesson; status: 'loading' }
  | { catalogLesson: PaidCatalogLesson; status: 'ok'; access: 'preview' | 'entitled'; lesson: PaidLessonFull }
  | { catalogLesson: PaidCatalogLesson; status: 'locked'; message?: string }
  | { catalogLesson: PaidCatalogLesson; status: 'signin' }
  | { catalogLesson: PaidCatalogLesson; status: 'error'; message: string };

const backButtonClass =
  'px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors';

export const PaidCourseSection: React.FC<{
  currentUser: User | null;
  onSignIn: () => void;
}> = ({ currentUser, onSignIn }) => {
  const [catalog, setCatalog] = useState<PaidCatalog | null>(null);
  const [catalogFailed, setCatalogFailed] = useState(false);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [entitled, setEntitled] = useState(false);
  const [notesBusy, setNotesBusy] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [selected, setSelected] = useState<SelectedLesson | null>(null);
  const [certStatus, setCertStatus] = useState<PaidCertificateStatus | null>(null);
  const fetchSeqRef = useRef(0);
  // T2 buy flow: the server's payments status decides whether the enrol
  // button is a real checkout or the honest "opens soon" state. A failed
  // status load fails CLOSED (treated as not configured).
  const [paymentsStatus, setPaymentsStatus] = useState<PaymentsStatus | null>(null);
  const [buyPhase, setBuyPhase] = useState<'idle' | 'starting' | 'open' | 'confirming'>('idle');
  const [buyNote, setBuyNote] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchPaymentsStatus()
      .then((s) => {
        if (!cancelled) setPaymentsStatus(s);
      })
      .catch(() => {
        if (!cancelled) setPaymentsStatus({ configured: false, keyId: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Certificate progress for the signed-in user (works for any signed-in
  // user; an unentitled account simply gets the zero state). Load failures
  // leave certStatus null — the panel shows its retry copy in that case.
  const loadCertificateStatus = useCallback(async () => {
    if (!currentUser || !catalog) return;
    const token = await getAuthIdToken();
    if (!token) return;
    const result = await fetchCertificateStatus(token);
    if (result.kind === 'ok') setCertStatus(result.status);
  }, [currentUser, catalog]);

  useEffect(() => {
    void loadCertificateStatus();
  }, [loadCertificateStatus]);

  const refreshCertificateStatus = useCallback(() => {
    void loadCertificateStatus();
  }, [loadCertificateStatus]);

  const completedIds = useMemo(
    () => new Set(certStatus?.completedLessonIds ?? []),
    [certStatus]
  );

  const markLessonComplete = async (lessonId: string) => {
    const token = await getAuthIdToken();
    if (!token) throw new Error('Please sign in again to record this lesson.');
    await postLessonComplete(token, lessonId);
    refreshCertificateStatus();
  };

  // Load the public catalog (syllabus metadata only — no lesson bodies).
  useEffect(() => {
    let cancelled = false;
    setCatalogFailed(false);
    fetchPaidCatalog()
      .then((c) => {
        if (!cancelled) setCatalog(c);
      })
      .catch(() => {
        if (!cancelled) setCatalogFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [catalogAttempt]);

  // Load the signed-in user's entitlements and derive enrolment from the
  // catalog's product id (never hardcoded). The loader is shared with the
  // post-payment poll in confirmPayment below.
  const loadEntitlements = useCallback(async (): Promise<boolean> => {
    if (!currentUser || !catalog) return false;
    try {
      const token = await getAuthIdToken();
      if (!token) return false;
      const records = await fetchMyEntitlements(token);
      return records.some((r) => r.productId === catalog.product.id && r.status === 'active');
    } catch {
      return false;
    }
  }, [currentUser, catalog]);

  useEffect(() => {
    let cancelled = false;
    if (!currentUser || !catalog) {
      setEntitled(false);
      return;
    }
    (async () => {
      const active = await loadEntitlements();
      if (!cancelled) setEntitled(active);
    })();
    return () => {
      cancelled = true;
    };
  }, [currentUser, catalog, loadEntitlements]);

  const openLesson = (catalogLesson: PaidCatalogLesson) => {
    const seq = ++fetchSeqRef.current;
    if (!entitled && !catalogLesson.isPreview) {
      // Locked lesson: show the lock panel without fetching the body.
      setSelected({ catalogLesson, status: 'locked' });
      return;
    }
    if (!currentUser) {
      // The preview is served only to signed-in users (the API requires
      // sign-in), so a signed-out click gets the sign-in prompt panel.
      setSelected({ catalogLesson, status: 'signin' });
      return;
    }
    setSelected({ catalogLesson, status: 'loading' });
    (async () => {
      const token = await getAuthIdToken();
      const result = await fetchPaidLesson(catalogLesson.id, token);
      if (fetchSeqRef.current !== seq) return;
      if (result.kind === 'ok') {
        setSelected({ catalogLesson, status: 'ok', access: result.access, lesson: result.lesson });
      } else if (result.kind === 'locked') {
        setSelected({ catalogLesson, status: 'locked', message: result.message });
      } else if (result.kind === 'unauthenticated') {
        setSelected({ catalogLesson, status: 'signin' });
      } else {
        setSelected({ catalogLesson, status: 'error', message: result.message });
      }
    })();
  };

  const backToSyllabus = () => {
    fetchSeqRef.current += 1;
    setSelected(null);
  };

  const downloadNotesPdf = async () => {
    setNotesError(null);
    setNotesBusy(true);
    try {
      const token = await getAuthIdToken();
      if (!token) throw new Error('Please sign in again to download the course notes PDF.');
      const blob = await fetchPaidNotesPdf(token);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'eem-paid-course-notes.pdf';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setNotesError(
        err instanceof Error ? err.message : 'Failed to download the course notes PDF.'
      );
    } finally {
      setNotesBusy(false);
    }
  };

  // T2 — after Razorpay reports success: verify the handler signature
  // with the server, then poll entitlements. The signed WEBHOOK is what
  // grants access (never this client); the poll just notices the unlock
  // when it lands, usually within moments.
  const confirmPayment = async (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => {
    setBuyPhase('confirming');
    setBuyNote('Payment received — confirming it with the server…');
    let verified = false;
    try {
      const token = await getAuthIdToken();
      if (token) {
        const result = await verifyCheckoutPayment(token, {
          orderId: response.razorpay_order_id,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        });
        verified = result.verified;
        if (result.entitled) {
          setEntitled(true);
          setBuyPhase('idle');
          setBuyNote(null);
          return;
        }
      }
    } catch {
      verified = false;
    }
    setBuyNote(
      verified
        ? 'Payment confirmed by Razorpay. Your course unlocks automatically within a few moments — this page updates itself when it does.'
        : 'Payment is being confirmed on the server. If it went through, your course unlocks automatically within a few moments — this page updates itself when it does.'
    );
    for (let i = 0; i < 10; i += 1) {
      const active = await loadEntitlements();
      if (active) {
        setEntitled(true);
        setBuyPhase('idle');
        setBuyNote(null);
        return;
      }
      await new Promise((r) => setTimeout(r, 3000));
    }
    setBuyPhase('idle');
  };

  // T2 — start the buy flow: the server creates the sale + Razorpay
  // order, then Razorpay's own checkout modal takes the payment.
  const startBuy = async () => {
    if (buyPhase !== 'idle') return;
    setBuyNote(null);
    setBuyPhase('starting');
    try {
      const token = await getAuthIdToken();
      const result = await createCheckoutSession(token);
      if (result.kind === 'unauthenticated') {
        setBuyPhase('idle');
        setBuyNote('Please sign in again to enrol.');
        return;
      }
      if (result.kind === 'not-configured') {
        // The server says payments are off — fall back to the honest
        // closed state rather than pretending a checkout exists.
        setPaymentsStatus({ configured: false, keyId: null });
        setBuyPhase('idle');
        setBuyNote(result.message);
        return;
      }
      if (result.kind === 'already-entitled') {
        setEntitled(true);
        setBuyPhase('idle');
        return;
      }
      if (result.kind === 'error') {
        setBuyPhase('idle');
        setBuyNote(result.message);
        return;
      }
      setBuyPhase('open');
      await openRazorpayCheckout(result.session, {
        prefillName: currentUser?.displayName || undefined,
        prefillEmail: currentUser?.email || undefined,
        onDismiss: () => {
          setBuyPhase('idle');
          setBuyNote('Checkout closed — no payment was taken. You can enrol whenever you are ready.');
        },
        onFailure: (message) => {
          setBuyPhase('idle');
          setBuyNote(message);
        },
        onSuccess: (response) => {
          void confirmPayment(response);
        },
      });
    } catch (err) {
      setBuyPhase('idle');
      setBuyNote(err instanceof Error ? err.message : 'The checkout could not be started.');
    }
  };

  const paymentsOpen = paymentsStatus?.configured === true;

  const renderBuyControls = (fullWidth: boolean) => {
    const widthClass = fullWidth ? 'w-full ' : '';
    if (!paymentsOpen) {
      // Payments not configured on the server: the honest closed state,
      // exactly as before T2 (no fake checkout).
      return (
        <div className="space-y-3">
          <button
            type="button"
            data-testid="paid-enrol-button"
            disabled
            className={`${widthClass}px-5 py-2.5 min-h-[44px] rounded-xl bg-slate-800 text-slate-400 font-bold text-sm cursor-not-allowed`}
          >
            Enrolment opens soon
          </button>
          {buyNote && <p className="text-sm text-slate-300 leading-relaxed">{buyNote}</p>}
        </div>
      );
    }
    const busy = buyPhase !== 'idle';
    return (
      <div className="space-y-3">
        <button
          type="button"
          data-testid="paid-enrol-button"
          onClick={() => void startBuy()}
          disabled={busy}
          className={`${widthClass}px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-400 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors`}
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>
            {buyPhase === 'starting'
              ? 'Starting checkout…'
              : buyPhase === 'open'
                ? 'Complete your payment in the Razorpay window…'
                : buyPhase === 'confirming'
                  ? 'Confirming your payment…'
                  : `Enrol now — ${catalog?.product.priceLabel ?? ''}`}
          </span>
        </button>
        {buyNote && <p className="text-sm text-slate-300 leading-relaxed">{buyNote}</p>}
      </div>
    );
  };

  const enrolmentHonesty = catalog ? (
    paymentsOpen ? (
      <p className="text-sm text-slate-300 leading-relaxed">
        Enrolment is open. Pay securely on Razorpay&apos;s own checkout — UPI, cards and
        netbanking — at {catalog.product.priceLabel}. Your course unlocks automatically the
        moment Razorpay confirms your payment.
      </p>
    ) : (
      <p className="text-sm text-slate-300 leading-relaxed">
        Enrolment is not open yet because online payment (Razorpay) is still being set up. When it
        opens, the enrolment button will go to checkout at {catalog.product.priceLabel}. There is no
        checkout until then.
      </p>
    )
  ) : null;

  /* --------------------------- LESSON VIEW --------------------------- */
  if (selected) {
    const { catalogLesson } = selected;
    return (
      <div className="space-y-6 sm:space-y-8 pb-12" id="paid-course-section">
        <button type="button" onClick={backToSyllabus} className={backButtonClass}>
          <ArrowLeft className="w-4 h-4" />
          <span>Back to course syllabus</span>
        </button>

        {selected.status === 'loading' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 text-center space-y-4">
            <Loader2 className="w-8 h-8 text-amber-400 mx-auto animate-spin" />
            <p className="text-sm text-slate-300">Loading this lesson…</p>
          </div>
        )}

        {selected.status === 'ok' && (
          <PaidLessonView
            lesson={selected.lesson}
            access={selected.access}
            isComplete={completedIds.has(selected.catalogLesson.id)}
            onMarkComplete={
              selected.access === 'entitled'
                ? () => markLessonComplete(selected.catalogLesson.id)
                : undefined
            }
          />
        )}

        {selected.status === 'locked' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-4 text-center">
            <Lock className="w-8 h-8 text-amber-400 mx-auto" />
            <h1 className="text-2xl font-bold font-serif text-white">{catalogLesson.title}</h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
              {catalogLesson.description}
            </p>
            <p className="text-sm text-slate-300 max-w-2xl mx-auto">
              {selected.message ||
                'This lesson is part of the paid course and is locked on your account.'}
            </p>
            <div className="max-w-2xl mx-auto text-left space-y-3">
              {enrolmentHonesty}
              {!entitled && catalog &&
                (currentUser ? (
                  renderBuyControls(true)
                ) : (
                  // Signed out: the pre-T2 panel exactly — the disabled
                  // enrol button plus the sign-in button below (buying
                  // requires an account; the smoke gate pins this state).
                  <button
                    type="button"
                    data-testid="paid-enrol-button"
                    disabled
                    className="w-full px-5 py-2.5 min-h-[44px] rounded-xl bg-slate-800 text-slate-400 font-bold text-sm cursor-not-allowed"
                  >
                    Enrolment opens soon
                  </button>
                ))}
              {!currentUser && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="w-full px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign in</span>
                </button>
              )}
            </div>
          </div>
        )}

        {selected.status === 'signin' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-4 text-center">
            <LogIn className="w-8 h-8 text-amber-400 mx-auto" />
            <h1 className="text-2xl font-bold font-serif text-white">{catalogLesson.title}</h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
              {catalogLesson.description}
            </p>
            <p className="text-sm text-slate-300 max-w-2xl mx-auto">
              Please sign in to read the free preview — the preview is served only to signed-in
              users.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign in</span>
            </button>
          </div>
        )}

        {selected.status === 'error' && (
          <div className="bg-slate-900 border border-red-500/30 rounded-3xl p-6 sm:p-10 text-center space-y-4">
            <AlertTriangle className="w-8 h-8 text-red-400 mx-auto" />
            <h1 className="text-2xl font-bold font-serif text-white">Could not load this lesson</h1>
            <p className="text-sm text-slate-300 max-w-md mx-auto">{selected.message}</p>
            <button
              type="button"
              onClick={() => openLesson(catalogLesson)}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  /* ------------------------- CATALOG LOAD STATES ------------------------ */
  if (catalogFailed && !catalog) {
    return (
      <div className="space-y-6 sm:space-y-8 pb-12" id="paid-course-section">
        <div className="bg-slate-900 border border-red-500/30 rounded-3xl p-6 sm:p-10 text-center space-y-4">
          <AlertTriangle className="w-8 h-8 text-red-400 mx-auto" />
          <h1 className="text-2xl font-bold font-serif text-white">Could not load the paid course</h1>
          <p className="text-sm text-slate-300 max-w-md mx-auto">
            The course syllabus failed to load. Check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => setCatalogAttempt((a) => a + 1)}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  if (!catalog) {
    return (
      <div className="space-y-6 sm:space-y-8 pb-12" id="paid-course-section">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 text-center space-y-4">
          <Loader2 className="w-8 h-8 text-amber-400 mx-auto animate-spin" />
          <p className="text-sm text-slate-300">Loading the paid course syllabus…</p>
        </div>
      </div>
    );
  }

  const includedItems: { label: string; note?: string; status: string }[] = [
    {
      label: `${catalog.totalLessons} lessons in ${catalog.modules.length} modules`,
      status: 'Included',
    },
    {
      label: `Exam Pack — ${catalog.examPack.vivaPairs} viva Q&A · ${catalog.examPack.mcqQuestions} MCQ · ${catalog.examPack.mocks} mock tests`,
      status: 'Included',
    },
    {
      label: 'Certificate of completion — not an accredited qualification',
      status: 'Included',
    },
    {
      label: `Paid notes PDF — revision notes for all ${catalog.notes.lessonCount} lessons`,
      status: 'Included',
    },
  ];

  /* ------------------------------ COURSE PAGE ------------------------------ */
  return (
    <div className="space-y-6 sm:space-y-8 pb-12" id="paid-course-section">
      {/* HERO */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/10 to-slate-900 border border-slate-800 border-t-2 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-4" style={{ borderTopColor: 'var(--signal-paidcourse, #facc15)' }}>
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 min-h-[32px] rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-mono font-bold uppercase tracking-wider">
            <Rocket className="w-3.5 h-3.5" />
            <span>Paid Course</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight">
            {catalog.product.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            The paid course that builds on the free Arduino lessons: the circuit design
            underneath the projects, then advanced guided builds. Every circuit was
            simulation-tested before publication — results are simulated/computed, never
            bench-verified.
          </p>
          <p className="text-base sm:text-lg font-bold text-amber-300">{catalog.product.priceLabel}</p>
        </div>

        <div className="space-y-2 max-w-3xl">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            What&apos;s included
          </h2>
          <ul className="space-y-2">
            {includedItems.map((item) => (
              <li
                key={item.label}
                className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3"
              >
                <span className="text-sm text-slate-200">{item.label}</span>
                <span
                  className={`px-2 py-0.5 text-[11px] font-bold rounded-full border ${
                    item.status === 'Included'
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {item.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ENROLMENT PANEL */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <h2 className="text-lg sm:text-xl font-bold font-serif text-white">Enrolment</h2>
        {entitled ? (
          <p className="text-sm sm:text-base text-emerald-300 inline-flex items-start gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <span>You own this course — every lesson below is open.</span>
          </p>
        ) : currentUser ? (
          <div className="space-y-3">
            {enrolmentHonesty}
            {renderBuyControls(false)}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-slate-300 leading-relaxed">
              Sign in to read the free preview lesson and to see your enrolment status.
            </p>
            <button
              type="button"
              data-testid="paid-enrol-button"
              onClick={onSignIn}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign in</span>
            </button>
          </div>
        )}
      </div>

      {/* SYLLABUS */}
      <div className="space-y-8">
        {catalog.modules.map((module) => (
          <section key={module.id} className="space-y-3">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-bold font-serif text-white tracking-tight">
                {module.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
                {module.description}
              </p>
            </div>
            <div className="grid gap-3">
              {module.lessons.map((lesson) => {
                const isOpen = entitled;
                const isCompleted = entitled && completedIds.has(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => openLesson(lesson)}
                    className="w-full text-left bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 sm:p-5 space-y-2 shadow-sm transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {lesson.title}
                      </h3>
                      {isCompleted ? (
                        <CheckCircle2
                          data-testid="paid-lesson-completed-tick"
                          className="w-5 h-5 text-emerald-400 shrink-0"
                        />
                      ) : isOpen ? (
                        <BookOpen className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : lesson.isPreview ? (
                        <span
                          data-testid="paid-preview-badge"
                          className="shrink-0 px-2 py-0.5 text-[11px] font-bold bg-amber-500/10 border border-amber-500/40 text-amber-300 rounded-full"
                        >
                          Free preview
                        </span>
                      ) : (
                        <Lock data-testid="paid-lesson-lock" className="w-5 h-5 text-slate-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {lesson.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {typeof lesson.estimatedMinutes === 'number' && (
                        <span className="px-2 py-0.5 text-[11px] font-bold bg-slate-800 border border-slate-700 rounded-full text-slate-300 inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {lesson.estimatedMinutes} min
                        </span>
                      )}
                      {isOpen && (
                        <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wide">
                          Open
                        </span>
                      )}
                      {isCompleted && (
                        <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wide">
                          Completed
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* COURSE NOTES PDF */}
      <section data-testid="paid-notes-section" className="space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-white inline-flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-400" />
              Course notes (PDF)
            </h2>
            {!entitled && (
              <span
                data-testid="paid-notes-lock"
                className="shrink-0 px-2.5 py-1 text-[11px] font-bold bg-slate-800 border border-slate-700 rounded-full text-slate-300 inline-flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                Locked
              </span>
            )}
          </div>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Revision notes for all {catalog.notes.lessonCount} lessons: key definitions,
            formulas &amp; worked values, wiring summaries and sketch listings for every
            lesson.
          </p>
          {entitled ? (
            <div className="space-y-2">
              <button
                type="button"
                data-testid="paid-notes-download"
                onClick={downloadNotesPdf}
                disabled={notesBusy}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                {notesBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>{notesBusy ? 'Preparing PDF…' : 'Download course notes PDF'}</span>
              </button>
              {notesError && (
                <p className="text-sm text-red-300 inline-flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{notesError}</span>
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-slate-300 leading-relaxed">
                Included with the paid course — enrol to download.
              </p>
              {!currentUser && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign in</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* CERTIFICATE */}
      <PaidCertificatePanel
        currentUser={currentUser}
        entitled={entitled}
        onSignIn={onSignIn}
        status={certStatus}
        onRefreshStatus={refreshCertificateStatus}
      />

      {/* EXAM PACK */}
      <PaidExamPackSection
        entitled={entitled}
        currentUser={currentUser}
        onSignIn={onSignIn}
        meta={catalog.examPack}
      />
    </div>
  );
};

export default PaidCourseSection;
