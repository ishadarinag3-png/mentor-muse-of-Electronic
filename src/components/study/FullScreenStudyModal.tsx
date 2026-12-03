import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowLeft, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  Sparkles, 
  BookOpen, 
  Calculator as CalcIcon, 
  Code2, 
  Cpu, 
  AlertTriangle, 
  HelpCircle, 
  Wrench, 
  Layers, 
  Lightbulb, 
  Flame, 
  Compass, 
  Check, 
  ExternalLink,
  MessageSquare,
  Zap,
  ShieldCheck,
  RotateCw,
  Loader2,
  Globe,
  Sliders,
  BookmarkCheck,
  AlertCircle,
  Play,
  Terminal,
  Radio
} from 'lucide-react';
import { CurriculumLesson, DepthClassification, PracticeProblem } from '../../lib/curriculum/types';
import { MathRenderer, MathTextRenderer } from '../common/MathRenderer';
import { TeachMeAgainModal } from './TeachMeAgainModal';
import { VisualsBlock, VisualCard, primaryVisual } from './LessonVisuals';
import { LessonIntegrityModal } from './LessonIntegrityModal';
import { LearningFootprintModal } from './LearningFootprintModal';
import { auditLessonIntegrity, sanitizeLessonText, LessonValidationReport, getLessonIntegrityStatusLabel } from '../../lib/curriculum/validationEngine';
import { generateLessonPipeline, GenerationStepState } from '../../lib/curriculum/lessonGenerator';
import { saveGeneratedLesson, getLessonById } from '../../lib/curriculum/lessonStore';
import { CurriculumRegistry } from '../../lib/curriculum/curriculumRegistry';
import { hasVerifiedDocument } from '../../lib/books/sourceTruthLayer';
import { recordConceptAttempt, getConceptMastery } from '../../lib/curriculum/masteryStore';
import { safeSetItem, safeRemoveItem } from '../../lib/safeStorage';
import { scopedStorageKey } from '../../lib/userStorage';
import { useModalFocus } from '../../lib/useModalFocus';

// FA-011a: in-progress practice work is persisted per lesson in
// localStorage, so a refresh / accidental close no longer wipes answers.
// A lesson's draft is cleared when that lesson is completed.
const LESSON_DRAFTS_KEY = 'eem_lesson_practice_drafts_v1';

interface LessonDraft {
  selectedAnswers: Record<string, number>;
  revealedHints: Record<string, boolean>;
  masteryInput: string;
  masteryChecked: boolean;
  currentStep: number;
}

const EMPTY_DRAFT: LessonDraft = {
  selectedAnswers: {},
  revealedHints: {},
  masteryInput: '',
  masteryChecked: false,
  currentStep: 1
};

function loadAllLessonDrafts(): Record<string, LessonDraft> {
  try {
    if (typeof window === 'undefined') return {};
    const raw = localStorage.getItem(scopedStorageKey(LESSON_DRAFTS_KEY));
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    return parsed as Record<string, LessonDraft>;
  } catch {
    return {};
  }
}

function loadLessonDraft(lessonId: string): LessonDraft {
  const stored = loadAllLessonDrafts()[lessonId];
  if (!stored || typeof stored !== 'object') return { ...EMPTY_DRAFT };
  return {
    selectedAnswers:
      stored.selectedAnswers && typeof stored.selectedAnswers === 'object'
        ? stored.selectedAnswers
        : {},
    revealedHints:
      stored.revealedHints && typeof stored.revealedHints === 'object' ? stored.revealedHints : {},
    masteryInput: typeof stored.masteryInput === 'string' ? stored.masteryInput : '',
    masteryChecked: Boolean(stored.masteryChecked),
    currentStep:
      typeof stored.currentStep === 'number' && stored.currentStep >= 1 && stored.currentStep <= 6
        ? stored.currentStep
        : 1
  };
}

function isDraftEmpty(d: LessonDraft): boolean {
  return (
    Object.keys(d.selectedAnswers).length === 0 &&
    !Object.values(d.revealedHints).some(Boolean) &&
    d.masteryInput.trim() === '' &&
    !d.masteryChecked &&
    d.currentStep === 1
  );
}

function persistLessonDraft(lessonId: string, draft: LessonDraft): void {
  const all = loadAllLessonDrafts();
  if (isDraftEmpty(draft)) {
    if (!(lessonId in all)) return;
    delete all[lessonId];
  } else {
    all[lessonId] = draft;
  }
  if (Object.keys(all).length === 0) {
    safeRemoveItem(scopedStorageKey(LESSON_DRAFTS_KEY));
  } else {
    safeSetItem(scopedStorageKey(LESSON_DRAFTS_KEY), JSON.stringify(all));
  }
}

function clearLessonDraft(lessonId: string): void {
  const all = loadAllLessonDrafts();
  if (!(lessonId in all)) return;
  delete all[lessonId];
  if (Object.keys(all).length === 0) {
    safeRemoveItem(scopedStorageKey(LESSON_DRAFTS_KEY));
  } else {
    safeSetItem(scopedStorageKey(LESSON_DRAFTS_KEY), JSON.stringify(all));
  }
}

interface FullScreenStudyModalProps {
  lesson: CurriculumLesson;
  isOpen: boolean;
  onClose: () => void;
  onCompleteLesson: (lessonId: string) => void;
  onOpenBookAtPage: (bookId: string, pageNumber: number) => void;
  onOpenCalculatorFormula: (formulaId: string) => void;
  onOpenWorkbenchPreset: (presetId: string) => void;
  onOpenMentorWithPrompt: (prompt: string) => void;
  localNotes?: Record<string, { id: string; page: number; text: string; date: string; quote?: string }[]>;
  localBookmarks?: Record<string, number[]>;
  completedLessonIds?: string[];
  onNavigateToLesson?: (lesson: CurriculumLesson) => void;
}

