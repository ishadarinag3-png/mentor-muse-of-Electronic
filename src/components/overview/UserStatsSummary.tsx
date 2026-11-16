import React, { useState, useEffect, useMemo } from 'react';
import { 
  GraduationCap, 
  Clock, 
  Award, 
  Flame, 
  ChevronRight, 
  ChevronDown, 
  ChevronUp, 
  Layers, 
  Zap, 
  CheckCircle2, 
  BarChart3,
  BookOpen
} from 'lucide-react';
import { NavigationTab } from '../../types';
import { 
  calculateUserStudyStats, 
  addStudyTime, 
  UserStudyStats 
} from '../../lib/study/studyStatsService';
import { CURRICULUM_LESSON_INDEX } from '../../lib/curriculum/curriculumIndex';

interface UserStatsSummaryProps {
  completedLessonIds: string[];
  onSelectTab: (tab: NavigationTab) => void;
  onStartLesson: (lessonId: string) => void;
}

export const UserStatsSummary: React.FC<UserStatsSummaryProps> = ({
  completedLessonIds,
  onSelectTab,
  onStartLesson
}) => {
  const [showLevelDetails, setShowLevelDetails] = useState<boolean>(false);
  const [sessionSeconds, setSessionSeconds] = useState<number>(0);

  // Calculate deterministic user study statistics
  const stats: UserStudyStats = useMemo(() => {
    return calculateUserStudyStats(completedLessonIds);
  }, [completedLessonIds, sessionSeconds]);

  // Next unfinished lesson recommendation
  const nextLesson = useMemo(() => {
    return CURRICULUM_LESSON_INDEX.find(l => !completedLessonIds.includes(l.id)) || CURRICULUM_LESSON_INDEX[0];
  }, [completedLessonIds]);

  // Active session timer: increments active study seconds and persists every 60 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionSeconds(prev => {
        const next = prev + 1;
        if (next % 60 === 0) {
          addStudyTime(60);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const sessionMinutes = Math.floor(sessionSeconds / 60);

  return (
    <section 
      id="user-statistics-summary-panel"
      className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 relative overflow-hidden"
      aria-label="User Learning Statistics"
    >
      {/* 1. Header Bar with Live Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Engineering Study Analytics</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Learning Progress & Mastery Summary
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time tracking of lessons completed, active study time, and verified curriculum concept mastery.
          </p>
        </div>

        {/* Live Active Session Badge */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-950/80 border border-slate-800 px-3 py-1.5 rounded-xl">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-slate-300 font-medium">
            Active Session: <strong className="text-emerald-400 font-mono">+{sessionMinutes}m</strong>
          </span>
        </div>
      </div>

      {/* 2. Primary 4-Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Lessons Completed */}
        <div 
          id="stat-card-lessons-completed"
          className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between space-y-3 hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Lessons Completed
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-extrabold text-white font-mono tracking-tight">
                {stats.lessonsCompleted}
              </span>
              <span className="text-sm font-medium text-slate-400 font-mono">
                / {stats.totalLessons}
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3 overflow-hidden">
              <div 
                className="bg-amber-400 h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(Math.max(stats.completionPercentage, 2), 100)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px]">
            <span className="text-amber-300 font-medium">
              {stats.completionPercentage}% of Course
            </span>
            <span className="text-slate-400">
              {stats.totalLessons - stats.lessonsCompleted} remaining
            </span>
          </div>
        </div>

        {/* Metric 2: Total Study Time */}
        <div 
          id="stat-card-study-time"
          className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between space-y-3 hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Study Time
            </span>
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/25 flex items-center justify-center text-sky-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-extrabold text-sky-400 font-mono tracking-tight">
                {stats.formattedStudyTime}
              </span>
            </div>

            {/* Sub-label context */}
            <p className="text-xs text-slate-400 mt-2">
              {stats.lessonsCompleted > 0 
                ? `Pace: ~${stats.averageMinutesPerLesson}m average per lesson`
                : 'Paced engineering curriculum'}
            </p>
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px]">
            <span className="text-sky-300 font-medium">
              Active Focus
            </span>
            <span className="text-slate-400">
              Persistent tracking
            </span>
          </div>
        </div>

        {/* Metric 3: Concepts Mastered */}
        <div 
          id="stat-card-concepts-mastered"
          className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between space-y-3 hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Concepts Mastered
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
              <Award className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-mono tracking-tight">
                {stats.conceptsMastered}
              </span>
              <span className="text-sm font-medium text-slate-400 font-mono">
                / {stats.totalConcepts}
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3 overflow-hidden">
              <div 
                className="bg-emerald-400 h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(Math.max(stats.conceptsMasteryPercentage, 2), 100)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px]">
            <span className="text-emerald-300 font-medium">
              {stats.conceptsMasteryPercentage}% Mastery
            </span>
            <span className="text-slate-400">
              Theory & Circuit laws
            </span>
          </div>
        </div>

        {/* Metric 4: Active Study Streak */}
        <div 
          id="stat-card-study-streak"
          className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between space-y-3 hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Study Streak
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
              <Flame className="w-4 h-4 fill-amber-400/20 text-amber-400" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-extrabold text-amber-300 font-mono tracking-tight">
                {stats.activeStreakDays}
              </span>
              <span className="text-sm font-medium text-slate-400">
                {stats.activeStreakDays === 1 ? 'Day Active' : 'Days Active'}
              </span>
            </div>

            <p className="text-xs text-slate-400 mt-2">
              Daily engineering problem solving
            </p>
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px]">
            <span className="text-amber-400 font-medium">
              Active Cadence
            </span>
            <span className="text-slate-400">
              Local calendar sync
            </span>
          </div>
        </div>

      </div>

      {/* 3. Next Lesson Recommendation Action Banner */}
      <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-amber-400">
            <Zap className="w-3.5 h-3.5 fill-amber-400" />
            <span>Recommended Next Step</span>
          </div>
          <h4 className="text-sm sm:text-base font-bold text-white">
            {nextLesson.title}
          </h4>
          <p className="text-xs text-slate-400 line-clamp-1">
            {nextLesson.shortDescription}
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => onStartLesson(nextLesson.id)}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-md shadow-amber-500/10"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Resume Study</span>
          </button>

          <button
            onClick={() => onSelectTab('curriculum')}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <span>View All Lessons</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4. Expandable Level Breakdown */}
      <div className="border-t border-slate-800/80 pt-4">
        <button
          onClick={() => setShowLevelDetails(!showLevelDetails)}
          className="w-full flex items-center justify-between py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>Curriculum Level Mastery Breakdown</span>
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <span>{showLevelDetails ? 'Hide breakdown' : 'Show breakdown'}</span>
            {showLevelDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {showLevelDetails && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-3 pt-2">
            {stats.levelBreakdown.map((level) => (
              <div 
                key={level.levelId}
                className="bg-slate-950/60 border border-slate-800/70 rounded-xl p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    {level.title}
                  </span>
                  <span className="font-mono text-slate-400 text-[11px]">
                    {level.completed} / {level.total} completed ({level.percentage}%)
                  </span>
                </div>

                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-indigo-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${level.total > 0 ? (level.completed / level.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
