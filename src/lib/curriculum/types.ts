export type CurriculumLevel = 'LEVEL_1_FOUNDATIONS' | 'LEVEL_2_CIRCUITS' | 'LEVEL_3_ACTIVE_DEVICES' | 'LEVEL_4_SYSTEMS';
export type DepthClassification = 'FOUNDATION' | 'CORE' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT' | 'LAB' | 'CASE_STUDY' | 'QUICK' | 'STANDARD' | 'DEEP' | 'RESEARCH';
export type LessonClassification = 'CONTENT_AVAILABLE' | 'CONTENT_GENERATABLE' | 'STRUCTURE_ONLY' | 'SOURCE_REQUIRED' | 'DRAFT' | 'DEPRECATED';
export type ReferenceVerificationStatus = 'VERIFIED' | 'UNVERIFIED' | 'INVALID_PAGE_REFERENCE' | 'UNVERIFIED_QUOTE' | 'BOOK_UNAVAILABLE';
export type CompletionStatus = 'started' | 'inProgress' | 'completed' | 'mastered' | 'reviewRecommended';

export type ContentStatus = 'PLANNED' | 'STRUCTURED' | 'DRAFT' | 'SOURCE_GROUNDED' | 'REVIEWED' | 'PUBLISHED';
export type LessonType = 'CONCEPT' | 'MATHEMATICS' | 'CIRCUIT_ANALYSIS' | 'COMPONENT' | 'DATASHEET' | 'LAB' | 'MEASUREMENT' | 'SIMULATION' | 'TROUBLESHOOTING' | 'DESIGN' | 'PROJECT' | 'REVIEW' | 'ASSESSMENT';
export type ClaimClassification = 'SOURCE' | 'TEACHER_EXPLANATION' | 'CALCULATED' | 'INFERENCE' | 'GENERAL_KNOWLEDGE' | 'UNVERIFIED';
export type ConceptMasteryLevel = 'NOT_STARTED' | 'INTRODUCED' | 'PRACTICING' | 'COMPETENT' | 'MASTERED';

export interface ConceptMasteryRecord {
  conceptId: string;
  conceptName: string;
  level: ConceptMasteryLevel;
  attempts: number;
  correctAnswers: number;
  incorrectAnswers: number;
  confidence: number; // 0 to 100
  timeSpentSeconds: number;
  hintUsage: number;
  lastTestedAt?: string;
}

export interface StructuredCircuitComponent {
  id: string;
  name: string;
  type: 'RESISTOR' | 'CAPACITOR' | 'INDUCTOR' | 'DIODE' | 'TRANSISTOR_NPN' | 'TRANSISTOR_MOSFET' | 'OPAMP' | 'VOLTAGE_SOURCE' | 'CURRENT_SOURCE' | 'GROUND' | 'SWITCH' | 'LOAD' | 'METER';
  value?: string;
  pinA: string;
  pinB: string;
  pinC?: string;
  notes?: string;
}

export interface StructuredCircuitSchematic {
  circuitId: string;
  title: string;
  type?: 'SCHEMATIC' | 'FLOWCHART' | 'BLOCK';
  components?: StructuredCircuitComponent[];
  connections?: string[];
  groundNode?: string;
  asciiDiagram?: string;
  schematicNodes?: string[];
  workbenchPresetId?: string;
  diagramExplanation?: {
    whatItRepresents: string;
    keyParts: string[];
    signalRelationships: string;
    whatToNotice: string;
    commonMistake: string;
  };
}

export interface LessonSourceProvenance {
  id: string;
  type: 'BOOK' | 'DATASHEET' | 'STANDARD' | 'PAPER' | 'WEB' | 'MODEL_KNOWLEDGE';
  title: string;
  authorOrMfr?: string;
  referenceOrUrl?: string;
  pageNumber?: number;
  claimClassification: ClaimClassification;
  isVerified: boolean;
  verificationNotes?: string;
}

export interface SafetyNote {
  level?: 'SAFE_LOW_VOLTAGE' | 'CAUTION_THERMAL' | 'HAZARD_HIGH_VOLTAGE' | 'MAINS_DANGER';
  severity?: 'LOW' | 'CAUTION' | 'WARNING' | 'DANGER';
  hazard?: string;
  mitigation?: string;
  description?: string;
}

export interface SimulationProcedure {
  available?: boolean;
  tool: string;
  circuitSchematicId?: string;
  steps?: string[];
  schematicNetlist?: string;
  parameters?: Record<string, string>;
  expectedResult?: string;
  executionStatus: 'UNAVAILABLE' | 'INSTRUCTIONS_ONLY' | 'EXECUTED_VERIFIED';
  executionNotes?: string;
}

export interface CurriculumCoverageStats {
  totalLessons: number;
  byContentStatus: Record<ContentStatus, number>;
  byLevel: Record<CurriculumLevel, { total: number; reviewed: number; published: number; sourceGrounded: number }>;
  byModule: Record<string, { title: string; total: number; published: number; grounded: number }>;
  percentageReady: number;
}

export interface CurriculumSearchResult {
  type: 'LEVEL' | 'MODULE' | 'CHAPTER' | 'TOPIC' | 'LESSON' | 'CONCEPT' | 'COMPONENT';
  id: string;
  title: string;
  subtitle?: string;
  levelId?: CurriculumLevel;
  lessonId?: string;
  matchSnippet: string;
}

export interface CurriculumProgram {
  id: string;
  title: string;
  description: string;
  levels: CurriculumLevelInfo[];
}

export interface CurriculumLevelInfo {
  id: CurriculumLevel;
  title: string;
  description: string;
  moduleIds: string[];
}

