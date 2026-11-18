// src/lib/syllabus/data/folders06to10.ts
import { SyllabusFolder } from '../types';

export const FOLDERS_06_TO_10: SyllabusFolder[] = [
  // ==========================================
  // 06 ANALOG FILTERS & SIGNAL PROCESSING
  // ==========================================
  {
    id: 'folder-06-filters-signals',
    folderNumber: 6,
    folderCode: '06',
    title: 'Analog Filters & Signal Processing',
    description: 'Passive RC/RL/RLC networks, active Sallen-Key topologies, Butterworth, Chebyshev & Bessel alignments, state-variable filters, and frequency-domain Bode plots.',
    level: 'LEVEL 2 — CORE ELECTRONICS',
    levelNumber: 2,
    iconName: 'Filter',
    estimatedHours: 35,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components', '05 Operational Amplifiers'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components', 'folder-05-operational-amplifiers'],
    relatedComponents: ['Op-Amps (TL072, NE5532)', 'Film Capacitors', 'Precision Resistors'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 5: Active Filters & Oscillators',
        isVerified: true
      },
      {
        bookId: 'learning-the-art-of-electronics',
        title: 'Learning the Art of Electronics',
        author: 'Thomas C. Hayes & Paul Horowitz',
        relevanceNote: 'Class 9: Active Filters and Frequency Response',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'rc_cutoff_freq', name: 'Filter Cutoff Frequency (fc = 1 / 2πRC)', equation: 'fc = 1 / (2 * pi * R * C)', description: 'Calculate -3dB corner frequency' },
      { formulaId: 'cap_reactance', name: 'Capacitive Reactance (Xc = 1 / 2πfC)', equation: 'Xc = 1 / (2 * pi * f * C)', description: 'Determine impedance at test frequency' }
    ],
    workbenchPresets: [
      { presetId: 'rc-filter-bode', name: 'RC Low-Pass Filter Bode Plot', category: 'AC & Frequency', description: 'Simulate amplitude attenuation (-20 dB/dec) and phase shift across frequency' }
    ],
    labs: [
      {
        id: 'lab-06-active-lowpass',
        folderId: 'folder-06-filters-signals',
        title: 'Lab 6.1: 2nd-Order Sallen-Key Active Low-Pass Filter Bode Measurement',
        objective: 'Construct a 1 kHz 2nd-order Butterworth low-pass filter using a TL072 op-amp, sweep frequency from 100 Hz to 100 kHz, and plot attenuation.',
        equipment: ['Function Generator', '2-Channel Oscilloscope', 'Breadboard'],
        components: ['TL072 Dual Op-Amp', '2x 11.3 kΩ 1% resistors (E96)', '1x 10 nF film cap', '1x 20 nF film cap (or 2x 10nF parallel)'],
        safetyWarnings: ['Keep input test signal amplitude within ±5V to avoid op-amp saturation clipping.'],
        procedureSteps: [
          '1. Build 2nd-order Sallen-Key low-pass filter with fc = 1.0 kHz.',
          '2. Apply 1.0 Vpp sine wave on Channel 1 from function generator.',
          '3. Connect Channel 2 of oscilloscope to op-amp output.',
          '4. Measure output at 100 Hz (should be 1.0 Vpp, 0 dB), 1 kHz (should be 0.707 Vpp, -3 dB), and 10 kHz (should drop to 0.01 Vpp, -40 dB).'
        ],
        expectedObservations: 'Steep roll-off of -40 dB per decade above 1 kHz with completely flat passband (Butterworth response).',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-06-audio-subwoofer-crossover',
        folderId: 'folder-06-filters-signals',
        title: 'Project 6: Active Linkwitz-Riley 4th-Order 24dB/octave Subwoofer Crossover',
        level: 'Core Electronics',
        description: 'Build a high-performance stereo active crossover splitting full-range audio at 80 Hz into subwoofer (low-pass) and satellite (high-pass) outputs with flat summed acoustic response.',
        specifications: ['Cutoff frequency: 80 Hz (-6dB point for Linkwitz-Riley)', 'Roll-off: 24 dB/octave (4th order)', 'Total Harmonic Distortion: < 0.005%'],
        schematicConcept: 'Cascaded 2nd-order Sallen-Key stages with unity-gain buffers and high-input-impedance summing.',
        billOfMaterials: ['2x NE5532 low-noise dual audio op-amps', 'Matched 1% metal film resistors', 'Polypropylene film capacitors'],
        status: 'AVAILABLE',
        estimatedHours: 6
      }
    ],
    modules: [
      {
        id: 'mod-06-01-lowpass-bode',
        folderId: 'folder-06-filters-signals',
        moduleNumber: 1,
        title: 'Passive & Active Low-Pass Filters',
        description: 'Understand cutoff frequencies, decibel roll-offs, and why active filters outperform passive filters.',
        chapters: [
          {
            id: 'ch-06-01-01-rc-filters',
            moduleId: 'mod-06-01-lowpass-bode',
            folderId: 'folder-06-filters-signals',
            chapterNumber: 1,
            title: 'RC Filters and Frequency Attenuation',
            description: 'From simple RC voltage dividers to active op-amp filters.',
            topics: [
              {
                id: 'top-06-01-01-01-cutoff-topic',
                chapterId: 'ch-06-01-01-rc-filters',
                moduleId: 'mod-06-01-lowpass-bode',
                folderId: 'folder-06-filters-signals',
                topicNumber: 1,
                title: 'Cutoff Frequency and Bode Attenuation',
                description: 'Understand the -3dB point and roll-off slopes.',
                lessons: [
                  {
                    id: 'lesson-06-rc-filter-practical',
                    topicId: 'top-06-01-01-01-cutoff-topic',
                    chapterId: 'ch-06-01-01-rc-filters',
                    moduleId: 'mod-06-01-lowpass-bode',
                    folderId: 'folder-06-filters-signals',
                    lessonNumber: 1,
                    title: 'Eliminating High-Frequency Noise with an RC Low-Pass Filter',
                    shortDescription: 'How a simple resistor and capacitor act as a frequency-dependent voltage divider to silence electrical hiss and interference.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 25,
                    prerequisites: ['02 Basic Components', '03 Circuit Analysis'],
                    keyComponents: ['1 kΩ Resistor', '100 nF Capacitor', 'Oscilloscope'],
                    whatIsIt: 'A low-pass filter passes low-frequency signals without attenuation while blocking or attenuating high-frequency signals and noise.',
                    whyDoWeNeedIt: 'Real electronics are full of high-frequency noise from radio broadcasts, switching power supplies, and digital clock edges. Filters remove noise before it corrupts sensitive analog sensors or audio.',
                    physicalIntuition: 'Think of a heavy suspension shock absorber on a car: gentle road swells pass right through, but rapid cobblestone vibrations are absorbed.',
                    realWorldAnalogy: 'A window screen: lets gentle fresh air (low frequencies) through, but blocks bugs (high-frequency noise).',
                    realWorldApplication: 'Anti-aliasing filters before ADC converters, audio tone controls, smoothing PWM outputs into analog DC voltages.',
                    calculatorRef: {
                      formulaId: 'rc_cutoff_freq',
                      name: 'RC Cutoff Frequency',
                      equation: 'fc = 1 / (2πRC)',
                      description: 'Calculate -3dB frequency point.'
                    },
                    workbenchRef: {
                      presetId: 'rc-filter-bode',
                      name: 'RC Low-Pass Filter Bode Plot',
                      category: 'AC & Frequency',
                      description: 'Simulate amplitude loss and phase shift.'
                    },
                    visualDiagram: {
                      type: 'waveform',
                      title: 'Frequency-Dependent Voltage Division',
                      description: 'At low frequencies, capacitor reactance Xc is huge (no attenuation). At high frequencies, Xc drops to near zero, shorting noise to ground.',
                      asciiArt: `  Vin (Low Freq + High Freq Noise) ---[ R = 1 kΩ ]---+---> Vout (Clean Low Freq)
                                                     |
                                                [ C = 100 nF ]
                                                     |
                                                   (GND)
  fc = 1 / (2 * π * 1000 * 100e-9) = 1.59 kHz.
  At 1.59 kHz, output is down by -3 dB (70.7% amplitude, 45° phase lag).`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f06-v-rc-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'RC low-pass filter: R, C and the output node',
                        caption: 'The lesson’s bench filter drawn properly: the signal passes through R = 1.6 kΩ to the output node, and C = 100 nF shunts that node to GND. The divider is frequency-dependent because Xc = 1/(2πfC) falls as frequency rises — at low frequencies Xc is huge and almost nothing is lost, at high frequencies Xc collapses and the noise is shorted to ground. At fc ≈ 1.0 kHz, Xc ≈ R and the output is 0.707 Vpp of the 1.0 Vpp input, lagging by −45°.',
                        primary: true,
                        diagramId: 'syl-f06-d-rc-lowpass'
                      },
                      {
                        id: 'syl-f06-v-rc-bode',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'The Bode plot: magnitude and phase against frequency',
                        caption: 'The same filter seen in the frequency domain. Magnitude stays at 0 dB until fc ≈ 1.0 kHz, passes the −3 dB point there (0.707 Vpp), then falls at −20 dB/decade to 0.10 Vpp (−20 dB) at 10 kHz; phase slides from ≈ 0° through exactly −45° at fc toward the −90° asymptote, reaching ≈ −84.3° at 10 kHz. The three marked points on each curve are the lesson’s Measure It readings — the curves between them are the lesson’s own formulas, |H| = 1/√(1 + (f/fc)²) and θ = −arctan(f/fc), plotted.',
                        diagramId: 'syl-f06-p-rc-bode'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'R Resistor', value: '1.6 kΩ 1%' },
                        { name: 'C Film Capacitor', value: '100 nF' },
                        { name: 'Signal Generator & Scope', value: 'Test Bench' }
                      ],
                      schematicAscii: `  SigGen (+) ---[ 1.6 kΩ ]---+--- Scope Ch2 (+)
                             |
                         [ 100 nF ]
                             |
  SigGen (-) --------------- GND --- Scope Ch2 (-)`,
                      wiringSteps: [
                        'Connect 1.6 kΩ resistor from signal generator output to breadboard node.',
                        'Connect 100 nF capacitor from that node to GND rail.',
                        'Set generator to 1.0 Vpp sine wave at 100 Hz: observe 1.0 Vpp on scope.',
                        'Increase generator frequency to 1.0 kHz: observe output drop to 0.7 Vpp.',
                        'Increase to 10 kHz: output drops to 0.1 Vpp (-20 dB)!'
                      ],
                      powerSupply: 'Function Generator 1 Vpp',
                      safetyNotes: ['Do not exceed capacitor DC working voltage rating (typically 50V).']
                    },
                    measureIt: {
                      tool: 'Oscilloscope',
                      mode: 'AC Dual-Channel',
                      testPoints: [
                        { point: 'Input vs Output at 100 Hz', probeConnection: 'Ch1 on Input, Ch2 on Output', expectedValue: 'Ch2 = 1.00 Vpp, Phase delay ≈ 0°' },
                        { point: 'Input vs Output at 1 kHz (fc)', probeConnection: 'Ch1 on Input, Ch2 on Output', expectedValue: 'Ch2 = 0.707 Vpp, Phase delay = -45°' },
                        { point: 'Input vs Output at 10 kHz', probeConnection: 'Ch1 on Input, Ch2 on Output', expectedValue: 'Ch2 = 0.10 Vpp, Phase delay ≈ -84.3°' }
                      ],
                      abnormalReadingNotes: 'If high-frequency signal is not attenuated, check that capacitor is firmly seated in breadboard ground.'
                    },
                    troubleshootIt: {
                      symptom: 'Filter output sags or distorts heavily when connected to the next circuit stage',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the next stage load resistance RL much larger than R (RL > 10 * R)?', yesNext: 'Proceed to step 2', noNext: 'Add an op-amp voltage follower buffer after the passive RC filter (Active Filter)' },
                        { stepNumber: 2, checkDescription: 'Is the capacitor a ceramic type exhibiting piezo microphonics or voltage coefficient capacitance drop?', yesNext: 'Replace with a stable C0G/NP0 ceramic or polypropylene film capacitor', noNext: 'Verify input signal amplitude is not saturating the source' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'A filter blocks high pitch sounds or electrical noise and lets low pitch or DC power pass cleanly.',
                      level2Engineering: 'Decibel primer (dB is used throughout this folder, so it is defined here, at its first use): the decibel compares two powers, dB = 10·log₁₀(P₂/P₁). For voltages (or currents) measured across equal impedances this becomes dB = 20·log₁₀(V₂/V₁). Key anchors: −3 dB means half the power, which is 0.707× the amplitude (voltage); 0 dB means no change (ratio 1); −20 dB means 0.1× the amplitude. A single filter pole rolls off at −20 dB/decade (the amplitude falls 10× for every 10× rise in frequency past fc), so a two-pole filter rolls off at −40 dB/decade. Transfer function H(s) = 1 / (1 + sRC). Corner frequency ω0 = 1/RC, fc = 1 / (2πRC). Roll-off slope for single-pole filter is -20 dB/decade (-6 dB/octave). Phase shift is θ(f) = -arctan(f/fc).',
                      level3Physics: 'Capacitive reactance Xc = 1 / (ωC) stems from displacement current across the dielectric. At higher frequencies, charges alternate so rapidly that internal polarization never saturates, allowing displacement current to flow with minimal opposition.',
                      level4Math: '|H(jω)| = 1 / sqrt(1 + (ω/ω0)²). At ω = ω0, |H| = 1 / sqrt(2) ≈ 0.7071 (-3.01 dB). Group delay τ_g = -dθ/dω = RC / (1 + (ωRC)²).',
                      level5Research: 'Active continuous-time OTA-C (Gm-C) filters integrated in sub-micron CMOS eliminate physical inductors entirely, achieving multi-megahertz tunable intermediate-frequency filtering for 5G wireless transceivers.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Low-Pass Filter (ਲੋ-ਪਾਸ ਫਿਲਟਰ)',
                      simpleEnglish: 'A circuit that lets low frequencies pass and blocks high-frequency noise.',
                      punjabiText: 'ਲੋ-ਪਾਸ ਫਿਲਟਰ (Low-Pass Filter) ਬਿਜਲੀ ਦੇ ਸਿਗਨਲ ਵਿੱਚੋਂ ਬੇਲੋੜਾ ਰੌਲਾ (Noise) ਅਤੇ ਸੀਟੀਆਂ ਕੱਢਣ ਲਈ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ। ਇਹ ਘੱਟ ਫ੍ਰੀਕੁਐਂਸੀ ਵਾਲੇ ਅਸਲੀ ਸਿਗਨਲ ਨੂੰ ਲੰਘਣ ਦਿੰਦਾ ਹੈ ਅਤੇ ਤੇਜ਼ ਸ਼ੋਰ ਨੂੰ ਜ਼ਮੀਨ (Ground) ਵਿੱਚ ਵਹਾ ਦਿੰਦਾ ਹੈ।',
                      practicalExample: 'ਸਬਵੂਫਰ (Subwoofer) ਵਿੱਚ ਸਿਰਫ਼ ਬਾਸ (Bass) ਦੀਆਂ ਭਾਰੀਆਂ ਆਵਾਜ਼ਾਂ ਭੇਜਣਾ ਅਤੇ ਪਤਲੀਆਂ ਆਵਾਜ਼ਾਂ ਨੂੰ ਰੋਕਣਾ।',
                      technicalInterpretation: 'ਕੱਟ-ਆਫ ਫ੍ਰੀਕੁਐਂਸੀ fc = 1 / (2πRC) ਉਹ ਨੁਕਤਾ ਹੈ ਜਿੱਥੇ ਸਿਗਨਲ ਦੀ ਤਾਕਤ ਅੱਧੀ (-3 dB) ਰਹਿ ਜਾਂਦੀ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-filter-1',
                        question: 'If you need a low-pass filter with a cutoff frequency of approximately 1 kHz using a 100 nF capacitor, what resistor value is required?',
                        options: [
                          '10 kΩ',
                          '1.59 kΩ',
                          '330 Ω',
                          '4.7 kΩ'
                        ],
                        correctIndex: 1,
                        explanation: 'R = 1 / (2 * π * fc * C) = 1 / (2 * 3.14159 * 1000 * 100e-9) ≈ 1591 Ω = 1.59 kΩ (standard 1.6 kΩ).',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'RC low-pass filter passes low frequencies and rolls off high frequencies at -20 dB/decade above fc = 1 / 2πRC.'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'mod-06-02-active-sallen-key',
        folderId: 'folder-06-filters-signals',
        moduleNumber: 2,
        title: 'Active Filter Topologies: 2nd-Order Sallen-Key & Multiple-Feedback',
        description: 'Design steep -40 dB/decade filters using op-amps without bulky inductors.',
        chapters: [
          {
            id: 'ch-06-02-01-sallen-key-topology',
            moduleId: 'mod-06-02-active-sallen-key',
            folderId: 'folder-06-filters-signals',
            chapterNumber: 1,
            title: '2nd-Order Sallen-Key Active Low-Pass Filter',
            description: 'Butterworth maximal flatness, Q factor, resonance peaking, and component selection.',
            topics: [
              {
                id: 'top-06-02-01-01-sallen-topic',
                chapterId: 'ch-06-02-01-sallen-key-topology',
                moduleId: 'mod-06-02-active-sallen-key',
                folderId: 'folder-06-filters-signals',
                topicNumber: 1,
                title: 'Sallen-Key Filter Design & Q-Damping',
                description: 'Build a unity-gain Butterworth filter that blocks high-frequency noise with double the slope of a passive filter.',
                lessons: [
                  {
                    id: 'lesson-06-sallen-key-active',
                    topicId: 'top-06-02-01-01-sallen-topic',
                    chapterId: 'ch-06-02-01-sallen-key-topology',
                    moduleId: 'mod-06-02-active-sallen-key',
                    folderId: 'folder-06-filters-signals',
                    lessonNumber: 1,
                    title: 'The Sallen-Key Active Filter: Achieving Sharp Roll-off Without Inductors',
                    shortDescription: 'Build a 2nd-order active low-pass filter with -40 dB/decade roll-off using an op-amp, two resistors, and two capacitors.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 35,
                    prerequisites: ['05 Operational Amplifiers', '06 Analog Filters & Signal Processing'],
                    keyComponents: ['TL072 / NE5532 Dual Op-Amp', 'Resistors (11.3 kΩ 1% E96)', 'Film Capacitors (10 nF, 20 nF)'],
                    whatIsIt: 'A Sallen-Key filter is an active filter topology that uses an op-amp configured as a unity-gain buffer to implement a 2nd-order (two-pole) transfer function with -40 dB per decade roll-off slope.',
                    whyDoWeNeedIt: 'Cascading two passive RC filters causes the second stage to heavily load the first stage, rounding off the knee and causing early signal loss. An active filter buffers the signal and uses positive feedback bootstrap capacitance to maintain a razor-flat passband.',
                    physicalIntuition: 'Think of a double-chamber sound muffler: the first chamber absorbs the shockwave, and the active acoustic baffle prevents reflection back into the input pipe.',
                    realWorldAnalogy: 'A dual-stage water purification filter where a booster pump between the stages prevents water pressure from dropping to a trickle.',
                    realWorldApplication: 'Anti-aliasing low-pass filters before analog-to-digital converters in digital oscilloscopes and high-resolution audio interfaces.',
                    deepPunjabi: {
                      technicalTerm: '2nd-Order Sallen-Key Active Filter (ਦੂਜੇ ਦਰਜੇ ਦਾ ਸੈਲਨ-ਕੀ ਐਕਟਿਵ ਫਿਲਟਰ)',
                      simpleEnglish: 'A circuit using an op-amp that cuts out unwanted high-frequency noise twice as fast as a simple resistor-capacitor circuit.',
                      punjabiExplanation: 'ਪੈਸਿਵ RC ਫਿਲਟਰ ਸਿਰਫ -20 dB/decade ਦੀ ਦਰ ਨਾਲ ਸ਼ੋਰ ਘਟਾਉਂਦੇ ਹਨ, ਜੋ ਕਿ ਉੱਚ-ਗੁਣਵੱਤਾ ਵਾਲੇ ਆਡੀਓ ਜਾਂ ADC ਸੈਂਸਰਾਂ ਲਈ ਕਾਫੀ ਨਹੀਂ ਹੁੰਦਾ। Sallen-Key ਸਰਕਟ ਇੱਕ ਆਪ-ਐਂਪ (ਜਿਵੇਂ TL072) ਅਤੇ ਦੋ ਕੈਪੇਸਿਟਰਾਂ ਦੀ ਮਦਦ ਨਾਲ -40 dB/decade ਦੀ ਤੇਜ਼ ਢਲਾਣ (sharp roll-off) ਬਣਾਉਂਦਾ ਹੈ। ਇਹ ਬਿਨਾਂ ਕਿਸੇ ਭਾਰੇ ਇੰਡਕਟਰ ਦੇ ਪਾਸਬੈਂਡ ਨੂੰ ਬਿਲਕੁਲ ਸਪਾਟ (flat) ਰੱਖਦਾ ਹੈ।',
                      practicalMetaphor: 'ਦੋਹਰੀ ਛਾਣਣੀ ਵਾਂਗ, ਜਿੱਥੇ ਵੱਡੇ ਅਤੇ ਛੋਟੇ ਦੋਵੇਂ ਅਣਚਾਹੇ ਕਣ ਇੱਕੋ ਵਾਰ ਵਿੱਚ ਪੂਰੀ ਤਰ੍ਹਾਂ ਰੋਕ ਦਿੱਤੇ ਜਾਂਦੇ ਹਨ।'
                    },
                    calculatorRef: {
                      formulaId: 'sallen_key_cutoff',
                      name: 'Sallen-Key Cutoff (fc = 1 / (2π√(R1 R2 C1 C2)))',
                      equation: 'fc = 1 / (2 * pi * sqrt(R1 * R2 * C1 * C2))',
                      description: 'Calculate corner frequency for 2nd order active filter.'
                    },
                    workbenchRef: {
                      presetId: 'sallen-key-lowpass',
                      name: 'Sallen-Key 2nd-Order Active Filter',
                      category: 'Active Filters',
                      description: 'Simulate Butterworth flat passband, 90° phase shift at cutoff, and -40 dB/decade attenuation.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Unity-Gain 2nd-Order Sallen-Key Low-Pass Filter',
                      description: 'C1 bootstraps high frequencies from output back to node between R1 and R2; C2 grounds high frequencies from (+) input.',
                      asciiArt: `                               +---------[ C1 = 20 nF ]---------+
                               |                                |
  Vin ---[ R1 = 11.3 kΩ ]---+----+---[ R2 = 11.3 kΩ ]----+----> (+) |
                          |                             |   \\   |
                          |                        [ C2 = 10 nF] >--+---> Vout (fc ≈ 996 Hz ≈ 1.0 kHz)
                          |                             |   /
                          |                           (GND)(-)
                          |                                 |
                          +---------------------------------+ (Unity Gain Feedback)
  Butterworth response (Q = 0.707): Flat response up to 1 kHz, then steep -40 dB/dec roll-off.`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f06-v-sallen-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Sallen-Key low-pass: R1, R2, C1, C2 and the TL072 buffer',
                        caption: 'The lesson’s filter drawn properly: Vin reaches Pin 3 (+) of the TL072 through R1 = R2 = 11.3 kΩ, C2 = 10 nF shunts Pin 3 to GND, and C1 = 20 nF returns from the R1–R2 node (node A) to the output — the bootstrap that keeps the passband flat near fc. Pin 1 is tied straight back to Pin 2, so the op-amp is a unity-gain buffer: the second RC stage can no longer load the first, the failure of two cascaded passive filters. With C1 = 2 × C2 the alignment is Butterworth (Q = 0.707) at fc ≈ 996 Hz ≈ 1.0 kHz.',
                        primary: true,
                        diagramId: 'syl-f06-d-sallen-key'
                      },
                      {
                        id: 'syl-f06-v-sallen-bode',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Two poles vs one: the Bode comparison',
                        caption: 'Why the second pole matters, on the lesson’s own numbers: the Sallen-Key and the previous lesson’s RC filter agree at 100 Hz (1.00 Vpp) and at fc = 1.0 kHz (0.707 Vpp, −3 dB) — but one decade higher the RC still passes 0.10 Vpp (−20 dB) while the Sallen-Key passes only 0.010 Vpp (−40 dB), ten times less noise, because its magnitude falls at −40 dB/decade. Its phase at fc is exactly −90°, −45° from each pole.',
                        diagramId: 'syl-f06-p-sallen-bode'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Dual Low-Noise Op-Amp', value: 'TL072 or OPA2134' },
                        { name: 'R1, R2 Resistors', value: '11.3 kΩ 1% Metal Film (E96)' },
                        { name: 'C1 Capacitor', value: '20 nF (two 10 nF in parallel)' },
                        { name: 'C2 Capacitor', value: '10 nF Film' },
                        { name: 'Power Decoupling Caps', value: '2x 100 nF Ceramic' }
                      ],
                      schematicAscii: `  Vin ---[ 11.3k ]---+---[ 11.3k ]---+--- (+) Pin 3
                   |             |
                 [ C1 ]        [ C2 ]
                   |             |
                 Vout           GND`,
                      wiringSteps: [
                        'Power TL072 with ±12V dual supply (Pin 8 to +12V, Pin 4 to -12V). Decouple each power pin to GND with 100 nF ceramic capacitor.',
                        'Connect Pin 1 (Output) directly to Pin 2 (Inverting Input -) for unity gain buffer configuration.',
                        'Connect R1 (11.3 kΩ) from signal source to central node.',
                        'Connect R2 (11.3 kΩ) from central node to Pin 3 (Non-inverting Input +).',
                        'Connect C2 (10 nF) from Pin 3 to GND.',
                        'Connect C1 (20 nF) from central node to Pin 1 (Output).',
                        'Apply 1.0 Vpp sine wave: observe flat output up to 1 kHz, 0.707 Vpp at 1.0 kHz, and only 0.01 Vpp at 10 kHz!'
                      ],
                      powerSupply: 'Dual Supply ±12V DC',
                      safetyNotes: ['Never use unbuffered single-supply without generating a virtual ground reference at Vcc/2.']
                    },
                    measureIt: {
                      tool: 'Oscilloscope & Function Generator',
                      mode: 'Frequency Sweep 100 Hz to 20 kHz',
                      testPoints: [
                        { point: 'Passband Output (100 Hz)', probeConnection: 'Ch1 on Vin, Ch2 on Vout', expectedValue: '1.00 Vpp (0 dB gain, 0° phase)' },
                        { point: 'Cutoff Frequency (1.0 kHz)', probeConnection: 'Ch1 on Vin, Ch2 on Vout', expectedValue: '0.707 Vpp (-3.0 dB, exactly -90° phase shift)' },
                        { point: 'Stopband Output (10 kHz)', probeConnection: 'Ch1 on Vin, Ch2 on Vout', expectedValue: '0.010 Vpp (-40 dB, exactly 1/100th of input signal!)' }
                      ],
                      abnormalReadingNotes: 'If there is a massive resonant peak (> 1.5 Vpp) near 1 kHz, C1 is too large relative to C2 (Q factor > 1.0).'
                    },
                    troubleshootIt: {
                      symptom: 'Circuit oscillates continuously at high frequency without any input signal',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Are power decoupling capacitors (100 nF) placed right against Pins 4 and 8 of the op-amp?', yesNext: 'Proceed to step 2', noNext: 'Install bypass capacitors directly at IC power pins' },
                        { stepNumber: 2, checkDescription: 'Is op-amp unity-gain stable? (e.g., TL072 is unity-gain stable, but uncompensated op-amps like NE5534 require external compensation)', yesNext: 'Verify feedback connection goes from Pin 1 to Pin 2', noNext: 'Replace with unity-gain stable op-amp' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'An active filter uses a computer chip to filter out noise twice as steeply as a regular resistor and capacitor.',
                      level2Engineering: 'For Butterworth alignment (Q = 1/√2 ≈ 0.7071), choose equal resistors R1 = R2 = R and set C1 = 2 × C2. The cutoff frequency is fc = 1 / (2π R √(C1 C2)) = 1 / (2√2 π R C2). Design for fc = 1.0 kHz with C1 = 20 nF and C2 = 10 nF: R = 1 / (2π·fc·√(C1C2)) = 11.25 kΩ → fit 11.3 kΩ E96 (1%), giving fc ≈ 996 Hz ≈ 1.0 kHz. The transfer function is H(s) = ω0² / (s² + (ω0/Q)s + ω0²).',
                      level3Physics: 'Positive feedback via C1 injects an in-phase charge back into the R1-R2 node as frequency nears cutoff, canceling the signal loss that typically rounds off a passive filter knee.',
                      level4Math: 'Damping factor ζ = 1 / (2Q). The phase response is φ(ω) = -arctan[ (ω/ω0) / (Q * (1 - (ω/ω0)²)) ]. At ω = ω0, the phase shift is exactly -90° regardless of Q.',
                      level5Research: 'Continuous-time OTA-C (Operational Transconductance Amplifier-Capacitor) and Gm-C filters replace physical resistors with voltage-tuned MOS differential transconductors, allowing dynamic software tuning of cutoff frequencies across decades in monolithic RF transceivers.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Sallen-Key Filter (ਸੈਲਨ-ਕੀ ਫਿਲਟਰ)',
                      simpleEnglish: 'A clean active filter circuit for removing electrical noise.',
                      punjabiText: 'ਸੈਲਨ-ਕੀ ਸਰਕਟ ਐਨਾਲਾਗ ਸਿਗਨਲ ਪ੍ਰੋਸੈਸਿੰਗ ਵਿੱਚ ਬਹੁਤ ਮਸ਼ਹੂਰ ਹੈ। ਇਸ ਵਿੱਚ ਇੱਕ ਆਪ-ਐਂਪ ਬਫਰ ਵਜੋਂ ਕੰਮ ਕਰਦਾ ਹੈ। ਜਦੋਂ ਸਿਗਨਲ ਦੀ ਫ੍ਰੀਕੁਐਂਸੀ ਕੱਟ-ਆਫ (ਜਿਵੇਂ 1 kHz) ਤੋਂ ਉੱਪਰ ਜਾਂਦੀ ਹੈ, ਤਾਂ ਇਹ ਸਿਗਨਲ ਨੂੰ ਹਰ 10 ਗੁਣਾ ਫ੍ਰੀਕੁਐਂਸੀ ਵਧਣ ਤੇ 100 ਗੁਣਾ ਕਮਜ਼ੋਰ ਕਰ ਦਿੰਦਾ ਹੈ (-40 dB/decade)।',
                      practicalExample: 'ਸਬਵੂਫਰ (Subwoofer) ਐਂਪਲੀਫਾਇਰ ਵਿੱਚ ਸਿਰਫ ਬਾਸ (Bass) ਰੱਖਣ ਅਤੇ ਉੱਚੀ ਆਵਾਜ਼ (Treble) ਨੂੰ ਪੂਰੀ ਤਰ੍ਹਾਂ ਕੱਟਣ ਲਈ।',
                      technicalInterpretation: 'R1=R2 ਅਤੇ C1=2*C2 ਰੱਖਣ ਨਾਲ ਬਟਰਵਰਥ (Butterworth) ਰਿਸਪਾਂਸ ਮਿਲਦਾ ਹੈ ਜੋ ਬਿਨਾਂ ਕਿਸੇ ਰਿਪਲ ਦੇ ਬਿਲਕੁਲ ਸਮਤਲ ਹੁੰਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-sallen-1',
                        question: 'What is the attenuation roll-off rate in the stopband for a 2nd-order Sallen-Key low-pass filter?',
                        options: [
                          '-6 dB/octave (-20 dB/decade)',
                          '-12 dB/octave (-40 dB/decade)',
                          '-18 dB/octave (-60 dB/decade)',
                          '-24 dB/octave (-80 dB/decade)'
                        ],
                        correctIndex: 1,
                        explanation: 'Each reactive pole provides -20 dB/decade (-6 dB/octave) of attenuation. A 2nd-order filter has two poles, producing a -40 dB/decade (-12 dB/octave) slope.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'A 2nd-order Sallen-Key filter provides -40 dB/decade roll-off with flat Butterworth passband when C1 = 2 × C2.'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // 07 DIGITAL ELECTRONICS
  // ==========================================
  {
    id: 'folder-07-digital-electronics',
    folderNumber: 7,
    folderCode: '07',
    title: 'Digital Electronics',
    description: 'Binary logic levels, Boolean algebra, logic gates (AND, OR, NOT, NAND, NOR, XOR), Karnaugh map minimization, flip-flops, registers, counters, finite state machines (FSMs), and timing hazards.',
    level: 'LEVEL 2 — CORE ELECTRONICS',
    levelNumber: 2,
    iconName: 'Binary',
    estimatedHours: 40,
    prerequisites: ['01 Electronics Foundations'],
    prerequisiteFolderIds: ['folder-01-foundations'],
    relatedComponents: ['74HC00 Quad NAND', '74HC08 Quad AND', '74HC04 Hex Inverter', '74HC74 Dual D-Flip-Flop', '74HC595 Shift Register'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 10: Digital Logic & Chapter 11: Logic Interfacing',
        isVerified: true
      },
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 12: Digital Electronics (Gates, Flip-Flops, Counters, Displays)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'propagation_delay', name: 'Digital Timing Budget', equation: 'T_clock >= T_cq + T_comb + T_setup', description: 'Calculates maximum reliable clock frequency' }
    ],
    workbenchPresets: [
      { presetId: 'ohms-law-analyzer', name: 'Logic Level Voltage Analyzer', category: 'DC Analysis', description: 'Evaluate TTL (0.8V / 2.0V) and CMOS (1.5V / 3.5V) noise margins' }
    ],
    labs: [
      {
        id: 'lab-07-logic-gates',
        folderId: 'folder-07-digital-electronics',
        title: 'Lab 7.1: Building Truth Tables & Debounced Pushbutton Logic',
        objective: 'Wire a 74HC00 quad NAND gate IC on a breadboard, verify De Morgan’s laws, and construct an SR latch to eliminate mechanical switch bounce.',
        equipment: ['5V DC Supply', 'Breadboard', 'Logic Probe or DMM', 'Pushbuttons', 'LEDs'],
        components: ['74HC00 Quad 2-Input NAND IC', '2x Momentary tactile switches', '2x 10 kΩ pull-up resistors', '2x 330 Ω LED resistors', '2x 5mm LEDs'],
        safetyWarnings: ['CMOS ICs (74HC series) are sensitive to Electrostatic Discharge (ESD). Touch a grounded metal surface before handling.'],
        procedureSteps: [
          '1. Connect Pin 14 of 74HC00 to +5V and Pin 7 to GND.',
          '2. Connect two inputs (Pins 1 & 2) to pushbuttons with 10 kΩ pull-ups.',
          '3. Connect Pin 3 (Output) to an LED with a 330 Ω series resistor.',
          '4. Verify NAND truth table: output is LOW only when BOTH inputs are HIGH.'
        ],
        expectedObservations: 'LED is ON for 00, 01, 10 inputs and turns OFF only when both buttons are pressed simultaneously (11 input).',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-07-digital-dice',
        folderId: 'folder-07-digital-electronics',
        title: 'Project 7: Electronic Pseudo-Random 1-to-6 Digital Die',
        level: 'Core Electronics',
        description: 'Build an electronic dice circuit using a 555 astable high-frequency clock generator, a 74HC393 dual binary counter, and 74HC00 decoding logic driving a 7-LED dice pattern.',
        specifications: ['Displays numbers 1 through 6 on 7 LEDs in genuine dice layout', 'Rapid clock pulse (>10 kHz) ensures unbiased randomness on button release', 'Powered by a 9V battery with a 5V 78L05 regulator'],
        schematicConcept: '555 timer oscillator -> 74HC393 mod-6 counter -> Diode-matrix / logic decoder -> 7 LED driver array.',
        billOfMaterials: ['NE555 timer', '74HC393 binary counter IC', '74HC08 AND gate IC', '7x 5mm Red LEDs', 'Tactile switch'],
        status: 'AVAILABLE',
        estimatedHours: 5
      }
    ],
    modules: [
      {
        id: 'mod-07-01-logic-gates',
        folderId: 'folder-07-digital-electronics',
        moduleNumber: 1,
        title: 'Binary Logic, Gates & CMOS Voltage Levels',
        description: 'Understand high and low logic levels, noise margins, and the fundamental building blocks of computation.',
        chapters: [
          {
            id: 'ch-07-01-01-gate-fundamentals',
            moduleId: 'mod-07-01-logic-gates',
            folderId: 'folder-07-digital-electronics',
            chapterNumber: 1,
            title: 'Logic Gates and Truth Tables',
            description: 'AND, OR, NOT, NAND, NOR, XOR gates and CMOS transistor implementations.',
            topics: [
              {
                id: 'top-07-01-01-01-cmos-levels',
                chapterId: 'ch-07-01-01-gate-fundamentals',
                moduleId: 'mod-07-01-logic-gates',
                folderId: 'folder-07-digital-electronics',
                topicNumber: 1,
                title: 'Digital Logic Levels & Floating Inputs',
                description: 'Why floating digital inputs cause catastrophic oscillation and power draw.',
                lessons: [
                  {
                    id: 'lesson-07-floating-inputs',
                    topicId: 'top-07-01-01-01-cmos-levels',
                    chapterId: 'ch-07-01-01-gate-fundamentals',
                    moduleId: 'mod-07-01-logic-gates',
                    folderId: 'folder-07-digital-electronics',
                    lessonNumber: 1,
                    title: 'The Danger of Floating Inputs in Digital Circuits',
                    shortDescription: 'Why an unconnected digital pin is never "zero", why it oscillates randomly, and how pull-up and pull-down resistors enforce definite states.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 25,
                    prerequisites: ['01 Electronics Foundations'],
                    keyComponents: ['74HC04 Hex Inverter', '10kΩ Resistor', 'LED', 'Tactile Switch'],
                    whatIsIt: 'A floating input is an input pin of a logic gate or microcontroller that is not connected to either a high voltage or ground.',
                    whyDoWeNeedIt: 'CMOS gate inputs have near-infinite resistance (~10¹² Ω). A floating pin acts like an antenna, picking up static electricity and 60 Hz mains hum, causing the chip to switch wildly and overheat.',
                    physicalIntuition: 'Imagine a light switch balanced on a knife-edge: the slightest vibration or air breeze flips it unpredictably.',
                    realWorldAnalogy: 'A car left in neutral on a slope without a handbrake: it rolls unpredictably at the slightest nudge.',
                    realWorldApplication: 'Every microcontroller button input requires an internal or external pull-up/pull-down resistor.',
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Pull-Up Resistor Providing a Solid HIGH State',
                      description: 'When the switch is open, the 10 kΩ pull-up ties the input solidly to +5V. When pressed, the switch pulls the input cleanly to GND (0V).',
                      asciiArt: `  (+ 5V Supply) ----------[ 10 kΩ Pull-Up Resistor ]----+
                                                        |
  (Pushbutton Switch) -----/  --------------------------+-----> [ Logic Gate Input Pin ]
                           |
                         (GND)
  Switch OPEN:  Input = +5V (Logic HIGH). Current = 0 µA.
  Switch CLOSED: Input = 0V (Logic LOW). Current = 5V / 10k = 0.5 mA.`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f07-v-floating-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Pull-up resistor: holding the input at a defined level',
                        caption: 'The lesson’s bench circuit drawn properly: the 10 kΩ pull-up ties Pin 1 of the 74HC04 to +5 V, the pushbutton pulls Pin 1 to GND when pressed, and Pin 2 drives the green LED through 330 Ω. Switch open, Pin 1 sits at 5.00 V (HIGH) and the pull-up carries 0 µA; switch closed, Pin 1 is 0.00 V (LOW) and the resistor carries 5 V / 10 kΩ = 0.5 mA — so the LED is solidly OFF, then solidly ON.',
                        primary: true,
                        diagramId: 'syl-f07-d-floating-pullup'
                      },
                      {
                        id: 'syl-f07-v-floating-wander',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Floating vs held: the pin voltage wanders, then it cannot',
                        caption: 'What the Measure It section reports, drawn: with nothing connected, Pin 1 drifts erratically between 1.2 V and 3.5 V — inside the forbidden zone between VIL = 1.35 V and VIH = 3.15 V (the lesson’s 74HC thresholds quoted at 4.5 V), passing the ≈ 2.5 V mid-rail where both transistors conduct and shoot-through current heats the chip. With the pull-up fitted, the same pin shows only the two measured levels: 5.00 V rock-solid HIGH and 0.00 V rock-solid LOW.',
                        diagramId: 'syl-f07-p-floating-wander'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: '74HC04 or 74HC14 Inverter IC', value: 'DIP-14' },
                        { name: 'Pull-Up Resistor', value: '10 kΩ 1/4W' },
                        { name: 'LED Indicator', value: '5mm Green' },
                        { name: 'Current Limiter Resistor', value: '330 Ω' }
                      ],
                      schematicAscii: `  (+5V) ---[ 10k ]---+--- [ Pin 1 Inverter Input ]
                     |
                 [Switch]    [ Pin 2 Output ] ---[ 330Ω ]--->|--- (GND)
                     |                                       (LED)
                   (GND)`,
                      wiringSteps: [
                        'Power 74HC04: Pin 14 to +5V, Pin 7 to GND.',
                        'Connect Pin 2 (Output) to LED anode; cathode through 330 Ω to GND.',
                        'Leave Pin 1 (Input) completely disconnected: touch your finger near it and watch the LED flicker erratically!',
                        'Now add a 10 kΩ resistor from Pin 1 to +5V: the LED turns solidly OFF.',
                        'Add a tactile switch from Pin 1 to GND: pressing the switch turns the LED solidly ON.'
                      ],
                      powerSupply: '5V DC Regulated Supply',
                      safetyNotes: ['Never connect unused CMOS inputs to nothing! Tie all unused input pins on logic ICs directly to Vcc or GND.']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'DC Volts',
                      testPoints: [
                        { point: 'Floating Input Pin', probeConnection: 'Red on Pin 1, Black on GND', expectedValue: 'Erratic drift between 1.2V and 3.5V' },
                        { point: 'With 10k Pull-Up (Switch Open)', probeConnection: 'Red on Pin 1, Black on GND', expectedValue: '5.00 V (Rock-solid HIGH)' },
                        { point: 'With Switch Closed', probeConnection: 'Red on Pin 1, Black on GND', expectedValue: '0.00 V (Rock-solid LOW)' }
                      ],
                      abnormalReadingNotes: 'If voltage sits at ~2.5V (mid-rail), both internal PMOS and NMOS transistors are partially on, conducting a shoot-through current that will burn the IC!'
                    },
                    troubleshootIt: {
                      symptom: 'Logic gate IC gets scorching hot despite driving only one small LED',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Are any of the unused gate inputs (e.g. gates 2, 3, 4, 5, 6 in a hex inverter) floating with no connection?', yesNext: 'Tie every unused input pin directly to Vcc or GND immediately', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Is supply voltage within the recommended operating range (2.0V to 6.0V for 74HC)?', yesNext: 'Check for output short circuit to power or ground', noNext: 'Adjust power supply to 5.0V' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'An unconnected digital pin acts like an antenna picking up static electricity. A pull-up resistor holds it safely at 5V until you press a button.',
                      level2Engineering: 'CMOS inputs feature high input impedance (> 10¹² Ω) with input capacitance C_in ≈ 3 pF to 5 pF. In the linear region (V_in ≈ Vcc/2), both upper P-channel and lower N-channel MOSFETs conduct simultaneously, causing shoot-through (crowbar) current up to dozens of milliamps per gate.',
                      level3Physics: 'The gate dielectric is a nanometer-thin layer of silicon dioxide (SiO2). Ambient electric field displacement charges accumulate on the isolated gate capacitance, creating an uncontrolled electric field in the channel that induces erratic inversion.',
                      level4Math: 'Noise margins: High-level noise margin NM_H = V_OH(min) - V_IH(min). Low-level noise margin NM_L = V_IL(max) - V_OL(max). For 74HC at 4.5V: V_IH = 3.15V, V_IL = 1.35V. Those thresholds are quoted at 4.5 V; on this lesson’s 5 V bench they scale with supply (0.7/0.3 × Vcc), giving V_IH ≈ 3.5V and V_IL ≈ 1.5V. A floating input floats directly into the forbidden undefined zone (1.35V to 3.15V).',
                      level5Research: 'In sub-10nm FinFET and GAA (Gate-All-Around) nanosheet processors operating at Vdd = 0.7V, static subthreshold leakage currents through inactive gates represent over 30% of total chip power, demanding power gating via sleep transistors.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Floating Input & Pull-Up Resistor (ਫਲੋਟਿੰਗ ਇਨਪੁਟ ਅਤੇ ਪੁੱਲ-ਅੱਪ ਰੇਜ਼ਿਸਟਰ)',
                      simpleEnglish: 'Why digital pins must never be left unconnected, and how pull-up resistors fix it.',
                      punjabiText: 'ਡਿਜੀਟਲ ਸਰਕਟਾਂ ਵਿੱਚ ਜੇਕਰ ਕੋਈ ਪਿੰਨ ਖਾਲੀ (Floating) ਛੱਡ ਦਿੱਤੀ ਜਾਵੇ, ਤਾਂ ਉਹ ਐਂਟੀਨਾ ਵਾਂਗ ਹਵਾ ਵਿੱਚੋਂ ਬਿਜਲਈ ਤਰੰਗਾਂ ਫੜ ਕੇ ਪਾਗਲਾਂ ਵਾਂਗ 0 ਅਤੇ 1 ਬਦਲਣ ਲੱਗ ਜਾਂਦੀ ਹੈ ਅਤੇ ਚਿੱਪ ਗਰਮ ਹੋ ਕੇ ਸੜ ਸਕਦੀ ਹੈ। ਪੁੱਲ-ਅੱਪ ਰੇਜ਼ਿਸਟਰ (Pull-Up Resistor) ਉਸਨੂੰ ਪੱਕੇ ਤੌਰ ਤੇ 5V ਨਾਲ ਜੋੜ ਕੇ ਰੱਖਦਾ ਹੈ।',
                      practicalExample: 'ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਘੰਟੀ ਦਾ ਬਟਨ ਨਹੀਂ ਦਬਾਉਂਦੇ, ਪੁੱਲ-ਅੱਪ ਰੇਜ਼ਿਸਟਰ ਸਿਗਨਲ ਨੂੰ ਹਾਈ (High) ਰੱਖਦਾ ਹੈ। ਬਟਨ ਦਬਾਉਣ ਤੇ ਉਹ ਜ਼ਮੀਨ (GND) ਨਾਲ ਜੁੜ ਕੇ ਲੋਅ (Low) ਹੁੰਦਾ ਹੈ।',
                      technicalInterpretation: 'ਬਿਨਾਂ ਵਰਤੋਂ ਵਾਲੀਆਂ ਸਾਰੀਆਂ ਡਿਜੀਟਲ ਇਨਪੁਟ ਪਿੰਨਾਂ ਨੂੰ ਹਮੇਸ਼ਾ Vcc ਜਾਂ GND ਨਾਲ ਜੋੜਨਾ ਜ਼ਰੂਰੀ ਹੈ ਤਾਂ ਜੋ ਸ਼ੂਟ-ਥਰੂ ਕਰੰਟ (Shoot-through current) ਨਾ ਵਗੇ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-dig-1',
                        question: 'What happens inside a CMOS inverter gate when its input is left floating at mid-rail voltage (Vcc / 2)?',
                        options: [
                          'The gate goes into low-power sleep mode.',
                          'Both PMOS and NMOS transistors conduct simultaneously, causing high supply current and thermal heating.',
                          'The output locks at exactly 0.0V forever.',
                          'The internal fuse blows immediately.'
                        ],
                        correctIndex: 1,
                        explanation: 'At Vcc/2, the input voltage is high enough to turn on the bottom NMOS and low enough to turn on the top PMOS, creating a low-resistance path directly between Vcc and GND (shoot-through current).',
                        difficulty: 'HARD'
                      }
                    ],
                    oneLineRevisionNote: 'Never leave CMOS inputs floating: always use pull-up or pull-down resistors to prevent erratic oscillation and shoot-through overheating.'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'mod-07-02-sequential-logic',
        folderId: 'folder-07-digital-electronics',
        moduleNumber: 2,
        title: 'Sequential Logic: Latches, Flip-Flops & Contact Debouncing',
        description: 'Understand feedback in digital circuits, bistable memory elements, and eliminating mechanical contact bounce.',
        chapters: [
          {
            id: 'ch-07-02-01-latches-debouncing',
            moduleId: 'mod-07-02-sequential-logic',
            folderId: 'folder-07-digital-electronics',
            chapterNumber: 1,
            title: 'Bistable Latches & Switch Debouncing',
            description: 'Why mechanical switches bounce, and how cross-coupled NAND gates create clean single-pulse triggers.',
            topics: [
              {
                id: 'top-07-02-01-01-debounce-topic',
                chapterId: 'ch-07-02-01-latches-debouncing',
                moduleId: 'mod-07-02-sequential-logic',
                folderId: 'folder-07-digital-electronics',
                topicNumber: 1,
                title: 'Cross-Coupled NAND SR Latch Debouncer',
                description: 'Solve erratic digital counter triggers caused by mechanical switch bounce.',
                lessons: [
                  {
                    id: 'lesson-07-sr-latch-debounce',
                    topicId: 'top-07-02-01-01-debounce-topic',
                    chapterId: 'ch-07-02-01-latches-debouncing',
                    moduleId: 'mod-07-02-sequential-logic',
                    folderId: 'folder-07-digital-electronics',
                    lessonNumber: 1,
                    title: 'Switch Debouncing with an SR Latch: Eliminating Contact Bounce',
                    shortDescription: 'Why pressing a physical button can register as 10 to 30 clicks on a digital counter, and how a cross-coupled NAND latch locks the state cleanly on the first touch.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['07 Digital Electronics'],
                    keyComponents: ['74HC00 Quad NAND IC', 'SPDT Toggle Switch', '2x 10kΩ Resistors', 'Oscilloscope or Counter'],
                    whatIsIt: 'A Set-Reset (SR) latch is a fundamental bistable memory element constructed from two cross-coupled NAND or NOR gates. When connected to a single-pole double-throw (SPDT) switch, it produces a mathematically clean, bounce-free digital transition.',
                    whyDoWeNeedIt: 'When mechanical metal contacts collide, they bounce like a dropped ping-pong ball for 5 to 20 milliseconds, creating tens of microsecond voltage spikes. Digital microcontrollers and counters run at megahertz speeds and will count every single bounce as an intentional user click.',
                    physicalIntuition: 'Think of a spring-loaded ratcheting wrench: as soon as the tooth clicks over the first notch, it cannot slip backwards no matter how much the handle rattles.',
                    realWorldAnalogy: 'A judge hitting a gavel: the first impact decides the verdict; any subsequent vibration of the wood does not overturn the decision.',
                    realWorldApplication: 'Industrial machine emergency stop buttons, arcade buttons, mechanical rotary encoders, and precision hardware triggers.',
                    deepPunjabi: {
                      technicalTerm: 'Switch Debouncing using SR Latch (SR ਲੈਚ ਰਾਹੀਂ ਸਵਿੱਚ ਡੀਬਾਊਂਸਿੰਗ)',
                      simpleEnglish: 'Stopping mechanical buttons from creating multiple false clicks in digital circuits.',
                      punjabiExplanation: 'ਜਦੋਂ ਤੁਸੀਂ ਕਿਸੇ ਮਕੈਨੀਕਲ ਬਟਨ ਨੂੰ ਦਬਾਉਂਦੇ ਹੋ, ਤਾਂ ਉਸਦੀਆਂ ਧਾਤ ਦੀਆਂ ਪਿੰਨਾਂ ਆਪਸ ਵਿੱਚ ਟਕਰਾ ਕੇ 5 ਤੋਂ 20 ਮਿਲੀਸਕਿੰਟ ਤੱਕ ਕਈ ਵਾਰ ਉਛਲਦੀਆਂ (bounce ਹੁੰਦੀਆਂ) ਹਨ। ਤੇਜ਼ ਡਿਜੀਟਲ ਚਿੱਪਾਂ (ਮਾਈਕ੍ਰੋਕੰਟਰੋਲਰ ਜਾਂ ਕਾਊਂਟਰ) ਇਸ ਇੱਕੋ ਕਲਿੱਕ ਨੂੰ 10-30 ਵਾਰ ਦਬਾਇਆ ਮੰਨ ਲੈਂਦੀਆਂ ਹਨ। ਦੋ NAND ਗੇਟਾਂ ਨਾਲ ਬਣਿਆ SR ਲੈਚ (SR Latch) ਪਹਿਲੇ ਹੀ ਝਟਕੇ ਤੇ ਆਊਟਪੁੱਟ ਨੂੰ ਲਾਕ (lock) ਕਰ ਦਿੰਦਾ ਹੈ, ਜਿਸ ਨਾਲ ਬਾਕੀ ਸਾਰੇ ਝਟਕੇ ਬੇਅਸਰ ਹੋ ਜਾਂਦੇ ਹਨ।',
                      practicalMetaphor: 'ਦਰਵਾਜ਼ੇ ਦੀ ਕੁੰਡੀ ਵਾਂਗ: ਜਦੋਂ ਕੁੰਡੀ ਇੱਕ ਵਾਰ ਡਿੱਗ ਪੈਂਦੀ ਹੈ, ਤਾਂ ਦਰਵਾਜ਼ੇ ਦੇ ਖੜਕਣ ਨਾਲ ਉਹ ਵਾਪਸ ਨਹੀਂ ਖੁੱਲ੍ਹਦੀ।'
                    },
                    calculatorRef: {
                      formulaId: 'debounce_rc_time',
                      name: 'RC Debounce Time Constant (τ = R * C)',
                      equation: 'tau = R * C',
                      description: 'Calculate minimum delay to outlast contact bounce.'
                    },
                    workbenchRef: {
                      presetId: 'sr-latch-simulation',
                      name: 'NAND SR Latch Debouncer',
                      category: 'Digital Logic',
                      description: 'Simulate contact bounce spikes and clean latch output transition.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Cross-Coupled NAND Gate SR Latch with SPDT Break-Before-Make Switch',
                      description: 'The switch wiper moves between Set (~S) and Reset (~R). The instant it touches a contact, the output flips and holds regardless of bounce.',
                      asciiArt: `  (+5V) ---[ 10 kΩ ]---+---------------------+
                       |                     |
  (SPDT Switch)        |                  +--+---+
   Contact A o---------+------------------| NAND |----+----> Output Q (Clean 0V / 5V)
               \\                          |  #1  |    |
    (Wiper) o---+ (GND)            +------|      |    |
               /                   |      +------+    |
   Contact B o---------+           |                  |
                       |           |      +------+    |
  (+5V) ---[ 10 kΩ ]---+-----------+------| NAND |<---+
                       |                  |  #2  |
                       +------------------|      |---------> Output ~Q
                                          +------+`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f07-v-latch-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Cross-coupled NAND SR latch with SPDT switch',
                        caption: 'The lesson’s debouncer drawn properly: two NAND gates of the 74HC00 cross-coupled — Pin 3 (Q) feeds Pin 5, and Pin 6 (~Q) feeds Pin 2 — with a 10 kΩ pull-up on each active-low input, Pin 1 (~S) and Pin 4 (~R). The grounded SPDT wiper pulls one input LOW at a time; because the switch is break-before-make, in mid-air both inputs are pulled HIGH (~S = 1, ~R = 1), which is the latch’s HOLD state.',
                        primary: true,
                        diagramId: 'syl-f07-d-sr-latch'
                      },
                      {
                        id: 'syl-f07-v-latch-bounce',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Contact bounce in, one clean step out',
                        caption: 'The lesson’s scope check, drawn: the raw contact bursts with 10 to 30 erratic pulses between 0 V and 5 V over a 12 ms window, inside the lesson’s 5–20 ms bounce range — enough for an undebounced counter to advance 10–30 counts on a single press. The latch output Q steps exactly once, at the very first touch, because every later bounce leaves both inputs HIGH in the HOLD state.',
                        diagramId: 'syl-f07-p-bounce-debounce'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: '74HC00 Quad 2-Input NAND IC', value: 'DIP-14' },
                        { name: 'Two Pull-Up Resistors', value: '10 kΩ 1/4W' },
                        { name: 'SPDT Toggle or Slide Switch', value: 'Break-before-make' },
                        { name: 'Two Monitor LEDs with 330Ω resistors', value: 'Q and ~Q Status' }
                      ],
                      schematicAscii: `  Switch A --- Pin 1 (NAND 1)
  Pin 3 (NAND 1 Out) ---> Pin 5 (NAND 2 In)
  Pin 6 (NAND 2 Out) ---> Pin 2 (NAND 1 In)
  Switch B --- Pin 4 (NAND 2 In)`,
                      wiringSteps: [
                        'Power the 74HC00: Pin 14 to +5V, Pin 7 to GND.',
                        'Connect a 10 kΩ pull-up resistor from Pin 1 to +5V, and another from Pin 4 to +5V.',
                        'Wire Pin 3 (Output of Gate 1) into Pin 5 (Input of Gate 2).',
                        'Wire Pin 6 (Output of Gate 2) into Pin 2 (Input of Gate 1).',
                        'Connect common pin of SPDT switch to GND. Connect contact A to Pin 1 (~S) and contact B to Pin 4 (~R).',
                        'Toggle switch back and forth: output Q on Pin 3 snaps cleanly between 0V and 5V with zero transition chatter!'
                      ],
                      powerSupply: '5V DC Regulated',
                      safetyNotes: ['Do not connect both inputs to GND simultaneously; this produces an invalid/forbidden state where both Q and ~Q are high.']
                    },
                    measureIt: {
                      tool: 'Digital Storage Oscilloscope',
                      mode: 'Single-Shot Trigger Falling Edge',
                      testPoints: [
                        { point: 'Un-debounced raw switch contact (Pin 1)', probeConnection: 'Ch1 on Contact A', expectedValue: 'A burst of 10 to 30 erratic pulses oscillating between 0V and 5V over a 12 ms window' },
                        { point: 'Debounced Latch Output (Pin 3)', probeConnection: 'Ch2 on Pin 3 (Output Q)', expectedValue: 'A single, pristine, instantaneous step transition with zero overshoot or bounce glitches' }
                      ],
                      abnormalReadingNotes: 'If output still chatters, the switch is making contact with both terminals simultaneously (make-before-break). Ensure a break-before-make SPDT switch is used.'
                    },
                    troubleshootIt: {
                      symptom: 'Digital counter advances by 3 to 15 counts on every single button press',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the button connected directly to the clock pin of the counter without any debouncing circuit?', yesNext: 'Install this SR latch debouncer or an RC low-pass filter with Schmitt trigger inverter', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Are pull-up resistors installed on both Set and Reset pins?', yesNext: 'Check for floating ground on switch wiper', noNext: 'Add 10 kΩ pull-ups to +5V' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Physical buttons vibrate when you press them. A latch remembers the very first tap and ignores all vibrations.',
                      level2Engineering: 'Because an SPDT switch is break-before-make, when moving from position A to B, it disconnects from A first (held high by pull-up). The moment it strikes contact B for the very first microsecond, ~R is pulled low, flipping Q to 0. When contact B bounces in mid-air, both inputs are momentarily high (~S=1, ~R=1), which is the HOLD state of the latch!',
                      level3Physics: 'Mechanical impact of micro-rough gold or copper contacts involves elastic restitution where kinetic energy forces momentary separation until damping ceases contact motion.',
                      level4Math: 'Maximum bounce duration t_bounce typically ranges from 5 ms to 20 ms (the range used throughout this lesson). For software debouncing: sample pin twice separated by delay t_delay > t_bounce (e.g. 25 ms), or implement an exponential moving average filter.',
                      level5Research: 'Capacitive touch sensors (e.g. projected capacitive touchscreens) and Hall-effect solid-state switches have zero mechanical contacts, fundamentally eliminating contact bounce physics at the expense of continuous analog sensing current.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Switch Debounce (ਸਵਿੱਚ ਡੀਬਾਊਂਸ)',
                      simpleEnglish: 'Eliminating false rapid clicks when pressing a button.',
                      punjabiText: 'ਜਦੋਂ ਅਸੀਂ ਰਿਮੋਟ ਜਾਂ ਕੀਬੋਰਡ ਦਾ ਬਟਨ ਦਬਾਉਂਦੇ ਹਾਂ, ਤਾਂ ਅੰਦਰਲੀ ਪੱਤੀ ਕੰਬਦੀ ਹੈ। SR ਲੈਚ ਇਹ ਯਕੀਨੀ ਬਣਾਉਂਦਾ ਹੈ ਕਿ ਇੱਕ ਵਾਰ ਦਬਾਉਣ ਤੇ ਸਿਰਫ਼ ਇੱਕੋ ਹੀ ਸਿਗਨਲ ਜਾਵੇ। ਇਸ ਨਾਲ ਡਿਜੀਟਲ ਕਾਊਂਟਰ ਗਲਤ ਗਿਣਤੀ ਨਹੀਂ ਕਰਦਾ।',
                      practicalExample: 'ਲਿਫਟ ਦਾ ਬਟਨ: ਇੱਕ ਵਾਰ ਦਬਾਉਣ ਤੇ ਉਹ ਰਜਿਸਟਰ ਹੋ ਜਾਂਦਾ ਹੈ, ਚਾਹੇ ਬਟਨ ਦੀ ਪੱਤੀ ਅੰਦਰੋਂ ਕਿੰਨੀ ਵੀ ਹਿੱਲੇ।',
                      technicalInterpretation: 'NAND ਗੇਟਾਂ ਵਾਲਾ SR Latch ਮੈਮੋਰੀ ਐਲੀਮੈਂਟ ਵਾਂਗ ਕੰਮ ਕਰਦਾ ਹੈ ਅਤੇ ਸਵਿੱਚ ਦੇ ਉਛਲਣ ਦੌਰਾਨ ਸਥਿਰ ਰਹਿੰਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-seq-1',
                        question: 'Why does an active-low NAND SR latch stay stable when the moving contact of an SPDT switch bounces in mid-air between terminals?',
                        options: [
                          'Because in mid-air both inputs are grounded.',
                          'Because both inputs are pulled HIGH by resistors (~S=1, ~R=1), which represents the latch HOLD state.',
                          'Because the power supply disconnects automatically.',
                          'Because the gates burn out.'
                        ],
                        correctIndex: 1,
                        explanation: 'When the wiper bounces in mid-air, both inputs are pulled to +5V (~S=1, ~R=1). In an active-low NAND latch, ~S=1 and ~R=1 is the latch memory/hold state, preserving the previously latched output.',
                        difficulty: 'HARD'
                      }
                    ],
                    oneLineRevisionNote: 'An SR latch debouncer eliminates mechanical contact bounce because the mid-air bounce state (~S=1, ~R=1) holds the latched output.'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // 08 COMPUTER HARDWARE & DIGITAL SYSTEMS
  // ==========================================
  {
    id: 'folder-08-computer-hardware',
    folderNumber: 8,
    folderCode: '08',
    title: 'Computer Hardware & Digital Systems',
    description: 'CPU architecture, Arithmetic Logic Units (ALUs), register files, program counters, instruction fetch-decode-execute pipelines, memory hierarchies (SRAM, DRAM, cache), and system buses.',
    level: 'LEVEL 3 — INTERMEDIATE',
    levelNumber: 3,
    iconName: 'Server',
    estimatedHours: 45,
    prerequisites: ['07 Digital Electronics'],
    prerequisiteFolderIds: ['folder-07-digital-electronics'],
    relatedComponents: ['74HC181 ALU', '62256 32Kx8 Static RAM', '28C64 EEPROM', 'Z80 / 6502 Microprocessors'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 11: Logic Interfacing, Buses, Memory & Microprocessor Architecture',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'propagation_delay', name: 'Bus Timing & Setup/Hold Budget', equation: 'T_clk >= T_co + T_comb + T_setup', description: 'Evaluate bus transfer timing margins' }
    ],
    workbenchPresets: [
      { presetId: 'ohms-law-analyzer', name: 'Bus Pull-Up & Termination Impedance', category: 'DC Analysis', description: 'Assess open-drain bus pull-up rise times and RC time constant' }
    ],
    labs: [
      {
        id: 'lab-08-discrete-alu',
        folderId: 'folder-08-computer-hardware',
        title: 'Lab 8.1: Constructing a 4-Bit Arithmetic Logic Unit (ALU)',
        objective: 'Wire an arithmetic logic unit using 74HC series ICs and verify addition, subtraction, AND, and XOR operations on 4-bit nibbles.',
        equipment: ['5V DC Supply', 'Breadboard', 'DIP switches', 'LED display bar'],
        components: ['74HC283 4-Bit Binary Adder', '74HC86 Quad XOR Gate', '8-position DIP switch', '330 Ω resistor arrays'],
        safetyWarnings: ['Ensure IC pins are not bent underneath the body when inserting into the breadboard.'],
        procedureSteps: [
          '1. Connect 4-bit operand A and 4-bit operand B from DIP switches to 74HC283 inputs.',
          '2. Route operand B through XOR gates with a Mode control signal (Mode = 0 for Add, Mode = 1 for Subtract).',
          '3. Connect Mode signal to Carry-In (Cin) to implement 2’s complement subtraction: A + ~B + 1 = A - B.',
          '4. Verify arithmetic: 5 + 3 = 8 (1000b) and 7 - 2 = 5 (0101b).'
        ],
        expectedObservations: 'Sum bits display accurate binary addition and subtraction results with carry out generation.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-08-discrete-8bit-computer',
        folderId: 'folder-08-computer-hardware',
        title: 'Project 8: Ben-Eater-Style Breadboard 8-Bit SAP Computer Module',
        level: 'Intermediate',
        description: 'Build a functioning 8-bit program counter, instruction register, and memory address register module with manual clock stepping and LED bus indicators.',
        specifications: ['Common 8-bit bidirectional data bus', '74HC161 program counter with jump enable', '74HC574 tri-state bus transceiver output registers'],
        schematicConcept: 'Tri-state buffered register files interconnected through a central 8-bit data bus with active-low output enable controls.',
        billOfMaterials: ['4x 74HC574 octal D-type flip-flops', '2x 74HC161 4-bit counters', '2x 74HC245 bus transceivers', 'Bicolor LEDs'],
        status: 'AVAILABLE',
        estimatedHours: 12
      }
    ],
    modules: [
      {
        id: 'mod-08-01-cpu-architecture',
        folderId: 'folder-08-computer-hardware',
        moduleNumber: 1,
        title: 'Microarchitecture: ALU, Registers & The Bus',
        description: 'How logic gates combine to store data, perform calculations, and follow a sequence of stored instructions.',
        chapters: [
          {
            id: 'ch-08-01-01-alu-registers',
            moduleId: 'mod-08-01-cpu-architecture',
            folderId: 'folder-08-computer-hardware',
            chapterNumber: 1,
            title: 'The Central Processing Unit Core',
            description: 'ALU arithmetic, registers, and the fetch-decode-execute machine cycle.',
            topics: [
              {
                id: 'top-08-01-01-01-bus-concept',
                chapterId: 'ch-08-01-01-alu-registers',
                moduleId: 'mod-08-01-cpu-architecture',
                folderId: 'folder-08-computer-hardware',
                topicNumber: 1,
                title: 'The Shared Bus & Tri-State Logic',
                description: 'How multiple chips share the exact same wires without causing short circuits.',
                lessons: [
                  {
                    id: 'lesson-08-tristate-bus',
                    topicId: 'top-08-01-01-01-bus-concept',
                    chapterId: 'ch-08-01-01-alu-registers',
                    moduleId: 'mod-08-01-cpu-architecture',
                    folderId: 'folder-08-computer-hardware',
                    lessonNumber: 1,
                    title: 'Tri-State Buffers: How Multiple Chips Share One Data Bus',
                    shortDescription: 'Discover the High-Impedance (Hi-Z) state: the third state of digital electronics that lets dozens of devices talk over the same wire.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['07 Digital Electronics'],
                    keyComponents: ['74HC244 Octal Buffer/Line Driver (3-state)', 'DIP Switch', 'LEDs'],
                    whatIsIt: 'A tri-state buffer is a logic gate with three output states: Logic HIGH (1), Logic LOW (0), and High-Impedance (Hi-Z), which acts like an open physical disconnection.',
                    whyDoWeNeedIt: 'If two normal outputs are wired together and one outputs 5V while the other outputs 0V, a dead short circuit occurs, burning the chips. Tri-state logic guarantees only ONE chip talks on the bus at a time.',
                    physicalIntuition: 'Think of a conference phone call: everyone can listen, but only one person must speak into the microphone at a time while others remain silent.',
                    realWorldAnalogy: 'A railroad track switch: multiple trains can use the same main line as long as only one train is routed onto it at any moment.',
                    realWorldApplication: 'Microprocessor data and address buses, SPI MISO lines, RAM data lines, I2C open-drain bus architecture.',
                    visualDiagram: {
                      type: 'block',
                      title: 'Common Data Bus with Tri-State Output Enable Control',
                      description: 'When Output Enable (~OE) is HIGH, the driver disconnects itself completely (Hi-Z), allowing another device to control the bus.',
                      asciiArt: `  [ RAM Chip Data Out ] ------|>---\\ (~OE_RAM = 0) -----+
                                                        |
  [ ROM Chip Data Out ] ------|>---\\ (~OE_ROM = 1, Hi-Z)-+=====[ SHARED DATA BUS ]
                                                        |
  [ ALU Result Output ] ------|>---\\ (~OE_ALU = 1, Hi-Z)-+
  
  Only ONE device has ~OE active LOW at any given clock cycle!`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f08-v-tristate-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Tri-state bus: three drivers, one shared wire',
                        caption: 'The lesson’s bus drawn properly: RAM, ROM and ALU outputs each reach the shared data bus through a tri-state buffer (triangle + ~OE enable pin). ~OE_RAM = 0 (active LOW) so the RAM alone drives the bus; ~OE_ROM = 1 and ~OE_ALU = 1 put those drivers in Hi-Z — both totem-pole transistors off, over 10 MΩ, effectively unplugged. Below are the lesson’s Measure It bus readings (5.00 V active HIGH, 0.02 V active LOW, 0.00 V in Hi-Z with the 10 kΩ pull-down) and its bus-settling formula, t_settle = R_pullup · C_bus · ln(V_OH / V_IH) with C_bus ≈ 1 pF/inch of trace plus ≈ 5 pF per receiver pin.',
                        primary: true,
                        diagramId: 'syl-f08-d-tristate-bus'
                      },
                      {
                        id: 'syl-f08-v-tristate-timing',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'One driver at a time — and the dead-time gap',
                        caption: 'The enable timing that keeps the bus safe, as the lesson’s Troubleshoot It prescribes: ~OE_RAM goes LOW while ~OE_ROM stays HIGH, then both are HIGH in a dead-time gap where nobody drives and the 10 kΩ pull-down holds the bus at 0.00 V, then ~OE_ROM goes LOW and the ROM takes its turn. The red panel shows the failure the timing prevents — both enables LOW together: one driver forcing 5 V against another forcing 0 V, the bus stuck at ≈ 2.5 V with the chips heating (bus contention).',
                        diagramId: 'syl-f08-p-bus-timing'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: '74HC244 Octal Buffer/Line Driver (3-state)', value: 'DIP-20' },
                        { name: 'Two 4-bit DIP switches', value: 'Inputs A and B' },
                        { name: '4-bit LED Bar', value: 'Bus Monitor' },
                        { name: '10 kΩ Bus Pull-Down Resistors', value: 'Bus Termination' }
                      ],
                      schematicAscii: `  74HC244 (DIP-20): Pin 20 = VCC (+5V), Pin 10 = GND
  Switch A ---> [ 1A0-1A3: Pins 2, 4, 6, 8 ] ---[ 1Y0-1Y3: Pins 18, 16, 14, 12 ] ---+
                                                                                    |===> [ 4-bit LED Bus ]
  Switch B ---> [ 2A0-2A3: Pins 17, 15, 13, 11 ] ---[ 2Y0-2Y3: Pins 3, 5, 7, 9 ] ---+
  Control: Pin 1 = 1OE (Group 1 enable, active LOW), Pin 19 = 2OE (Group 2 enable, active LOW)`,
                      wiringSteps: [
                        'Power the 74HC244: Pin 20 to +5V, Pin 10 to GND.',
                        'Connect Switch A to the Group 1 inputs 1A0-1A3 (Pins 2, 4, 6, 8), and the Group 1 outputs 1Y0-1Y3 (Pins 18, 16, 14, 12) onto the 4-bit LED bus.',
                        'Connect Switch B to the Group 2 inputs 2A0-2A3 (Pins 17, 15, 13, 11), and the Group 2 outputs 2Y0-2Y3 (Pins 3, 5, 7, 9) onto the same 4-bit LED bus.',
                        'Ground Pin 1 (1OE) and pull Pin 19 (2OE) HIGH: Group 1 is enabled and Group 2 is in Hi-Z — the LED bus displays Switch A values.',
                        'Pull Pin 1 (1OE) HIGH and ground Pin 19 (2OE): Group 1 goes Hi-Z and Group 2 is enabled — the LED bus instantly switches to Switch B values with zero bus contention!'
                      ],
                      powerSupply: '5V DC Regulated Supply',
                      safetyNotes: ['Never enable both outputs simultaneously; bus contention causes excessive current draw and logic glitches.', 'The 74HC245 is a DIFFERENT device — an octal bus transceiver (Pin 1 = DIR, Pin 19 = OE, Nexperia datasheet) — not a step-compatible alternative for this build. Do not fit a 74HC245 following these steps; this build is written for the 74HC244 only (Pin 1 = 1OE, Pin 19 = 2OE).']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'Resistance / Voltage',
                      testPoints: [
                        { point: 'Bus Line when Driver is Active High', probeConnection: 'Red on Bus wire, Black on GND', expectedValue: '5.00 V' },
                        { point: 'Bus Line when Driver is Active Low', probeConnection: 'Red on Bus wire, Black on GND', expectedValue: '0.02 V' },
                        { point: 'Bus Line in Hi-Z (No driver active)', probeConnection: 'Red on Bus wire, Black on GND', expectedValue: '0.00 V (with pull-down) or floating drift' }
                      ],
                      abnormalReadingNotes: 'If bus voltage sits at ~2.5V with hot chips, two drivers are fighting for the bus at the same time (Bus Contention).'
                    },
                    troubleshootIt: {
                      symptom: 'Data on the bus is corrupted or reads all 0xFF / all 0x00',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Check Chip Select (~CS) and Output Enable (~OE) timing with an oscilloscope. Are two enable signals overlapping?', yesNext: 'Insert dead-time or delay in address decoding logic', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Is bus capacitance causing slow rise times?', yesNext: 'Add active bus pull-up resistors or lower bus clock speed', noNext: 'Check for open circuit traces or cold solder joints' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Tri-state logic lets chips take turns talking on the same wire. When not talking, a chip acts like it is unplugged.',
                      level2Engineering: 'A tri-state output stage consists of a totem-pole pair (PMOS on top, NMOS on bottom). When disabled (~OE = 1), both transistors are driven into cutoff, presenting an off-state leakage resistance > 10 MΩ and leaving the node in high-impedance.',
                      level3Physics: 'In Hi-Z mode, the output pin is isolated by reverse-biased PN junctions of the drain-body diodes. Only picoampere reverse leakage currents flow, minimizing parasitic loading on the active transmitter.',
                      level4Math: 'Bus settling time t_settle = R_pullup * C_bus * ln(V_OH / V_IH). Total bus capacitance C_bus is the sum of trace capacitance (~1 pF/inch) plus input capacitances of all connected receiver pins (~5 pF each).',
                      level5Research: 'High-speed modern DDR5 and PCIe Gen 5 interfaces abandon shared multi-drop parallel buses in favor of point-to-point differential serial links with active on-die termination (ODT) and continuous adaptive decision-feedback equalization (DFE).'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Tri-State Logic & Data Bus (ਟ੍ਰਾਈ-ਸਟੇਟ ਲੌਜਿਕ ਅਤੇ ਡਾਟਾ ਬੱਸ)',
                      simpleEnglish: 'How computer chips take turns sharing the same communication wires.',
                      punjabiText: 'ਆਮ ਤੌਰ ਤੇ ਡਿਜੀਟਲ ਵਿੱਚ 0 ਜਾਂ 1 ਹੁੰਦਾ ਹੈ। ਪਰ ਟ੍ਰਾਈ-ਸਟੇਟ (Tri-State) ਵਿੱਚ ਤੀਜੀ ਹਾਲਤ "Hi-Z" (ਹਾਈ ਇੰਪੀਡੈਂਸ) ਹੁੰਦੀ ਹੈ, ਜਿਸਦਾ ਮਤਲਬ ਹੈ ਕਿ ਚਿੱਪ ਤਾਰ ਤੋਂ ਬਿਲਕੁਲ ਵੱਖ ਹੋ ਗਈ ਹੈ। ਇਸ ਨਾਲ ਦਰਜਨਾਂ ਚਿੱਪਾਂ ਇੱਕੋ ਡਾਟਾ ਤਾਰ (Bus) ਨੂੰ ਬਿਨਾਂ ਸ਼ਾਰਟ ਸਰਕਟ ਹੋਏ ਵਰਤ ਸਕਦੀਆਂ ਹਨ।',
                      practicalExample: 'ਜਿਵੇਂ ਵਾਕੀ-ਟਾਕੀ (Walkie-Talkie) ਤੇ ਇੱਕ ਸਮੇਂ ਇੱਕੋ ਬੰਦਾ ਬੋਲਦਾ ਹੈ ਅਤੇ ਬਾਕੀ ਸੁਣਦੇ ਹਨ।',
                      technicalInterpretation: 'ਜੇਕਰ ਦੋ ਚਿੱਪਾਂ ਇੱਕੋ ਸਮੇਂ 0 ਅਤੇ 1 ਭੇਜਣ ਦੀ ਕੋਸ਼ਿਸ਼ ਕਰਨਗੀਆਂ ਤਾਂ ਬੱਸ ਕੰਟੈਂਸ਼ਨ (Bus Contention) ਹੋ ਜਾਵੇਗੀ ਅਤੇ ਚਿੱਪਾਂ ਸੜ ਜਾਣਗੀਆਂ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-bus-1',
                        question: 'What is the electrical condition of an output pin when placed in the High-Impedance (Hi-Z) state?',
                        options: [
                          'It outputs 0V at high current.',
                          'It outputs 5V at high current.',
                          'Both internal pull-up and pull-down transistors are off, presenting virtually infinite impedance.',
                          'It oscillates at the system clock frequency.'
                        ],
                        correctIndex: 2,
                        explanation: 'In the Hi-Z state, both output transistors are turned completely OFF, effectively disconnecting the pin from the circuit so other devices can drive the bus wire.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'Tri-state logic provides the Hi-Z state, allowing multiple chips to share a common bus without electrical conflict.'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'mod-08-02-clock-skew',
        folderId: 'folder-08-computer-hardware',
        moduleNumber: 2,
        title: 'Microprocessor Timing, Clock Skew & Metastability',
        description: 'Understand setup and hold timing violations, clock distribution networks, and resolving asynchronous metastability.',
        chapters: [
          {
            id: 'ch-08-02-01-metastability-timing',
            moduleId: 'mod-08-02-clock-skew',
            folderId: 'folder-08-computer-hardware',
            chapterNumber: 1,
            title: 'Setup/Hold Timing & Clock Domain Crossing',
            description: 'Why data must stabilize before the clock edge, and how dual-flip-flop synchronizers prevent processor lockups.',
            topics: [
              {
                id: 'top-08-02-01-01-metastable-topic',
                chapterId: 'ch-08-02-01-metastability-timing',
                moduleId: 'mod-08-02-clock-skew',
                folderId: 'folder-08-computer-hardware',
                topicNumber: 1,
                title: 'Flip-Flop Metastability & Dual-Stage Synchronizers',
                description: 'Capture asynchronous external inputs safely without causing CPU hard faults or illegal logic states.',
                lessons: [
                  {
                    id: 'lesson-08-clock-skew-metastability',
                    topicId: 'top-08-02-01-01-metastable-topic',
                    chapterId: 'ch-08-02-01-metastability-timing',
                    moduleId: 'mod-08-02-clock-skew',
                    folderId: 'folder-08-computer-hardware',
                    lessonNumber: 1,
                    title: 'Metastability & Clock Domain Crossing: Why Synchronizers are Mandatory',
                    shortDescription: 'Discover what happens when an input changes right during a clock edge: the flip-flop hovers between 0 and 1, freezing digital systems unless protected by dual synchronizers.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 35,
                    prerequisites: ['07 Digital Electronics', '08 Computer Hardware & Digital Systems'],
                    keyComponents: ['74HC74 Dual D-Type Flip-Flop', 'Crystal Oscillator 1 MHz', 'Asynchronous Pulse Generator'],
                    whatIsIt: 'Metastability is an unstable, intermediate analog state in a digital bistable flip-flop that occurs when setup or hold timing is violated. The internal transistor feedback loop hovers at mid-voltage for an indeterminate time before resolving to 0 or 1.',
                    whyDoWeNeedIt: 'Asynchronous inputs (pushbuttons, external sensor pulses, independent clock domains) arrive at random times. If an input changes within the setup/hold aperture (typically < 3 ns), downstream logic sees conflicting logic levels, crashing state machines and causing mysterious intermittent CPU lockups.',
                    physicalIntuition: 'Balancing a razor-sharp pencil upright on its tip: if you push it slightly left, it falls left; if pushed right, it falls right. But if struck exactly centered, it can stand quivering on its tip before falling unpredictably.',
                    realWorldAnalogy: 'A coin landing neither heads nor tails, but spinning upright on its edge until an air draft knocks it down.',
                    realWorldApplication: 'UART and SPI receiver inputs on microcontrollers, FPGA clock domain crossing (CDC) FIFOs, and aerospace fault-tolerant avionics.',
                    deepPunjabi: {
                      technicalTerm: 'Metastability & Dual Synchronizer (ਮੈਟਾਸਟੇਬਿਲਟੀ ਅਤੇ ਸਿੰਕ੍ਰੋਨਾਈਜ਼ਰ)',
                      simpleEnglish: 'When a digital memory chip gets confused because a signal changed right at the clock tick.',
                      punjabiExplanation: 'ਡਿਜੀਟਲ ਚਿੱਪਾਂ ਵਿੱਚ ਫਲਿੱਪ-ਫਲਾਪ (Flip-Flop) ਕਲਾਕ ਟਿੱਕ (Clock edge) ਤੇ ਡਾਟਾ ਸੇਵ ਕਰਦੇ ਹਨ। ਜੇਕਰ ਬਾਹਰੋਂ ਆਉਣ ਵਾਲਾ ਸਿਗਨਲ ਬਿਲਕੁਲ ਉਸੇ ਨੈਨੋਸਕਿੰਟ ਤੇ ਬਦਲ ਜਾਵੇ, ਤਾਂ ਫਲਿੱਪ-ਫਲਾਪ ਉਲਝਣ ਵਿੱਚ ਪੈ ਜਾਂਦਾ ਹੈ ਅਤੇ 0 ਅਤੇ 1 ਦੇ ਵਿਚਕਾਰ ਅੱਧ-ਵਿਚਾਲੇ (ਜਿਵੇਂ 2.3V) ਫਸ ਜਾਂਦਾ ਹੈ। ਇਸਨੂੰ ਮੈਟਾਸਟੇਬਿਲਟੀ (Metastability) ਕਹਿੰਦੇ ਹਨ। ਇਸ ਤੋਂ ਬਚਣ ਲਈ ਲੜੀਵਾਰ ਦੋ ਫਲਿੱਪ-ਫਲਾਪ (Dual-Stage Synchronizer) ਵਰਤੇ ਜਾਂਦੇ ਹਨ ਤਾਂ ਜੋ ਸਿਸਟਮ ਕਰੈਸ਼ ਨਾ ਹੋਵੇ।',
                      practicalMetaphor: 'ਸਿੱਕਾ ਸੁੱਟਣ ਤੇ ਚਿੱਤ ਜਾਂ ਪੱਟ ਆਉਣ ਦੀ ਬਜਾਏ ਧਾਰ ਦੇ ਭਾਰ ਖੜ੍ਹਾ ਰਹਿ ਜਾਣਾ।'
                    },
                    calculatorRef: {
                      formulaId: 'mtbf_metastability',
                      name: 'MTBF (Mean Time Between Failures) = e^(t_r/tau) / (T0 * f_clk * f_data)',
                      equation: 'MTBF = exp(t_resolve / tau) / (T0 * f_clk * f_data)',
                      description: 'Calculate statistical probability of synchronization failure.'
                    },
                    workbenchRef: {
                      presetId: 'd-flip-flop-timing',
                      name: 'Flip-Flop Setup/Hold Timing Analyzer',
                      category: 'Digital Systems',
                      description: 'Simulate setup time violations and output resolution delays.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Dual-Stage Flip-Flop Synchronizer for Asynchronous Clock Crossing',
                      description: 'FF1 may become metastable if async input violates setup time. FF2 allows a full clock period for FF1 to resolve before passing data to core logic.',
                      asciiArt: `  Asynchronous
  Input D_async ---> [ D     Q ]----+----> [ D     Q ]----> Synchronized Output
                     |   FF1   |   (May    |   FF2   |      (Guaranteed Clean & Stable)
  System Clock ----> [ CLK     ]  glitch)  [ CLK     ]
                     +---------+           +---------+
                          |                     |
  (SysClk) ---------------+---------------------+
  
  MTBF increases from seconds (single FF) to thousands of years (dual-stage synchronizer)!`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f08-v-sync-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Two-flop synchronizer: the 74HC74 airlock',
                        caption: 'The lesson’s Build It circuit drawn as proper D flip-flop blocks with every pin the wiring steps name: the asynchronous input enters D1 on Pin 2, Q1 on Pin 5 feeds D2 on Pin 12, the 1.0 MHz system clock drives Pin 3 and Pin 11 together, and Q2 on Pin 9 delivers the synchronized output to the core logic. Power is Pin 14 → +5 V and Pin 7 → GND with the 100 nF bypass across them, and the Preset/Clear pins (1, 4, 10, 13) are tied to +5 V. FF1 may hang at 2.3 V for 8 to 25 ns (Measure It); FF2 gives it a full clock period to resolve, so Q2 is 100% clean — and the MTBF formula panel shows why that one extra period exponentiates reliability from seconds to thousands of years.',
                        primary: true,
                        diagramId: 'syl-f08-d-synchronizer'
                      },
                      {
                        id: 'syl-f08-v-sync-timing',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Inside the window: Q1 hangs, Q2 stays clean',
                        caption: 'The timing story behind the circuit (drawn schematically — the aperture window is widened and the nanosecond hang is stretched so both can be seen at all): D_async changes inside the setup/hold aperture (the lesson: typically < 3 ns) around a rising clock edge, so Q1 climbs only to the 2.3 V metastable plateau and hangs there for 8 to 25 ns before resolving, exactly as Measure It describes. FF2 samples Q1 a full period later, after it has resolved, so Q2 makes one clean delayed transition with no plateau. The red panel carries the lesson’s multi-bit warning: never synchronize a bus bit by bit — 0111 → 1000 can be sampled as 1111 or 0000; use Gray code or an asynchronous FIFO.',
                        diagramId: 'syl-f08-p-metastability-timing'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Dual D Flip-Flop IC', value: '74HC74 DIP-14' },
                        { name: 'Crystal Oscillator Module', value: '1.0 MHz TTL' },
                        { name: 'De-bounced Manual Trigger', value: 'Pulse Generator' },
                        { name: 'Bypass Capacitor', value: '100 nF Ceramic' }
                      ],
                      schematicAscii: `  D_in ---> 74HC74 #1 (Pin 2)
  Q1 (Pin 5) ---> 74HC74 #2 (Pin 12)
  Clk ---> Pin 3 and Pin 11 simultaneously
  Q2 (Pin 9) ---> Core System Logic`,
                      wiringSteps: [
                        'Power 74HC74: Pin 14 to +5V, Pin 7 to GND. Connect 100 nF ceramic cap across Pins 14 and 7.',
                        'Tie all Preset (~PRE) and Clear (~CLR) pins (Pins 1, 4, 10, 13) to +5V so latches run freely.',
                        'Connect 1 MHz system clock to both Clock pins (Pin 3 and Pin 11).',
                        'Connect asynchronous input line to Pin 2 (D1).',
                        'Connect Pin 5 (Q1) to Pin 12 (D2).',
                        'Observe Pin 9 (Q2) on oscilloscope: it transitions purely synchronous to the clock edges with zero illegal analog intermediate states!'
                      ],
                      powerSupply: '5V DC Regulated',
                      safetyNotes: ['Never feed asynchronous signals directly into state-machine branch control registers without first passing through a synchronizer chain.']
                    },
                    measureIt: {
                      tool: 'High-Bandwidth Digital Oscilloscope with Infinite Persistence',
                      mode: 'Trigger on System Clock Rising Edge',
                      testPoints: [
                        { point: 'Single Flip-Flop Output Q1', probeConnection: 'Ch1 on Pin 5', expectedValue: 'Occasional trace "hangs" at 2.3V for 8 to 25 ns before resolving (metastable plateau)' },
                        { point: 'Synchronized Output Q2', probeConnection: 'Ch2 on Pin 9', expectedValue: '100% clean transitions occurring strictly at t_co after clock edge with zero mid-rail plateau' }
                      ],
                      abnormalReadingNotes: 'If Q2 shows jitter, your system clock frequency is too fast for the technology (t_clk < t_setup + t_resolve).'
                    },
                    troubleshootIt: {
                      symptom: 'Microcontroller or FPGA crashes randomly once every few hours with an illegal opcode or invalid branch pointer',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Are external interrupt or GPIO flag inputs entering the clock domain without a dual-stage synchronizer?', yesNext: 'Add a 2-stage D-flip-flop synchronizer in hardware or HDL', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Is setup time (t_su) or hold time (t_h) violated on parallel memory bus reads?', yesNext: 'Add wait states in the bus controller registers', noNext: 'Check power supply rail ripple' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'When two clocks are running at different speeds, chips need a two-door airlock to pass data safely without getting confused.',
                      level2Engineering: 'The Mean Time Between Failures (MTBF) of a synchronizer is given by MTBF = exp(t_resolve / τ) / (T0 * f_clk * f_data), where τ is the time constant of the regenerative latch loop and t_resolve is the available slack time (t_clk - t_setup). Adding a second flip-flop increases t_resolve by an entire clock period, raising MTBF from seconds to thousands of years.',
                      level3Physics: 'Inside the cross-coupled inverter loop, there is an unstable equilibrium saddle point where dV/dt = 0. The output voltage evolves as V(t) = V_mid + ΔV0 * exp(t / τ), where ΔV0 is the infinitesimal voltage differential caused by thermal noise.',
                      level4Math: 'For multi-bit buses, synchronizing individual bits independently causes catastrophic data skew (e.g. counting from 0111 to 1000 can sample 1111 or 0000 in transit). Multi-bit clock domain crossing MUST use Gray code pointers or an asynchronous FIFO handshake.',
                      level5Research: 'Asynchronous quasi-delay-insensitive (QDI) and bundled-data clockless circuits completely eliminate clock distribution networks, replacing global clocks with localized Request-Acknowledge four-phase handshakes.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Metastability (ਮੈਟਾਸਟੇਬਿਲਟੀ / ਅਸਥਿਰ ਅਵਸਥਾ)',
                      simpleEnglish: 'When a memory bit hangs between 0 and 1 because a signal arrived at the exact moment of the clock tick.',
                      punjabiText: 'ਕੰਪਿਊਟਰ ਦੇ ਅੰਦਰ ਸਾਰਾ ਕੰਮ ਘੜੀ ਦੀ ਟਿੱਕ-ਟਿੱਕ (Clock) ਤੇ ਚੱਲਦਾ ਹੈ। ਜੇਕਰ ਕੋਈ ਬਾਹਰੀ ਸਿਗਨਲ ਬਿਲਕੁਲ ਉਸੇ ਵੇਲੇ ਬਦਲ ਜਾਵੇ, ਤਾਂ ਮੈਮੋਰੀ ਚਿੱਪ ਫੈਸਲਾ ਨਹੀਂ ਕਰ ਪਾਉਂਦੀ ਕਿ ਇਹ 0 ਹੈ ਜਾਂ 1। ਦੋ ਫਲਿੱਪ-ਫਲਾਪਾਂ ਦਾ ਸਿੰਕ੍ਰੋਨਾਈਜ਼ਰ (Dual-stage Synchronizer) ਪਹਿਲੇ ਨੂੰ ਫੈਸਲਾ ਕਰਨ ਲਈ ਇੱਕ ਵਾਧੂ ਚੱਕਰ ਦਾ ਸਮਾਂ ਦਿੰਦਾ ਹੈ, ਜਿਸ ਨਾਲ ਕੰਪਿਊਟਰ ਸਾਲਾਂ-ਬੱਧੀ ਬਿਨਾਂ ਕਰੈਸ਼ ਹੋਏ ਚੱਲਦਾ ਹੈ।',
                      practicalExample: 'ਰੇਲਵੇ ਫਾਟਕ ਵਾਂਗ: ਪਹਿਲਾ ਫਾਟਕ ਬੰਦ ਹੋਣ ਤੇ ਗੱਡੀ ਰੁਕਦੀ ਹੈ, ਫਿਰ ਦੂਜਾ ਖੁੱਲ੍ਹਦਾ ਹੈ ਤਾਂ ਜੋ ਕੋਈ ਹਾਦਸਾ ਨਾ ਹੋਵੇ।',
                      technicalInterpretation: 'ਮਲਟੀ-ਬਿੱਟ ਬੱਸਾਂ ਲਈ ਹਮੇਸ਼ਾ ਗ੍ਰੇਅ ਕੋਡ (Gray Code) ਜਾਂ ਅਸਿੰਕ੍ਰੋਨਸ ਫੀਫੋ (FIFO) ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-meta-1',
                        question: 'Why does adding a second D-flip-flop in series dramatically increase the Mean Time Between Failures (MTBF) when synchronizing an asynchronous signal?',
                        options: [
                          'Because the second flip-flop halves the clock frequency.',
                          'Because it grants the first flip-flop an entire extra clock period to resolve its metastable analog voltage before the core logic samples it.',
                          'Because it acts as a step-up voltage amplifier.',
                          'Because it changes the logic from active-low to active-high.'
                        ],
                        correctIndex: 1,
                        explanation: 'The probability of a flip-flop remaining metastable decays exponentially with time: exp(-t_resolve / tau). Adding a second stage increases resolution time by a whole clock cycle, increasing MTBF from seconds to thousands of years.',
                        difficulty: 'HARD'
                      }
                    ],
                    oneLineRevisionNote: 'A dual-stage D-flip-flop synchronizer protects clock domain crossings by giving metastable outputs a full clock cycle to resolve. See also Folder 19, ‘The Danger of Metastability: Why Asynchronous Signals Crash FPGAs’, which revisits metastability for FPGA clock-domain crossing (CDC) between independent clock domains, rather than this lesson’s 74HC74 discrete bench.'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // 09 MICROCONTROLLERS & EMBEDDED SYSTEMS
  // ==========================================
  {
    id: 'folder-09-microcontrollers',
    folderNumber: 9,
    folderCode: '09',
    title: 'Microcontrollers & Embedded Systems',
    description: 'Hardware architecture of modern MCUs (ARM Cortex-M, AVR, ESP32): GPIO electrical characteristics, hardware interrupts (NVIC), hardware timers, PWM, ADC/DAC, serial protocols (UART, SPI, I2C), and low-power sleep modes.',
    level: 'LEVEL 3 — INTERMEDIATE',
    levelNumber: 3,
    iconName: 'Cpu',
    estimatedHours: 45,
    prerequisites: ['01 Electronics Foundations', '07 Digital Electronics', '08 Computer Hardware & Digital Systems'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-07-digital-electronics', 'folder-08-computer-hardware'],
    relatedComponents: ['ATmega328P', 'STM32F401 / STM32F103 (BluePill)', 'ESP32-WROOM', 'Logic Level Shifter', '0.1µF Decoupling Caps'],
    relatedBooks: [
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 13: Microcontrollers (Atmel AVR, PIC, Arduino)',
        isVerified: true
      },
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 12: Microcontrollers and Real-Time Embedded Interfacing',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'i2c_pullup', name: 'I2C Bus Pull-Up Sizing (Rp_min & Rp_max)', equation: 'Rp_max = tr / (0.8473 * Cb)', description: 'Calculates acceptable pull-up resistor range based on bus capacitance' }
    ],
    workbenchPresets: [
      { presetId: 'mosfet-switch-dc', name: 'Microcontroller GPIO MOSFET Driver', category: 'Semiconductor Analysis', description: 'Simulate 3.3V GPIO gate drive and PWM inductive switching' }
    ],
    labs: [
      {
        id: 'lab-09-i2c-bus',
        folderId: 'folder-09-microcontrollers',
        title: 'Lab 9.1: I2C Bus Signal Integrity & Pull-Up Resistor Sizing on an Oscilloscope',
        objective: 'Connect an I2C sensor (e.g. BMP280 or OLED display) to a microcontroller, observe SDA and SCL open-drain rise times on an oscilloscope, and evaluate pull-up resistor effects (1kΩ vs 4.7kΩ vs 22kΩ).',
        equipment: ['Oscilloscope (2-channel)', 'Microcontroller board (Arduino/STM32/ESP32)', 'I2C Sensor module', 'Breadboard'],
        components: ['Various pull-up resistors (1 kΩ, 4.7 kΩ, 10 kΩ, 47 kΩ)', 'Jumper wires'],
        safetyWarnings: ['Ensure sensor power rail matches MCU I/O voltage (3.3V vs 5V) to avoid frying 3.3V sensors!'],
        procedureSteps: [
          '1. Connect SDA and SCL between MCU and I2C sensor.',
          '2. Probe SCL with Oscilloscope Channel 1 and SDA with Channel 2.',
          '3. Install 47 kΩ pull-ups: observe slow exponential RC curve with rounded edges violating 300ns rise-time spec.',
          '4. Replace with 4.7 kΩ: observe sharp square edges with clean I2C clock transitions at 100 kHz.'
        ],
        expectedObservations: 'Weak pull-ups cause rounded rising edges because RC time constant is too long; strong pull-ups sharpen edges but draw more current when pulled LOW.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-09-environmental-logger',
        folderId: 'folder-09-microcontrollers',
        title: 'Project 9: Low-Power Environmental Data Logger with Deep Sleep',
        level: 'Intermediate',
        description: 'Design a battery-operated environmental logger sampling temperature, humidity, and barometric pressure every 60 seconds, writing to an SPI Flash or SD card, and surviving for over 6 months on a single 18650 cell.',
        specifications: ['Average sleep current: < 15 µA', 'Sensor sampling via I2C every 60s', 'Brown-out detection and battery voltage monitoring'],
        schematicConcept: 'STM32 or ESP32 with external RTC wake-up timer, low-quiescent LDO (MCP1700), and MOSFET-switched sensor power rail.',
        billOfMaterials: ['ESP32 or STM32 MCU board', 'BME280 I2C sensor', 'MicroSD SPI card adapter', 'MCP1700 3.3V LDO regulator'],
        status: 'AVAILABLE',
        estimatedHours: 8
      }
    ],
    modules: [
      {
        id: 'mod-09-01-hardware-peripherals',
        folderId: 'folder-09-microcontrollers',
        moduleNumber: 1,
        title: 'MCU Hardware Peripherals & Real-World Interfacing',
        description: 'GPIO registers, push-pull vs open-drain, hardware interrupts, timers, and communication buses.',
        chapters: [
          {
            id: 'ch-09-01-01-serial-protocols',
            moduleId: 'mod-09-01-hardware-peripherals',
            folderId: 'folder-09-microcontrollers',
            chapterNumber: 1,
            title: 'Serial Communication: UART, SPI & I2C',
            description: 'Comparing point-to-point asynchronous, high-speed synchronous, and multi-drop two-wire buses.',
            topics: [
              {
                id: 'top-09-01-01-01-i2c-architecture',
                chapterId: 'ch-09-01-01-serial-protocols',
                moduleId: 'mod-09-01-hardware-peripherals',
                folderId: 'folder-09-microcontrollers',
                topicNumber: 1,
                title: 'The I2C Two-Wire Bus Architecture',
                description: 'Open-drain outputs, pull-up sizing, ACK/NACK, and address arbitration.',
                lessons: [
                  {
                    id: 'lesson-09-i2c-open-drain',
                    topicId: 'top-09-01-01-01-i2c-architecture',
                    chapterId: 'ch-09-01-01-serial-protocols',
                    moduleId: 'mod-09-01-hardware-peripherals',
                    folderId: 'folder-09-microcontrollers',
                    lessonNumber: 1,
                    title: 'Understanding the I2C Bus: Open-Drain and Pull-Up Resistors',
                    shortDescription: 'How two wires (SDA and SCL) connect up to 112 devices (112 usable 7-bit addresses) using open-drain outputs and pull-up resistors without bus conflict.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['07 Digital Electronics', '08 Computer Hardware & Digital Systems'],
                    keyComponents: ['I2C Sensor (BME280 or MPU6050)', '4.7kΩ Resistors', 'Oscilloscope'],
                    whatIsIt: 'I2C (Inter-Integrated Circuit) is a synchronous, multi-controller / multi-target, half-duplex, single-ended serial communication bus using two bidirectional open-drain lines: Serial Data (SDA) and Serial Clock (SCL). It uses frame-based byte transactions with START/STOP conditions, addressing, and bitwise clock arbitration, rather than packet switching.',
                    whyDoWeNeedIt: 'SPI requires 4 wires plus an individual Chip Select wire for every new chip, quickly exhausting microcontroller pins. I2C connects dozens of sensors using the exact same two wires.',
                    physicalIntuition: 'Think of a party game where anyone can pull a rope down to ring a bell. The rope is held up by a spring (the pull-up resistor). Anyone can pull it down (logic 0), but no one can push it up.',
                    realWorldAnalogy: 'A classroom chalkboard where students take turns writing answers based on their student ID number being called.',
                    realWorldApplication: 'Real-Time Clocks (DS3231), OLED displays (SSD1306), accelerometers (MPU6050), temperature sensors (TMP102).',
                    visualDiagram: {
                      type: 'circuit',
                      title: 'I2C Open-Drain Bus with Master and Two Slaves',
                      description: 'The bus lines are pulled up to 3.3V by Rp. Any device can pull the line LOW with an internal NMOS transistor, but releases it to let Rp pull it HIGH.',
                      asciiArt: `  (+ 3.3V) ----[ Rp = 4.7 kΩ ]----+-------------------+-------------------+
                                  |                   |                   |
                                (SDA)               (SDA)               (SDA)
                           +-------------+     +-------------+     +-------------+
                           | MCU Master  |     | Sensor 0x68 |     | OLED 0x3C   |
                           +-------------+     +-------------+     +-------------+
                                (SCL)               (SCL)               (SCL)
                                  |                   |                   |
  (+ 3.3V) ----[ Rp = 4.7 kΩ ]----+-------------------+-------------------+`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f09-v-i2c-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'A real I2C slave: the MPU-6050 on its GY-521 board',
                        caption: 'This is the lesson\u2019s 0x68 sensor on its breakout board. Read the silkscreen down the left edge: VCC and GND power the chip, and the whole bus is just the next two pins \u2014 SCL and SDA. One chip (marked INVENSENSE MPU-6050), two signal wires: everything in this lesson happens on those two wires.',
                        photo: {
                          src: '/photos/syl-f09-i2c-module.jpg',
                          alt: 'GY-521 breakout board with an MPU-6050 chip, its pins labelled VCC, GND, SCL and SDA down the left edge',
                          fileName: 'GY-521 MPU-6050 Module 3 Axis Gyroscope + Accelerometer 0487.jpg',
                          credit: 'Nevit Dilmen',
                          license: 'CC BY-SA 3.0',
                          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:GY-521_MPU-6050_Module_3_Axis_Gyroscope_%2B_Accelerometer_0487.jpg'
                        }
                      },
                      {
                        id: 'syl-f09-v-i2c-timing',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'One byte on the wire: address, then ACK',
                        caption: 'The master calls a device by sending its address first: 0x68 shifted left with the write bit gives the byte 1101000 0. SDA may only change while SCL is low, and on the 9th clock the addressed device answers by pulling SDA low \u2014 that single held-low bit is the ACK the practice question asks about.',
                        diagramId: 'syl-f09-p-i2c-timing'
                      },
                      {
                        id: 'syl-f09-v-i2c-bus',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The open-drain bus, drawn properly',
                        caption: 'Both lines idle high at 3.3 V because Rp = 4.7 k\u03a9 pulls them up \u2014 no device can drive a line high. Each chip\u2019s open-drain NMOS can only pull down or let go, so a line is high only when everyone lets go: wired-AND. The formula panel sizes Rp from the lesson\u2019s own rise-time maths, and the fitted 4.7 k\u03a9 sits between its two limits.',
                        primary: true,
                        diagramId: 'syl-f09-d-i2c-bus'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Microcontroller Board', value: 'Arduino Uno or ESP32' },
                        { name: 'I2C Sensor Module', value: 'BMP280 or OLED' },
                        { name: 'Two Pull-Up Resistors', value: '4.7 kΩ 1/4W' }
                      ],
                      schematicAscii: `  MCU SDA ----+---- Sensor SDA
              |
           [ 4.7k ]
              |
           (+3.3V)`,
                      wiringSteps: [
                        'Connect MCU GND to Sensor GND.',
                        'Connect MCU 3.3V to Sensor VCC.',
                        'Connect MCU SDA to Sensor SDA; install 4.7 kΩ pull-up from SDA to 3.3V.',
                        'Connect MCU SCL to Sensor SCL; install 4.7 kΩ pull-up from SCL to 3.3V.',
                        'Run an I2C scanner sketch: verify device address (e.g. 0x76 or 0x68) is detected.'
                      ],
                      powerSupply: '3.3V Regulated Rail',
                      safetyNotes: ['Never connect a 5V I2C bus directly to a 3.3V sensor without a bidirectional MOSFET level shifter!']
                    },
                    measureIt: {
                      tool: 'Oscilloscope',
                      mode: 'Digital Dual-Channel (SCL on Ch1, SDA on Ch2)',
                      testPoints: [
                        { point: 'SCL Clock Line', probeConnection: 'Ch1 on SCL, GND on ground rail', expectedValue: '100 kHz square pulses, 0V to 3.3V' },
                        { point: 'SDA Data Line', probeConnection: 'Ch2 on SDA, GND on ground rail', expectedValue: 'Address byte + R/W bit + ACK pulse (SDA pulled LOW by slave on 9th clock)' }
                      ],
                      abnormalReadingNotes: 'If SDA stays flat at 3.3V with no pulses, the sensor is not acknowledging its address (wrong address or loose connection).'
                    },
                    troubleshootIt: {
                      symptom: 'I2C bus hangs indefinitely in code (while (!I2C_Flag)) or scanner finds zero devices',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Measure DC voltage on SDA and SCL with DMM when idle. Are both lines sitting at 3.3V?', yesNext: 'Proceed to step 2', noNext: 'Check if pull-up resistors are missing or if a device is holding the bus low' },
                        { stepNumber: 2, checkDescription: 'Check if sensor requires 3.3V but is being powered with 5V, or if SDA/SCL wires are swapped.', yesNext: 'Swap SDA/SCL or correct power rail', noNext: 'Run a bus-clearing routine in firmware (toggle SCL 9 times to un-stick slave)' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'I2C uses two wires to talk to many sensors. Two resistors pull the wires up to 3.3V, and chips pull them down to send 1s and 0s.',
                      level2Engineering: 'Because outputs are open-drain (open-collector), multiple devices can pull the line low simultaneously without creating a short circuit (Wired-AND logic). This enables clock stretching (slave holding SCL low until ready) and multi-master arbitration.',
                      level3Physics: 'The falling edge is active and fast (driven by a low-resistance NMOS transistor to ground, ~10 Ω). The rising edge is passive and slow (charging bus stray capacitance Cb through pull-up resistor Rp). Rise time tr ≈ 0.8473 * Rp * Cb.',
                      level4Math: 'Maximum pull-up resistance Rp(max) = tr(max) / (0.8473 * Cb). For standard mode (100 kHz, tr_max = 1000 ns) with Cb = 100 pF: Rp(max) = 1000e-9 / (0.8473 * 100e-12) ≈ 11.8 kΩ. Minimum resistance Rp(min) = (Vdd - Vol_max) / Iol = (3.3V - 0.4V) / 3 mA ≈ 967 Ω.',
                      level5Research: 'High-Speed mode (3.4 MHz) and Ultra-Fast mode (5 MHz) I2C replace passive resistive pull-ups with active current-source pull-ups during the rising edge to overcome capacitance limits in dense smartphone sensor hubs.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'I2C Communication (ਆਈ-ਟੂ-ਸੀ ਕਮਿਊਨੀਕੇਸ਼ਨ)',
                      simpleEnglish: 'A two-wire bus connecting sensors to microcontrollers.',
                      punjabiText: 'ਆਈ-ਟੂ-ਸੀ (I2C) ਸਿਰਫ਼ ਦੋ ਤਾਰਾਂ (SDA ਅਤੇ SCL) ਨਾਲ ਦਰਜਨਾਂ ਸੈਂਸਰਾਂ ਨੂੰ ਮਾਈਕ੍ਰੋਕੰਟਰੋਲਰ ਨਾਲ ਜੋੜਨ ਦਾ ਤਰੀਕਾ ਹੈ। ਇਸ ਵਿੱਚ ਓਪਨ-ਡ੍ਰੇਨ (Open-Drain) ਸਿਸਟਮ ਹੁੰਦਾ ਹੈ, ਜਿਸ ਵਿੱਚ ਦੋ ਪੁੱਲ-ਅੱਪ ਰੇਜ਼ਿਸਟਰ ਤਾਰਾਂ ਨੂੰ 3.3V ਤੇ ਖਿੱਚ ਕੇ ਰੱਖਦੇ ਹਨ।',
                      practicalExample: 'ਤੁਹਾਡੇ ਫੋਨ ਦੇ ਅੰਦਰ ਕੰਪਾਸ, ਜਾਇਰੋਸਕੋਪ, ਅਤੇ ਤਾਪਮਾਨ ਸੈਂਸਰ ਸਾਰੇ ਇੱਕੋ I2C ਤਾਰਾਂ ਰਾਹੀਂ ਪ੍ਰੋਸੈਸਰ ਨਾਲ ਗੱਲ ਕਰਦੇ ਹਨ।',
                      technicalInterpretation: 'ਹਰੇਕ ਸੈਂਸਰ ਦਾ ਆਪਣਾ ਇੱਕ ਵਿਲੱਖਣ 7-ਬਿੱਟ ਪਤਾ (Address) ਹੁੰਦਾ ਹੈ (ਜਿਵੇਂ 0x68)। ਜਦੋਂ ਮਾਸਟਰ ਉਹ ਪਤਾ ਬੁਲਾਉਂਦਾ ਹੈ, ਸਿਰਫ਼ ਉਹੀ ਸੈਂਸਰ ਜਵਾਬ ਦਿੰਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-i2c-1',
                        question: 'On an I2C bus, how does a receiving slave device acknowledge (ACK) that it successfully received a byte from the master?',
                        options: [
                          'It sends a 5V pulse back on the SCL clock line.',
                          'It pulls the SDA data line LOW during the 9th clock pulse.',
                          'It releases the SDA line to remain HIGH during the 9th clock pulse.',
                          'It resets its internal power supply.'
                        ],
                        correctIndex: 1,
                        explanation: 'In I2C protocol, an ACK is transmitted when the receiving device pulls SDA LOW during the 9th clock pulse generated by the master. Leaving it HIGH indicates a NACK (Not Acknowledge).',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'I2C uses two open-drain lines (SDA, SCL) with pull-up resistors: low falling edges are actively driven, rising edges are passive RC charging.'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'mod-09-02-timers-pwm',
        folderId: 'folder-09-microcontrollers',
        moduleNumber: 2,
        title: 'Hardware Timers, Interrupt Service Routines & Hardware PWM',
        description: 'Free the CPU from blocking delay loops using hardware counters, input capture, output compare, and PWM.',
        chapters: [
          {
            id: 'ch-09-02-01-timer-peripherals',
            moduleId: 'mod-09-02-timers-pwm',
            folderId: 'folder-09-microcontrollers',
            chapterNumber: 1,
            title: 'Timer Architecture & Output Compare PWM',
            description: 'Prescalers, auto-reload registers (ARR), and compare match registers (CCR) for zero-CPU-overhead waveform generation.',
            topics: [
              {
                id: 'top-09-02-01-01-pwm-generation',
                chapterId: 'ch-09-02-01-timer-peripherals',
                moduleId: 'mod-09-02-timers-pwm',
                folderId: 'folder-09-microcontrollers',
                topicNumber: 1,
                title: 'Hardware Pulse-Width Modulation (PWM) Generation',
                description: 'Generate precision high-frequency duty cycles for motor control and power conversion without CPU jitter.',
                lessons: [
                  {
                    id: 'lesson-09-hardware-timer-pwm',
                    topicId: 'top-09-02-01-01-pwm-generation',
                    chapterId: 'ch-09-02-01-timer-peripherals',
                    moduleId: 'mod-09-02-timers-pwm',
                    folderId: 'folder-09-microcontrollers',
                    lessonNumber: 1,
                    title: 'Hardware Timers & PWM: Zero-CPU-Overhead Waveform Synthesis',
                    shortDescription: 'Why software delay() loops cripple embedded firmware, and how dedicated silicon counter registers generate jitter-free PWM signals while the CPU sleeps.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 35,
                    prerequisites: ['08 Computer Hardware & Digital Systems', '09 Microcontrollers & Embedded Systems'],
                    keyComponents: ['STM32 / ATmega328P MCU', 'N-Channel MOSFET (IRLZ44N)', 'DC Motor or High-Power LED', 'Oscilloscope'],
                    whatIsIt: 'A hardware timer is a dedicated digital counter register clocked by the system bus (via a prescaler) that increments independently of CPU instruction execution, automatically toggling output pins via hardware compare match units.',
                    whyDoWeNeedIt: 'Using `delay_ms(10)` or spin-wait loops halts the CPU from processing UART communications, reading buttons, or handling sensor faults. Hardware timers run autonomously in silicon silicon fabric, consuming 0% CPU cycles while outputting microsecond-accurate PWM frequencies.',
                    physicalIntuition: 'An automated mechanical metronome: it keeps ticking and chiming at exact intervals on its own, allowing the pianist (CPU) to concentrate fully on playing the music rather than counting seconds.',
                    realWorldAnalogy: 'Cruise control in a car: a mechanical governor manages the throttle continuously while the driver navigates and scans the road.',
                    realWorldApplication: 'Brushless DC (BLDC) drone motor speed control, LED panel dimming, switched-mode power supply gating, and audio class-D amplification.',
                    deepPunjabi: {
                      technicalTerm: 'Hardware Timers & PWM (ਹਾਰਡਵੇਅਰ ਟਾਈਮਰ ਅਤੇ ਪਲਸ-ਵਿਡਥ ਮੌਡੂਲੇਸ਼ਨ)',
                      simpleEnglish: 'Generating fast electronic pulses in the background without slowing down the microcontroller.',
                      punjabiExplanation: 'ਜੇਕਰ ਅਸੀਂ ਕੋਡ ਵਿੱਚ `delay()` ਲਗਾਉਂਦੇ ਹਾਂ, ਤਾਂ ਪ੍ਰੋਸੈਸਰ ਉਸ ਸਮੇਂ ਲਈ ਪੂਰੀ ਤਰ੍ਹਾਂ ਸੌਂ ਜਾਂਦਾ ਹੈ ਅਤੇ ਕੋਈ ਹੋਰ ਬਟਨ ਜਾਂ ਸੈਂਸਰ ਨਹੀਂ ਪੜ੍ਹ ਸਕਦਾ। ਮਾਈਕ੍ਰੋਕੰਟਰੋਲਰ ਦੇ ਅੰਦਰ ਇੱਕ ਵੱਖਰਾ ਡਿਜੀਟਲ ਕਾਊਂਟਰ (Hardware Timer) ਹੁੰਦਾ ਹੈ ਜੋ ਬਿਨਾਂ ਪ੍ਰੋਸੈਸਰ ਦੀ ਮਦਦ ਦੇ ਲੱਖਾਂ ਵਾਰ ਪ੍ਰਤੀ ਸੈਕਿੰਡ ਪਿੰਨ ਨੂੰ ਆਨ/ਆਫ ਕਰਕੇ PWM ਪੈਦਾ ਕਰਦਾ ਹੈ। ਇਸ ਨਾਲ ਮੋਟਰਾਂ ਦੀ ਰਫਤਾਰ ਜਾਂ LED ਦੀ ਚਮਕ ਬਿਨਾਂ ਕਿਸੇ ਰੁਕਾਵਟ ਦੇ ਕੰਟਰੋਲ ਹੁੰਦੀ ਹੈ।',
                      practicalMetaphor: 'ਵੱਖਰੇ ਪਾਣੀ ਦੇ ਘੜੀਆਲ ਵਾਂਗ, ਜੋ ਆਪਣੇ ਆਪ ਸਮੇਂ ਸਿਰ ਘੰਟੀ ਵਜਾਉਂਦਾ ਹੈ ਅਤੇ ਤੁਹਾਨੂੰ ਘੜੀ ਦੇਖਣ ਦੀ ਲੋੜ ਨਹੀਂ ਪੈਂਦੀ।'
                    },
                    calculatorRef: {
                      formulaId: 'timer_pwm_frequency',
                      name: 'Timer PWM Frequency (f_pwm = f_clk / ((PSC + 1) * (ARR + 1)))',
                      equation: 'f_pwm = f_clk / ((PSC + 1) * (ARR + 1))',
                      description: 'Calculate timer frequency from clock, prescaler, and auto-reload.'
                    },
                    workbenchRef: {
                      presetId: 'pwm-generator-timer',
                      name: 'Microcontroller Timer PWM Generator',
                      category: 'Embedded Systems',
                      description: 'Simulate counter counting up to ARR, compare matches against CCR, and duty cycle modulation.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Hardware Timer Up-Counting and Compare Match PWM Generation',
                      description: 'Counter increments on each clock tick. Output pin goes HIGH when Counter = 0, and drops LOW when Counter reaches CCR (Compare Match).',
                      asciiArt: `  Counter Value
        ^
    ARR |          /|          /|          /|     (ARR = Auto-Reload Register)
        |         / |         / |         / |
    CCR |--------/--|--------/--|--------/--|---- (CCR = Capture/Compare Register)
        |       /   |       /   |       /   |
      0 +------/----+------/----+------/----+---> Time
  
  PWM Pin:
     5V |+-----+    |+-----+    |+-----+    |
        ||     |    ||     |    ||     |    |
     0V ++     +----++     +----++     +----+---> Duty Cycle = CCR / ARR (e.g. 35%)
  
  Zero CPU cycles wasted! Everything happens purely in silicon timer hardware.`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f09-v-pwm-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'PWM on a real oscilloscope',
                        caption: 'A digital oscilloscope showing exactly what this lesson\u2019s timer produces: a clean rectangular pulse train \u2014 full height or zero, nothing in between. The load never responds to the pulses themselves but to their average, V_avg = D \u00d7 V_supply, which is why the high-time fraction (the duty cycle) is the control knob. Compare this screen with the Measure It expectations in the Bench tab.',
                        photo: {
                          src: '/photos/syl-f09-pwm-scope.jpg',
                          alt: 'Digital storage oscilloscope displaying a rectangular pulse train on its screen',
                          fileName: 'Digital Oscilloscope.jpg',
                          credit: 'Mikasa2025',
                          license: 'CC BY 4.0',
                          licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Digital_Oscilloscope.jpg'
                        }
                      },
                      {
                        id: 'syl-f09-v-pwm-timer',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Count, compare, toggle: PWM with zero CPU',
                        caption: 'The counter climbs from 0 to ARR = 799 and wraps; the output is set at zero and cleared when the count crosses CCR, so CCR/ARR sets the duty and the clock, prescaler and ARR set the frequency. With the lesson\u2019s own numbers \u2014 16 MHz clock, PSC = 0, ARR = 799 \u2014 the pin toggles at exactly 20.0 kHz while the CPU is free to do other work.',
                        primary: true,
                        diagramId: 'syl-f09-d-pwm-timer'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Microcontroller Board', value: 'Arduino Nano (ATmega328P) or STM32 BluePill' },
                        { name: 'Logic-Level N-MOSFET', value: 'IRLZ44N or IRL540' },
                        { name: '12V DC Fan or High-Power LED', value: '12V 0.5A Load' },
                        { name: 'Gate Resistor & Pull-Down', value: '100 Ω and 100 kΩ' },
                        { name: 'Flyback Diode for Inductive Loads', value: '1N4007 or 1N5819' }
                      ],
                      schematicAscii: `  MCU PWM Pin ---[ 100 Ω ]---> Gate (IRLZ44N)
                                |
                             [ 100 kΩ ]
                                |
                               GND
  +12V Supply ---[ DC Motor ]---+---> Drain
                  |  [Diode]   |
                  +---|<-------+
  Source (MOSFET) -------------> GND`,
                      wiringSteps: [
                        'Connect MCU Pin (Timer 1 OC1A output, Pin 9 on Arduino) through a 100 Ω resistor to the Gate of the IRLZ44N MOSFET.',
                        'Connect a 100 kΩ pull-down resistor from Gate to GND to prevent conduction during MCU boot/reset. (The MOSFET-switch lesson uses 10 kΩ in the same role — both values work: 100 kΩ loads the MCU pin less, while 10 kΩ holds the gate down more firmly against coupled noise.)',
                        'Connect Source of MOSFET to common GND.',
                        'Connect 12V DC motor between +12V rail and Drain of MOSFET.',
                        'Install 1N5819 Schottky diode antiparallel across motor terminals (cathode to +12V, anode to Drain) for inductive kickback protection.',
                        'Configure hardware timer registers (e.g., TCCR1A/TCCR1B for Fast PWM, 25 kHz) to smoothly modulate fan speed from 0% to 100% with whisper-quiet operation!'
                      ],
                      powerSupply: 'Dual 5V (MCU) and 12V (Load) with Common Ground',
                      safetyNotes: ['Never omit the flyback diode when switching motors; back-EMF spikes will exceed 60V and rupture the MOSFET gate-drain oxide layer.']
                    },
                    measureIt: {
                      tool: 'Digital Oscilloscope',
                      mode: 'DC-Coupled 100 kHz Timebase',
                      testPoints: [
                        { point: 'MCU Output Pin (Gate drive)', probeConnection: 'Ch1 on MCU pin', expectedValue: '0V to 5V clean rectangular pulse train at exact programmed frequency (e.g. 25.00 kHz)' },
                        { point: 'MOSFET Drain Voltage', probeConnection: 'Ch2 on Drain', expectedValue: 'Inverted PWM (12V when switch is off, ~0.05V when switch conducts)' }
                      ],
                      abnormalReadingNotes: 'An audible high-pitched whine (1 kHz to 8 kHz) from the motor means your PWM frequency is inside human hearing range. Increase timer prescaler to reach ultrasonic frequencies (> 20 kHz).'
                    },
                    troubleshootIt: {
                      symptom: 'MOSFET runs scorching hot even at light 200 mA load',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the MOSFET a standard threshold type (Vgs_th = 4V to 5V) instead of a logic-level MOSFET (Vgs_th = 1.5V to 2.5V)?', yesNext: 'Replace with logic-level MOSFET (IRL series) or use a dedicated gate driver IC (TC4420)', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Is PWM switching frequency excessively high (> 200 kHz) without an active push-pull gate driver?', yesNext: 'Lower timer frequency to 25 kHz to reduce switching losses (C_iss charge/discharge current)', noNext: 'Check for insufficient gate voltage drive' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Instead of dimming a light by turning a knob that gets hot, the timer flashes the light on and off thousands of times a second so your eyes see smooth dimming.',
                      level2Engineering: 'Fast PWM mode counts from 0 to TOP (ARR). When Counter = CCR, output pin is cleared; when Counter wraps from ARR to 0, output pin is set. The resulting frequency is f = f_clk / ((Prescaler + 1) * (ARR + 1)). Phase-Correct PWM mode counts up and down (dual slope), eliminating asymmetric harmonics in motor stator windings.',
                      level3Physics: 'Average voltage applied to the motor is V_avg = D * V_supply, where D = CCR / ARR. Because inductor current cannot change instantaneously (V = L di/dt), the motor stator inductance acts as a low-pass filter, transforming the voltage pulse train into smooth DC current with small triangular ripple.',
                      level4Math: 'Dead-time insertion in complementary half-bridge drivers: In advanced timers (e.g., STM32 TIM1/TIM8), a hardware dead-time generator delays the turn-on edge of high-side and low-side switches by t_dead = DTG * T_clk, preventing simultaneous cross-conduction (shoot-through).',
                      level5Research: 'Space Vector PWM (SVPWM) and Field-Oriented Control (FOC) synchronize three timer channels with 120° phase relationships, calculating Clarke and Park transformations in real time on ARM Cortex-M7 floating-point cores to deliver maximal torque per ampere with zero torque ripple in electric vehicle traction drives.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Hardware Timer PWM (ਹਾਰਡਵੇਅਰ ਟਾਈਮਰ ਪੀ.ਡਬਲਿਊ.ਐੱਮ.)',
                      simpleEnglish: 'Controlling speed and brightness with high-speed digital switching.',
                      punjabiText: 'ਮਾਈਕ੍ਰੋਕੰਟਰੋਲਰ ਦਾ ਟਾਈਮਰ ਇੱਕ ਆਟੋਮੈਟਿਕ ਸਵਿੱਚ ਹੈ। ਇਹ ਇੱਕ ਸੈਕਿੰਡ ਵਿੱਚ 25,000 ਵਾਰ ਕਰੰਟ ਨੂੰ ਖੋਲ੍ਹਦਾ ਅਤੇ ਬੰਦ ਕਰਦਾ ਹੈ। ਜੇਕਰ ਅੱਧੇ ਸਮੇਂ ਲਈ ਖੁੱਲ੍ਹਾ ਰਹੇ ਤਾਂ ਮੋਟਰ 50% ਸਪੀਡ ਤੇ ਚੱਲੇਗੀ। ਸਭ ਤੋਂ ਵੱਡੀ ਖੂਬੀ ਇਹ ਹੈ ਕਿ ਇਸ ਨਾਲ ਕੋਡ ਵਿੱਚ ਕੋਈ ਰੁਕਾਵਟ ਨਹੀਂ ਪੈਂਦੀ—ਪ੍ਰੋਸੈਸਰ ਹੋਰ ਕੰਮ ਕਰਦਾ ਰਹਿੰਦਾ ਹੈ।',
                      practicalExample: 'ਡ੍ਰੋਨ (Drone) ਦੇ ਮੋਟਰਾਂ ਦੀ ਰਫਤਾਰ ਕੰਟਰੋਲ ਕਰਨਾ, ਜਾਂ ਲੈਪਟਾਪ ਦੀ ਸਕ੍ਰੀਨ ਦੀ ਚਮਕ (Brightness) ਘੱਟ-ਵੱਧ ਕਰਨਾ।',
                      technicalInterpretation: 'ਟਾਈਮਰ ਰਜਿਸਟਰ (ARR ਅਤੇ CCR) ਸਿਲਿਕਨ ਹਾਰਡਵੇਅਰ ਵਿੱਚ ਚੱਲਦੇ ਹਨ ਅਤੇ 0% CPU ਦੀ ਵਰਤੋਂ ਕਰਦੇ ਹਨ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-timer-1',
                        question: 'If a microcontroller timer is clocked at 16 MHz with a Prescaler of 0 (divide by 1) and an Auto-Reload Register (ARR) value of 799, what is the resulting PWM frequency?',
                        options: [
                          '10.0 kHz',
                          '20.0 kHz',
                          '25.0 kHz',
                          '160.0 kHz'
                        ],
                        correctIndex: 1,
                        explanation: 'f_pwm = f_clk / ((PSC + 1) * (ARR + 1)) = 16,000,000 / ((0 + 1) * (799 + 1)) = 16,000,000 / 800 = 20,000 Hz = 20.0 kHz.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'Hardware timers generate jitter-free PWM signals autonomously in silicon with zero CPU overhead, enabling efficient motor speed and LED dimming control.'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // 10 POWER ELECTRONICS
  // ==========================================
  {
    id: 'folder-10-power-electronics',
    folderNumber: 10,
    folderCode: '10',
    title: 'Power Electronics',
    description: 'Power semiconductors (MOSFETs, IGBTs, Thyristors, Silicon Carbide), gate drivers, Buck, Boost, and Buck-Boost topologies, switching losses, magnetic core saturation, and thermal heatsink design.',
    level: 'LEVEL 3 — INTERMEDIATE',
    levelNumber: 3,
    iconName: 'ZapOff',
    estimatedHours: 45,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components', '04 Analog Electronics'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components', 'folder-04-analog-electronics'],
    relatedComponents: ['IRFZ44N / IRLZ44N MOSFET', 'IR2104 Gate Driver IC', 'Schottky Diode (SS34, 1N5822)', 'Toroidal Inductor (100µH 3A)', 'Low-ESR Electrolytic Caps'],
    relatedBooks: [
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 11: Power Electronics (Thyristors, TRIACs, Switching Regulators, Thermal Heatsinking)',
        isVerified: true
      },
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 9: Power Conversion & Switching Regulators',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'buck_duty_cycle', name: 'Buck Converter Duty Cycle (D = Vout / Vin)', equation: 'D = Vout / Vin', description: 'Calculates continuous conduction mode switching duty cycle' },
      { formulaId: 'thermal_resistance', name: 'Junction Temperature Rise (Tj = Ta + Pd × RthJA)', equation: 'Tj = Ta + (Pd * RthJA)', description: 'Evaluates silicon junction temperature and heatsink requirement' }
    ],
    workbenchPresets: [
      { presetId: 'mosfet-switch-dc', name: 'Power MOSFET Switching & Thermal Rise', category: 'Semiconductor Analysis', description: 'Conduction vs switching losses and thermal dissipation' }
    ],
    labs: [
      {
        id: 'lab-10-buck-converter',
        folderId: 'folder-10-power-electronics',
        title: 'Lab 10.1: Building a Discrete Buck Step-Down Converter on a Breadboard',
        objective: 'Construct a 12V to 5V DC-DC step-down buck converter using a 555 timer for PWM, a high-side gate driver (bootstrap) stage driving an N-channel MOSFET, power inductor, and fast Schottky diode, and measure electrical efficiency.',
        equipment: ['Oscilloscope', 'Bench DC Supply (12V 2A)', 'DMM (Input & Output Current)', 'Variable Load Resistor'],
        components: ['IRLZ44N Logic-Level MOSFET', 'High-Side Gate Driver IC (bootstrap, e.g. IR2104)', '1N5822 3A Schottky Diode', '100 µH 3A Power Inductor', '470 µF Low-ESR Capacitor', 'NE555 Timer IC'],
        safetyWarnings: ['Inductor and MOSFET can reach > 70°C under heavy load! Do not touch with bare fingers during operation.'],
        procedureSteps: [
          '1. Configure NE555 timer to produce a 50 kHz PWM signal with 41.7% duty cycle (D = Vout / Vin = 5 V / 12 V).',
          '2. Connect the 555 output to the input of a high-side gate driver (bootstrap) stage, and connect the driver output to the gate of the MOSFET switch. Do NOT connect the 555 (logic-level PWM) output directly to the gate of the high-side MOSFET.',
          '3. Connect 12V input -> MOSFET switch -> 100 µH inductor -> 470 µF filter cap -> Output load.',
          '4. Install 1N5822 Schottky freewheeling diode between inductor input node and GND (cathode to inductor).',
          '5. Measure input power Pin = Vin × Iin and output power Pout = Vout × Iout; calculate efficiency η = Pout / Pin.'
        ],
        expectedObservations: 'Efficiency exceeds 85% with cool running temperatures, compared to less than 42% efficiency for a linear LM7805 regulator.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-10-mppt-solar-charger',
        folderId: 'folder-10-power-electronics',
        title: 'Project 10: 50W Synchronous Buck MPPT Solar Charge Controller',
        level: 'Intermediate',
        description: 'Design and assemble a high-efficiency synchronous buck converter (dual N-channel MOSFETs) controlled by an MCU implementing Perturb & Observe Maximum Power Point Tracking (MPPT) for 12V Lead-Acid/LiFePO4 batteries.',
        specifications: ['Input: 18V - 25V Solar PV', 'Output: 14.4V Absorption / 13.6V Float', 'Efficiency: > 94% at 3A charge current', 'High-side bootstrap gate drive via IR2104'],
        schematicConcept: 'Microcontroller ADC reading PV voltage/current -> PWM generator -> IR2104 half-bridge driver -> High-side & Low-side MOSFETs -> LC filter.',
        billOfMaterials: ['2x IRFZ44N or IRLZ44N MOSFETs', '1x IR2104 half-bridge driver IC', '1x 47 µH 10A toroid inductor', 'ACS712 current sensor'],
        status: 'AVAILABLE',
        estimatedHours: 10
      }
    ],
    modules: [
      {
        id: 'mod-10-01-switching-converters',
        folderId: 'folder-10-power-electronics',
        moduleNumber: 1,
        title: 'DC-DC Switching Topologies: Buck, Boost & Losses',
        description: 'Why linear regulators waste energy as heat, and how switching converters achieve over 90% efficiency using magnetic storage.',
        chapters: [
          {
            id: 'ch-10-01-01-buck-fundamentals',
            moduleId: 'mod-10-01-switching-converters',
            folderId: 'folder-10-power-electronics',
            chapterNumber: 1,
            title: 'The Buck Step-Down Converter',
            description: 'Inductor volt-second balance, duty cycle, continuous conduction mode (CCM), and freewheeling diodes.',
            topics: [
              {
                id: 'top-10-01-01-01-buck-operation',
                chapterId: 'ch-10-01-01-buck-fundamentals',
                moduleId: 'mod-10-01-switching-converters',
                folderId: 'folder-10-power-electronics',
                topicNumber: 1,
                title: 'Inductor Volt-Second Balance in a Buck Converter',
                description: 'See the two switching intervals: Switch ON (charging inductor) and Switch OFF (freewheeling).',
                lessons: [
                  {
                    id: 'lesson-10-buck-operation',
                    topicId: 'top-10-01-01-01-buck-operation',
                    chapterId: 'ch-10-01-01-buck-fundamentals',
                    moduleId: 'mod-10-01-switching-converters',
                    folderId: 'folder-10-power-electronics',
                    lessonNumber: 1,
                    title: 'How a Buck Converter Steps Down Voltage Without Wasting Heat',
                    shortDescription: 'Discover why switching power supplies stay cool: using an inductor and diode to smoothly convert high-voltage low-current into low-voltage high-current.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 35,
                    prerequisites: ['02 Basic Components', '04 Analog Electronics'],
                    keyComponents: ['Power MOSFET', '100µH Inductor', 'Schottky Diode', 'Low-ESR Cap'],
                    whatIsIt: 'A Buck converter is a switch-mode DC-to-DC power converter that steps down voltage while stepping up current with efficiencies typically between 85% and 96%.',
                    whyDoWeNeedIt: 'A linear regulator dropping 24V to 5V at 2A wastes (24V - 5V) × 2A = 38 Watts as blistering heat! A buck converter performs the same conversion wasting less than 1.5 Watts.',
                    physicalIntuition: 'Think of a playground swing: instead of pushing continuously, you give it short periodic shoves. The momentum of the swing (like magnetic energy in the inductor) keeps it moving smoothly between pushes.',
                    realWorldAnalogy: 'A mechanical gear reduction: reducing shaft speed from a high-speed engine gives you huge torque without burning energy in a slipping friction clutch.',
                    realWorldApplication: 'Laptop chargers, smartphone fast chargers, automotive USB adapters (12V to 5V), CPU VRM motherboard modules (12V to 1.1V at 100A!).',
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Buck Converter Topologies and the Two Switching Intervals',
                      description: 'Interval 1 (Switch ON): current flows from Vin through Inductor to Load. Interval 2 (Switch OFF): inductor current continues through Schottky diode.',
                      asciiArt: `  (+ Vin = 12V) ---[ Electronic Switch S ]---+----[ Inductor L = 100 µH ]---+---> (+ Vout = 5V)
                                             |                              |
                                      [<| Schottky Diode D]           [ Capacitor C = 470 µF ]
                                             |                              |
  (GND) -------------------------------------+------------------------------+---> (GND)
  
  Duty Cycle D = Ton / T = Vout / Vin = 5V / 12V = 41.7%.
  Average Vout = D * Vin.`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f10-v-buck-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Buck converter: switch, diode, inductor and the two current paths',
                        caption: 'The lesson’s bench converter drawn properly: Vin = 12 V reaches the output through the IRLZ44N MOSFET switch and L = 100 µH, C = 470 µF (25 V low-ESR) smooths Vout = 5 V, and the 1N5822 Schottky sits with its cathode at the switching node and anode at GND. Switch ON (D = 41.7%), current flows Vin → switch → L → load and VL = Vin − Vout = +7 V ramps iL up; switch OFF, the same current freewheels through the diode under VL = −5 V. Volt-second balance gives Vout = D · Vin, and the lesson’s ripple formula gives ΔIL ≈ 0.58 A at 50 kHz. The red panel is the Build It warning: without the diode the kickback exceeds 80 V and destroys the MOSFET.',
                        primary: true,
                        diagramId: 'syl-f10-d-buck-converter'
                      },
                      {
                        id: 'syl-f10-v-buck-waveforms',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'One period of iL, and Vout as a straight line in D',
                        caption: 'What the switch does inside one 20 µs period at 50 kHz: the gate is ON for 41.7% of the period, iL ramps up under +7 V and down under −5 V with ΔIL ≈ 0.58 A peak-to-peak, and it never reaches zero — that unbroken triangle is Continuous Conduction Mode. Below, the transfer law drawn: Vout = D · Vin is a straight line of slope Vin, passing through this lesson’s operating point (12 V in, D = 41.7%, 5.0 V out); the formula panel checks the practice question (24 V in, D = 0.25 → 6.0 V) against the same law.',
                        diagramId: 'syl-f10-p-buck-waveforms'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'N-Channel MOSFET', value: 'IRLZ44N' },
                        { name: 'High-Side Gate Driver (bootstrap)', value: 'e.g. IR2104 — required between PWM source and Q1 gate' },
                        { name: 'Schottky Rectifier Diode', value: '1N5822 (3A 40V)' },
                        { name: 'Toroid Power Inductor', value: '100 µH 3A' },
                        { name: 'Output Electrolytic Cap', value: '470 µF 25V Low-ESR' }
                      ],
                      schematicAscii: `  Vin ---[ Switch Q1 ]---+---[ L ]---+--- Vout
                      |           |
                   [Diode]       [ C ]
                      |           |
                     GND         GND
  PWM source ---[ High-side gate driver (bootstrap) ]---> Gate of Q1 — do NOT connect PWM directly to the gate`,
                      wiringSteps: [
                        'Place 100 µH inductor between switching node and Vout rail.',
                        'Connect 470 µF capacitor across Vout and GND.',
                        'Connect 1N5822 Schottky diode with anode to GND and cathode to switching node.',
                        'Connect MOSFET switch Q1 (IRLZ44N) between Vin and switching node — Q1 is the high-side switch, so its source rides on the switching node.',
                        'Fit a high-side gate driver (bootstrap) stage between the PWM source and Q1 gate, wired PWM source → driver → Q1 gate. Do NOT connect the logic-level PWM directly to the gate of the high-side FET: with its source on the switch node it would act only as a source follower, could never fully enhance, and the build cannot regulate as a direct-drive build.',
                        'Apply 50 kHz PWM to the switch via the gate driver at D = 41.7%: measure smooth 5.0V DC across output capacitor.'
                      ],
                      powerSupply: '12V DC Supply',
                      safetyNotes: ['Never run without the freewheeling diode! The inductive kickback will exceed 80V and instantly destroy the MOSFET switch.']
                    },
                    measureIt: {
                      tool: 'Oscilloscope',
                      mode: 'DC Coupled 20MHz',
                      testPoints: [
                        { point: 'Switching Node (Cathode of Diode)', probeConnection: 'Ch1 on Switch node, GND on system ground', expectedValue: 'Clean 0V to 12V square wave at 50 kHz' },
                        { point: 'Output Voltage Ripple', probeConnection: 'Ch2 AC-coupled on Vout', expectedValue: '< 50 mV peak-to-peak high frequency ripple' }
                      ],
                      abnormalReadingNotes: 'Large ringing spikes on the switching node indicate poor breadboard ground layout or missing diode snubber.'
                    },
                    troubleshootIt: {
                      symptom: 'Buck converter output voltage drops dramatically as soon as load is applied',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the inductor saturating (exceeding its rated DC saturation current Isat)?', yesNext: 'Replace with larger inductor with higher core saturation current rating', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Is the circuit running in open-loop without feedback duty cycle compensation?', yesNext: 'Add a feedback control loop (e.g. dedicated buck controller IC like LM2596 or MCU PWM adjustment)', noNext: 'Check for high ESR on output capacitors' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Instead of burning extra voltage as heat like a linear regulator, a buck converter switches power on and off thousands of times a second and uses an inductor to smooth it out.',
                      level2Engineering: 'In Continuous Conduction Mode (CCM), the inductor current never reaches zero. By Faraday’s law, average inductor voltage over a switching period is zero: (Vin - Vout) * Ton = Vout * Toff. Therefore, Vout = D * Vin, where D = Ton / T.',
                      level3Physics: 'Energy stored in the magnetic field of the core is E = 0.5 * L * I². During switch off, the collapsing magnetic field induces a forward EMF (L di/dt) that forces the Schottky diode into conduction, maintaining continuous current flow into the output capacitor.',
                      level4Math: 'Inductor ripple current ΔIL = (Vin - Vout) * D / (L * f_sw). Peak-to-peak output voltage ripple ΔVout = ΔIL / (8 * C * f_sw) + ΔIL * ESR_cap. Total converter loss P_loss = P_cond + P_sw + P_diode + P_core.',
                      level5Research: 'GaN-based multi-phase buck converters operate at frequencies exceeding 10 MHz with zero-voltage switching (ZVS), shrinking passive inductors to microscopic planar PCB coils and delivering > 98% efficiency for AI data center GPU power stages.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Buck Converter (ਬੱਕ ਕਨਵਰਟਰ / DC-DC ਸਟੈੱਪ-ਡਾਊਨ)',
                      simpleEnglish: 'A switching circuit that reduces DC voltage efficiently without wasting heat.',
                      punjabiText: 'ਬੱਕ ਕਨਵਰਟਰ (Buck Converter) ਵੋਲਟੇਜ ਨੂੰ ਬਿਨਾਂ ਗਰਮ ਹੋਏ ਘਟਾਉਣ ਵਾਲਾ ਸਰਕਟ ਹੈ। ਪੁਰਾਣੇ ਰੈਗੂਲੇਟਰ (ਜਿਵੇਂ 7805) ਵਾਧੂ ਵੋਲਟੇਜ ਨੂੰ ਗਰਮੀ ਬਣਾ ਕੇ ਸਾੜ ਦਿੰਦੇ ਸਨ। ਬੱਕ ਕਨਵਰਟਰ ਇੱਕ ਇੰਡਕਟਰ ਅਤੇ ਡਾਇਓਡ ਦੀ ਮਦਦ ਨਾਲ 90% ਤੋਂ ਵੱਧ ਕੁਸ਼ਲਤਾ (Efficiency) ਨਾਲ 12V ਤੋਂ 5V ਬਣਾ ਦਿੰਦਾ ਹੈ।',
                      practicalExample: 'ਤੁਹਾਡੀ ਗੱਡੀ ਵਿੱਚ 12V ਬੈਟਰੀ ਤੋਂ ਫੋਨ ਚਾਰਜ ਕਰਨ ਵਾਲਾ ਕਾਰ ਚਾਰਜਰ ਜੋ ਬਿਨਾਂ ਗਰਮ ਹੋਏ 5V ਦਿੰਦਾ ਹੈ।',
                      technicalInterpretation: 'ਇਹ ਸਵਿੱਚ ਨੂੰ ਇੱਕ ਸੈਕਿੰਡ ਵਿੱਚ 50,000 ਵਾਰ ਚਾਲੂ-ਬੰਦ ਕਰਦਾ ਹੈ (PWM Duty Cycle = Vout / Vin)। ਇੰਡਕਟਰ ਮੈਗਨੇਟਿਕ ਫੀਲਡ ਵਿੱਚ ਊਰਜਾ ਸੰਭਾਲ ਕੇ ਵੋਲਟੇਜ ਨੂੰ ਬਰਾਬਰ ਰੱਖਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-buck-1',
                        question: 'In an ideal Buck converter operating in Continuous Conduction Mode with Vin = 24 V and a duty cycle D = 0.25 (25%), what is the output voltage?',
                        options: [
                          '12.0 V',
                          '6.0 V',
                          '3.0 V',
                          '18.0 V'
                        ],
                        correctIndex: 1,
                        explanation: 'In CCM, Vout = D * Vin = 0.25 * 24 V = 6.0 V.',
                        difficulty: 'EASY'
                      }
                    ],
                    oneLineRevisionNote: 'Buck converter steps down voltage via inductor volt-second balance: Vout = D × Vin with >90% efficiency.'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'mod-10-02-boost-converters',
        folderId: 'folder-10-power-electronics',
        moduleNumber: 2,
        title: 'The Boost Step-Up Converter: High Voltage from Low-Voltage Sources',
        description: 'How an inductor combines stored magnetic kickback in series with the input voltage to step voltage up with > 90% efficiency.',
        chapters: [
          {
            id: 'ch-10-02-01-boost-fundamentals',
            moduleId: 'mod-10-02-boost-converters',
            folderId: 'folder-10-power-electronics',
            chapterNumber: 1,
            title: 'Boost Converter Topology & Operation',
            description: 'Inductor charging, diode conduction, volt-second balance, and output voltage formula Vout = Vin / (1 - D).',
            topics: [
              {
                id: 'top-10-02-01-01-boost-operation',
                chapterId: 'ch-10-02-01-boost-fundamentals',
                moduleId: 'mod-10-02-boost-converters',
                folderId: 'folder-10-power-electronics',
                topicNumber: 1,
                title: 'Inductor Energy Storage & Series Addition in Boost Converters',
                description: 'See how the collapsing magnetic field creates a voltage spike in series with Vin to charge the output capacitor to higher voltage.',
                lessons: [
                  {
                    id: 'lesson-10-boost-operation',
                    topicId: 'top-10-02-01-01-boost-operation',
                    chapterId: 'ch-10-02-01-boost-fundamentals',
                    moduleId: 'mod-10-02-boost-converters',
                    folderId: 'folder-10-power-electronics',
                    lessonNumber: 1,
                    title: 'The Boost Converter: Stepping Voltage UP Without a Transformer',
                    shortDescription: 'Discover how inductors boost a 3.7V lithium battery up to 5V or 12V: storing magnetic energy and kicking it in series with the input supply.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 35,
                    prerequisites: ['02 Basic Components', '10 Power Electronics'],
                    keyComponents: ['Power MOSFET (IRLZ44N)', '100µH Toroid Inductor', 'Schottky Diode (1N5822)', 'Low-ESR Filter Cap'],
                    whatIsIt: 'A Boost converter is a switch-mode DC-to-DC power converter that steps up an input voltage to a higher output voltage while stepping down current, conserving energy according to Pin ≈ Pout.',
                    whyDoWeNeedIt: 'Batteries produce low DC voltages (e.g. 3.7V from a Li-ion cell or 1.2V from an NiMH cell). White LEDs require 3.2V, USB devices need 5.0V, and audio amplifiers need 24V. A boost converter creates these higher voltages with over 90% efficiency without needing multiple heavy battery cells.',
                    physicalIntuition: 'A hydraulic ram pump: low-pressure water flows through a pipe, and when a valve suddenly slams shut, the momentum of the moving water forces a smaller volume of water up to a much higher reservoir.',
                    realWorldAnalogy: 'Slingshot momentum: stretching the elastic band stores potential energy, and releasing it launches the stone at a speed far higher than your hand could throw it directly.',
                    realWorldApplication: 'Smartphone USB power banks (boosting 3.7V LiPo to 5.0V USB), LED flashlights running from a single 1.5V AA battery, solar micro-inverters, and electric vehicle battery-to-inverter bus step-up.',
                    deepPunjabi: {
                      technicalTerm: 'Boost Converter (ਬੂਸਟ ਕਨਵਰਟਰ / ਸਟੈੱਪ-ਅੱਪ ਕਨਵਰਟਰ)',
                      simpleEnglish: 'A switching circuit that increases DC voltage without using a transformer.',
                      punjabiExplanation: 'ਬੂਸਟ ਕਨਵਰਟਰ (Boost Converter) ਘੱਟ ਵੋਲਟੇਜ (ਜਿਵੇਂ 3.7V ਬੈਟਰੀ) ਨੂੰ ਵੱਧ ਵੋਲਟੇਜ (ਜਿਵੇਂ 5V ਜਾਂ 12V) ਵਿੱਚ ਬਦਲਦਾ ਹੈ। ਜਦੋਂ ਸਵਿੱਚ ਬੰਦ ਹੁੰਦਾ ਹੈ, ਇੰਡਕਟਰ ਵਿੱਚ ਕਰੰਟ ਵਗਦਾ ਹੈ ਅਤੇ ਚੁੰਬਕੀ ਊਰਜਾ ਜਮ੍ਹਾਂ ਹੁੰਦੀ ਹੈ। ਜਦੋਂ ਸਵਿੱਚ ਖੁੱਲ੍ਹਦਾ ਹੈ, ਤਾਂ ਇੰਡਕਟਰ ਆਪਣੀ ਜਮ੍ਹਾਂ ਹੋਈ ਵੋਲਟੇਜ ਨੂੰ ਬੈਟਰੀ ਦੀ ਵੋਲਟੇਜ ਦੇ ਨਾਲ ਲੜੀਵਾਰ (Series) ਜੋੜ ਦਿੰਦਾ ਹੈ, ਜਿਸ ਨਾਲ ਆਊਟਪੁੱਟ ਤੇ ਉੱਚੀ ਵੋਲਟੇਜ ਮਿਲਦੀ ਹੈ।',
                      practicalMetaphor: 'ਜਿਵੇਂ ਪਾਣੀ ਦੇ ਝਟਕੇ (Water Hammer) ਨਾਲ ਦਬਾਅ ਅਚਾਨਕ ਬਹੁਤ ਵੱਧ ਜਾਂਦਾ ਹੈ।'
                    },
                    calculatorRef: {
                      formulaId: 'boost_duty_cycle',
                      name: 'Boost Converter Voltage (Vout = Vin / (1 - D))',
                      equation: 'Vout = Vin / (1 - D)',
                      description: 'Calculate output voltage from input voltage and duty cycle.'
                    },
                    workbenchRef: {
                      presetId: 'boost-converter-sim',
                      name: 'DC-DC Boost Converter',
                      category: 'Power Electronics',
                      description: 'Simulate inductor charging phase, freewheeling diode transfer, and capacitor ripple.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Boost Step-Up Converter Topology and Energy Flow',
                      description: 'Switch ON: Inductor charges from Vin to GND. Switch OFF: Inductor kicks, adding its forward EMF in series with Vin through the diode into the output.',
                      asciiArt: `  (+ Vin = 5V) ---[ Inductor L = 100 µH ]---+--->|---[ Schottky Diode ]---+---> (+ Vout = 12V)
                                            |                             |
                                      [ MOSFET Switch S ]           [ Capacitor C = 470 µF ]
                                            |                             |
  (GND) ------------------------------------+-----------------------------+---> (GND)
  
  When Switch S is ON: Inductor current ramps up, storing energy 1/2 L I^2.
  When Switch S is OFF: Inductor reverses polarity: Vout = Vin + V_inductor = Vin / (1 - D).`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f10-v-boost-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Boost converter: the inductor kick, added in series with Vin',
                        caption: 'The lesson’s bench converter drawn properly: Vin = 5 V feeds L = 100 µH (3 A toroid) into the switching node, the IRLZ44N MOSFET pulls that node to GND, and the 1N5822 Schottky passes it to Vout = 12 V with C = 470 µF (35 V low-ESR). Switch ON (D = 58%), VL = +5 V ramps iL up and stores E = ½·L·I² while the capacitor alone feeds the load; switch OFF, VL = Vin − Vout = −7 V and the inductor’s kick adds in series with Vin through the diode. Volt-second balance gives Vout = Vin / (1 − D) = 5 / 0.417 = 12.0 V, ΔIL ≈ 0.58 A at 50 kHz, and Measure It’s 12.4 V OFF-state node is Vout plus the diode drop. The red panel is the safety rule: never run a boost open-loop with no load — Vout can exceed 100 V.',
                        primary: true,
                        diagramId: 'syl-f10-d-boost-converter'
                      },
                      {
                        id: 'syl-f10-v-boost-waveforms',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'One period of iL, and Vout as a hyperbola in D',
                        caption: 'Inside one 20 µs period at 50 kHz the gate is ON for 58% of the time: iL ramps up gently under +5 V, then falls steeply under −7 V in the shorter OFF interval — the two volt-second areas balance, with ΔIL ≈ 0.58 A peak-to-peak. Below, why boost gain explodes: Vout = Vin / (1 − D) is a hyperbola, passing 10.0 V at D = 0.5, this lesson’s 12.0 V at D ≈ 58% (58.3%), and the practice question’s 12.5 V at D = 0.60, then racing toward infinity in theory while real losses limit practical gain to about 5× (Go Deeper).',
                        diagramId: 'syl-f10-p-boost-waveforms'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'N-Channel Logic MOSFET', value: 'IRLZ44N or STP55NF06L' },
                        { name: 'Power Toroid Inductor', value: '100 µH 3A rating' },
                        { name: 'Schottky Barrier Diode', value: '1N5822 (3A 40V)' },
                        { name: 'Low-ESR Output Capacitor', value: '470 µF 35V' },
                        { name: 'Input Decoupling Capacitor', value: '100 µF 25V' }
                      ],
                      schematicAscii: `  Vin ---[ Inductor ]---+--->| (Diode) ---> Vout
                        |                     |
                     [Switch]               [ C ]
                        |                     |
                       GND                   GND`,
                      wiringSteps: [
                        'Connect positive terminal of 5V DC supply through 100 µH power inductor to the Drain of the MOSFET.',
                        'Connect Source of MOSFET to power ground.',
                        'Connect anode of 1N5822 Schottky diode to MOSFET Drain; connect cathode to output positive terminal.',
                        'Connect 470 µF 35V capacitor between diode cathode and ground.',
                        'Connect 100 kΩ pull-down resistor from Gate to Source (the MOSFET-switch lesson uses 10 kΩ in the same role; both values work — 100 kΩ loads the driver less, while 10 kΩ holds the gate more firmly against coupled noise).',
                        'Apply 50 kHz PWM (≈58% duty cycle — exactly 58.3% for an ideal 12.0 V) to MOSFET Gate: verify clean ≈12.0V DC across output capacitor!'
                      ],
                      powerSupply: '5V DC 2A Bench Supply',
                      safetyNotes: ['Never operate a boost converter in open-loop without an output load or over-voltage protection; voltage can rise beyond 100V and explode the output capacitor!']
                    },
                    measureIt: {
                      tool: 'Oscilloscope',
                      mode: 'DC-Coupled 20MHz Bandwidth',
                      testPoints: [
                        { point: 'Switching Node (Drain of MOSFET)', probeConnection: 'Ch1 on Drain node, GND clip on input ground', expectedValue: 'Switches between 0.1V (MOSFET ON) and 12.4V (MOSFET OFF) at 50 kHz' },
                        { point: 'Inductor Current (via current probe or shunt)', probeConnection: 'Current probe around inductor lead', expectedValue: 'Triangular ramp waveform with positive DC bias (Continuous Conduction Mode)' }
                      ],
                      abnormalReadingNotes: 'If the switching node shows severe high-frequency ringing exceeding 25V, parasitic PCB inductance is ringing with MOSFET output capacitance Coss. Add an RC snubber (10Ω + 1nF) across the diode.'
                    },
                    troubleshootIt: {
                      symptom: 'Output voltage will not boost above input voltage (sits at Vin - 0.4V)',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the MOSFET gate receiving sufficient PWM drive voltage (> 4.5V for logic-level MOSFET)?', yesNext: 'Proceed to step 2', noNext: 'Increase gate drive voltage or use a dedicated MOSFET driver IC' },
                        { stepNumber: 2, checkDescription: 'Is the MOSFET installed backwards (Drain and Source reversed), causing its internal body diode to conduct permanently?', yesNext: 'Swap Drain and Source connections', noNext: 'Check inductor continuity' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'When you flick the switch off, the coiled wire creates a sudden electrical kick that pumps extra voltage into the battery bank.',
                      level2Engineering: 'In Continuous Conduction Mode (CCM), inductor volt-second balance requires that net volt-seconds over one cycle equal zero: Vin * Ton + (Vin - Vout) * Toff = 0. Solving for Vout yields Vout = Vin * (Ton + Toff) / Toff = Vin / (1 - D). As D approaches 1, theoretical voltage approaches infinity (practically limited to ~5x by inductor resistance and diode drops).',
                      level3Physics: 'Faraday’s law of induction states EMF = -L (di/dt). When the switch abruptly cuts off the inductor current, the collapsing magnetic flux lines cut across the coil turns in the reverse direction, inducing a positive voltage spike that forward-biases the Schottky diode.',
                      level4Math: 'Inductor current ripple ΔIL = Vin * D / (L * f_sw). Critical inductance for CCM is L_crit = (1 - D)² * D * R_load / (2 * f_sw). Right-Half-Plane (RHP) zero in the boost control-to-output transfer function: ω_z = R_load * (1 - D)² / L, which causes a 90° phase lag and limits feedback control loop bandwidth.',
                      level5Research: 'Interleaved multi-phase boost converters with coupled inductors cancel input ripple currents, shrinking input filter capacitance by 80% and providing bidirectional energy transfer in 400V-to-800V silicon-carbide (SiC) electric vehicle powertrains.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Boost Converter (ਬੂਸਟ ਕਨਵਰਟਰ)',
                      simpleEnglish: 'A circuit that steps up DC voltage efficiently.',
                      punjabiText: 'ਬੂਸਟ ਕਨਵਰਟਰ ਘੱਟ ਵੋਲਟੇਜ ਨੂੰ ਵੱਧ ਵੋਲਟੇਜ ਬਣਾਉਣ ਲਈ ਜਾਦੂਈ ਸਰਕਟ ਹੈ। ਪਾਵਰ ਬੈਂਕ ਵਿੱਚ ਲੱਗੀ 3.7V ਦੀ ਲਿਥੀਅਮ ਬੈਟਰੀ ਨੂੰ ਫੋਨ ਚਾਰਜ ਕਰਨ ਲਈ 5V ਬਣਾਉਣ ਲਈ ਬੂਸਟ ਕਨਵਰਟਰ ਹੀ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ। ਇਹ ਇੰਡਕਟਰ ਵਿੱਚ ਊਰਜਾ ਇਕੱਠੀ ਕਰਕੇ ਅੱਗੇ ਧੱਕਦਾ ਹੈ।',
                      practicalExample: 'ਤੁਹਾਡੇ ਪਾਵਰ ਬੈਂਕ (Power Bank) ਦੇ ਅੰਦਰਲਾ ਸਰਕਟ ਜੋ 3.7V ਬੈਟਰੀ ਤੋਂ 5V ਜਾਂ 9V ਫਾਸਟ ਚਾਰਜਿੰਗ ਆਊਟਪੁੱਟ ਦਿੰਦਾ ਹੈ।',
                      technicalInterpretation: 'ਡਿਊਟੀ ਸਾਈਕਲ D ਵਧਾਉਣ ਨਾਲ ਆਊਟਪੁੱਟ ਵੋਲਟੇਜ ਵੱਧਦੀ ਹੈ: Vout = Vin / (1 - D)। ਇੰਡਕਟਰ ਅਤੇ ਸ਼ੌਟਕੀ ਡਾਇਓਡ ਮਿਲ ਕੇ ਕੰਮ ਕਰਦੇ ਹਨ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-boost-1',
                        question: 'An ideal Boost converter operates in Continuous Conduction Mode with Vin = 5.0 V and a duty cycle D = 0.60 (60%). What is the theoretical output voltage Vout?',
                        options: [
                          '8.33 V',
                          '12.5 V',
                          '15.0 V',
                          '2.0 V'
                        ],
                        correctIndex: 1,
                        explanation: 'Vout = Vin / (1 - D) = 5.0 V / (1 - 0.60) = 5.0 V / 0.40 = 12.5 V.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'A boost converter steps up voltage via inductor kickback in series with Vin: Vout = Vin / (1 - D) with >90% efficiency.'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
];
