// src/lib/syllabus/stage0SyllabusAdapter.ts
// Reconciles the 85 detailed Stage 0 Canonical CurriculumLessons into the 26-Folder Syllabus Hierarchy
// per Sections C and E of the Master Directive.

import { CurriculumLesson } from '../curriculum/types';
import { SyllabusLessonNode, SyllabusModule, SyllabusChapter, SyllabusTopic } from './types';
import { CHAPTER_1_LESSONS } from '../curriculum/stage0/chapter1_intro';
import { CHAPTER_2_LESSONS } from '../curriculum/stage0/chapter2_quantities';
import { CHAPTER_3_LESSONS } from '../curriculum/stage0/chapter3_circuits';
import { CHAPTER_4_LESSONS } from '../curriculum/stage0/chapter4_resistors';
import { CHAPTER_5_LESSONS } from '../curriculum/stage0/chapter5_ohms_law';
import { CHAPTER_6_LESSONS } from '../curriculum/stage0/chapter6_measurement';
import { CHAPTER_7_LESSONS } from '../curriculum/stage0/chapter7_labs';

/**
 * Converts a canonical Stage 0 CurriculumLesson into an authoritative SyllabusLessonNode
 * while preserving 100% of its equations, derivations, worked examples, schematics, and Punjabi guides.
 */
