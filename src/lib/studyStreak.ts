// src/lib/studyStreak.ts
// Deterministic Daily Study Streak engine backed by localStorage

export const STUDY_STREAK_STORAGE_KEY = 'elec_daily_study_streak';

export interface DailyStudyStreakData {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string; // YYYY-MM-DD in local time
  activeDates: string[];  // Sorted unique YYYY-MM-DD strings (last 60 days)
  dailyMinutes?: Record<string, number>; // Map of YYYY-MM-DD -> study minutes spent
}

export interface WeeklyStreakActivityDay {
  dateKey: string;
  dayLabel: string;
  shortDay: string;
  formattedDate: string;
  minutes: number;
  isActive: boolean;
  isToday: boolean;
  isInCurrentStreak: boolean;
}

/**
 * Formats a Date object as local YYYY-MM-DD
 */
export function formatLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes the calendar day difference (dateB - dateA) between two YYYY-MM-DD strings
 */
export function getDayDifference(dateStrA: string, dateStrB: string): number {
  const [yA, mA, dA] = dateStrA.split('-').map(Number);
  const [yB, mB, dB] = dateStrB.split('-').map(Number);
  if (!yA || !mA || !dA || !yB || !mB || !dB) return NaN;

  const utcA = Date.UTC(yA, mA - 1, dA);
  const utcB = Date.UTC(yB, mB - 1, dB);
  return Math.round((utcB - utcA) / (1000 * 60 * 60 * 24));
}

/**
 * Pure calculation function that updates streak state for a given date key
 */
export function computeUpdatedStreak(
  existing: Partial<DailyStudyStreakData> | null,
  todayKey: string = formatLocalDateKey()
): DailyStudyStreakData {
  const rawDates = Array.isArray(existing?.activeDates) ? existing.activeDates : [];
  const validDates = Array.from(new Set(rawDates.filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)))).sort();

  const prevLastDate = existing?.lastActiveDate && /^\d{4}-\d{2}-\d{2}$/.test(existing.lastActiveDate)
    ? existing.lastActiveDate
    : (validDates.length > 0 ? validDates[validDates.length - 1] : '');

  let currentStreak = typeof existing?.currentStreak === 'number' && existing.currentStreak > 0
    ? existing.currentStreak
    : 0;
  let longestStreak = typeof existing?.longestStreak === 'number' && existing.longestStreak > 0
    ? existing.longestStreak
    : currentStreak;

  if (!prevLastDate) {
    currentStreak = 1;
  } else {
    const diff = getDayDifference(prevLastDate, todayKey);
    if (diff === 0) {
      // Already logged activity today; ensure streak is at least 1
      currentStreak = Math.max(1, currentStreak);
    } else if (diff === 1) {
      // Consecutive day!
      currentStreak = currentStreak + 1;
    } else if (diff > 1) {
      // Streak broken, reset to 1 for today's new session
      currentStreak = 1;
    } else {
      // Clock skew / past date safeguard
      currentStreak = Math.max(1, currentStreak);
    }
  }

  longestStreak = Math.max(longestStreak, currentStreak);

  const updatedDates = Array.from(new Set([...validDates, todayKey])).sort().slice(-60);
  const existingMinutes = existing?.dailyMinutes && typeof existing.dailyMinutes === 'object'
    ? { ...existing.dailyMinutes }
    : {};

  return {
    currentStreak,
    longestStreak,
    lastActiveDate: todayKey,
    activeDates: updatedDates,
    dailyMinutes: existingMinutes
  };
}

export const EMPTY_STREAK: DailyStudyStreakData = {
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: '',
  activeDates: [],
  dailyMinutes: {}
};

function parseStoredStreak(raw: string | null): Partial<DailyStudyStreakData> | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return null;
    return parsed as Partial<DailyStudyStreakData>;
  } catch {
    return null;
  }
}

/**
 * Pure read of the stored streak (FA-025d / FA-026a). NEVER writes and NEVER
 * records activity: under Knight's streak ruling a streak day counts only
 * when a lesson is completed that day — merely opening the app (or reading
 * the streak for display) must not create one.
 *
 * The returned currentStreak is the *effective* streak for display: a stored
 * streak whose last active day is neither today nor yesterday has lapsed
 * and reads as 0 (longestStreak is preserved).
 */
export function loadDailyStreak(today: Date = new Date()): DailyStudyStreakData {
  const todayKey = formatLocalDateKey(today);
  let stored: Partial<DailyStudyStreakData> | null = null;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      stored = parseStoredStreak(window.localStorage.getItem(STUDY_STREAK_STORAGE_KEY));
    }
  } catch {
    stored = null;
  }
  if (!stored) return { ...EMPTY_STREAK, dailyMinutes: {} };

  const rawDates = Array.isArray(stored.activeDates) ? stored.activeDates : [];
  const activeDates = Array.from(
    new Set(rawDates.filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))
  ).sort();
  const lastActiveDate =
    typeof stored.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(stored.lastActiveDate)
      ? stored.lastActiveDate
      : activeDates.length > 0
        ? activeDates[activeDates.length - 1]
        : '';
  const storedCurrent =
    typeof stored.currentStreak === 'number' && stored.currentStreak > 0 ? stored.currentStreak : 0;
  const longestStreak = Math.max(
    typeof stored.longestStreak === 'number' && stored.longestStreak > 0 ? stored.longestStreak : 0,
    storedCurrent
  );
  const dailyMinutes =
    stored.dailyMinutes && typeof stored.dailyMinutes === 'object' ? { ...stored.dailyMinutes } : {};

  let currentStreak = 0;
  if (lastActiveDate) {
    const diff = getDayDifference(lastActiveDate, todayKey);
    if (diff === 0 || diff === 1) {
      // Active today, or yesterday (streak still alive until today ends).
      currentStreak = Math.max(storedCurrent, activeDates.length > 0 ? 1 : 0);
    }
  }

  return { currentStreak, longestStreak, lastActiveDate, activeDates, dailyMinutes };
}

