import { CurriculumLesson, DepthClassification } from './types';
import { CURRICULUM_VERSION } from './curriculumRegistry';
import { safeSetItem, safeRemoveItem } from '../safeStorage';

const CACHE_PREFIX = 'eem_lesson_cache_v4_';
const INDEX_KEY = 'eem_lesson_cache_v4_index';

// FA-029: the lesson cache previously grew without bound in localStorage
// (whole generated lesson JSON per lesson) until the ~5 MB quota filled and
// unrelated progress writes started failing. Scoped fix: a hard budget with
// oldest-first eviction. (Moving the cache to IndexedDB was considered and
// deliberately NOT done in this group.)
export const LESSON_CACHE_MAX_ENTRIES = 24;
export const LESSON_CACHE_MAX_BYTES = 1_500_000; // key+value chars across all cache entries

export interface LessonCacheKeyParams {
  lessonId: string;
  depth?: DepthClassification;
  sourceVersion?: string;
}

export function buildLessonCacheKey(params: LessonCacheKeyParams): string {
  const depthKey = params.depth || 'STANDARD';
  const sourceVer = params.sourceVersion || 'v1';
  return `${CACHE_PREFIX}${params.lessonId}__${CURRICULUM_VERSION}__${depthKey}__${sourceVer}`;
}

type CacheIndex = Record<string, number>; // cache key -> last-write timestamp (ms)

function loadIndex(): CacheIndex {
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      const out: CacheIndex = {};
      for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
        if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
      }
      return out;
    }
  } catch {
    // fall through
  }
  return {};
}

function listCacheKeys(): string[] {
  const keys: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX) && k !== INDEX_KEY) keys.push(k);
    }
  } catch {
    // storage unreadable — treat as empty
  }
  return keys;
}

/** Evict oldest entries (index timestamp, unknown = oldest) until within budget. */
function enforceBudget(protectedKey: string): void {
  try {
    const index = loadIndex();
    let keys = listCacheKeys();
    const sizeOf = (k: string) => k.length + (localStorage.getItem(k)?.length || 0);
    let totalBytes = keys.reduce((sum, k) => sum + sizeOf(k), 0);
    // Oldest first: keys missing from the index (written before the budget
    // existed) count as timestamp 0 and are evicted first.
    keys.sort((a, b) => (index[a] || 0) - (index[b] || 0));
    let changed = false;
    while (keys.length > 0 && (keys.length > LESSON_CACHE_MAX_ENTRIES || totalBytes > LESSON_CACHE_MAX_BYTES)) {
      const victim = keys.find((k) => k !== protectedKey) ?? keys[0];
      if (victim === protectedKey && keys.length === 1 && totalBytes > LESSON_CACHE_MAX_BYTES) {
        // A single lesson larger than the whole budget: keep it in memory
        // only, do not persist it.
        safeRemoveItem(victim);
        delete index[victim];
        LessonCache.evictMemory(victim);
        changed = true;
        break;
      }
      totalBytes -= sizeOf(victim);
      safeRemoveItem(victim);
      delete index[victim];
      LessonCache.evictMemory(victim);
      keys = keys.filter((k) => k !== victim);
      changed = true;
    }
    if (changed) {
      safeSetItem(INDEX_KEY, JSON.stringify(index));
    }
  } catch (err) {
    console.warn('LessonCache budget enforcement error:', err);
  }
}

export class LessonCache {
  private static memoryCache = new Map<string, CurriculumLesson>();

  public static evictMemory(key: string): void {
    this.memoryCache.delete(key);
  }

  public static get(params: LessonCacheKeyParams): CurriculumLesson | null {
    const key = buildLessonCacheKey(params);

    // 1. Check in-memory
    if (this.memoryCache.has(key)) {
      return this.memoryCache.get(key)!;
    }

    // 2. Check localStorage
    if (typeof window !== 'undefined') {
      try {
        const cachedStr = localStorage.getItem(key);
        if (cachedStr) {
          const parsed = JSON.parse(cachedStr) as CurriculumLesson;
          // Ensure lessonId matches to prevent wrong key pollution
          if (parsed.id === params.lessonId) {
            this.memoryCache.set(key, parsed);
            return parsed;
          }
        }
      } catch (err) {
        console.warn('LessonCache retrieval error:', err);
      }
    }

    return null;
  }

  public static set(params: LessonCacheKeyParams, lesson: CurriculumLesson): void {
    const key = buildLessonCacheKey(params);
    this.memoryCache.set(key, lesson);

    if (typeof window !== 'undefined') {
      const ok = safeSetItem(key, JSON.stringify(lesson));
      if (ok) {
        try {
          const index = loadIndex();
          index[key] = Date.now();
          safeSetItem(INDEX_KEY, JSON.stringify(index));
        } catch {
          // index is best-effort; eviction treats missing entries as oldest
        }
        enforceBudget(key);
      }
    }
  }

  public static clear(): void {
    this.memoryCache.clear();
    if (typeof window !== 'undefined') {
      try {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(CACHE_PREFIX)) {
            keysToRemove.push(k);
          }
        }
        keysToRemove.forEach((k) => safeRemoveItem(k));
      } catch (err) {
        console.warn('LessonCache clear error:', err);
      }
    }
  }
}
