// src/lib/research/classifier.ts
import { QuestionCategory } from './types';

export interface ClassificationResult {
  category: QuestionCategory;
  confidence: number;
  extractedPartNumbers: string[];
  extractedParameters: string[];
  intentDescription: string;
}

// Regex for typical electronics component part numbers
// e.g., IRFZ44N, IRLZ44N, LM358, LM358B, NE555, 1N4148, 1N4007, 2N3904, 2N2222, ESP32, STM32F103, ATmega328P, BSS138, TPS5430
const COMPONENT_PART_REGEX = /\b([12]N\d{3,4}[A-Z]?|IR[F|L][Z|P|B]?\d{2,4}[A-Z]*|LM\d{2,4}[A-Z]*|NE\d{3}[A-Z]*|TL\d{3,4}[A-Z]*|OPA\d{3,4}[A-Z]*|TPS\d{4,5}[A-Z]*|MAX\d{3,4}[A-Z]*|MCP\d{3,5}[A-Z]*|ESP(?:32|8266)[A-Z0-9-]*|STM32[A-Z0-9-]*|ATmega\d{2,4}[A-Z]*|BSS\d{2,4}[A-Z]*|2SC\d{3,4}|2SA\d{3,4}|BC\d{3,4}[A-Z]?)\b/gi;

const PARAMETER_PATTERNS: Array<{ regex: RegExp; name: string }> = [
  { regex: /\b(rds\s*\(?on\)?|on-?state\s*resistance)\b/i, name: 'RDS(on)' },
  { regex: /\b(vgs\s*\(?th\)?|gate\s*threshold)\b/i, name: 'VGS(th)' },
  { regex: /\b(vds\s*\(?max\)?|drain-?source\s*voltage)\b/i, name: 'VDS(max)' },
  { regex: /\b(vce\s*\(?sat\)?|collector-?emitter\s*saturation)\b/i, name: 'VCE(sat)' },
  { regex: /\b(forward\s*voltage|vf)\b/i, name: 'VF' },
  { regex: /\b(reverse\s*voltage|breakdown\s*voltage|vbr|vr)\b/i, name: 'VBR' },
  { regex: /\b(slew\s*rate|sr)\b/i, name: 'Slew Rate' },
  { regex: /\b(gain\s*bandwidth|gbw|gbwp)\b/i, name: 'GBW' },
  { regex: /\b(quiescent\s*current|iq)\b/i, name: 'IQ' },
  { regex: /\b(input\s*offset\s*voltage|vos)\b/i, name: 'VOS' },
  { regex: /\b(thermal\s*resistance|rtheta|rth\s*ja|rth\s*jc)\b/i, name: 'RθJA' },
  { regex: /\b(package|to-220|soic|dip-8|sot-23|to-247|qfn)\b/i, name: 'Package' },
  { regex: /\b(pinout|pin\s*diagram|pin\s*configuration)\b/i, name: 'Pinout' }
];

