// src/lib/syllabus/types.ts
// Domain Types for the 26-Folder Electronics Engineering Syllabus

import type { LessonVisual } from '../curriculum/types';

export type SyllabusLevel = 
  | 'LEVEL 1 — FOUNDATION'
  | 'LEVEL 2 — CORE ELECTRONICS'
  | 'LEVEL 3 — INTERMEDIATE'
  | 'LEVEL 4 — ADVANCED'
  | 'LEVEL 5 — PROFESSIONAL'
  | 'LEVEL 6 — EXPERT / RESEARCH';

export type LessonContentStatus = 
  | 'PLANNED'
  | 'STRUCTURED'
  | 'DRAFT'
  | 'SOURCE_GROUNDED'
  | 'REVIEWED'
  | 'PUBLISHED';

export type ProjectStatus = 
  | 'PLANNED'
  | 'AVAILABLE'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'SIMULATION_ONLY';

export type LabStatus = 
  | 'PLANNED'
  | 'AVAILABLE'
  | 'COMPLETED';

export type SourceVerificationStatus = 'VERIFIED' | 'SUGGESTED' | 'SOURCE_UNAVAILABLE' | 'NEEDS_REVISION';
export type SourceType = 'textbook' | 'manufacturer_datasheet' | 'application_note' | 'standard' | 'university_lecture' | 'peer_reviewed_paper' | 'technical_documentation';

export type SafetyClassification = 
  | 'SAFE_LOW_VOLTAGE_BEGINNER'
  | 'LOW_VOLTAGE_SUPERVISED'
  | 'ADVANCED_LAB_ONLY'
  | 'MAINS_OR_HIGH_VOLTAGE_QUALIFIED_PERSONNEL_ONLY'
  | 'SIMULATION_ONLY';

export interface SyllabusSourceClaim {
  claimId: string;
  claimText: string;
  sourceId: string;
  pageOrClause: string;
  verificationStatus: SourceVerificationStatus;
  reviewerNotes?: string;
}

export interface SyllabusBookRef {
  bookId: string;
  title: string;
  author: string;
  sourceType?: SourceType;
  edition?: string;
  publicationYear?: number;
  relevantChapters?: string[];
  relevanceNote: string;
  isVerified: boolean;
  verificationStatus?: SourceVerificationStatus;
  officialUrl?: string;
  exactCitation?: string;
}

export interface SyllabusCalculatorRef {
  // REM-009 (2026-12-03): optional — a reference-formula card whose
  // formula has no honest equivalent in the interactive calculator
  // carries no formulaId and renders without the "open" button
  // (an explicit reference-only note is shown instead). Lesson
  // calculatorRefs always carry a formulaId that resolves.
  formulaId?: string;
  name: string;
  equation: string;
  description: string;
}

export interface SyllabusWorkbenchRef {
  presetId: string;
  name: string;
  category: string;
  description: string;
}

export interface SyllabusVisualDiagram {
  type: 'circuit' | 'waveform' | 'flow' | 'block' | 'timing' | 'physical';
  title: string;
  description: string;
  asciiArt?: string;
  svgData?: string;
  nodes?: string[];
}

export interface SyllabusBuildItGuide {
  components: { name: string; value: string; package?: string; notes?: string }[];
  schematicAscii: string;
  wiringSteps: string[];
  powerSupply: string;
  safetyNotes: string[];
}

export interface SyllabusMeasureItGuide {
  tool: 'DMM' | 'Oscilloscope' | 'Function Generator' | 'LCR Meter' | 'Logic Analyzer' | string;
  mode: string;
  testPoints: { point: string; probeConnection: string; expectedValue: string }[];
  abnormalReadingNotes: string;
}

export interface SyllabusTroubleshootFlow {
  symptom: string;
  possibleCauses?: string[];
  diagnosticSteps?: string[];
  fix?: string;
  steps?: {
    stepNumber: number;
    checkDescription: string;
    yesNext: string;
    noNext: string;
    remedyIfFailed?: string;
  }[];
}

export interface SyllabusGoDeeperLevels {
  level1Simple: string;
  level2Engineering: string;
  level3Physics: string;
  level4Math: string;
  level5Research: string;
}

export interface SyllabusPunjabiGuide {
  technicalTerm: string;
  simpleEnglish: string;
  punjabiText: string;
  practicalExample: string;
  technicalInterpretation: string;
}

export interface SyllabusPracticeQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}

export interface SyllabusLessonNode {
  id: string;
  topicId: string;
  chapterId: string;
  moduleId: string;
  folderId: string;
  lessonNumber: number;
  title: string;
  shortDescription: string;
  status: LessonContentStatus;
  estimatedMinutes: number;
  prerequisites: string[];
  keyComponents?: string[];
  
  // Practical First Philosophy Fields
  whatIsIt: string;
  whyDoWeNeedIt: string;
  physicalIntuition: string;
  realWorldAnalogy: string;
  realWorldApplication: string;
  
