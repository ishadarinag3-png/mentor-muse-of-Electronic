/**
 * COMPONENT ENGINEERING LIBRARY — CANONICAL SCHEMA DEFINITIONS
 *
 * Defines the strict TypeScript interfaces and type unions for:
 * - Categories (ComponentCategoryId, ComponentCategoryMeta, ComponentCategory)
 * - Components (ComponentDefinition, ComponentDeviceClassification, ComponentDatasheetParameter, ComponentComparisonRow, ComponentApplicationEntry)
 * - Chapters & Lessons (ComponentChapter, ComponentLesson, ComponentLessonSectionBlock, LightweightComponentLessonMeta)
 * - Equations & Worked Calculations (ComponentEquation, ComponentEquationVariable, ComponentWorkedCalculation, ComponentWorkedCalculationStep)
 * - Failure Modes & Troubleshooting (ComponentFailureMode, ComponentTroubleshootingStep)
 * - Circuit Diagrams, Interactive Calculators, Practical Projects & Quizzes
 */

// ---------------------------------------------------------------------------
// 1. Categories & Classifications
// ---------------------------------------------------------------------------

export type ComponentCategoryId =
  | 'comp-cat-01-resistors'
  | 'comp-cat-02-capacitors'
  | 'comp-cat-03-inductors-transformers'
  | 'comp-cat-04-diodes'
  | 'comp-cat-05-bjt-transistors'
  | 'comp-cat-06-mosfets-jfets'
  | 'comp-cat-07-op-amps'
  | 'comp-cat-08-logic-digital-ics'
  | 'comp-cat-09-power-management-ics'
  | 'comp-cat-10-sensors-transducers'
  | 'comp-cat-11-electromechanical-frequency'
  | 'comp-cat-12-protection-components';

export type ComponentDeviceClassification =
  | 'linear-fixed-passive'
  | 'variable-passive'
  | 'nonlinear-dependent-passive'
  | 'voltage-clamping-protection'
  | 'active-semiconductor'
  | 'electromechanical';

export type ComponentDifficultyLevel =
  | 'Foundation'
  | 'Intermediate'
  | 'Advanced'
  | 'Professional';

export interface ComponentCategoryMeta {
  id: ComponentCategoryId;
  categoryNumber: number;
  title: string;
  shortTitle: string;
  symbolText: string;
  status: 'complete' | 'planned-template-ready';
  primaryChapterId: string;
  primaryChapterTitle: string;
  lessonCount: number;
  calculatorCount: number;
  diagramCount: number;
  projectCount: number;
  summary: string;
  coreComponentTypes: string[];
  keyParameters: string[];
  relatedCategoryIds: ComponentCategoryId[];
}

/** Alias representing a component library category definition */
export type ComponentCategory = ComponentCategoryMeta;

// ---------------------------------------------------------------------------
// 2. Equations & Worked Engineering Calculations
// ---------------------------------------------------------------------------

export interface ComponentEquationVariable {
  symbol: string;
  name: string;
  unit: string;
  description: string;
}

export interface ComponentEquation {
  id: string;
  title: string;
  latex: string;
  plainText: string;
  variables: ComponentEquationVariable[];
  engineeringNotes: string;
  operatingAssumptions: string[];
  linkedCalculatorId?: ComponentCalculatorId;
  linkedAppCalculatorFormulaId?: string;
}

export interface ComponentWorkedCalculationStep {
  stepNumber: number;
  label: string;
  formulaLatex: string;
  substitutionLatex: string;
  result: string;
  explanation: string;
}

export interface ComponentWorkedCalculation {
  id: string;
  title: string;
  scenario: string;
  givenParameters: {
    symbol: string;
    value: string;
    unit: string;
    description: string;
  }[];
  targetQuantity: string;
  steps: ComponentWorkedCalculationStep[];
  finalAnswer: string;
  engineeringConclusion: string;
  thermalAndDeratingCheck?: string;
}

// ---------------------------------------------------------------------------
// 3. Components, Datasheet Parameters, Technologies & Applications
// ---------------------------------------------------------------------------

export interface ComponentDatasheetParameter {
  id: string;
  parameterName: string;
  symbol: string;
  typicalUnits: string;
  typicalRange: string;
  physicalMeaning: string;
  designImpact: string;
  howToVerifyOnBench: string;
}

