import { 
  CurriculumLevel, 
  CurriculumLesson, 
  CurriculumProgram, 
  CurriculumLevelInfo, 
  CurriculumModule, 
  CurriculumChapter, 
  CurriculumTopic,
  LessonClassification,
  BookReferenceLink,
  ContentStatus,
  CurriculumCoverageStats,
  CurriculumSearchResult
} from './types';
import { CURRICULUM_LESSONS } from './curriculumData';
import { getVerifiedDocument, hasVerifiedDocument } from '../books/sourceTruthLayer';

export const CURRICULUM_VERSION = '4.0.0-canonical';

// Canonical Level Information Definition
export const CANONICAL_LEVELS: CurriculumLevelInfo[] = [
  {
    id: 'LEVEL_1_FOUNDATIONS',
    title: 'Level 1: Engineering Foundations',
    description: 'Physical intuition, atomic structure, charge transport, Coulomb’s law, electric fields, DC Ohm’s law, and passive components.',
    moduleIds: ['mod-1-fundamentals', 'mod-2-passive-components']
  },
  {
    id: 'LEVEL_2_CIRCUITS',
    title: 'Level 2: Circuit Theorems & Reactive Networks',
    description: 'Nodal/mesh analysis, KVL/KCL, Thévenin/Norton equivalences, capacitors, inductors, and transient RC/RL response.',
    moduleIds: ['mod-3-network-theorems', 'mod-4-reactive-ac']
  },
  {
    id: 'LEVEL_3_ACTIVE_DEVICES',
    title: 'Level 3: Active Analog & Discrete Semiconductor Electronics',
    description: 'PN junctions, diodes, BJTs, MOSFETs, operational amplifiers, negative feedback, filters, and oscillators.',
    moduleIds: ['mod-5-diodes-semiconductors', 'mod-6-transistors-amplifiers', 'mod-7-operational-amplifiers']
  },
  {
    id: 'LEVEL_4_SYSTEMS',
    title: 'Level 4: Embedded Systems, Digital Logic & Hardware Design',
    description: 'Digital logic gates, sequential logic, ADC/DAC conversion, power supply regulation, PCB layout, and signal integrity.',
    moduleIds: ['mod-8-digital-logic', 'mod-9-data-converters', 'mod-10-pcb-hardware-design']
  }
];

