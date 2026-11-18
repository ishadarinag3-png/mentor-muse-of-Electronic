// src/lib/ai/serverResearchEngine.ts
import {
  ResearchRequest,
  ResearchResponse,
  ResearchSession,
  ResearchSourceItem,
  ClaimEvidence,
  DatasheetRecord,
  SourceConflict,
  CalculatedEngineeringValue,
  ComponentComparison
} from '../research/types';
import { classifyResearchQuery, ClassificationResult } from '../research/classifier';
import { identifyComponentDetails, IdentifiedPartInfo } from '../research/partIdentifier';
import { findDatasheetsByPartNumber } from '../research/authoritativeDatasheets';
import { generateSearchPlan, classifySourceUrl } from '../research/searchQueryGenerator';
import { calculateComponentOperatingMetrics } from '../research/calculationBridge';
import { analyzeComponentReplacement } from '../research/replacementAnalyzer';
import { detectDatasheetConflicts } from '../research/conflictDetector';
import { buildClaimEvidenceGraph } from '../research/claimEvidenceEngine';
import {
  getSecureGeminiClient,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_MAX_OUTPUT_TOKENS,
  redactSensitiveInfo
} from '../server/geminiSecurity';

export async function executeResearchQuery(
  req: ResearchRequest
): Promise<ResearchResponse> {
  const query = req.query.trim();
  const timestamp = new Date().toISOString();
  const sessionId = `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  // Step 1: Query Classification
  const classification = classifyResearchQuery(query);
  const primaryPart = classification.extractedPartNumbers[0];

  // Step 2: Part & Manufacturer Identification
  const partInfo = primaryPart ? identifyComponentDetails(primaryPart) : undefined;

  // Step 3: Authoritative Datasheet Retrieval
  const authoritativeDatasheets = primaryPart ? findDatasheetsByPartNumber(primaryPart) : [];
  const hasAuthoritative = authoritativeDatasheets.length > 0;
  const primaryDatasheet = authoritativeDatasheets[0];

  // Step 4: Search Planning & URL Priority
  generateSearchPlan(query, primaryPart, classification.category);
  const sources: ResearchSourceItem[] = [];

  // Add authoritative datasheets as Priority 1 sources
  authoritativeDatasheets.forEach((ds) => {
    const urlMeta = classifySourceUrl(ds.sourceURL, `${ds.manufacturer} Datasheet`);
    sources.push({
      id: `src_auth_${ds.id}`,
      title: `${ds.manufacturer} — ${ds.partNumber} Official Datasheet (${ds.package})`,
      url: ds.sourceURL,
      sourceType: 'MANUFACTURER_DATASHEET',
      priority: 1,
      freshness: ds.publicationDate || ds.revision || 'Authoritative Manufacturer Record',
      isOffline: true,
      domain: urlMeta.domain || 'official manufacturer portal'
    });
  });

  // Step 5: Deterministic Calculations
  const calculatedValues = primaryDatasheet
    ? calculateComponentOperatingMetrics(primaryDatasheet, req.userOperatingConditions)
    : [];

  // Step 6: Replacement / Comparison Analysis
  const isComparisonQuery = classification.category === 'COMPARISON' || classification.extractedPartNumbers.length >= 2;
  const comparison = isComparisonQuery && classification.extractedPartNumbers.length >= 2
    ? analyzeComponentReplacement(classification.extractedPartNumbers[0], classification.extractedPartNumbers[1])
    : (isComparisonQuery && primaryPart && classification.extractedPartNumbers.length === 1
      ? analyzeComponentReplacement(primaryPart, 'LM358B') // comparison against next-gen equivalent
      : undefined);

  // Step 7: Conflict Detection across manufacturers
  const conflicts = primaryPart ? detectDatasheetConflicts(primaryPart) : [];

  // Step 8: Claim-Evidence Mapping
  const claims: ClaimEvidence[] = buildClaimEvidenceGraph(authoritativeDatasheets, query);

  // Step 9: Web Retrieval (via server-side Gemini client if configured)
  let webSynthesis = '';
  let providerUsed = 'Local Deterministic Engineering Engine';
  let modelUsed = 'Deterministic Verified Rules';
  // P1.8: track how the answer was actually produced, so the session can be
  // labelled honestly (see ResearchSession.retrievalState).
  let retrievalState: ResearchSession['retrievalState'] = 'LOCAL_ONLY';

  const ai = getSecureGeminiClient();
  if (ai) {
    try {
      const modelName = DEFAULT_GEMINI_MODEL;

      const promptForLLM = `
You are the Senior Electronics Engineering Research & Verification Engine.
User Question: "${query}"

QUERY CLASSIFICATION: ${classification.category} (${classification.intentDescription})
${primaryPart ? `IDENTIFIED COMPONENT: ${primaryPart} (${partInfo?.manufacturer})` : ''}

VERIFIED EVIDENCE FROM AUTHORITATIVE DATASHEET:
${hasAuthoritative ? `
Manufacturer: ${primaryDatasheet.manufacturer}
Part Number: ${primaryDatasheet.partNumber}
Package: ${primaryDatasheet.package} (Pin count: ${primaryDatasheet.pinCount})
Pinout: ${JSON.stringify(primaryDatasheet.pinout)}
Absolute Maximum Ratings: ${JSON.stringify(primaryDatasheet.absoluteMaximumRatings)}
Recommended Operating Conditions: ${JSON.stringify(primaryDatasheet.recommendedOperatingConditions)}
Electrical Characteristics (with exact Test Conditions): ${JSON.stringify(primaryDatasheet.electricalCharacteristics)}
Thermal Resistance: ${JSON.stringify(primaryDatasheet.thermalCharacteristics)}
` : 'NO LOCAL AUTHORITATIVE DATASHEET IN LOCAL STORE. Rely on real manufacturer documents via web search if available.'}

DETERMINISTIC WORKBENCH CALCULATIONS:
${calculatedValues.map(c => `- ${c.name}: Formula ${c.formula}, Result = ${c.result.formatted} (${c.derivationSteps.join('; ')})`).join('\n')}

${conflicts.length > 0 ? `SOURCE CONFLICTS DETECTED: ${JSON.stringify(conflicts)}` : ''}
${comparison ? `REPLACEMENT ANALYSIS: ${JSON.stringify(comparison.replacementAnalysis)}` : ''}

CRITICAL RULES:
1. Distinguish ABSOLUTE MAXIMUM RATINGS from RECOMMENDED OPERATING CONDITIONS.
2. Distinguish TYPICAL from GUARANTEED (MIN/MAX) values and preserve test conditions (e.g. Vgs=10V, Id=25A, 25°C).
3. Do NOT invent datasheet values or cite fake URLs.
4. If a value is unknown, state "UNKNOWN" or "UNVERIFIED".
5. Structure your output clearly into these specific markdown sections:
### 1. IDENTIFICATION
### 2. WHAT THE COMPONENT IS
### 3. KEY VERIFIED SPECIFICATIONS
### 4. OPERATING CONDITIONS
### 5. IMPORTANT LIMITATIONS & ABSOLUTE MAXIMUM RATINGS
### 6. APPLICATION INFORMATION & PINOUT
### 7. CALCULATED ENGINEERING VALUES
### 8. DESIGN CONSIDERATIONS & SAFETY MARGINS
### 9. SOURCE EVIDENCE & PROVENANCE
### 10. WARNINGS / UNCERTAINTIES
`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents: promptForLLM,
        config: {
          systemInstruction: 'You are an exacting Electronics Research Specialist. You never hallucinate specifications. You strictly distinguish typical characteristics from absolute maximum limits.',
          maxOutputTokens: DEFAULT_MAX_OUTPUT_TOKENS,
          tools: [{ googleSearch: {} }]
        }
      });

      webSynthesis = response.text || '';
      providerUsed = 'Google Gemini (Web Grounded)';
      modelUsed = modelName;

      // Extract web search grounding chunks if present
      interface GroundingChunkLike {
        web?: { uri?: string; title?: string };
      }
      const groundingChunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks ??
        []) as unknown as GroundingChunkLike[];
      // The call only counts as grounded if it actually retrieved sources.
      retrievalState = groundingChunks.some((c) => c.web?.uri) ? 'GROUNDED_WEB' : 'UNGROUNDED_MODEL';
      groundingChunks.forEach((chunk, i: number) => {
        if (chunk.web?.uri) {
          const urlInfo = classifySourceUrl(chunk.web.uri, chunk.web.title);
          sources.push({
            id: `src_web_${i}`,
            title: chunk.web.title || `Web Reference ${i+1}`,
            url: chunk.web.uri,
            sourceType: urlInfo.sourceType,
            priority: urlInfo.priority,
            freshness: 'Retrieved during active research',
            isOffline: false,
            domain: urlInfo.domain
          });
        }
      });
    } catch (err: unknown) {
      const errMessage =
        err instanceof Error
          ? err.message
          : typeof (err as { message?: unknown } | null)?.message === 'string'
            ? String((err as { message: string }).message)
            : '';
      console.warn('Gemini research generation fallback triggered:', redactSensitiveInfo(errMessage));
      providerUsed = 'Local Deterministic Engineering Engine (Fallback)';
      retrievalState = 'GROUNDED_CALL_FAILED';
      webSynthesis = '';
    }
  }

  // Fallback to deterministic report if LLM did not run or had an error
  if (!webSynthesis) {
    webSynthesis = generateDeterministicResearchReport({
      query,
      classification,
      primaryDatasheet,
      calculatedValues,
      conflicts,
      comparison,
      partInfo
    });
  }

  // Build section items for frontend rendering
  const keyVerifiedSpecs: Array<{
    parameter: string;
    value: string;
    condition: string;
    source: string;
    status: 'SUPPORTED' | 'PARTIALLY_SUPPORTED' | 'NOT_SUPPORTED' | 'CONFLICTING' | 'UNVERIFIED';
  }> = [];

  if (primaryDatasheet) {
    primaryDatasheet.electricalCharacteristics.forEach(elec => {
      const valStr = elec.typ !== undefined
        ? `${elec.typ} ${elec.unit} (typ)${elec.max !== undefined ? `, max ${elec.max} ${elec.unit}` : ''}`
        : (elec.max !== undefined ? `max ${elec.max} ${elec.unit}` : (elec.min !== undefined ? `min ${elec.min} ${elec.unit}` : 'N/A'));

      keyVerifiedSpecs.push({
        parameter: `${elec.parameter} (${elec.symbol})`,
        value: valStr,
        condition: elec.testCondition,
        source: `${primaryDatasheet.manufacturer} Datasheet`,
        status: 'SUPPORTED'
      });
    });
  }

  const session: ResearchSession = {
    id: sessionId,
    query,
    timestamp,
    category: classification.category,
    identifiedPart: primaryPart ? {
      partNumber: primaryPart,
      manufacturer: primaryDatasheet?.manufacturer || partInfo?.manufacturer || 'Unknown',
      package: primaryDatasheet?.package || partInfo?.packageType,
      variant: partInfo?.variant
    } : undefined,
    answer: webSynthesis,
    sections: {
      identification: primaryPart ? `${primaryPart} by ${primaryDatasheet?.manufacturer || partInfo?.manufacturer}` : undefined,
      whatItIs: primaryDatasheet?.description || partInfo?.notes,
      keyVerifiedSpecs,
      operatingConditions: primaryDatasheet ? `${primaryDatasheet.recommendedOperatingConditions.map(r => `${r.parameter}: min ${r.min ?? 'N/A'}, typ ${r.typ ?? 'N/A'}, max ${r.max ?? 'N/A'} ${r.unit} (${r.conditions || 'General'})`).join('\n')}` : undefined,
      importantLimitations: primaryDatasheet ? `${primaryDatasheet.absoluteMaximumRatings.map(a => `${a.parameter} (${a.symbol}): max ${a.max} ${a.unit} [${a.conditions || 'TJ max'}]`).join('\n')}` : undefined,
      applicationInfo: primaryDatasheet?.applicationInformation || partInfo?.notes,
      calculatedValues,
      designConsiderations: calculatedValues.length > 0 ? calculatedValues.flatMap(c => c.safetyWarnings).join('\n') : undefined,
      conflicts,
      comparison,
      sourceEvidence: claims,
      warnings: conflicts.length > 0 ? ['Multiple manufacturer specifications differ. Do not assume cross-manufacturer identicality.'] : []
    },
    sources,
    claims,
    provider: providerUsed,
    model: modelUsed,
    retrievalState,
    // P1.8 honest session labelling: 'VERIFIED' is reserved for a live grounded
    // answer backed by the local authoritative datasheet store. A response
    // with no sources, an ungrounded model answer, or a failed grounded call
    // (local fallback) is labelled INFERRED — never verified/sourced. A purely
    // local answer backed by the local datasheet store is SOURCE_SUPPORTED,
    // with the provider string and retrievalState making the locality visible.
    verificationState:
      conflicts.length > 0
        ? 'CONFLICTING'
        : retrievalState === 'GROUNDED_CALL_FAILED' || retrievalState === 'UNGROUNDED_MODEL' || sources.length === 0
          ? 'INFERRED'
          : retrievalState === 'GROUNDED_WEB'
            ? hasAuthoritative
              ? 'VERIFIED'
              : 'SOURCE_SUPPORTED'
            : hasAuthoritative
              ? 'SOURCE_SUPPORTED'
              : 'INFERRED'
  };

  return {
    success: true,
    session
  };
}

function generateDeterministicResearchReport(params: {
  query: string;
  classification: ClassificationResult;
  primaryDatasheet?: DatasheetRecord;
  calculatedValues: CalculatedEngineeringValue[];
  conflicts: SourceConflict[];
  comparison?: ComponentComparison;
  partInfo?: IdentifiedPartInfo;
}): string {
  const { query, classification, primaryDatasheet, calculatedValues, conflicts, comparison, partInfo } = params;

  if (comparison && comparison.replacementAnalysis) {
    const rep = comparison.replacementAnalysis;
    return `### 1. IDENTIFICATION & COMPARISON
**Components Analyzed:** ${comparison.parts.join(' vs ')}
**Compatibility Verdict:** ${rep.isDropIn ? 'DIRECT DROP-IN COMPATIBLE' : (rep.riskLevel === 'HIGH' ? 'INCOMPATIBLE / HIGH RISK' : 'CONDITIONAL REPLACEMENT')}
**Risk Level:** ${rep.riskLevel}

### 2. COMPATIBILITY BREAKDOWN
- **Electrical Compatibility:** ${rep.compatibility.electrical ? 'PASS (Ratings matched or superior)' : 'FAIL (Gate drive, threshold, or voltage limit mismatch)'}
- **Pinout Compatibility:** ${rep.compatibility.pin ? 'PASS (Identical footprint & pin assignment)' : 'FAIL (Pinout or package divergence)'}
- **Thermal Compatibility:** ${rep.compatibility.thermal ? 'PASS' : 'WARNING (Different package thermal resistance)'}
- **Application Compatibility:** ${rep.compatibility.application ? 'PASS' : 'CHECK NEEDED'}

### 3. KEY ENGINEERING NOTES
${rep.notes.map((n: string) => `- ${n}`).join('\n')}

### 4. RECOMMENDATIONS
${rep.recommendations.map((r: string) => `- ${r}`).join('\n')}

### 5. SOURCE EVIDENCE
Both component profiles cross-checked against authoritative manufacturer records with MIN/TYP/MAX parameter tracking.`;
  }

  if (primaryDatasheet) {
    return `### 1. IDENTIFICATION
**Component:** ${primaryDatasheet.partNumber}
**Manufacturer:** ${primaryDatasheet.manufacturer}
**Package:** ${primaryDatasheet.package} (${primaryDatasheet.pinCount} pins)
**Revision / Date:** ${primaryDatasheet.revision || 'Authoritative'} (${primaryDatasheet.publicationDate || 'Verified'})

### 2. WHAT THE COMPONENT IS
${primaryDatasheet.description}

### 3. KEY VERIFIED SPECIFICATIONS (ELECTRICAL CHARACTERISTICS)
*Note: Test conditions preserved. Typical values are NOT guaranteed maximums.*
${primaryDatasheet.electricalCharacteristics.map((e) => `- **${e.parameter} (${e.symbol}):** ${e.typ !== undefined ? `${e.typ} ${e.unit} (typ)` : ''}${e.max !== undefined ? ` [Max: ${e.max} ${e.unit}]` : ''}${e.min !== undefined ? ` [Min: ${e.min} ${e.unit}]` : ''} | *Test condition:* ${e.testCondition} (${e.sourceLocation})`).join('\n')}

### 4. RECOMMENDED OPERATING CONDITIONS
*Safe, continuous operating window:*
${primaryDatasheet.recommendedOperatingConditions.map((r) => `- **${r.parameter} (${r.symbol}):** Min ${r.min ?? 'N/A'}, Typ ${r.typ ?? 'N/A'}, Max ${r.max ?? 'N/A'} ${r.unit} (${r.conditions || 'Continuous'})`).join('\n')}

### 5. IMPORTANT LIMITATIONS & ABSOLUTE MAXIMUM RATINGS
**CRITICAL WARNING:** Operating at or beyond Absolute Maximum Ratings causes irreversible physical silicon destruction. These are NOT recommended operating points!
${primaryDatasheet.absoluteMaximumRatings.map((a) => `- **${a.parameter} (${a.symbol}):** ${a.max} ${a.unit} ${a.conditions ? `(${a.conditions})` : ''} [${a.sourceLocation}]`).join('\n')}

### 6. APPLICATION INFORMATION & PINOUT
**Pinout (${primaryDatasheet.package}):**
${primaryDatasheet.pinout.map((p) => `- Pin ${p.pinNumber} (${p.pinName}): ${p.function} ${p.description ? `- ${p.description}` : ''}`).join('\n')}

### 7. CALCULATED ENGINEERING VALUES (DETERMINISTIC WORKBENCH)
${calculatedValues.length > 0 ? calculatedValues.map((c) => `#### ${c.name}
- **Formula:** $${c.formula}$
- **Calculated Result:** **${c.result.formatted}**
- **Derivation:** ${c.derivationSteps.join('\n  ')}
- **Assumptions:** ${c.assumptions.join(', ')}
${c.safetyWarnings.length > 0 ? `- **Safety Alerts:**\n  ${c.safetyWarnings.map((w: string) => `⚠️ ${w}`).join('\n  ')}` : ''}
`).join('\n') : 'No specific operating currents/voltages requested. Provide current or voltage to calculate conduction losses, thermal rise, and design margins.'}

### 8. DESIGN CONSIDERATIONS & SAFETY MARGINS
- Always maintain at least a **20% voltage de-rating margin** below Absolute Maximum VDS / VCC.
- Check thermal resistance ($R_{\\theta JA}$ = ${primaryDatasheet.thermalCharacteristics[0]?.max || 62} °C/W). High currents require an external heatsink to prevent junction temperatures exceeding ${primaryDatasheet.absoluteMaximumRatings.find((r) => r.symbol.includes('T_J'))?.max || 150}°C.

### 9. SOURCE EVIDENCE & PROVENANCE
- **Source Document:** ${primaryDatasheet.manufacturer} Published Datasheet (${primaryDatasheet.revision || 'Official'})
- **Source URL:** [${primaryDatasheet.sourceURL}](${primaryDatasheet.sourceURL})
- **Extraction Status:** LOCAL STORE RECORD — values transcribed from the manufacturer datasheet into this app's local store (table values and test conditions preserved); not retrieved live for this query.

### 10. WARNINGS / UNCERTAINTIES
${conflicts.length > 0 ? conflicts.map((cf) => `⚠️ **Specification Conflict:** ${cf.difference} ${cf.verifiedConclusion}`).join('\n') : 'No conflicting manufacturer variants detected for this exact part number.'}`;
  }

  // Conceptual / General
  return `### 1. RESEARCH TOPIC & SCOPE
**Query:** "${query}"
**Classification:** ${classification.category} (${classification.intentDescription})

### 2. CORE ENGINEERING PRINCIPLES
Electronics engineering concepts are derived from foundational electromagnetic physical laws (Maxwell, Kirchhoff, Ohm) and quantum semiconductor physics.

*Provenance: this answer was generated locally from general engineering knowledge — no datasheet or web source was retrieved for this query, so treat specific values as unverified until checked against a manufacturer document.*

### 3. GENERAL REFERENCES (NOT RETRIEVED FOR THIS QUERY)
- Reference textbooks (Horowitz & Hill *The Art of Electronics*, Scherz & Monk *Practical Electronics for Inventors*).
- Official industry standards (JEDEC, IPC, IEEE).

### 4. RECOMMENDATIONS
For exact component limits, query specific part numbers (e.g. \`IRFZ44N\`, \`LM358\`, \`NE555\`, \`1N4148\`, \`2N3904\`).`;
}
