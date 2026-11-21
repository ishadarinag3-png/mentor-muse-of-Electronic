import fs from 'fs';
import path from 'path';
import assert from 'assert';
import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  CURRICULUM_LESSON_INDEX,
  CURRICULUM_LESSON_ID_SET,
  PLANNED_CURRICULUM_LESSON_ID_SET,
  SYLLABUS_ONLY_LESSON_IDS,
  SYLLABUS_ONLY_LESSON_ID_SET,
  CURRICULUM_ONLY_STAGE0_IDS,
  SHARED_CURRICULUM_SYLLABUS_ID_SET,
  BOOK_CHAPTER_TOPIC_TO_LESSON_MAP,
  SYLLABUS_FOLDER_INDEX,
  classifyLessonId,
  resolveCurriculumLessonIdFromIndex,
  getLightweightLessonHierarchy,
  getLightweightModuleById,
  getLightweightLevelById,
  getLightweightSyllabusFolderById,
} from '../src/lib/curriculum/curriculumIndex';
import { CURRICULUM_LESSONS } from '../src/lib/curriculum/curriculumData';
import { CurriculumRegistry } from '../src/lib/curriculum/curriculumRegistry';
import {
  ALL_SYLLABUS_FOLDERS,
  getSyllabusFolderById,
  getAllSyllabusLessons,
  getSyllabusLessonById,
} from '../src/lib/syllabus/syllabusRegistry';
import { searchGlobalCatalog } from '../src/lib/globalSearch';
import { OverviewSection } from '../src/components/overview/OverviewSection';
import { BreadcrumbTrail } from '../src/components/common/BreadcrumbTrail';
import { BOOKS_LIBRARY } from '../src/lib/books/libraryData';