export function convertCurriculumLessonToSyllabusNode(
  cl: CurriculumLesson,
  folderId: string,
  moduleId: string,
  chapterId: string,
  topicId: string,
  lessonNumber: number
): SyllabusLessonNode {
  const firstTrouble = cl.troubleshootingMatrix && cl.troubleshootingMatrix.length > 0
    ? cl.troubleshootingMatrix[0]
    : undefined;

  // FA-053: keyComponents is derived from THIS lesson's own schematic
  // explanation (diagramExplanation.keyParts — the labelled parts of the
  // lesson's own diagram), never a shared hardcoded list. 81 of the 85
  // canonical lessons carry keyParts; for the rest the field is omitted
  // (SyllabusLessonNode.keyComponents is optional and SyllabusLessonModal
  // renders the section only when the list is non-empty).
  const derivedKeyComponents = Array.from(
    new Set(
      (cl.circuitDiagram?.diagramExplanation?.keyParts || [])
        .map(part => (typeof part === 'string' ? part.trim() : ''))
        .filter(part => part.length > 0)
    )
  );

  return {
    id: cl.id,
    topicId,
    chapterId,
    moduleId,
    folderId,
    lessonNumber,
    title: cl.title,
    shortDescription: cl.shortDescription,
    status: 'PUBLISHED',
    estimatedMinutes: cl.estimatedMinutes || 25,
    prerequisites: cl.prerequisites || [],
    keyComponents: derivedKeyComponents.length > 0 ? derivedKeyComponents : undefined,
    whatIsIt: cl.formalDefinition || cl.shortDescription,
    // FA-053: the lesson's own motivation text; falls back to its own
    // simple explanation / short description — never a generic sentence
    // shared by every lesson. (All 85 canonical lessons carry at least
    // shortDescription, so the field stays populated with lesson-specific
    // text; the syllabus suite requires it non-empty.)
    whyDoWeNeedIt: cl.whyItMatters || cl.simpleExplanation || cl.shortDescription,
    physicalIntuition: cl.microscopicPhysics || cl.intuitionAnalogy,
    realWorldAnalogy: cl.intuitionAnalogy,
    realWorldApplication: cl.hardwareApplication || (cl.practicalInterpretation ? cl.practicalInterpretation.join(' ') : ''),
    safetyClassification: 'SAFE_LOW_VOLTAGE_BEGINNER',
    learningObjectives: cl.learningObjectives,
    coreTheory: cl.coreTheory,
    mathematicalModel: cl.mathematicalModel,
    derivationSteps: cl.derivationSteps,
    workedExample: cl.workedExample ? {
      problemStatement: cl.workedExample.problemStatement,
      givenValues: cl.workedExample.givenValues,
      stepByStepSolution: cl.workedExample.stepByStepSolution,
      finalAnswer: cl.workedExample.finalAnswer
    } : undefined,
    visualDiagram: cl.circuitDiagram ? {
      type: 'circuit',
      title: cl.circuitDiagram.title,
      description: cl.circuitDiagram.diagramExplanation?.whatItRepresents || cl.shortDescription,
      asciiArt: cl.circuitDiagram.asciiDiagram
    } : undefined,
    // The lesson's Visual-First visuals ride along on the node so the
    // syllabus renderer can show the same new SVG diagrams / photos as the
    // Course reader (SyllabusLessonModal prefers these over the legacy
    // ASCII in visualDiagram / buildIt.schematicAscii when present).
    curriculumVisuals: cl.visuals && cl.visuals.length > 0 ? cl.visuals : undefined,
    buildIt: {
      components: [
        { name: 'Test Circuit Elements', value: 'See Worked Example & Schematic' },
        { name: 'Digital Multimeter (DMM)', value: 'CAT II 300V Rated' }
      ],
      schematicAscii: cl.circuitDiagram?.asciiDiagram || 'Connect source, series current protection, and load per schematic.',
      wiringSteps: cl.measurementProcedure?.steps || [
        'Verify power supply is turned off before assembling connections on the breadboard.',
        'Connect ground reference (0V) first, then wire signal and supply paths.',
        'Verify continuity and absence of short-circuits before energizing.'
      ],
      powerSupply: 'Current-limited DC Bench Supply (≤ 12V DC, 100 mA limit)',
      safetyNotes: cl.measurementProcedure?.safetyPrecautions || [
        'Ensure DMM test leads are in V/Ω jack before measuring voltage.'
      ]
    },
    measureIt: cl.measurementProcedure ? {
      tool: cl.measurementProcedure.tool,
      mode: 'DC Volts / DC Current / Resistance',
      testPoints: [
        {
          point: 'Primary Circuit Test Node',
          probeConnection: 'Red probe on test node, Black probe on reference GND',
          expectedValue: cl.measurementProcedure.expectedReading
        }
      ],
      abnormalReadingNotes: firstTrouble
        ? `${firstTrouble.symptom}: ${firstTrouble.probableCause}. Check: ${firstTrouble.diagnosticCheck}`
        : 'If reading is 0V or OL, verify power rail and probe jack connections.'
    } : undefined,
    troubleshootIt: firstTrouble ? {
      symptom: firstTrouble.symptom,
      possibleCauses: [firstTrouble.probableCause],
      diagnosticSteps: [firstTrouble.diagnosticCheck],
      fix: firstTrouble.remedy,
      steps: [
        {
          stepNumber: 1,
          checkDescription: firstTrouble.diagnosticCheck,
          yesNext: firstTrouble.remedy,
          noNext: 'Inspect breadboard row continuity and power supply current limit.'
        }
      ]
    } : undefined,
    goDeeper: {
      level1Simple: cl.intuitionAnalogy,
      level2Engineering: cl.formalDefinition || cl.shortDescription,
      level3Physics: cl.microscopicPhysics,
      level4Math: cl.mathematicalModel && cl.mathematicalModel.length > 0
        ? `${cl.mathematicalModel[0].name}: ${cl.mathematicalModel[0].plain} (${cl.mathematicalModel[0].workedSubstitution || ''})`
        : cl.coreTheory,
      level5Research: (cl.practicalInterpretation && cl.practicalInterpretation.length > 0)
        ? cl.practicalInterpretation.join(' ')
        : cl.hardwareApplication
    },
    punjabiGuide: {
      technicalTerm: cl.title,
      simpleEnglish: cl.shortDescription,
      punjabiText: cl.punjabiSummary || 'ਇਹ ਇਲੈਕਟ੍ਰਾਨਿਕਸ ਇੰਜੀਨੀਅਰਿੰਗ ਦਾ ਮਹੱਤਵਪੂਰਨ ਸਿਧਾਂਤ ਹੈ।',
      practicalExample: cl.hardwareApplication || 'ਪ੍ਰੈਕਟੀਕਲ ਸਰਕਟ ਡਿਜ਼ਾਈਨ ਅਤੇ ਟੈਸਟਿੰਗ ਵਿੱਚ ਵਰਤੋਂ।',
      technicalInterpretation: cl.practiceQuestions?.[0]?.punjabiExplanation || cl.punjabiSummary || ''
    },
    relatedBooks: (cl.bookReferences || []).map(b => ({
      bookId: b.bookId,
      title: b.bookTitle,
      author: b.author,
      relevanceNote: `${b.chapter} — ${b.sectionTitle || ''}`,
      isVerified: true,
      verificationStatus: 'VERIFIED'
    })),
    practiceQuestions: (cl.practiceQuestions || []).map((q, idx) => ({
      id: q.id || `${cl.id}-q-${idx + 1}`,
      question: q.question,
      options: q.options,
      correctIndex: q.correctOptionIndex,
      explanation: q.explanation,
      difficulty: idx === 0 ? 'EASY' : idx === 1 ? 'MEDIUM' : 'HARD'
    })),
    oneLineRevisionNote: cl.formalDefinition || cl.shortDescription,
    connectedCurriculumLessonId: cl.id
  };
}

