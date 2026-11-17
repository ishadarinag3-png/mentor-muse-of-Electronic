import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { 
  Zap, 
  GraduationCap, 
  Library, 
  Calculator, 
  Cpu, 
  MessageSquare, 
  BookOpen, 
  ChevronRight, 
  CheckCircle2, 
  ShieldCheck, 
  Flame,
  Award
} from 'lucide-react';
import { NavigationTab } from '../../types';
import { BOOKS_LIBRARY } from '../../lib/books/libraryData';
import { CURRICULUM_LESSON_INDEX } from '../../lib/curriculum/curriculumIndex';
import { FORMULA_REGISTRY } from '../../lib/calculator/formulaRegistry';
import { DailyStudyStreakData } from '../../lib/studyStreak';
import { DailyGoalSection } from './DailyGoalSection';
import { prefetchStudyModal } from '../../lib/prefetchStudyModal';
import { UserStatsSummary } from './UserStatsSummary';

const WeeklyStudyChart = lazy(() =>
  import('./WeeklyStudyChart').then((m) => ({ default: m.WeeklyStudyChart }))
);

const D3WeeklyGoalBarChart = lazy(() =>
  import('./D3WeeklyGoalBarChart').then((m) => ({ default: m.D3WeeklyGoalBarChart }))
);


/**
 * FA-017: defer a block until it approaches the viewport. Both Overview
 * charts (recharts + d3) are React.lazy, but they used to render
 * unconditionally on the landing view, so both chart chunks were fetched on
 * every first paint. The charts themselves are unchanged (Group 1 decision:
 * no chart is deleted) — they now mount only when scrolled near, behind a
 * same-height placeholder so the page does not shift. Environments without
 * IntersectionObserver (in-process test renders) mount immediately.
 */
