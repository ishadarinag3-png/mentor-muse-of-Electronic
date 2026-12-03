// src/components/syllabus/SyllabusLessonModal.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  X, 
  BookOpen, 
  Clock, 
  Cpu, 
  Calculator as CalcIcon, 
  Zap, 
  ShieldAlert, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  Languages, 
  Sparkles, 
  MessageSquare,
  Activity,
  ChevronRight,
  ChevronLeft,
  Layers,
  ArrowRight,
  ArrowLeft,
  Shield,
  FileCheck
} from 'lucide-react';
import { 
  SyllabusLessonNode, 
  SyllabusFolder, 
  SyllabusModule, 
  SyllabusChapter, 
  SyllabusTopic,
  SafetyClassification 
} from '../../lib/syllabus/types';
import { getConceptMastery, recordConceptAttempt, setConceptMasteryLevel, ConceptMasteryRecord } from '../../lib/curriculum/masteryStore';
import { FORMULA_REGISTRY } from '../../lib/calculator/formulaRegistry';
import { getLessonContextById } from '../../lib/syllabus/syllabusRegistry';
import { MathTextRenderer } from '../common/MathRenderer';
import { VisualCard } from '../study/LessonVisuals';
import type { LessonVisual } from '../../lib/curriculum/types';
import { useModalFocus } from '../../lib/useModalFocus';

interface SyllabusLessonModalProps {
  lesson: SyllabusLessonNode;
  folder: SyllabusFolder;
  module: SyllabusModule;
  chapter: SyllabusChapter;
  topic: SyllabusTopic;
  onClose: () => void;
  onOpenBookAtPage: (bookId: string, pageNumber: number) => void;
  onOpenCalculatorFormula?: (formulaId: string) => void;
  onOpenWorkbenchPreset?: (presetId: string) => void;
  onOpenMentorWithPrompt?: (prompt: string) => void;
  onMasteryUpdated?: () => void;
  onNavigateToLesson?: (lessonId: string) => void;
}

export type LessonPageTab = 
  | 'concept' 
  | 'hardware' 
  | 'math' 
  | 'bench' 
  | 'troubleshoot' 
  | 'depth' 
  | 'punjabi' 
  | 'quiz' 
  | 'sources';

export const LESSON_PAGES: { id: LessonPageTab; label: string; icon: any; shortTitle: string }[] = [
  { id: 'concept', label: '1. Physical Intuition', icon: Sparkles, shortTitle: 'Physical Intuition' },
  { id: 'hardware', label: '2. Hardware & Schematics', icon: Cpu, shortTitle: 'Hardware' },
  { id: 'math', label: '3. Math & Derivations', icon: CalcIcon, shortTitle: 'Math & Derivations' },
  { id: 'bench', label: '4. Bench & Measurements', icon: Activity, shortTitle: 'Bench Lab' },
  { id: 'troubleshoot', label: '5. Troubleshooting', icon: ShieldAlert, shortTitle: 'Troubleshooting' },
  { id: 'depth', label: '6. 5-Level Depth', icon: Layers, shortTitle: 'Depth Analysis' },
  { id: 'punjabi', label: '7. ਪੰਜਾਬੀ Guide', icon: Languages, shortTitle: 'ਪੰਜਾਬੀ Guide' },
  { id: 'quiz', label: '8. Practice & Quiz', icon: HelpCircle, shortTitle: 'Practice Quiz' },
  { id: 'sources', label: '9. Sources & Standards', icon: BookOpen, shortTitle: 'Sources' }
];

