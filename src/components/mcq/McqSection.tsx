import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  HelpCircle,
  Layers,
  ListChecks,
  Loader2,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { loadMcqBank, type McqBank, type McqQuestion, type McqSet } from '../../lib/mcq/mcqAdapter';
import { buildVivaSets, type VivaSet } from '../../lib/mcq/vivaData';
import { MathTextRenderer } from '../common/MathRenderer';
import { sanitizeLessonText } from '../../lib/curriculum/validationEngine';
import { scopedStorageKey } from '../../lib/userStorage';

// GAP-FILL PHASE 2A: practice state is session-scoped only (same pattern
// as MentorSection's FA-011b sessionStorage persistence) — answers live
// for the current browser session, are restored if the learner switches
// tab and comes back, and are NEVER written to course progress.
const MCQ_SESSION_KEY = 'eem-mcq-session-v1';

type McqMode = 'practice' | 'key';

// GAP-FILL PHASE 2B: viva views — 'flash' is the self-test flashcard
// (question shown, tap to reveal the model answer), 'read' lists the
// chapter's Q&A like notes. Viva state is in-memory only: nothing
// about viva usage is recorded anywhere.
type VivaView = 'flash' | 'read';

interface McqSessionState {
  setId: string;
  mode: McqMode;
  currentIndex: number;
  answers: Record<string, number>;
}

function loadMcqSession(): McqSessionState | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = sessionStorage.getItem(scopedStorageKey(MCQ_SESSION_KEY));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const s = parsed as Partial<McqSessionState>;
    if (typeof s.setId !== 'string') return null;
    if (s.mode !== 'practice' && s.mode !== 'key') return null;
    const answers: Record<string, number> = {};
    if (typeof s.answers === 'object' && s.answers !== null) {
      for (const [k, v] of Object.entries(s.answers)) {
        if (typeof v === 'number' && Number.isInteger(v)) answers[k] = v;
      }
    }
    return {
      setId: s.setId,
      mode: s.mode,
      currentIndex:
        typeof s.currentIndex === 'number' && Number.isInteger(s.currentIndex) && s.currentIndex >= 0
          ? s.currentIndex
          : 0,
      answers,
    };
  } catch {
    return null;
  }
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const GROUP_HEADINGS: { surface: McqSet['surface']; containerId: string; heading: string }[] = [
  { surface: 'course', containerId: 'mcq-group-course', heading: 'Circuit Theory Course — chapterwise MCQ' },
  { surface: 'syllabus', containerId: 'mcq-group-syllabus', heading: 'Electronics Syllabus — folderwise MCQ' },
  { surface: 'components', containerId: 'mcq-group-components', heading: 'Component Library — chapterwise MCQ' },
];