function buildTopicFromLessons(
  folderId: string,
  moduleId: string,
  chapterId: string,
  topicId: string,
  topicNumber: number,
  title: string,
  description: string,
  lessons: CurriculumLesson[]
): SyllabusTopic {
  return {
    id: topicId,
    chapterId,
    moduleId,
    folderId,
    topicNumber,
    title,
    description,
    lessons: lessons.map((l, idx) =>
      convertCurriculumLessonToSyllabusNode(l, folderId, moduleId, chapterId, topicId, idx + 1)
    )
  };
}

/**
 * Generates additional multi-lesson Modules for Folder 01 (Electronics Foundations)
 * from Stage 0 Chapter 1 (13 lessons), Chapter 2 (24 lessons), and Chapter 5 (4 lessons).
 */
export function getFolder01Stage0Modules(): SyllabusModule[] {
  const folderId = 'folder-01-foundations';

  // Module 4: Atomic Physics, Charge, Fields & Materials (13 lessons from Chapter 1)
  const mod4Id = 'mod-01-04-atomic-fields-materials';
  const ch4_1Id = 'ch-01-04-01-atomic-charge-coulomb';
  const ch4_2Id = 'ch-01-04-02-conductors-insulators-semis';

  const mod4: SyllabusModule = {
    id: mod4Id,
    folderId,
    moduleNumber: 4,
    title: 'Atomic Structure, Electrostatic Fields & Electronic Materials',
    description: 'Complete 13-lesson foundational progression from subatomic charge quantization and Coulomb’s Law to conductors, insulators, and intrinsic semiconductors.',
    chapters: [
      {
        id: ch4_1Id,
        moduleId: mod4Id,
        folderId,
        chapterNumber: 1,
        title: 'Charge, Coulomb Force, Electric Fields & Potential Energy',
        description: 'Rigorous electrostatic physics bridging point charges to macroscopic circuit voltage.',
        topics: [
          buildTopicFromLessons(
            folderId,
            mod4Id,
            ch4_1Id,
            'top-01-04-01-01-charge-coulomb',
            1,
            'Electricity, Atomic Structure, Charge Quantization & Coulomb’s Law',
            'First-principles derivation of electric charge and electrostatic force.',
            CHAPTER_1_LESSONS.slice(0, 4)
          ),
          buildTopicFromLessons(
            folderId,
            mod4Id,
            ch4_1Id,
            'top-01-04-01-02-fields-potential',
            2,
            'Electric Fields, Potential Energy & Potential Difference',
            'Vector electric fields, line integrals, and energy per unit charge.',
            CHAPTER_1_LESSONS.slice(4, 7)
          )
        ]
      },
      {
        id: ch4_2Id,
        moduleId: mod4Id,
        folderId,
        chapterNumber: 2,
        title: 'Conductors, Insulators, Semiconductors & Band Structure',
        description: 'Why copper conducts, why glass insulates, and how valence bands govern electronics.',
        topics: [
          buildTopicFromLessons(
            folderId,
            mod4Id,
            ch4_2Id,
            'top-01-04-02-01-materials-bands',
            1,
            'Conductors, Dielectric Breakdown, Semiconductors & Valence Bands',
            'Microscopic carrier concentrations, bandgaps, and circuit bridge.',
            CHAPTER_1_LESSONS.slice(7, 13)
          )
        ]
      }
    ]
  };

  // Module 5: Core Electrical Quantities, Drift Velocity, Resistivity & SI Units (24 lessons from Chapter 2)
  const mod5Id = 'mod-01-05-quantities-resistivity-units';
  const ch5_1Id = 'ch-01-05-01-current-drift-emf-power';
  const ch5_2Id = 'ch-01-05-02-resistivity-temperature-units';

  const mod5: SyllabusModule = {
    id: mod5Id,
    folderId,
    moduleNumber: 5,
    title: 'Carrier Drift, EMF, Joule Power, Resistivity & Dimensional Analysis',
    description: 'Complete 24-lesson sequence covering current density, drift velocity vs wave propagation, EMF, resistivity, temperature coefficients, and SI engineering notation.',
    chapters: [
      {
        id: ch5_1Id,
        moduleId: mod5Id,
        folderId,
        chapterNumber: 1,
        title: 'Current Density, Drift Velocity, EMF & Electrical Power',
        description: 'From microscopic Drude electron drift to macroscopic Joule heating.',
        topics: [
          buildTopicFromLessons(
            folderId,
            mod5Id,
            ch5_1Id,
            'top-01-05-01-01-current-drift-density',
            1,
            'Charge Conservation, Drift Velocity & Current Density',
            'Deriving I = n·A·q·v_d and distinguishing drift speed from signal speed.',
            CHAPTER_2_LESSONS.slice(0, 6)
          ),
          buildTopicFromLessons(
            folderId,
            mod5Id,
            ch5_1Id,
            'top-01-05-01-02-emf-energy-joule',
            2,
            'Potential Difference, Electromotive Force (EMF) & Joule Heating',
            'Ideal vs real sources, energy transfer, and thermal dissipation.',
            CHAPTER_2_LESSONS.slice(6, 12)
          )
        ]
      },
      {
        id: ch5_2Id,
        moduleId: mod5Id,
        folderId,
        chapterNumber: 2,
        title: 'Resistivity, Temperature Effects & SI Dimensional Analysis',
        description: 'Material resistivity ρ, conductance G, thermal α coefficients, and engineering prefixes.',
        topics: [
          buildTopicFromLessons(
            folderId,
            mod5Id,
            ch5_2Id,
            'top-01-05-02-01-resistivity-temp',
            1,
            'Physical Resistance, Resistivity, Conductance & Temperature Coefficient',
            'Calculating R = ρL/A and thermal resistance drift RTDs/thermistors.',
            CHAPTER_2_LESSONS.slice(12, 17)
          ),
          buildTopicFromLessons(
            folderId,
            mod5Id,
            ch5_2Id,
            'top-01-05-02-02-si-units-synthesis',
            2,
            'SI Units, Engineering Prefixes, Dimensional Analysis & Estimation',
            'Preventing unit-scaling errors and performing Fermi circuit checks.',
            CHAPTER_2_LESSONS.slice(17, 24)
          )
        ]
      }
    ]
  };

  // Module 6: Deep Ohm's Law & Non-Linear V-I Characteristics (4 lessons from Chapter 5)
  const mod6Id = 'mod-01-06-ohms-law-vi-curves';
  const ch6_1Id = 'ch-01-06-01-ohmic-nonohmic-analysis';
  const mod6: SyllabusModule = {
    id: mod6Id,
    folderId,
    moduleNumber: 6,
    title: 'Microscopic Ohm’s Law, V-I Slopes & Non-Ohmic Devices',
    description: 'Constitutive material linearity, conductance slopes, and non-linear semiconductor V-I curves.',
    chapters: [
      {
        id: ch6_1Id,
        moduleId: mod6Id,
        folderId,
        chapterNumber: 1,
        title: 'Ohmic Linearity, Dynamic Resistance & Power Hyperbolas',
        description: 'Complete 4-lesson analytical treatment of Ohm’s Law and V-I plane trajectories.',
        topics: [
          buildTopicFromLessons(
            folderId,
            mod6Id,
            ch6_1Id,
            'top-01-06-01-01-ohms-vi-characteristics',
            1,
            'Constitutive Ohm’s Law, V-I Curves & Maximum Power Ratings',
            'Microscopic J = σE derivation, static vs dynamic resistance, and safe operating limits.',
            CHAPTER_5_LESSONS
          )
        ]
      }
    ]
  };

  return [mod4, mod5, mod6];
}