export const CANONICAL_MODULES: CurriculumModule[] = [
  { id: 'mod-1-fundamentals', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Module 1: Electrical Fundamentals', description: 'Charge, voltage, current, resistance & SI units', chapterIds: ['ch-1-intro', 'ch-2-quantities', 'ch-5-ohms-law'] },
  { id: 'mod-2-passive-components', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Module 2: Passive Components & Measurements', description: 'Resistors, color codes, tolerances, multimeters & bench labs', chapterIds: ['ch-4-resistors', 'ch-6-measurement', 'ch-7-labs'] },
  { id: 'mod-3-network-theorems', levelId: 'LEVEL_2_CIRCUITS', title: 'Module 3: DC Network Analysis & Theorems', description: 'KVL, KCL, Thévenin, Norton, Superposition & Delta-Wye', chapterIds: ['ch-3-circuits'] },
  { id: 'mod-4-reactive-ac', levelId: 'LEVEL_2_CIRCUITS', title: 'Module 4: Reactive Components & AC Analysis', description: 'Capacitors, inductors, RC/RL time constants & impedance', chapterIds: ['ch-8-capacitors', 'ch-9-inductors'] },
  { id: 'mod-5-diodes-semiconductors', levelId: 'LEVEL_3_ACTIVE_DEVICES', title: 'Module 5: Semiconductor Physics & Diodes', description: 'PN junction, forward/reverse bias, rectifiers & Zener regulation', chapterIds: ['ch-10-diodes'] },
  { id: 'mod-6-transistors-amplifiers', levelId: 'LEVEL_3_ACTIVE_DEVICES', title: 'Module 6: Transistor Amplifiers (BJT & MOSFET)', description: 'Biasing, small-signal models, common-emitter & MOSFET switching', chapterIds: ['ch-11-transistors'] },
  { id: 'mod-7-operational-amplifiers', levelId: 'LEVEL_3_ACTIVE_DEVICES', title: 'Module 7: Operational Amplifiers & Analog Signal Processing', description: 'Ideal op-amp rules, inverting/non-inverting amplifiers & active filters', chapterIds: ['ch-12-opamps'] },
  { id: 'mod-8-digital-logic', levelId: 'LEVEL_4_SYSTEMS', title: 'Module 8: Digital Logic & Microcontroller Interfacing', description: 'Boolean algebra, logic gates, combinational & sequential circuits', chapterIds: ['ch-13-digital-logic'] },
  { id: 'mod-9-data-converters', levelId: 'LEVEL_4_SYSTEMS', title: 'Module 9: Analog-to-Digital & Power Systems', description: 'ADC/DAC architectures, sampling, power regulation & SMPS', chapterIds: ['ch-14-converters-power'] },
  { id: 'mod-10-pcb-hardware-design', levelId: 'LEVEL_4_SYSTEMS', title: 'Module 10: PCB Layout & Troubleshooting', description: 'Trace routing, ground planes, parasitic decoupling & bench debugging', chapterIds: ['ch-15-pcb-troubleshooting'] }
];

export const CANONICAL_CHAPTERS: CurriculumChapter[] = [
  { id: 'ch-1-intro', moduleId: 'mod-1-fundamentals', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Chapter 1: What is Electricity & Atomic Structure', description: 'Atomic physics, charge, Coulomb’s law, electric fields and materials', topicIds: ['top-1-1-atomic', 'top-1-2-fields'] },
  { id: 'ch-2-quantities', moduleId: 'mod-1-fundamentals', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Chapter 2: Core Electrical Quantities', description: 'Current drift velocity, potential difference, power and energy', topicIds: ['top-2-1-current', 'top-2-2-voltage-power'] },
  { id: 'ch-5-ohms-law', moduleId: 'mod-1-fundamentals', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Chapter 5: Ohm’s Law & Microscopic Resistance', description: 'Ohmic vs non-ohmic devices, resistivity and Joule heating', topicIds: ['top-5-1-ohms-law'] },
  { id: 'ch-4-resistors', moduleId: 'mod-2-passive-components', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Chapter 4: Resistors & Voltage Dividers', description: 'Color codes, power ratings, series-parallel resistor networks and voltage dividers', topicIds: ['top-4-1-resistors', 'top-4-2-dividers'] },
  { id: 'ch-6-measurement', moduleId: 'mod-2-passive-components', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Chapter 6: Bench Instrumentation & Measurement', description: 'Multimeters, oscilloscopes, function generators and probe loading', topicIds: ['top-6-1-dmm', 'top-6-2-scope'] },
  { id: 'ch-7-labs', moduleId: 'mod-2-passive-components', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Chapter 7: Practical Bench Experiments & Safety', description: 'Breadboarding, circuit wiring, fuse safety and fault isolation', topicIds: ['top-7-1-labs'] },
  { id: 'ch-3-circuits', moduleId: 'mod-3-network-theorems', levelId: 'LEVEL_2_CIRCUITS', title: 'Chapter 3: Electric Circuits & Network Analysis', description: 'Nodes, branches, loops, Kirchhoff’s laws, Thévenin & Norton theorems', topicIds: ['top-3-1-foundations', 'top-3-2-laws', 'top-3-3-theorems'] },
  { id: 'ch-8-capacitors', moduleId: 'mod-4-reactive-ac', levelId: 'LEVEL_2_CIRCUITS', title: 'Chapter 8: Capacitors & RC Transient Analysis', description: 'Electric fields in dielectrics, charging dynamics, RC filters & Bode plots', topicIds: ['top-8-1-capacitors'] },
  { id: 'ch-9-inductors', moduleId: 'mod-4-reactive-ac', levelId: 'LEVEL_2_CIRCUITS', title: 'Chapter 9: Inductors, Magnetic Fields & RL Response', description: 'Inductance, magnetic flux, RL transients and inductive kickback', topicIds: ['top-9-1-inductors'] },
  { id: 'ch-10-diodes', moduleId: 'mod-5-diodes-semiconductors', levelId: 'LEVEL_3_ACTIVE_DEVICES', title: 'Chapter 10: Diodes & Semiconductor Applications', description: 'PN junction, IV curve, rectifiers, Zeners and LEDs', topicIds: ['top-10-1-diodes'] },
  { id: 'ch-11-transistors', moduleId: 'mod-6-transistors-amplifiers', levelId: 'LEVEL_3_ACTIVE_DEVICES', title: 'Chapter 11: BJTs & MOSFET Transistors', description: 'Biasing, cutoff, saturation, linear amplification and switching', topicIds: ['top-11-1-bjts', 'top-11-2-mosfets'] },
  { id: 'ch-12-opamps', moduleId: 'mod-7-operational-amplifiers', levelId: 'LEVEL_3_ACTIVE_DEVICES', title: 'Chapter 12: Operational Amplifiers', description: 'Ideal op-amp rules, inverting, non-inverting & active filter circuits', topicIds: ['top-12-1-opamps'] },
  { id: 'ch-13-digital-logic', moduleId: 'mod-8-digital-logic', levelId: 'LEVEL_4_SYSTEMS', title: 'Chapter 13: Digital Logic & Gates', description: 'AND, OR, NOT, NAND, NOR, XOR logic and truth tables', topicIds: ['top-13-1-logic'] },
  { id: 'ch-14-converters-power', moduleId: 'mod-9-data-converters', levelId: 'LEVEL_4_SYSTEMS', title: 'Chapter 14: Data Converters & Power Rails', description: 'ADC sampling, DAC conversion, linear regulators & SMPS supplies', topicIds: ['top-14-1-converters'] },
  { id: 'ch-15-pcb-troubleshooting', moduleId: 'mod-10-pcb-hardware-design', levelId: 'LEVEL_4_SYSTEMS', title: 'Chapter 15: PCB Hardware Design & Bench Debugging', description: 'Schematic to layout, decoupling capacitors, ground planes and bench fault finding', topicIds: ['top-15-1-pcb'] }
];

export const CANONICAL_TOPICS: CurriculumTopic[] = [
  { id: 'top-1-1-atomic', chapterId: 'ch-1-intro', moduleId: 'mod-1-fundamentals', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Atomic Structure & Charge', description: 'Subatomic particles, valence electrons and electric charge', lessonIds: ['ch1-lesson-1', 'ch1-lesson-2', 'ch1-lesson-3', 'ch1-lesson-4'] },
  { id: 'top-1-2-fields', chapterId: 'ch-1-intro', moduleId: 'mod-1-fundamentals', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Electric Fields & Materials', description: 'Fields, potential energy, conductors, insulators & semiconductors', lessonIds: ['ch1-lesson-5', 'ch1-lesson-6', 'ch1-lesson-7', 'ch1-lesson-8', 'ch1-lesson-9', 'ch1-lesson-10', 'ch1-lesson-11', 'ch1-lesson-12', 'ch1-lesson-13'] },
  { id: 'top-2-1-current', chapterId: 'ch-2-quantities', moduleId: 'mod-1-fundamentals', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Electric Current & Drift', description: 'Current flow, charge conservation and electron drift velocity', lessonIds: ['ch2-lesson-1', 'ch2-lesson-2', 'ch2-lesson-3', 'ch2-lesson-4', 'ch2-lesson-5', 'ch2-lesson-6', 'ch2-lesson-7', 'ch2-lesson-8', 'ch2-lesson-9', 'ch2-lesson-10', 'ch2-lesson-11', 'ch2-lesson-12'] },
  { id: 'top-2-2-voltage-power', chapterId: 'ch-2-quantities', moduleId: 'mod-1-fundamentals', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Resistivity, Energy & Units', description: 'Resistivity, temperature coefficients, SI units and quantitative estimation', lessonIds: ['ch2-lesson-13', 'ch2-lesson-14', 'ch2-lesson-15', 'ch2-lesson-16', 'ch2-lesson-17', 'ch2-lesson-18', 'ch2-lesson-19', 'ch2-lesson-20', 'ch2-lesson-21', 'ch2-lesson-22', 'ch2-lesson-23', 'ch2-lesson-24'] },
  { id: 'top-5-1-ohms-law', chapterId: 'ch-5-ohms-law', moduleId: 'mod-1-fundamentals', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Ohm’s Law & Power Principles', description: 'Linear V-I relations and power dissipation', lessonIds: ['lesson-ohms-law', 'ch5_lesson1_statement', 'ch5_lesson2_linear', 'ch5_lesson3_microscopic', 'ch5_lesson4_power'] },
  { id: 'top-4-1-resistors', chapterId: 'ch-4-resistors', moduleId: 'mod-2-passive-components', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Resistor Types & Ratings', description: 'Carbon film, metal film, wirewound, SMD tolerances and power ratings', lessonIds: ['ch4_lesson1_types', 'ch4_lesson2_color_codes', 'ch4_lesson3_power_ratings', 'ch4_lesson4_series', 'ch4_lesson5_parallel', 'ch4_lesson6_series_parallel', 'ch4_lesson7_tolerance', 'ch4_lesson8_applications'] },
  { id: 'top-4-2-dividers', chapterId: 'ch-4-resistors', moduleId: 'mod-2-passive-components', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Voltage Dividers & Loading', description: 'Divider calculations, Thévenin source impedance and loading distortion', lessonIds: ['lesson-voltage-dividers'] },
  { id: 'top-6-1-dmm', chapterId: 'ch-6-measurement', moduleId: 'mod-2-passive-components', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Multimeter Measurements', description: 'DMM voltage, current shunt, resistance measurement & safety', lessonIds: ['ch6_lesson1_dmm_basics', 'ch6_lesson2_measuring_v', 'ch6_lesson3_measuring_i', 'ch6_lesson4_measuring_r', 'ch6_lesson5_errors'] },
  { id: 'top-6-2-scope', chapterId: 'ch-6-measurement', moduleId: 'mod-2-passive-components', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Oscilloscope Basics', description: 'Waveform viewing, timebase, triggering and probe attenuation', lessonIds: ['ch6_lesson6_scope_intro'] },
  { id: 'top-7-1-labs', chapterId: 'ch-7-labs', moduleId: 'mod-2-passive-components', levelId: 'LEVEL_1_FOUNDATIONS', title: 'Bench Wiring & Safety', description: 'Breadboard parasitic capacitance, wire gauges and electrical safety', lessonIds: ['ch7_lesson1_breadboard', 'ch7_lesson2_wiring', 'ch7_lesson3_safety'] },
  { id: 'top-3-1-foundations', chapterId: 'ch-3-circuits', moduleId: 'mod-3-network-theorems', levelId: 'LEVEL_2_CIRCUITS', title: 'Circuit Topologies', description: 'Nodes, branches, meshes and schematic reading', lessonIds: ['ch3_lesson1_what_is_a_circuit', 'ch3_lesson2_nodes_branches_loops', 'ch3_lesson3_circuit_diagrams_schematics', 'ch3_lesson4_series_circuits', 'ch3_lesson5_parallel_circuits', 'ch3_lesson6_series_parallel_reduction', 'ch3_lesson7_voltage_divider', 'ch3_lesson8_current_division'] },
  { id: 'top-3-2-laws', chapterId: 'ch-3-circuits', moduleId: 'mod-3-network-theorems', levelId: 'LEVEL_2_CIRCUITS', title: 'Kirchhoff’s Laws', description: 'KCL charge conservation and KVL energy conservation', lessonIds: ['ch3_lesson9_kirchhoff_current_law', 'ch3_lesson10_kirchhoff_voltage_law', 'ch3_lesson11_solving_unknown_circuits', 'ch3_lesson12_circuit_power_balance', 'ch3_lesson13_open_circuits', 'ch3_lesson14_short_circuits', 'ch3_lesson15_real_wires_parasitics', 'ch3_lesson16_loaded_voltage_dividers'] },
  { id: 'top-3-3-theorems', chapterId: 'ch-3-circuits', moduleId: 'mod-3-network-theorems', levelId: 'LEVEL_2_CIRCUITS', title: 'Network Theorems', description: 'Source transformations, Superposition, Thévenin, Norton & Maximum Power', lessonIds: ['ch3_lesson17_source_transformations', 'ch3_lesson18_superposition_theorem', 'ch3_lesson19_thevenin_theorem', 'ch3_lesson20_norton_theorem', 'ch3_lesson21_max_power_transfer', 'ch3_lesson22_delta_wye_transformations', 'ch3_lesson23_bridge_circuits', 'ch3_lesson24_fault_finding_workshop'] },
  { id: 'top-8-1-capacitors', chapterId: 'ch-8-capacitors', moduleId: 'mod-4-reactive-ac', levelId: 'LEVEL_2_CIRCUITS', title: 'Capacitors & RC Filters', description: 'Dielectric storage, time constant τ, low-pass/high-pass filters & Bode plots', lessonIds: ['lesson-rc-filters', 'ch8-lesson-1-capacitance-basics', 'ch8-lesson-2-rc-transients'] },
  { id: 'top-9-1-inductors', chapterId: 'ch-9-inductors', moduleId: 'mod-4-reactive-ac', levelId: 'LEVEL_2_CIRCUITS', title: 'Inductors & RL Circuits', description: 'Magnetic flux, self-inductance, RL time constants & flyback diodes', lessonIds: ['ch9-lesson-1-inductance', 'ch9-lesson-2-rl-transients'] },
  { id: 'top-10-1-diodes', chapterId: 'ch-10-diodes', moduleId: 'mod-5-diodes-semiconductors', levelId: 'LEVEL_3_ACTIVE_DEVICES', title: 'Diodes & Rectification', description: 'PN depletion region, forward voltage Vf, rectifiers & Zener regulation', lessonIds: ['ch10-lesson-1-pn-junction', 'ch10-lesson-2-rectifiers'] },
  { id: 'top-11-1-bjts', chapterId: 'ch-11-transistors', moduleId: 'mod-6-transistors-amplifiers', levelId: 'LEVEL_3_ACTIVE_DEVICES', title: 'Bipolar Junction Transistors', description: 'NPN/PNP structure, beta current gain, common-emitter bias & saturation', lessonIds: ['ch11-lesson-1-bjt-fundamentals'] },
  { id: 'top-11-2-mosfets', chapterId: 'ch-11-transistors', moduleId: 'mod-6-transistors-amplifiers', levelId: 'LEVEL_3_ACTIVE_DEVICES', title: 'MOSFET Field-Effect Transistors', description: 'Gate threshold Vgs(th), Rds(on), high-side vs low-side switching & gate capacitance', lessonIds: ['ch11-lesson-2-mosfet-switching'] },
  { id: 'top-12-1-opamps', chapterId: 'ch-12-opamps', moduleId: 'mod-7-operational-amplifiers', levelId: 'LEVEL_3_ACTIVE_DEVICES', title: 'Op-Amp Amplifiers & Feedback', description: 'Golden rules, virtual ground, inverting, non-inverting & active filter circuits', lessonIds: ['lesson-opamps', 'ch12-lesson-1-opamp-basics'] },
  { id: 'top-13-1-logic', chapterId: 'ch-13-digital-logic', moduleId: 'mod-8-digital-logic', levelId: 'LEVEL_4_SYSTEMS', title: 'Digital Logic Gates', description: 'Boolean algebra, CMOS logic levels, AND/OR/NOT/NAND/XOR gates', lessonIds: ['ch13-lesson-1-logic-gates'] },
  { id: 'top-14-1-converters', chapterId: 'ch-14-converters-power', moduleId: 'mod-9-data-converters', levelId: 'LEVEL_4_SYSTEMS', title: 'ADC/DAC & Power Regulation', description: 'Sampling theorem, quantization error, LDO linear regulators & buck/boost SMPS', lessonIds: ['ch14-lesson-1-adc-dac', 'ch14-lesson-2-power-regulation'] },
  { id: 'top-15-1-pcb', chapterId: 'ch-15-pcb-troubleshooting', moduleId: 'mod-10-pcb-hardware-design', levelId: 'LEVEL_4_SYSTEMS', title: 'PCB Layout & Bench Debugging', description: 'Traces, power planes, decoupling capacitor placement & systematic fault finding', lessonIds: ['ch15-lesson-1-pcb-layout'] }
];

// Map containing all canonical lesson definitions indexed by ID
const canonicalLessonMap = new Map<string, CurriculumLesson>();

/**
 * Deterministically derives canonical keywords for any lesson to empower search filtering
 */
export function deriveLessonKeywords(lesson: Partial<CurriculumLesson>): string[] {
  const kwSet = new Set<string>();

  // If explicit keywords already declared, preserve them
  if (Array.isArray(lesson.keywords)) {
    lesson.keywords.forEach(k => {
      if (k && k.trim()) kwSet.add(k.trim());
    });
  }

  const textToScan = [
    lesson.id || '',
    lesson.title || '',
    lesson.moduleTitle || '',
    lesson.shortDescription || '',
    lesson.description || '',
    ...(lesson.learningObjectives || []),
    ...(lesson.prerequisites || []),
    ...(lesson.conceptIds || []),
    ...(lesson.relatedTopics || []),
    lesson.hardwareApplication || ''
  ].join(' ').toLowerCase();

  const rules: { pattern: RegExp; keywords: string[] }[] = [
    { pattern: /\b(ohm|resistance|resistor|color[_\s-]?code|joule|v=ir|ohmic)\b/i, keywords: ["Ohm's Law", "Resistance", "Resistors", "DC Circuits"] },
    { pattern: /\b(divider|thevenin|loading[_\s-]?effect)\b/i, keywords: ["Voltage Divider", "Thévenin Theorem", "Loading Effect"] },
    { pattern: /\b(kirchhoff|kcl|kvl|loop|mesh|nodal)\b/i, keywords: ["Kirchhoff's Laws", "KVL", "KCL", "Nodal Analysis", "Mesh Analysis"] },
    { pattern: /\b(norton|superposition|delta[_\s-]?wye|maximum[_\s-]?power|bridge)\b/i, keywords: ["Network Theorems", "Norton Theorem", "Superposition"] },
    { pattern: /\b(capacitor|capacitance|dielectric|rc|time[_\s-]?constant|transient)\b/i, keywords: ["Capacitor", "RC Circuit", "Time Constant", "Transient Response"] },
    { pattern: /\b(filter|bode|cutoff|low[_\s-]?pass|high[_\s-]?pass|band[_\s-]?pass)\b/i, keywords: ["Filters", "Frequency Response", "Bode Plot"] },
    { pattern: /\b(inductor|inductance|magnetic|rl|choke|flyback|kickback)\b/i, keywords: ["Inductor", "RL Circuit", "Magnetic Flux", "Inductance"] },
    { pattern: /\b(diode|rectifier|pn[_\s-]?junction|zener|led|forward[_\s-]?bias|reverse[_\s-]?bias)\b/i, keywords: ["Diode", "PN Junction", "Rectifier", "Zener Diode"] },
    { pattern: /\b(transistor|bjt|npn|pnp|common[_\s-]?emitter|biasing|saturation|cutoff)\b/i, keywords: ["BJT", "Transistor", "Amplifiers", "Active Devices"] },
    { pattern: /\b(mosfet|fet|gate[_\s-]?threshold|drain|source|rds|switching)\b/i, keywords: ["MOSFET", "Field Effect", "Power Switching", "Semiconductors"] },
    { pattern: /\b(op[_\s-]?amp|operational[_\s-]?amplifier|inverting|non[_\s-]?inverting|virtual[_\s-]?ground)\b/i, keywords: ["Op-Amp", "Operational Amplifier", "Negative Feedback", "Analog Processing"] },
    { pattern: /\b(logic|gate|boolean|truth[_\s-]?table|cmos|and|or|not|nand|xor)\b/i, keywords: ["Digital Logic", "Logic Gates", "Boolean Algebra", "Truth Tables"] },
    { pattern: /\b(adc|dac|converter|sampling|quantization|nyquist)\b/i, keywords: ["ADC", "DAC", "Data Converters", "Sampling"] },
    { pattern: /\b(power[_\s-]?supply|regulator|ldo|smps|buck|boost|linear[_\s-]?regulator)\b/i, keywords: ["Power Supply", "Voltage Regulator", "SMPS"] },
    { pattern: /\b(pcb|layout|trace|ground[_\s-]?plane|decoupling|bypass|parasitic)\b/i, keywords: ["PCB Layout", "Hardware Design", "Decoupling"] },
    { pattern: /\b(dmm|multimeter|shunt|probe|voltmeter|ammeter|ohmmeter)\b/i, keywords: ["Multimeter", "DMM", "Measurements", "Bench Tools"] },
    { pattern: /\b(scope|oscilloscope|waveform|timebase|trigger|attenuation)\b/i, keywords: ["Oscilloscope", "Waveforms", "Instrumentation"] },
    { pattern: /\b(breadboard|wiring|safety|fuse|hazard|mains)\b/i, keywords: ["Breadboard", "Lab Safety", "Prototyping"] },
    { pattern: /\b(troubleshoot|fault|debugging|open[_\s-]?circuit|short[_\s-]?circuit)\b/i, keywords: ["Troubleshooting", "Fault Finding", "Bench Debugging"] },
    { pattern: /\b(atomic|electron|drift[_\s-]?velocity|coulomb|electric[_\s-]?field|charge)\b/i, keywords: ["Atomic Structure", "Electric Field", "Coulomb's Law", "Drift Velocity"] }
  ];

  rules.forEach(({ pattern, keywords }) => {
    if (pattern.test(textToScan)) {
      keywords.forEach(k => kwSet.add(k));
    }
  });

  // Include formula names if compact
  if (lesson.mathematicalModel) {
    lesson.mathematicalModel.forEach(eq => {
      if (eq.name && eq.name.length < 32 && !eq.name.toLowerCase().includes('formula')) {
        kwSet.add(eq.name);
      }
    });
  }

  // Fallback defaults if set is empty
  if (kwSet.size === 0 && lesson.title) {
    kwSet.add(lesson.title);
    if (lesson.moduleTitle) kwSet.add(lesson.moduleTitle);
  }

  return Array.from(kwSet).slice(0, 8);
}

// Populate canonical map with imported static lessons
CURRICULUM_LESSONS.forEach(lesson => {
  const isReviewed = Boolean(lesson.coreTheory && lesson.coreTheory.length > 200 && lesson.mathematicalModel && lesson.mathematicalModel.length > 0);
  const enriched: CurriculumLesson = {
    ...lesson,
    classification: isReviewed ? 'CONTENT_AVAILABLE' : 'CONTENT_GENERATABLE',
    contentStatus: lesson.contentStatus || (isReviewed ? 'REVIEWED' : 'STRUCTURED'),
    lessonType: lesson.lessonType || (lesson.id.includes('lab') ? 'LAB' : lesson.id.includes('dmm') || lesson.id.includes('scope') ? 'MEASUREMENT' as any : 'CONCEPT'),
    difficulty: lesson.difficulty || (lesson.level === 'LEVEL_1_FOUNDATIONS' ? 'BEGINNER' : lesson.level === 'LEVEL_2_CIRCUITS' ? 'INTERMEDIATE' : 'ADVANCED'),
    assessmentStatus: lesson.practiceQuestions && lesson.practiceQuestions.length > 0 ? 'PRACTICE_AVAILABLE' : 'NONE',
    labStatus: lesson.measurementProcedure ? 'LAB_AVAILABLE' : 'NOT_APPLICABLE',
    simulationStatus: lesson.simulationProcedure?.executionStatus || 'INSTRUCTIONS_ONLY',
    contentVersion: lesson.contentVersion || '4.0.0-canonical',
    keywords: deriveLessonKeywords(lesson)
  };
  canonicalLessonMap.set(lesson.id, enriched);
});

// Register unauthored topic lessons with honest PLANNED status (Rule C.6 & C.7)
// and link authored lessons with their canonical moduleId, chapterId, and topicId.
CANONICAL_TOPICS.forEach(topic => {
  topic.lessonIds.forEach(lessonId => {
    const existing = canonicalLessonMap.get(lessonId);
    if (existing) {
      canonicalLessonMap.set(lessonId, {
        ...existing,
        levelId: existing.levelId || topic.levelId,
        moduleId: existing.moduleId || topic.moduleId,
        chapterId: existing.chapterId || topic.chapterId,
        topicId: existing.topicId || topic.id
      });
    } else {
      const plannedEntry: CurriculumLesson = {
        id: lessonId,
        level: topic.levelId,
        levelId: topic.levelId,
        moduleId: topic.moduleId,
        chapterId: topic.chapterId,
        topicId: topic.id,
        classification: 'STRUCTURE_ONLY',
        contentStatus: 'PLANNED',
        depthClassification: 'CORE',
        lessonType: lessonId.includes('lab') ? 'LAB' : 'CONCEPT',
        difficulty: topic.levelId === 'LEVEL_1_FOUNDATIONS' ? 'BEGINNER' : topic.levelId === 'LEVEL_2_CIRCUITS' ? 'INTERMEDIATE' : 'ADVANCED',
        assessmentStatus: 'NONE',
        labStatus: 'NOT_APPLICABLE',
        simulationStatus: 'UNAVAILABLE',
        contentVersion: '4.0.0-canonical',
        keywords: [lessonIdToTitle(lessonId), topic.title],
        moduleTitle: topic.title,
        title: lessonIdToTitle(lessonId),
        shortDescription: `Curriculum module for ${lessonIdToTitle(lessonId)} (Content currently planned / under technical review).`,
        estimatedMinutes: 20,
        learningObjectives: [
          `Detailed learning outcomes for ${lessonIdToTitle(lessonId)} will be published after source verification.`
        ],
        prerequisites: ['Basic Electronics Prerequisites'],
        prerequisiteIds: [],
        intuitionAnalogy: 'Content not yet available. Peer review in progress.',
        microscopicPhysics: 'Physics formulation pending authoritative literature verification.',
        coreTheory: 'Content for this module is planned and will be published once technical review and source grounding are verified. No speculative or placeholder content is served.',
        mathematicalModel: [],
        derivationSteps: [],
        workedExample: {
          problemStatement: `Mathematical formulation for ${lessonIdToTitle(lessonId)} is pending technical review.`,
          givenValues: {},
          stepByStepSolution: ['Content planned.'],
          finalAnswer: 'Pending verification'
        },
        circuitDiagram: {
          circuitId: `ckt-${lessonId}`,
          title: `${lessonIdToTitle(lessonId)} (Schematic Pending Review)`,
          type: 'SCHEMATIC',
          asciiDiagram: '  [ Schematic under technical review ]'
        },
        measurementProcedure: {
          tool: 'DMM',
          steps: ['Laboratory measurement steps under peer review.'],
          expectedReading: 'Pending verification',
          safetyPrecautions: ['Ensure power is off before modifying circuit.']
        },
        practicalInterpretation: ['Practical bench guide pending laboratory safety review.'],
        commonMisconceptions: [],
        troubleshootingMatrix: [],
        hardwareApplication: 'Industrial applications will be detailed upon completion of technical verification.',
        practiceQuestions: [],
        masteryCheck: {
          prompt: `Assessment for ${lessonIdToTitle(lessonId)} will be available once lesson content is published.`,
          rubricCriteria: ['Technical review required before assessment']
        },
        bookReferences: [],
        punjabiSummary: `ਇਹ ਪਾਠ ਤਕਨੀਕੀ ਸਮੀਖਿਆ ਅਧੀਨ ਹੈ।`
      };
      canonicalLessonMap.set(lessonId, plannedEntry);
    }
  });
});

// Ensure any remaining lessons not explicitly listed in CANONICAL_TOPICS still resolve a canonical moduleId
canonicalLessonMap.forEach((lesson, lessonId) => {
  if (!lesson.moduleId) {
    const matchedMod =
      CANONICAL_MODULES.find(
        m =>
          m.title.toLowerCase() === (lesson.moduleTitle || '').toLowerCase() ||
          (lesson.moduleTitle || '').toLowerCase().includes(m.title.split(':')[0].toLowerCase())
      ) || CANONICAL_MODULES.find(m => m.levelId === lesson.level);
    if (matchedMod) {
      canonicalLessonMap.set(lessonId, {
        ...lesson,
        levelId: lesson.levelId || matchedMod.levelId,
        moduleId: matchedMod.id
      });
    }
  }
});

function lessonIdToTitle(id: string): string {
  return id
    .replace(/^ch\d+_lesson\d+_/i, '')
    .replace(/^ch\d+-lesson-\d+-?/i, '')
    .replace(/^lesson-?/i, '')
    .split('_')
    .join(' ')
    .split('-')
    .join(' ')
    .replace(/\b\w/g, l => l.toUpperCase());
}

/**
 * Registry Interface Methods
 */
export class CurriculumRegistry {
  public static getProgram(): CurriculumProgram {
    return {
      id: 'eem_program_main',
      title: 'Electronics Engineering Learning Track',
      description: 'Comprehensive 4-Tier Electronics Engineering Curriculum with physical intuition, derivations, bench labs, and textbook grounding.',
      levels: CANONICAL_LEVELS
    };
  }

  public static getLevels(): CurriculumLevelInfo[] {
    return CANONICAL_LEVELS;
  }

  public static getLevelById(levelId: string): CurriculumLevelInfo | null {
    return CANONICAL_LEVELS.find(l => l.id === levelId) || null;
  }

  public static getModules(levelId?: CurriculumLevel): CurriculumModule[] {
    if (!levelId) return CANONICAL_MODULES;
    return CANONICAL_MODULES.filter(m => m.levelId === levelId);
  }

  public static getModuleById(moduleId: string): CurriculumModule | null {
    return (
      CANONICAL_MODULES.find(
        m => m.id === moduleId || m.title.toLowerCase() === moduleId.toLowerCase()
      ) || null
    );
  }

  public static getChapters(moduleId?: string): CurriculumChapter[] {
    if (!moduleId) return CANONICAL_CHAPTERS;
    return CANONICAL_CHAPTERS.filter(c => c.moduleId === moduleId);
  }

  public static getChapterById(chapterId: string): CurriculumChapter | null {
    return CANONICAL_CHAPTERS.find(c => c.id === chapterId) || null;
  }

  public static getTopics(chapterId?: string): CurriculumTopic[] {
    if (!chapterId) return CANONICAL_TOPICS;
    return CANONICAL_TOPICS.filter(t => t.chapterId === chapterId);
  }

  public static getTopicById(topicId: string): CurriculumTopic | null {
    return CANONICAL_TOPICS.find(t => t.id === topicId) || null;
  }

  public static getLessons(topicId?: string): CurriculumLesson[] {
    if (!topicId) return Array.from(canonicalLessonMap.values());
    const topic = CANONICAL_TOPICS.find(t => t.id === topicId);
    if (!topic) return [];
    return topic.lessonIds.map(id => canonicalLessonMap.get(id)).filter(Boolean) as CurriculumLesson[];
  }

  public static getLesson(lessonId: string): CurriculumLesson | null {
    return canonicalLessonMap.get(lessonId) || null;
  }

  public static getLessonHierarchy(lessonId: string): {
    level: CurriculumLevelInfo | null;
    module: CurriculumModule | null;
    chapter: CurriculumChapter | null;
    topic: CurriculumTopic | null;
    lesson: CurriculumLesson | null;
  } {
    const lesson = this.getLesson(lessonId);
    if (!lesson) {
      return { level: null, module: null, chapter: null, topic: null, lesson: null };
    }
    const topic = lesson.topicId ? this.getTopicById(lesson.topicId) : null;
    const chapter =
      (lesson.chapterId ? this.getChapterById(lesson.chapterId) : null) ||
      (topic ? this.getChapterById(topic.chapterId) : null);
    const module =
      (lesson.moduleId ? this.getModuleById(lesson.moduleId) : null) ||
      (chapter ? this.getModuleById(chapter.moduleId) : null) ||
      (lesson.moduleTitle ? this.getModuleById(lesson.moduleTitle) : null);
    const level =
      this.getLevelById(lesson.levelId || lesson.level) ||
      (module ? this.getLevelById(module.levelId) : null);

    return { level, module, chapter, topic, lesson };
  }

  public static getAllLessons(): CurriculumLesson[] {
    return Array.from(canonicalLessonMap.values());
  }

  /**
   * Learner-facing lessons only: real lessons with reviewed content.
   * PLANNED / STRUCTURE_ONLY entries are internal roadmap placeholders
   * (generated for unauthored topic IDs) and must never be listed,
   * searched, navigated to, or counted in learner progress/coverage.
   */
  public static getPublishedLessons(): CurriculumLesson[] {
    return this.getAllLessons().filter(l => l.contentStatus !== 'PLANNED');
  }

  public static getLessonNavigation(lessonId: string): { 
    prevLesson: CurriculumLesson | null; 
    nextLesson: CurriculumLesson | null; 
    index: number; 
    total: number 
  } {
    const all = this.getPublishedLessons();
    const index = all.findIndex(l => l.id === lessonId);
    if (index === -1) {
      return { prevLesson: null, nextLesson: null, index: -1, total: all.length };
    }
    return {
      prevLesson: index > 0 ? all[index - 1] : null,
      nextLesson: index < all.length - 1 ? all[index + 1] : null,
      index,
      total: all.length
    };
  }

  public static getPrerequisiteStatus(lessonId: string, completedLessonIds: string[]): {
    isMet: boolean;
    completedPrereqs: string[];
    missingPrereqs: string[];
  } {
    const lesson = this.getLesson(lessonId);
    if (!lesson || !lesson.prerequisites || lesson.prerequisites.length === 0) {
      return { isMet: true, completedPrereqs: [], missingPrereqs: [] };
    }
    const completedSet = new Set(completedLessonIds);
    const completedPrereqs: string[] = [];
    const missingPrereqs: string[] = [];

    lesson.prerequisites.forEach(prereq => {
      // Check if prereq matches a completed lesson ID or string title
      if (completedSet.has(prereq)) {
        completedPrereqs.push(prereq);
      } else {
        missingPrereqs.push(prereq);
      }
    });

    return {
      isMet: missingPrereqs.length === 0,
      completedPrereqs,
      missingPrereqs
    };
  }

  public static validateProgress(completedLessonIds: string[]): {
    validCompletedIds: string[];
    totalValidLessons: number;
    completionPercentage: number;
    masteredCount: number;
  } {
    const allLessons = this.getPublishedLessons();
    const validMap = new Set(allLessons.map(l => l.id));
    
    // Filter out invalid or duplicate IDs
    const uniqueValidCompleted = Array.from(new Set(completedLessonIds)).filter(id => validMap.has(id));
    const totalValidLessons = allLessons.length;
    const completionPercentage = totalValidLessons > 0 
      ? Math.round((uniqueValidCompleted.length / totalValidLessons) * 100)
      : 0;

    return {
      validCompletedIds: uniqueValidCompleted,
      totalValidLessons,
      completionPercentage,
      masteredCount: uniqueValidCompleted.length
    };
  }

  public static validateBookReference(ref: BookReferenceLink): BookReferenceLink {
    if (!ref.bookId) {
      return { ...ref, verificationStatus: 'BOOK_UNAVAILABLE' };
    }
    const docExists = hasVerifiedDocument(ref.bookId);
    if (!docExists) {
      return { ...ref, verificationStatus: 'BOOK_UNAVAILABLE' };
    }

    const doc = getVerifiedDocument(ref.bookId);
    if (doc && doc.actualPageCount > 0 && ref.pageNumber > doc.actualPageCount) {
      return { ...ref, verificationStatus: 'INVALID_PAGE_REFERENCE' };
    }

    if (ref.quoteSnippet && (!ref.retrievedText || !ref.retrievedText.includes(ref.quoteSnippet))) {
      return { ...ref, verificationStatus: 'UNVERIFIED_QUOTE' };
    }

    return { ...ref, verificationStatus: 'VERIFIED' };
  }

  /**
   * Search across Course, Module, Chapter, Topic, Lesson, Concept & Component
   */
  public static searchCurriculum(query: string): CurriculumSearchResult[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const results: CurriculumSearchResult[] = [];

    // Search Lessons
    const allLessons = this.getPublishedLessons();
    allLessons.forEach(l => {
      const titleMatch = l.title.toLowerCase().includes(q);
      const keywordsMatch = (l.keywords || []).some(k => k.toLowerCase().includes(q));
      const descMatch = (l.shortDescription || l.description || '').toLowerCase().includes(q);
      const theoryMatch = (l.coreTheory || '').toLowerCase().includes(q);
      const conceptMatch = (l.learningObjectives || []).some(obj => obj.toLowerCase().includes(q));
      const mathMatch = (l.mathematicalModel || []).some(eq => eq.name.toLowerCase().includes(q) || eq.plain.toLowerCase().includes(q));

      if (titleMatch || keywordsMatch || descMatch || theoryMatch || conceptMatch || mathMatch) {
        let snippet = l.shortDescription;
        if (titleMatch) snippet = `Matches title: "${l.title}"`;
        else if (keywordsMatch) {
          const matchedKw = (l.keywords || []).find(k => k.toLowerCase().includes(q));
          snippet = `Matches keyword: "${matchedKw}"`;
        }
        else if (mathMatch) snippet = `Mathematical model: ${l.mathematicalModel?.[0]?.name || ''}`;
        else if (conceptMatch) snippet = `Objective: ${l.learningObjectives?.[0] || ''}`;

        results.push({
          type: 'LESSON',
          id: l.id,
          title: l.title,
          subtitle: l.moduleTitle,
          levelId: l.level,
          lessonId: l.id,
          matchSnippet: snippet
        });
      }
    });

    // Search Modules
    CANONICAL_MODULES.forEach(m => {
      if (m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)) {
        results.push({
          type: 'MODULE',
          id: m.id,
          title: m.title,
          subtitle: m.levelId,
          levelId: m.levelId,
          matchSnippet: m.description
        });
      }
    });

    // Search Chapters
    CANONICAL_CHAPTERS.forEach(c => {
      if (c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)) {
        results.push({
          type: 'CHAPTER',
          id: c.id,
          title: c.title,
          subtitle: c.moduleId,
          levelId: c.levelId,
          matchSnippet: c.description
        });
      }
    });

    return results;
  }

  /**
   * Curriculum Coverage Breakdown Dashboard Data
   */
  public static getCurriculumCoverage(): CurriculumCoverageStats {
    const allLessons = this.getPublishedLessons();
    const byStatus: Record<ContentStatus, number> = {
      PLANNED: 0,
      STRUCTURED: 0,
      DRAFT: 0,
      SOURCE_GROUNDED: 0,
      REVIEWED: 0,
      PUBLISHED: 0
    };

    const byLevel: Record<CurriculumLevel, { total: number; reviewed: number; published: number; sourceGrounded: number }> = {
      LEVEL_1_FOUNDATIONS: { total: 0, reviewed: 0, published: 0, sourceGrounded: 0 },
      LEVEL_2_CIRCUITS: { total: 0, reviewed: 0, published: 0, sourceGrounded: 0 },
      LEVEL_3_ACTIVE_DEVICES: { total: 0, reviewed: 0, published: 0, sourceGrounded: 0 },
      LEVEL_4_SYSTEMS: { total: 0, reviewed: 0, published: 0, sourceGrounded: 0 }
    };

    const byModule: Record<string, { title: string; total: number; published: number; grounded: number }> = {};
    CANONICAL_MODULES.forEach(m => {
      byModule[m.id] = { title: m.title, total: 0, published: 0, grounded: 0 };
    });

    let readyCount = 0;

    allLessons.forEach(l => {
      const status: ContentStatus = l.contentStatus || 'STRUCTURED';
      byStatus[status] = (byStatus[status] || 0) + 1;

      const lvl = l.level;
      if (byLevel[lvl]) {
        byLevel[lvl].total++;
        if (status === 'REVIEWED') byLevel[lvl].reviewed++;
        if (status === 'PUBLISHED') byLevel[lvl].published++;
        if (status === 'SOURCE_GROUNDED') byLevel[lvl].sourceGrounded++;
      }

      if (l.moduleId && byModule[l.moduleId]) {
        byModule[l.moduleId].total++;
        if (status === 'REVIEWED' || status === 'PUBLISHED') byModule[l.moduleId].published++;
        if (status === 'SOURCE_GROUNDED') byModule[l.moduleId].grounded++;
      }

      if (status === 'REVIEWED' || status === 'PUBLISHED' || status === 'SOURCE_GROUNDED') {
        readyCount++;
      }
    });

    const percentageReady = allLessons.length > 0 ? Math.round((readyCount / allLessons.length) * 100) : 0;

    return {
      totalLessons: allLessons.length,
      byContentStatus: byStatus,
      byLevel,
      byModule,
      percentageReady
    };
  }
}