export const FullScreenStudyModal: React.FC<FullScreenStudyModalProps> = ({
  lesson: initialLesson,
  isOpen,
  onClose,
  onCompleteLesson,
  onOpenBookAtPage,
  onOpenCalculatorFormula,
  onOpenWorkbenchPreset,
  onOpenMentorWithPrompt,
  localNotes = {},
  localBookmarks = {},
  completedLessonIds = [],
  onNavigateToLesson
}) => {
  const [activeLesson, setActiveLesson] = useState<CurriculumLesson>(initialLesson);
  const [currentStep, setCurrentStep] = useState(1);
  const [teachModalOpen, setTeachModalOpen] = useState(false);
  const [integrityModalOpen, setIntegrityModalOpen] = useState(false);
  const [footprintModalOpen, setFootprintModalOpen] = useState(false);
  // FA-014: shared modal focus. Esc goes through the EXISTING onClose prop
  // (Group 4 URL/history sync hangs off it in App) — never a raw state flip.
  // Suspended while a nested sub-dialog is open so Esc closes that first.
  const dialogRef = useModalFocus<HTMLDivElement>(isOpen, onClose, {
    suspended: teachModalOpen || integrityModalOpen || footprintModalOpen
  });
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [masteryInput, setMasteryInput] = useState('');
  const [masteryChecked, setMasteryChecked] = useState(false);
  const [showPunjabi, setShowPunjabi] = useState(false);
  const [selectedDepth, setSelectedDepth] = useState<DepthClassification>(initialLesson.depthClassification || 'STANDARD');

  // Dynamic Lesson Generation Pipeline State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationState, setGenerationState] = useState<GenerationStepState>({
    step: 'IDLE',
    message: '',
    progressPercent: 0
  });

  // Prerequisite status check
  const prereqStatus = useMemo(() => {
    return CurriculumRegistry.getPrerequisiteStatus(activeLesson.id, completedLessonIds);
  }, [activeLesson.id, completedLessonIds]);

  // Navigation across canonical curriculum
  const navigation = useMemo(() => {
    return CurriculumRegistry.getLessonNavigation(activeLesson.id);
  }, [activeLesson.id]);

  // Calculate real content integrity report
  const validationReport: LessonValidationReport = useMemo(() => {
    return auditLessonIntegrity(activeLesson);
  }, [activeLesson]);

  // Total steps in guided study sequence
  const totalSteps = 6; 

  // FA-011a: draftLoadPendingRef guards the persist effect: the first
  // persist run after a lesson load still sees the pre-load (blank) state
  // and must not overwrite the stored draft with it.
  const draftLoadPendingRef = React.useRef<boolean>(true);

  useEffect(() => {
    setActiveLesson(initialLesson);
    // Restore this lesson's in-progress draft (or start blank).
    const draft = loadLessonDraft(initialLesson.id);
    draftLoadPendingRef.current = true;
    setCurrentStep(draft.currentStep);
    setSelectedAnswers(draft.selectedAnswers);
    setRevealedHints(draft.revealedHints);
    setMasteryInput(draft.masteryInput);
    setMasteryChecked(draft.masteryChecked);
    setIsGenerating(false);
  }, [initialLesson.id, initialLesson]);

  // FA-011a: persist the draft whenever the learner's in-progress work
  // changes (answers, hints, mastery text, step position).
  useEffect(() => {
    if (draftLoadPendingRef.current) {
      draftLoadPendingRef.current = false;
      return;
    }
    persistLessonDraft(activeLesson.id, {
      selectedAnswers,
      revealedHints,
      masteryInput,
      masteryChecked,
      currentStep
    });
  }, [selectedAnswers, revealedHints, masteryInput, masteryChecked, currentStep, activeLesson.id]);

  // Lock body scroll while the modal is open. (This effect used to also
  // bank study-time seconds every 5s — that telemetry was deleted with
  // the study trackers.)
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
      const contentEl = document.getElementById('study-content-viewport');
      if (contentEl) contentEl.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // FA-011a: the work is done — the draft has served its purpose.
      clearLessonDraft(activeLesson.id);
      onCompleteLesson(activeLesson.id);
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
      const contentEl = document.getElementById('study-content-viewport');
      if (contentEl) contentEl.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const selectAnswer = (problemId: string, optionIdx: number, correctIdx: number) => {
    if (selectedAnswers[problemId] !== undefined) return; // already answered
    setSelectedAnswers(prev => ({ ...prev, [problemId]: optionIdx }));
    const isCorrect = optionIdx === correctIdx;
    const usedHint = Boolean(revealedHints[problemId]);
    recordConceptAttempt(activeLesson.id, activeLesson.title, isCorrect, 15, usedHint);
  };

  const toggleHint = (problemId: string) => {
    setRevealedHints(prev => ({ ...prev, [problemId]: !prev[problemId] }));
  };

  const handleTriggerRegeneration = async () => {
    setIsGenerating(true);
    try {
      const result = await generateLessonPipeline({
        lessonId: activeLesson.id,
        title: activeLesson.title,
        moduleTitle: activeLesson.moduleTitle,
        level: activeLesson.level,
        depth: selectedDepth,
        objectives: activeLesson.learningObjectives,
        prerequisites: activeLesson.prerequisites,
        existingMetadata: activeLesson
      }, (state) => {
        setGenerationState(state);
      });

      setActiveLesson(result.lesson);
      saveGeneratedLesson(result.lesson, selectedDepth);
    } catch {
      setGenerationState({
        step: 'ERROR',
        message: 'Generation failed. Restoring previous verified state.',
        progressPercent: 100
      });
    } finally {
      setTimeout(() => {
        setIsGenerating(false);
      }, 600);
    }
  };

  const isContentEmpty = !activeLesson.coreTheory || activeLesson.coreTheory.trim().length < 50;

  // iPhone standalone PWA: same safe-area compensation as the app header
  // (see Header.tsx). This reader is fixed inset-0, so without
  // pt-[env(safe-area-inset-top)] its top bar — including the Back/close
  // control — renders inside the 47px system status band, where iOS
  // paints the clock/island over it and claims touches that start there.
  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Lesson: ${activeLesson.title}`}
      id="full-screen-study-container"
      className="fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col h-screen h-[100dvh] max-h-[100dvh] overflow-hidden select-text pt-[env(safe-area-inset-top,0px)]"
    >
      {/* 1. TOP COMPACT HEADER */}
      <header className="lesson-header shrink-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-3 sm:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 max-sm:flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <button
            id="back-to-curriculum-btn"
            onClick={onClose}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-amber-500/40 text-slate-200 hover:text-white text-xs sm:text-sm font-bold transition-colors shrink-0 shadow-sm"
            title="Back to Lessons"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span>Back</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider hidden sm:inline">
                {activeLesson.moduleTitle}
              </span>
              <span className="px-2 py-0.5 text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded-full">
                Step {currentStep} of {totalSteps}
              </span>
              {activeLesson.contentStatus && (
                <span className={`px-2 py-0.5 text-xs font-bold uppercase rounded-full border hidden md:inline-flex ${
                  activeLesson.contentStatus === 'REVIEWED' || activeLesson.contentStatus === 'PUBLISHED'
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                    : activeLesson.contentStatus === 'SOURCE_GROUNDED'
                    ? 'bg-sky-500/10 text-sky-300 border-sky-500/30'
                    : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                }`}>
                  {activeLesson.contentStatus}
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white line-clamp-2 sm:line-clamp-none sm:truncate sm:max-w-md lg:max-w-xl">
              {activeLesson.title}
            </h2>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Canonical Lesson Prev / Next Navigation */}
          <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-800 rounded-lg p-0.5">
            <button
              id="study-prev-lesson-btn"
              type="button"
              disabled={!navigation.prevLesson}
              onClick={() => {
                if (!navigation.prevLesson) return;
                setActiveLesson(navigation.prevLesson);
                setCurrentStep(1);
                onNavigateToLesson?.(navigation.prevLesson);
              }}
              title={navigation.prevLesson ? `Previous Lesson: ${navigation.prevLesson.title}` : 'First lesson in curriculum'}
              aria-label="Previous Lesson"
              className="p-1.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 text-[11px] font-mono text-slate-400 hidden sm:inline">
              {navigation.index >= 0 ? `${navigation.index + 1}/${navigation.total}` : ''}
            </span>
            <button
              id="study-next-lesson-btn"
              type="button"
              disabled={!navigation.nextLesson}
              onClick={() => {
                if (!navigation.nextLesson) return;
                setActiveLesson(navigation.nextLesson);
                setCurrentStep(1);
                onNavigateToLesson?.(navigation.nextLesson);
              }}
              title={navigation.nextLesson ? `Next Lesson: ${navigation.nextLesson.title}` : 'Last lesson in curriculum'}
              aria-label="Next Lesson"
              className="p-1.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Integrity Validation Badge */}
          <button
            id="header-integrity-badge"
            onClick={() => setIntegrityModalOpen(true)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all border min-w-0 ${
              validationReport.status === 'VERIFIED_READY'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                : validationReport.status === 'GENERATED_VALIDATED'
                ? 'bg-sky-500/10 border-sky-500/30 text-sky-300 hover:bg-sky-500/20'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
            }`}
            title="Inspect 10-Point Technical Integrity Audit"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline font-mono">{validationReport.overallScore}/100</span>
            <span className="text-[11px] font-bold truncate max-w-[8rem] sm:max-w-none">{getLessonIntegrityStatusLabel(validationReport.status)}</span>
          </button>

          {/* Learning Footprint Export Button */}
          <button
            id="header-footprint-btn"
            onClick={() => setFootprintModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-amber-300 hover:text-amber-200 text-xs sm:text-sm font-semibold transition-all shadow-sm"
            title="Review and download your saved notes, bookmarks, and learning footprint summary"
          >
            <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Footprint</span>
          </button>

          <button
            id="header-teach-me-again-btn"
            onClick={() => setTeachModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/20 to-amber-600/20 hover:from-amber-500/30 hover:to-amber-600/30 border border-amber-500/40 text-amber-300 text-xs sm:text-sm font-semibold transition-all shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
            <span className="hidden sm:inline">Teach Me Again</span>
          </button>

          <button
            id="header-ask-mentor-btn"
            onClick={() => onOpenMentorWithPrompt(`I am studying "${activeLesson.title}". Can you explain how this concept is applied in modern electronics?`)}
            className="p-1.5 min-h-[40px] sm:px-3 sm:py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs sm:text-sm font-medium transition-colors flex items-center justify-center gap-1.5"
            title="Ask AI Mentor"
          >
            <MessageSquare className="w-4 h-4 text-sky-400" />
            <span className="hidden sm:inline">Ask Mentor</span>
          </button>
        </div>
      </header>

      {/* STEP PROGRESS BAR */}
      <div className="w-full bg-slate-900 h-1.5 shrink-0">
        <div 
          className="bg-gradient-to-r from-amber-500 to-amber-400 h-full transition-all duration-300 ease-out"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        />
      </div>

      {/* DYNAMIC PIPELINE LOADING OVERLAY */}
      {isGenerating && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-950/95 space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center animate-pulse">
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
          </div>
          <div className="text-center space-y-2 max-w-md">
            <h3 className="text-xl font-bold text-white">Synthesizing Lesson Module</h3>
            <p className="text-sm text-slate-400 font-mono">{generationState.message || 'Processing engineering pipeline...'}</p>
          </div>
          <div className="w-64 bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
            <div 
              className="bg-amber-400 h-full transition-all duration-300"
              style={{ width: `${generationState.progressPercent}%` }}
            />
          </div>
          <div className="text-xs text-slate-500 font-mono">
            Pipeline Step: {generationState.step}
          </div>
        </div>
      )}

      {/* EMPTY LESSON FALLBACK */}
      {!isGenerating && isContentEmpty && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
            <BookOpen className="w-8 h-8 text-amber-400" />
          </div>
          <div className="space-y-2 max-w-md">
            <h2 className="text-2xl font-bold text-white">Lesson content not generated yet.</h2>
            <p className="text-sm text-slate-400">
              This curriculum topic is ready for on-demand dynamic generation using authoritative textbook evidence and rigorous mathematical validation.
            </p>
          </div>
          <button
            onClick={handleTriggerRegeneration}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Lesson</span>
          </button>
        </div>
      )}

      {/* 2. MAIN SCROLLABLE READING WORKSPACE */}
      {!isGenerating && !isContentEmpty && (
        <main 
          id="study-content-viewport"
          className="lesson-content flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 sm:px-6 md:px-8 py-4 sm:py-8"
        >
          <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 pb-8">

            {/* STEP 1: OBJECTIVES, PREREQUISITES & INTUITIVE ANALOGY */}
            {currentStep === 1 && (
              <div className="space-y-8 animate-fadeIn">

                {/* Visual-First: introductory real-world visual (Stage 1 of the standard) */}
                <VisualsBlock lesson={activeLesson} placement="INTRO" />

                {/* Non-blocking Prerequisite Advisory Banner */}
                {!prereqStatus.isMet && (
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-sm font-bold text-amber-300">Recommended Prerequisites</h4>
                        <p className="text-xs text-slate-300 mt-0.5">
                          This lesson builds on prior concepts: <strong className="text-amber-400">{prereqStatus.missingPrereqs.join(', ')}</strong>. You can study this lesson now or review prerequisites first.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Header Box */}
                <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-850 p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-xl">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">
                    <Compass className="w-4 h-4" />
                    <span>Module Overview & Goal</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
                    {activeLesson.title}
                  </h2>
                  <p className="mt-3 text-base sm:text-lg text-slate-300 leading-relaxed font-sans">
                    {sanitizeLessonText(activeLesson.shortDescription)}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 pt-4 border-t border-slate-800 text-xs text-slate-400">
                    <span className="flex items-center gap-1">⏱️ Est. Study Time: <strong>{activeLesson.estimatedMinutes} mins</strong></span>
                    <span>•</span>
                    <span>Level: <strong className="text-slate-200">{activeLesson.level.replace(/_/g, ' ')}</strong></span>
                  </div>
                </div>

                {/* Actionable Learning Objectives */}
                <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center gap-2.5 mb-4 text-amber-400">
                    <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight">
                      Mastery Objectives
                    </h3>
                  </div>
                  <p className="text-sm sm:text-base text-slate-300 mb-4 font-medium">
                    By the end of this guided session, you will be able to:
                  </p>
                  <ul className="space-y-3">
                    {activeLesson.learningObjectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-slate-200 text-base sm:text-lg leading-relaxed">
                        <span className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{sanitizeLessonText(obj)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Intuitive Physical Analogy */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center gap-2.5 mb-4 text-sky-400">
                    <Lightbulb className="w-5 h-5 text-sky-400 shrink-0" />
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                      Physical Intuition & Mental Model
                    </h3>
                  </div>
                  <p className="text-base sm:text-lg text-slate-200 leading-relaxed font-sans">
                    {sanitizeLessonText(activeLesson.intuitionAnalogy)}
                  </p>
                </div>

                {/* Prerequisites */}
                {activeLesson.prerequisites.length > 0 && (
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Prerequisites for this lesson:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {activeLesson.prerequisites.map((p, idx) => (
                        <span key={idx} className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-medium text-slate-300 border border-slate-700">
                          ✓ {sanitizeLessonText(p)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* STEP 2: MICROSCOPIC PHYSICS & CORE THEORY */}
            {currentStep === 2 && (
              <div className="space-y-8 animate-fadeIn">
                
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center gap-2.5 mb-4 text-purple-400">
                    <Flame className="w-5 h-5 text-purple-400 shrink-0" />
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                      Microscopic Physics & Electron Dynamics
                    </h3>
                  </div>
                  <p className="text-base sm:text-lg text-slate-200 leading-relaxed font-sans">
                    {sanitizeLessonText(activeLesson.microscopicPhysics)}
                  </p>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center gap-2.5 mb-4 text-amber-400">
                    <Layers className="w-5 h-5 text-amber-400 shrink-0" />
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                      Core Theory & Governing Principles
                    </h3>
                  </div>
                  <p className="text-base sm:text-lg text-slate-200 leading-relaxed whitespace-pre-line font-sans">
                    {sanitizeLessonText(activeLesson.coreTheory)}
                  </p>
                </div>

                {/* Punjabi Concept Summary */}
                {activeLesson.punjabiSummary && (
                  <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-6 shadow-sm">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm mb-2">
                      <span>ਪੰਜਾਬੀ ਸੰਖੇਪ (Punjabi Conceptual Summary)</span>
                    </div>
                    <p className="text-base text-emerald-400 leading-relaxed font-sans">
                      {sanitizeLessonText(activeLesson.punjabiSummary)}
                    </p>
                  </div>
                )}

                {/* Visual-First: labelled explanatory diagram for the theory step */}
                <VisualsBlock lesson={activeLesson} placement="THEORY" excludePrimary />

              </div>
            )}

            {/* STEP 3: MATHEMATICAL MODEL, DERIVATIONS & WORKED EXAMPLE */}
            {currentStep === 3 && (
              <div className="space-y-8 animate-fadeIn">
                
                {/* Equations Cards */}
                <div className="space-y-6">
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Mathematical Models & Formulae
                  </h3>

                  {activeLesson.mathematicalModel.map((eq) => (
                    <div 
                      key={eq.id}
                      className="bg-slate-900 border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-lg hover:border-amber-500/40 transition-all"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-base sm:text-lg font-bold text-amber-300">
                          {eq.name}
                        </h4>
                        {eq.calculatorFormulaId && (
                          <button
                            onClick={() => onOpenCalculatorFormula(eq.calculatorFormulaId!)}
                            className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                          >
                            <CalcIcon className="w-3.5 h-3.5" />
                            <span>Calculate in Engine</span>
                          </button>
                        )}
                      </div>

                      {/* Prominent LaTeX Equation Box */}
                      <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 flex items-center justify-center my-4 overflow-x-auto text-xl sm:text-2xl text-white font-mono">
                        <MathRenderer latex={eq.latex} fallbackText={eq.plain} block={true} />
                      </div>

                      {/* Variable Definitions Table */}
                      <div className="mt-4 pt-4 border-t border-slate-800">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                          Variable Definitions:
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {eq.variables.map((v, vIdx) => (
                            <div key={vIdx} className="bg-slate-950/60 px-3 py-2 rounded-lg text-xs sm:text-sm flex items-center justify-between gap-2">
                              <span className="font-mono font-bold text-amber-400">
                                <MathRenderer latex={v.symbol} inline={true} />
                              </span>
                              <span className="text-slate-300">{v.meaning}</span>
                              <span className="text-slate-400 font-mono text-[11px] bg-slate-800 px-1.5 py-0.5 rounded">{v.unit}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {eq.workedSubstitution && (
                        <div className="mt-4 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs sm:text-sm text-slate-300 flex items-center justify-between">
                          <div>
                            <span className="text-slate-400 mr-2">Worked Substitution:</span>
                            <span className="font-mono text-emerald-300">
                              <MathTextRenderer text={eq.workedSubstitution} />
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Step-by-Step Derivation */}
                {activeLesson.derivationSteps.length > 0 && (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
                    <h4 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center gap-2">
                      <CalcIcon className="w-5 h-5 text-indigo-400" />
                      Step-by-Step Mathematical Derivation
                    </h4>
                    <ol className="space-y-3">
                      {activeLesson.derivationSteps.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-3 text-slate-300 text-sm sm:text-base leading-relaxed">
                          <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {sIdx + 1}
                          </span>
                          <span>
                            <MathTextRenderer text={sanitizeLessonText(step)} />
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Comprehensive Worked Engineering Example */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-500/30 rounded-2xl p-6 sm:p-8 shadow-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-amber-400 font-bold text-base sm:text-lg">
                      <Sparkles className="w-5 h-5" />
                      <span>Worked Engineering Example</span>
                    </div>
                    {activeLesson.workedExample.calculatorId && (
                      <button
                        onClick={() => onOpenCalculatorFormula(activeLesson.workedExample.calculatorId!)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 hover:bg-amber-400 transition-colors"
                      >
                        <CalcIcon className="w-3.5 h-3.5" />
                        <span>Test in Calculator</span>
                      </button>
                    )}
                  </div>

                  <p className="text-base sm:text-lg text-white font-medium mb-4">
                    <MathTextRenderer text={sanitizeLessonText(activeLesson.workedExample.problemStatement)} />
                  </p>

                  {/* Given parameters */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 mb-4">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Given Parameters:</p>
                    <div className="flex flex-wrap gap-3">
                      {Object.entries(activeLesson.workedExample.givenValues).map(([k, v]) => (
                        <span key={k} className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-mono text-amber-300 border border-slate-700">
                          {k}: <strong>{v}</strong>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Solution Steps */}
                  <div className="space-y-2 mb-4">
                    {activeLesson.workedExample.stepByStepSolution.map((solStep, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-200">
                        <span className="text-amber-400 font-bold">↳</span>
                        <span>
                          <MathTextRenderer text={sanitizeLessonText(solStep)} />
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between">
                    <span className="text-xs uppercase font-bold text-emerald-400">Final Computed Answer</span>
                    <span className="font-mono text-base sm:text-lg font-bold text-emerald-300">
                      <MathTextRenderer text={activeLesson.workedExample.finalAnswer} />
                    </span>
                  </div>
                </div>

                {/* Additional worked examples (optional workedExamples[] — same card, rendered when a lesson carries more than one) */}
                {(activeLesson.workedExamples ?? []).map((extraExample, extraIdx) => (
                  <div key={extraIdx} className="bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-500/30 rounded-2xl p-6 sm:p-8 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2 text-amber-400 font-bold text-base sm:text-lg">
                        <Sparkles className="w-5 h-5" />
                        <span>Additional Worked Example</span>
                      </div>
                      {extraExample.calculatorId && (
                        <button
                          onClick={() => onOpenCalculatorFormula(extraExample.calculatorId!)}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 hover:bg-amber-400 transition-colors"
                        >
                          <CalcIcon className="w-3.5 h-3.5" />
                          <span>Test in Calculator</span>
                        </button>
                      )}
                    </div>

                    <p className="text-base sm:text-lg text-white font-medium mb-4">
                      <MathTextRenderer text={sanitizeLessonText(extraExample.problemStatement)} />
                    </p>

                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 mb-4">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Given Parameters:</p>
                      <div className="flex flex-wrap gap-3">
                        {Object.entries(extraExample.givenValues).map(([k, v]) => (
                          <span key={k} className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-mono text-amber-300 border border-slate-700">
                            {k}: <strong>{v}</strong>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      {extraExample.stepByStepSolution.map((solStep, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-200">
                          <span className="text-amber-400 font-bold">↳</span>
                          <span>
                            <MathTextRenderer text={sanitizeLessonText(solStep)} />
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between">
                      <span className="text-xs uppercase font-bold text-emerald-400">Final Computed Answer</span>
                      <span className="font-mono text-base sm:text-lg font-bold text-emerald-300">
                        <MathTextRenderer text={extraExample.finalAnswer} />
                      </span>
                    </div>
                  </div>
                ))}

              </div>
            )}

            {/* STEP 4: CIRCUIT DIAGRAM, WORKBENCH, SIMULATION & MEASUREMENT */}
            {currentStep === 4 && (
              <div className="space-y-8 animate-fadeIn">

                {/* Visual-First: the lesson's MAIN visual — an original SVG diagram.
                    When a lesson has a primary visual it replaces the legacy ASCII
                    schematic card below as the main visual (the ASCII data is kept
                    in the lesson file; it is simply no longer the headline visual). */}
                {primaryVisual(activeLesson) && (
                  <VisualCard visual={primaryVisual(activeLesson)!} />
                )}

                {/* Visual-First: process / mechanism diagrams */}
                <VisualsBlock lesson={activeLesson} placement="MECHANISM" excludePrimary />

                {/* Code Examples (Arduino sketches — rendered when the lesson carries codeExamples) */}
                {activeLesson.codeExamples && activeLesson.codeExamples.length > 0 && (
                  <div className="space-y-6">
                    {activeLesson.codeExamples.map((ex) => (
                      <div key={ex.id} id={`lesson-code-${ex.id}`} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
                        <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                          <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg sm:text-xl">
                            <Code2 className="w-5 h-5" />
                            <span>{ex.title}</span>
                          </div>
                          <span className="px-2 py-0.5 text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded-full">
                            Arduino Uno sketch
                          </span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">
                          {sanitizeLessonText(ex.explanation)}
                        </p>
                        <div className="bg-slate-950 p-4 sm:p-6 rounded-xl border border-slate-800 my-4 overflow-x-auto shadow-inner"><pre className="font-mono text-xs sm:text-sm leading-relaxed text-emerald-300">{ex.code}</pre></div>
                        {ex.lineNotes && ex.lineNotes.length > 0 && (
                          <div className="mt-4">
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Line by line</p>
                            <ul className="space-y-2">
                              {ex.lineNotes.map((ln, lnIdx) => (
                                <li key={lnIdx} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-200 leading-relaxed flex-wrap">
                                  <span className="px-2 py-0.5 rounded bg-slate-800 font-mono text-xs text-emerald-300 border border-slate-700 shrink-0">{ln.line}</span>
                                  <span>{sanitizeLessonText(ln.note)}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Circuit Schematic Card (legacy ASCII — shown only when no primary visual replaces it) */}
                {!primaryVisual(activeLesson) && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-sky-400 font-bold text-lg sm:text-xl">
                      <Cpu className="w-5 h-5" />
                      <span>{activeLesson.circuitDiagram.title || 'Circuit Schematic'}</span>
                    </div>
                    {activeLesson.circuitDiagram.workbenchPresetId && (
                      <button
                        onClick={() => onOpenWorkbenchPreset(activeLesson.circuitDiagram.workbenchPresetId!)}
                        className="px-3.5 py-1.5 rounded-lg bg-sky-500 text-slate-950 text-xs sm:text-sm font-bold flex items-center gap-1.5 hover:bg-sky-400 transition-colors shadow-md shadow-sky-500/20"
                      >
                        <Zap className="w-4 h-4 fill-slate-950" />
                        <span>Open in Workbench</span>
                      </button>
                    )}
                  </div>

                  {/* ASCII / Visual Schematic Diagram */}
                  {activeLesson.circuitDiagram.asciiDiagram ? (
                    <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 my-4 overflow-x-auto text-emerald-400 font-mono text-xs sm:text-sm leading-relaxed shadow-inner">
                      <pre>{activeLesson.circuitDiagram.asciiDiagram}</pre>
                    </div>
                  ) : (
                    <div className="bg-slate-950/80 p-6 rounded-xl border border-slate-800 my-4 text-center text-slate-400 text-xs">
                      Schematic not available for this lesson.
                    </div>
                  )}

                  {/* Schematic Nodes List */}
                  {activeLesson.circuitDiagram.schematicNodes && activeLesson.circuitDiagram.schematicNodes.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Circuit Nodes:</p>
                      <div className="flex flex-wrap gap-2">
                        {activeLesson.circuitDiagram.schematicNodes.map((node, nIdx) => (
                          <span key={nIdx} className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-medium text-slate-300 border border-slate-700">
                            {node}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                )}

                {/* Simulation Procedure (if available) */}
                {activeLesson.simulationProcedure && (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
                    <div className="flex items-center gap-2 text-sky-400 font-bold text-lg sm:text-xl mb-4">
                      <Terminal className="w-5 h-5 text-sky-400" />
                      <span>Circuit Simulation Procedure ({activeLesson.simulationProcedure.tool})</span>
                    </div>
                    <div className="space-y-4">
                      {activeLesson.simulationProcedure.steps && activeLesson.simulationProcedure.steps.length > 0 && (
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Simulation Steps:</p>
                          <ol className="space-y-2">
                            {activeLesson.simulationProcedure.steps.map((step: string, sIdx: number) => (
                              <li key={sIdx} className="text-sm text-slate-200 flex items-start gap-2">
                                <span className="text-sky-400 font-bold">{sIdx + 1}.</span>
                                <span>{sanitizeLessonText(step)}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm">
                        <span className="text-slate-400 mr-2">Expected Convergence:</span>
                        <strong className="text-sky-300 font-mono">{activeLesson.simulationProcedure.expectedResult}</strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* Real-World Bench Measurement Procedure */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
                  <div className="flex items-center gap-2 text-amber-400 font-bold text-lg sm:text-xl mb-4">
                    <Wrench className="w-5 h-5 text-amber-400" />
                    <span>Bench Measurement Procedure ({activeLesson.measurementProcedure.tool})</span>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Measurement Steps:</p>
                      <ol className="space-y-2.5">
                        {activeLesson.measurementProcedure.steps.map((mStep, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-200">
                            <span className="text-amber-400 font-bold">{idx + 1}.</span>
                            <span>{sanitizeLessonText(mStep)}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm">
                      <span className="text-slate-400 mr-2">Expected Reading:</span>
                      <strong className="text-emerald-300 font-mono">{activeLesson.measurementProcedure.expectedReading}</strong>
                    </div>

                    {activeLesson.measurementProcedure.safetyPrecautions.length > 0 && (
                      <div className="p-4 rounded-xl bg-red-950/30 border border-red-500/30">
                        <div className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase mb-1">
                          <AlertTriangle className="w-4 h-4" />
                          <span>Critical Safety Warnings</span>
                        </div>
                        <ul className="list-disc pl-5 text-xs sm:text-sm text-red-400 space-y-1">
                          {activeLesson.measurementProcedure.safetyPrecautions.map((safe, idx) => (
                            <li key={idx}>{sanitizeLessonText(safe)}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* STEP 5: PRACTICAL INTERPRETATION, MISCONCEPTIONS & TROUBLESHOOTING */}
            {currentStep === 5 && (
              <div className="space-y-8 animate-fadeIn">
                
                {/* Practical Hardware Interpretation */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-4">
                    Practical Hardware & Production Design Advice
                  </h3>
                  <ul className="space-y-3">
                    {activeLesson.practicalInterpretation.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-slate-200 text-base sm:text-lg leading-relaxed">
                        <span className="text-amber-400 font-bold text-lg">•</span>
                        <span>{sanitizeLessonText(tip)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Common Misconceptions */}
                <div className="space-y-4">
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    Common Engineering Misconceptions
                  </h3>
                  {activeLesson.commonMisconceptions.map((item, idx) => (
                    <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
                      <div className="flex items-start gap-2 text-red-400 text-sm sm:text-base font-semibold">
                        <span className="text-base">❌</span>
                        <span>Misconception: "{sanitizeLessonText(item.misconception)}"</span>
                      </div>
                      <div className="flex items-start gap-2 text-emerald-300 text-sm sm:text-base pl-6">
                        <span className="text-base">✅</span>
                        <span>Reality: {sanitizeLessonText(item.scientificReality)}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Troubleshooting Matrix */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-4 flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-amber-400" />
                    <span>Bench Troubleshooting Matrix</span>
                  </h3>
                  <div className="space-y-4">
                    {activeLesson.troubleshootingMatrix.map((tc, idx) => (
                      <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs sm:text-sm">
                        <div className="text-amber-400 font-bold">
                          Symptom: <span className="text-white font-normal">{sanitizeLessonText(tc.symptom)}</span>
                        </div>
                        <div className="text-slate-400">
                          Probable Cause: <span className="text-slate-200">{sanitizeLessonText(tc.probableCause)}</span>
                        </div>
                        <div className="text-sky-400">
                          Diagnostic Check: <span className="text-slate-200">{sanitizeLessonText(tc.diagnosticCheck)}</span>
                        </div>
                        <div className="text-emerald-400 font-semibold">
                          Remedy: <span className="text-emerald-400">{sanitizeLessonText(tc.remedy)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Visual-First: practical-application visual */}
                <VisualsBlock lesson={activeLesson} placement="APPLICATION" />

              </div>
            )}

            {/* STEP 6: PRACTICE QUESTIONS, MASTERY CHECK & TEXTBOOK REFERENCES */}
            {currentStep === 6 && (
              <div className="space-y-8 animate-fadeIn">
                
                {/* Practice Questions */}
                <div className="space-y-6">
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    Practice Assessment & Active Recall
                  </h3>

                  {activeLesson.practiceQuestions.map((q, qIdx) => {
                    const selected = selectedAnswers[q.id];
                    const hasAnswered = selected !== undefined;
                    const isCorrect = selected === q.correctOptionIndex;
                    const isHintRevealed = revealedHints[q.id];

                    return (
                      <div key={q.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                            Question {qIdx + 1}
                          </span>
                          <button
                            onClick={() => toggleHint(q.id)}
                            className="text-xs font-semibold text-slate-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>{isHintRevealed ? 'Hide Hint' : 'Show Hint'}</span>
                          </button>
                        </div>

                        <p className="text-base sm:text-lg font-medium text-white">
                          <MathTextRenderer text={sanitizeLessonText(q.question)} />
                        </p>

                        {isHintRevealed && (
                          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300">
                            💡 <strong>Hint:</strong> <MathTextRenderer text={sanitizeLessonText(q.hint)} />
                          </div>
                        )}

                        {/* Options */}
                        <div className="space-y-2.5">
                          {q.options.map((opt, optIdx) => {
                            let optStyle = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700';
                            if (hasAnswered) {
                              if (optIdx === q.correctOptionIndex) {
                                optStyle = 'bg-emerald-500/15 border-emerald-500 text-emerald-400 font-semibold';
                              } else if (optIdx === selected) {
                                optStyle = 'bg-red-500/10 border-red-500 text-red-400';
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => selectAnswer(q.id, optIdx, q.correctOptionIndex)}
                                className={`w-full text-left p-4 rounded-xl border transition-all text-sm sm:text-base flex items-center justify-between ${optStyle}`}
                              >
                                <span>
                                  <MathTextRenderer text={sanitizeLessonText(opt)} />
                                </span>
                                {hasAnswered && optIdx === q.correctOptionIndex && (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {hasAnswered && (
                          <div className={`p-4 rounded-xl text-xs sm:text-sm ${isCorrect ? 'bg-emerald-950/30 border border-emerald-500/30 text-emerald-300' : 'bg-amber-950/30 border border-amber-500/30 text-amber-300'}`}>
                            <p className="font-bold mb-1">{isCorrect ? '✅ Correct Answer!' : '⚠️ Review Explanation:'}</p>
                            <p>
                              <MathTextRenderer text={sanitizeLessonText(q.explanation)} />
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Mastery Self-Rubric Check */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                    Mastery Application Prompt
                  </h3>
                  <p className="text-base text-slate-300 mb-4 font-sans">
                    {sanitizeLessonText(activeLesson.masteryCheck.prompt)}
                  </p>

                  <textarea
                    aria-label="Your solution or derivation for the mastery prompt"
                    value={masteryInput}
                    onChange={(e) => setMasteryInput(e.target.value)}
                    placeholder="Type your brief solution or derivation here..."
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />

                  <div className="mt-4 flex items-center justify-between">
                    <button
                      onClick={() => setMasteryChecked(!masteryChecked)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-semibold text-amber-400 transition-colors"
                    >
                      {masteryChecked ? 'Hide Solution Rubric' : 'Check Solution Rubric'}
                    </button>
                  </div>

                  {masteryChecked && (
                    <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                        Mastery Evaluation Criteria:
                      </p>
                      <ul className="space-y-1.5">
                        {activeLesson.masteryCheck.rubricCriteria.map((crit, cIdx) => (
                          <li key={cIdx} className="text-xs sm:text-sm text-emerald-300 flex items-start gap-2">
                            <span>✓</span>
                            <span>{sanitizeLessonText(crit)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Authentic Textbook References & "Study in Book Reader" Bridges */}
                {activeLesson.bookReferences.length > 0 && (
                  <div className="bg-gradient-to-br from-indigo-950/30 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 sm:p-8 shadow-md">
                    <div className="flex items-center gap-2.5 mb-4 text-indigo-400">
                      <BookOpen className="w-5 h-5" />
                      <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                        Textbook Deep-Dive & Source Readings
                      </h3>
                    </div>
                    <p className="text-sm text-slate-300 mb-4">
                      Jump directly to the authoritative textbook chapter and page in the integrated AI Book Reader:
                    </p>

                    <div className="space-y-3">
                      {activeLesson.bookReferences.map((ref, rIdx) => (
                        <div 
                          key={rIdx}
                          className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-indigo-500/50 transition-colors"
                        >
                          <div>
                            <h4 className="text-sm font-bold text-white">
                              {ref.bookTitle} <span className="text-xs font-normal text-slate-400">by {ref.author}</span>
                            </h4>
                            <p className="text-xs text-indigo-300 mt-0.5">
                              {ref.chapter} • Page {ref.pageNumber} ("{ref.sectionTitle}")
                            </p>
                            {ref.quoteSnippet && (
                              <p className="text-[11px] text-slate-400 italic mt-1 line-clamp-1">
                                "{ref.quoteSnippet}"
                              </p>
                            )}
                          </div>

                          <button
                            onClick={() => {
                              onClose();
                              onOpenBookAtPage(ref.bookId, ref.pageNumber);
                            }}
                            className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-on-accent text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shrink-0 shadow-sm"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Read Page {ref.pageNumber}</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}

          </div>
        </main>
      )}

      {/* 3. STICKY SAFE-AREA BOTTOM NAVIGATION BAR */}
      <footer className="lesson-footer shrink-0 z-30 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-3 sm:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2">
        
        {/* Previous Step or Back to Lessons Button */}
        <button
          id="study-prev-btn"
          onClick={currentStep === 1 ? onClose : handlePrev}
          disabled={isGenerating}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
        >
          {currentStep === 1 ? (
            <>
              <ArrowLeft className="w-4 h-4 text-amber-400" />
              <span>Back to Lessons</span>
            </>
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Step</span>
            </>
          )}
        </button>

        {/* Center Indicator */}
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <div
              key={idx}
              className={`h-2 rounded-full transition-all duration-300 ${
                currentStep === idx + 1
                  ? 'w-6 bg-emerald-500'
                  : currentStep > idx + 1
                  ? 'w-2 bg-emerald-500'
                  : 'w-2 bg-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Next / Complete Button */}
        <button
          id="study-next-btn"
          onClick={handleNext}
          disabled={isGenerating || isContentEmpty}
          className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all ${
            isGenerating || isContentEmpty
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 shadow-amber-500/20'
          }`}
        >
          <span>{currentStep === totalSteps ? 'Complete Lesson' : 'Next Step'}</span>
          {currentStep === totalSteps ? (
            <Check className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>

      </footer>

      {/* Teach Me Again Modal */}
      <TeachMeAgainModal
        lesson={activeLesson}
        isOpen={teachModalOpen}
        onClose={() => setTeachModalOpen(false)}
        onOpenWorkbenchPreset={onOpenWorkbenchPreset}
        onOpenCalculatorFormula={onOpenCalculatorFormula}
      />

      {/* Lesson Content Integrity Auditor Modal */}
      <LessonIntegrityModal
        isOpen={integrityModalOpen}
        onClose={() => setIntegrityModalOpen(false)}
        report={validationReport}
        onRegenerate={handleTriggerRegeneration}
      />

      {/* Learning Footprint Export & Review Modal */}
      <LearningFootprintModal
        isOpen={footprintModalOpen}
        onClose={() => setFootprintModalOpen(false)}
        localNotes={localNotes}
        localBookmarks={localBookmarks}
        completedLessonIds={completedLessonIds}
        activeLesson={{
          id: activeLesson.id,
          title: activeLesson.title,
          moduleTitle: activeLesson.moduleTitle
        }}
        onOpenBookAtPage={onOpenBookAtPage}
      />
    </div>
  );
};
