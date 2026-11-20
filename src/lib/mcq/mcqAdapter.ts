/**
 * mcqAdapter.ts — GAP-FILL PHASE 2A: MCQ aggregation.
 *
 * Normalises the app's three existing, audit-verified question banks into
 * one read-only model for the MCQ & Viva section:
 *
 *   - Circuit Theory Course practice questions
 *     (CurriculumLesson.practiceQuestions — PracticeProblem, whose key
 *     field is `correctOptionIndex`)
 *   - Electronics Syllabus practice questions
 *     (SyllabusLessonNode.practiceQuestions — SyllabusPracticeQuestion,
 *     key field `correctIndex`, plus a `difficulty`)
 *   - Component Library quiz banks
 *     (ComponentChapter.quizBank — ComponentQuizQuestion, key field
 *     `correctIndex`)
 *
 * The adapter NEVER alters question data: builders copy every value
 * verbatim and only rename the curriculum key field
 * (`correctOptionIndex` → `correctIndex`). Worked-answer items with no
 * options (challengeProblem / designChallenge) are not MCQs and are
 * never read here; masteryQuestions are likewise untouched.
 *
 * Course grouping goes through CANONICAL_TOPICS (each topic carries the
 * canonical chapterId + its lessonIds) because a lesson's own
 * `chapterId` uses two vocabularies (stage-0 'CH_1_INTRO' style and
 * canonical 'ch-5-ohms-law') — no mapping between them is hardcoded.
 *
 * The pure builders take already-loaded registry data so they can be
 * proof-tested headlessly; `loadMcqBank()` performs the dynamic imports
 * (the component chapters load exactly as ComponentLibrarySection loads
 * them) so no registry data enters the entry bundle.
 */
import type {
  CurriculumChapter,
  CurriculumLesson,
  CurriculumTopic,
} from '../curriculum/types';
import type { SyllabusFolder, SyllabusLessonNode } from '../syllabus/types';
import type { ComponentChapter } from '../componentLibrary/schema';

export type McqSurface = 'course' | 'syllabus' | 'components';

export interface McqQuestion {
  /**
   * Stable unique key: `${surface}:${id}`. One source-data exception:
   * the course bank reuses the id `q1` for four different questions in
   * four different lessons, so those four keys are lesson-qualified
   * (`course:q1@<lessonId>`) to stay unique — answer state is keyed by
   * this field and a collision would leak one set's answer into
   * another. All 438 other questions use the plain form.
   */
  key: string;
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint?: string;
  difficulty?: string;
  source: {
    surface: McqSurface;
    groupTitle: string;
    lessonTitle: string;
  };
}

export interface McqSet {
  id: string;
  surface: McqSurface;
  title: string;
  questions: McqQuestion[];
}

export interface McqBank {
  sets: McqSet[];
  totalQuestions: number;
}

/**
 * Keys are `${surface}:${id}`; if a surface reuses one id for several
 * questions (the course bank's `q1` ×4), the colliding keys gain an
 * `@<qualifier>` suffix (the owning lesson's id) so every key in the
 * bank stays unique. Question data itself is never touched.
 */
function uniquifyKeys(questions: McqQuestion[], qualifiers: string[]): McqQuestion[] {
  const counts = new Map<string, number>();
  for (const q of questions) counts.set(q.key, (counts.get(q.key) || 0) + 1);
  return questions.map((q, i) =>
    (counts.get(q.key) || 0) > 1 ? { ...q, key: `${q.key}@${qualifiers[i]}` } : q
  );
}

/**
 * Course sets: one per canonical chapter that has at least one practice
 * question, in CANONICAL_CHAPTERS order. Lessons are visited in
 * CANONICAL_TOPICS order (topic order, then the topic's lessonIds order,
 * then each lesson's own question order) so a chapter's set reads in
 * course order.
 */