/**
 * @deprecated Kept for call-site compatibility. This used to record a
 * streak day on every read (FA-025d); it is now exactly the pure
 * `loadDailyStreak()` read. Recording happens only in
 * `recordLessonCompletionToStreak()`.
 */
export function loadAndRecordDailyStreak(today: Date = new Date()): DailyStudyStreakData {
  return loadDailyStreak(today);
}

function persistStreak(data: DailyStudyStreakData): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STUDY_STREAK_STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore storage errors
  }
}

/**
 * THE streak-recording path (FA-025d): called only when a lesson is
 * completed. Marks today as an active streak day and adds the lesson's
 * study minutes.
 */
export function recordLessonCompletionToStreak(
  minutesToAdd: number = 0,
  today: Date = new Date()
): DailyStudyStreakData {
  const todayKey = formatLocalDateKey(today);
  let stored: Partial<DailyStudyStreakData> | null = null;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      stored = parseStoredStreak(window.localStorage.getItem(STUDY_STREAK_STORAGE_KEY));
    }
  } catch {
    stored = null;
  }
  const recorded = computeUpdatedStreak(stored, todayKey);
  const dailyMinutes = { ...(recorded.dailyMinutes || {}) };
  if (minutesToAdd > 0) {
    const current = typeof dailyMinutes[todayKey] === 'number' ? dailyMinutes[todayKey] : 0;
    dailyMinutes[todayKey] = Math.max(0, Math.round(current + minutesToAdd));
  }
  const updated: DailyStudyStreakData = { ...recorded, dailyMinutes };
  persistStreak(updated);
  return updated;
}

/**
 * Adds study minutes to today's total WITHOUT recording a streak day
 * (FA-025d): minutes are telemetry; a streak day is earned only by
 * completing a lesson (`recordLessonCompletionToStreak`).
 */
export function recordStudyMinutesToStreak(minutesToAdd: number, today: Date = new Date()): DailyStudyStreakData {
  const streak = loadDailyStreak(today);
  const todayKey = formatLocalDateKey(today);
  const dailyMinutes = { ...(streak.dailyMinutes || {}) };
  const current = typeof dailyMinutes[todayKey] === 'number' ? dailyMinutes[todayKey] : 0;
  dailyMinutes[todayKey] = Math.max(0, Math.round(current + minutesToAdd));

  const updated: DailyStudyStreakData = {
    ...streak,
    dailyMinutes
  };
  persistStreak(updated);
  return updated;
}

/**
 * Returns the last 7 calendar days ending on `today` with boolean active status
 */
export function getLast7DaysActivity(
  streakData: DailyStudyStreakData,
  today: Date = new Date()
): { dateKey: string; dayLabel: string; isActive: boolean; isToday: boolean }[] {
  const activeSet = new Set(streakData.activeDates || []);
  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const result: { dateKey: string; dayLabel: string; isActive: boolean; isToday: boolean }[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = formatLocalDateKey(d);
    result.push({
      dateKey: key,
      dayLabel: dayNames[d.getDay()],
      isActive: activeSet.has(key) || (offset === 0 && streakData.lastActiveDate === key),
      isToday: offset === 0
    });
  }

  return result;
}

/**
 * Computes the 7-day study activity (minutes spent per day) sourced from the current streak data
 * and synchronized with daily study telemetry.
 */
export function getWeeklyStreakActivity(
  streakData?: DailyStudyStreakData,
  today: Date = new Date(),
  completedLessonsCount: number = 0
): WeeklyStreakActivityDay[] {
  const activeStreak = streakData || loadDailyStreak(today);
  const activeSet = new Set(activeStreak.activeDates || []);
  const streakMinutesMap = activeStreak.dailyMinutes || {};

  let telemetrySecondsMap: Record<string, number> = {};
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const rawSeconds = window.localStorage.getItem('elec_daily_study_seconds_map');
      if (rawSeconds) {
        const parsed = JSON.parse(rawSeconds);
        if (parsed && typeof parsed === 'object') {
          telemetrySecondsMap = parsed;
        }
      }
    }
  } catch {
    // ignore
  }

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const shortDayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const days: WeeklyStreakActivityDay[] = [];
  const streakLength = Math.max(0, activeStreak.currentStreak || 0);

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = formatLocalDateKey(d);
    const isToday = offset === 0;
    const isActive = activeSet.has(key) || (isToday && activeStreak.lastActiveDate === key);
    const isInCurrentStreak = isActive && offset < streakLength;

    let minutes = typeof streakMinutesMap[key] === 'number' ? streakMinutesMap[key] : 0;
    if (minutes === 0 && typeof telemetrySecondsMap[key] === 'number' && telemetrySecondsMap[key] > 0) {
      minutes = Math.max(1, Math.round(telemetrySecondsMap[key] / 60));
    }

    // FA-025: no derived/invented minutes. A day shows only the minutes
    // that were actually recorded for it (lesson completions and explicit
    // minute logs); an active day without recorded minutes shows 0.
    void completedLessonsCount;

    days.push({
      dateKey: key,
      dayLabel: isToday ? 'Today' : dayNames[d.getDay()],
      shortDay: shortDayNames[d.getDay()],
      formattedDate: `${monthNames[d.getMonth()]} ${d.getDate()}`,
      minutes,
      isActive: isActive || minutes > 0,
      isToday,
      isInCurrentStreak
    });
  }

  return days;
}
