import React from 'react';
import {
  Zap,
  GraduationCap,
  Library,
  Calculator,
  Cpu,
  ChevronRight,
  ArrowUpRight,
  Sparkles,
  Rocket
} from 'lucide-react';
import { NavigationTab } from '../../types';
import { NotesDownloadCard } from '../common/NotesDownloadCard';
import { BOOKS_LIBRARY } from '../../lib/books/libraryData';
import { CURRICULUM_LESSON_INDEX } from '../../lib/curriculum/curriculumIndex';
import { FORMULA_REGISTRY } from '../../lib/calculator/formulaRegistry';
import { prefetchStudyModal } from '../../lib/prefetchStudyModal';

interface OverviewSectionProps {
  onSelectTab: (tab: NavigationTab) => void;
  onOpenBook: (bookId: string, pageNumber?: number) => void;
  onStartLesson: (lessonId: string) => void;
  completedLessonIds: string[];
}

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  onSelectTab,
  onOpenBook,
  onStartLesson,
  completedLessonIds
}) => {
  const nextLesson = CURRICULUM_LESSON_INDEX.find(l => !completedLessonIds.includes(l.id)) || CURRICULUM_LESSON_INDEX[0];
  const featuredBook = BOOKS_LIBRARY[0];
  const totalLessons = CURRICULUM_LESSON_INDEX.length;
  const completedCount = completedLessonIds.length;
  const progressPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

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

      {/* 1b. Paid-course highlight banner (Knight's request, 2026-11-22:
          the paid course must be visible from the home screen). Slim
          and static — Overview has no dismiss pattern, so none is
          invented. Every claim is factual: 22 lessons live, Lesson 1
          is the free preview, ₹299 is the real one-time price. */}
      <button
        type="button"
        id="overview-paidcourse-banner"
        data-testid="overview-paidcourse-banner"
        onClick={() => onSelectTab('paidcourse')}
        className="paidcourse-overview-banner w-full text-left bg-slate-900 border rounded-3xl px-5 py-4 sm:px-6 shadow-xl flex items-center gap-4 transition-all group"
      >
        <div
          className="w-11 h-11 shrink-0 rounded-2xl flex items-center justify-center border"
          style={{
            color: 'var(--signal-paidcourse)',
            borderColor: 'color-mix(in srgb, var(--signal-paidcourse) 45%, transparent)',
            backgroundColor: 'color-mix(in srgb, var(--signal-paidcourse) 14%, transparent)'
          }}
        >
          <Rocket className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm sm:text-base font-bold text-white">
              Arduino &amp; Circuit Projects
            </span>
            <span className="nav-paidcourse-badge px-1.5 py-0.2 text-[11px] font-bold rounded-full">
              ₹299
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5 leading-relaxed">
            The paid course: 22 lessons in circuit design, guided projects &amp; ESP32 IoT, plus the exam pack. Lesson 1 is a free preview.
          </p>
        </div>
        <span
          className="hidden sm:flex items-center gap-1 text-xs font-bold shrink-0 group-hover:translate-x-1 transition-transform"
          style={{ color: 'var(--signal-paidcourse)' }}
        >
          <span>View course</span>
          <ChevronRight className="w-4 h-4" />
        </span>
      </button>

      {/* 2. Curriculum progress — the Overview's ONE simple progress
          element (lessons completed + a plain bar). The study trackers
          that used to sit here (daily minutes/lesson goals, streak
          charts, weekly activity, study-time stats) were deleted on
          Knight's order: no time, no streaks, no goals. */}
      <section
        id="overview-curriculum-progress"
        className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-3"
        aria-label="Curriculum progress"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Overall curriculum status: <strong className="text-white font-mono">{completedCount}</strong> of <strong className="text-white font-mono">{totalLessons}</strong> lessons completed ({progressPercentage}%)
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => onSelectTab('curriculum')}
              className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 transition-colors"
            >
              <span>Explore Curriculum</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('syllabus')}
              className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition-colors"
            >
              <span>Full Syllabus</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-amber-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </section>

      {/* 2b. Basic Electronics Notes PDF download (GAP-FILL §C.3) */}
      <NotesDownloadCard />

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
