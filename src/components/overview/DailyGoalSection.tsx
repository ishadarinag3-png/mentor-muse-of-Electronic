import React, { useState, useEffect, useMemo } from 'react';
import { 
  Target, 
  CheckCircle2, 
  Trophy, 
  Sparkles, 
  Plus, 
  Minus, 
  BookOpen, 
  ArrowRight,
  Flame,
  Award,
  Clock,
  TrendingUp
} from 'lucide-react';
import { 
  getDailyGoalStatus, 
  setDailyTargetLessons, 
  DailyGoalStatus,
  getDailyMinutesGoalStatus,
  setDailyTargetMinutes,
  DailyMinutesGoalStatus
} from '../../lib/study/dailyGoalService';
import { 
  DailyStudyStreakData, 
  recordStudyMinutesToStreak 
} from '../../lib/studyStreak';
import { addStudyTime } from '../../lib/study/studyStatsService';
import { CURRICULUM_LESSON_INDEX } from '../../lib/curriculum/curriculumIndex';
import { NavigationTab } from '../../types';

interface DailyGoalSectionProps {
  completedLessonIds: string[];
  onStartLesson: (lessonId: string) => void;
  onSelectTab: (tab: NavigationTab) => void;
  studyStreak?: DailyStudyStreakData;
}