export const SyllabusLessonModal: React.FC<SyllabusLessonModalProps> = ({
  lesson,
  folder,
  module,
  chapter,
  topic,
  onClose,
  onOpenBookAtPage,
  onOpenCalculatorFormula,
  onOpenWorkbenchPreset,
  onOpenMentorWithPrompt,
  onMasteryUpdated,
  onNavigateToLesson
}) => {
  const [activeTab, setActiveTab] = useState<LessonPageTab>('concept');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showQuizResults, setShowQuizResults] = useState<Record<string, boolean>>({});
  const [activeDepthLevel, setActiveDepthLevel] = useState<number>(2); // Default to Engineering level
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [masteryRecord, setMasteryRecord] = useState<ConceptMasteryRecord>(() => 
    getConceptMastery(lesson.id, lesson.title)
  );

  const contentRef = useRef<HTMLDivElement>(null);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  // FA-014: shared modal focus (focus-in, Tab trap, Esc via the existing
  // onClose, focus restore). This modal mounts only while open.
  const dialogRef = useModalFocus<HTMLDivElement>(true, onClose);

  const updateScrollProgressFromElement = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const scrollableHeight = el.scrollHeight - el.clientHeight;
    if (scrollableHeight <= 0) {
      setScrollProgress(0);
      return;
    }
    const pct = Math.min(100, Math.max(0, (el.scrollTop / scrollableHeight) * 100));
    setScrollProgress(pct);
  }, []);

  const handleContentScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    updateScrollProgressFromElement(e.currentTarget);
  }, [updateScrollProgressFromElement]);

  // Prevent background page scrolling while the lesson modal is open
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Sync mastery record and reset page to 'concept' when active lesson changes
  useEffect(() => {
    setMasteryRecord(getConceptMastery(lesson.id, lesson.title));
    setSelectedAnswers({});
    setShowQuizResults({});
    setActiveTab('concept');
    setScrollProgress(0);
    contentRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [lesson.id, lesson.title]);

  // Keep active tab button scrolled into view on mobile horizontal tab bar
  useEffect(() => {
    const container = tabsContainerRef.current;
    if (!container) return;
    const activeBtn = container.querySelector('[data-active-tab="true"]') as HTMLElement | null;
    if (activeBtn) {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  }, [activeTab]);

  // Derive chronological adjacent lessons and global index
  const lessonContext = getLessonContextById(lesson.id);
  const prevLesson = lessonContext?.previousLesson;
  const nextLesson = lessonContext?.nextLesson;
  const globalIndex = lessonContext?.globalIndex ?? 0;
  const totalLessons = lessonContext?.totalLessons ?? 0;

  // Cross-Syllabus Lesson Navigation
  const handleGoPreviousLesson = useCallback(() => {
    if (prevLesson && onNavigateToLesson) {
      onNavigateToLesson(prevLesson.id);
    }
  }, [prevLesson, onNavigateToLesson]);

  const handleGoNextLesson = useCallback(() => {
    if (nextLesson && onNavigateToLesson) {
      onNavigateToLesson(nextLesson.id);
    }
  }, [nextLesson, onNavigateToLesson]);

  // Intra-Lesson Page/Step Navigation
  const currentPageIndex = LESSON_PAGES.findIndex(p => p.id === activeTab);

  const handlePrevPage = useCallback(() => {
    if (currentPageIndex > 0) {
      setActiveTab(LESSON_PAGES[currentPageIndex - 1].id);
      setScrollProgress(0);
      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPageIndex]);

  const handleNextPage = useCallback(() => {
    if (currentPageIndex < LESSON_PAGES.length - 1) {
      setActiveTab(LESSON_PAGES[currentPageIndex + 1].id);
      setScrollProgress(0);
      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPageIndex]);

  // Keyboard navigation: Left/Right keys flip pages; Shift+Left/Right navigates across lessons
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        if (e.shiftKey || e.altKey) {
          if (prevLesson && onNavigateToLesson) {
            e.preventDefault();
            onNavigateToLesson(prevLesson.id);
          }
        } else {
          e.preventDefault();
          handlePrevPage();
        }
      } else if (e.key === 'ArrowRight') {
        if (e.shiftKey || e.altKey) {
          if (nextLesson && onNavigateToLesson) {
            e.preventDefault();
            onNavigateToLesson(nextLesson.id);
          }
        } else {
          e.preventDefault();
          handleNextPage();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, prevLesson, nextLesson, onNavigateToLesson, handlePrevPage, handleNextPage]);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    const question = lesson.practiceQuestions.find(q => q.id === questionId);
    const isCorrect = question ? optionIndex === question.correctIndex : false;
    
    setSelectedAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
    setShowQuizResults(prev => ({ ...prev, [questionId]: true }));
    
    const updated = recordConceptAttempt(lesson.id, lesson.title, isCorrect, 15, false);
    setMasteryRecord(updated);
    onMasteryUpdated?.();
  };

  const handleToggleMastered = () => {
    const newLevel = masteryRecord.level === 'MASTERED' ? 'COMPETENT' : 'MASTERED';
    const updated = setConceptMasteryLevel(lesson.id, lesson.title, newLevel);
    setMasteryRecord(updated);
    onMasteryUpdated?.();
  };

  // Derive safety styling
  const safetyClass = lesson.safetyClassification || 'SAFE_LOW_VOLTAGE_BEGINNER';
  const getSafetyBadge = (sc: SafetyClassification) => {
    switch (sc) {
      case 'SAFE_LOW_VOLTAGE_BEGINNER':
        return { label: 'Safe Low Voltage (Beginner)', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' };
      case 'LOW_VOLTAGE_SUPERVISED':
        return { label: 'Low Voltage (Supervised Lab)', bg: 'bg-sky-500/10 text-sky-400 border-sky-500/30' };
      case 'ADVANCED_LAB_ONLY':
        return { label: 'Advanced Lab Only', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30' };
      case 'MAINS_OR_HIGH_VOLTAGE_QUALIFIED_PERSONNEL_ONLY':
        return { label: 'High Voltage / Qualified Personnel Only', bg: 'bg-rose-500/20 text-rose-300 border-rose-500/50' };
      case 'SIMULATION_ONLY':
        return { label: 'Simulation Only (Theoretical)', bg: 'bg-purple-500/10 text-purple-400 border-purple-500/30' };
      default:
        return { label: 'Lab Safety Reviewed', bg: 'bg-slate-800 text-slate-300 border-slate-700' };
    }
  };
  const safetyBadge = getSafetyBadge(safetyClass);

  // Lessons carry their Visual-First visuals on the node — supplied by
  // stage0SyllabusAdapter for shared Stage-0 lessons, or authored in the
  // folder data for syllabus-only lessons: render those (new SVG diagrams
  // and photos) in place of the legacy ASCII art. Nodes without
  // curriculumVisuals keep their ASCII.
  const curriculumVisuals: LessonVisual[] = lesson.curriculumVisuals ?? [];
  const hasCurriculumVisuals = curriculumVisuals.length > 0;
  const primaryDiagramVisual =
    curriculumVisuals.find(v => v.primary && v.kind !== 'PHOTO') ??
    curriculumVisuals.find(v => v.kind === 'DIAGRAM');
  const introVisuals = curriculumVisuals.filter(v => v.placement === 'INTRO');
  const conceptVisuals = curriculumVisuals.filter(
    v => v.placement === 'THEORY' || v.placement === 'MECHANISM'
  );
  // Tab 1 diagram order: the primary (main schematic) first, then the
  // remaining theory/mechanism visuals in lesson order.
  const tab1DiagramVisuals = primaryDiagramVisual
    ? [primaryDiagramVisual, ...conceptVisuals.filter(v => v.id !== primaryDiagramVisual.id)]
    : conceptVisuals;
  const applicationVisuals = curriculumVisuals.filter(v => v.placement === 'APPLICATION');

  return (
    <div
      id="syllabus-lesson-modal-backdrop"
      className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center p-0 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-hidden"
    >
      {/* iPhone standalone PWA: the panel's pt-[env(safe-area-inset-top)]
          is the same compensation as the app header (see Header.tsx) — on
          phones the panel is full-bleed (p-0, items-stretch), so without
          it the lesson header and its close button render inside the
          47px system status band. env() is 0 on desktop / sm+ centring,
          where the backdrop padding governs, so nothing changes there. */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`Syllabus lesson: ${lesson.title}`}
        id="syllabus-lesson-modal-container"
        className="lesson-modal bg-slate-900 sm:border sm:border-slate-700/80 sm:rounded-3xl w-full max-w-5xl flex flex-col shadow-2xl overflow-hidden animate-fadeIn pt-[env(safe-area-inset-top,0px)]"
      >
        {/* REGION A: Compact Lesson Header */}
        <header className="lesson-header shrink-0 px-3.5 py-2.5 sm:px-6 sm:py-4 bg-slate-950/90 border-b border-slate-800 space-y-1.5 sm:space-y-2">
          {/* Top Bar: Back Button + Breadcrumb + Cross-Lesson Switcher + Close */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-400 font-mono min-w-0 overflow-hidden">
              <button
                id="syllabus-lesson-back-btn"
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-amber-500/40 text-slate-200 hover:text-white text-xs font-sans font-bold transition-all shadow-sm shrink-0"
                title="Back to Syllabus Folder (Esc)"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="text-amber-400 hover:text-amber-300 hover:underline font-semibold transition-colors truncate"
                title={`Return to ${folder.folderCode} ${folder.title}`}
              >
                {folder.folderCode} <span className="hidden md:inline">{folder.title}</span>
              </button>
              <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
              <span className="shrink-0">M{module.moduleNumber}</span>
              <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
              <span className="shrink-0">Ch{chapter.chapterNumber}</span>
              <ChevronRight className="w-3 h-3 text-slate-600 hidden sm:inline shrink-0" />
              <span className="text-slate-300 truncate hidden sm:inline max-w-[200px] md:max-w-xs">{topic.title}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Header Cross-Lesson Navigation */}
              <div className="hidden sm:flex items-center gap-1 bg-slate-900/90 border border-slate-800 rounded-xl p-0.5 sm:p-1">
                <button
                  onClick={handleGoPreviousLesson}
                  disabled={!prevLesson}
                  title={prevLesson ? `Previous Lesson: ${prevLesson.title} (Shift + ←)` : 'First lesson in course'}
                  className="px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 text-slate-300 hover:text-white"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Prev Lesson</span>
                </button>
                
                <span className="text-[11px] font-mono text-slate-400 px-1.5 border-x border-slate-800">
                  {globalIndex + 1}/{totalLessons}
                </span>

                <button
                  onClick={handleGoNextLesson}
                  disabled={!nextLesson}
                  title={nextLesson ? `Next Lesson: ${nextLesson.title} (Shift + →)` : 'Last lesson in course'}
                  className="px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 text-slate-300 hover:text-white"
                >
                  <span className="hidden lg:inline">Next Lesson</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 sm:p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
                title="Close lesson view (Esc)"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          {/* Lesson Title — Wraps cleanly on mobile (up to 2 lines) without clipping */}
          <h2 className="text-base sm:text-xl md:text-2xl font-bold text-white tracking-tight leading-snug line-clamp-2 sm:line-clamp-none break-words">
            <span className="text-amber-400 font-mono text-sm sm:text-lg mr-1.5">#{lesson.lessonNumber}</span>
            <span>{lesson.title}</span>
          </h2>

          {/* Single-Line Compact Status & Safety Strip (horizontally scrollable on small mobile) */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap shrink-0">
              {lesson.status}
            </span>

            {/* Safety Classification Badge */}
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border flex items-center gap-1 whitespace-nowrap shrink-0 ${safetyBadge.bg}`}>
              <Shield className="w-3 h-3 shrink-0" />
              <span>{safetyBadge.label}</span>
            </span>
            
            {/* Mastery Level Badge */}
            <button
              onClick={handleToggleMastered}
              title="Click to toggle Mastery state"
              className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border transition-all whitespace-nowrap shrink-0 ${
                masteryRecord.level === 'MASTERED'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                  : masteryRecord.level === 'COMPETENT'
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 hover:bg-sky-500/30'
                  : masteryRecord.level === 'PRACTICING'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {masteryRecord.level === 'MASTERED' ? (
                <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
              )}
              <span>
                {masteryRecord.level === 'MASTERED'
                  ? 'Mastered'
                  : masteryRecord.level === 'COMPETENT'
                  ? 'Competent'
                  : masteryRecord.level === 'PRACTICING'
                  ? 'In Progress'
                  : 'Not Started'}
              </span>
            </button>

            <span className="flex items-center gap-1 text-[11px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-full border border-slate-700 whitespace-nowrap shrink-0">
              <Clock className="w-3 h-3 text-amber-400 shrink-0" />
              <span>{lesson.estimatedMinutes} min study</span>
            </span>
          </div>
        </header>

        {/* REGION B: 9-Page Navigation Tab Bar */}
        <nav
          ref={tabsContainerRef}
          aria-label="Lesson sections"
          className="lesson-tabs shrink-0 flex items-center gap-1 px-3 sm:px-6 pt-1.5 sm:pt-2.5 bg-slate-950/50 border-b border-slate-800 overflow-x-auto no-scrollbar"
        >
          {LESSON_PAGES.map((page) => {
            const Icon = page.icon;
            const isActive = activeTab === page.id;
            return (
              <button
                key={page.id}
                data-active-tab={isActive ? 'true' : 'false'}
                onClick={() => {
                  setActiveTab(page.id);
                  setScrollProgress(0);
                  contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`shrink-0 flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-t-xl transition-colors border-b-2 whitespace-nowrap ${
                  isActive
                    ? 'border-amber-400 text-amber-400 bg-amber-500/10'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{page.label}</span>
              </button>
            );
          })}
        </nav>

        {/* REGION C: Main Scrollable Lesson Content */}
        <div
          id="syllabus-lesson-content-viewport"
          ref={contentRef}
          onScroll={handleContentScroll}
          className="lesson-content relative flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-3.5 pb-3.5 sm:px-6 sm:pb-6 md:px-7 md:pb-7 space-y-4 sm:space-y-6 text-sm text-slate-300 leading-relaxed"
        >
          {/* Visual Reading Progress Bar at Top of Lesson Content Container */}
          <div
            id="lesson-reading-progress-container"
            className="sticky top-0 z-20 -mx-3.5 sm:-mx-6 md:-mx-7 mb-3.5 sm:mb-5 bg-slate-950/90 backdrop-blur-sm border-b border-slate-800/80"
          >
            <div
              id="lesson-reading-progress-bar"
              role="progressbar"
              aria-label="Lesson reading scroll progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(scrollProgress)}
              className="w-full h-1.5 bg-slate-900 overflow-hidden"
            >
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-[width] duration-100 ease-out"
                style={{ width: `${scrollProgress}%` }}
              />
            </div>
          </div>
          
          {/* TAB 1: PHYSICAL INTUITION & CONCEPT */}
          {activeTab === 'concept' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Learning Objectives */}
              {lesson.learningObjectives && lesson.learningObjectives.length > 0 && (
                <div className="bg-sky-500/5 border border-sky-500/20 rounded-2xl p-5 space-y-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4" />
                    Target Learning Objectives
                  </span>
                  <ul className="space-y-1.5">
                    {lesson.learningObjectives.map((obj, i) => (
                      <li key={i} className="text-xs sm:text-sm text-slate-200 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  What is it?
                </span>
                <p className="text-base text-slate-200 font-sans leading-relaxed">
                  <MathTextRenderer text={lesson.whatIsIt} />
                </p>
              </div>

              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Why do we need it in engineering?
                </span>
                <p className="text-slate-300 leading-relaxed">
                  <MathTextRenderer text={lesson.whyDoWeNeedIt} />
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Physical Intuition</span>
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                    <MathTextRenderer text={lesson.physicalIntuition} />
                  </p>
                </div>

                <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Real-World Analogy</span>
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                    <MathTextRenderer text={lesson.realWorldAnalogy} />
                  </p>
                </div>
              </div>

              {/* Diagram area: lessons with curriculumVisuals show their
                  Visual-First visuals here (INTRO photo first, then the
                  labelled/process diagrams with the primary schematic
                  first). Lessons without them keep the legacy ASCII. */}
              {hasCurriculumVisuals ? (
                <>
                  {introVisuals.map(v => (
                    <VisualCard key={v.id} visual={v} />
                  ))}
                  {tab1DiagramVisuals.map(v => (
                    <VisualCard key={v.id} visual={v} />
                  ))}
                </>
              ) : (
                lesson.visualDiagram && (
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-amber-400">
                        DIAGRAM: {lesson.visualDiagram.title}
                      </span>
                      <span className="text-[11px] text-slate-400 uppercase tracking-wider font-mono">
                        Type: {lesson.visualDiagram.type}
                      </span>
                    </div>
                    <pre className="p-4 bg-slate-950 rounded-xl font-mono text-xs text-amber-300/90 overflow-x-auto border border-slate-800/80 leading-tight">
                      {lesson.visualDiagram.asciiArt}
                    </pre>
                    <p className="text-xs text-slate-400 italic">
                      <MathTextRenderer text={lesson.visualDiagram.description} />
                    </p>
                  </div>
                )
              )}

              {/* One-line key takeaway */}
              <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-l-4 border-amber-400 p-4 rounded-r-xl">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  Key Takeaway
                </span>
                <p className="text-sm text-slate-200 font-medium">
                  <MathTextRenderer text={lesson.oneLineRevisionNote} />
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: HARDWARE & SCHEMATICS */}
          {activeTab === 'hardware' && (
            <div className="space-y-6 animate-fadeIn">
              {lesson.keyComponents && lesson.keyComponents.length > 0 && (
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Key Real-World Components</span>
                  <div className="flex flex-wrap gap-2">
                    {lesson.keyComponents?.map((comp, idx) => (
                      <span key={idx} className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-amber-300">
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Real-World Industrial Applications</span>
                <p className="text-slate-200">
                  {lesson.realWorldApplication}
                </p>
              </div>

              {/* The APPLICATION photo(s), when a lesson carries any, sit
                  with the applications content. */}
              {applicationVisuals.map(v => (
                <VisualCard key={v.id} visual={v} />
              ))}

              {lesson.buildIt && (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="text-sm font-bold text-white flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-amber-400" />
                      Benchtop Build & Wiring Instructions
                    </span>
                    <span className="text-xs text-amber-400/90 font-mono">
                      Supply: {lesson.buildIt.powerSupply}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Required Bill of Materials:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {lesson.buildIt.components.map((c, i) => (
                        <div key={i} className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between text-xs">
                          <span className="text-slate-200 font-medium">{c.name}</span>
                          <span className="text-amber-400 font-mono">{c.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Circuit Breadboard Schematic:</span>
                    {primaryDiagramVisual ? (
                      <VisualCard visual={primaryDiagramVisual} />
                    ) : (
                      <pre className="p-4 bg-slate-900 rounded-xl font-mono text-xs text-emerald-400 overflow-x-auto border border-slate-800 leading-tight">
                        {lesson.buildIt.schematicAscii}
                      </pre>
                    )}
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Step-by-Step Wiring Sequence:</span>
                    <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300">
                      {lesson.buildIt.wiringSteps.map((s, i) => (
                        <li key={i} className="pl-1">
                          {s}
                        </li>
                      ))}
                    </ol>
                  </div>

                  {lesson.buildIt.safetyNotes && lesson.buildIt.safetyNotes.length > 0 && (
                    <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 text-xs text-rose-300 space-y-1">
                      <span className="font-bold flex items-center gap-1.5 text-rose-400">
                        <ShieldAlert className="w-4 h-4" />
                        SAFETY WARNING
                      </span>
                      {lesson.buildIt.safetyNotes.map((warn, i) => (
                        <p key={i}>{warn}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MATHEMATICAL MODEL & DERIVATIONS */}
          {activeTab === 'math' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <CalcIcon className="w-4 h-4 text-amber-400" />
                    Governing Mathematical Models & Formula Derivations
                  </h3>
                  <p className="text-xs text-slate-400">
                    Grounded in first-principles electromagnetism with SI units, reference directions, and boundary limits.
                  </p>
                </div>
                {lesson.calculatorRef && lesson.calculatorRef.formulaId && FORMULA_REGISTRY[lesson.calculatorRef.formulaId] && onOpenCalculatorFormula && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenCalculatorFormula(lesson.calculatorRef!.formulaId!);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    <CalcIcon className="w-3.5 h-3.5" />
                    <span>Open in Calculator</span>
                  </button>
                )}
              </div>

              {/* Mathematical Models */}
              {lesson.mathematicalModel && lesson.mathematicalModel.length > 0 ? (
                <div className="space-y-4">
                  {lesson.mathematicalModel.map((eq) => (
                    <div key={eq.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                        <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">{eq.name}</span>
                        {eq.calculatorFormulaId && (
                          <span className="text-[11px] text-slate-500 font-mono">Formula ID: {eq.calculatorFormulaId}</span>
                        )}
                      </div>

                      <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 text-center overflow-x-auto text-lg text-amber-300">
                        <MathTextRenderer text={`$$${eq.latex}$$`} />
                      </div>

                      {/* Variables & Units */}
                      {eq.variables && eq.variables.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Symbol Definitions & Standard Units:</span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                            {eq.variables.map((v, idx) => (
                              <div key={idx} className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-2.5 text-xs flex items-center justify-between">
                                <span className="font-mono font-bold text-amber-400">{v.symbol}</span>
                                <span className="text-slate-300 text-[11px] truncate mx-1">{v.meaning}</span>
                                <span className="font-mono text-[11px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded shrink-0">{v.unit}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Worked Substitution */}
                      {eq.workedSubstitution && (
                        <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-xs space-y-1">
                          <span className="font-semibold text-emerald-400 block">Worked Substitution:</span>
                          <div className="font-mono text-emerald-300">
                            <MathTextRenderer text={eq.workedSubstitution} />
                          </div>
                          {eq.result && (
                            <div className="text-[11px] text-slate-300 pt-1">
                              Calculated Value: <strong className="text-white font-mono">{eq.result}</strong>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : lesson.calculatorRef ? (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                    Formula: {lesson.calculatorRef.name}
                  </span>
                  <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-center text-lg text-amber-300">
                    <MathTextRenderer text={`$$${lesson.calculatorRef.equation}$$`} />
                  </div>
                  <p className="text-xs text-slate-300">{lesson.calculatorRef.description}</p>
                </div>
              ) : (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                    Governing Equations & Models
                  </span>
                  <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 font-mono text-sm text-indigo-200 leading-relaxed">
                    <MathTextRenderer text={lesson.goDeeper?.level4Math || 'Mathematical derivations and unit models are grounded in standard SI physics.'} />
                  </div>
                </div>
              )}

              {/* Step-by-Step Derivations */}
              {lesson.derivationSteps && lesson.derivationSteps.length > 0 && (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-400 block">Step-by-Step Mathematical Derivation</span>
                  <ol className="space-y-2">
                    {lesson.derivationSteps.map((step, idx) => (
                      <li key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-400 font-mono font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div className="flex-1 leading-relaxed">
                          <MathTextRenderer text={step} />
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Worked Numerical Example */}
              {lesson.workedExample && (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block">Worked Numerical Problem</span>
                  <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl text-xs text-slate-200 space-y-2">
                    <p className="font-semibold text-white">Problem Statement:</p>
                    <p><MathTextRenderer text={lesson.workedExample.problemStatement} /></p>
                  </div>
                  {lesson.workedExample.givenValues && Object.keys(lesson.workedExample.givenValues).length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[11px] text-slate-400 uppercase font-semibold">Given Values:</span>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(lesson.workedExample.givenValues).map(([k, v]) => (
                          <span key={k} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-amber-300">
                            {k} = {v}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="space-y-2">
                    <span className="text-[11px] text-slate-400 uppercase font-semibold">Solution Steps:</span>
                    <div className="space-y-1.5">
                      {lesson.workedExample.stepByStepSolution.map((s, idx) => (
                        <div key={idx} className="p-2.5 bg-slate-900/60 border border-slate-800/80 rounded-lg text-xs text-slate-300 flex items-start gap-2">
                          <span className="font-mono text-emerald-400 font-bold shrink-0">{idx + 1}.</span>
                          <div><MathTextRenderer text={s} /></div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-400">Final Answer:</span>
                    <span className="font-mono text-emerald-300 font-bold text-sm">{lesson.workedExample.finalAnswer}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: BENCH & MEASUREMENTS */}
          {activeTab === 'bench' && lesson.measureIt && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Measurement Instrument</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-xs font-mono text-slate-300">
                    Mode: {lesson.measureIt.mode}
                  </span>
                </div>
                <div className="text-base text-white font-mono font-semibold">
                  {lesson.measureIt.tool}
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Test Points & Expected Readings</span>
                <div className="grid grid-cols-1 gap-3">
                  {lesson.measureIt.testPoints.map((tp, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <span className="font-mono text-sm font-bold text-amber-400">{tp.point}</span>
                        <p className="text-xs text-slate-400">Probe Connection: {tp.probeConnection}</p>
                      </div>
                      <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-700 text-right shrink-0">
                        <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Expected:</span>
                        <span className="font-mono text-xs sm:text-sm text-emerald-400 font-bold">{tp.expectedValue}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {lesson.measureIt.abnormalReadingNotes && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-xs text-amber-300">
                  <span className="font-bold block mb-1">Interpreting Abnormal Readings:</span>
                  {lesson.measureIt.abnormalReadingNotes}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: TROUBLESHOOTING */}
          {activeTab === 'troubleshoot' && lesson.troubleshootIt && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-5 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  Primary Failure Symptom
                </span>
                <p className="text-base text-rose-200 font-medium font-mono">
                  "{lesson.troubleshootIt.symptom}"
                </p>
              </div>

              {lesson.troubleshootIt.possibleCauses && lesson.troubleshootIt.possibleCauses.length > 0 && (
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Possible Root Causes</span>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                    {lesson.troubleshootIt.possibleCauses.map((cause, idx) => (
                      <li key={idx}>{cause}</li>
                    ))}
                  </ul>
                </div>
              )}

              {lesson.troubleshootIt.steps && lesson.troubleshootIt.steps.length > 0 && (
                <div className="space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Systematic Elimination & Diagnostics</span>
                  <div className="space-y-3">
                    {lesson.troubleshootIt.steps.map((step) => (
                      <div key={step.stepNumber} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 text-xs font-mono font-bold flex items-center justify-center">
                            {step.stepNumber}
                          </span>
                          <span className="text-sm font-semibold text-white">{step.checkDescription}</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pl-8">
                          <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-emerald-300">
                            <strong className="block text-emerald-400 mb-0.5">IF YES:</strong>
                            {step.yesNext}
                          </div>
                          <div className="p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/20 text-rose-300">
                            <strong className="block text-rose-400 mb-0.5">IF NO:</strong>
                            {step.noNext}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {lesson.troubleshootIt.diagnosticSteps && lesson.troubleshootIt.diagnosticSteps.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Diagnostic Steps</span>
                  <ol className="space-y-2">
                    {lesson.troubleshootIt.diagnosticSteps.map((diag, idx) => (
                      <li key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-300 flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span>{diag}</span>
                      </li>
                    ))}
                  </ol>
                  {lesson.troubleshootIt.fix && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-300">
                      <strong className="text-emerald-400 block mb-1">Recommended Fix:</strong>
                      {lesson.troubleshootIt.fix}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: 5-LEVEL DEPTH */}
          {activeTab === 'depth' && lesson.goDeeper && (
            <div className="space-y-6 animate-fadeIn">
              {/* Level Selector Pills */}
              <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-800">
                <span className="text-xs text-slate-400 mr-2 font-medium">Select Conceptual Depth:</span>
                {[
                  { level: 1, label: 'Level 1: Intuition' },
                  { level: 2, label: 'Level 2: Engineering' },
                  { level: 3, label: 'Level 3: Device Physics' },
                  { level: 4, label: 'Level 4: Mathematical Derivation' },
                  { level: 5, label: 'Level 5: Frontier Research' }
                ].map((item) => (
                  <button
                    key={item.level}
                    onClick={() => setActiveDepthLevel(item.level)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      activeDepthLevel === item.level
                        ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Dynamic Depth View */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
                {activeDepthLevel === 1 && (
                  <div className="space-y-3">
                    <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                      Level 1: Everyday Intuition
                    </span>
                    <p className="text-base text-slate-200 leading-relaxed font-sans">
                      <MathTextRenderer text={lesson.goDeeper.level1Simple} />
                    </p>
                  </div>
                )}

                {activeDepthLevel === 2 && (
                  <div className="space-y-3">
                    <span className="text-xs font-mono font-bold text-sky-400 uppercase tracking-wider">
                      Level 2: Quantitative Engineering Model
                    </span>
                    <p className="text-slate-200 leading-relaxed font-sans">
                      <MathTextRenderer text={lesson.goDeeper.level2Engineering} />
                    </p>
                  </div>
                )}

                {activeDepthLevel === 3 && (
                  <div className="space-y-3">
                    <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                      Level 3: Microscopic & Solid-State Physics
                    </span>
                    <p className="text-slate-200 leading-relaxed font-sans">
                      <MathTextRenderer text={lesson.goDeeper.level3Physics} />
                    </p>
                  </div>
                )}

                {activeDepthLevel === 4 && (
                  <div className="space-y-3">
                    <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                      Level 4: Rigorous Mathematical Derivation
                    </span>
                    <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 font-mono text-sm text-indigo-200 leading-relaxed">
                      <MathTextRenderer text={lesson.goDeeper.level4Math} />
                    </div>
                  </div>
                )}

                {activeDepthLevel === 5 && (
                  <div className="space-y-3">
                    <span className="text-xs font-mono font-bold text-purple-400 uppercase tracking-wider">
                      Level 5: Frontier Research & Advanced Papers
                    </span>
                    <p className="text-slate-200 leading-relaxed font-sans">
                      <MathTextRenderer text={lesson.goDeeper.level5Research} />
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 7: PUNJABI TECHNICAL GUIDE */}
          {activeTab === 'punjabi' && lesson.punjabiGuide && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-slate-950 border border-amber-500/30 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Languages className="w-4 h-4" />
                    ਪੰਜਾਬੀ ਤਕਨੀਕੀ ਵਿਆਖਿਆ (Punjabi Technical Explanation)
                  </span>
                  <span className="text-xs text-amber-300 font-mono font-semibold">
                    {lesson.punjabiGuide.technicalTerm}
                  </span>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl space-y-1">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Concept in Simple English:</span>
                  <p className="text-slate-200 text-sm font-medium">
                    {lesson.punjabiGuide.simpleEnglish}
                  </p>
                </div>

                <div className="bg-slate-900/90 border border-amber-500/20 p-5 rounded-xl space-y-2">
                  <span className="text-xs text-amber-400 uppercase tracking-wider font-bold">ਪੰਜਾਬੀ ਸਰਲ ਵਿਆਖਿਆ:</span>
                  <p className="text-base text-slate-100 leading-relaxed font-sans">
                    {lesson.punjabiGuide.punjabiText}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-1">
                    <span className="text-xs text-emerald-400 font-bold">ਅਸਲ ਜ਼ਿੰਦਗੀ ਵਿੱਚ ਮਿਸਾਲ (Real Example):</span>
                    <p className="text-xs text-slate-300">{lesson.punjabiGuide.practicalExample}</p>
                  </div>

                  <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-1">
                    <span className="text-xs text-sky-400 font-bold">ਇੰਜੀਨੀਅਰਿੰਗ ਨਿਚੋੜ (Interpretation):</span>
                    <p className="text-xs text-slate-300">{lesson.punjabiGuide.technicalInterpretation}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: PRACTICE & QUIZ */}
          {activeTab === 'quiz' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-amber-400" />
                    Formative Practice & Engineering Calculations
                  </h3>
                  <p className="text-xs text-slate-400">
                    Verify physical intuition and calculation skills before moving to the next syllabus module.
                  </p>
                </div>
                <div className="text-xs text-slate-400 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 font-mono">
                  Questions: {lesson.practiceQuestions.length}
                </div>
              </div>

              <div className="space-y-6">
                {lesson.practiceQuestions.map((q, qIndex) => {
                  const isAnswered = showQuizResults[q.id];
                  const chosenOption = selectedAnswers[q.id];
                  const isCorrect = chosenOption === q.correctIndex;

                  return (
                    <div key={q.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-sm font-semibold text-white leading-relaxed">
                          <span className="text-amber-400 font-mono mr-2">Q{qIndex + 1}.</span>
                          <MathTextRenderer text={q.question} />
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold shrink-0 ${
                          q.difficulty === 'EASY' 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : q.difficulty === 'MEDIUM' 
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {q.difficulty}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2 pt-1">
                        {q.options.map((opt, optIdx) => {
                          let optStyle = 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white';
                          
                          if (isAnswered) {
                            if (optIdx === q.correctIndex) {
                              optStyle = 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-semibold';
                            } else if (optIdx === chosenOption) {
                              optStyle = 'bg-rose-500/20 border-rose-500/50 text-rose-300 font-semibold';
                            } else {
                              optStyle = 'bg-slate-900/40 border-slate-800/40 text-slate-500';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => !isAnswered && handleSelectOption(q.id, optIdx)}
                              disabled={isAnswered}
                              className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between ${optStyle}`}
                            >
                              <span>
                                <span className="font-mono text-slate-400 mr-2">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                <MathTextRenderer text={opt} />
                              </span>
                              {isAnswered && optIdx === q.correctIndex && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              )}
                              {isAnswered && optIdx === chosenOption && optIdx !== q.correctIndex && (
                                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {isAnswered && (
                        <div className={`p-4 rounded-xl text-xs space-y-1.5 animate-fadeIn border ${
                          isCorrect 
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                        }`}>
                          <div className="font-bold flex items-center gap-1.5">
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                <span>Correct!</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="w-4 h-4 text-rose-400" />
                                <span>Explanation & Correct Reasoning:</span>
                              </>
                            )}
                          </div>
                          <p className="text-slate-200 leading-relaxed">
                            <MathTextRenderer text={q.explanation} />
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 9: AUTHORITATIVE SOURCES & STANDARDS */}
          {activeTab === 'sources' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white">Verified Textbook Grounding, Datasheets & Industry Standards</h3>
                <p className="text-xs text-slate-400">
                  Per the Source-Truth Protocol, technical claims cite authoritative references and distinguish verified sources from suggested reading.
                </p>
              </div>

              {/* Claim Citations (if present on lesson) */}
              {lesson.claimCitations && lesson.claimCitations.length > 0 && (
                <div className="space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-400 block">Claim-Level Verification Index</span>
                  <div className="space-y-2">
                    {lesson.claimCitations.map((c) => (
                      <div key={c.claimId} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono text-amber-400 font-semibold">{c.claimId}</span>
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            c.verificationStatus === 'VERIFIED'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                          }`}>
                            {c.verificationStatus}
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 font-medium">"{c.claimText}"</p>
                        <p className="text-[11px] text-slate-400 font-mono">Source: {c.sourceId} • Section/Page: {c.pageOrClause}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Folder Reference Books — rendered only when the folder has any
                  (textbook entry cards removed by Knight's order, 2026-11-18;
                  an empty list must not leave the header standing alone) */}
              {folder.relatedBooks.length > 0 && (
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">Course Reference Textbooks & Specifications</span>
                <div className="space-y-3">
                  {folder.relatedBooks.map((b, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-amber-400" />
                          <span className="text-sm font-bold text-white">{b.title}</span>
                          {b.isVerified ? (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                              VERIFIED TEXTBOOK
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                              SUGGESTED REFERENCE
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">By {b.author}</p>
                        <p className="text-xs text-amber-300/90 font-mono">{b.relevanceNote}</p>
                      </div>

                      <button
                        onClick={() => {
                          onClose();
                          onOpenBookAtPage(b.bookId, 1);
                        }}
                        className="px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
                      >
                        <span>Open in Book Reader</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              )}
            </div>
          )}

        </div>

        {/* REGION D: Compact Bottom Action/Navigation Toolbar */}
        <footer
          id="syllabus-lesson-footer"
          className="lesson-footer shrink-0 px-3 py-2 sm:px-5 sm:py-3 bg-slate-950/95 border-t border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-2 sm:gap-3"
        >
          {/* Row 1 on Mobile / Left Cluster on Desktop: Quick Actions Strip */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
            <button
              id="syllabus-lesson-footer-back-btn"
              type="button"
              onClick={onClose}
              className="shrink-0 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-amber-500/40 text-slate-200 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="whitespace-nowrap">Back to Folder</span>
            </button>

            {onOpenWorkbenchPreset && (
              <button
                onClick={() => {
                  onClose();
                  onOpenWorkbenchPreset('basic-dc-divider');
                }}
                className="shrink-0 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Cpu className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="whitespace-nowrap">Simulate in Workbench</span>
              </button>
            )}

            {onOpenMentorWithPrompt && (
              <button
                onClick={() => {
                  onClose();
                  onOpenMentorWithPrompt(`Explain ${lesson.title} from syllabus folder ${folder.folderCode} with real engineering derivations.`);
                }}
                className="shrink-0 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="whitespace-nowrap">Ask AI Mentor</span>
              </button>
            )}

            {/* Mark Mastered button placed inline in the scrollable utility strip on mobile so Row 2 stays a single compact line */}
            <button
              onClick={handleToggleMastered}
              className={`lg:hidden shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                masteryRecord.level === 'MASTERED'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${masteryRecord.level === 'MASTERED' ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>{masteryRecord.level === 'MASTERED' ? 'Mastered ✓' : 'Mark Mastered'}</span>
            </button>
          </div>

          {/* Row 2 on Mobile / Right Cluster on Desktop: Page Nav + Lesson Nav + Completion */}
          <div className="flex items-center justify-between lg:justify-end gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Intra-Lesson Page / Step Navigation */}
              <div className="flex items-center gap-0.5 sm:gap-1 bg-slate-900 border border-slate-800 rounded-xl p-0.5 sm:p-1 shadow-inner" title="Navigate sections inside this lesson (← / → keys)">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPageIndex === 0}
                  aria-label="Previous Page"
                  className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 text-slate-300 hover:text-white"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Prev Page</span>
                </button>

                <span className="text-[11px] font-mono text-amber-400 px-1.5 sm:px-2 py-0.5 border-x border-slate-800 whitespace-nowrap">
                  Page {currentPageIndex + 1}/{LESSON_PAGES.length}
                </span>

                <button
                  onClick={handleNextPage}
                  disabled={currentPageIndex === LESSON_PAGES.length - 1}
                  aria-label="Next Page"
                  className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 text-slate-300 hover:text-white"
                >
                  <span className="hidden sm:inline">Next Page</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Cross-Syllabus Continuous Lesson Navigation */}
              <div className="flex items-center gap-0.5 sm:gap-1 bg-slate-900 border border-amber-500/30 rounded-xl p-0.5 sm:p-1 shadow-inner" title="Navigate across syllabus lessons (Shift + ← / → keys)">
                <button
                  onClick={handleGoPreviousLesson}
                  disabled={!prevLesson}
                  aria-label="Previous Lesson"
                  title={prevLesson ? `Previous Lesson: ${prevLesson.title}` : 'First lesson in course'}
                  className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 text-slate-200 hover:text-white"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Prev Lesson</span>
                </button>

                <span className="text-[11px] font-mono text-slate-300 px-1.5 sm:px-2 py-0.5 border-x border-slate-800 whitespace-nowrap">
                  Lesson {globalIndex + 1}/{totalLessons}
                </span>

                <button
                  onClick={handleGoNextLesson}
                  disabled={!nextLesson}
                  aria-label="Next Lesson"
                  title={nextLesson ? `Next Lesson: ${nextLesson.title}` : 'Last lesson in course'}
                  className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 text-slate-200 hover:text-white"
                >
                  <span className="hidden sm:inline">Next Lesson</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                </button>
              </div>
            </div>

            {/* Desktop Mastery + Done Studying Buttons */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleToggleMastered}
                className={`hidden lg:flex px-3.5 py-1.5 rounded-xl text-xs font-bold items-center gap-1.5 transition-all whitespace-nowrap ${
                  masteryRecord.level === 'MASTERED'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                <CheckCircle2 className={`w-3.5 h-3.5 ${masteryRecord.level === 'MASTERED' ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span>{masteryRecord.level === 'MASTERED' ? 'Mastered ✓' : 'Mark Mastered'}</span>
              </button>

              <button
                onClick={onClose}
                className="px-3 sm:px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors shadow-md shadow-amber-500/20 whitespace-nowrap"
              >
                Done Studying
              </button>
            </div>
          </div>
        </footer>

      </div>
    </div>
  );
};
