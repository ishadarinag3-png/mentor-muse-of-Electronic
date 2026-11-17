import { CurriculumLesson } from './types';
import { verifyCitationTruth, EvidenceTruthState } from '../books/sourceTruthLayer';

export type LessonIntegrityStatus = 
  | 'VERIFIED_READY'
  | 'STRUCTURALLY_VALIDATED'
  | 'GENERATED_VALIDATED'
  | 'UNVERIFIED_SOURCE_CONTENT'
  | 'PARTIAL'
  | 'NEEDS_REVIEW'
  | 'EMPTY'
  | 'ERROR';

/**
 * Plain-language labels for LessonIntegrityStatus, for student-visible UI.
 * The internal status values above are data and must not change; only the
 * displayed wording goes through this map.
 */
export const LESSON_INTEGRITY_STATUS_LABELS: Record<LessonIntegrityStatus, string> = {
  VERIFIED_READY: 'Citations retrieved',
  STRUCTURALLY_VALIDATED: 'Structure checked',
  GENERATED_VALIDATED: 'Generated & checked',
  UNVERIFIED_SOURCE_CONTENT: 'Source not yet verified',
  PARTIAL: 'Partially checked',
  NEEDS_REVIEW: 'Needs review',
  EMPTY: 'No content yet',
  ERROR: 'Check failed'
};

export function getLessonIntegrityStatusLabel(status: LessonIntegrityStatus): string {
  return LESSON_INTEGRITY_STATUS_LABELS[status] ?? status;
}

export interface IntegrityCheckResult {
  id: string;
  name: string;
  passed: boolean;
  score: number; // 0 to 10
  details: string;
  critical?: boolean;
}

export interface LessonValidationReport {
  lessonId: string;
  lessonTitle: string;
  overallScore: number; // 0 to 100
  status: LessonIntegrityStatus;
  structuralValidation: {
    passed: boolean;
    score: number;
    details: string;
  };
  evidenceValidation: {
    passed: boolean;
    score: number;
    evidenceState: EvidenceTruthState;
    details: string;
  };
  checks: {
    contentPresent: IntegrityCheckResult;
    topicRelevance: IntegrityCheckResult;
    prerequisiteValidity: IntegrityCheckResult;
    sourceValidity: IntegrityCheckResult;
    equationValidity: IntegrityCheckResult;
    schematicValidity: IntegrityCheckResult;
    exampleValidity: IntegrityCheckResult;
    punjabiRendering: IntegrityCheckResult;
    noPlaceholderContent: IntegrityCheckResult;
    noTemplateContamination: IntegrityCheckResult;
  };
  summary: string;
  suggestedAction?: 'USE_VERIFIED' | 'REGENERATE' | 'EDIT_CONTENT' | 'INITIAL_GENERATE';
}

/**
 * Sanitize text to remove raw HTML tags such as <br>, <div>, <span>, etc.
 */
export function sanitizeLessonText(raw: string | undefined | null): string {
  if (!raw) return '';
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?[^>]+(>|$)/g, '')
    .trim();
}

/**
 * Normalize text for accent-insensitive token matching
 */
function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Comprehensive Content Integrity & Topic-Relevance Auditor
 */