const DeferredOnVisible: React.FC<{
  placeholder: React.ReactNode;
  children: React.ReactNode;
}> = ({ placeholder, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return <div ref={ref}>{visible ? children : placeholder}</div>;
};

interface OverviewSectionProps {
  onSelectTab: (tab: NavigationTab) => void;
  onOpenBook: (bookId: string, pageNumber?: number) => void;
  onStartLesson: (lessonId: string) => void;
  completedLessonIds: string[];
  studyStreak?: DailyStudyStreakData;
}

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  onSelectTab,
  onOpenBook,
  onStartLesson,
  completedLessonIds,
  studyStreak
}) => {
  const nextLesson = CURRICULUM_LESSON_INDEX.find(l => !completedLessonIds.includes(l.id)) || CURRICULUM_LESSON_INDEX[0];
  const featuredBook = BOOKS_LIBRARY[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* 1. Main Welcome Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/10 border border-slate-800 border-t-2 border-t-amber-500/70 rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 min-h-[32px] rounded-full bg-amber-500/10 border border-amber-500/30 text-aa-amber text-xs font-semibold">
            <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>Electronics Engineering Mentor v5.0 — Full-Screen Study & AI Book Reader</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold font-serif text-white tracking-tight leading-tight">
            Rigorous Circuit Theory, Textbooks & Live Simulation
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-sans">
            A comprehensive electronics engineering environment combining deterministic calculations, interactive circuit simulation, authoritative textbook RAG, and structured guided learning.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onStartLesson(nextLesson.id)}
              onMouseEnter={prefetchStudyModal}
              onTouchStart={prefetchStudyModal}
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Resume Study: {nextLesson.title}</span>
            </button>

            <button
              onClick={() => onSelectTab('books')}
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700 flex items-center gap-2 transition-all"
            >
              <Library className="w-4 h-4 text-indigo-400" />
              <span>Browse Textbook Library</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Daily Goal-Setting & Real-Time Progress Tracker */}
      <DailyGoalSection
        completedLessonIds={completedLessonIds}
        onStartLesson={onStartLesson}
        onSelectTab={onSelectTab}
        studyStreak={studyStreak}
      />

      {/* 2.25 D3 7-Day Study Minutes vs. Daily Goal Bar Chart (FA-017: deferred until near-visible) */}
      <DeferredOnVisible
        placeholder={
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl h-80 animate-pulse flex flex-col justify-between">
            <div className="h-6 w-72 bg-slate-800 rounded-lg" />
            <div className="h-52 bg-slate-950/80 rounded-2xl border border-slate-800/90" />
          </div>
        }
      >
        <Suspense
          fallback={
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl h-80 animate-pulse flex flex-col justify-between">
              <div className="h-6 w-72 bg-slate-800 rounded-lg" />
              <div className="h-52 bg-slate-950/80 rounded-2xl border border-slate-800/90" />
            </div>
          }
        >
          <D3WeeklyGoalBarChart
            completedLessonIds={completedLessonIds}
            studyStreak={studyStreak}
          />
        </Suspense>
      </DeferredOnVisible>

      {/* 3. Visual User Statistics & Mastery Summary Component */}
      <UserStatsSummary
        completedLessonIds={completedLessonIds}
        onSelectTab={onSelectTab}
        onStartLesson={onStartLesson}
      />

      {/* 2.5 Weekly Study Activity Bar Chart (FA-017: deferred until near-visible) */}
      <DeferredOnVisible
        placeholder={
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl h-96 animate-pulse flex flex-col justify-between">
            <div className="h-6 w-64 bg-slate-800 rounded-lg" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="h-20 bg-slate-950/70 rounded-2xl border border-slate-800/80" />
              <div className="h-20 bg-slate-950/70 rounded-2xl border border-slate-800/80" />
              <div className="h-20 bg-slate-950/70 rounded-2xl border border-slate-800/80" />
              <div className="h-20 bg-slate-950/70 rounded-2xl border border-slate-800/80" />
            </div>
            <div className="h-48 bg-slate-950/80 rounded-2xl border border-slate-800/90" />
          </div>
        }
      >
        <Suspense
          fallback={
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl h-96 animate-pulse flex flex-col justify-between">
              <div className="h-6 w-64 bg-slate-800 rounded-lg" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div className="h-20 bg-slate-950/70 rounded-2xl border border-slate-800/80" />
                <div className="h-20 bg-slate-950/70 rounded-2xl border border-slate-800/80" />
                <div className="h-20 bg-slate-950/70 rounded-2xl border border-slate-800/80" />
                <div className="h-20 bg-slate-950/70 rounded-2xl border border-slate-800/80" />
              </div>
              <div className="h-48 bg-slate-950/80 rounded-2xl border border-slate-800/90" />
            </div>
          }
        >
          <WeeklyStudyChart
            completedLessonIds={completedLessonIds}
            studyStreak={studyStreak}
            onSelectTab={onSelectTab}
            onStartLesson={onStartLesson}
          />
        </Suspense>
      </DeferredOnVisible>

      {/* 3. System Highlights Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
          <span className="text-xs text-slate-400 font-medium">Textbook Library</span>
          <div className="text-2xl sm:text-3xl font-bold text-indigo-400 mt-2 font-mono">
            {BOOKS_LIBRARY.length} <span className="text-xs text-slate-500 font-normal">Volumes</span>
          </div>
          <span className="text-[11px] text-indigo-300 mt-1">Indexed & Offline Ready</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
          <span className="text-xs text-slate-400 font-medium">Deterministic Formulas</span>
          <div className="text-2xl sm:text-3xl font-bold text-emerald-400 mt-2 font-mono">
            {Object.keys(FORMULA_REGISTRY).length}+
          </div>
          <span className="text-[11px] text-aa-emerald mt-1">13 Physics Domains</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
          <span className="text-xs text-slate-400 font-medium">Verification Status</span>
          <div className="text-2xl sm:text-3xl font-bold text-amber-300 mt-2 font-mono">
            100%
          </div>
          <span className="text-[11px] text-slate-400 mt-1">Zero Hallucinations</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
          <span className="text-xs text-slate-400 font-medium">Circuit Workbench</span>
          <div className="text-2xl sm:text-3xl font-bold text-sky-400 mt-2 font-mono">
            DC / AC
          </div>
          <span className="text-[11px] text-aa-sky mt-1">MNA Matrix Engine</span>
        </div>
      </div>

      {/* 3. Core Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Books Feature Card */}
        <button
          type="button"
          onClick={() => onSelectTab('books')}
          className="text-left w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 hover:border-indigo-500/50 cursor-pointer transition-all shadow-xl space-y-4 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
            <Library className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors">
              Dedicated Books & AI Reader
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              Read authoritative texts, ask page-grounded AI questions, explain excerpts, and test formulas directly.
            </p>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-indigo-400 group-hover:translate-x-1 transition-transform">
            <span>Open Library</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </button>

        {/* Calculator Feature Card */}
        <button
          type="button"
          onClick={() => onSelectTab('calculator')}
          className="text-left w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 hover:border-blue-500/50 cursor-pointer transition-all shadow-xl space-y-4 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white group-hover:text-blue-300 transition-colors">
              Engineering Calculator
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              Deterministic calculations across 13 domains with SI unit normalization, mathematical derivations, and Punjabi summaries.
            </p>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-blue-400 group-hover:translate-x-1 transition-transform">
            <span>Launch Calculator</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </button>

        {/* Workbench Feature Card */}
        <button
          type="button"
          onClick={() => onSelectTab('workbench')}
          className="text-left w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 hover:border-sky-500/50 cursor-pointer transition-all shadow-xl space-y-4 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white group-hover:text-sky-300 transition-colors">
              Circuit Workbench Analysis
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              Live DC and AC circuit simulation with node voltages, branch currents, component sliders, and oscilloscope waveforms.
            </p>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-sky-400 group-hover:translate-x-1 transition-transform">
            <span>Enter Workbench</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </button>

      </div>

    </div>
  );
};
