// src/lib/research/types.ts

export type QuestionCategory =
  | 'CONCEPTUAL'
  | 'COMPONENT'
  | 'DATASHEET'
  | 'SPECIFICATION'
  | 'CIRCUIT'
  | 'DESIGN'
  | 'TROUBLESHOOTING'
  | 'COMPARISON'
  | 'CURRENT_INFORMATION'
  | 'APPLICATION_NOTE'
  | 'STANDARDS'
  | 'CALCULATION'
  | 'RESEARCH';

export type SourceType =
  | 'MANUFACTURER_DATASHEET'
  | 'MANUFACTURER_PRODUCT_PAGE'
  | 'APPLICATION_NOTE'
  | 'REFERENCE_DESIGN'
  | 'STANDARD'
  | 'GOVERNMENT'
  | 'ACADEMIC'
  | 'TEXTBOOK'
  | 'TECHNICAL_PUBLICATION'
  | 'GENERAL_WEB';

export type VerificationBadge =
  | 'MANUFACTURER DATASHEET'
  | 'OFFICIAL PRODUCT PAGE'
  | 'APPLICATION NOTE'
  | 'ACADEMIC SOURCE'
  | 'TEXTBOOK'
  | 'WEB SOURCE'
  | 'CALCULATED'
  | 'INFERRED'
  | 'UNVERIFIED';

export type SupportStatus =
  | 'SUPPORTED'
  | 'PARTIALLY_SUPPORTED'
  | 'NOT_SUPPORTED'
  | 'CONFLICTING'
  | 'UNVERIFIED';

export interface PinoutEntry {
  pinNumber: number;
  pinName: string;
  function: string;
  sourcePage?: number;
  description?: string;
}

export interface RatingEntry {
  parameter: string;
  symbol: string;
  min?: number;
  max: number;
  unit: string;
  conditions?: string;
  sourceLocation?: string; // e.g. "Page 1, Absolute Maximum Ratings"
}

export interface OperatingConditionEntry {
  parameter: string;
  symbol: string;
  min?: number;
  typ?: number;
  max?: number;
  unit: string;
  conditions?: string;
  sourceLocation?: string;
}

export interface ElectricalCharacteristic {
  parameter: string;
  symbol: string;
  min?: number | string;
  typ?: number | string;
  max?: number | string;
  unit: string;
  testCondition: string;
  sourceLocation?: string;
}

export interface ThermalCharacteristic {
  parameter: string;
  symbol: string;
  min?: number;
  typ?: number;
  max?: number;
  unit: string;
  conditions?: string;
  sourceLocation?: string;
}

export interface SwitchingCharacteristic {
  parameter: string;
  symbol: string;
  min?: number;
  typ?: number;
  max?: number;
  unit: string;
  testCondition: string;
  sourceLocation?: string;
}

export interface DatasheetRecord {
  id: string;
  manufacturer: string;
  partNumber: string;
  category?: string;
  description: string;
  package: string;
  pinCount: number;
  pinout: PinoutEntry[];
  absoluteMaximumRatings: RatingEntry[];
  recommendedOperatingConditions: OperatingConditionEntry[];
  electricalCharacteristics: ElectricalCharacteristic[];
  thermalCharacteristics: ThermalCharacteristic[];
  switchingCharacteristics: SwitchingCharacteristic[];
  mechanicalInformation?: string;
  orderingInformation?: string;
  applicationInformation?: string;
  revision?: string;
  publicationDate?: string;
  sourceURL: string;
  documentURL?: string;
  isVerified: boolean;
  extractionStatus: 'VERIFIED' | 'TABLE_EXTRACTION_UNVERIFIED' | 'UNVERIFIED';
}

export interface ClaimEvidence {
  claimId: string;
  claimText: string;
  claimType: 'SPECIFICATION' | 'LIMIT' | 'PHYSICS' | 'APPLICATION' | 'CALCULATION' | 'INFERENCE' | 'COMPARISON';
  sourceId: string;
  sourceType: SourceType;
  sourceLocation: string; // e.g., "Page 2, Table 2: Electrical Characteristics"
  supportStatus: SupportStatus;
  confidence: number; // 0 to 1
  quoteOrParaphrase: {
    text: string;
    isExactQuote: boolean;
  };
}