export function buildCourseSets(
  lessons: CurriculumLesson[],
  chapters: CurriculumChapter[],
  topics: CurriculumTopic[]
): McqSet[] {
  const lessonById = new Map(lessons.map((l) => [l.id, l]));
  const questionsByChapter = new Map<string, { questions: McqQuestion[]; qualifiers: string[] }>();
  const visited = new Set<string>();

  const pushLesson = (lesson: CurriculumLesson, chapterId: string, groupTitle: string) => {
    let bucket = questionsByChapter.get(chapterId);
    if (!bucket) {
      bucket = { questions: [], qualifiers: [] };
      questionsByChapter.set(chapterId, bucket);
    }
    for (const q of lesson.practiceQuestions || []) {
      bucket.questions.push({
        key: `course:${q.id}`,
        id: q.id,
        question: q.question,
        options: [...q.options],
        correctIndex: q.correctOptionIndex,
        explanation: q.explanation,
        ...(q.hint ? { hint: q.hint } : {}),
        source: { surface: 'course', groupTitle, lessonTitle: lesson.title },
      });
      bucket.qualifiers.push(lesson.id);
    }
  };

  for (const topic of topics) {
    const chapter = chapters.find((c) => c.id === topic.chapterId);
    const groupTitle = chapter ? chapter.title : topic.title;
    for (const lessonId of topic.lessonIds) {
      const lesson = lessonById.get(lessonId);
      if (!lesson) continue;
      visited.add(lessonId);
      pushLesson(lesson, topic.chapterId, groupTitle);
    }
  }

  // Safety net: a published lesson missing from every topic still keeps
  // its questions (grouped under its own chapterId resolved against the
  // canonical chapters when possible). The current registries have no
  // such lesson — every published lesson is in exactly one topic.
  for (const lesson of lessons) {
    if (visited.has(lesson.id)) continue;
    if (!lesson.practiceQuestions || lesson.practiceQuestions.length === 0) continue;
    const chapter = chapters.find((c) => c.id === lesson.chapterId);
    pushLesson(lesson, chapter ? chapter.id : lesson.chapterId || 'uncategorised', chapter ? chapter.title : lesson.moduleTitle);
  }

  // De-duplication is bank-wide for this surface, so it runs over every
  // chapter's questions together before the sets are assembled.
  const allQualifiers: string[] = [];
  const allQuestions: McqQuestion[] = [];
  for (const bucket of questionsByChapter.values()) {
    allQuestions.push(...bucket.questions);
    allQualifiers.push(...bucket.qualifiers);
  }
  const uniquified = uniquifyKeys(allQuestions, allQualifiers);
  const keyByQuestion = new Map<McqQuestion, string>();
  allQuestions.forEach((q, i) => keyByQuestion.set(q, uniquified[i].key));
  const finalise = (bucket: { questions: McqQuestion[] }) =>
    bucket.questions.map((q) => ({ ...q, key: keyByQuestion.get(q) || q.key }));

  const sets: McqSet[] = [];
  for (const chapter of chapters) {
    const bucket = questionsByChapter.get(chapter.id);
    if (bucket && bucket.questions.length > 0) {
      sets.push({ id: `course-${chapter.id}`, surface: 'course', title: chapter.title, questions: finalise(bucket) });
    }
  }
  // Any fallback buckets (none with the current registries) follow in
  // first-seen order so no question is ever dropped silently.
  for (const [chapterId, bucket] of questionsByChapter) {
    if (bucket.questions.length === 0) continue;
    if (sets.some((s) => s.id === `course-${chapterId}`)) continue;
    sets.push({
      id: `course-${chapterId}`,
      surface: 'course',
      title: bucket.questions[0].source.groupTitle,
      questions: finalise(bucket),
    });
  }
  return sets;
}

/**
 * Syllabus sets: one per folder that has at least one practice question,
 * in ALL_SYLLABUS_FOLDERS order; lessons keep getAllSyllabusLessons()
 * order within their folder.
 */
export function buildSyllabusSets(
  folders: SyllabusFolder[],
  lessons: SyllabusLessonNode[]
): McqSet[] {
  const questionsByFolder = new Map<string, { questions: McqQuestion[]; qualifiers: string[] }>();
  const allQuestions: McqQuestion[] = [];
  const allQualifiers: string[] = [];
  for (const lesson of lessons) {
    for (const q of lesson.practiceQuestions || []) {
      let bucket = questionsByFolder.get(lesson.folderId);
      if (!bucket) {
        bucket = { questions: [], qualifiers: [] };
        questionsByFolder.set(lesson.folderId, bucket);
      }
      const folder = folders.find((f) => f.id === lesson.folderId);
      const mq: McqQuestion = {
        key: `syllabus:${q.id}`,
        id: q.id,
        question: q.question,
        options: [...q.options],
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        difficulty: q.difficulty,
        source: {
          surface: 'syllabus',
          groupTitle: folder ? folder.title : lesson.folderId,
          lessonTitle: lesson.title,
        },
      };
      bucket.questions.push(mq);
      bucket.qualifiers.push(lesson.id);
      allQuestions.push(mq);
      allQualifiers.push(lesson.id);
    }
  }
  const uniquified = uniquifyKeys(allQuestions, allQualifiers);
  const keyByQuestion = new Map<McqQuestion, string>();
  allQuestions.forEach((q, i) => keyByQuestion.set(q, uniquified[i].key));

  const sets: McqSet[] = [];
  for (const folder of folders) {
    const bucket = questionsByFolder.get(folder.id);
    if (bucket && bucket.questions.length > 0) {
      sets.push({
        id: `syllabus-${folder.id}`,
        surface: 'syllabus',
        title: `Folder ${folder.folderCode} — ${folder.title}`,
        questions: bucket.questions.map((q) => ({ ...q, key: keyByQuestion.get(q) || q.key })),
      });
    }
  }
  return sets;
}

