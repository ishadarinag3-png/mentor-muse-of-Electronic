import { CurriculumLesson, DepthClassification } from './types';
import { CURRICULUM_VERSION } from './curriculumRegistry';

const CACHE_PREFIX = 'eem_lesson_cache_v4_';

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

export class LessonCache {
  private static memoryCache = new Map<string, CurriculumLesson>();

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
      try {
        localStorage.setItem(key, JSON.stringify(lesson));
      } catch (err) {
        console.warn('LessonCache set error:', err);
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
        keysToRemove.forEach(k => localStorage.removeItem(k));
      } catch (err) {
        console.warn('LessonCache clear error:', err);
      }
    }
  }
}