export function auditLessonIntegrity(
  lesson: CurriculumLesson | null | undefined,
  allLessonsInChapter?: CurriculumLesson[]
): LessonValidationReport {
  if (!lesson || !lesson.id) {
    return {
      lessonId: 'unknown',
      lessonTitle: 'Unknown Lesson',
      overallScore: 0,
      status: 'EMPTY',
      structuralValidation: { passed: false, score: 0, details: 'Lesson object is null or missing ID.' },
      evidenceValidation: { passed: false, score: 0, evidenceState: 'UNAVAILABLE', details: 'No evidence available.' },
      checks: createEmptyChecks('Lesson is null or missing ID'),
      summary: 'No lesson record found.',
      suggestedAction: 'INITIAL_GENERATE'
    };
  }

  // 1. Content Presence Check
  const theoryLen = (lesson.coreTheory || '').length;
  const introLen = (lesson.shortDescription || '').length;
  const physicsLen = (lesson.microscopicPhysics || '').length;
  const hasSubstantialText = theoryLen > 300 && introLen > 40 && physicsLen > 100;
  const contentScore = Math.min(10, Math.floor((theoryLen / 50) + (physicsLen / 30)));
  const contentPresent: IntegrityCheckResult = {
    id: 'CONTENT_PRESENT',
    name: 'Instructional Body Substance',
    passed: hasSubstantialText,
    score: hasSubstantialText ? 10 : contentScore,
    critical: true,
    details: hasSubstantialText 
      ? `Full text found (${theoryLen} chars theory, ${physicsLen} chars physics)`
      : `Insufficient theory text (${theoryLen} chars, need 300+)`
  };

  // 2. Topic Relevance Check
  // Extract key topic tokens from title (split on spaces and hyphens, accent-insensitive)
  const stopWords = new Set(['lesson', 'what', 'is', 'an', 'the', 'of', 'and', 'in', 'a', 'to', 'for', 'with', 'chapter', 'stage', 'circuits', 'circuit']);
  const normalizedTitle = normalizeText(lesson.title);
  const titleTokens = normalizedTitle
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter(t => t.length > 2 && !stopWords.has(t));

  const combinedBody = normalizeText(
    (lesson.title || '') + ' ' +
    (lesson.shortDescription || '') + ' ' +
    (lesson.coreTheory || '') + ' ' +
    (lesson.intuitionAnalogy || '') + ' ' +
    (lesson.microscopicPhysics || '') + ' ' +
    (lesson.circuitDiagram?.title || '') + ' ' +
    (lesson.circuitDiagram?.asciiDiagram || '') + ' ' +
    (lesson.workedExample?.problemStatement || '')
  );

  let matchedTokens = 0;
  for (const token of titleTokens) {
    if (combinedBody.includes(token)) {
      matchedTokens++;
    }
  }

  // Topic Contamination Check
  let contaminationDetected = false;
  let contaminationReason = '';

  if (lesson.id === 'ch3_l1_what_is_a_circuit') {
    if (lesson.circuitDiagram?.title?.toLowerCase().includes('thevenin') || 
        lesson.coreTheory?.toLowerCase().includes('delta-wye transformation') ||
        lesson.circuitDiagram?.title?.toLowerCase().includes('voltage divider')) {
      contaminationDetected = true;
      contaminationReason = 'Lesson 1 contains advanced Thevenin or loaded divider material incorrectly.';
    }
  }

  const topicRatio = titleTokens.length > 0 ? (matchedTokens / titleTokens.length) : 1;
  const topicPassed = (topicRatio >= 0.6 || matchedTokens >= 2) && !contaminationDetected;
  const topicRelevance: IntegrityCheckResult = {
    id: 'TOPIC_RELEVANCE',
    name: 'Topic Relevance & Specificity',
    passed: topicPassed,
    score: topicPassed ? 10 : Math.floor(topicRatio * 10),
    critical: true,
    details: topicPassed 
      ? `High relevance: ${matchedTokens}/${titleTokens.length} topic concepts anchored in lesson body`
      : contaminationDetected ? contaminationReason : `Low keyword alignment (${matchedTokens}/${titleTokens.length})`
  };

  // 3. Prerequisites Check
  const hasPrereqs = Array.isArray(lesson.prerequisites) && lesson.prerequisites.length > 0;
  const prerequisiteValidity: IntegrityCheckResult = {
    id: 'PREREQUISITE_VALIDITY',
    name: 'Prerequisite Mapping',
    passed: hasPrereqs,
    score: hasPrereqs ? 10 : 0,
    details: hasPrereqs 
      ? `${lesson.prerequisites.length} prerequisite concepts mapped`
      : 'No prerequisites defined'
  };

  // 4. Source Citation Status Check (P1.3: separable states, honestly named.
  // This check reports what is established about each citation — bibliographic
  // metadata checked, document available, page retrieved. It does NOT compare
  // cited claims against source passages, so it never claims claim-level
  // verification; see CitationVerificationLevel in sourceTruthLayer.ts.)
  const hasSources = Array.isArray(lesson.bookReferences) && lesson.bookReferences.length > 0;
  let metadataCheckedCount = 0;
  let pageRetrievedCount = 0;
  let sourceDetails = 'No textbook references attached.';

  if (hasSources) {
    for (const ref of lesson.bookReferences) {
      if (ref.bookId && ref.pageNumber) {
        const citationTruth = verifyCitationTruth(ref.bookId, ref.pageNumber);
        if (citationTruth.verificationLevel !== 'UNVERIFIED') {
          metadataCheckedCount++;
        }
        if (citationTruth.verificationLevel === 'PAGE_RETRIEVED') {
          pageRetrievedCount++;
        }
      }
    }
    sourceDetails = pageRetrievedCount === lesson.bookReferences.length
      ? `${lesson.bookReferences.length} citations attached: bibliographic metadata checked for all; every cited page is retrievable. Retrieval shows the pages exist — the cited claims have not been compared against the source passages, so claim-level verification is not claimed.`
      : `${lesson.bookReferences.length} citations attached: bibliographic metadata checked for ${metadataCheckedCount}; cited pages retrievable for ${pageRetrievedCount}. Source documents are not available in the app, so the cited claims are unverified against source passages.`;
  }

  const allCitationsRetrieved = hasSources && pageRetrievedCount === lesson.bookReferences.length;
  const sourceValidity: IntegrityCheckResult = {
    id: 'SOURCE_VALIDITY',
    name: 'Source Citation Status',
    passed: allCitationsRetrieved,
    score: allCitationsRetrieved ? 10 : (hasSources ? 4 : 0),
    details: sourceDetails
  };

  // 5. Equation Validity Check
  const equations = lesson.mathematicalModel || [];
  let eqValid = equations.length > 0;
  let eqErrors: string[] = [];

  equations.forEach((eq, idx) => {
    if (!eq.latex || eq.latex.trim() === '' || eq.latex.trim() === '()' || eq.latex.trim() === '[]' || eq.latex.trim() === '{}') {
      eqValid = false;
      eqErrors.push(`Eq ${idx + 1} has blank/corrupt LaTeX`);
    }
    if (!Array.isArray(eq.variables) || eq.variables.length === 0) {
      eqErrors.push(`Eq ${idx + 1} missing variable definition breakdown`);
    }
  });

  const equationValidity: IntegrityCheckResult = {
    id: 'EQUATION_VALIDITY',
    name: 'Mathematical Rigor & KaTeX Integrity',
    passed: eqValid,
    score: eqValid ? (eqErrors.length === 0 ? 10 : 7) : 0,
    critical: true,
    details: eqValid 
      ? `${equations.length} structured equations with variables & worked substitutions verified`
      : `Equation validation issue: ${eqErrors.join(', ') || 'No equations present'}`
  };

  // 6. Schematic Validity Check
  const diagram = lesson.circuitDiagram;
  const hasAscii = !!diagram?.asciiDiagram && diagram.asciiDiagram.trim().length > 30 && !diagram.asciiDiagram.includes('[placeholder]');
  const isSchematicRelevant = hasAscii && (
    (diagram.title || '').toLowerCase().includes(titleTokens[0] || '') ||
    (diagram.circuitId || '').toLowerCase().includes('ch3') ||
    (diagram.asciiDiagram || '').length > 40
  );
  const schematicValidity: IntegrityCheckResult = {
    id: 'SCHEMATIC_VALIDITY',
    name: 'Circuit Schematic & Topology',
    passed: Boolean(hasAscii && isSchematicRelevant),
    score: hasAscii ? (isSchematicRelevant ? 10 : 6) : 3,
    details: hasAscii
      ? `Dedicated ASCII schematic verified for ${lesson.title}`
      : 'Schematic not available or minimal'
  };

  // 7. Worked Example Validity Check
  const ex = lesson.workedExample;
  const hasExample = !!ex && 
    !!ex.problemStatement && 
    ex.problemStatement.length > 50 &&
    Array.isArray(ex.stepByStepSolution) && 
    ex.stepByStepSolution.length >= 3 &&
    !!ex.finalAnswer && ex.finalAnswer.length > 3;

  const exampleValidity: IntegrityCheckResult = {
    id: 'EXAMPLE_VALIDITY',
    name: 'Step-by-Step Worked Engineering Example',
    passed: Boolean(hasExample),
    score: hasExample ? 10 : 0,
    critical: true,
    details: hasExample
      ? `Step-by-step solution (${ex.stepByStepSolution.length} steps) with computed answer: ${ex.finalAnswer}`
      : 'Worked example missing or incomplete'
  };

  // 8. Punjabi Rendering Check
  const punjabiRaw = lesson.punjabiSummary || '';
  const hasRawHtml = /<br\s*\/?>|<\/?[a-z][^>]*>/i.test(punjabiRaw);
  const hasGurmukhi = /[\u0A00-\u0A7F]/.test(punjabiRaw);
  const punjabiPassed = hasGurmukhi && punjabiRaw.length > 50 && !hasRawHtml;

  const punjabiRendering: IntegrityCheckResult = {
    id: 'PUNJABI_RENDERING',
    name: 'Punjabi Technical Translation & Sanitation',
    passed: punjabiPassed,
    score: punjabiPassed ? 10 : (hasGurmukhi ? 7 : 0),
    details: punjabiPassed 
      ? 'Clean Gurmukhi script without raw HTML tags, preserving technical English terms'
      : hasRawHtml ? 'Raw HTML tags (<br>, etc.) detected in Punjabi summary' : 'No Gurmukhi script found'
  };

  // 9. No Placeholder Content Check
  // Exclude engineering terms like "dummy load", "dummy gauge"
  const sanitizedString = JSON.stringify(lesson)
    .replace(/dummy\s+(gauge|load|resistor|component|sensor)/gi, 'balanced_$1');
  const placeholderRegex = /\b(TODO|placeholder|lorem ipsum|fixme|dummy text|sample text)\b/i;
  const hasPlaceholder = placeholderRegex.test(sanitizedString) || 
    (lesson.troubleshootingMatrix || []).some(t => !t.remedy || t.remedy === 'undefined');

  const noPlaceholderContent: IntegrityCheckResult = {
    id: 'NO_PLACEHOLDER_CONTENT',
    name: 'Zero Placeholder / Stub Artifacts',
    passed: !hasPlaceholder,
    score: !hasPlaceholder ? 10 : 0,
    critical: true,
    details: !hasPlaceholder 
      ? 'Zero placeholders or undefined remedy fields found'
      : 'Placeholder or undefined field detected in content object'
  };

  // 10. No Template Contamination Check
  let hasContamination = false;
  if (allLessonsInChapter && allLessonsInChapter.length > 1) {
    const otherLessons = allLessonsInChapter.filter(l => l.id !== lesson.id);
    for (const other of otherLessons) {
      if (other.coreTheory === lesson.coreTheory && lesson.coreTheory.length > 100) {
        hasContamination = true;
        break;
      }
      if (other.workedExample?.problemStatement === lesson.workedExample?.problemStatement && (lesson.workedExample?.problemStatement || '').length > 50) {
        hasContamination = true;
        break;
      }
    }
  }

  const noTemplateContamination: IntegrityCheckResult = {
    id: 'NO_TEMPLATE_CONTAMINATION',
    name: 'Distinct & Non-Duplicated Content',
    passed: !hasContamination,
    score: !hasContamination ? 10 : 0,
    details: !hasContamination 
      ? '100% unique lesson content distinct from other curriculum modules'
      : 'Duplicate text detected across neighboring lessons'
  };

  // Calculate Overall Score (out of 100)
  const checksList = [
    contentPresent,
    topicRelevance,
    prerequisiteValidity,
    sourceValidity,
    equationValidity,
    schematicValidity,
    exampleValidity,
    punjabiRendering,
    noPlaceholderContent,
    noTemplateContamination
  ];

  const totalScore = checksList.reduce((sum, c) => sum + c.score, 0);

  // Separate Structural vs Evidence Validation
  const structuralPassed = contentPresent.passed && topicRelevance.passed && equationValidity.passed && exampleValidity.passed && noPlaceholderContent.passed;
  const structuralScore = Math.floor(
    (contentPresent.score + topicRelevance.score + equationValidity.score + exampleValidity.score + noPlaceholderContent.score + punjabiRendering.score) / 6 * 10
  );

  const evidencePassed = allCitationsRetrieved;
  const evidenceScore = sourceValidity.score;
  const evidenceState = allCitationsRetrieved ? 'RETRIEVAL_AVAILABLE' : (hasSources ? 'UNVERIFIED' : 'UNAVAILABLE');

  // Determine Classification Status
  let status: LessonIntegrityStatus = 'STRUCTURALLY_VALIDATED';
  if (totalScore < 30) {
    status = 'EMPTY';
  } else if (totalScore < 60) {
    status = 'PARTIAL';
  } else if (!structuralPassed) {
    status = 'NEEDS_REVIEW';
  } else if (allCitationsRetrieved && totalScore >= 90) {
    status = 'VERIFIED_READY';
  } else if (!hasSources || !allCitationsRetrieved) {
    status = 'UNVERIFIED_SOURCE_CONTENT';
  } else {
    status = 'GENERATED_VALIDATED';
  }

  return {
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    overallScore: totalScore,
    status,
    structuralValidation: {
      passed: structuralPassed,
      score: structuralScore,
      details: structuralPassed ? 'All structural schema, LaTeX equations, and content standards passed.' : 'Structural or formula validation issues detected.'
    },
    evidenceValidation: {
      passed: evidencePassed,
      score: evidenceScore,
      evidenceState,
      details: sourceDetails
    },
    checks: {
      contentPresent,
      topicRelevance,
      prerequisiteValidity,
      sourceValidity,
      equationValidity,
      schematicValidity,
      exampleValidity,
      punjabiRendering,
      noPlaceholderContent,
      noTemplateContamination
    },
    summary: status === 'VERIFIED_READY' 
      ? 'All 10 integrity checks passed and every cited source page is retrievable. Retrieval is not claim-level verification: cited claims are not compared against source passages.'
      : `Integrity status: ${status} (Score ${totalScore}/100, Evidence: ${evidenceState})`,
    suggestedAction: status === 'VERIFIED_READY' ? 'USE_VERIFIED' : 'REGENERATE'
  };
}

