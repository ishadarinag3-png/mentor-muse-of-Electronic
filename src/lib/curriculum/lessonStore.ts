import { CurriculumLesson, DepthClassification } from './types';
import { CurriculumRegistry } from './curriculumRegistry';
import { LessonCache } from './lessonCache';
import { auditLessonIntegrity, LessonValidationReport } from './validationEngine';

/**
 * In-memory registry combining hard-curated lessons with dynamically generated/cached lessons
 */
const lessonRegistryMap = new Map<string, CurriculumLesson>();

// Pre-populate registry with all learner-facing (published) canonical lessons
// from curriculumRegistry. PLANNED placeholders are intentionally excluded so
// they can never be opened from learner-facing surfaces via this store.
CurriculumRegistry.getPublishedLessons().forEach(lesson => {
  lessonRegistryMap.set(lesson.id, lesson);
});

/**
 * Get lesson by ID (checking in-memory, cache layer, or canonical registry)
 */
export function getLessonById(lessonId: string, depth?: DepthClassification): CurriculumLesson | null {
  // 1. Check LessonCache for specific depth variant
  const cached = LessonCache.get({ lessonId, depth });
  if (cached) {
    return cached;
  }

  // 2. Check in-memory registry map
  if (lessonRegistryMap.has(lessonId)) {
    return lessonRegistryMap.get(lessonId)!;
  }

  // 3. Fallback to canonical CurriculumRegistry
  // PLANNED placeholders are not learner-facing content: never resolve them.
  const canonical = CurriculumRegistry.getLesson(lessonId);
  if (canonical && canonical.contentStatus !== 'PLANNED') {
    lessonRegistryMap.set(lessonId, canonical);
    return canonical;
  }

  return null;
}

/**
 * Save / Cache generated lesson
 */
export function saveGeneratedLesson(lesson: CurriculumLesson, depth?: DepthClassification): void {
  lessonRegistryMap.set(lesson.id, lesson);
  LessonCache.set({ lessonId: lesson.id, depth }, lesson);
}

/**
 * Audit all lessons currently registered
 */
export function auditAllLessons(): LessonValidationReport[] {
  const all = Array.from(lessonRegistryMap.values());
  return all.map(l => auditLessonIntegrity(l, all));
}