/**
 * Generates additional multi-lesson Modules for Folder 02 (Basic Components)
 * from Stage 0 Chapter 4 (8 lessons on Resistor construction, SMD codes, tolerances, networks).
 */
export function getFolder02Stage0Modules(): SyllabusModule[] {
  const folderId = 'folder-02-basic-components';
  const mod4Id = 'mod-02-04-resistor-engineering';
  const ch4_1Id = 'ch-02-04-01-resistor-types-codes-derating';
  const ch4_2Id = 'ch-02-04-02-resistor-networks-nonideal';

  return [
    {
      id: mod4Id,
      folderId,
      moduleNumber: 4,
      title: 'Resistor Construction, EIA Codes, Thermal Derating & Parasitics',
      description: 'Complete 8-lesson module covering carbon/metal/wirewound construction, color bands, SMD markings, E-series tolerances, power derating curves, and high-frequency parasitics.',
      chapters: [
        {
          id: ch4_1Id,
          moduleId: mod4Id,
          folderId,
          chapterNumber: 1,
          title: 'Resistor Families, Color Codes, SMD Markings & Power Derating',
          description: 'Selecting real-world resistors using EIA-96 codes and ambient thermal derating.',
          topics: [
            buildTopicFromLessons(
              folderId,
              mod4Id,
              ch4_1Id,
              'top-02-04-01-01-resistor-construction-codes',
              1,
              'Resistor Roles, Material Construction, Color Bands & EIA-96 SMD Codes',
              'Thin-film vs thick-film vs wirewound, 4/5/6-band decoding, and SMD packages.',
              CHAPTER_4_LESSONS.slice(0, 5)
            )
          ]
        },
        {
          id: ch4_2Id,
          moduleId: mod4Id,
          folderId,
          chapterNumber: 2,
          title: 'Series/Parallel Combinations, Variable Potentiometers & Non-Idealities',
          description: 'Johnson-Nyquist thermal noise, parasitic inductance, and precision dividers.',
          topics: [
            buildTopicFromLessons(
              folderId,
              mod4Id,
              ch4_2Id,
              'top-02-04-02-01-resistor-combinations-parasitics',
              1,
              'Series/Parallel Networks, Potentiometers, Rheostats & Parasitic Inductance',
              'Equivalent resistance proofs, current sharing, and high-frequency resistor models.',
              CHAPTER_4_LESSONS.slice(5, 8)
            )
          ]
        }
      ]
    }
  ];
}

