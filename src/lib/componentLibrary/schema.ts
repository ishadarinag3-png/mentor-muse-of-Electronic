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
  status: 'complete';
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

export type DiodeDiagramId =
  | 'diag-dio-01-pn-junction-depletion'
  | 'diag-dio-02-packages-pin-identification'
  | 'diag-dio-03-iv-characteristic-curves'
  | 'diag-dio-04-types-symbol-gallery'
  | 'diag-dio-05-datasheet-curves-derating'
  | 'diag-dio-06-half-full-wave-rectifiers'
  | 'diag-dio-07-led-zener-applications'
  | 'diag-dio-08-clamp-protection-freewheel';

export type BjtDiagramId =
  | 'diag-bjt-01-structure-symbols-current'
  | 'diag-bjt-02-packages-pin-identification'
  | 'diag-bjt-03-output-characteristics-load-line'
  | 'diag-bjt-04-types-variants-gallery'
  | 'diag-bjt-05-datasheet-curves-hfe-derating'
  | 'diag-bjt-06-voltage-divider-bias'
  | 'diag-bjt-07-switch-driver-ce-amplifier'
  | 'diag-bjt-08-darlington-complementary-bench-test';

export type MosfetDiagramId =
  | 'diag-mos-01-structure-symbols-body-diode'
  | 'diag-mos-02-packages-pin-identification'
  | 'diag-mos-03-output-transfer-characteristics'
  | 'diag-mos-04-types-variants-gallery'
  | 'diag-mos-05-datasheet-curves-rdson-soa'
  | 'diag-mos-06-low-side-switch-gate-drive'
  | 'diag-mos-07-jfet-self-bias-drain-curves'
  | 'diag-mos-08-gate-protection-troubleshooting-bench';

export type OpampDiagramId =
  | 'diag-op-01-fundamentals-symbol-transfer'
  | 'diag-op-02-packages-pin-identification'
  | 'diag-op-03-closed-loop-model-impedance'
  | 'diag-op-04-types-variants-comparator'
  | 'diag-op-05-datasheet-curves-limits'
  | 'diag-op-06-flagship-amplifiers-saturation'
  | 'diag-op-07-diff-integrator-schmitt'
  | 'diag-op-08-failure-troubleshooting-comparator-pullup';

export type PowerDiagramId =
  | 'diag-pwr-01-conversion-fundamentals'
  | 'diag-pwr-02-packages-pin-identification'
  | 'diag-pwr-03-mathematical-model'
  | 'diag-pwr-04-types-variants-gallery'
  | 'diag-pwr-05-datasheet-curves-limits'
  | 'diag-pwr-06-flagship-applications'
  | 'diag-pwr-07-failure-troubleshooting'
  | 'diag-pwr-08-selection-reference-projects';

export type LogicDiagramId =
  | 'diag-log-01-logic-levels-noise-margins'
  | 'diag-log-02-packages-pin-identification'
  | 'diag-log-03-mathematical-model'
  | 'diag-log-04-types-variants-gallery'
  | 'diag-log-05-datasheet-curves-limits'
  | 'diag-log-06-flagship-applications'
  | 'diag-log-07-failure-troubleshooting'
  | 'diag-log-08-selection-projects';

export type SensorsDiagramId =
  | 'diag-sen-01-sensing-fundamentals'
  | 'diag-sen-02-packages-pin-identification'
  | 'diag-sen-03-mathematical-model'
  | 'diag-sen-04-types-variants-gallery'
  | 'diag-sen-05-datasheet-curves-limits'
  | 'diag-sen-06-flagship-applications'
  | 'diag-sen-07-failure-troubleshooting'
  | 'diag-sen-08-selection-projects';

export type ElectromechanicalDiagramId =
  | 'diag-em-01-electromechanical-fundamentals'
  | 'diag-em-02-packages-terminal-identification'
  | 'diag-em-03-mathematical-model'
  | 'diag-em-04-types-variants-gallery'
  | 'diag-em-05-datasheet-curves-limits'
  | 'diag-em-06-flagship-applications'
  | 'diag-em-07-failure-troubleshooting'
  | 'diag-em-08-selection-projects';

