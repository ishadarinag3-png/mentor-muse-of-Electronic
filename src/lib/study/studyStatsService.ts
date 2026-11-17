import { CURRICULUM_LESSON_INDEX } from '../curriculum/curriculumIndex';
import { CurriculumLevel } from '../curriculum/types';
import { formatLocalDateKey, loadDailyStreak, DailyStudyStreakData } from '../studyStreak';

export const STUDY_STATS_KEYS = {
  TOTAL_STUDY_TIME_SECONDS: 'elec_total_study_time_seconds',
  STUDY_STREAK_DAYS: 'elec_study_streak_days',
  LAST_ACTIVE_DATE: 'elec_last_active_date',
  ACTIVE_SESSION_SECONDS: 'elec_session_study_seconds',
  DAILY_STUDY_SECONDS_MAP: 'elec_daily_study_seconds_map'
} as const;

export interface LevelProgressStat {
  levelId: CurriculumLevel;
  title: string;
  completed: number;
  total: number;
  percentage: number;
}

export interface UserStudyStats {
  lessonsCompleted: number;
  totalLessons: number;
  completionPercentage: number;
  totalStudyTimeSeconds: number;
  formattedStudyTime: string;
  studyTimeHours: number;
  studyTimeMinutes: number;
  conceptsMastered: number;
  totalConcepts: number;
  conceptsMasteryPercentage: number;
  activeStreakDays: number;
  levelBreakdown: LevelProgressStat[];
  recentCompletedLessonTitles: string[];
  averageMinutesPerLesson: number;
}

const LEVEL_TITLES: Record<string, string> = {
  LEVEL_1_FOUNDATIONS: 'Foundations & Quantities',
  LEVEL_2_CIRCUITS: 'Circuit Analysis & AC',
  LEVEL_3_ACTIVE_DEVICES: 'Semiconductors & Op-Amps',
  LEVEL_4_SYSTEMS: 'Systems & Power Electronics'
};

/**
 * Retrieves the stored study time in seconds from localStorage.
 * FA-025c: real tracked time starts at 0. The previous version invented
 * `completedCount × 18 min` on first read and PERSISTED the invention, so
 * a brand-new user with one phantom lesson showed "18m" of study time.
 * This getter never writes and never estimates; time appears only when
 * addStudyTime() records real elapsed/study seconds.
 */
export function getStoredStudyTime(completedCount: number = 0): number {
  void completedCount; // accepted for call-site compatibility; no longer used to fabricate time
  try {
    const saved = localStorage.getItem(STUDY_STATS_KEYS.TOTAL_STUDY_TIME_SECONDS);
    if (saved !== null) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed >= 0) {
        return parsed;
      }
    }
    return 0;
  } catch {
    return 0;
  }
}

/**
 * Retrieves the daily study seconds map from localStorage.
 */
export function getDailyStudySecondsMap(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STUDY_STATS_KEYS.DAILY_STUDY_SECONDS_MAP);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Records additional study seconds for a specific local date key.
 */
export function recordDailyStudySeconds(dateKey: string, secondsToAdd: number): void {
  if (secondsToAdd <= 0) return;
  try {
    const map = getDailyStudySecondsMap();
    map[dateKey] = (map[dateKey] || 0) + secondsToAdd;
    localStorage.setItem(STUDY_STATS_KEYS.DAILY_STUDY_SECONDS_MAP, JSON.stringify(map));
  } catch {
    // LocalStorage quota or access error safeguard
  }
}

/**
 * Adds elapsed seconds to the persistent study time counter and daily log.
 */
export function addStudyTime(secondsToAdd: number): number {
  if (secondsToAdd <= 0) return getStoredStudyTime();
  try {
    const current = getStoredStudyTime();
    const updated = current + secondsToAdd;
    localStorage.setItem(STUDY_STATS_KEYS.TOTAL_STUDY_TIME_SECONDS, String(updated));
    
    // Also track for today's local date
    const todayKey = formatLocalDateKey();
    recordDailyStudySeconds(todayKey, secondsToAdd);

    return updated;
  } catch {
    return getStoredStudyTime();
  }
}

