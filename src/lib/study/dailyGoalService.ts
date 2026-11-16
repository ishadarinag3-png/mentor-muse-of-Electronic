import {
  formatLocalDateKey,
  DailyStudyStreakData,
  WeeklyStreakActivityDay,
  getWeeklyStreakActivity,
  loadAndRecordDailyStreak
} from '../studyStreak';

export const DAILY_GOAL_KEYS = {
  TARGET_LESSONS: 'elec_daily_goal_target_lessons',
  TARGET_MINUTES: 'elec_daily_goal_target_minutes',
  COMPLETED_LESSONS_MAP: 'elec_daily_completed_lessons_by_date'
} as const;

export interface DailyGoalStatus {
  targetLessons: number;
  completedTodayCount: number;
  todayLessonIds: string[];
  percentage: number;
  isGoalMet: boolean;
  remainingLessons: number;
  dateKey: string;
}

export interface DailyMinutesGoalStatus {
  targetMinutes: number;
  todayMinutes: number;
  percentage: number;
  isGoalMet: boolean;
  remainingMinutes: number;
  dateKey: string;
  currentStreak: number;
  longestStreak: number;
  weeklyDays: (WeeklyStreakActivityDay & {
    goalMet: boolean;
    fillPercentage: number;
  })[];
  weeklyGoalMetCount: number;
  weeklyTotalMinutes: number;
}

/**
 * Retrieves the user's defined daily target learning minutes.
 * Defaults to 30 minutes per day.
 */
export function getDailyTargetMinutes(): number {
  try {
    const saved = localStorage.getItem(DAILY_GOAL_KEYS.TARGET_MINUTES);
    if (saved !== null) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed >= 5 && parsed <= 240) {
        return parsed;
      }
    }
    return 30;
  } catch {
    return 30;
  }
}

/**
 * Persists the user's defined daily target learning minutes (clamped 5..240).
 */
export function setDailyTargetMinutes(targetMinutes: number): number {
  const sanitized = Math.min(Math.max(5, Math.round(targetMinutes)), 240);
  try {
    localStorage.setItem(DAILY_GOAL_KEYS.TARGET_MINUTES, String(sanitized));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ee-daily-goal-change', { detail: { targetMinutes: sanitized } }));
    }
  } catch {
    // LocalStorage quota or access error safeguard
  }
  return sanitized;
}

/**
 * Computes the real-time daily study minutes goal status using the existing streak data.
 */
export function getDailyMinutesGoalStatus(
  streakData?: DailyStudyStreakData,
  completedLessonIds: string[] = [],
  overrideTargetMinutes?: number
): DailyMinutesGoalStatus {
  const targetMinutes =
    typeof overrideTargetMinutes === 'number' && overrideTargetMinutes >= 5
      ? Math.min(Math.max(5, Math.round(overrideTargetMinutes)), 240)
      : getDailyTargetMinutes();

  const activeStreak = streakData || loadAndRecordDailyStreak();
  const todayKey = formatLocalDateKey();
  const rawWeek = getWeeklyStreakActivity(activeStreak, new Date(), completedLessonIds.length);

  let weeklyGoalMetCount = 0;
  let weeklyTotalMinutes = 0;

  const weeklyDays = rawWeek.map((day) => {
    const goalMet = day.minutes >= targetMinutes;
    if (goalMet) {
      weeklyGoalMetCount += 1;
    }
    weeklyTotalMinutes += day.minutes;
    const fillPercentage =
      targetMinutes > 0 ? Math.min(100, Math.round((day.minutes / targetMinutes) * 100)) : 0;
    return {
      ...day,
      goalMet,
      fillPercentage
    };
  });

  const todayEntry = weeklyDays.find((d) => d.isToday) || weeklyDays[weeklyDays.length - 1];
  const todayMinutes = todayEntry ? todayEntry.minutes : 0;
  const percentage =
    targetMinutes > 0 ? Math.min(100, Math.round((todayMinutes / targetMinutes) * 100)) : 0;
  const isGoalMet = todayMinutes >= targetMinutes;
  const remainingMinutes = Math.max(0, targetMinutes - todayMinutes);

  return {
    targetMinutes,
    todayMinutes,
    percentage,
    isGoalMet,
    remainingMinutes,
    dateKey: todayKey,
    currentStreak: Math.max(1, activeStreak.currentStreak || 1),
    longestStreak: Math.max(1, activeStreak.longestStreak || activeStreak.currentStreak || 1),
    weeklyDays,
    weeklyGoalMetCount,
    weeklyTotalMinutes
  };
}