export interface SourceConflict {
  parameter: string;
  sourceA: {
    sourceName: string;
    manufacturer: string;
    value: string;
    condition?: string;
    url?: string;
  };
  sourceB: {
    sourceName: string;
    manufacturer: string;
    value: string;
    condition?: string;
    url?: string;
  };
  difference: string;
  possibleExplanation: string;
  verifiedConclusion: string;
}

export interface ComponentComparison {
  parts: string[];
  parameters: Array<{
    name: string;
    category: string;
    values: Record<string, string>;
    status: 'SUPPORTED' | 'PARTIALLY_SUPPORTED' | 'UNAVAILABLE';
  }>;
  replacementAnalysis?: {
    originalPart: string;
    candidatePart: string;
    compatibility: {
      electrical: boolean;
      pin: boolean;
      thermal: boolean;
      application: boolean;
    };
    isDropIn: boolean;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'INCOMPATIBLE';
    notes: string[];
    recommendations: string[];
  };
}

export interface CalculatedEngineeringValue {
  id: string;
  name: string;
  formula: string;
  inputs: Record<string, { value: number; unit: string; source: 'DATASHEET' | 'USER_CIRCUIT' | 'ASSUMPTION' }>;
  result: {
    value: number;
    unit: string;
    formatted: string;
  };
  assumptions: string[];
  safetyWarnings: string[];
  derivationSteps: string[];
}

export interface ResearchSourceItem {
  id: string;
  title: string;
  url: string;
  sourceType: SourceType;
  priority: number; // 1 (highest) to 8 (lowest)
  freshness?: string;
  isOffline?: boolean;
  domain?: string;
}

export interface ResearchSession {
  id: string;
  query: string;
  timestamp: string;
  category: QuestionCategory;
  identifiedPart?: {
    partNumber: string;
    manufacturer: string;
    package?: string;
    variant?: string;
  };
  answer: string;
  sections: {
    identification?: string;
    whatItIs?: string;
    keyVerifiedSpecs?: Array<{
      parameter: string;
      value: string;
      condition: string;
      source: string;
      status: SupportStatus;
    }>;
    operatingConditions?: string;
    importantLimitations?: string;
    applicationInfo?: string;
    calculatedValues?: CalculatedEngineeringValue[];
    designConsiderations?: string;
    conflicts?: SourceConflict[];
    comparison?: ComponentComparison;
    sourceEvidence?: ClaimEvidence[];
    warnings?: string[];
  };
  sources: ResearchSourceItem[];
  claims: ClaimEvidence[];
  provider: string;
  model: string;
  verificationState: 'VERIFIED' | 'SOURCE_SUPPORTED' | 'CALCULATED' | 'INFERRED' | 'UNVERIFIED' | 'CONFLICTING';
  /**
   * How this answer was actually produced (P1.8, 2026-11-17) — shown in the UI
   * next to the provider so a local or fallback answer is never mistaken for a
   * live-grounded one:
   * - GROUNDED_WEB: a live grounded call returned web sources for this query.
   * - UNGROUNDED_MODEL: a model answered but retrieved no sources.
   * - LOCAL_ONLY: no live call was made (local deterministic engine + local
   *   datasheet store only).
   * - GROUNDED_CALL_FAILED: a live grounded call was attempted and failed;
   *   the answer is the local fallback.
   */
  retrievalState: 'GROUNDED_WEB' | 'UNGROUNDED_MODEL' | 'LOCAL_ONLY' | 'GROUNDED_CALL_FAILED';
}

export interface ResearchRequest {
  query: string;
  context?: any[];
  userOperatingConditions?: {
    voltage?: number;
    current?: number;
    ambientTempC?: number;
    frequencyHz?: number;
    loadResistor?: number;
  };
}

export interface ResearchResponse {
  success: boolean;
  session: ResearchSession;
  error?: string;
  message?: string;
}
