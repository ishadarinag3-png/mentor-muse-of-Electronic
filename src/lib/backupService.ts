// src/lib/backupService.ts
// FA-030: full backup / restore for Settings → Backup Data.
//
// Export (v2) contains EVERY app-owned localStorage key (raw string values,
// so a restore is byte-identical) plus the IndexedDB datasets that the v1
// export already had (highlights / bookmarks / notes / progress events).
// Restore validates the whole file BEFORE writing anything: every
// localStorage value must pass its per-key shape check (in the spirit of
// the Group 1 loaders) and every IndexedDB item must be a shaped record.
// A malformed file is rejected with a clear error and storage is untouched
// — partial garbage is never written.

/** Every fixed app-owned localStorage key known to the codebase. */
export const APP_LOCALSTORAGE_KEYS: readonly string[] = [
  // App.tsx stores
  'elec_completed_lessons',
  'elec_book_bookmarks',
  'elec_book_notes',
  'elec_last_read_pages',
  // Component Library silo
  'elec_component_completed_lessons',
  'elec_component_bookmarks',
  'elec_component_notes',
  // Streak (canonical) + retired UTC pair (still exported if present)
  'elec_daily_study_streak',
  'elec_study_streak_days',
  'elec_last_active_date',
  // Study time / daily telemetry
  'elec_total_study_time_seconds',
  'elec_daily_study_seconds_map',
  'elec_session_study_seconds',
  // Daily goals
  'elec_daily_completed_lessons_by_date',
  'elec_daily_goal_target_minutes',
  'elec_daily_goal_target_lessons',
  // Theme / display
  'elec_app_theme_mode',
  'elec_app_theme_preference',
  'elec_screen_scale_mode',
  'elec_touch_lock_enabled',
  // Curriculum search
  'elec_curriculum_recent_searches',
  // Mastery / research / workbench / math engine
  'eem_concept_mastery_v1',
  'eem_research_history_v1',
  'eem_workbench_saved_circuits_v1',
  'eem_math_engine_pref',
  // Lesson cache index (per-lesson cache keys are prefix-matched below)
  'eem_lesson_cache_v4_index',
  // In-progress drafts (FA-011)
  'eem_lesson_practice_drafts_v1',
  'eem_calculator_draft_v1',
  'eem_component_quiz_drafts_v1'
] as const;

export const LESSON_CACHE_PREFIX = 'eem_lesson_cache_v4_';

const isAppKey = (key: string): boolean =>
  APP_LOCALSTORAGE_KEYS.includes(key) || key.startsWith('elec_') || key.startsWith('eem_');