/**
 * Component sets: one per chapter, in the order the chapters are passed
 * (loadMcqBank passes them in Component Library chapter order 1–12).
 * Each question's lesson title is resolved from the chapter's own
 * lessons via the question's lessonId.
 */
export function buildComponentSets(chapters: ComponentChapter[]): McqSet[] {
  const sets: McqSet[] = [];
  const allQuestions: McqQuestion[] = [];
  const allQualifiers: string[] = [];
  const rawByChapter: McqQuestion[][] = [];
  for (const chapter of chapters) {
    const lessonTitleById = new Map(chapter.lessons.map((l) => [l.id, l.title]));
    const questions: McqQuestion[] = (chapter.quizBank || []).map((q) => ({
      key: `components:${q.id}`,
      id: q.id,
      question: q.question,
      options: [...q.options],
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      source: {
        surface: 'components' as const,
        groupTitle: chapter.title,
        lessonTitle: lessonTitleById.get(q.lessonId) || q.lessonId,
      },
    }));
    rawByChapter.push(questions);
    allQuestions.push(...questions);
    allQualifiers.push(...(chapter.quizBank || []).map((q) => q.lessonId));
  }
  const uniquified = uniquifyKeys(allQuestions, allQualifiers);
  const keyByQuestion = new Map<McqQuestion, string>();
  allQuestions.forEach((q, i) => keyByQuestion.set(q, uniquified[i].key));
  chapters.forEach((chapter, i) => {
    const questions = rawByChapter[i].map((q) => ({ ...q, key: keyByQuestion.get(q) || q.key }));
    if (questions.length > 0) {
      sets.push({ id: `components-${chapter.id}`, surface: 'components', title: chapter.title, questions });
    }
  });
  return sets;
}

/**
 * Loads the full bank with dynamic imports only, so the registries stay
 * in their lazy chunks. The 12 component chapter imports mirror
 * ComponentLibrarySection's exactly (same modules, same exported
 * chapter constants), re-ordered into chapter order 1–12.
 */
export async function loadMcqBank(): Promise<McqBank> {
  const [curriculumMod, syllabusMod, ...componentChapters] = await Promise.all([
    import('../curriculum/curriculumRegistry'),
    import('../syllabus/syllabusRegistry'),
    import('../componentLibrary/chapters/resistors').then((m) => m.RESISTOR_COMPLETE_CHAPTER),
    import('../componentLibrary/chapters/capacitors').then((m) => m.CAPACITOR_COMPLETE_CHAPTER),
    import('../componentLibrary/chapters/inductors').then((m) => m.INDUCTOR_COMPLETE_CHAPTER),
    import('../componentLibrary/chapters/diodes').then((m) => m.DIODE_COMPLETE_CHAPTER),
    import('../componentLibrary/chapters/bjt').then((m) => m.BJT_COMPLETE_CHAPTER),
    import('../componentLibrary/chapters/mosfets').then((m) => m.MOS_COMPLETE_CHAPTER),
    import('../componentLibrary/chapters/opamps').then((m) => m.OP_COMPLETE_CHAPTER),
    import('../componentLibrary/chapters/logic').then((m) => m.LOG_COMPLETE_CHAPTER),
    import('../componentLibrary/chapters/power').then((m) => m.PWR_COMPLETE_CHAPTER),
    import('../componentLibrary/chapters/sensors').then((m) => m.SEN_COMPLETE_CHAPTER),
    import('../componentLibrary/chapters/electromechanical').then((m) => m.EM_COMPLETE_CHAPTER),
    import('../componentLibrary/chapters/protection').then((m) => m.PRO_COMPLETE_CHAPTER),
  ]);

  const sets: McqSet[] = [
    ...buildCourseSets(
      curriculumMod.CurriculumRegistry.getPublishedLessons(),
      curriculumMod.CANONICAL_CHAPTERS,
      curriculumMod.CANONICAL_TOPICS
    ),
    ...buildSyllabusSets(
      syllabusMod.ALL_SYLLABUS_FOLDERS,
      syllabusMod.getAllSyllabusLessons()
    ),
    ...buildComponentSets(componentChapters),
  ];

  return {
    sets,
    totalQuestions: sets.reduce((sum, s) => sum + s.questions.length, 0),
  };
}