/**
 * Retrieves the user's defined daily target number of lessons.
 * Defaults to 2 lessons per day.
 */
export function getDailyTargetLessons(): number {
  try {
    const saved = localStorage.getItem(DAILY_GOAL_KEYS.TARGET_LESSONS);
    if (saved !== null) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed > 0 && parsed <= 20) {
        return parsed;
      }
    }
    return 2; // Default recommended daily target
  } catch {
    return 2;
  }
}

/**
 * Persists the user's defined daily target number of lessons.
 */
export function setDailyTargetLessons(target: number): number {
  const sanitized = Math.min(Math.max(1, Math.round(target)), 20);
  try {
    localStorage.setItem(DAILY_GOAL_KEYS.TARGET_LESSONS, String(sanitized));
  } catch {
    // LocalStorage quota or access error safeguard
  }
  return sanitized;
}

/**
 * Retrieves the map of lessons completed per calendar day.
 */
export function getDailyCompletedLessonsMap(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(DAILY_GOAL_KEYS.COMPLETED_LESSONS_MAP);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Records a lesson as completed for today's calendar date.
 */
export function recordLessonCompletedToday(lessonId: string): void {
  if (!lessonId) return;
  try {
    const todayKey = formatLocalDateKey();
    const map = getDailyCompletedLessonsMap();
    const todayList = Array.isArray(map[todayKey]) ? map[todayKey] : [];
    if (!todayList.includes(lessonId)) {
      map[todayKey] = [...todayList, lessonId];
      localStorage.setItem(DAILY_GOAL_KEYS.COMPLETED_LESSONS_MAP, JSON.stringify(map));
    }
  } catch {
    // LocalStorage quota or access error safeguard
  }
}

/**
 * Computes the real-time daily goal status.
 */
export function getDailyGoalStatus(completedLessonIds: string[] = []): DailyGoalStatus {
  const targetLessons = getDailyTargetLessons();
  const todayKey = formatLocalDateKey();
  const map = getDailyCompletedLessonsMap();
  let todayLessonIds = Array.isArray(map[todayKey]) ? map[todayKey] : [];

  // Consistency synchronization: If user has completed lessons but map for today is empty,
  // sync the most recent completed lesson to today so progress is never arbitrarily zero
  if (todayLessonIds.length === 0 && completedLessonIds.length > 0) {
    const latestLesson = completedLessonIds[completedLessonIds.length - 1];
    todayLessonIds = [latestLesson];
    map[todayKey] = todayLessonIds;
    try {
      localStorage.setItem(DAILY_GOAL_KEYS.COMPLETED_LESSONS_MAP, JSON.stringify(map));
    } catch {
      // ignore
    }
  }

  const completedTodayCount = todayLessonIds.length;
  const isGoalMet = completedTodayCount >= targetLessons;
  const percentage = targetLessons > 0 
    ? Math.min(100, Math.round((completedTodayCount / targetLessons) * 100)) 
    : 0;
  const remainingLessons = Math.max(0, targetLessons - completedTodayCount);

  return {
    targetLessons,
    completedTodayCount,
    todayLessonIds,
    percentage,
    isGoalMet,
    remainingLessons,
    dateKey: todayKey
  };
}