export interface ComponentComparisonRow {
  technologyName: string;
  classification: ComponentDeviceClassification;
  typicalTolerance: string;
  tcrRangePpm: string;
  powerRatingRange: string;
  maxWorkingVoltage: string;
  noisePerformance: string;
  pulseHandling: string;
  inductanceParasitic: string;
  primaryApplications: string;
  limitations: string;
}

export type ComponentApplicationDomain =
  | 'Current Control & Protection'
  | 'Voltage Division & References'
  | 'Digital Logic & Bus Interfacing'
  | 'Analogue & Amplifier Circuits'
  | 'Power Electronics & Energy Discharge'
  | 'Sensors, Bridges & Precision Measurement'
  | 'RF, High-Speed & Audio Systems'
  | 'SMPS & Test Instrumentation'
  | 'Power Supply & Power Electronics'
  | 'Signal Processing & Analogue Electronics'
  | 'Digital Electronics & Microcontrollers'
  | 'Timing & Oscillation'
  | 'Protection & Transient Management'
  | 'Communication & RF'
  | 'Sensors & Measurement'
  | 'Energy Storage & Specialised Applications'
  | 'Power Electronics & Switching Converters'
  | 'Signal Filtering & Analogue Electronics'
  | 'RF & Communication Systems'
  | 'Motors & Electromagnetic Systems'
  | 'Protection & Transient Control';

export interface ComponentApplicationEntry {
  id: string;
  domain: ComponentApplicationDomain;
  title: string;
  deviceClassification: ComponentDeviceClassification;
  circuitRole: string;
  governingEquationLatex: string;
  typicalValues: string;
  selectionCriteria: string[];
  failureIfMisdesigned: string;
  linkedLessonId: string;
}

/**
 * Structured component definition linking a physical electronic component
 * or sub-family to its category, classification, governing equations,
 * datasheet parameters, applications, and failure modes.
 */
export interface ComponentDefinition {
  id: string;
  categoryId: ComponentCategoryId;
  name: string;
  symbolText: string;
  classification: ComponentDeviceClassification;
  summary: string;
  governingEquations: ComponentEquation[];
  datasheetParameters: ComponentDatasheetParameter[];
  failureModes: ComponentFailureMode[];
  applications: ComponentApplicationEntry[];
}

// ---------------------------------------------------------------------------
// 4. Failure Modes & Troubleshooting Procedures
// ---------------------------------------------------------------------------

export interface ComponentFailureMode {
  id: string;
  failureTitle: string;
  symptomOnBoard: string;
  rootCausePhysics: string;
  diagnosticProcedure: string[];
  preventionDesignRule: string;
}

export interface ComponentTroubleshootingStep {
  id: string;
  scenario: string;
  observedMeasurement: string;
  suspectedFault: string;
  verificationSteps: string[];
  correctiveAction: string;
}

// ---------------------------------------------------------------------------
// 5. Circuit Diagrams & Interactive Calculators
// ---------------------------------------------------------------------------

export type ResistorDiagramId =
  | 'diag-res-01-led-current-limiter'
  | 'diag-res-02-voltage-divider-loaded'
  | 'diag-res-03-digital-pull-up'
  | 'diag-res-04-digital-pull-down'
  | 'diag-res-05-bjt-base-bias'
  | 'diag-res-06-mosfet-gate-drive'
  | 'diag-res-07-rc-lowpass-filter'
  | 'diag-res-08-kelvin-current-shunt';

export type CapacitorDiagramId =
  | 'diag-cap-01-parallel-plate-efield'
  | 'diag-cap-02-rc-charge-discharge-curves'
  | 'diag-cap-03-parasitic-esr-esl-impedance'
  | 'diag-cap-04-series-parallel-balancing'
  | 'diag-cap-05-full-wave-rectifier-ripple'
  | 'diag-cap-06-buck-cin-cout-current-paths'
  | 'diag-cap-07-mcu-multi-tier-decoupling'
  | 'diag-cap-08-ac-coupling-rc-filters'
  | 'diag-cap-09-opamp-integrator-555-timer'
  | 'diag-cap-10-crystal-oscillator-load-caps'
  | 'diag-cap-11-safety-xy-emi-rc-snubber'
  | 'diag-cap-12-supercap-backup-charge-pump';