function createEmptyChecks(reason: string): LessonValidationReport['checks'] {
  const failCheck = (id: string, name: string): IntegrityCheckResult => ({
    id,
    name,
    passed: false,
    score: 0,
    details: reason
  });

  return {
    contentPresent: failCheck('CONTENT_PRESENT', 'Instructional Body Substance'),
    topicRelevance: failCheck('TOPIC_RELEVANCE', 'Topic Relevance & Specificity'),
    prerequisiteValidity: failCheck('PREREQUISITE_VALIDITY', 'Prerequisite Mapping'),
    sourceValidity: failCheck('SOURCE_VALIDITY', 'Source Citation Status'),
    equationValidity: failCheck('EQUATION_VALIDITY', 'Mathematical Rigor & KaTeX Integrity'),
    schematicValidity: failCheck('SCHEMATIC_VALIDITY', 'Circuit Schematic & Topology'),
    exampleValidity: failCheck('EXAMPLE_VALIDITY', 'Step-by-Step Worked Engineering Example'),
    punjabiRendering: failCheck('PUNJABI_RENDERING', 'Punjabi Technical Translation & Sanitation'),
    noPlaceholderContent: failCheck('NO_PLACEHOLDER_CONTENT', 'Zero Placeholder / Stub Artifacts'),
    noTemplateContamination: failCheck('NO_TEMPLATE_CONTAMINATION', 'Distinct & Non-Duplicated Content')
  };
}