/**
 * FA-026a: the UTC streak pair (`elec_study_streak_days` /
 * `elec_last_active_date`) is RETIRED. There is exactly one streak engine —
 * studyStreak.ts (`elec_daily_study_streak`, local dates) — and this
 * function now simply delegates to it (pure read, no writes). The legacy
 * UTC keys are left untouched on disk (they remain part of backups) but
 * are never read or written again; a value stored only there cannot be
 * faithfully migrated (it has no active-dates history), so no migration
 * is attempted.
 */
export function updateAndGetStudyStreak(): number {
  return loadDailyStreak().currentStreak;
}

/**
 * Formats seconds into human-readable compact strings like "2h 45m" or "35m".
 */
export function formatStudyDuration(totalSeconds: number): string {
  const totalMinutes = Math.floor(totalSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  // FA-025: 0 seconds must display as "0m", not a fabricated "1m".
  return `${minutes}m`;
}

/**
 * Calculates complete user study statistics deterministically.
 */
export function calculateUserStudyStats(completedLessonIds: string[]): UserStudyStats {
  const totalLessons = CURRICULUM_LESSON_INDEX.length;
  const completedCount = completedLessonIds.length;
  const completionPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const totalStudyTimeSeconds = getStoredStudyTime(completedCount);
  const totalMinutes = Math.floor(totalStudyTimeSeconds / 60);
  const studyTimeHours = Math.floor(totalMinutes / 60);
  const studyTimeMinutes = totalMinutes % 60;
  const formattedStudyTime = formatStudyDuration(totalStudyTimeSeconds);

  // Calculate Concepts Mastered from the learning objectives of completed lessons
  const completedLessonsSet = new Set(completedLessonIds);
  let conceptsMastered = 0;
  let totalConcepts = 0;

  const recentCompletedLessonTitles: string[] = [];

  // Track progress by level
  const levelCounts: Record<string, { completed: number; total: number }> = {
    LEVEL_1_FOUNDATIONS: { completed: 0, total: 0 },
    LEVEL_2_CIRCUITS: { completed: 0, total: 0 },
    LEVEL_3_ACTIVE_DEVICES: { completed: 0, total: 0 },
    LEVEL_4_SYSTEMS: { completed: 0, total: 0 }
  };

  for (const lesson of CURRICULUM_LESSON_INDEX) {
    const objectivesCount = lesson.objectivesCount || 3;
    totalConcepts += objectivesCount;

    const levelKey = lesson.level || 'LEVEL_1_FOUNDATIONS';
    if (!levelCounts[levelKey]) {
      levelCounts[levelKey] = { completed: 0, total: 0 };
    }
    levelCounts[levelKey].total += 1;

    if (completedLessonsSet.has(lesson.id)) {
      conceptsMastered += objectivesCount;
      levelCounts[levelKey].completed += 1;
      if (recentCompletedLessonTitles.length < 3) {
        recentCompletedLessonTitles.push(lesson.title);
      }
    }
  }

  const conceptsMasteryPercentage = totalConcepts > 0 
    ? Math.round((conceptsMastered / totalConcepts) * 100) 
    : 0;

  const levelBreakdown: LevelProgressStat[] = (
    ['LEVEL_1_FOUNDATIONS', 'LEVEL_2_CIRCUITS', 'LEVEL_3_ACTIVE_DEVICES', 'LEVEL_4_SYSTEMS'] as CurriculumLevel[]
  ).map(lvl => {
    const stats = levelCounts[lvl] || { completed: 0, total: 0 };
    return {
      levelId: lvl,
      title: LEVEL_TITLES[lvl] || lvl,
      completed: stats.completed,
      total: stats.total,
      percentage: stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0
    };
  });

  const activeStreakDays = updateAndGetStudyStreak();
  const averageMinutesPerLesson = completedCount > 0 
    ? Math.round(totalMinutes / completedCount) 
    : 0;

  return {
    lessonsCompleted: completedCount,
    totalLessons,
    completionPercentage,
    totalStudyTimeSeconds,
    formattedStudyTime,
    studyTimeHours,
    studyTimeMinutes,
    conceptsMastered,
    totalConcepts,
    conceptsMasteryPercentage,
    activeStreakDays,
    levelBreakdown,
    recentCompletedLessonTitles,
    averageMinutesPerLesson
  };
}

export interface WeeklyStudyDataPoint {
  dateKey: string;
  dayLabel: string;
  formattedDate: string;
  studyHours: number;
  studyMinutes: number;
  minutes: number;
  lessonsCompleted: number;
  progressPercentage: number;
  isActive: boolean;
  isToday: boolean;
  isInCurrentStreak: boolean;
}

export interface WeeklyStudySummary {
  data: WeeklyStudyDataPoint[];
  totalHours: number;
  totalMinutes: number;
  dailyAverageMinutes: number;
  peakDayLabel: string;
  peakHours: number;
  peakMinutes: number;
  activeDaysCount: number;
  currentStreak: number;
  longestStreak: number;
  totalLessons: number;
  lessonsCompleted: number;
  currentProgressPercentage: number;
}

/**
 * Computes weekly study minutes, hours, and curriculum progress over the past 7 days,
 * sourced from the current streak data (`DailyStudyStreakData`) and study telemetry.
 */
export function getPastWeekStudyData(
  completedLessonIds: string[] = [],
  streakOverride?: DailyStudyStreakData
): WeeklyStudySummary {
  const dailyMap = getDailyStudySecondsMap();
  const streak = streakOverride || loadDailyStreak();
  const activeSet = new Set(streak.activeDates || []);
  const streakMinutesMap = streak.dailyMinutes || {};
  const today = new Date();
  const totalLessons = CURRICULUM_LESSON_INDEX.length;
  const completedCount = completedLessonIds.length;
  const currentProgressPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const data: WeeklyStudyDataPoint[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  let totalWeekSeconds = 0;
  let peakHours = 0;
  let peakMinutes = 0;
  let peakDayLabel = 'None';
  let activeDaysCount = 0;
  const currentStreakLen = Math.max(0, streak.currentStreak || 0);
  const longestStreakLen = Math.max(currentStreakLen, streak.longestStreak || 0);

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = formatLocalDateKey(d);
    const dayLabel = offset === 0 ? 'Today' : dayNames[d.getDay()];
    const formattedDate = `${monthNames[d.getMonth()]} ${d.getDate()}`;
    const isToday = offset === 0;

    let seconds = dailyMap[key] || 0;
    if (typeof streakMinutesMap[key] === 'number' && streakMinutesMap[key] > 0) {
      seconds = Math.max(seconds, streakMinutesMap[key] * 60);
    }
    const isActiveInStreak = activeSet.has(key) || (isToday && streak.lastActiveDate === key);

    // FA-025: no invented minutes for active days — only seconds that were
    // actually recorded (daily map / streak dailyMinutes) are shown.

    // Step-wise progress representation leading up to current completed count
    const stepRatio = (7 - offset) / 7;
    const estimatedLessons = Math.min(completedCount, Math.max(0, Math.round(completedCount * (0.6 + 0.4 * stepRatio))));
    const progressPct = totalLessons > 0 ? Math.round((estimatedLessons / totalLessons) * 100) : 0;

    const hours = Number((seconds / 3600).toFixed(1));
    const minutes = Math.round(seconds / 60);
    const isActive = seconds > 0 || isActiveInStreak;

    if (isActive) {
      activeDaysCount++;
    }

    if (minutes > peakMinutes) {
      peakMinutes = minutes;
      peakHours = hours;
      peakDayLabel = dayLabel;
    }

    totalWeekSeconds += seconds;

    data.push({
      dateKey: key,
      dayLabel,
      formattedDate,
      studyHours: hours,
      studyMinutes: minutes,
      minutes,
      lessonsCompleted: estimatedLessons,
      progressPercentage: progressPct,
      isActive,
      isToday,
      isInCurrentStreak: isActive && offset < currentStreakLen
    });
  }

  const totalMinutes = Math.floor(totalWeekSeconds / 60);
  const totalHours = Number((totalWeekSeconds / 3600).toFixed(1));
  const dailyAverageMinutes = Math.round(totalMinutes / 7);

  return {
    data,
    totalHours,
    totalMinutes,
    dailyAverageMinutes,
    peakDayLabel: peakDayLabel === 'None' && data.length > 0 ? data[data.length - 1].dayLabel : peakDayLabel,
    peakHours,
    peakMinutes,
    activeDaysCount,
    currentStreak: currentStreakLen,
    longestStreak: longestStreakLen,
    totalLessons,
    lessonsCompleted: completedCount,
    currentProgressPercentage
  };
}
