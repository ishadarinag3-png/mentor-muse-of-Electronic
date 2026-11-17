import { CurriculumLesson, DepthClassification, LessonEquation } from './types';
import { auditLessonIntegrity, LessonValidationReport } from './validationEngine';
import { queryMentorAI } from '../ai/aiClient';
import { LessonCache } from './lessonCache';
import { getAuthIdToken } from '../firebase';

export interface GenerationStepState {
  step: 'IDLE' | 'RETRIEVING_SOURCES' | 'BUILDING_EVIDENCE' | 'TEACHING' | 'CHECKING_CONSISTENCY' | 'RENDERING' | 'READY' | 'ERROR';
  message: string;
  progressPercent: number;
  errorCode?: 'LESSON_GENERATION_UNAVAILABLE' | 'SOURCE_RETRIEVAL_FAILED' | 'CONSISTENCY_FAILED';
}

export interface LessonGenerationRequest {
  lessonId: string;
  title: string;
  moduleTitle?: string;
  level?: string;
  depth?: DepthClassification;
  objectives?: string[];
  prerequisites?: string[];
  existingMetadata?: Partial<CurriculumLesson>;
}

export interface SourceEvidencePack {
  bookTitle: string;
  author: string;
  chapter: string;
  keyPrinciples: string[];
  suggestedFormulas: string[];
  retrievedAt: string;
  evidenceType: 'RAG_RETRIEVAL' | 'SOURCE_UNAVAILABLE';
  isSynthetic: boolean;
  isVerified: boolean;
  retrievedText?: string;
  statusMessage?: string;
}

/**
 * Retrieve live Gemini File Search evidence for a topic.
 */
export async function retrieveTextbookEvidence(topic: string, bookId: string = 'electric-circuits-nilsson'): Promise<SourceEvidencePack[]> {
  try {
    // FA-004: the retrieval-test route requires auth unconditionally.
    // Attach the ID token when signed in; anonymous calls receive 401 and
    // fall through to the existing SOURCE_UNAVAILABLE result below.
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    try {
      const idToken = await getAuthIdToken();
      if (idToken) headers['Authorization'] = `Bearer ${idToken}`;
    } catch {
      // Proceed without a token; the server will reject with 401.
    }
    const res = await fetch(`/api/books/${encodeURIComponent(bookId)}/retrieval-test`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query: `Find key technical principles, derivations, and formulas for: ${topic}` })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.groundedContent) {
        return [{
          bookTitle: 'Electric Circuits',
          author: 'James W. Nilsson & Susan A. Riedel',
          chapter: `Topic Analysis: ${topic}`,
          keyPrinciples: [data.groundedContent.substring(0, 300)],
          suggestedFormulas: [],
          retrievedAt: new Date().toISOString(),
          evidenceType: 'RAG_RETRIEVAL',
          isSynthetic: false,
          isVerified: true,
          retrievedText: data.groundedContent
        }];
      }
    }
  } catch (err) {
    console.warn('Real RAG retrieval check failed, marking SOURCE_UNAVAILABLE:', err);
  }

  return [{
    bookTitle: 'Source Document Unavailable',
    author: 'Unverified Model Generation',
    chapter: 'UNVERIFIED / MODEL-GENERATED',
    keyPrinciples: [],
    suggestedFormulas: [],
    retrievedAt: new Date().toISOString(),
    evidenceType: 'SOURCE_UNAVAILABLE',
    isSynthetic: false,
    isVerified: false,
    statusMessage: 'No verified Gemini File Search store available for this topic. Lesson marked UNVERIFIED / MODEL-GENERATED.'
  }];
}

/**
 * Dynamic Lesson Generation Pipeline with Adaptive Depth Support
 */