/**
 * Generates additional multi-lesson Modules for Folder 03 (Circuit Analysis)
 * from Stage 0 Chapter 3 (24 lessons covering Nodes, Loops, KCL, KVL, Superposition, Thevenin, Norton, Bridge).
 */
export function getFolder03Stage0Modules(): SyllabusModule[] {
  const folderId = 'folder-03-circuit-analysis';
  const mod2Id = 'mod-03-02-network-topology-kirchhoff';
  const mod3Id = 'mod-03-03-network-theorems-bridges';

  const ch2_1Id = 'ch-03-02-01-topology-series-parallel';
  const ch2_2Id = 'ch-03-02-02-kcl-kvl-power-balance';
  const ch3_1Id = 'ch-03-03-01-superposition-thevenin-norton';
  const ch3_2Id = 'ch-03-03-02-max-power-bridges-faults';

  return [
    {
      id: mod2Id,
      folderId,
      moduleNumber: 2,
      title: 'Graph Topology, Series/Parallel Reduction & Kirchhoff’s Laws',
      description: 'Complete 16-lesson analytical sequence from nodes, branches, and meshes to KCL, KVL, Tellegen’s power balance, and loaded voltage dividers.',
      chapters: [
        {
          id: ch2_1Id,
          moduleId: mod2Id,
          folderId,
          chapterNumber: 1,
          title: 'Circuit Topology, Schematics, Series/Parallel & Division Rules',
          description: 'Graph definitions of nodes/branches/loops and exact voltage/current divider derivations.',
          topics: [
            buildTopicFromLessons(
              folderId,
              mod2Id,
              ch2_1Id,
              'top-03-02-01-01-nodes-loops-reduction',
              1,
              'Nodes, Branches, Loops, Series/Parallel Reduction & Divider Rules',
              'Systematic network simplification and current/voltage division formulas.',
              CHAPTER_3_LESSONS.slice(0, 8)
            )
          ]
        },
        {
          id: ch2_2Id,
          moduleId: mod2Id,
          folderId,
          chapterNumber: 2,
          title: 'Kirchhoff’s Laws (KCL & KVL), Power Balance & Real Wire Parasitics',
          description: 'Solving multi-loop networks, open/short circuit limits, and loaded dividers.',
          topics: [
            buildTopicFromLessons(
              folderId,
              mod2Id,
              ch2_2Id,
              'top-03-02-02-01-kcl-kvl-loaded-dividers',
              1,
              'KCL, KVL, Power Conservation, Open/Short Faults & Loaded Dividers',
              'Simultaneous loop/node equations and output impedance sag analysis.',
              CHAPTER_3_LESSONS.slice(8, 16)
            )
          ]
        }
      ]
    },
    {
      id: mod3Id,
      folderId,
      moduleNumber: 3,
      title: 'Network Theorems: Superposition, Thévenin, Norton & Wheatstone Bridges',
      description: 'Complete 8-lesson sequence covering source transformations, linearity, Thévenin/Norton equivalents, maximum power transfer, Delta-Wye, and bridge instrumentation.',
      chapters: [
        {
          id: ch3_1Id,
          moduleId: mod3Id,
          folderId,
          chapterNumber: 1,
          title: 'Source Transformations, Superposition, Thévenin & Norton Equivalents',
          description: 'Reducing complex linear networks to a single equivalent source and impedance.',
          topics: [
            buildTopicFromLessons(
              folderId,
              mod3Id,
              ch3_1Id,
              'top-03-03-01-01-thevenin-norton-superposition',
              1,
              'Source Transformation, Superposition, Thévenin & Norton Theorems',
              'Step-by-step independent-source deactivation, the test-source method for circuits with dependent sources, and open-circuit/short-circuit impedance extraction.',
              CHAPTER_3_LESSONS.slice(16, 20)
            )
          ]
        },
        {
          id: ch3_2Id,
          moduleId: mod3Id,
          folderId,
          chapterNumber: 2,
          title: 'Maximum Power Transfer, Delta-Wye (Δ-Y) & Wheatstone Bridge Networks',
          description: 'Impedance matching efficiency trade-offs, star-mesh conversion, and null-balance sensing.',
          topics: [
            buildTopicFromLessons(
              folderId,
              mod3Id,
              ch3_2Id,
              'top-03-03-02-01-max-power-delta-wye-bridge',
              1,
              'Max Power Transfer Theorem, Δ-Y Transformations, Bridges & Fault Diagnosis',
              'Derivative proof of R_L = R_th, bridge sensitivity, and systematic fault isolation.',
              CHAPTER_3_LESSONS.slice(20, 24)
            )
          ]
        }
      ]
    }
  ];
}