/** Collect every app-owned localStorage entry currently present (raw strings). */
export function collectLocalStorageExport(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && isAppKey(key)) {
        const value = localStorage.getItem(key);
        if (value !== null) out[key] = value;
      }
    }
  } catch {
    // storage unreadable — export what the fixed list can still reach
    for (const key of APP_LOCALSTORAGE_KEYS) {
      try {
        const value = localStorage.getItem(key);
        if (value !== null) out[key] = value;
      } catch {
        // skip
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Per-key shape validation (restore side)
// ---------------------------------------------------------------------------

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function parsesTo(raw: string, check: (v: unknown) => boolean): boolean {
  try {
    return check(JSON.parse(raw));
  } catch {
    return false;
  }
}

const isStringArray = (v: unknown): boolean =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');

const isRecordOf = (valueCheck: (v: unknown) => boolean) => (v: unknown): boolean =>
  isRecord(v) && Object.values(v).every(valueCheck);

const isNumberString = (raw: string): boolean => /^\d+$/.test(raw.trim());

const KEY_VALIDATORS: Record<string, (raw: string) => boolean> = {
  elec_completed_lessons: (raw) => parsesTo(raw, isStringArray),
  elec_component_completed_lessons: (raw) => parsesTo(raw, isStringArray),
  elec_component_bookmarks: (raw) => parsesTo(raw, isStringArray),
  elec_component_notes: (raw) =>
    parsesTo(raw, (v) => Array.isArray(v) && v.every((n) => isRecord(n) && typeof n.id === 'string')),
  elec_book_bookmarks: (raw) =>
    parsesTo(raw, isRecordOf((v) => Array.isArray(v) && v.every((p) => typeof p === 'number'))),
  elec_book_notes: (raw) =>
    parsesTo(
      raw,
      isRecordOf(
        (v) =>
          Array.isArray(v) &&
          v.every((n) => isRecord(n) && typeof n.id === 'string' && typeof n.text === 'string')
      )
    ),
  elec_last_read_pages: (raw) =>
    parsesTo(raw, isRecordOf((v) => typeof v === 'number' && Number.isFinite(v))),
  elec_daily_study_streak: (raw) =>
    parsesTo(raw, (v) => isRecord(v) && typeof v.currentStreak === 'number'),
  elec_study_streak_days: isNumberString,
  elec_last_active_date: (raw) => /^\d{4}-\d{2}-\d{2}$/.test(raw.trim()),
  elec_total_study_time_seconds: isNumberString,
  elec_session_study_seconds: isNumberString,
  elec_daily_study_seconds_map: (raw) =>
    parsesTo(raw, isRecordOf((v) => typeof v === 'number' && Number.isFinite(v))),
  elec_daily_completed_lessons_by_date: (raw) => parsesTo(raw, isRecordOf(isStringArray)),
  elec_daily_goal_target_minutes: isNumberString,
  elec_daily_goal_target_lessons: isNumberString,
  elec_app_theme_mode: (raw) => ['dark', 'light', 'knight'].includes(raw.trim()),
  elec_app_theme_preference: (raw) => ['dark', 'light', 'knight', 'system'].includes(raw.trim()),
  elec_screen_scale_mode: (raw) =>
    ['compact', 'standard', 'comfortable', 'wide'].includes(raw.trim()),
  elec_touch_lock_enabled: (raw) => ['true', 'false'].includes(raw.trim()),
  elec_curriculum_recent_searches: (raw) => parsesTo(raw, isStringArray),
  eem_concept_mastery_v1: (raw) => parsesTo(raw, (v) => isRecord(v)),
  eem_research_history_v1: (raw) => parsesTo(raw, (v) => Array.isArray(v)),
  eem_workbench_saved_circuits_v1: (raw) => parsesTo(raw, (v) => Array.isArray(v)),
  eem_math_engine_pref: (raw) => ['katex', 'latex'].includes(raw.trim()), // FA-018: legacy auto/mathjax prefs are dropped on restore and default to KaTeX
  eem_lesson_cache_v4_index: (raw) => parsesTo(raw, (v) => isRecord(v)),
  eem_lesson_practice_drafts_v1: (raw) => parsesTo(raw, (v) => isRecord(v)),
  eem_calculator_draft_v1: (raw) => parsesTo(raw, (v) => isRecord(v)),
  eem_component_quiz_drafts_v1: (raw) => parsesTo(raw, (v) => isRecord(v))
};

export function validateLocalStorageValue(key: string, raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  if (!isAppKey(key)) return false;
  const validator = KEY_VALIDATORS[key];
  if (validator) return validator(raw);
  if (key.startsWith(LESSON_CACHE_PREFIX)) {
    // A cached lesson object must at least carry its string id.
    return parsesTo(raw, (v) => isRecord(v) && typeof v.id === 'string');
  }
  // Any other elec_*/eem_* key: a raw string is the storage format itself.
  return true;
}

// ---------------------------------------------------------------------------
// Whole-file validation
// ---------------------------------------------------------------------------

export interface ValidatedBackup {
  localStorageData: Record<string, string>;
  indexedDBData: {
    bookHighlights: unknown[];
    bookBookmarks: unknown[];
    offlineNotes: unknown[];
    offlineBookmarks: unknown[];
    offlineProgress: unknown[];
  };
}

const emptyIdb = (): ValidatedBackup['indexedDBData'] => ({
  bookHighlights: [],
  bookBookmarks: [],
  offlineNotes: [],
  offlineBookmarks: [],
  offlineProgress: []
});

const isShapedArray = (v: unknown, required: string[]): v is unknown[] =>
  Array.isArray(v) &&
  v.every((item) => isRecord(item) && required.every((f) => typeof item[f] === 'string'));

/**
 * Validate a parsed backup file. Returns either the validated payload or a
 * human-readable error. NOTHING is written by this function.
 */
export function validateBackupPayload(
  parsed: unknown
): { ok: true; backup: ValidatedBackup } | { ok: false; error: string } {
  if (!isRecord(parsed)) return { ok: false, error: 'The file is not a backup object.' };
  const data = parsed.data;
  if (!isRecord(data)) return { ok: false, error: 'The file has no "data" section.' };

  const backup: ValidatedBackup = { localStorageData: {}, indexedDBData: emptyIdb() };

  // --- localStorage section (v2) ---
  if (data.localStorage !== undefined) {
    if (!isRecord(data.localStorage)) {
      return { ok: false, error: 'The backup "localStorage" section is not an object.' };
    }
    for (const [key, value] of Object.entries(data.localStorage)) {
      if (!isAppKey(key)) {
        return { ok: false, error: `Unknown key in backup: "${key}".` };
      }
      if (!validateLocalStorageValue(key, value)) {
        return { ok: false, error: `Backup value for "${key}" has an invalid shape.` };
      }
      backup.localStorageData[key] = value as string;
    }
  }

  // --- v1 compatibility: curriculumMastery object → mastery key ---
  if (data.curriculumMastery !== undefined && backup.localStorageData['eem_concept_mastery_v1'] === undefined) {
    if (!isRecord(data.curriculumMastery)) {
      return { ok: false, error: 'The backup "curriculumMastery" section is invalid.' };
    }
    backup.localStorageData['eem_concept_mastery_v1'] = JSON.stringify(data.curriculumMastery);
  }

  // --- IndexedDB sections ---
  const idbSource: Record<string, unknown> = isRecord(data.indexedDB)
    ? (data.indexedDB as Record<string, unknown>)
    : data; // v1 kept these at the top level of data
  const sections: [keyof ValidatedBackup['indexedDBData'], string[]][] = [
    ['bookHighlights', ['id', 'bookId']],
    ['bookBookmarks', ['id', 'bookId']],
    ['offlineNotes', ['id']],
    ['offlineBookmarks', ['id', 'bookId']],
    ['offlineProgress', ['id', 'lessonId']]
  ];
  for (const [field, required] of sections) {
    const value = idbSource[field];
    if (value === undefined) continue;
    if (!isShapedArray(value, required)) {
      return { ok: false, error: `The backup "${field}" section has an invalid shape.` };
    }
    backup.indexedDBData[field] = value;
  }

  if (
    Object.keys(backup.localStorageData).length === 0 &&
    Object.values(backup.indexedDBData).every((arr) => arr.length === 0)
  ) {
    return { ok: false, error: 'The backup file contains no restorable data.' };
  }

  return { ok: true, backup };
}
