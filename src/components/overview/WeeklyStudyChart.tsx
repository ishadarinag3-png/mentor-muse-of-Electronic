import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  ComposedChart,
  Bar,
  Cell,
  ReferenceLine,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import {
  Clock,
  TrendingUp,
  Flame,
  CheckCircle2,
  BarChart2,
  Calendar,
  Sparkles,
  ArrowUpRight,
  Award
} from 'lucide-react';
import {
  getPastWeekStudyData,
  WeeklyStudyDataPoint,
  WeeklyStudySummary
} from '../../lib/study/studyStatsService';
import {
  DailyStudyStreakData,
  getWeeklyStreakActivity
} from '../../lib/studyStreak';
import { NavigationTab } from '../../types';

interface WeeklyStudyChartProps {
  completedLessonIds: string[];
  studyStreak?: DailyStudyStreakData;
  onSelectTab: (tab: NavigationTab) => void;
  onStartLesson?: (lessonId: string) => void;
}

type ChartViewMode = 'minutes' | 'combined' | 'progress';

export const WeeklyStudyChart: React.FC<WeeklyStudyChartProps> = ({
  completedLessonIds,
  studyStreak,
  onSelectTab,
}) => {
  const [viewMode, setViewMode] = useState<ChartViewMode>('minutes');

  // Derive 7-day activity directly from current streak data & study telemetry
  const streakActivityDays = useMemo(() => {
    return getWeeklyStreakActivity(studyStreak, new Date(), completedLessonIds.length);
  }, [studyStreak, completedLessonIds.length]);

  const summary: WeeklyStudySummary = useMemo(() => {
    const base = getPastWeekStudyData(completedLessonIds, studyStreak);
    // Synchronize daily minutes with streakActivityDays
    const mergedData: WeeklyStudyDataPoint[] = base.data.map((point, idx) => {
      const streakDay = streakActivityDays[idx];
      if (!streakDay) return point;
      const mins = Math.max(point.studyMinutes, streakDay.minutes);
      const hrs = Number((mins / 60).toFixed(1));
      return {
        ...point,
        studyMinutes: mins,
        minutes: mins,
        studyHours: hrs,
        isActive: point.isActive || streakDay.isActive,
        isInCurrentStreak: streakDay.isInCurrentStreak
      };
    });

    const totalMinutes = mergedData.reduce((acc, d) => acc + d.studyMinutes, 0);
    const totalHours = Number((totalMinutes / 60).toFixed(1));
    const dailyAverageMinutes = Math.round(totalMinutes / 7);
    let peakMinutes = 0;
    let peakHours = 0;
    let peakDayLabel = base.peakDayLabel;

    for (const d of mergedData) {
      if (d.studyMinutes >= peakMinutes) {
        peakMinutes = d.studyMinutes;
        peakHours = d.studyHours;
        peakDayLabel = d.dayLabel;
      }
    }

    return {
      ...base,
      data: mergedData,
      totalMinutes,
      totalHours,
      dailyAverageMinutes,
      peakMinutes,
      peakHours,
      peakDayLabel
    };
  }, [completedLessonIds, studyStreak, streakActivityDays]);

  // Dynamic max domain for minutes Y-axis
  const maxMinutes = useMemo(() => {
    const highest = Math.max(...summary.data.map((d) => d.studyMinutes), 30);
    return Math.ceil((highest * 1.2) / 10) * 10;
  }, [summary.data]);

  // Dynamic max domain for study hours Y-axis
  const maxHours = useMemo(() => {
    const highest = Math.max(...summary.data.map((d) => d.studyHours), 0);
    if (highest <= 1) return 1.5;
    if (highest <= 2) return 2.5;
    return Math.ceil(highest * 1.25);
  }, [summary.data]);

  // Dynamic max domain for progress % Y-axis
  const maxProgress = useMemo(() => {
    const highest = Math.max(...summary.data.map((d) => d.progressPercentage), 0);
    return Math.max(Math.min(Math.ceil((highest + 10) / 10) * 10, 100), 20);
  }, [summary.data]);

  // Custom Dark Engineering Tooltip
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderCustomTooltip = (props: any) => {
    const { active, payload } = props;
    if (!active || !payload || !payload.length) return null;
    const item = payload[0]?.payload as WeeklyStudyDataPoint | undefined;
    if (!item) return null;

    return (
      <div className="bg-slate-950/95 border border-slate-700/80 rounded-2xl p-3.5 shadow-2xl backdrop-blur-md min-w-[210px] space-y-2.5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-bold text-white">
              {item.dayLabel === 'Today' ? `Today (${item.formattedDate})` : `${item.dayLabel}, ${item.formattedDate}`}
            </span>
          </div>
          {item.isToday && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Live
            </span>
          )}
        </div>

        <div className="space-y-1.5 text-xs font-mono">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
              Minutes Spent:
            </span>
            <span className="font-bold text-amber-300">
              {item.studyMinutes} min ({item.studyHours}h)
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-400 inline-block" />
              Course Progress:
            </span>
            <span className="font-bold text-sky-300">
              {item.progressPercentage}%
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800/80">
            <span className="text-slate-400">Streak Status:</span>
            <span
              className={
                item.isInCurrentStreak
                  ? 'text-amber-400 font-semibold'
                  : item.isActive
                  ? 'text-emerald-400 font-semibold'
                  : 'text-slate-400 font-normal'
              }
            >
              {item.isInCurrentStreak
                ? 'Active Streak Day'
                : item.isActive
                ? 'Logged Activity'
                : 'Rest Day'}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      id="weekly-study-progress-chart-card"
      className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 relative overflow-hidden"
      aria-label="Weekly Study Activity Bar Chart"
    >
      {/* 1. Card Header with Streak Badge & Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
              <BarChart2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Weekly Streak Activity</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-semibold">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>{summary.currentStreak} Day Streak</span>
            </div>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Weekly Study Activity (Minutes / Day)
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Daily study minutes over the past 7 days sourced from your active study streak data.
          </p>
        </div>

        {/* View Mode Toggle Controls */}
        <div className="flex items-center bg-slate-950/90 border border-slate-800 p-1 rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('minutes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'minutes'
                ? 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Minutes Bar
          </button>
          <button
            type="button"
            onClick={() => setViewMode('combined')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'combined'
                ? 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Combined
          </button>
          <button
            type="button"
            onClick={() => setViewMode('progress')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'progress'
                ? 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Progress
          </button>
        </div>
      </div>

      {/* 2. Top Weekly KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {/* KPI 1: Week Total Minutes */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Weekly Study Time</span>
            <Clock className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              {summary.totalMinutes}
            </span>
            <span className="text-xs text-slate-400 font-mono">mins</span>
          </div>
          <span className="text-[11px] text-amber-300 mt-1 font-mono">
            {summary.totalHours} hours total
          </span>
        </div>

        {/* KPI 2: Daily Average Minutes */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Daily Average</span>
            <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-sky-400 font-mono">
              {summary.dailyAverageMinutes}
            </span>
            <span className="text-xs text-slate-400 font-mono">min/day</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1">
            Over 7 calendar days
          </span>
        </div>

        {/* KPI 3: Peak Study Day */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Peak Session</span>
            <Flame className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-300 font-mono">
              {summary.peakMinutes}m
            </span>
            <span className="text-xs text-slate-400 truncate">({summary.peakDayLabel})</span>
          </div>
          <span className="text-[11px] text-amber-400/90 mt-1 truncate">
            Best streak: {summary.longestStreak}d
          </span>
        </div>

        {/* KPI 4: Streak Consistency */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Streak Days</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">
              {summary.activeDaysCount}
            </span>
            <span className="text-xs text-slate-400 font-mono">/ 7 days</span>
          </div>
          <span className="text-[11px] text-emerald-300 mt-1">
            {Math.round((summary.activeDaysCount / 7) * 100)}% weekly cadence
          </span>
        </div>
      </div>

      {/* 3. Recharts Visualization Canvas */}
      <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-4 sm:p-6 space-y-4">
        {/* Chart Legend & Streak Day Indicators */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs border-b border-slate-800/60 pb-3">
          <div className="flex flex-wrap items-center gap-4">
            {viewMode === 'minutes' && (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-md bg-amber-400 shadow-sm shadow-amber-400/20" />
                  <span className="text-slate-300 font-medium">Active Streak Day (Minutes)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-0.5 border-t border-dashed border-sky-400" />
                  <span className="text-slate-400">7-Day Avg ({summary.dailyAverageMinutes}m)</span>
                </div>
              </>
            )}
            {viewMode === 'combined' && (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-md bg-amber-400 shadow-sm shadow-amber-400/20" />
                  <span className="text-slate-300 font-medium">Study Hours (Daily)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-0.5 rounded-full bg-sky-400" />
                  <span className="w-2 h-2 rounded-full bg-sky-400 -ml-2" />
                  <span className="text-slate-300 font-medium">Course Progress (%)</span>
                </div>
              </>
            )}
            {viewMode === 'progress' && (
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 rounded-full bg-sky-400" />
                <span className="w-2 h-2 rounded-full bg-sky-400 -ml-2" />
                <span className="text-slate-300 font-medium">Course Progress (%)</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Sourced from Daily Streak Telemetry</span>
          </div>
        </div>

        {/* Chart Viewport — deliberate dark "oscilloscope" inset on the page */}
        <div className="w-full h-64 sm:h-72 bench-panel rounded-xl p-2">
          <ResponsiveContainer width="100%" height="100%">
            {viewMode === 'minutes' ? (
              <BarChart
                data={summary.data}
                margin={{ top: 12, right: 12, bottom: 4, left: -12 }}
              >
                <defs>
                  <linearGradient id="streakActiveBarGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#d97706" stopOpacity={0.5} />
                  </linearGradient>
                  <linearGradient id="streakTodayBarGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.55} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1e293b"
                  vertical={false}
                />

                <XAxis
                  dataKey="dayLabel"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  tickLine={false}
                />

                <YAxis
                  domain={[0, maxMinutes]}
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) => `${val}m`}
                />

                <Tooltip
                  content={renderCustomTooltip}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
                />

                {summary.dailyAverageMinutes > 0 && (
                  <ReferenceLine
                    y={summary.dailyAverageMinutes}
                    stroke="#38bdf8"
                    strokeDasharray="4 4"
                    strokeOpacity={0.7}
                  />
                )}

                <Bar
                  dataKey="studyMinutes"
                  name="Study Minutes"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                >
                  {summary.data.map((entry) => (
                    <Cell
                      key={entry.dateKey}
                      fill={
                        entry.isToday
                          ? 'url(#streakTodayBarGradient)'
                          : entry.isActive
                          ? 'url(#streakActiveBarGradient)'
                          : '#1e293b'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <ComposedChart
                data={summary.data}
                margin={{ top: 12, right: 12, bottom: 4, left: -16 }}
              >
                <defs>
                  <linearGradient id="hoursBarGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#d97706" stopOpacity={0.4} />
                  </linearGradient>

                  <linearGradient id="progressAreaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#0284c7" stopOpacity={0.0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1e293b"
                  vertical={false}
                />

                <XAxis
                  dataKey="dayLabel"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  tickLine={false}
                />

                <YAxis
                  yAxisId="hours"
                  domain={[0, maxHours]}
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) => `${val}h`}
                />

                <YAxis
                  yAxisId="progress"
                  orientation="right"
                  domain={[0, maxProgress]}
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) => `${val}%`}
                />

                <Tooltip
                  content={renderCustomTooltip}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
                />

                {viewMode === 'combined' && (
                  <Bar
                    yAxisId="hours"
                    dataKey="studyHours"
                    name="Study Hours"
                    fill="url(#hoursBarGradient)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={38}
                  />
                )}

                {(viewMode === 'combined' || viewMode === 'progress') && (
                  <>
                    <Area
                      yAxisId="progress"
                      type="monotone"
                      dataKey="progressPercentage"
                      fill="url(#progressAreaGradient)"
                      stroke="none"
                    />
                    <Line
                      yAxisId="progress"
                      type="monotone"
                      dataKey="progressPercentage"
                      name="Progress %"
                      stroke="#38bdf8"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#0f172a', stroke: '#38bdf8', strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: '#38bdf8', stroke: '#ffffff', strokeWidth: 2 }}
                    />
                  </>
                )}
              </ComposedChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* 7-Day Streak Activity Pill Strip */}
        <div className="grid grid-cols-7 gap-2 pt-2">
          {summary.data.map((day) => (
            <div
              key={day.dateKey}
              className={`rounded-xl px-2 py-2 border text-center transition-all ${
                day.isToday
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                  : day.isActive
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  : 'bg-slate-900/60 border-slate-800/80 text-slate-500'
              }`}
            >
              <div className="text-[10px] font-semibold uppercase tracking-wider truncate">
                {day.dayLabel}
              </div>
              <div className="text-xs font-mono font-bold mt-0.5">
                {day.studyMinutes}m
              </div>
            </div>
          ))}
        </div>

        {/* Footer summary bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-800/60 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>
              Overall curriculum status: <strong className="text-white font-mono">{summary.lessonsCompleted}</strong> of <strong className="text-white font-mono">{summary.totalLessons}</strong> lessons completed ({summary.currentProgressPercentage}%)
            </span>
          </div>

          <div className="flex items-center gap-3">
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
      </div>
    </section>
  );
};
