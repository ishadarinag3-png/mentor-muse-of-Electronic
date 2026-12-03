import { ConceptMasteryLevel, ConceptMasteryRecord } from './types';
import { safeSetItem } from '../safeStorage';
import { scopedStorageKey, USER_SCOPE_CHANGED_EVENT } from '../userStorage';

export type { ConceptMasteryLevel, ConceptMasteryRecord };

const STORAGE_KEY = 'eem_concept_mastery_v1';

// In-memory cache synced with localStorage
let inMemoryCache: Record<string, ConceptMasteryRecord> | null = null;

// FIX 9 (REM-024): reads/writes resolve the per-user scoped key at
// access time. When the scope changes, the in-memory cache is dropped
// so the next read reloads from the newly active user's key (guests
// keep reading the legacy base key, unchanged).
export function reloadConceptMasteryFromStorage(): void {
  inMemoryCache = null;
}

if (typeof window !== 'undefined') {
  try {
    window.addEventListener(USER_SCOPE_CHANGED_EVENT, reloadConceptMasteryFromStorage);
  } catch {
    // listener registration must never break module load
  }
}

function loadFromStorage(): Record<string, ConceptMasteryRecord> {
  if (inMemoryCache) return inMemoryCache;
  if (typeof window === 'undefined') return {};

  try {
    const raw = localStorage.getItem(scopedStorageKey(STORAGE_KEY));
    if (!raw) {
      inMemoryCache = {};
      return inMemoryCache;
    }
    inMemoryCache = JSON.parse(raw);
    return inMemoryCache || {};
  } catch (err) {
    console.warn('Failed to load concept mastery from storage:', err);
    inMemoryCache = {};
    return inMemoryCache;
  }
}

function persistToStorage(): void {
  if (typeof window === 'undefined' || !inMemoryCache) return;
  // FA-029: failures surface via the shared safe-storage notice, not a
  // silent console.warn.
  safeSetItem(scopedStorageKey(STORAGE_KEY), JSON.stringify(inMemoryCache));
}

function transientDefault(conceptId: string, conceptName?: string): ConceptMasteryRecord {
  return {
    conceptId,
    conceptName: conceptName || conceptId.replace(/[-_]/g, ' '),
    level: 'NOT_STARTED',
    attempts: 0,
    correctAnswers: 0,
    incorrectAnswers: 0,
    confidence: 0,
    timeSpentSeconds: 0,
    hintUsage: 0,
    lastTestedAt: undefined
  };
}

/**
 * Retrieve mastery record for a specific concept.
 * FA-027: this getter is PURE. It used to create AND persist a NOT_STARTED
 * record for every unknown id — and it is called during render, so merely
 * viewing the course wrote ~85 fake records. Unknown ids now return a
 * transient default; records are persisted only by recordConceptAttempt /
 * setConceptMasteryLevel.
 */
export function getConceptMastery(conceptId: string, conceptName?: string): ConceptMasteryRecord {
  const store = loadFromStorage();
  if (store[conceptId]) {
    return store[conceptId];
  }
  return transientDefault(conceptId, conceptName);
}

/**
 * Get all tracked concept records
 */
export function getAllConceptMastery(): Record<string, ConceptMasteryRecord> {
  return { ...loadFromStorage() };
}

/**
 * Record quiz / practice / test attempt for an individual concept
 */
export function recordConceptAttempt(
  conceptId: string,
  conceptName: string,
  isCorrect: boolean,
  timeSpentSeconds: number = 10,
  usedHint: boolean = false
): ConceptMasteryRecord {
  const store = loadFromStorage();
  const current = store[conceptId] || transientDefault(conceptId, conceptName);

  const attempts = current.attempts + 1;
  const correctAnswers = current.correctAnswers + (isCorrect ? 1 : 0);
  const incorrectAnswers = current.incorrectAnswers + (isCorrect ? 0 : 1);
  const hintUsage = current.hintUsage + (usedHint ? 1 : 0);
  const totalTime = current.timeSpentSeconds + timeSpentSeconds;

  // Compute adaptive confidence score
  const accuracy = attempts > 0 ? (correctAnswers / attempts) * 100 : 0;
  const hintPenalty = Math.min(20, hintUsage * 5);
  const rawConfidence = Math.max(0, Math.min(100, Math.round(accuracy - hintPenalty)));

  // Derive concept-specific mastery level
  let level: ConceptMasteryLevel = 'INTRODUCED';
  if (attempts >= 4 && accuracy >= 85 && !usedHint) {
    level = 'MASTERED';
  } else if (attempts >= 2 && accuracy >= 60) {
    level = 'COMPETENT';
  } else if (attempts >= 1) {
    level = 'PRACTICING';
  }

  const updated: ConceptMasteryRecord = {
    conceptId,
    conceptName: conceptName || current.conceptName,
    level,
    attempts,
    correctAnswers,
    incorrectAnswers,
    confidence: rawConfidence,
    timeSpentSeconds: totalTime,
    hintUsage,
    lastTestedAt: new Date().toISOString()
  };

  store[conceptId] = updated;
  persistToStorage();
  return updated;
}

/**
 * Directly adjust concept mastery level
 */
export function setConceptMasteryLevel(
  conceptId: string,
  conceptName: string,
  level: ConceptMasteryLevel
): ConceptMasteryRecord {
  const store = loadFromStorage();
  const current = store[conceptId] || transientDefault(conceptId, conceptName);

  const updated: ConceptMasteryRecord = {
    ...current,
    level,
    lastTestedAt: new Date().toISOString()
  };

  store[conceptId] = updated;
  persistToStorage();
  return updated;
}

/**
 * Calculate aggregate concept mastery statistics
 */
export function getOverallConceptMasteryStats(): {
  totalTracked: number;
  masteredCount: number;
  competentCount: number;
  practicingCount: number;
  averageConfidence: number;
} {
  const store = loadFromStorage();
  const records = Object.values(store);
  if (records.length === 0) {
    return {
      totalTracked: 0,
      masteredCount: 0,
      competentCount: 0,
      practicingCount: 0,
      averageConfidence: 0
    };
  }

  let mastered = 0;
  let competent = 0;
  let practicing = 0;
  let totalConf = 0;

  records.forEach(r => {
    if (r.level === 'MASTERED') mastered++;
    else if (r.level === 'COMPETENT') competent++;
    else if (r.level === 'PRACTICING' || r.level === 'INTRODUCED') practicing++;
    totalConf += r.confidence;
  });

  return {
    totalTracked: records.length,
    masteredCount: mastered,
    competentCount: competent,
    practicingCount: practicing,
    averageConfidence: Math.round(totalConf / records.length)
  };
}

/**
 * Reset all concept mastery data
 */
export function resetAllConceptMastery(): void {
  inMemoryCache = {};
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(scopedStorageKey(STORAGE_KEY));
    } catch (e) {
      console.warn('Failed to clear storage:', e);
    }
  }
}
