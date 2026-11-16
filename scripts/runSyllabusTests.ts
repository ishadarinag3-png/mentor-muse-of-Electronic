// scripts/runSyllabusTests.ts
// Comprehensive Test Suite for Electronics Syllabus Curriculum Engine

import { 
  ALL_SYLLABUS_FOLDERS, 
  getAllSyllabusLessons, 
  getSyllabusFolderById, 
  getSyllabusLessonById,
  searchSyllabus 
} from '../src/lib/syllabus/syllabusRegistry';
import { 
  getConceptMastery, 
  recordConceptAttempt, 
  getOverallConceptMasteryStats,
  resetAllConceptMastery
} from '../src/lib/curriculum/masteryStore';

interface TestResult {
  name: string;
  category: string;
  passed: boolean;
  message: string;
}

const results: TestResult[] = [];

function assert(condition: boolean, name: string, category: string, message: string) {
  results.push({
    name,
    category,
    passed: condition,
    message: condition ? 'OK' : message
  });
}

async function runTests() {
  console.log('========================================================');
  console.log('🧪 RUNNING ELECTRONICS SYLLABUS VERIFICATION SUITE');
  console.log('========================================================\n');

  // Test 1: Exactly 26 Folders Exist
  assert(
    ALL_SYLLABUS_FOLDERS.length === 26,
    'All 26 Syllabus Folders Registered',
    'Structure',
    `Expected 26 folders, got ${ALL_SYLLABUS_FOLDERS.length}`
  );

  // Test 2: Sequential Numbering from 1 to 26
  const folderNumbers = ALL_SYLLABUS_FOLDERS.map(f => f.folderNumber);
  const isSequential = folderNumbers.every((num, idx) => num === idx + 1);
  assert(
    isSequential,
    'Folders Sequenced 1 through 26',
    'Structure',
    `Folder sequence mismatch: ${JSON.stringify(folderNumbers)}`
  );

  // Test 3: Every Folder has Required Engineering Metadata
  let allFoldersValid = true;
  let invalidFolderReason = '';
  for (const f of ALL_SYLLABUS_FOLDERS) {
    if (!f.id || !f.title || !f.description || !f.level || f.levelNumber < 1) {
      allFoldersValid = false;
      invalidFolderReason = `Folder ${f.id} missing core fields`;
      break;
    }
    if (!f.relatedComponents || f.relatedComponents.length === 0) {
      allFoldersValid = false;
      invalidFolderReason = `Folder ${f.id} missing related components`;
      break;
    }
  }
  assert(
    allFoldersValid,
    'Folder Metadata & Industry Components Present',
    'Metadata',
    invalidFolderReason
  );

  // Test 4: All Lessons Have Unique IDs
  const allLessons = getAllSyllabusLessons();
  const lessonIds = new Set<string>();
  let duplicateId: string | null = null;
  for (const l of allLessons) {
    if (lessonIds.has(l.id)) {
      duplicateId = l.id;
      break;
    }
    lessonIds.add(l.id);
  }
  assert(
    duplicateId === null,
    'All Lesson IDs Globally Unique',
    'Integrity',
    `Duplicate lesson ID found: ${duplicateId}`
  );

  // Test 5: Lesson Pedagogical Completeness (Deep Lesson Architecture)
  let pedagogyValid = true;
  let pedagogyIssue = '';
  for (const l of allLessons) {
    if (!l.whatIsIt || !l.whyDoWeNeedIt || !l.physicalIntuition || !l.realWorldAnalogy || !l.realWorldApplication) {
      pedagogyValid = false;
      pedagogyIssue = `Lesson ${l.id} missing core intuitive breakdown fields`;
      break;
    }
    if (!l.oneLineRevisionNote) {
      pedagogyValid = false;
      pedagogyIssue = `Lesson ${l.id} missing oneLineRevisionNote`;
      break;
    }
  }
  assert(
    pedagogyValid,
    'Practical First Pedagogy (Intuition, Analogy, Application)',
    'Pedagogy',
    pedagogyIssue
  );

  // Test 6: Practice Questions Validity
  let questionsValid = true;
  let questionIssue = '';
  for (const l of allLessons) {
    for (const q of l.practiceQuestions) {
      if (!q.question || q.options.length < 2 || q.correctIndex < 0 || q.correctIndex >= q.options.length) {
        questionsValid = false;
        questionIssue = `Lesson ${l.id} question ${q.id} has invalid options or correctIndex`;
        break;
      }
      if (!q.explanation) {
        questionsValid = false;
        questionIssue = `Lesson ${l.id} question ${q.id} missing explanation`;
        break;
      }
    }
    if (!questionsValid) break;
  }
  assert(
    questionsValid,
    'Assessment Integrity (Practice Questions & Explanations)',
    'Assessment',
    questionIssue
  );

  // Test 7: Multi-Lingual Punjabi Guide Integration
  let punjabiCount = 0;
  for (const l of allLessons) {
    if (l.punjabiGuide || l.deepPunjabi) {
      punjabiCount++;
    }
  }
  assert(
    punjabiCount > 0,
    'Technical Punjabi Multilingual Guides Present',
    'Pedagogy',
    `Found ${punjabiCount} lessons with Punjabi guide`
  );

  // Test 8: Central Search Engine Queries
  const searchTerms = ['ohm', 'filter', 'sallen', 'pwm', 'boost', 'transistor'];
  let searchAllMatched = true;
  let searchFailTerm = '';
  for (const term of searchTerms) {
    const hits = searchSyllabus(term);
    if (hits.length === 0) {
      searchAllMatched = false;
      searchFailTerm = term;
      break;
    }
  }
  assert(
    searchAllMatched,
    'Full-Text & Technical Search Across All Domains',
    'Search',
    `Search failed to return results for query: "${searchFailTerm}"`
  );

  // Test 9: Mastery Store Progression Engine
  resetAllConceptMastery();
  const testConceptId = 'test-concept-kirchhoffs-laws';
  const initialRecord = getConceptMastery(testConceptId, "Kirchhoff's Laws");
  assert(
    initialRecord.level === 'NOT_STARTED',
    'Mastery Initial State is NOT_STARTED',
    'Mastery',
    `Initial state was ${initialRecord.level}`
  );

  // Record 1 correct answer -> should be PRACTICING
  const step1 = recordConceptAttempt(testConceptId, "Kirchhoff's Laws", true, 10);
  assert(
    step1.level === 'PRACTICING',
    '1 Correct Answer advances to PRACTICING',
    'Mastery',
    `Level after 1 correct was ${step1.level}`
  );

  // Record 1 more correct answer -> 2 total correct, 100% accuracy -> COMPETENT
  const step2 = recordConceptAttempt(testConceptId, "Kirchhoff's Laws", true, 10);
  assert(
    step2.level === 'COMPETENT',
    '2 Correct Answers with 100% accuracy advances to COMPETENT',
    'Mastery',
    `Level after 2 correct was ${step2.level}`
  );

  // Record 2 more correct answers (total 4) -> MASTERED
  recordConceptAttempt(testConceptId, "Kirchhoff's Laws", true, 10);
  const step3 = recordConceptAttempt(testConceptId, "Kirchhoff's Laws", true, 10);
  assert(
    step3.level === 'MASTERED',
    '4 Correct Answers with 100% accuracy advances to MASTERED',
    'Mastery',
    `Level after 4 correct was ${step3.level}`
  );

  // Test 10: Overall Mastery Stats
  const stats = getOverallConceptMasteryStats();
  assert(
    stats.totalTracked >= 1 && stats.masteredCount >= 1,
    'Overall Mastery Statistics Aggregator Functional',
    'Mastery',
    `Stats calculation discrepancy: ${JSON.stringify(stats)}`
  );

  // Report Summary
  const passedCount = results.filter(r => r.passed).length;
  const failedCount = results.filter(r => !r.passed).length;

  results.forEach((r, idx) => {
    const icon = r.passed ? '✅' : '❌';
    console.log(`${icon} [${idx + 1}] ${r.name} (${r.category})`);
    if (!r.passed) {
      console.log(`   ERROR: ${r.message}`);
    }
  });

  console.log(`\n--------------------------------------------------------`);
  console.log(`Summary: ${passedCount} / ${results.length} PASSED (${failedCount} failed)`);
  console.log(`Total Lessons in Curriculum: ${allLessons.length}`);
  console.log(`--------------------------------------------------------\n`);

  if (failedCount > 0) {
    process.exit(1);
  } else {
    console.log('🎉 ALL SYLLABUS INTEGRITY AND MASTERY TESTS PASSED!');
    process.exit(0);
  }
}

runTests().catch(err => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});