export interface CurriculumModule {
  id: string;
  levelId: CurriculumLevel;
  title: string;
  description: string;
  chapterIds: string[];
}

export interface CurriculumChapter {
  id: string;
  moduleId: string;
  levelId: CurriculumLevel;
  title: string;
  description: string;
  topicIds: string[];
}

export interface CurriculumTopic {
  id: string;
  chapterId: string;
  moduleId: string;
  levelId: CurriculumLevel;
  title: string;
  description: string;
  lessonIds: string[];
}

export interface LessonEquation {
  id: string;
  name: string;
  latex: string;
  plain: string;
  variables: { symbol: string; meaning: symbolMeaning; unit: string }[] | { symbol: string; meaning: string; unit: string }[];
  workedSubstitution?: string;
  result?: string;
  calculatorFormulaId?: string;
}

type symbolMeaning = string;

export interface PracticeProblem {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  hint: string;
  punjabiExplanation?: string;
}

export interface TroubleshootingCase {
  symptom: string;
  probableCause: string;
  diagnosticCheck: string;
  remedy: string;
}

export interface BookReferenceLink {
  bookId: string;
  documentId?: string;
  bookTitle: string;
  author: string;
  chapter: string;
  pageNumber: number;
  sectionTitle: string;
  quoteSnippet?: string;
  exactQuote?: string;
  retrievedText?: string;
  verificationStatus?: ReferenceVerificationStatus;
}

export interface CurriculumLesson {
  id: string;
  stageId?: string;
  chapterId?: string;
  topicId?: string;
  moduleId?: string;
  levelId?: CurriculumLevel;
  level: CurriculumLevel;
  difficulty?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'RESEARCH';
  classification?: LessonClassification;
  depthClassification?: DepthClassification;
  lessonType?: LessonType;
  status?: 'active' | 'archived' | 'draft';
  contentStatus?: ContentStatus;
  assessmentStatus?: 'NONE' | 'PRACTICE_AVAILABLE' | 'MASTERY_TEST_AVAILABLE';
  labStatus?: 'NOT_APPLICABLE' | 'LAB_AVAILABLE' | 'SIMULATION_ONLY';
  simulationStatus?: 'UNAVAILABLE' | 'INSTRUCTIONS_ONLY' | 'EXECUTED_VERIFIED';
  contentVersion?: string;
  sourceVersion?: string;
  generatedAt?: string;

  moduleTitle: string;
  title: string;
  shortDescription: string;
  description?: string;
  estimatedMinutes: number;
  
  learningObjectives: string[];
  prerequisites: string[];
  prerequisiteIds?: string[];
  prerequisiteConceptIds?: string[];
  conceptIds?: string[];
  keywords?: string[];
  sourceIds?: string[];
  projectLinks?: string[];
  relatedLessonIds?: string[];
  relatedTopics?: string[];
  furtherStudy?: string[];

  whyItMatters?: string;
  simpleExplanation?: string;
  intuitionAnalogy: string;
  microscopicPhysics: string;
  formalDefinition?: string;
  coreTheory: string;
  technicalExplanation?: string;
  
  mathematicalModel: LessonEquation[];
  derivationSteps: string[];
  assumptions?: string[];
  
  workedExample: {
    problemStatement: string;
    givenValues: Record<string, string>;
    stepByStepSolution: string[];
    finalAnswer: string;
    calculatorId?: string;
  };
  workedExamples?: {
    problemStatement: string;
    givenValues: Record<string, string>;
    stepByStepSolution: string[];
    finalAnswer: string;
    calculatorId?: string;
  }[];

  circuitDiagram: StructuredCircuitSchematic;
  circuitAnalysis?: {
    schematic?: StructuredCircuitSchematic;
    meshNodalEquations?: string[];
    boundaryConditions?: string[];
  };

  practicalInterpretation: string[];
  practicalApplications?: string[];
  engineeringConsiderations?: string[];
  realWorldNonIdeal?: string[];
  
  measurementProcedure: {
    tool: 'DMM' | 'OSCILLOSCOPE' | 'LOGIC_ANALYZER' | 'FUNCTION_GENERATOR' | string;
    steps: string[];
    expectedReading: string;
    safetyPrecautions: string[];
  };
  expectedObservations?: string[];
  
  simulationProcedure?: SimulationProcedure;

  commonMisconceptions: {
    misconception: string;
    scientificReality: string;
  }[];
  commonMistakes?: {
    misconception: string;
    scientificReality: string;
  }[];

  troubleshootingMatrix: TroubleshootingCase[];
  safetyNotes?: SafetyNote[];

  designConsiderations?: string[];
  engineeringTradeoffs?: string[];
  hardwareApplication: string;
  
  practiceQuestions: PracticeProblem[];
  masteryQuestions?: PracticeProblem[];
  challengeProblem?: {
    statement: string;
    solutionHint: string;
    numericalAnswer?: string;
  };
  designChallenge?: {
    statement: string;
    solutionHint: string;
    numericalAnswer?: string;
    constraints?: string[];
  };

  masteryCheck: {
    prompt: string;
    rubricCriteria: string[];
  };
  
  summary?: string;
  revisionNote?: string;

  sources?: LessonSourceProvenance[];
  bookReferences: BookReferenceLink[];
  
  peiAoEInterleaving?: {
    peiContribution?: { chapter: string; page?: number; focus: string };
    aoeContribution?: { chapter: string; page?: number; focus: string };
    synthesisNotes?: string;
  };

  punjabiSummary: string;
  punjabiExplanation?: {
    technicalTermEng: string;
    simpleEng: string;
    punjabiText: string;
    practicalExample: string;
  };
}