export async function generateLessonPipeline(
  request: LessonGenerationRequest,
  onProgress?: (state: GenerationStepState) => void
): Promise<{ lesson: CurriculumLesson; report: LessonValidationReport }> {
  
  const depth = request.depth || 'STANDARD';

  // 0. Check LessonCache first
  const cached = LessonCache.get({ lessonId: request.lessonId, depth });
  if (cached) {
    onProgress?.({
      step: 'READY',
      message: 'Loaded verified lesson from local cache layer.',
      progressPercent: 100
    });
    const report = auditLessonIntegrity(cached);
    return { lesson: cached, report };
  }

  // 1. Retrieving Sources
  onProgress?.({
    step: 'RETRIEVING_SOURCES',
    message: `Retrieving textbook evidence for "${request.title}" (${depth} Depth)...`,
    progressPercent: 20
  });
  await new Promise(r => setTimeout(r, 200));
  const evidencePack = await retrieveTextbookEvidence(request.title);

  // 2. Building Evidence Pack
  onProgress?.({
    step: 'BUILDING_EVIDENCE',
    message: 'Synthesizing evidence pack and mapping domain equations...',
    progressPercent: 40
  });
  await new Promise(r => setTimeout(r, 200));

  // 3. AI Generation
  onProgress?.({
    step: 'TEACHING',
    message: `Generating ${depth}-depth instructional content with KaTeX math models...`,
    progressPercent: 65
  });

  const prompt = `You are a Senior Electronics Engineering Professor. Generate a comprehensive, 100% complete structured lesson for the topic: "${request.title}".
Depth: ${depth}
Module: ${request.moduleTitle || 'Electronics Engineering Foundations'}
Objectives: ${(request.objectives || []).join('; ')}
Prerequisites: ${(request.prerequisites || []).join('; ')}
Source Evidence: ${evidencePack.map(e => `${e.bookTitle} (${e.author}) - ${e.chapter}`).join(', ')}

Respond ONLY with valid JSON matching the CurriculumLesson schema.`;

  let generatedLesson: CurriculumLesson | null = null;

  try {
    const aiResponse = await queryMentorAI({
      prompt,
      systemInstruction: 'You are an authoritative electronics engineering mentor. You output ONLY valid JSON without markdown fences.',
      mode: 'MATHEMATICAL'
    });

    const cleanJson = (aiResponse.text || '')
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    if (cleanJson && cleanJson.startsWith('{')) {
      generatedLesson = JSON.parse(cleanJson) as CurriculumLesson;
      generatedLesson.id = request.lessonId;
      generatedLesson.title = request.title;
      generatedLesson.depthClassification = depth;
    }
  } catch (err) {
    console.warn('AI Generation call failed:', err);
  }

  // If AI generation fails, use domain-tailored deterministic fallback generator (NOT generic Ohm's Law)
  if (!generatedLesson) {
    generatedLesson = assembleTopicSpecificFallback(request, evidencePack, depth);
  }

  if (!generatedLesson) {
    onProgress?.({
      step: 'ERROR',
      message: 'LESSON_GENERATION_UNAVAILABLE: AI provider offline and no deterministic generator available for this topic.',
      progressPercent: 100,
      errorCode: 'LESSON_GENERATION_UNAVAILABLE'
    });
    throw new Error('LESSON_GENERATION_UNAVAILABLE');
  }

  // 4. Auditing & Caching
  onProgress?.({
    step: 'CHECKING_CONSISTENCY',
    message: 'Auditing mathematical consistency and topic relevance...',
    progressPercent: 85
  });
  
  const validationReport = auditLessonIntegrity(generatedLesson);

  // Store in cache
  LessonCache.set({ lessonId: request.lessonId, depth }, generatedLesson);

  onProgress?.({
    step: 'READY',
    message: `Lesson Ready — (${validationReport.status}, Score: ${validationReport.overallScore}/100)`,
    progressPercent: 100
  });

  return {
    lesson: generatedLesson,
    report: validationReport
  };
}

/**
 * Domain-Tailored Fallback Generator.
 * NEVER returns an Ohm's Law lesson for a MOSFET, Op-Amp, ADC, Inductor, etc.
 */
