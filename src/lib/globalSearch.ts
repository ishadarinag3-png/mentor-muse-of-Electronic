import { getAllSyllabusLessonContexts } from './syllabus/syllabusRegistry';
import { CURRICULUM_LESSONS } from './curriculum/curriculumData';
import { BOOKS_LIBRARY } from './books/libraryData';
import { FORMULA_REGISTRY } from './calculator/formulaRegistry';
import { COMPONENT_LIBRARY_LESSON_INDEX } from './componentLibrary/componentIndex';

export type GlobalSearchCategory = 'lesson' | 'chapter' | 'formula';

export interface LessonSearchResult {
  type: 'lesson';
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  folderNumber: number;
  source: 'syllabus' | 'curriculum' | 'components';
  score: number;
}

export interface ChapterSearchResult {
  type: 'chapter';
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  chapterTitle: string;
  startPage: number;
  endPage: number;
  curriculumTopicId?: string;
  score: number;
}

export interface FormulaSearchResult {
  type: 'formula';
  id: string;
  name: string;
  category: string;
  plainEquation: string;
  description: string;
  score: number;
}

export type GlobalSearchResultItem =
  | LessonSearchResult
  | ChapterSearchResult
  | FormulaSearchResult;

export interface GlobalSearchResults {
  query: string;
  lessons: LessonSearchResult[];
  chapters: ChapterSearchResult[];
  formulas: FormulaSearchResult[];
  totalCount: number;
}

function scoreMatch(tokens: string[], primaryText: string, secondaryText: string, keywordsText = ''): number {
  const pLower = primaryText.toLowerCase();
  const sLower = secondaryText.toLowerCase();
  const kLower = keywordsText.toLowerCase();
  const fullQuery = tokens.join(' ');

  let score = 0;

  // Exact or prefix match on primary text gets highest priority
  if (pLower === fullQuery) {
    score += 120;
  } else if (pLower.startsWith(fullQuery)) {
    score += 80;
  } else if (pLower.includes(fullQuery)) {
    score += 50;
  }

  if (sLower.includes(fullQuery)) {
    score += 25;
  }

  if (kLower.includes(fullQuery)) {
    score += 20;
  }

  // Require every token to appear somewhere across primary, secondary, or keywords
  for (const token of tokens) {
    const inP = pLower.includes(token);
    const inS = sLower.includes(token);
    const inK = kLower.includes(token);

    if (!inP && !inS && !inK) {
      return 0;
    }

    if (inP) score += 20;
    if (inS) score += 8;
    if (inK) score += 6;
  }

  return score;
}

/**
 * Searches across all 115 syllabus lessons (and Stage 0 curriculum lessons),
 * textbook chapters across all library books, and verified calculator formulas.
 */
