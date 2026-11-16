import type {
  ComponentCategoryId,
  ComponentCategoryMeta,
  ComponentChapter,
  ComponentLesson,
  LightweightComponentLessonMeta,
} from './types';

export interface SchemaValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const VALID_CATEGORY_IDS: ReadonlySet<ComponentCategoryId> = new Set([
  'comp-cat-01-resistors',
  'comp-cat-02-capacitors',
  'comp-cat-03-inductors-transformers',
  'comp-cat-04-diodes',
  'comp-cat-05-bjt-transistors',
  'comp-cat-06-mosfets-jfets',
  'comp-cat-07-op-amps',
  'comp-cat-08-logic-digital-ics',
  'comp-cat-09-power-management-ics',
  'comp-cat-10-sensors-transducers',
  'comp-cat-11-electromechanical-frequency',
  'comp-cat-12-protection-components',
]);

export function validateComponentCategories(
  categories: readonly ComponentCategoryMeta[],
): SchemaValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const seenIds = new Set<string>();
  const seenNumbers = new Set<number>();

  if (categories.length < 12) {
    errors.push(`Expected at least 12 component categories, found ${categories.length}.`);
  }

  for (const cat of categories) {
    if (!VALID_CATEGORY_IDS.has(cat.id)) {
      errors.push(`Invalid category ID "${cat.id}".`);
    }
    if (seenIds.has(cat.id)) {
      errors.push(`Duplicate category ID "${cat.id}".`);
    }
    seenIds.add(cat.id);

    if (seenNumbers.has(cat.categoryNumber)) {
      errors.push(`Duplicate categoryNumber ${cat.categoryNumber} for "${cat.id}".`);
    }
    seenNumbers.add(cat.categoryNumber);

    if (!cat.title.trim() || !cat.summary.trim()) {
      errors.push(`Category "${cat.id}" is missing a title or summary.`);
    }
    if (cat.coreComponentTypes.length === 0) {
      errors.push(`Category "${cat.id}" must list coreComponentTypes.`);
    }
    for (const relId of cat.relatedCategoryIds) {
      if (!VALID_CATEGORY_IDS.has(relId)) {
        errors.push(`Category "${cat.id}" references unknown relatedCategoryId "${relId}".`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateLightweightLessonIndex(
  lessons: readonly LightweightComponentLessonMeta[],
  existingCurriculumLessonIds?: ReadonlySet<string>,
): SchemaValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const seenLessonIds = new Set<string>();

  for (const meta of lessons) {
    if (!meta.id.startsWith('comp-')) {
      errors.push(`Component lesson ID "${meta.id}" must use the isolated "comp-" prefix.`);
    }
    if (seenLessonIds.has(meta.id)) {
      errors.push(`Duplicate component lesson ID "${meta.id}".`);
    }
    seenLessonIds.add(meta.id);

    if (existingCurriculumLessonIds && existingCurriculumLessonIds.has(meta.id)) {
      errors.push(`Component lesson ID "${meta.id}" collides with an existing curriculum lesson ID.`);
    }
    if (!meta.title.trim() || !meta.subtitle.trim()) {
      errors.push(`Component lesson "${meta.id}" is missing title or subtitle.`);
    }
    if (meta.estimatedMinutes <= 0) {
      errors.push(`Component lesson "${meta.id}" must have positive estimatedMinutes.`);
    }
    if (meta.tags.length === 0) {
      warnings.push(`Component lesson "${meta.id}" has no search tags.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateComponentLesson(lesson: ComponentLesson): SchemaValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!lesson.id.startsWith('comp-')) {
    errors.push(`Lesson ID "${lesson.id}" must start with "comp-".`);
  }
  if (lesson.learningObjectives.length < 3) {
    errors.push(`Lesson "${lesson.id}" must define at least 3 learning objectives.`);
  }
  if (lesson.sections.length < 2) {
    errors.push(`Lesson "${lesson.id}" must contain at least 2 content sections.`);
  }
  if (lesson.equations.length === 0) {
    errors.push(`Lesson "${lesson.id}" must contain at least 1 mathematical equation.`);
  }
  for (const eq of lesson.equations) {
    if (!eq.latex.trim()) {
      errors.push(`Equation "${eq.id}" in lesson "${lesson.id}" has empty LaTeX.`);
    }
    if (eq.variables.length === 0) {
      errors.push(`Equation "${eq.id}" in lesson "${lesson.id}" has no documented variables.`);
    }
  }
  if (lesson.workedCalculations.length === 0) {
    errors.push(`Lesson "${lesson.id}" must include at least 1 worked engineering calculation.`);
  }
  for (const calc of lesson.workedCalculations) {
    if (calc.steps.length === 0 || !calc.finalAnswer.trim()) {
      errors.push(`Worked calculation "${calc.id}" in "${lesson.id}" is incomplete.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateComponentChapter(chapter: ComponentChapter): SchemaValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!chapter.id.startsWith('comp-ch-')) {
    errors.push(`Chapter ID "${chapter.id}" must start with "comp-ch-".`);
  }
  if (chapter.canonical19Sections.length !== 19) {
    errors.push(
      `Chapter "${chapter.id}" must map all 19 canonical sections (found ${chapter.canonical19Sections.length}).`,
    );
  }
  if (chapter.lessons.length === 0) {
    errors.push(`Chapter "${chapter.id}" has no lessons.`);
  }

  const lessonIds = new Set<string>();
  for (const lesson of chapter.lessons) {
    if (lessonIds.has(lesson.id)) {
      errors.push(`Duplicate lesson ID "${lesson.id}" inside chapter "${chapter.id}".`);
    }
    lessonIds.add(lesson.id);

    const lessonResult = validateComponentLesson(lesson);
    errors.push(...lessonResult.errors);
    warnings.push(...lessonResult.warnings);
  }

  if (chapter.applicationCatalogue.length === 0) {
    errors.push(`Chapter "${chapter.id}" must contain a non-empty applicationCatalogue.`);
  }
  if (chapter.datasheetParameters.length === 0) {
    errors.push(`Chapter "${chapter.id}" must contain datasheetParameters.`);
  }
  if (chapter.diagrams.length === 0) {
    errors.push(`Chapter "${chapter.id}" must contain circuit diagrams.`);
  }
  if (chapter.calculators.length === 0) {
    errors.push(`Chapter "${chapter.id}" must contain interactive calculators.`);
  }
  if (chapter.failureModes.length === 0) {
    errors.push(`Chapter "${chapter.id}" must document failure modes.`);
  }
  if (chapter.practicalProjects.length === 0) {
    errors.push(`Chapter "${chapter.id}" must include practical projects.`);
  }
  if (chapter.quizBank.length === 0) {
    errors.push(`Chapter "${chapter.id}" must include quiz questions.`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