export type InductorDiagramId =
  | 'diag-ind-01-coil-magnetic-field'
  | 'diag-ind-02-magnetic-flux-path-reluctance'
  | 'diag-ind-03-bh-curve-hysteresis'
  | 'diag-ind-04-inductor-equivalent-circuit'
  | 'diag-ind-05-buck-converter-current-paths'
  | 'diag-ind-06-boost-converter-current-paths'
  | 'diag-ind-07-flyback-coupled-inductor'
  | 'diag-ind-08-transformer-equivalent-circuit'
  | 'diag-ind-09-transformer-dot-convention'
  | 'diag-ind-10-core-air-gap-fringing'
  | 'diag-ind-11-inductor-saturation-waveform'
  | 'diag-ind-12-ccm-dcm-ripple-waveforms'
  | 'diag-ind-13-lc-resonance-common-mode';

export type ComponentDiagramId =
  | ResistorDiagramId
  | CapacitorDiagramId
  | InductorDiagramId;

export interface ComponentCircuitDiagramComponent {
  refDes: string;
  type:
    | 'resistor'
    | 'capacitor'
    | 'inductor'
    | 'transformer'
    | 'diode'
    | 'led'
    | 'bjt-npn'
    | 'mosfet-n'
    | 'switch'
    | 'opamp'
    | 'crystal'
    | 'ic'
    | 'source-dc'
    | 'source-ac'
    | 'ground'
    | 'load';
  value: string;
  description: string;
}

export interface ComponentCircuitDiagramSpec {
  id: ComponentDiagramId;
  title: string;
  subtitle: string;
  topologyCategory: string;
  supplyPolarity: string;
  groundReference: string;
  components: ComponentCircuitDiagramComponent[];
  nodeVoltages: { nodeName: string; nominalValue: string; meaning: string }[];
  currentPaths: { branchName: string; direction: string; nominalValue: string }[];
  engineeringExplanation: string;
  designPitfalls: string[];
  linkedWorkbenchPresetId?: string;
  linkedCalculatorId?: ComponentCalculatorId;
}

export type ResistorCalculatorId =
  | 'calc-res-01-ohms-law-power'
  | 'calc-res-02-power-derating'
  | 'calc-res-03-voltage-divider-loading'
  | 'calc-res-04-led-series-parallel'
  | 'calc-res-05-color-code-decoder'
  | 'calc-res-06-smd-marking-decoder'
  | 'calc-res-07-series-parallel-network'
  | 'calc-res-08-kelvin-shunt-sense';

export type CapacitorCalculatorId =
  | 'calc-cap-01-capacitance-charge-voltage'
  | 'calc-cap-02-stored-energy'
  | 'calc-cap-03-rc-time-constant'
  | 'calc-cap-04-rc-charging-discharging'
  | 'calc-cap-05-capacitive-reactance'
  | 'calc-cap-06-ac-current'
  | 'calc-cap-07-series-capacitors'
  | 'calc-cap-08-parallel-capacitors'
  | 'calc-cap-09-rc-cutoff-frequency'
  | 'calc-cap-10-ripple-voltage-estimator'
  | 'calc-cap-11-capacitor-bank-energy'
  | 'calc-cap-12-holdup-time-estimator'
  | 'calc-cap-13-rlc-resonance-srf'
  | 'calc-cap-14-esr-ripple-heating';

export type InductorCalculatorId =
  | 'calc-ind-01-inductive-reactance'
  | 'calc-ind-02-inductor-energy'
  | 'calc-ind-03-solenoid-inductance'
  | 'calc-ind-04-buck-inductance'
  | 'calc-ind-05-boost-inductance'
  | 'calc-ind-06-inductor-ripple-current'
  | 'calc-ind-07-peak-rms-current'
  | 'calc-ind-08-flux-density'
  | 'calc-ind-09-transformer-turns-ratio'
  | 'calc-ind-10-transformer-voltage-current'
  | 'calc-ind-11-transformer-va-efficiency'
  | 'calc-ind-12-lc-resonance'
  | 'calc-ind-13-rlc-resonance'
  | 'calc-ind-14-copper-loss'
  | 'calc-ind-15-saturation-margin';

export type ComponentCalculatorId =
  | ResistorCalculatorId
  | CapacitorCalculatorId
  | InductorCalculatorId;