export const McqSection: React.FC = () => {
  const [bank, setBank] = useState<McqBank | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const [activeSetId, setActiveSetId] = useState<string | null>(null);
  const [mode, setMode] = useState<McqMode>('practice');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showHint, setShowHint] = useState(false);

  const [vivaSets, setVivaSets] = useState<VivaSet[] | null>(null);
  const [activeVivaSetId, setActiveVivaSetId] = useState<string | null>(null);
  const [vivaView, setVivaView] = useState<VivaView>('flash');
  const [vivaIndex, setVivaIndex] = useState(0);
  const [vivaRevealed, setVivaRevealed] = useState(false);

  const restoredRef = useRef(false);
  const pickerHeadingRef = useRef<HTMLHeadingElement>(null);
  const runnerHeadingRef = useRef<HTMLHeadingElement>(null);
  const keyHeadingRef = useRef<HTMLHeadingElement>(null);
  const vivaHeadingRef = useRef<HTMLHeadingElement>(null);

  // Load the aggregated bank (dynamic imports inside the adapter keep
  // the registries in their lazy chunks).
  useEffect(() => {
    let cancelled = false;
    setLoadFailed(false);
    loadMcqBank()
      .then((b) => {
        if (!cancelled) setBank(b);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  // Load the viva sets: the authored Q&A data is grouped through
  // CANONICAL_CHAPTERS (dynamic import, same as the bank load, so the
  // curriculum registry stays in its lazy chunk). A failure simply
  // leaves the viva section unrendered — the MCQ bank is unaffected.
  useEffect(() => {
    let cancelled = false;
    import('../../lib/curriculum/curriculumRegistry')
      .then((reg) => {
        if (!cancelled) setVivaSets(buildVivaSets(reg.CANONICAL_CHAPTERS));
      })
      .catch(() => {
        if (!cancelled) setVivaSets([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Restore the session state once the bank is available; a stored
  // setId that no longer exists (or corrupt data) is ignored.
  useEffect(() => {
    if (!bank || restoredRef.current) return;
    restoredRef.current = true;
    const saved = loadMcqSession();
    if (!saved) return;
    const set = bank.sets.find((s) => s.id === saved.setId);
    if (!set) return;
    const validKeys = new Set(set.questions.map((q) => q.key));
    const restoredAnswers: Record<string, number> = {};
    for (const [k, v] of Object.entries(saved.answers)) {
      const q = set.questions.find((qq) => qq.key === k);
      if (validKeys.has(k) && q && v >= 0 && v < q.options.length) restoredAnswers[k] = v;
    }
    setActiveSetId(set.id);
    setMode(saved.mode);
    setCurrentIndex(Math.min(saved.currentIndex, Math.max(0, set.questions.length - 1)));
    setAnswers(restoredAnswers);
  }, [bank]);

  // Persist every session-state change (try/catch like MentorSection).
  useEffect(() => {
    if (!restoredRef.current) return;
    try {
      if (activeSetId) {
        const state: McqSessionState = { setId: activeSetId, mode, currentIndex, answers };
        sessionStorage.setItem(scopedStorageKey(MCQ_SESSION_KEY), JSON.stringify(state));
      } else {
        sessionStorage.removeItem(scopedStorageKey(MCQ_SESSION_KEY));
      }
    } catch {
      // sessionStorage full/blocked — practice keeps working in memory
    }
  }, [activeSetId, mode, currentIndex, answers]);

  const activeSet = useMemo(
    () => (bank && activeSetId ? bank.sets.find((s) => s.id === activeSetId) || null : null),
    [bank, activeSetId]
  );

  const activeVivaSet = useMemo(
    () => (vivaSets && activeVivaSetId ? vivaSets.find((s) => s.id === activeVivaSetId) || null : null),
    [vivaSets, activeVivaSetId]
  );

  // Move focus to the current view's heading whenever the view changes.
  useEffect(() => {
    if (!bank || !restoredRef.current) return;
    const target = activeVivaSetId
      ? vivaHeadingRef.current
      : !activeSetId
        ? pickerHeadingRef.current
        : mode === 'practice'
          ? runnerHeadingRef.current
          : keyHeadingRef.current;
    target?.focus();
  }, [bank, activeSetId, mode, activeVivaSetId, vivaView]);

  useEffect(() => {
    setShowHint(false);
  }, [currentIndex, activeSetId, mode]);

  // A fresh flashcard always starts unrevealed.
  useEffect(() => {
    setVivaRevealed(false);
  }, [vivaIndex, activeVivaSetId, vivaView]);

  const openPractice = (set: McqSet) => {
    setActiveVivaSetId(null);
    setActiveSetId(set.id);
    setMode('practice');
    setCurrentIndex(0);
    setAnswers({});
  };

  const openAnswerKey = (set: McqSet) => {
    setActiveVivaSetId(null);
    setActiveSetId(set.id);
    setMode('key');
  };

  const openVivaFlashcards = (set: VivaSet) => {
    setActiveSetId(null);
    setActiveVivaSetId(set.id);
    setVivaView('flash');
    setVivaIndex(0);
    setVivaRevealed(false);
  };

  const openVivaRead = (set: VivaSet) => {
    setActiveSetId(null);
    setActiveVivaSetId(set.id);
    setVivaView('read');
  };

  const backFromViva = () => {
    setActiveVivaSetId(null);
    setVivaIndex(0);
    setVivaRevealed(false);
  };

  const backToSets = () => {
    setActiveSetId(null);
    setCurrentIndex(0);
    setAnswers({});
  };

  const selectOption = (q: McqQuestion, optIdx: number) => {
    // Once answered, the answer is locked (study-modal behaviour).
    if (answers[q.key] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [q.key]: optIdx }));
  };

  const restartSet = () => {
    if (!activeSet) return;
    setAnswers((prev) => {
      const next = { ...prev };
      for (const q of activeSet.questions) delete next[q.key];
      return next;
    });
    setCurrentIndex(0);
  };

  if (loadFailed && !bank) {
    return (
      <div className="space-y-6 sm:space-y-8 pb-12">
        <div className="bg-slate-900 border border-red-500/30 rounded-3xl p-6 sm:p-10 text-center space-y-4">
          <AlertTriangle className="w-8 h-8 text-red-400 mx-auto" />
          <h1 className="text-2xl font-bold font-serif text-white">Could not load the MCQ sets</h1>
          <p className="text-sm text-slate-300 max-w-md mx-auto">
            The question bank failed to load. Check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => setLoadAttempt((a) => a + 1)}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  if (!bank) {
    return (
      <div className="space-y-6 sm:space-y-8 pb-12">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 text-center space-y-4">
          <Loader2 className="w-8 h-8 text-cyan-400 mx-auto animate-spin" />
          <p className="text-sm text-slate-300">Loading MCQ sets from the course, syllabus and component library…</p>
        </div>
      </div>
    );
  }

  const surfaceCounts = {
    course: bank.sets.filter((s) => s.surface === 'course').reduce((n, s) => n + s.questions.length, 0),
    syllabus: bank.sets.filter((s) => s.surface === 'syllabus').reduce((n, s) => n + s.questions.length, 0),
    components: bank.sets.filter((s) => s.surface === 'components').reduce((n, s) => n + s.questions.length, 0),
  };

  const vivaTotal = vivaSets ? vivaSets.reduce((n, s) => n + s.questions.length, 0) : 0;

  /* ------------------------------ ANSWER KEY ------------------------------ */
  if (activeSet && mode === 'key') {
    return (
      <div className="space-y-6 sm:space-y-8 pb-12">
        <button
          type="button"
          id="mcq-back-to-sets"
          onClick={backToSets}
          className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to sets</span>
        </button>

        <div className="space-y-2">
          <h2 ref={keyHeadingRef} tabIndex={-1} className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight outline-none">
            Answer Key — {activeSet.title}
          </h2>
          <p className="text-sm text-slate-400">
            {activeSet.questions.length} questions · {activeSet.questions[0]?.source.groupTitle}
          </p>
        </div>

        <div id="mcq-answer-key" className="space-y-4">
          {activeSet.questions.map((q, qIdx) => (
            <div key={q.key} data-mcq-key-item className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3 shadow-sm">
              <p className="text-base sm:text-lg font-medium text-white">
                <span className="text-cyan-400 font-bold mr-2">Q{qIdx + 1}.</span>
                <MathTextRenderer text={sanitizeLessonText(q.question)} />
              </p>
              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = optIdx === q.correctIndex;
                  return (
                    <div
                      key={optIdx}
                      className={`w-full text-left p-3.5 rounded-xl border text-sm sm:text-base flex items-center justify-between gap-3 ${
                        isCorrect
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 font-semibold'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span>
                        <span className="font-mono font-bold mr-2">{OPTION_LETTERS[optIdx] || optIdx + 1}.</span>
                        <MathTextRenderer text={sanitizeLessonText(opt)} />
                      </span>
                      {isCorrect && (
                        <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
                          <CheckCircle2 className="w-4 h-4" />
                          Correct answer
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs sm:text-sm text-slate-300">
                <MathTextRenderer text={sanitizeLessonText(q.explanation)} />
              </div>
              <p className="text-[11px] text-slate-500">
                From: {q.source.groupTitle} · {q.source.lessonTitle}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          id="mcq-back-to-sets"
          onClick={backToSets}
          className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to sets</span>
        </button>
      </div>
    );
  }

  /* ------------------------------- PRACTICE ------------------------------- */
  if (activeSet && mode === 'practice') {
    const total = activeSet.questions.length;
    const idx = Math.min(currentIndex, total - 1);
    const q = activeSet.questions[idx];
    const selected = answers[q.key];
    const hasAnswered = selected !== undefined;
    const isCorrect = hasAnswered && selected === q.correctIndex;
    const isLast = idx === total - 1;
    const score = activeSet.questions.reduce(
      (n, qq) => n + (answers[qq.key] === qq.correctIndex ? 1 : 0),
      0
    );
    const answeredCount = activeSet.questions.reduce(
      (n, qq) => n + (answers[qq.key] !== undefined ? 1 : 0),
      0
    );

    return (
      <div className="space-y-6 sm:space-y-8 pb-12">
        <button
          type="button"
          id="mcq-back-to-sets"
          onClick={backToSets}
          className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to sets</span>
        </button>

        <div id="mcq-question-card" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              Question {idx + 1} of {total}
            </span>
            {q.difficulty && (
              <span className="px-2 py-0.5 text-[11px] font-bold bg-slate-800 border border-slate-700 rounded-full text-slate-300">
                {q.difficulty}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <h2 ref={runnerHeadingRef} tabIndex={-1} className="text-xl sm:text-2xl font-bold font-serif text-white tracking-tight outline-none">
              {activeSet.title}
            </h2>
            <p className="text-xs text-slate-400">
              {q.source.groupTitle} · {q.source.lessonTitle}
            </p>
          </div>

          <p className="text-base sm:text-lg font-medium text-white">
            <MathTextRenderer text={sanitizeLessonText(q.question)} />
          </p>

          {q.hint && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                aria-expanded={showHint}
                className="text-xs font-semibold text-slate-400 hover:text-amber-300 inline-flex items-center gap-1 min-h-[44px] transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
              </button>
              {showHint && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs sm:text-sm text-amber-300">
                  <strong>Hint:</strong> <MathTextRenderer text={sanitizeLessonText(q.hint)} />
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
                  data-mcq-option
                  onClick={() => selectOption(q, optIdx)}
                  aria-disabled={hasAnswered}
                  aria-label={`Option ${OPTION_LETTERS[optIdx] || optIdx + 1}`}
                  className={`w-full text-left p-4 min-h-[44px] rounded-xl border transition-all text-sm sm:text-base flex items-center justify-between gap-3 ${optStyle}`}
                >
                  <span>
                    <span className="font-mono font-bold mr-2">{OPTION_LETTERS[optIdx] || optIdx + 1}.</span>
                    <MathTextRenderer text={sanitizeLessonText(opt)} />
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
              id="mcq-feedback"
              className={`p-4 rounded-xl text-xs sm:text-sm ${
                isCorrect
                  ? 'bg-emerald-950/30 border border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-950/30 border border-amber-500/30 text-amber-300'
              }`}
            >
              <p className="font-bold mb-1">{isCorrect ? 'Correct' : 'Review'}</p>
              <p>
                <MathTextRenderer text={sanitizeLessonText(q.explanation)} />
              </p>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <span className="text-xs text-slate-400">
              {answeredCount} of {total} answered
            </span>
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
              disabled={isLast}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isLast && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
            <h3 className="text-lg sm:text-xl font-bold font-serif text-white">Session summary</h3>
            <p className="text-base text-slate-200">
              Session score: {score} of {total}
            </p>
            <p className="text-xs sm:text-sm text-slate-400">
              Practice answers are kept only for the current browser session and are not saved to course progress.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                id="mcq-back-to-sets"
                onClick={backToSets}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to sets</span>
              </button>
              <button
                type="button"
                onClick={restartSet}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-cyan-600 hover:bg-cyan-500 text-on-accent text-sm font-bold inline-flex items-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart set</span>
              </button>
            </div>
          </div>
        )}

        {!isLast && (
          <p className="text-xs text-slate-500 px-1">
            Practice answers are kept only for the current browser session and are not saved to course progress.
          </p>
        )}
      </div>
    );
  }

  /* ---------------------------- VIVA FLASHCARDS ---------------------------- */
  if (activeVivaSet && !activeSet && vivaView === 'flash') {
    const total = activeVivaSet.questions.length;
    const idx = Math.min(vivaIndex, total - 1);
    const item = activeVivaSet.questions[idx];
    return (
      <div className="space-y-6 sm:space-y-8 pb-12">
        <button
          type="button"
          id="viva-back-to-sets"
          onClick={backFromViva}
          className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to sets</span>
        </button>

        <div id="viva-flashcard" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Viva flashcard {idx + 1} of {total}
            </span>
            <span className="px-2 py-0.5 text-[11px] font-bold bg-slate-800 border border-slate-700 rounded-full text-slate-300">
              Self-test
            </span>
          </div>

          <div className="space-y-1">
            <h2 ref={vivaHeadingRef} tabIndex={-1} className="text-xl sm:text-2xl font-bold font-serif text-white tracking-tight outline-none">
              Viva — {activeVivaSet.title}
            </h2>
            <p className="text-xs text-slate-400">
              Say your answer aloud first — then reveal the model answer and compare.
            </p>
          </div>

          <p data-viva-question className="text-lg sm:text-xl font-medium text-white leading-relaxed">
            <MathTextRenderer text={sanitizeLessonText(item.question)} />
          </p>

          {!vivaRevealed ? (
            <button
              type="button"
              id="viva-reveal-btn"
              data-viva-reveal
              onClick={() => setVivaRevealed(true)}
              className="w-full px-4 py-3 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span>Reveal model answer</span>
            </button>
          ) : (
            <div id="viva-answer" data-viva-answer className="p-4 sm:p-5 rounded-xl bg-slate-950/70 border border-amber-500/30 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">Model answer</p>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                <MathTextRenderer text={sanitizeLessonText(item.answer)} />
              </p>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setVivaIndex((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <span className="text-xs text-slate-400">
              Card {idx + 1} of {total}
            </span>
            <button
              type="button"
              onClick={() => setVivaIndex((i) => Math.min(total - 1, i + 1))}
              disabled={idx === total - 1}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setVivaView('read')}
            className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            <span>Read all Q&amp;A instead</span>
          </button>
          <button
            type="button"
            id="viva-back-to-sets"
            onClick={backFromViva}
            className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to sets</span>
          </button>
        </div>

        <p className="text-xs text-slate-500 px-1">
          Every model answer is written from this chapter&apos;s own lessons in the Circuit Theory Course.
        </p>
      </div>
    );
  }

  /* ------------------------------ VIVA READ ------------------------------ */
  if (activeVivaSet && !activeSet && vivaView === 'read') {
    return (
      <div className="space-y-6 sm:space-y-8 pb-12">
        <button
          type="button"
          id="viva-back-to-sets"
          onClick={backFromViva}
          className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to sets</span>
        </button>

        <div className="space-y-2">
          <h2 ref={vivaHeadingRef} tabIndex={-1} className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight outline-none">
            Viva Questions — {activeVivaSet.title}
          </h2>
          <p className="text-sm text-slate-400">
            {activeVivaSet.questions.length} questions with model answers, written from the chapter&apos;s own lessons
          </p>
        </div>

        <div id="viva-read-list" className="space-y-4">
          {activeVivaSet.questions.map((item, qIdx) => (
            <div key={item.id} data-viva-read-item className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3 shadow-sm">
              <p className="text-base sm:text-lg font-medium text-white">
                <span className="text-amber-300 font-bold mr-2">Q{qIdx + 1}.</span>
                <MathTextRenderer text={sanitizeLessonText(item.question)} />
              </p>
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-sm sm:text-base text-slate-300 leading-relaxed">
                <MathTextRenderer text={sanitizeLessonText(item.answer)} />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setVivaView('flash');
              setVivaIndex(0);
              setVivaRevealed(false);
            }}
            className="px-4 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold inline-flex items-center gap-2 transition-colors"
          >
            <Layers className="w-4 h-4" />
            <span>Practise as flashcards</span>
          </button>
          <button
            type="button"
            id="viva-back-to-sets"
            onClick={backFromViva}
            className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to sets</span>
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------ SET PICKER ------------------------------ */
  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* HERO */}
      <div
        className="bg-gradient-to-r from-slate-900 via-cyan-950/10 to-slate-900 border border-slate-800 border-t-2 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-4"
        style={{ borderTopColor: 'var(--signal-mcq)' }}
      >
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 min-h-[32px] rounded-full bg-cyan-500/10 border border-cyan-500/20 text-aa-cyan text-xs font-mono font-bold uppercase tracking-wider">
            <ListChecks className="w-3.5 h-3.5" />
            <span>MCQ &amp; Viva</span>
          </div>
          <h1 ref={pickerHeadingRef} tabIndex={-1} className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight outline-none">
            Electronics MCQ Questions and Answers
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            <span id="mcq-total-count" className="font-bold text-white">{bank.totalQuestions}</span>{' '}
            chapterwise basic electronics MCQ questions with answers and explanations — collected from the
            Circuit Theory Course, the Electronics Syllabus and the Component Library.
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            Every answer is the lesson&apos;s own audited key: each set is collected unchanged from its
            lesson&apos;s practice questions or quiz bank, and every key was independently checked during
            the course&apos;s content audit.
          </p>
          {vivaSets && vivaSets.length > 0 ? (
            <p className="text-xs text-slate-400 leading-relaxed">
              Plus <span id="viva-total-count" className="font-bold text-white">{vivaTotal}</span> viva
              questions with model answers across the {vivaSets.length} course chapters — in the Viva
              section below, as flashcards for self-testing or a readable Q&amp;A list.
            </p>
          ) : (
            <p className="text-xs text-slate-400 leading-relaxed">
              Viva Q&amp;A sets are in preparation and will join this section soon.
            </p>
          )}
          <p className="text-xs text-slate-500 leading-relaxed">
            Practice answers are kept only for the current browser session and are not saved to course progress.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center min-w-[90px]">
            <div className="text-lg font-bold text-emerald-400 font-mono">{surfaceCounts.course}</div>
            <div className="text-[11px] text-slate-400 font-medium uppercase">Course MCQ</div>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center min-w-[90px]">
            <div className="text-lg font-bold text-teal-300 font-mono">{surfaceCounts.syllabus}</div>
            <div className="text-[11px] text-slate-400 font-medium uppercase">Syllabus MCQ</div>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center min-w-[90px]">
            <div className="text-lg font-bold text-violet-300 font-mono">{surfaceCounts.components}</div>
            <div className="text-[11px] text-slate-400 font-medium uppercase">Component MCQ</div>
          </div>
          {vivaSets && vivaSets.length > 0 && (
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center min-w-[90px]">
              <div className="text-lg font-bold text-amber-300 font-mono">{vivaTotal}</div>
              <div className="text-[11px] text-slate-400 font-medium uppercase">Viva Q&amp;A</div>
            </div>
          )}
        </div>
      </div>

      {/* SET LIST */}
      <div id="mcq-set-list" className="space-y-8">
        {GROUP_HEADINGS.map((group) => {
          const sets = bank.sets.filter((s) => s.surface === group.surface);
          if (sets.length === 0) return null;
          return (
            <section key={group.surface} id={group.containerId} className="space-y-3">
              <h2 className="text-lg sm:text-xl font-bold font-serif text-white tracking-tight">{group.heading}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {sets.map((set) => (
                  <div key={set.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                        Basic Electronics MCQ — {set.title}
                      </h3>
                      <p className="text-xs text-slate-400">{set.questions.length} questions</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        id={`mcq-practice-${set.id}`}
                        data-mcq-practice
                        onClick={() => openPractice(set)}
                        className="px-4 py-2.5 min-h-[44px] rounded-xl bg-cyan-600 hover:bg-cyan-500 text-on-accent text-sm font-bold inline-flex items-center gap-2 transition-colors"
                      >
                        <ListChecks className="w-4 h-4" />
                        <span>Practice</span>
                      </button>
                      <button
                        type="button"
                        id={`mcq-answerkey-${set.id}`}
                        data-mcq-answerkey
                        onClick={() => openAnswerKey(set)}
                        className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Answer Key</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* VIVA SETS */}
      {vivaSets && vivaSets.length > 0 && (
        <section id="mcq-group-viva" className="space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-serif text-white tracking-tight">
            Viva Questions — Circuit Theory Course chapters
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
            Short oral-exam questions of the kind asked in electronics lab vivas, each with a model
            answer written from that chapter&apos;s own lessons. Test yourself with flashcards — say
            the answer aloud, then reveal it — or read the full Q&amp;A list like notes.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {vivaSets.map((set) => (
              <div key={set.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                    Viva Questions — {set.title}
                  </h3>
                  <p className="text-xs text-slate-400">{set.questions.length} questions</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    id={`viva-flash-${set.id}`}
                    data-viva-flash
                    onClick={() => openVivaFlashcards(set)}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold inline-flex items-center gap-2 transition-colors"
                  >
                    <Layers className="w-4 h-4" />
                    <span>Flashcards</span>
                  </button>
                  <button
                    type="button"
                    id={`viva-read-${set.id}`}
                    data-viva-read
                    onClick={() => openVivaRead(set)}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Read Q&amp;A</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default McqSection;
