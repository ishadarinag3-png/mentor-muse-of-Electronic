import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  GraduationCap,
  HelpCircle,
  Layers,
  ListChecks,
  Loader2,
  Lock,
  LogIn,
  RefreshCw,
  RotateCcw,
  Timer,
  XCircle,
} from 'lucide-react';
import { getAuthIdToken, type User } from '../../lib/firebase';
import {
  fetchExamPack,
  fetchExamPackPdf,
  postMockResult,
  type ExamPackFull,
  type ExamPackMetadata,
  type PaidMcqQuestion,
  type PaidMockComposition,
  type PaidVivaQuestion,
} from './paidApi';

// Exam Pack section of the paid course tab. The public catalog carries
// only metadata (counts, set titles, mock compositions); the questions
// and answers themselves are fetched from /api/paid/exampack, which
// serves them to entitled users only. Nothing here is fetched while the
// learner is locked out, and practise answers live in memory only. A
// submitted timed MCQ mock's score is recorded on the account (POST
// /api/paid/progress/mock) toward the certificate's mock-pass requirement;
// viva mocks are self-checked and stay unrecorded.

const backButtonClass =
  'px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors';

const primaryButtonClass =
  'px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors';

const secondaryButtonClass =
  'px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors';

const navButtonClass =
  'px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function shuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function mockTotalQuestions(mock: PaidMockComposition): number {
  return mock.draws.reduce((n, d) => n + d.count, 0);
}

type PackView =
  | { kind: 'home' }
  | { kind: 'viva-flash'; setId: string }
  | { kind: 'viva-read'; setId: string }
  | { kind: 'mcq-practise'; setId: string }
  | { kind: 'mock-mcq'; mockId: string }
  | { kind: 'mock-viva'; mockId: string };

type LoadState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'signin' }
  | { status: 'locked'; message: string; meta: ExamPackMetadata }
  | { status: 'loaded'; pack: ExamPackFull };

interface MockMcqItem {
  question: PaidMcqQuestion;
  setTitle: string;
}

interface MockVivaItem {
  pair: PaidVivaQuestion;
  setTitle: string;
}