export function classifyResearchQuery(query: string): ClassificationResult {
  const q = query.trim();
  const lower = q.toLowerCase();

  // Extract component numbers
  const matchedParts = q.match(COMPONENT_PART_REGEX) || [];
  const extractedPartNumbers = Array.from(new Set(matchedParts.map(p => p.toUpperCase())));

  // Extract electrical parameters
  const extractedParameters: string[] = [];
  PARAMETER_PATTERNS.forEach(p => {
    if (p.regex.test(q)) {
      extractedParameters.push(p.name);
    }
  });

  // 1. Comparison / Replacement
  if (
    lower.includes('replace') ||
    lower.includes('replacement') ||
    lower.includes('alternative') ||
    lower.includes('equivalent') ||
    lower.includes('substitute') ||
    lower.includes('compare') ||
    lower.includes('vs ') ||
    lower.includes('versus') ||
    (extractedPartNumbers.length >= 2 && (lower.includes('or') || lower.includes('and') || lower.includes('differ')))
  ) {
    return {
      category: 'COMPARISON',
      confidence: 0.95,
      extractedPartNumbers,
      extractedParameters,
      intentDescription: 'Evaluating component equivalence, substitution, or comparative specs.'
    };
  }

  // 2. Troubleshooting
  if (
    lower.includes('why is') ||
    lower.includes('overheating') ||
    lower.includes('smoking') ||
    lower.includes('burned') ||
    lower.includes('not working') ||
    lower.includes('oscillating') ||
    lower.includes('troubleshoot') ||
    lower.includes('fault') ||
    lower.includes('blown') ||
    lower.includes('failing') ||
    lower.includes('shorted')
  ) {
    return {
      category: 'TROUBLESHOOTING',
      confidence: 0.92,
      extractedPartNumbers,
      extractedParameters,
      intentDescription: 'Diagnosing hardware failure, unexpected thermal behavior, or circuit bug.'
    };
  }

  // 3. Standards / Compliance
  if (
    lower.includes('standard') ||
    lower.includes('ipc-') ||
    lower.includes('jedec') ||
    lower.includes('iec ') ||
    lower.includes('iso ') ||
    lower.includes('ul94') ||
    lower.includes('rohs') ||
    lower.includes('reach compliance')
  ) {
    return {
      category: 'STANDARDS',
      confidence: 0.90,
      extractedPartNumbers,
      extractedParameters,
      intentDescription: 'Inquiring about institutional, manufacturing, or regulatory standards.'
    };
  }

  // 4. Application Notes & Reference Designs
  if (
    lower.includes('application note') ||
    lower.includes('app note') ||
    lower.includes('reference design') ||
    lower.includes('layout guideline') ||
    lower.includes('an-') ||
    lower.includes('ti appnote')
  ) {
    return {
      category: 'APPLICATION_NOTE',
      confidence: 0.92,
      extractedPartNumbers,
      extractedParameters,
      intentDescription: 'Searching for manufacturer application circuits or layout guidelines.'
    };
  }

  // 5. Current Information / Stock / Revision
  if (
    lower.includes('current stock') ||
    lower.includes('availability') ||
    lower.includes('lead time') ||
    lower.includes('price') ||
    lower.includes('latest revision') ||
    lower.includes('active or obsolete') ||
    lower.includes('lifecycle status') ||
    lower.includes('eol')
  ) {
    return {
      category: 'CURRENT_INFORMATION',
      confidence: 0.88,
      extractedPartNumbers,
      extractedParameters,
      intentDescription: 'Checking market lifecycle, stock availability, or latest silicon revision.'
    };
  }

  // 6. Explicit Calculations & Design Checks
  const hasCalculationVerb =
    lower.includes('calculate') ||
    lower.includes('how much power') ||
    lower.includes('power dissipation') ||
    lower.includes('can it switch') ||
    lower.includes('can i run') ||
    lower.includes('temperature rise') ||
    lower.includes('heatsink size') ||
    lower.includes('margin') ||
    (extractedPartNumbers.length > 0 && /\b(at\s+\d+|with\s+\d+|for\s+\d+)\s*(a|ma|v|mv|w|mw|hz|khz)\b/i.test(q));

  if (hasCalculationVerb) {
    return {
      category: lower.includes('can') || lower.includes('margin') ? 'DESIGN' : 'CALCULATION',
      confidence: 0.91,
      extractedPartNumbers,
      extractedParameters,
      intentDescription: 'Deterministic engineering calculation or component operating limit check.'
    };
  }

  // 7. Datasheet & Pinouts
  if (
    lower.includes('datasheet') ||
    lower.includes('pinout') ||
    lower.includes('pin diagram') ||
    lower.includes('package') ||
    lower.includes('footprint')
  ) {
    return {
      category: 'DATASHEET',
      confidence: 0.95,
      extractedPartNumbers,
      extractedParameters,
      intentDescription: 'Retrieving official manufacturer datasheet documents, pin definitions, or packages.'
    };
  }

  // 8. Specific Electrical Parameter / Specification
  if (extractedParameters.length > 0 || (extractedPartNumbers.length > 0 && (lower.includes('what is the') || lower.includes('how much') || lower.includes('maximum') || lower.includes('limit')))) {
    return {
      category: 'SPECIFICATION',
      confidence: 0.93,
      extractedPartNumbers,
      extractedParameters,
      intentDescription: 'Querying specific electrical limits, characteristics, or test conditions.'
    };
  }

  // 9. Component Query
  if (extractedPartNumbers.length > 0) {
    return {
      category: 'COMPONENT',
      confidence: 0.89,
      extractedPartNumbers,
      extractedParameters,
      intentDescription: `Investigating electronic component ${extractedPartNumbers.join(', ')}.`
    };
  }

  // 10. Circuit topology
  if (
    lower.includes('circuit') ||
    lower.includes('schematic') ||
    lower.includes('buck converter') ||
    lower.includes('boost converter') ||
    lower.includes('h-bridge') ||
    lower.includes('voltage divider') ||
    lower.includes('filter') ||
    lower.includes('oscillator') ||
    lower.includes('charge pump')
  ) {
    return {
      category: 'CIRCUIT',
      confidence: 0.85,
      extractedPartNumbers,
      extractedParameters,
      intentDescription: 'Inquiring about circuit topology, operation, or component values.'
    };
  }

  // 11. Conceptual / Physics
  if (
    lower.startsWith('what is') ||
    lower.startsWith('how does') ||
    lower.startsWith('explain') ||
    lower.includes('working principle') ||
    lower.includes('difference between') ||
    lower.includes('physics') ||
    lower.includes('theory')
  ) {
    return {
      category: 'CONCEPTUAL',
      confidence: 0.90,
      extractedPartNumbers,
      extractedParameters,
      intentDescription: 'Theoretical physics, semiconductor mechanisms, or fundamental concepts.'
    };
  }

  // Default
  return {
    category: 'RESEARCH',
    confidence: 0.75,
    extractedPartNumbers,
    extractedParameters,
    intentDescription: 'General engineering research and technical literature inquiry.'
  };
}