/**
 * Generates additional multi-lesson Modules for Folder 17 (Instrumentation & Measurement)
 * from Stage 0 Chapter 6 (5 lessons on DMM internal architecture, burden voltage, 4-wire Kelvin, scope triggering).
 */
export function getFolder17Stage0Modules(): SyllabusModule[] {
  const folderId = 'folder-17-instrumentation-measurement';
  const mod2Id = 'mod-17-02-dmm-oscilloscope-metrology';
  const ch2_1Id = 'ch-17-02-01-dmm-loading-burden-errors';

  return [
    {
      id: mod2Id,
      folderId,
      moduleNumber: 2,
      title: 'DMM Internal Architecture, Burden Voltage, Loading Errors & Metrology',
      description: 'Complete 5-lesson instrumentation sequence covering dual-slope ADCs, voltmeter loading, ammeter burden voltage, in-circuit resistance traps, and uncertainty budgets.',
      chapters: [
        {
          id: ch2_1Id,
          moduleId: mod2Id,
          folderId,
          chapterNumber: 1,
          title: 'Multimeter Architecture, Instrument Loading & Oscilloscope Fundamentals',
          description: 'Quantifying and eliminating measurement perturbation in precision circuits.',
          topics: [
            buildTopicFromLessons(
              folderId,
              mod2Id,
              ch2_1Id,
              'top-17-02-01-01-dmm-loading-metrology',
              1,
              'DMM Dual-Slope ADC, Voltmeter Loading, Ammeter Burden & Scope Triggering',
              'Exact error formulas for finite instrument impedance and CAT safety ratings.',
              CHAPTER_6_LESSONS
            )
          ]
        }
      ]
    }
  ];
}