export type ProtectionDiagramId =
  | 'diag-pro-01-protection-fundamentals'
  | 'diag-pro-02-packages-identification'
  | 'diag-pro-03-mathematical-model'
  | 'diag-pro-04-types-variants-gallery'
  | 'diag-pro-05-datasheet-curves-limits'
  | 'diag-pro-06-flagship-applications'
  | 'diag-pro-07-failure-troubleshooting'
  | 'diag-pro-08-selection-projects';

export type ComponentDiagramId =
  | ResistorDiagramId
  | CapacitorDiagramId
  | InductorDiagramId
  | DiodeDiagramId
  | BjtDiagramId
  | MosfetDiagramId
  | OpampDiagramId
  | PowerDiagramId
  | LogicDiagramId
  | SensorsDiagramId
  | ElectromechanicalDiagramId
  | ProtectionDiagramId;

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

export type DiodeCalculatorId =
  | 'calc-dio-01-led-series-resistor'
  | 'calc-dio-02-shockley-dynamic-resistance'
  | 'calc-dio-03-half-wave-rectifier'
  | 'calc-dio-04-full-wave-bridge-rectifier'
  | 'calc-dio-05-zener-regulator-design'
  | 'calc-dio-06-diode-thermal-dissipation';

export type BjtCalculatorId =
  | 'calc-bjt-01-voltage-divider-bias'
  | 'calc-bjt-02-switch-base-resistor'
  | 'calc-bjt-03-small-signal-gm-rpi-gain'
  | 'calc-bjt-04-power-dissipation-thermal'
  | 'calc-bjt-05-load-line-endpoints';

export type MosfetCalculatorId =
  | 'calc-mos-01-conduction-loss-thermal'
  | 'calc-mos-02-gate-drive-charge'
  | 'calc-mos-03-switching-loss-estimate'
  | 'calc-mos-04-square-law-drain-current'
  | 'calc-mos-05-jfet-self-bias-qpoint';

export type OpampCalculatorId =
  | 'calc-op-01-inverting-amplifier'
  | 'calc-op-02-noninverting-bandwidth-slew'
  | 'calc-op-03-differential-amplifier'
  | 'calc-op-04-integrator-ramp'
  | 'calc-op-05-schmitt-trigger-thresholds';

export type PowerCalculatorId =
  | 'calc-pwr-01-lm317-output'
  | 'calc-pwr-02-linear-thermal'
  | 'calc-pwr-03-buck-duty-loss'
  | 'calc-pwr-04-ldo-headroom'
  | 'calc-pwr-05-battery-runtime';

export type LogicCalculatorId =
  | 'calc-log-01-noise-margins'
  | 'calc-log-02-fanout-drive'
  | 'calc-log-03-open-drain-pullup'
  | 'calc-log-04-delay-budget'
  | 'calc-log-05-rc-debounce-schmitt';

export type SensorsCalculatorId =
  | 'calc-sen-01-ntc-beta'
  | 'calc-sen-02-thermistor-divider'
  | 'calc-sen-03-adc-resolution'
  | 'calc-sen-04-ultrasonic-ranging'
  | 'calc-sen-05-bridge-output';

export type ElectromechanicalCalculatorId =
  | 'calc-em-01-crystal-load-capacitance'
  | 'calc-em-02-relay-coil-driver'
  | 'calc-em-03-dc-motor-stall-driver'
  | 'calc-em-04-switch-debounce-rc'
  | 'calc-em-05-speaker-power';

export type ProtectionCalculatorId =
  | 'calc-pro-01-fuse-selection-i2t'
  | 'calc-pro-02-tvs-peak-pulse'
  | 'calc-pro-03-ptc-selection'
  | 'calc-pro-04-reverse-polarity-loss'
  | 'calc-pro-05-ntc-inrush';

export type ComponentCalculatorId =
  | ResistorCalculatorId
  | CapacitorCalculatorId
  | InductorCalculatorId
  | DiodeCalculatorId
  | BjtCalculatorId
  | MosfetCalculatorId
  | OpampCalculatorId
  | PowerCalculatorId
  | LogicCalculatorId
  | SensorsCalculatorId
  | ElectromechanicalCalculatorId
  | ProtectionCalculatorId;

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