export function searchGlobalCatalog(
  rawQuery: string,
  limitPerCategory = 8
): GlobalSearchResults {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) {
    return {
      query: rawQuery,
      lessons: [],
      chapters: [],
      formulas: [],
      totalCount: 0,
    };
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);

  // 1. Search Lessons (distinguish canonical Stage 0 curriculum lessons vs syllabus-only lessons)
  const syllabusContexts = getAllSyllabusLessonContexts();
  const canonicalCurriculumIdSet = new Set(CURRICULUM_LESSONS.map((l) => l.id));
  const seenLessonIds = new Set<string>();
  const lessonMatches: LessonSearchResult[] = [];

  for (const ctx of syllabusContexts) {
    const { lesson, folder } = ctx;
    const isCanonicalCurriculum = canonicalCurriculumIdSet.has(lesson.id);
    const keywords = [
      lesson.id,
      folder.title,
      `Folder ${folder.folderNumber}`,
      ...(lesson.keyComponents || []),
      ...(lesson.mathematicalModel?.map((m) => `${m.name} ${m.plain}`) || []),
      lesson.calculatorRef ? `${lesson.calculatorRef.name} ${lesson.calculatorRef.equation}` : '',
    ].join(' ');

    const score = scoreMatch(tokens, lesson.title, lesson.shortDescription, keywords);
    if (score > 0) {
      seenLessonIds.add(lesson.id);
      lessonMatches.push({
        type: 'lesson',
        id: lesson.id,
        title: lesson.title,
        subtitle: `Folder ${String(folder.folderNumber).padStart(2, '0')}: ${folder.title} • ${lesson.shortDescription}`,
        badge: `${folder.level} • ${lesson.estimatedMinutes}m`,
        folderNumber: folder.folderNumber,
        source: isCanonicalCurriculum ? 'curriculum' : 'syllabus',
        score,
      });
    }
  }

  for (const cLesson of CURRICULUM_LESSONS) {
    if (seenLessonIds.has(cLesson.id)) continue;
    const keywords = [
      cLesson.id,
      cLesson.moduleTitle || '',
      ...(cLesson.keywords || []),
      ...(cLesson.mathematicalModel?.map((m) => `${m.name} ${m.plain}`) || []),
    ].join(' ');

    const secondaryDesc = cLesson.shortDescription || cLesson.description || '';
    const score = scoreMatch(tokens, cLesson.title, secondaryDesc, keywords);
    if (score > 0) {
      seenLessonIds.add(cLesson.id);
      lessonMatches.push({
        type: 'lesson',
        id: cLesson.id,
        title: cLesson.title,
        subtitle: `${cLesson.moduleTitle} • ${secondaryDesc}`,
        badge: `${cLesson.difficulty} • ${cLesson.estimatedMinutes}m`,
        folderNumber: 1,
        source: 'curriculum',
        score,
      });
    }
  }

  for (const compLesson of COMPONENT_LIBRARY_LESSON_INDEX) {
    if (seenLessonIds.has(compLesson.id)) continue;
    const keywords = [
      compLesson.id,
      'Component Engineering Library',
      'Resistors',
      ...compLesson.tags,
    ].join(' ');
    const score = scoreMatch(tokens, compLesson.title, compLesson.subtitle, keywords);
    if (score > 0) {
      seenLessonIds.add(compLesson.id);
      lessonMatches.push({
        type: 'lesson',
        id: compLesson.id,
        title: compLesson.title,
        subtitle: `Component Library (Resistors L${compLesson.lessonNumber}) • ${compLesson.subtitle}`,
        badge: `${compLesson.difficulty} • ${compLesson.estimatedMinutes}m`,
        folderNumber: compLesson.lessonNumber,
        source: 'components',
        score,
      });
    }
  }

  lessonMatches.sort((a, b) => b.score - a.score || a.folderNumber - b.folderNumber);

  // 2. Search Textbook Chapters
  const chapterMatches: ChapterSearchResult[] = [];
  for (const book of BOOKS_LIBRARY) {
    const resolvedBookId = book.id || book.bookId || '';
    const chapters = book.chapters || [];
    for (const chapter of chapters) {
      const keywords = `${book.author} ${book.category} ${book.description || ''} pages ${chapter.startPage}-${chapter.endPage}`;
      const score = scoreMatch(tokens, chapter.title, book.title, keywords);
      if (score > 0 && resolvedBookId) {
        chapterMatches.push({
          type: 'chapter',
          id: `${resolvedBookId}:${chapter.id}`,
          bookId: resolvedBookId,
          bookTitle: book.title,
          bookAuthor: book.author,
          chapterTitle: chapter.title,
          startPage: chapter.startPage,
          endPage: chapter.endPage,
          curriculumTopicId: chapter.curriculumTopicId,
          score,
        });
      }
    }
  }

  chapterMatches.sort((a, b) => b.score - a.score || a.startPage - b.startPage);

  // 3. Search Calculator Formulas
  const formulaMatches: FormulaSearchResult[] = [];
  for (const formula of Object.values(FORMULA_REGISTRY)) {
    const varNames = formula.variables.map((v) => `${v.symbol} ${v.name}`).join(' ');
    const keywords = `${formula.id} ${formula.category} ${formula.plainEquation} ${varNames}`;
    const score = scoreMatch(
      tokens,
      formula.name,
      `${formula.plainEquation} — ${formula.description}`,
      keywords
    );
    if (score > 0) {
      formulaMatches.push({
        type: 'formula',
        id: formula.id,
        name: formula.name,
        category: formula.category,
        plainEquation: formula.plainEquation,
        description: formula.description,
        score,
      });
    }
  }

  formulaMatches.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  const limitedLessons = lessonMatches.slice(0, limitPerCategory);
  const limitedChapters = chapterMatches.slice(0, limitPerCategory);
  const limitedFormulas = formulaMatches.slice(0, limitPerCategory);

  return {
    query: rawQuery,
    lessons: limitedLessons,
    chapters: limitedChapters,
    formulas: limitedFormulas,
    totalCount: limitedLessons.length + limitedChapters.length + limitedFormulas.length,
  };
}