export const PaidExamPackSection: React.FC<{
  entitled: boolean;
  currentUser: User | null;
  onSignIn: () => void;
  meta: ExamPackMetadata;
}> = ({ entitled, currentUser, onSignIn, meta }) => {
  const [load, setLoad] = useState<LoadState>({ status: 'idle' });
  const [view, setView] = useState<PackView>({ kind: 'home' });

  // Viva flashcard state.
  const [vivaIndex, setVivaIndex] = useState(0);
  const [vivaRevealed, setVivaRevealed] = useState(false);

  // MCQ practise state (in memory only — nothing is recorded).
  const [practiseIndex, setPractiseIndex] = useState(0);
  const [practiseAnswers, setPractiseAnswers] = useState<Record<string, number>>({});
  const [practiseShowHint, setPractiseShowHint] = useState(false);

  // Mock runs.
  const [mockMcqItems, setMockMcqItems] = useState<MockMcqItem[] | null>(null);
  const [mockMcqAnswers, setMockMcqAnswers] = useState<Record<number, number>>({});
  const [mockIndex, setMockIndex] = useState(0);
  const [mockSubmitted, setMockSubmitted] = useState(false);
  // Timed MCQ mock results are recorded on the account (certificate
  // progress); practise answers and viva mocks stay unrecorded.
  const [mockRecordStatus, setMockRecordStatus] = useState<
    'idle' | 'recording' | 'recorded' | 'failed'
  >('idle');
  const mockRunCounterRef = useRef(0);
  const postedMockRunRef = useRef<string | null>(null);
  const [mockVivaItems, setMockVivaItems] = useState<MockVivaItem[] | null>(null);
  const [mockVivaIndex, setMockVivaIndex] = useState(0);
  const [mockVivaRevealed, setMockVivaRevealed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  // PDF download state.
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const pack = load.status === 'loaded' ? load.pack : null;
  const displayMeta = load.status === 'locked' ? load.meta : meta;
  const isLocked = !entitled || load.status === 'locked';

  // A fresh practise question always starts with the hint hidden.
  useEffect(() => {
    setPractiseShowHint(false);
  }, [practiseIndex, view]);

  // A fresh flashcard always starts unrevealed.
  useEffect(() => {
    setVivaRevealed(false);
  }, [vivaIndex, view]);

  useEffect(() => {
    setMockVivaRevealed(false);
  }, [mockVivaIndex, view]);

  // Mock countdown. Runs only while a mock view is open (and, for MCQ,
  // until it is submitted); leaving the view clears the interval, which
  // abandons the run.
  const timerActive =
    (view.kind === 'mock-mcq' && mockMcqItems !== null && !mockSubmitted) ||
    (view.kind === 'mock-viva' && mockVivaItems !== null);
  useEffect(() => {
    if (!timerActive) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive]);

  // An MCQ mock auto-submits when its time runs out.
  useEffect(() => {
    if (view.kind === 'mock-mcq' && mockMcqItems !== null && !mockSubmitted && secondsLeft === 0) {
      setMockSubmitted(true);
    }
  }, [view.kind, mockMcqItems, mockSubmitted, secondsLeft]);

  // Record a submitted timed MCQ mock exactly once per run. The score is
  // computed exactly as the result view computes it; the server stores it
  // as client-reported (there is no server re-grading by design).
  useEffect(() => {
    if (!mockSubmitted || view.kind !== 'mock-mcq' || mockMcqItems === null) return;
    const runKey = `${view.mockId}#${mockRunCounterRef.current}`;
    if (postedMockRunRef.current === runKey) return;
    postedMockRunRef.current = runKey;
    const total = mockMcqItems.length;
    if (total === 0) return;
    const score = mockMcqItems.reduce(
      (n, item, i) => n + (mockMcqAnswers[i] === item.question.correctIndex ? 1 : 0),
      0
    );
    const percent = Math.round((score / total) * 100);
    const mockId = view.mockId;
    setMockRecordStatus('recording');
    (async () => {
      try {
        const token = await getAuthIdToken();
        if (!token) throw new Error('No sign-in token available.');
        await postMockResult(token, mockId, percent);
        setMockRecordStatus('recorded');
      } catch {
        setMockRecordStatus('failed');
      }
    })();
  }, [mockSubmitted, view, mockMcqItems, mockMcqAnswers]);

  const openPack = async () => {
    setLoad({ status: 'loading' });
    const token = await getAuthIdToken();
    const result = await fetchExamPack(token);
    if (result.kind === 'ok') {
      setLoad({ status: 'loaded', pack: result.pack });
      setView({ kind: 'home' });
    } else if (result.kind === 'locked') {
      setLoad({ status: 'locked', message: result.message, meta: result.meta });
    } else if (result.kind === 'unauthenticated') {
      setLoad({ status: 'signin' });
    } else {
      setLoad({ status: 'error', message: result.message });
    }
  };

  const backHome = () => {
    setView({ kind: 'home' });
    setMockMcqItems(null);
    setMockVivaItems(null);
    setMockSubmitted(false);
    setMockRecordStatus('idle');
    postedMockRunRef.current = null;
  };

  const openVivaFlash = (setId: string) => {
    setView({ kind: 'viva-flash', setId });
    setVivaIndex(0);
    setVivaRevealed(false);
  };

  const openVivaRead = (setId: string) => {
    setView({ kind: 'viva-read', setId });
  };

  const openPractise = (setId: string) => {
    setView({ kind: 'mcq-practise', setId });
    setPractiseIndex(0);
    setPractiseAnswers({});
    setPractiseShowHint(false);
  };

  const startMockMcq = (mock: PaidMockComposition) => {
    if (!pack) return;
    const items: MockMcqItem[] = [];
    for (const draw of mock.draws) {
      const set = pack.mcqSets.find((s) => s.id === draw.setId);
      if (!set) continue;
      for (const question of shuffle(set.questions).slice(0, draw.count)) {
        items.push({ question, setTitle: set.title });
      }
    }
    setMockMcqItems(items);
    setMockMcqAnswers({});
    setMockIndex(0);
    setMockSubmitted(false);
    setMockRecordStatus('idle');
    mockRunCounterRef.current += 1;
    postedMockRunRef.current = null;
    setSecondsLeft(mock.timeLimitMinutes * 60);
    setView({ kind: 'mock-mcq', mockId: mock.id });
  };

  const startMockViva = (mock: PaidMockComposition) => {
    if (!pack) return;
    const items: MockVivaItem[] = [];
    for (const draw of mock.draws) {
      const set = pack.vivaSets.find((s) => s.id === draw.setId);
      if (!set) continue;
      for (const pair of shuffle(set.questions).slice(0, draw.count)) {
        items.push({ pair, setTitle: set.title });
      }
    }
    setMockVivaItems(items);
    setMockVivaIndex(0);
    setMockVivaRevealed(false);
    setSecondsLeft(mock.timeLimitMinutes * 60);
    setView({ kind: 'mock-viva', mockId: mock.id });
  };

  const downloadPdf = async () => {
    setPdfError(null);
    setPdfBusy(true);
    try {
      const token = await getAuthIdToken();
      if (!token) throw new Error('Please sign in again to download the Exam Pack PDF.');
      const blob = await fetchExamPackPdf(token);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'eem-exam-pack.pdf';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setPdfError(
        err instanceof Error ? err.message : 'Failed to download the Exam Pack PDF.'
      );
    } finally {
      setPdfBusy(false);
    }
  };

  const backToExamPackButton = (
    <button type="button" onClick={backHome} className={backButtonClass}>
      <ArrowLeft className="w-4 h-4" />
      <span>Back to Exam Pack</span>
    </button>
  );

  /* --------------------------- VIVA FLASHCARDS --------------------------- */
  const renderVivaFlash = (setId: string) => {
    const set = pack?.vivaSets.find((s) => s.id === setId);
    if (!set || set.questions.length === 0) return null;
    const total = set.questions.length;
    const idx = Math.min(vivaIndex, total - 1);
    const item = set.questions[idx];
    return (
      <div className="space-y-6">
        {backToExamPackButton}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Viva flashcard {idx + 1} of {total}
            </span>
            <span className="px-2 py-0.5 text-[11px] font-bold bg-slate-800 border border-slate-700 rounded-full text-slate-300">
              Self-test
            </span>
          </div>
          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-bold font-serif text-white tracking-tight">
              Viva — {set.title}
            </h3>
            <p className="text-xs text-slate-400">
              Say your answer aloud first — then reveal the model answer and compare.
            </p>
          </div>
          <p className="text-lg sm:text-xl font-medium text-white leading-relaxed">{item.question}</p>
          {!vivaRevealed ? (
            <button
              type="button"
              onClick={() => setVivaRevealed(true)}
              className={`${primaryButtonClass} w-full`}
            >
              <Eye className="w-4 h-4" />
              <span>Show answer</span>
            </button>
          ) : (
            <div className="p-4 sm:p-5 rounded-xl bg-slate-950/70 border border-amber-500/30 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Model answer
              </p>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{item.answer}</p>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setVivaIndex((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className={navButtonClass}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <span className="text-xs text-slate-400">
              {idx + 1} / {total}
            </span>
            <button
              type="button"
              onClick={() => setVivaIndex((i) => Math.min(total - 1, i + 1))}
              disabled={idx === total - 1}
              className={navButtonClass}
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => openVivaRead(set.id)} className={secondaryButtonClass}>
            <BookOpen className="w-4 h-4" />
            <span>Read all Q&amp;A instead</span>
          </button>
          <button type="button" onClick={backHome} className={secondaryButtonClass}>
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Exam Pack</span>
          </button>
        </div>
      </div>
    );
  };

  /* ------------------------------ VIVA READ ------------------------------ */
  const renderVivaRead = (setId: string) => {
    const set = pack?.vivaSets.find((s) => s.id === setId);
    if (!set) return null;
    return (
      <div className="space-y-6">
        {backToExamPackButton}
        <div className="space-y-2">
          <h3 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
            Viva Questions — {set.title}
          </h3>
          <p className="text-sm text-slate-400">
            {set.questions.length} questions with model answers
          </p>
        </div>
        <div className="space-y-4">
          {set.questions.map((item, qIdx) => (
            <div
              key={item.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3 shadow-sm"
            >
              <p className="text-base sm:text-lg font-medium text-white">
                <span className="text-amber-300 font-bold mr-2">Q{qIdx + 1}.</span>
                {item.question}
              </p>
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-sm sm:text-base text-slate-300 leading-relaxed">
                {item.answer}
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => openVivaFlash(set.id)}
            className={primaryButtonClass}
          >
            <Layers className="w-4 h-4" />
            <span>Practise as flashcards</span>
          </button>
          <button type="button" onClick={backHome} className={secondaryButtonClass}>
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Exam Pack</span>
          </button>
        </div>
      </div>
    );
  };

  /* ---------------------------- MCQ PRACTISE ----------------------------- */
  const renderPractise = (setId: string) => {
    const set = pack?.mcqSets.find((s) => s.id === setId);
    if (!set || set.questions.length === 0) return null;
    const total = set.questions.length;
    const idx = Math.min(practiseIndex, total - 1);
    const q = set.questions[idx];
    const selected = practiseAnswers[q.id];
    const hasAnswered = selected !== undefined;
    const isCorrect = hasAnswered && selected === q.correctIndex;
    const isLast = idx === total - 1;
    const score = set.questions.reduce(
      (n, qq) => n + (practiseAnswers[qq.id] === qq.correctIndex ? 1 : 0),
      0
    );
    const answeredCount = set.questions.reduce(
      (n, qq) => n + (practiseAnswers[qq.id] !== undefined ? 1 : 0),
      0
    );

    const selectOption = (optIdx: number) => {
      // Once answered, the answer is locked (house study behaviour).
      if (practiseAnswers[q.id] !== undefined) return;
      setPractiseAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
    };

    const restartSet = () => {
      setPractiseAnswers({});
      setPractiseIndex(0);
      setPractiseShowHint(false);
    };

    return (
      <div className="space-y-6">
        {backToExamPackButton}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Question {idx + 1} of {total}
            </span>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[11px] font-bold bg-slate-800 border border-slate-700 rounded-full text-slate-300">
                {q.difficulty}
              </span>
              <span className="px-2 py-0.5 text-[11px] font-bold bg-amber-500/10 border border-amber-500/40 rounded-full text-amber-300">
                Score {score}
              </span>
            </div>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold font-serif text-white tracking-tight">
            {set.title}
          </h3>

          <p className="text-base sm:text-lg font-medium text-white">{q.question}</p>

          {q.hint && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setPractiseShowHint((v) => !v)}
                aria-expanded={practiseShowHint}
                className="text-xs font-semibold text-slate-400 hover:text-amber-300 inline-flex items-center gap-1 min-h-[44px] transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{practiseShowHint ? 'Hide Hint' : 'Show Hint'}</span>
              </button>
              {practiseShowHint && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs sm:text-sm text-amber-300">
                  <strong>Hint:</strong> {q.hint}
                </div>
              )}
            </div>
          )}

          <div className="space-y-2.5">
            {q.options.map((opt, optIdx) => {
              let optStyle = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700';
              if (hasAnswered) {
                if (optIdx === q.correctIndex) {
                  optStyle = 'bg-emerald-500/15 border-emerald-500 text-emerald-400 font-semibold';
                } else if (optIdx === selected) {
                  optStyle = 'bg-red-500/10 border-red-500 text-red-400';
                }
              }
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => selectOption(optIdx)}
                  aria-disabled={hasAnswered}
                  aria-label={`Option ${OPTION_LETTERS[optIdx] || optIdx + 1}`}
                  className={`w-full text-left p-4 min-h-[44px] rounded-xl border transition-all text-sm sm:text-base flex items-center justify-between gap-3 ${optStyle}`}
                >
                  <span>
                    <span className="font-mono font-bold mr-2">
                      {OPTION_LETTERS[optIdx] || optIdx + 1}.
                    </span>
                    {opt}
                  </span>
                  {hasAnswered && optIdx === q.correctIndex && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                  {hasAnswered && optIdx === selected && optIdx !== q.correctIndex && (
                    <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {hasAnswered && (
            <div
              className={`p-4 rounded-xl text-xs sm:text-sm ${
                isCorrect
                  ? 'bg-emerald-950/30 border border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-950/30 border border-amber-500/30 text-amber-300'
              }`}
            >
              <p className="font-bold mb-1">{isCorrect ? 'Correct' : 'Review'}</p>
              <p>{q.explanation}</p>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setPractiseIndex((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className={navButtonClass}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <span className="text-xs text-slate-400">
              {answeredCount} of {total} answered
            </span>
            <button
              type="button"
              onClick={() => setPractiseIndex((i) => Math.min(total - 1, i + 1))}
              disabled={isLast}
              className={navButtonClass}
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isLast ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
            <h4 className="text-lg sm:text-xl font-bold font-serif text-white">Session summary</h4>
            <p className="text-base text-slate-200">
              Session score: {score} of {total}
            </p>
            <p className="text-xs sm:text-sm text-slate-400">
              Practise answers are kept only while this view is open and are not saved to course
              progress.
            </p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={backHome} className={secondaryButtonClass}>
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Exam Pack</span>
              </button>
              <button type="button" onClick={restartSet} className={primaryButtonClass}>
                <RotateCcw className="w-4 h-4" />
                <span>Restart set</span>
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 px-1">
            Practise answers are kept only while this view is open and are not saved to course
            progress.
          </p>
        )}
      </div>
    );
  };

  /* ----------------------------- MOCK MCQ RUN ----------------------------- */
  const renderMockMcq = (mockId: string) => {
    const mock = pack?.mocks.find((m) => m.id === mockId);
    if (!mock || !mockMcqItems || mockMcqItems.length === 0) return null;
    const total = mockMcqItems.length;

    if (mockSubmitted) {
      const score = mockMcqItems.reduce(
        (n, item, i) => n + (mockMcqAnswers[i] === item.question.correctIndex ? 1 : 0),
        0
      );
      const percent = Math.round((score / total) * 100);
      const passed =
        typeof mock.passPercent === 'number' ? percent >= mock.passPercent : null;
      return (
        <div className="space-y-6">
          {backToExamPackButton}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
            <h3 className="text-xl sm:text-2xl font-bold font-serif text-white tracking-tight">
              Mock result — {mock.title}
            </h3>
            <p className="text-base sm:text-lg text-slate-200">
              You scored {score} of {total} ({percent}%)
            </p>
            {typeof mock.passPercent === 'number' && (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-slate-300">Pass mark: {mock.passPercent}%</span>
                <span
                  className={`px-3 py-1 text-xs font-bold rounded-full border ${
                    passed
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                      : 'bg-red-500/10 border-red-500/40 text-red-300'
                  }`}
                >
                  {passed ? 'PASS' : 'FAIL'}
                </span>
              </div>
            )}
            <p data-testid="mock-record-status" className="text-xs sm:text-sm text-slate-400">
              {mockRecordStatus === 'recording'
                ? 'Recording this result for your certificate progress…'
                : mockRecordStatus === 'recorded'
                  ? "This result has been recorded on your account — a pass counts toward your certificate's mock-test requirement."
                  : mockRecordStatus === 'failed'
                    ? 'This result could not be recorded (connection problem), so it is shown here only.'
                    : 'Mock results are recorded on your account for your certificate progress.'}
            </p>
          </div>

          <div className="space-y-4">
            {mockMcqItems.map((item, i) => {
              const q = item.question;
              const yours = mockMcqAnswers[i];
              const correct = yours === q.correctIndex;
              return (
                <div
                  key={`${q.id}-${i}`}
                  className={`bg-slate-900 border rounded-2xl p-5 sm:p-6 space-y-3 shadow-sm ${
                    correct ? 'border-emerald-500/40' : 'border-red-500/30'
                  }`}
                >
                  <p className="text-base sm:text-lg font-medium text-white">
                    <span className="text-amber-300 font-bold mr-2">Q{i + 1}.</span>
                    {q.question}
                  </p>
                  <p className="text-[11px] text-slate-500">From: {item.setTitle}</p>
                  <div className="space-y-1.5 text-sm sm:text-base">
                    <p className={correct ? 'text-emerald-300' : 'text-red-300'}>
                      <span className="font-bold">Your answer: </span>
                      {yours !== undefined
                        ? `${OPTION_LETTERS[yours] || yours + 1}. ${q.options[yours]}`
                        : 'Not answered'}
                    </p>
                    <p className="text-emerald-300">
                      <span className="font-bold">Correct answer: </span>
                      {OPTION_LETTERS[q.correctIndex] || q.correctIndex + 1}.{' '}
                      {q.options[q.correctIndex]}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs sm:text-sm text-slate-300">
                    {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>

          <button type="button" onClick={backHome} className={secondaryButtonClass}>
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Exam Pack</span>
          </button>
        </div>
      );
    }

    const idx = Math.min(mockIndex, total - 1);
    const item = mockMcqItems[idx];
    const q = item.question;
    const selected = mockMcqAnswers[idx];
    const answeredCount = Object.keys(mockMcqAnswers).length;
    return (
      <div className="space-y-6">
        {backToExamPackButton}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Question {idx + 1} of {total}
            </span>
            <span
              className={`px-2.5 py-1 text-[11px] font-bold rounded-full border inline-flex items-center gap-1.5 ${
                secondsLeft <= 60
                  ? 'bg-red-500/10 border-red-500/40 text-red-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              {formatClock(secondsLeft)}
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-bold font-serif text-white tracking-tight">
              {mock.title}
            </h3>
            <p className="text-xs text-slate-400">{item.setTitle}</p>
          </div>

          <p className="text-base sm:text-lg font-medium text-white">{q.question}</p>

          <div className="space-y-2.5">
            {q.options.map((opt, optIdx) => {
              const isSelected = selected === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() =>
                    setMockMcqAnswers((prev) => ({ ...prev, [idx]: optIdx }))
                  }
                  aria-pressed={isSelected}
                  aria-label={`Option ${OPTION_LETTERS[optIdx] || optIdx + 1}`}
                  className={`w-full text-left p-4 min-h-[44px] rounded-xl border transition-all text-sm sm:text-base ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500 text-amber-200 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className="font-mono font-bold mr-2">
                    {OPTION_LETTERS[optIdx] || optIdx + 1}.
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setMockIndex((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className={navButtonClass}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <span className="text-xs text-slate-400">
              {answeredCount} of {total} answered
            </span>
            <button
              type="button"
              onClick={() => setMockIndex((i) => Math.min(total - 1, i + 1))}
              disabled={idx === total - 1}
              className={navButtonClass}
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMockSubmitted(true)}
            className={`${primaryButtonClass} w-full`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Submit mock</span>
          </button>
          <p className="text-xs text-slate-500">
            Leaving this view abandons the run — nothing is saved.
          </p>
        </div>
      </div>
    );
  };

  /* ----------------------------- MOCK VIVA RUN ---------------------------- */
  const renderMockViva = (mockId: string) => {
    const mock = pack?.mocks.find((m) => m.id === mockId);
    if (!mock || !mockVivaItems || mockVivaItems.length === 0) return null;
    const total = mockVivaItems.length;
    const idx = Math.min(mockVivaIndex, total - 1);
    const item = mockVivaItems[idx];
    return (
      <div className="space-y-6">
        {backToExamPackButton}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Viva mock card {idx + 1} of {total}
            </span>
            <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-slate-800 border border-slate-700 text-slate-300 inline-flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5" />
              {formatClock(secondsLeft)}
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-bold font-serif text-white tracking-tight">
              {mock.title}
            </h3>
            <p className="text-xs text-slate-400">
              {item.setTitle} · The timer is guidance for pacing — say your answer aloud, then
              reveal the model answer and check yourself.
            </p>
          </div>

          {secondsLeft === 0 && (
            <p className="text-xs sm:text-sm text-amber-300">
              The guidance time is up — finish the remaining cards at your own pace.
            </p>
          )}

          <p className="text-lg sm:text-xl font-medium text-white leading-relaxed">
            {item.pair.question}
          </p>

          {!mockVivaRevealed ? (
            <button
              type="button"
              onClick={() => setMockVivaRevealed(true)}
              className={`${primaryButtonClass} w-full`}
            >
              <Eye className="w-4 h-4" />
              <span>Show answer</span>
            </button>
          ) : (
            <div className="p-4 sm:p-5 rounded-xl bg-slate-950/70 border border-amber-500/30 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Model answer
              </p>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {item.pair.answer}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setMockVivaIndex((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className={navButtonClass}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <span className="text-xs text-slate-400">
              {idx + 1} / {total}
            </span>
            <button
              type="button"
              onClick={() => setMockVivaIndex((i) => Math.min(total - 1, i + 1))}
              disabled={idx === total - 1}
              className={navButtonClass}
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs sm:text-sm text-slate-300">
          A viva is self-checked against the model answers — there is no score and no pass/fail
          for this mock. Leaving this view abandons the run.
        </div>
      </div>
    );
  };

  /* ------------------------------ SUB-VIEWS ------------------------------ */
  if (pack && view.kind !== 'home') {
    const subView =
      view.kind === 'viva-flash'
        ? renderVivaFlash(view.setId)
        : view.kind === 'viva-read'
          ? renderVivaRead(view.setId)
          : view.kind === 'mcq-practise'
            ? renderPractise(view.setId)
            : view.kind === 'mock-mcq'
              ? renderMockMcq(view.mockId)
              : renderMockViva(view.mockId);
    if (subView) {
      return (
        <section data-testid="paid-exampack-section" className="space-y-6">
          {subView}
        </section>
      );
    }
  }

  /* ------------------------- OVERVIEW LIST BLOCKS ------------------------ */
  const overviewLists = (
    <div className="space-y-8">
      <div className="space-y-3">
        <h3 className="text-base sm:text-lg font-bold font-serif text-white">Viva Q&amp;A sets</h3>
        <div className="grid gap-3">
          {displayMeta.vivaSets.map((set) => (
            <div
              key={set.id}
              className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3"
            >
              <span className="text-sm text-slate-200">{set.title}</span>
              <span className="text-xs text-slate-400">{set.questionCount} Q&amp;A pairs</span>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <h3 className="text-base sm:text-lg font-bold font-serif text-white">MCQ sets</h3>
        <div className="grid gap-3">
          {displayMeta.mcqSets.map((set) => (
            <div
              key={set.id}
              className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3"
            >
              <span className="text-sm text-slate-200">{set.title}</span>
              <span className="text-xs text-slate-400">{set.questionCount} questions</span>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <h3 className="text-base sm:text-lg font-bold font-serif text-white">Mock tests</h3>
        <div className="grid gap-3">
          {displayMeta.mockCompositions.map((mock) => (
            <div
              key={mock.id}
              className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3"
            >
              <span className="text-sm text-slate-200">{mock.title}</span>
              <span className="text-xs text-slate-400">
                {mock.kind === 'mcq' ? 'MCQ' : 'Viva'} · {mockTotalQuestions(mock)} questions ·{' '}
                {mock.timeLimitMinutes} min
                {typeof mock.passPercent === 'number' ? ` · pass ${mock.passPercent}%` : ''}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  /* ------------------------------ LOCKED VIEW ---------------------------- */
  if (isLocked) {
    return (
      <section data-testid="paid-exampack-section" className="space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-bold font-serif text-white inline-flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-amber-400" />
              Exam Pack
            </h2>
            <span
              data-testid="paid-exampack-lock"
              className="shrink-0 px-2.5 py-1 text-[11px] font-bold bg-slate-800 border border-slate-700 rounded-full text-slate-300 inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              Locked
            </span>
          </div>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {displayMeta.vivaPairs} viva Q&amp;A pairs · {displayMeta.mcqQuestions} MCQ questions ·{' '}
            {displayMeta.mocks} mock tests, drawn from the paid modules.
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            The Exam Pack is included with the course and opens on enrolment — every set and mock
            test below unlocks with the lessons.
          </p>
          {load.status === 'locked' && (
            <p className="text-sm text-amber-300 leading-relaxed">{load.message}</p>
          )}
          {!currentUser && (
            <button type="button" onClick={onSignIn} className={primaryButtonClass}>
              <LogIn className="w-4 h-4" />
              <span>Sign in</span>
            </button>
          )}
        </div>
        {overviewLists}
      </section>
    );
  }

  /* --------------------- ENTITLED, PACK NOT OPEN YET --------------------- */
  if (!pack) {
    return (
      <section data-testid="paid-exampack-section" className="space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <h2 className="text-lg sm:text-xl font-bold font-serif text-white inline-flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-amber-400" />
            Exam Pack
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {meta.vivaPairs} viva Q&amp;A pairs · {meta.mcqQuestions} MCQ questions · {meta.mocks}{' '}
            mock tests, drawn from the paid modules.
          </p>

          {load.status === 'idle' && (
            <button
              type="button"
              data-testid="paid-exampack-open"
              onClick={openPack}
              className={primaryButtonClass}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Open Exam Pack</span>
            </button>
          )}

          {load.status === 'loading' && (
            <div className="text-center space-y-3 py-2">
              <Loader2 className="w-7 h-7 text-amber-400 mx-auto animate-spin" />
              <p className="text-sm text-slate-300">Loading the Exam Pack…</p>
            </div>
          )}

          {load.status === 'error' && (
            <div className="space-y-3">
              <p className="text-sm text-red-300 inline-flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{load.message}</span>
              </p>
              <button type="button" onClick={openPack} className={primaryButtonClass}>
                <RefreshCw className="w-4 h-4" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {load.status === 'signin' && (
            <div className="space-y-3">
              <p className="text-sm text-slate-300 leading-relaxed">
                Please sign in again to open the Exam Pack.
              </p>
              <button type="button" onClick={onSignIn} className={primaryButtonClass}>
                <LogIn className="w-4 h-4" />
                <span>Sign in</span>
              </button>
            </div>
          )}
        </div>
        {overviewLists}
      </section>
    );
  }

  /* ------------------------------ LOADED HOME ---------------------------- */
  return (
    <section data-testid="paid-exampack-section" className="space-y-8">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <h2 className="text-lg sm:text-xl font-bold font-serif text-white inline-flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-amber-400" />
          Exam Pack
        </h2>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          {pack.totals.vivaPairs} viva Q&amp;A pairs · {pack.totals.mcqQuestions} MCQ questions ·{' '}
          {pack.totals.mocks} mock tests, drawn from the paid modules.
        </p>
        <div className="space-y-2">
          <button
            type="button"
            onClick={downloadPdf}
            disabled={pdfBusy}
            className={`${secondaryButtonClass} disabled:opacity-50`}
          >
            {pdfBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{pdfBusy ? 'Preparing PDF…' : 'Download Exam Pack PDF'}</span>
          </button>
          {pdfError && (
            <p className="text-sm text-red-300 inline-flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{pdfError}</span>
            </p>
          )}
        </div>
      </div>

      {/* VIVA SETS */}
      <div className="space-y-3">
        <h3 className="text-base sm:text-lg font-bold font-serif text-white">Viva Q&amp;A</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {pack.vivaSets.map((set) => (
            <div
              key={set.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm"
            >
              <div className="space-y-1">
                <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                  {set.title}
                </h4>
                <p className="text-xs text-slate-400">{set.questions.length} Q&amp;A pairs</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openVivaFlash(set.id)}
                  className={primaryButtonClass}
                >
                  <Layers className="w-4 h-4" />
                  <span>Flashcards</span>
                </button>
                <button
                  type="button"
                  onClick={() => openVivaRead(set.id)}
                  className={secondaryButtonClass}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Read</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MCQ SETS */}
      <div className="space-y-3">
        <h3 className="text-base sm:text-lg font-bold font-serif text-white">MCQ practise</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {pack.mcqSets.map((set) => (
            <div
              key={set.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm"
            >
              <div className="space-y-1">
                <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                  {set.title}
                </h4>
                <p className="text-xs text-slate-400">{set.questions.length} questions</p>
              </div>
              <button
                type="button"
                onClick={() => openPractise(set.id)}
                className={primaryButtonClass}
              >
                <ListChecks className="w-4 h-4" />
                <span>Practise</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* MOCK TESTS */}
      <div className="space-y-3">
        <h3 className="text-base sm:text-lg font-bold font-serif text-white">Mock tests</h3>
        <div className="grid gap-3">
          {pack.mocks.map((mock) => (
            <div
              key={mock.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm"
            >
              <div className="space-y-1">
                <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                  {mock.title}
                </h4>
                {mock.notes && (
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{mock.notes}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 text-[11px] font-bold bg-amber-500/10 border border-amber-500/40 rounded-full text-amber-300">
                  {mock.kind === 'mcq' ? 'MCQ mock' : 'Viva mock'}
                </span>
                <span className="px-2 py-0.5 text-[11px] font-bold bg-slate-800 border border-slate-700 rounded-full text-slate-300">
                  {mockTotalQuestions(mock)} questions
                </span>
                <span className="px-2 py-0.5 text-[11px] font-bold bg-slate-800 border border-slate-700 rounded-full text-slate-300 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {mock.timeLimitMinutes} min
                </span>
                {typeof mock.passPercent === 'number' && (
                  <span className="px-2 py-0.5 text-[11px] font-bold bg-slate-800 border border-slate-700 rounded-full text-slate-300">
                    Pass {mock.passPercent}%
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => (mock.kind === 'mcq' ? startMockMcq(mock) : startMockViva(mock))}
                className={primaryButtonClass}
              >
                <Timer className="w-4 h-4" />
                <span>Start mock</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PaidExamPackSection;