export interface ComponentInteractiveCalculatorMeta {
  id: ComponentCalculatorId;
  title: string;
  shortDescription: string;
  primaryFormulaLatex: string;
  variables: ComponentEquationVariable[];
  validInputRanges: string[];
  engineeringWarnings: string[];
}

// ---------------------------------------------------------------------------
// 6. Practical Hardware Projects & Mastery Quizzes
// ---------------------------------------------------------------------------

export interface ComponentPracticalProject {
  id: string;
  projectNumber: number;
  title: string;
  difficulty: ComponentDifficultyLevel;
  estimatedMinutes: number;
  objective: string;
  billOfMaterials: { item: string; quantity: string; spec: string }[];
  schematicSummary: string;
  designCalculations: string[];
  stepByStepBuild: string[];
  testAndVerificationMeasurements: {
    measurement: string;
    expectedRange: string;
    meterSetup: string;
  }[];
  safetyPrecautions: string[];
}

export interface ComponentQuizQuestion {
  id: string;
  lessonId: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  formulaReferenceLatex?: string;
}

// ---------------------------------------------------------------------------
// 7. Lessons, Chapters, Lightweight Index & Personal Notes
// ---------------------------------------------------------------------------

export interface ComponentLessonSectionBlock {
  id: string;
  heading: string;
  bodyParagraphs: string[];
  keyBullets?: string[];
  engineeringCallout?: {
    type:
      | 'design-rule'
      | 'thermal-derating'
      | 'classification-boundary'
      | 'safety-warning'
      | 'measurement-tip';
    title: string;
    text: string;
  };
}

export interface ComponentLesson {
  id: string;
  chapterId: string;
  categoryId: ComponentCategoryId;
  lessonNumber: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  difficulty: ComponentDifficultyLevel;
  deviceClassificationsCovered: ComponentDeviceClassification[];
  canonicalSectionNumbers: number[];
  learningObjectives: string[];
  prerequisiteLessonIds: string[];
  nextLessonId: string | null;
  tags: string[];
  sections: ComponentLessonSectionBlock[];
  equations: ComponentEquation[];
  workedCalculations: ComponentWorkedCalculation[];
  diagramIds: ComponentDiagramId[];
  calculatorIds: ComponentCalculatorId[];
  linkedAppCalculatorFormulaIds: string[];
  linkedWorkbenchPresetIds: string[];
  datasheetFocusParameters: string[];
  commonMistakes: string[];
  benchMeasurementTips: string[];
  mentorPromptSuggestions: string[];
}

export interface CanonicalChapterSectionMapItem {
  sectionNumber: number;
  canonicalTitle: string;
  summary: string;
  coveredInLessonIds: string[];
}

export interface ComponentChapter {
  id: string;
  categoryId: ComponentCategoryId;
  chapterNumber: number;
  title: string;
  subtitle: string;
  version: string;
  estimatedTotalMinutes: number;
  executiveSummary: string;
  canonical19Sections: CanonicalChapterSectionMapItem[];
  lessons: ComponentLesson[];
  applicationCatalogue: ComponentApplicationEntry[];
  technologyComparisonTable: ComponentComparisonRow[];
  datasheetParameters: ComponentDatasheetParameter[];
  diagrams: ComponentCircuitDiagramSpec[];
  calculators: ComponentInteractiveCalculatorMeta[];
  failureModes: ComponentFailureMode[];
  troubleshootingGuide: ComponentTroubleshootingStep[];
  practicalProjects: ComponentPracticalProject[];
  quizBank: ComponentQuizQuestion[];
  relatedCategoryIds: ComponentCategoryId[];
  references: { title: string; authorOrStandard: string; sectionNote: string }[];
}

export interface LightweightComponentLessonMeta {
  id: string;
  chapterId: string;
  categoryId: ComponentCategoryId;
  lessonNumber: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  difficulty: ComponentDifficultyLevel;
  tags: string[];
  canonicalSectionNumbers: number[];
  diagramIds: ComponentDiagramId[];
  calculatorIds: ComponentCalculatorId[];
}

export interface ComponentPersonalNote {
  id: string;
  lessonId: string;
  chapterId: string;
  title: string;
  content: string;
  highlightedSnippet?: string;
  createdAtIso: string;
  updatedAtIso: string;
}