  // Interactive Action Features
  visualDiagram?: SyllabusVisualDiagram;
  // Visual-First visuals for any syllabus node: supplied by
  // stage0SyllabusAdapter for nodes adapted from a canonical
  // CurriculumLesson, or authored directly in the folder data for
  // syllabus-only lessons. When present, SyllabusLessonModal renders these
  // (new SVG diagrams and photos, via the shared LessonVisuals path)
  // instead of the legacy ASCII art in visualDiagram /
  // buildIt.schematicAscii. Nodes without the field keep their ASCII.
  curriculumVisuals?: LessonVisual[];
  buildIt?: SyllabusBuildItGuide;
  measureIt?: SyllabusMeasureItGuide;
  troubleshootIt?: SyllabusTroubleshootFlow;
  goDeeper?: SyllabusGoDeeperLevels;
  punjabiGuide?: SyllabusPunjabiGuide;
  deepPunjabi?: {
    technicalTerm: string;
    simpleEnglish: string;
    punjabiExplanation: string;
    practicalMetaphor?: string;
  };
  
  // Deterministic Connections
  calculatorRef?: SyllabusCalculatorRef;
  workbenchRef?: SyllabusWorkbenchRef;
  relatedBooks?: SyllabusBookRef[];
  practiceQuestions: SyllabusPracticeQuestion[];
  
  // Academic & Mathematical Rigor Fields
  safetyClassification?: SafetyClassification;
  learningObjectives?: string[];
  coreTheory?: string;
  mathematicalModel?: {
    id: string;
    name: string;
    latex: string;
    plain: string;
    variables?: { symbol: string; meaning: string; unit: string }[];
    workedSubstitution?: string;
    result?: string;
    calculatorFormulaId?: string;
  }[];
  derivationSteps?: string[];
  workedExample?: {
    problemStatement: string;
    givenValues: Record<string, string>;
    stepByStepSolution: string[];
    finalAnswer: string;
  };
  claimCitations?: SyllabusSourceClaim[];

  // Revision Note
  oneLineRevisionNote: string;

  // Optional link to existing legacy CurriculumLesson if present
  connectedCurriculumLessonId?: string;

  // Canonical Sequential Navigation
  previousLessonId?: string;
  nextLessonId?: string;
  parentTopicId?: string;
}

export interface SyllabusTopic {
  id: string;
  chapterId: string;
  moduleId: string;
  folderId: string;
  topicNumber: number;
  title: string;
  description: string;
  lessons: SyllabusLessonNode[];
  previousTopicId?: string;
  nextTopicId?: string;
}

export interface SyllabusChapter {
  id: string;
  moduleId: string;
  folderId: string;
  chapterNumber: number;
  title: string;
  description: string;
  topics: SyllabusTopic[];
}

export interface SyllabusModule {
  id: string;
  folderId: string;
  moduleNumber: number;
  title: string;
  description: string;
  chapters: SyllabusChapter[];
}

export interface SyllabusProject {
  id: string;
  folderId: string;
  title: string;
  level: string;
  description: string;
  specifications: string[];
  schematicConcept: string;
  billOfMaterials: string[];
  status: ProjectStatus;
  estimatedHours: number;
}

export interface SyllabusLab {
  id: string;
  folderId: string;
  title: string;
  objective: string;
  equipment: string[];
  components: string[];
  safetyWarnings: string[];
  procedureSteps: string[];
  expectedObservations: string;
  status: LabStatus;
}

export interface SyllabusFolder {
  id: string;
  folderNumber: number;
  folderCode: string; // '01' to '26'
  title: string;
  description: string;
  level: SyllabusLevel;
  levelNumber: number; // 1 to 6
  iconName: string;
  estimatedHours: number;
  prerequisites: string[];
  prerequisiteFolderIds: string[];
  modules: SyllabusModule[];
  projects: SyllabusProject[];
  labs: SyllabusLab[];
  calculators: SyllabusCalculatorRef[];
  workbenchPresets: SyllabusWorkbenchRef[];
  relatedBooks: SyllabusBookRef[];
  relatedComponents: string[];
}

export interface SyllabusSearchResult {
  type: 'folder' | 'module' | 'chapter' | 'topic' | 'lesson' | 'project' | 'lab' | 'component';
  id: string;
  folderId: string;
  title: string;
  subtitle: string;
  snippet?: string;
  status?: LessonContentStatus;
  targetLessonId?: string;
  folderCode?: string;
}

export interface SyllabusTopicNavigationItem {
  topic: SyllabusTopic;
  chapter: SyllabusChapter;
  module: SyllabusModule;
  folder: SyllabusFolder;
  firstLesson?: SyllabusLessonNode;
  globalIndex: number;
  totalTopics: number;
}

export interface SyllabusLessonContext {
  lesson: SyllabusLessonNode;
  topic: SyllabusTopic;
  chapter: SyllabusChapter;
  module: SyllabusModule;
  folder: SyllabusFolder;
  previousLesson?: SyllabusLessonNode;
  nextLesson?: SyllabusLessonNode;
  previousTopic?: SyllabusTopic;
  nextTopic?: SyllabusTopic;
  globalIndex: number;
  totalLessons: number;
}