export const DailyGoalSection: React.FC<DailyGoalSectionProps> = ({
  completedLessonIds,
  onStartLesson,
  onSelectTab,
  studyStreak
}) => {
  const [localStreak, setLocalStreak] = useState<DailyStudyStreakData | undefined>(studyStreak);

  useEffect(() => {
    if (studyStreak) {
      setLocalStreak(studyStreak);
    }
  }, [studyStreak]);

  // 1. Daily Learning Minutes Goal Status (sourced from streak data)
  const [minutesStatus, setMinutesStatus] = useState<DailyMinutesGoalStatus>(() =>
    getDailyMinutesGoalStatus(studyStreak, completedLessonIds)
  );

  // 2. Daily Lesson Goal Status
  const [goalStatus, setGoalStatus] = useState<DailyGoalStatus>(() => 
    getDailyGoalStatus(completedLessonIds)
  );

  // 3. Smooth Entrance Animation State for Progress Ring & Streak Bars
  const [isEntranceAnimated, setIsEntranceAnimated] = useState<boolean>(false);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsEntranceAnimated(true);
      return;
    }
    let frame2: number | undefined;
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        setIsEntranceAnimated(true);
      });
    });
    return () => {
      cancelAnimationFrame(frame1);
      if (frame2 !== undefined) cancelAnimationFrame(frame2);
    };
  }, []);

  // Re-synchronize when completedLessonIds or streak data changes
  useEffect(() => {
    setGoalStatus(getDailyGoalStatus(completedLessonIds));
    setMinutesStatus(getDailyMinutesGoalStatus(localStreak, completedLessonIds));
  }, [completedLessonIds, localStreak]);

  const handleSetTargetMinutes = (newTargetMinutes: number) => {
    const updatedTarget = setDailyTargetMinutes(newTargetMinutes);
    setMinutesStatus(getDailyMinutesGoalStatus(localStreak, completedLessonIds, updatedTarget));
  };

  const handleLogStudyMinutes = (minutesToAdd: number) => {
    addStudyTime(minutesToAdd * 60);
    const updatedStreak = recordStudyMinutesToStreak(minutesToAdd);
    setLocalStreak(updatedStreak);
    setMinutesStatus(getDailyMinutesGoalStatus(updatedStreak, completedLessonIds));
  };

  const handleSetTargetLessons = (newTarget: number) => {
    const updatedTarget = setDailyTargetLessons(newTarget);
    setGoalStatus(prev => {
      const percentage = updatedTarget > 0 
        ? Math.min(100, Math.round((prev.completedTodayCount / updatedTarget) * 100)) 
        : 0;
      return {
        ...prev,
        targetLessons: updatedTarget,
        percentage,
        isGoalMet: prev.completedTodayCount >= updatedTarget,
        remainingLessons: Math.max(0, updatedTarget - prev.completedTodayCount)
      };
    });
  };

  // Find next unfinished lesson for direct CTA
  const nextLesson = useMemo(() => {
    return CURRICULUM_LESSON_INDEX.find(l => !completedLessonIds.includes(l.id)) || CURRICULUM_LESSON_INDEX[0];
  }, [completedLessonIds]);

  // Today's completed lesson metadata
  const todayCompletedLessons = useMemo(() => {
    return CURRICULUM_LESSON_INDEX.filter(l => goalStatus.todayLessonIds.includes(l.id));
  }, [goalStatus.todayLessonIds]);

  const minutePresets = [15, 30, 45, 60, 90];
  const lessonPresets = [1, 2, 3, 5];

  // SVG Radial Gauge geometry
  const gaugeRadius = 54;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const targetDashOffset =
    gaugeCircumference - (Math.min(100, minutesStatus.percentage) / 100) * gaugeCircumference;
  const gaugeDashOffset = isEntranceAnimated ? targetDashOffset : gaugeCircumference;

  return (
    <section 
      id="daily-lesson-goal-section"
      className={`bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 relative overflow-hidden transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isEntranceAnimated ? 'opacity-100 translate-y-0' : 'opacity-95 translate-y-1'
      }`}
      aria-label="Daily Study Goal Visualization Widget"
    >
      {/* Subtle background glow when either goal is achieved */}
      {(minutesStatus.isGoalMet || goalStatus.isGoalMet) && (
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      )}

      {/* 1. Header Bar with Streak Badges & Target Minutes Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
              <Target className="w-3.5 h-3.5 text-amber-400" />
              <span>Daily Study Goal & Streak Tracker</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 min-h-[28px] rounded-full bg-orange-500/15 border border-orange-500/30 text-aa-orange text-xs font-mono font-bold">
              <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
              <span>{minutesStatus.currentStreak}d Current Streak</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono">
              <Trophy className="w-3 h-3 text-amber-400" />
              <span>Best: {minutesStatus.longestStreak}d</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Daily Learning Minutes Target
            </h2>
            {minutesStatus.isGoalMet && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 min-h-[28px] rounded-full bg-emerald-500/20 border border-emerald-500/40 text-aa-emerald text-xs font-semibold">
                <Trophy className="w-3.5 h-3.5 text-emerald-400" />
                Daily Minute Target Met!
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Set and track your target daily study minutes powered by your active learning streak data.
          </p>
        </div>

        {/* Target Minutes Presets & Stepper */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-800 p-1 rounded-xl">
            {minutePresets.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => handleSetTargetMinutes(mins)}
                className={`px-2.5 py-1.5 min-h-[40px] rounded-lg text-xs font-mono font-semibold transition-all ${
                  minutesStatus.targetMinutes === mins
                    ? 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/20 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title={`Set daily study goal to ${mins} minutes`}
              >
                {mins}m
              </button>
            ))}
          </div>

          {/* Stepper for 5-minute increments */}
          <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-800 px-2 py-1 rounded-xl">
            <button
              type="button"
              onClick={() => handleSetTargetMinutes(Math.max(5, minutesStatus.targetMinutes - 5))}
              disabled={minutesStatus.targetMinutes <= 5}
              className="p-1 min-w-[40px] min-h-[40px] flex items-center justify-center rounded text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
              title="Decrease daily minute target by 5m"
              aria-label="Decrease daily minute target"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono font-bold text-amber-300 px-2">
              {minutesStatus.targetMinutes}m/day
            </span>
            <button
              type="button"
              onClick={() => handleSetTargetMinutes(Math.min(240, minutesStatus.targetMinutes + 5))}
              disabled={minutesStatus.targetMinutes >= 240}
              className="p-1 min-w-[40px] min-h-[40px] flex items-center justify-center rounded text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
              title="Increase daily minute target by 5m"
              aria-label="Increase daily minute target"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Primary Daily Minutes Visualization Grid (Radial Gauge + 7-Day Streak Goal Attainment) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Card: Radial Progress Ring & Target Slider (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-950/80 border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-5">
            {/* Radial SVG Gauge with Smooth Fill Entrance Animation */}
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg
                id="daily-minutes-radial-gauge"
                className="w-full h-full -rotate-90 transform overflow-visible"
                viewBox="0 0 128 128"
              >
                <defs>
                  <filter id="daily-goal-ring-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="2.5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>
                <circle
                  cx="64"
                  cy="64"
                  r={gaugeRadius}
                  fill="transparent"
                  stroke="#1e293b"
                  strokeWidth="10"
                />
                <circle
                  id="daily-minutes-radial-gauge-arc"
                  cx="64"
                  cy="64"
                  r={gaugeRadius}
                  fill="transparent"
                  stroke={minutesStatus.isGoalMet ? '#10b981' : '#f59e0b'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={gaugeCircumference}
                  strokeDashoffset={gaugeDashOffset}
                  filter="url(#daily-goal-ring-glow)"
                  style={{
                    transition:
                      'stroke-dashoffset 1050ms cubic-bezier(0.16, 1, 0.3, 1), stroke 350ms ease',
                  }}
                />
              </svg>
              <div
                className={`absolute inset-0 flex flex-col items-center justify-center text-center transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isEntranceAnimated ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                }`}
              >
                <span className="text-2xl font-extrabold font-mono text-white leading-none">
                  {minutesStatus.todayMinutes}
                  <span className="text-xs font-normal text-slate-400">m</span>
                </span>
                <span className="text-[11px] font-mono text-slate-400 mt-1">
                  of {minutesStatus.targetMinutes}m
                </span>
                <span
                  className={`text-[11px] font-mono font-bold mt-0.5 ${
                    minutesStatus.isGoalMet ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {minutesStatus.percentage}%
                </span>
              </div>
            </div>

            {/* Today's Minute Breakdown & Quick Session Logger */}
            <div className="flex-1 space-y-2.5 min-w-0">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Today's Study Time
                </span>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {minutesStatus.isGoalMet
                    ? `You exceeded your ${minutesStatus.targetMinutes}m daily goal by ${
                        minutesStatus.todayMinutes - minutesStatus.targetMinutes
                      }m!`
                    : `${minutesStatus.remainingMinutes} more minutes needed today to reach your ${minutesStatus.targetMinutes}m target.`}
                </p>
              </div>

              {/* Quick Log Study Session Buttons */}
              <div className="pt-1 space-y-1">
                <span className="text-[11px] font-mono text-slate-400 block">
                  Log Offline / Lab Study Time:
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleLogStudyMinutes(5)}
                    className="px-2.5 py-1 min-h-[40px] rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-mono font-semibold transition-colors"
                  >
                    +5m
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLogStudyMinutes(15)}
                    className="px-2.5 py-1 min-h-[40px] rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-mono font-semibold transition-colors"
                  >
                    +15m
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Range Slider for Custom Minute Goal */}
          <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-medium">Adjust Daily Goal Slider</span>
              <span className="font-mono font-bold text-amber-400">{minutesStatus.targetMinutes} min / day</span>
            </div>
            <input
              id="daily-minutes-goal-slider"
              type="range"
              min={10}
              max={120}
              step={5}
              value={Math.min(120, Math.max(10, minutesStatus.targetMinutes))}
              onChange={(e) => handleSetTargetMinutes(parseInt(e.target.value, 10))}
              className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              aria-label="Daily target learning minutes slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>10m (Quick)</span>
              <span>45m (Standard)</span>
              <span>120m (Deep Lab)</span>
            </div>
          </div>
        </div>

        {/* Right Card: 7-Day Streak Goal Attainment Visualizer (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-950/80 border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                7-Day Streak vs. {minutesStatus.targetMinutes}m Target
              </span>
              <p className="text-xs text-slate-400 mt-0.5">
                Daily minutes from your study streak compared against your target threshold
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono">
              <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                <span className="text-emerald-400 font-bold">{minutesStatus.weeklyGoalMetCount}</span>/7 days met
              </div>
              <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                <span className="text-amber-300 font-bold">{minutesStatus.weeklyTotalMinutes}m</span> total
              </div>
            </div>
          </div>

          {/* 7-Day Vertical Goal Bars */}
          <div className="grid grid-cols-7 gap-2 sm:gap-3 pt-2 items-end h-36">
            {minutesStatus.weeklyDays.map((day, idx) => {
              const barHeightPct = Math.max(day.minutes > 0 ? 12 : 4, day.fillPercentage);
              return (
                <div
                  key={day.dateKey}
                  className="flex flex-col items-center h-full justify-end group"
                  title={`${day.formattedDate}: ${day.minutes}m / ${minutesStatus.targetMinutes}m (${day.fillPercentage}%)`}
                >
                  {/* Minutes value above bar */}
                  <span
                    className={`text-[11px] font-mono mb-1 ${
                      day.goalMet
                        ? 'text-emerald-400 font-bold'
                        : day.isToday
                        ? 'text-amber-300 font-bold'
                        : 'text-slate-400'
                    }`}
                  >
                    {day.minutes}m
                  </span>

                  {/* Bar Track */}
                  <div className="w-full max-w-[38px] flex-1 bg-slate-900/90 border border-slate-800/90 rounded-xl p-1 flex items-end relative overflow-hidden">
                    <div
                      className={`w-full rounded-lg origin-bottom transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        day.goalMet
                          ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-sm shadow-emerald-500/30'
                          : day.isToday
                          ? 'bg-gradient-to-t from-amber-600 to-amber-400'
                          : day.isInCurrentStreak
                          ? 'bg-gradient-to-t from-sky-600 to-sky-400'
                          : 'bg-slate-800'
                      }`}
                      style={{
                        height: `${barHeightPct}%`,
                        transform: isEntranceAnimated ? 'scaleY(1)' : 'scaleY(0.05)',
                        transitionDelay: `${idx * 45}ms`,
                      }}
                    />
                  </div>

                  {/* Day Label & Status Icon */}
                  <div className="mt-1.5 flex flex-col items-center">
                    <span
                      className={`text-[11px] font-mono ${
                        day.isToday ? 'text-amber-400 font-bold' : 'text-slate-300 font-medium'
                      }`}
                    >
                      {day.dayLabel}
                    </span>
                    <span className="mt-0.5 h-3.5 flex items-center justify-center">
                      {day.goalMet ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      ) : day.isInCurrentStreak ? (
                        <Flame className="w-3 h-3 text-orange-400 fill-orange-400/30" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" />
                <span>Goal Met (&ge;{minutesStatus.targetMinutes}m)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" />
                <span>Today In Progress</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 inline-block" />
                <span>Active Streak Day</span>
              </span>
            </div>
            <span className="font-mono text-slate-400">
              {minutesStatus.dateKey}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Secondary Compact Daily Lesson Cadence Bar */}
      <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Daily Lesson Target:
            </span>
            <span className="text-sm font-mono font-bold text-white">
              {goalStatus.completedTodayCount} / {goalStatus.targetLessons}{' '}
              {goalStatus.targetLessons === 1 ? 'Lesson' : 'Lessons'} ({goalStatus.percentage}%)
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {lessonPresets.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => handleSetTargetLessons(count)}
                className={`px-2.5 py-1 min-h-[40px] rounded-lg text-[11px] font-semibold transition-all ${
                  goalStatus.targetLessons === count
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {count}L
              </button>
            ))}
          </div>
        </div>

        <div className="w-full bg-slate-900 border border-slate-800/80 rounded-full h-2.5 overflow-hidden p-0.5">
          <div 
            className={`h-full rounded-full transition-all duration-700 ease-out ${
              goalStatus.isGoalMet 
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400' 
                : 'bg-gradient-to-r from-amber-500 to-amber-400'
            }`}
            style={{ width: `${Math.min(Math.max(goalStatus.percentage, goalStatus.completedTodayCount > 0 ? 5 : 0), 100)}%` }}
          />
        </div>
      </div>

      {/* 4. Action Area: Next Lesson Recommendation & Explore Curriculum */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-1">
        <div className="flex-1 bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-amber-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              Suggested Next Lesson
            </span>
            <h3 className="text-sm font-bold text-white line-clamp-1">
              {nextLesson.title}
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              {nextLesson.level.replace(/_/g, ' ')} • Module: {nextLesson.moduleTitle}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onStartLesson(nextLesson.id)}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shrink-0 transition-all shadow-md shadow-amber-500/20"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Launch Lesson</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('curriculum')}
          className="px-5 py-4 rounded-2xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 text-slate-300 font-semibold text-xs flex items-center justify-center gap-2 transition-all"
        >
          <span>Explore All {CURRICULUM_LESSON_INDEX.length} Lessons</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>

      {/* 5. Today's Completed Lessons List (if any completed today) */}
      {todayCompletedLessons.length > 0 && (
        <div className="border-t border-slate-800/80 pt-4 space-y-2.5">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-emerald-400" />
            Lessons Completed Today ({todayCompletedLessons.length})
          </span>
          <div className="flex flex-wrap gap-2">
            {todayCompletedLessons.map(lesson => (
              <button
                type="button"
                key={lesson.id}
                onClick={() => onStartLesson(lesson.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-medium hover:border-emerald-500/50 cursor-pointer transition-colors"
                title="Review lesson"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-sans font-medium">{lesson.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