/**
 * Generates additional multi-lesson Modules for Folder 26 (Laboratory Manuals & Workbenches)
 * from Stage 0 Chapter 7 (3 comprehensive empirical laboratory manuals with regression & fault trees).
 */
export function getFolder26Stage0Modules(): SyllabusModule[] {
  const folderId = 'folder-26-lab-manuals-workbenches';
  const mod2Id = 'mod-26-02-precision-bench-lab-protocols';
  const ch2_1Id = 'ch-26-02-01-empirical-verification-labs';

  return [
    {
      id: mod2Id,
      folderId,
      moduleNumber: 2,
      title: 'Empirical Bench Protocols: Regression, KCL/KVL Verification & Fault Isolation',
      description: 'Complete 3-lesson laboratory manual sequence with least-squares V-I regression, multi-node KCL/KVL error budgets, and live fault troubleshooting.',
      chapters: [
        {
          id: ch2_1Id,
          moduleId: mod2Id,
          folderId,
          chapterNumber: 1,
          title: 'Quantitative Laboratory Verification & Systematic Troubleshooting',
          description: 'Step-by-step bench procedures, uncertainty tables, and diagnostic workflows.',
          topics: [
            buildTopicFromLessons(
              folderId,
              mod2Id,
              ch2_1Id,
              'top-26-02-01-01-empirical-lab-manuals',
              1,
              'Ohm’s Law Least-Squares Lab, Divider Loading Lab, KCL/KVL Lab & Fault Isolation',
              'Reproducible bench experiments with statistical R² goodness-of-fit verification.',
              CHAPTER_7_LESSONS
            )
          ]
        }
      ]
    }
  ];
}