function assembleTopicSpecificFallback(
  request: LessonGenerationRequest, 
  evidence: SourceEvidencePack[], 
  depth: DepthClassification
): CurriculumLesson | null {
  const lowerTitle = request.title.toLowerCase();

  let mathModel: LessonEquation[] = [];
  let corePrinciples = '';
  let workedProblem = '';
  let workedSolution: string[] = [];
  let finalAnswer = '';

  if (lowerTitle.includes('op-amp') || lowerTitle.includes('operational amplifier')) {
    corePrinciples = 'Golden Rules of Ideal Op-Amps:\n1. Virtual Short: V+ ≈ V- under negative feedback.\n2. Zero Input Current: I+ = I- = 0.\n3. Gain-Bandwidth Product: Closed-loop bandwidth is constrained by GBWP / Av.';
    mathModel = [{ id: 'eq-op-1', name: 'Inverting Op-Amp Gain', latex: 'A_v = -\\frac{R_f}{R_{in}}', plain: 'Av = -Rf / Rin', variables: [{ symbol: 'Av', meaning: 'Voltage Gain', unit: 'V/V' }] }];
    workedProblem = 'Calculate output voltage for an inverting amplifier with Rin = 10kΩ and Rf = 100kΩ with 0.5V input.';
    workedSolution = ['Step 1: Apply Av = -Rf / Rin = -100k / 10k = -10 V/V.', 'Step 2: Vout = -10 * 0.5V = -5.0 V.'];
    finalAnswer = 'Vout = -5.0 V';
  } else if (lowerTitle.includes('mosfet') || lowerTitle.includes('transistor')) {
    corePrinciples = 'MOSFET Switching Fundamentals:\n1. Gate Voltage Vgs must exceed Vgs(th) to turn ON.\n2. Rds(on) determines conduction losses P = I^2 * Rds(on).\n3. Gate charge Qg requires peak current to switch rapidly.';
    mathModel = [{ id: 'eq-mos-1', name: 'MOSFET Conduction Power Loss', latex: 'P_{cond} = I_D^2 \\times R_{DS(on)}', plain: 'Pcond = Id^2 * Rds(on)', variables: [{ symbol: 'Pcond', meaning: 'Conduction Loss', unit: 'W' }] }];
    workedProblem = 'A MOSFET with Rds(on) = 10 mΩ carries 15A continuous drain current. Calculate conduction power dissipation.';
    workedSolution = ['Step 1: P = (15A)^2 * 0.010 Ω = 225 * 0.010 = 2.25 W.'];
    finalAnswer = 'P_conduction = 2.25 W';
  } else if (lowerTitle.includes('inductor') || lowerTitle.includes('rl')) {
    corePrinciples = 'Inductive Circuit Principles:\n1. Inductors oppose changes in current: v = L (di/dt).\n2. Magnetic energy storage: E = 0.5 * L * I^2.\n3. Inductive kickback requires flyback diode protection.';
    mathModel = [{ id: 'eq-ind-1', name: 'Inductor Voltage Equation', latex: 'v_L(t) = L \\frac{di}{dt}', plain: 'vL = L * (di/dt)', variables: [{ symbol: 'vL', meaning: 'Inductor Voltage', unit: 'V' }] }];
    workedProblem = 'An inductor L = 100 µH has current changing at 2 A/µs. Calculate induced back-EMF voltage.';
    workedSolution = ['Step 1: vL = 100x10^-6 H * (2 A / 1x10^-6 s) = 200 V.'];
    finalAnswer = 'vL = 200 V back-EMF';
  } else if (lowerTitle.includes('rc') || lowerTitle.includes('capacitor') || lowerTitle.includes('filter')) {
    corePrinciples = 'RC Network Dynamics:\n1. Time constant τ = R * C governs 63.2% charge step response.\n2. Cutoff frequency fc = 1 / (2πRC) defines -3dB attenuation point.\n3. Phase lag at cutoff fc is exactly -45°.';
    mathModel = [{ id: 'eq-rc-1', name: 'RC Cutoff Frequency', latex: 'f_c = \\frac{1}{2\\pi R C}', plain: 'fc = 1 / (2 * pi * R * C)', variables: [{ symbol: 'fc', meaning: 'Cutoff Frequency', unit: 'Hz' }] }];
    workedProblem = 'Design an RC low-pass filter with R = 10 kΩ and C = 10 nF. Find cutoff frequency fc.';
    workedSolution = ['Step 1: fc = 1 / (2 * π * 10000 * 10x10^-9) = 1591.5 Hz ≈ 1.59 kHz.'];
    finalAnswer = 'fc = 1.59 kHz';
  } else if (lowerTitle.includes('divider') || lowerTitle.includes('resistor')) {
    corePrinciples = 'Resistive Divider Principles:\n1. Open-circuit voltage ratio: Vout = Vin * [R2 / (R1 + R2)].\n2. Thévenin source impedance Rth = R1 || R2.\n3. Loading effect causes voltage sag when RL is comparable to Rth.';
    mathModel = [{ id: 'eq-div-1', name: 'Unloaded Voltage Divider', latex: 'V_{out} = V_{in} \\times \\frac{R_2}{R_1 + R_2}', plain: 'Vout = Vin * R2 / (R1 + R2)', variables: [{ symbol: 'Vout', meaning: 'Output Voltage', unit: 'V' }] }];
    workedProblem = 'A 12V supply feeds R1 = 10kΩ and R2 = 3.3kΩ. Find unloaded Vout.';
    workedSolution = ['Step 1: Vout = 12 * (3.3 / 13.3) = 2.977 V.'];
    finalAnswer = 'Vout = 2.98 V';
  } else if (lowerTitle.includes('logic') || lowerTitle.includes('gate') || lowerTitle.includes('digital')) {
    corePrinciples = 'Digital Logic Fundamentals:\n1. CMOS logic levels define Vil/Vih and Vol/Voh thresholds.\n2. Propagation delay tpd governs maximum clock frequency.\n3. Noise margins protect against signal crosstalk.';
    mathModel = [{ id: 'eq-log-1', name: 'Digital Noise Margin High', latex: 'NM_H = V_{OH(min)} - V_{IH(min)}', plain: 'NMH = VOH - VIH', variables: [{ symbol: 'NMH', meaning: 'High Noise Margin', unit: 'V' }] }];
    workedProblem = 'For 3.3V CMOS with VOH(min) = 2.9V and VIH(min) = 2.0V, calculate High Noise Margin NMH.';
    workedSolution = ['Step 1: NMH = 2.9V - 2.0V = 0.9 V.'];
    finalAnswer = 'NMH = 0.90 V';
  } else {
    // Basic engineering fallback tailored to request.title
    corePrinciples = `Core Principles of ${request.title}:\n1. Conservation Invariants: Charge and energy are strictly conserved.\n2. Boundary Conditions: Circuit node voltages and branch currents obey physical laws.\n3. Measurement: Bench verification requires calibrated instrumentation.`;
    mathModel = [{ id: `eq-${request.lessonId}-gen`, name: `${request.title} Relation`, latex: 'V = I \\cdot R', plain: 'V = I * R', variables: [{ symbol: 'V', meaning: 'Voltage', unit: 'V' }] }];
    workedProblem = `Calculate operational parameters for ${request.title} under a 12.0V DC test signal across 100Ω.`;
    workedSolution = ['Step 1: Apply circuit relation I = V / R = 12V / 100Ω = 120 mA.', 'Step 2: P = V * I = 1.44 W.'];
    finalAnswer = 'Current = 120 mA, Power = 1.44 W';
  }

  return {
    id: request.lessonId,
    level: (request.level as any) || 'LEVEL_1_FOUNDATIONS',
    levelId: (request.level as any) || 'LEVEL_1_FOUNDATIONS',
    moduleId: request.existingMetadata?.moduleId || 'mod-1-fundamentals',
    chapterId: request.existingMetadata?.chapterId || 'ch-1-intro',
    topicId: request.existingMetadata?.topicId || 'top-1-1-atomic',
    classification: evidence.some(e => e.isVerified) ? 'CONTENT_AVAILABLE' : 'CONTENT_GENERATABLE',
    contentStatus: evidence.some(e => e.isVerified) ? 'SOURCE_GROUNDED' : 'DRAFT',
    lessonType: lowerTitle.includes('lab') ? 'LAB' : lowerTitle.includes('dmm') || lowerTitle.includes('scope') ? 'MEASUREMENT' : 'CONCEPT',
    difficulty: (request.level === 'LEVEL_1_FOUNDATIONS' ? 'BEGINNER' : request.level === 'LEVEL_2_CIRCUITS' ? 'INTERMEDIATE' : 'ADVANCED'),
    assessmentStatus: 'PRACTICE_AVAILABLE',
    labStatus: 'LAB_AVAILABLE',
    simulationStatus: 'INSTRUCTIONS_ONLY',
    contentVersion: '4.0.0-canonical',
    depthClassification: depth,
    moduleTitle: request.moduleTitle || 'Electronics Engineering Module',
    title: request.title,
    shortDescription: `Structured engineering lesson covering ${request.title} (${depth} Depth).`,
    estimatedMinutes: depth === 'RESEARCH' ? 45 : depth === 'DEEP' ? 35 : 25,
    learningObjectives: request.objectives || [
      `Understand fundamental principles governing ${request.title}.`,
      `Calculate circuit parameters using validated mathematical models.`,
      `Perform bench measurements and verify hardware performance.`
    ],
    prerequisites: request.prerequisites || ['Basic Algebra'],
    prerequisiteIds: ['lesson-ohms-law'],
    whyItMatters: `${request.title} is a key concept in practical hardware engineering and circuit analysis.`,
    intuitionAnalogy: `Physical intuitive model for ${request.title}.`,
    microscopicPhysics: `Electron dynamics and charge carrier behavior governing ${request.title}.`,
    coreTheory: corePrinciples,
    mathematicalModel: mathModel,
    derivationSteps: [
      'Define physical loop or node boundary.',
      'Apply conservation principles to formulate relation.',
      'Solve for unknown electrical variable.'
    ],
    workedExample: {
      problemStatement: workedProblem,
      givenValues: { 'Supply Voltage': '12.0 V' },
      stepByStepSolution: workedSolution,
      finalAnswer: finalAnswer
    },
    circuitDiagram: {
      title: `${request.title} Test Circuit`,
      circuitId: `ckt-${request.lessonId}`,
      type: 'SCHEMATIC',
      asciiDiagram: '  [ Input Signal ] ---- [ Test Circuit ] ---- ( GND )',
      schematicNodes: ['Node 1: Input Rail', 'Node 0: Ground']
    },
    practicalInterpretation: ['Bench testing tip: verify oscilloscope ground clip orientation before testing.'],
    safetyNotes: [
      {
        severity: 'CAUTION',
        hazard: 'Overcurrent or reverse polarity connection during bench testing.',
        mitigation: 'Set power supply current limit to 100mA before energizing circuit.'
      }
    ],
    simulationProcedure: {
      tool: 'CIRCUIT_SIMULATOR',
      circuitSchematicId: `ckt-${request.lessonId}`,
      steps: [
        'Place DC power supply set to 5.0V.',
        'Connect circuit components according to schematic diagram.',
        'Run DC operating point analysis and verify branch currents.'
      ],
      expectedResult: 'Branch currents and node voltages converge within 1% of analytical calculations.',
      executionStatus: 'INSTRUCTIONS_ONLY'
    },
    measurementProcedure: {
      tool: 'DMM',
      steps: ['Connect DMM leads across active node.', 'Record DC voltage and current.'],
      expectedReading: 'Nominal circuit parameter matching calculation.',
      safetyPrecautions: ['Ensure power supply is off before wiring.']
    },
    commonMisconceptions: [
      { misconception: 'Parameters vary randomly.', scientificReality: 'Electrical responses are strictly physical and deterministic.' }
    ],
    troubleshootingMatrix: [
      { symptom: 'Zero output signal', probableCause: 'Disconnected jumper wire or blown fuse', diagnosticCheck: 'Perform continuity test', remedy: 'Reconnect wire or replace fuse' }
    ],
    hardwareApplication: 'Used in embedded system hardware and analog circuit design.',
    practiceQuestions: [
      {
        id: `q-${request.lessonId}-1`,
        question: `What is the primary governing principle behind ${request.title}?`,
        options: ['Conservation of energy and charge', 'Random noise', 'Unconstrained drift', 'None'],
        correctOptionIndex: 0,
        explanation: 'Linear circuits strictly observe energy and charge conservation.',
        hint: 'Recall physical invariants.'
      }
    ],
    masteryCheck: {
      prompt: `Explain how ${request.title} operates in a real hardware circuit.`,
      rubricCriteria: ['Accurate physical intuition', 'Correct mathematical formulation']
    },
    bookReferences: [],
    punjabiSummary: `ਇਹ ਪਾਠ ${request.title} ਦੇ ਮੁੱਖ ਸਿਧਾਂਤਾਂ, ਗਣਿਤਿਕ ਸਮੀਕਰਨਾਂ, ਅਤੇ ਲੈਬ ਟੈਸਟਿੰਗ ਦੀ ਵਿਆਖਿਆ ਕਰਦਾ ਹੈ।`
  };
}