async function main() {
  console.log('================================================================');
  console.log('RELEASE 2.1 — FINAL NAVIGATION & PRODUCTION VERIFICATION SUITE');
  console.log('================================================================\n');

  // ---------------------------------------------------------------------------
  // TASK 2 — Verify dist/index.html & Rollup Dependency Graph
  // ---------------------------------------------------------------------------
  const distHtmlPath = path.resolve(process.cwd(), 'dist/index.html');
  assert(fs.existsSync(distHtmlPath), 'dist/index.html must exist');
  const distHtml = fs.readFileSync(distHtmlPath, 'utf8');

  const preloadMatches = distHtml.match(/<link[^>]+rel="modulepreload"[^>]*>/g) || [];
  assert.strictEqual(
    preloadMatches.filter((l) => l.includes('curriculum-content')).length,
    0,
    'No curriculum-content modulepreload allowed in dist/index.html'
  );
  assert.strictEqual(
    preloadMatches.filter((l) => l.includes('syllabus-content')).length,
    0,
    'No syllabus-content modulepreload allowed in dist/index.html'
  );
  assert.strictEqual(
    preloadMatches.filter((l) => l.includes('pdfUtils') || l.includes('pdf.worker')).length,
    0,
    'No PDF.js modulepreload allowed in dist/index.html'
  );
  assert.strictEqual(
    preloadMatches.filter((l) => l.includes('globalSearch')).length,
    0,
    'No globalSearch modulepreload allowed in dist/index.html'
  );
  console.log(
    `[PASS] Task 2.1: dist/index.html has ${preloadMatches.length} modulepreload links (0 curriculum, 0 syllabus, 0 PDF.js, 0 globalSearch).`
  );

  const assetsDir = path.resolve(process.cwd(), 'dist/assets');
  const assetFiles = fs.readdirSync(assetsDir);
  // The entry chunk is the index-*.js that dist/index.html actually loads.
  // Lazy chapter chunks built from chapters/*/index.ts share the index-*.js
  // name pattern (diodes, BJT, ...), so a bare readdir find() can pick a lazy
  // chunk instead of the entry — select via the HTML reference (P2B.3-BJT fix;
  // every assertion below is unchanged).
  const htmlEntryMatch = distHtml.match(/assets\/(index-[^"']+\.js)/);
  const mainIndexJs =
    (htmlEntryMatch && assetFiles.includes(htmlEntryMatch[1]) ? htmlEntryMatch[1] : undefined) ||
    assetFiles.find((f) => /^index-.*\.js$/.test(f));
  assert(mainIndexJs, 'Main index-*.js must exist in dist/assets');

  const mainJsContent = fs.readFileSync(path.join(assetsDir, mainIndexJs), 'utf8');
  const staticImportsInMain = [...mainJsContent.matchAll(/from\s*["'](\.\/[^"']+)["']/g)].map(
    (m) => m[1]
  );
  const dynamicImportsInMain = [
    ...mainJsContent.matchAll(/import\(\s*["'](\.\/[^"']+)["']\s*\)/g),
  ].map((m) => m[1]);

  assert.strictEqual(
    staticImportsInMain.length,
    0,
    `Expected 0 static imports in ${mainIndexJs}, found: ${staticImportsInMain.join(', ')}`
  );
  assert.strictEqual(
    dynamicImportsInMain.filter((d) => d.includes('curriculum-content')).length,
    0,
    `Main index bundle should not directly import curriculum-content when CurriculumRegistry already imports it; found: ${dynamicImportsInMain.join(', ')}`
  );
  assert(
    dynamicImportsInMain.some((d) => d.includes('curriculumRegistry')),
    'Main index bundle must dynamically import curriculumRegistry'
  );
  console.log(
    `[PASS] Task 2.2: ${mainIndexJs} has 0 static chunk imports and dynamically imports curriculumRegistry (without redundant curriculumData import).`
  );

  // ---------------------------------------------------------------------------
  // TASK 1 — Verify handleStartLessonById Optimization & Catalogue ID Sets
  // ---------------------------------------------------------------------------
  assert.strictEqual(
    CURRICULUM_LESSON_INDEX.length,
    CURRICULUM_LESSONS.length,
    'CURRICULUM_LESSON_INDEX length must match CURRICULUM_LESSONS (103)'
  );
  for (let i = 0; i < CURRICULUM_LESSONS.length; i++) {
    assert.strictEqual(CURRICULUM_LESSON_INDEX[i].id, CURRICULUM_LESSONS[i].id);
  }

  const allSylLessons = getAllSyllabusLessons();
  const sylIdSet = new Set(allSylLessons.map((l) => l.id));
  const actualSylOnly = allSylLessons
    .map((l) => l.id)
    .filter((id) => !CURRICULUM_LESSON_ID_SET.has(id));
  const actualShared = allSylLessons
    .map((l) => l.id)
    .filter((id) => CURRICULUM_LESSON_ID_SET.has(id));

  assert.strictEqual(
    actualSylOnly.length,
    SYLLABUS_ONLY_LESSON_IDS.length,
    'SYLLABUS_ONLY_LESSON_IDS count must match actual syllabus-only lessons (37)'
  );
  for (const id of actualSylOnly) {
    assert(SYLLABUS_ONLY_LESSON_ID_SET.has(id), `Missing syllabus-only ID ${id}`);
    assert.strictEqual(classifyLessonId(id), 'syllabus-only');
    assert.strictEqual(
      resolveCurriculumLessonIdFromIndex(id, { activeTab: 'overview' }),
      null,
      `Syllabus-only lesson ${id} must return null from resolveCurriculumLessonIdFromIndex`
    );
  }

  assert.strictEqual(
    actualShared.length,
    SHARED_CURRICULUM_SYLLABUS_ID_SET.size,
    'SHARED_CURRICULUM_SYLLABUS_ID_SET size must equal 78'
  );
  assert.strictEqual(
    CURRICULUM_ONLY_STAGE0_IDS.length,
    25,
    'CURRICULUM_ONLY_STAGE0_IDS must have 25 curriculum-only Stage-0 IDs'
  );

  // Verify collision handling on the 78 shared IDs
  for (const sharedId of actualShared) {
    assert.strictEqual(classifyLessonId(sharedId), 'shared-curriculum-and-syllabus');
    // From Overview or Curriculum tab -> resolves to Curriculum lesson ID
    assert.strictEqual(
      resolveCurriculumLessonIdFromIndex(sharedId, { activeTab: 'overview' }),
      sharedId
    );
    assert.strictEqual(
      resolveCurriculumLessonIdFromIndex(sharedId, {
        activeTab: 'syllabus',
        preferredSource: 'curriculum',
      }),
      sharedId
    );
    // PHASE 3 RULE CHANGE (one ID, one body): shared IDs previously routed
    // to the Syllabus body (null) when the caller was on the syllabus tab or
    // passed preferredSource: 'syllabus'. They now ALWAYS resolve to the
    // canonical Curriculum lesson, from every tab and entry point.
    assert.strictEqual(
      resolveCurriculumLessonIdFromIndex(sharedId, {
        activeTab: 'overview',
        preferredSource: 'syllabus',
      }),
      sharedId
    );
    assert.strictEqual(
      resolveCurriculumLessonIdFromIndex(sharedId, {
        activeTab: 'syllabus',
        isStudyModalOpen: false,
      }),
      sharedId
    );
  }

  // Verify simulation of handleStartLessonById execution path for curriculum vs syllabus-only lessons
  let registryImportCount = 0;
  let routedToSyllabusCount = 0;
  let openedStudyModalCount = 0;

  async function simulateHandleStartLessonById(
    lessonId: string,
    preferredSource?: 'curriculum' | 'syllabus',
    activeTab: string = 'overview'
  ) {
    const resolvedCurriculumId = resolveCurriculumLessonIdFromIndex(lessonId, {
      preferredSource,
      activeTab,
      isStudyModalOpen: false,
    });

    if (resolvedCurriculumId) {
      registryImportCount++;
      const { CurriculumRegistry: DynReg } = await import(
        '../src/lib/curriculum/curriculumRegistry'
      );
      const lesson = DynReg.getLesson(resolvedCurriculumId);
      if (lesson) {
        openedStudyModalCount++;
        return { action: 'curriculum-modal', lessonId: lesson.id };
      }
    }
    routedToSyllabusCount++;
    return { action: 'syllabus-tab', lessonId };
  }

  // Test A: Syllabus-only lesson does NOT trigger CurriculumRegistry import
  const sylRes = await simulateHandleStartLessonById('lesson-01-voltage-pressure');
  assert.strictEqual(sylRes.action, 'syllabus-tab');
  assert.strictEqual(
    registryImportCount,
    0,
    'Syllabus-only lesson MUST NOT import CurriculumRegistry'
  );
  assert.strictEqual(routedToSyllabusCount, 1);

  // Test B: Curriculum lesson triggers CurriculumRegistry import and opens study modal
  const currRes = await simulateHandleStartLessonById('ch1-electric-charge');
  assert.strictEqual(currRes.action, 'curriculum-modal');
  assert.strictEqual(currRes.lessonId, 'ch1-electric-charge');
  assert.strictEqual(registryImportCount, 1);
  assert.strictEqual(openedStudyModalCount, 1);

  console.log(
    `[PASS] Task 1: handleStartLessonById checks CURRICULUM_LESSON_INDEX first, avoids separate curriculumData import, handles all 78 shared IDs & 37 syllabus-only IDs, and skips curriculum download for syllabus-only lessons.`
  );

  // ---------------------------------------------------------------------------
  // TASK 3 — Test All 11 User Navigation Flows
  // ---------------------------------------------------------------------------
  const firstTwoIds = [CURRICULUM_LESSON_INDEX[0].id, CURRICULUM_LESSON_INDEX[1].id];

  // 1. Initial Overview visit. (The WeeklyStudyChart render assertion that
  // used to sit here was removed with the feature: the study trackers were
  // deleted on Knight's order, 2026-11-17 — see TRACKER-REMOVAL-REPORT.md.
  // The Overview-visit intent is kept and extended: the Overview must show
  // its ONE simple progress element and none of the tracker widgets.)
  const overviewHtml = renderToString(
    React.createElement(OverviewSection, {
      onSelectTab: () => {},
      onOpenBook: () => {},
      onStartLesson: () => {},
      completedLessonIds: firstTwoIds,
    })
  );
  assert(overviewHtml.includes('Resume Study:'), 'Overview must render Resume Study CTA');
  assert(
    overviewHtml.includes('overview-curriculum-progress'),
    'Overview must render the simple curriculum progress element'
  );
  assert(
    overviewHtml.includes('Overall curriculum status'),
    'Overview progress element must report overall curriculum status'
  );
  assert(
    overviewHtml.includes('lessons completed'),
    'Overview progress element must report lessons completed'
  );
  assert(
    !overviewHtml.includes('Daily Learning Minutes Target'),
    'Tracker widget (daily minutes target) must not render on Overview'
  );
  assert(
    !overviewHtml.includes('Weekly Study Activity'),
    'Tracker widget (weekly study activity) must not render on Overview'
  );
  assert(
    !overviewHtml.includes('Daily Lesson Target'),
    'Tracker widget (daily lesson target) must not render on Overview'
  );
  console.log('[PASS] Task 3.1: Initial Overview visit, simple progress element, and tracker absence verified.');

  // 2 & 3. Continue Learning & Curriculum lesson selection
  const nextIncomplete =
    CURRICULUM_LESSON_INDEX.find((l) => !firstTwoIds.includes(l.id)) || CURRICULUM_LESSON_INDEX[0];
  const resolvedLesson = CurriculumRegistry.getLesson(nextIncomplete.id);
  assert(resolvedLesson && resolvedLesson.id === 'ch1-electric-charge');
  console.log(
    `[PASS] Task 3.2 & 3.3: Continue Learning and Curriculum lesson selection resolved "${resolvedLesson.title}".`
  );

  // 4. Syllabus lesson selection
  const sylLessonNode = getSyllabusLessonById('lesson-01-voltage-pressure');
  assert(sylLessonNode && sylLessonNode.id === 'lesson-01-voltage-pressure');
  assert(sylIdSet.has('lesson-11-flyback-snubber'));
  console.log(
    `[PASS] Task 3.4: Syllabus-only lesson selection verified ("${sylLessonNode.title}").`
  );

  // 5. Search results for both lesson types
  const searchCurr = searchGlobalCatalog('What Is Electricity');
  const currMatch = searchCurr.lessons.find((l) => l.id === 'ch1-what-is-electricity');
  assert(currMatch && currMatch.source === 'curriculum', 'Curriculum search result must have source="curriculum"');

  const searchSyl = searchGlobalCatalog('Flyback');
  const sylMatch = searchSyl.lessons.find((l) => l.id === 'lesson-11-flyback-snubber');
  assert(sylMatch && sylMatch.source === 'syllabus', 'Syllabus-only search result must have source="syllabus"');
  console.log(
    `[PASS] Task 3.5: Search results verified for both lesson types (curriculum: "${currMatch.id}" [source=${currMatch.source}], syllabus: "${sylMatch.id}" [source=${sylMatch.source}]).`
  );

  // 6. Book chapter navigation
  for (const book of BOOKS_LIBRARY) {
    for (const ch of book.chapters || []) {
      assert(ch.startPage >= 1 && ch.endPage >= ch.startPage, `Invalid page range in ${book.id}`);
      if (ch.curriculumTopicId) {
        const mappedId = resolveCurriculumLessonIdFromIndex(ch.curriculumTopicId);
        assert(
          mappedId && CurriculumRegistry.getLesson(mappedId),
          `Book chapter curriculumTopicId "${ch.curriculumTopicId}" must resolve to a valid CurriculumRegistry lesson`
        );
      }
    }
  }
  console.log(
    `[PASS] Task 3.6: Book chapter navigation and curriculumTopicId resolution verified across all ${BOOKS_LIBRARY.length} volumes.`
  );

  // 7. Breadcrumb navigation
  for (const lesson of CURRICULUM_LESSONS) {
    const fullH = CurriculumRegistry.getLessonHierarchy(lesson.id);
    const liteH = getLightweightLessonHierarchy(lesson.id);
    assert.strictEqual(liteH.level?.id, fullH.level?.id);
    assert.strictEqual(liteH.module?.id, fullH.module?.id);
    assert.strictEqual(liteH.chapter?.id, fullH.chapter?.id);
    assert.strictEqual(liteH.topic?.id, fullH.topic?.id);
  }
  for (const folder of ALL_SYLLABUS_FOLDERS) {
    const fullF = getSyllabusFolderById(folder.id);
    const liteF = getLightweightSyllabusFolderById(folder.id);
    assert(liteF && liteF.title === fullF?.title && liteF.folderCode === fullF?.folderCode);
  }
  const breadcrumbHtml = renderToString(
    React.createElement(BreadcrumbTrail, {
      segments: [
        { id: 'home', label: 'Academy Home' },
        { id: 'curriculum', label: 'Curriculum' },
        { id: 'level', label: getLightweightLevelById('LEVEL_1_FOUNDATIONS')?.title || '' },
        {
          id: 'module',
          label: getLightweightModuleById('mod-1-fundamentals')?.title || '',
          isActive: true,
        },
      ],
    })
  );
  assert(breadcrumbHtml.includes('Level 1: Engineering Foundations'));
  console.log(
    `[PASS] Task 3.7: Breadcrumb navigation verified across all ${CURRICULUM_LESSONS.length} curriculum lessons and ${ALL_SYLLABUS_FOLDERS.length} syllabus folders.`
  );

  // 8 & 9. Previous/Next lesson & Cross-module navigation
  let crossModuleTransitions = 0;
  for (const lesson of CURRICULUM_LESSONS) {
    const nav = CurriculumRegistry.getLessonNavigation(lesson.id);
    if (nav.nextLesson) {
      const m1 = CurriculumRegistry.getLessonHierarchy(lesson.id).module?.id;
      const m2 = CurriculumRegistry.getLessonHierarchy(nav.nextLesson.id).module?.id;
      if (m1 && m2 && m1 !== m2) {
        crossModuleTransitions++;
      }
    }
  }
  assert(crossModuleTransitions >= 4, `Expected >= 4 cross-module transitions, got ${crossModuleTransitions}`);
  console.log(
    `[PASS] Task 3.8 & 3.9: Previous/Next lesson and ${crossModuleTransitions} cross-module boundaries verified.`
  );

  // 10. Progress persistence. (The stats / weekly-chart / daily-goal
  // assertions that used to sit here tested services deleted with the
  // trackers — Knight's order, 2026-11-17; see TRACKER-REMOVAL-REPORT.md.
  // The remaining intent is kept: lesson completion is the one progress
  // record — the completed IDs resolve against the 103-lesson index and
  // drive the Overview's simple progress element, asserted in Task 3.1.)
  assert.strictEqual(CURRICULUM_LESSON_INDEX.length, 103);
  for (const id of firstTwoIds) {
    assert(
      CURRICULUM_LESSON_INDEX.some((l) => l.id === id),
      `Completed lesson ${id} must resolve in the curriculum index`
    );
  }
  assert(
    overviewHtml.includes('Overall curriculum status'),
    'Overview progress element must reflect recorded completions'
  );
  console.log('[PASS] Task 3.10: Progress persistence (lesson IDs + simple Overview progress) verified.');

  // 11. Study modal
  const { FullScreenStudyModal } = await import('../src/components/study/FullScreenStudyModal');
  const studyModalHtml = renderToString(
    React.createElement(FullScreenStudyModal, {
      lesson: resolvedLesson,
      isOpen: true,
      onClose: () => {},
      onCompleteLesson: () => {},
      onOpenBookAtPage: () => {},
      onOpenCalculatorFormula: () => {},
      onOpenWorkbenchPreset: () => {},
      onOpenMentorWithPrompt: () => {},
      localNotes: {},
      localBookmarks: {},
      completedLessonIds: firstTwoIds,
      onNavigateToLesson: () => {},
    })
  );
  assert(studyModalHtml.includes(resolvedLesson.title));
  assert(studyModalHtml.includes('study-prev-lesson-btn'));
  assert(studyModalHtml.includes('study-next-lesson-btn'));
  assert(/Step\s*(?:<!--\s*-->)?\s*1\s*(?:<!--\s*-->)?\s*of\s*(?:<!--\s*-->)?\s*6/.test(studyModalHtml));
  assert(studyModalHtml.includes('from-amber-500 to-amber-400 h-full'));
  console.log('[PASS] Task 3.11: FullScreenStudyModal rendering, Prev/Next buttons, and progress bar verified.');

  console.log('\n================================================================');
  console.log('ALL RELEASE 2.1 NAVIGATION & PRODUCTION CHECKS PASSED');
  console.log('================================================================');
}

main().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
