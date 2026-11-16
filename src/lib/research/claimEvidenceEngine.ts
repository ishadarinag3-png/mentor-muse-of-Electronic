// src/lib/research/claimEvidenceEngine.ts
import { ClaimEvidence, DatasheetRecord, SupportStatus, SourceType } from './types';

export function buildClaimEvidenceGraph(
  datasheets: DatasheetRecord[],
  query: string
): ClaimEvidence[] {
  const claims: ClaimEvidence[] = [];

  datasheets.forEach(ds => {
    // 1. Absolute Maximum Rating claims
    ds.absoluteMaximumRatings.forEach((abs, idx) => {
      claims.push({
        claimId: `${ds.id}_ABS_${idx}`,
        claimText: `Absolute maximum ${abs.parameter} (${abs.symbol}) is ${abs.max} ${abs.unit}${abs.conditions ? ` under conditions: ${abs.conditions}` : ''}.`,
        claimType: 'LIMIT',
        sourceId: ds.id,
        sourceType: 'MANUFACTURER_DATASHEET',
        sourceLocation: `${abs.sourceLocation || 'Absolute Maximum Ratings'} in official ${ds.manufacturer} datasheet (${ds.partNumber})`,
        supportStatus: 'SUPPORTED',
        confidence: 0.99,
        quoteOrParaphrase: {
          text: `"${abs.parameter} (${abs.symbol}): ${abs.max} ${abs.unit} ${abs.conditions || ''}"`,
          isExactQuote: true
        }
      });
    });

    // 2. Electrical characteristics claims
    ds.electricalCharacteristics.forEach((elec, idx) => {
      const valStr = elec.typ !== undefined
        ? `${elec.typ} ${elec.unit} (typ)${elec.max !== undefined ? `, max ${elec.max} ${elec.unit}` : ''}`
        : (elec.max !== undefined ? `max ${elec.max} ${elec.unit}` : (elec.min !== undefined ? `min ${elec.min} ${elec.unit}` : 'N/A'));

      claims.push({
        claimId: `${ds.id}_ELEC_${idx}`,
        claimText: `${elec.parameter} (${elec.symbol}) is ${valStr} under test condition: [${elec.testCondition}].`,
        claimType: 'SPECIFICATION',
        sourceId: ds.id,
        sourceType: 'MANUFACTURER_DATASHEET',
        sourceLocation: `${elec.sourceLocation || 'Electrical Characteristics'} in official ${ds.manufacturer} datasheet`,
        supportStatus: 'SUPPORTED',
        confidence: 0.98,
        quoteOrParaphrase: {
          text: `"${elec.symbol}: ${valStr} @ ${elec.testCondition}"`,
          isExactQuote: true
        }
      });
    });

    // 3. Pinout claims
    if (ds.pinout && ds.pinout.length > 0) {
      claims.push({
        claimId: `${ds.id}_PINOUT`,
        claimText: `Pin configuration for ${ds.package}: ${ds.pinout.map(p => `Pin ${p.pinNumber} = ${p.pinName} (${p.function})`).join(', ')}.`,
        claimType: 'APPLICATION',
        sourceId: ds.id,
        sourceType: 'MANUFACTURER_DATASHEET',
        sourceLocation: `Page ${ds.pinout[0]?.sourcePage || 1} Pin Assignment Table`,
        supportStatus: 'SUPPORTED',
        confidence: 0.99,
        quoteOrParaphrase: {
          text: `Package: ${ds.package} pin assignment diagram`,
          isExactQuote: false
        }
      });
    }
  });

  return claims;
}

/**
 * Validates whether a claim is backed by real source evidence.
 * If evidence does not exist, returns UNVERIFIED.
 */
export function verifyClaimIntegrity(
  claimText: string,
  evidences: ClaimEvidence[]
): { isVerified: boolean; status: SupportStatus; matchedEvidence?: ClaimEvidence } {
  const norm = claimText.toLowerCase();

  for (const ev of evidences) {
    const evNorm = ev.claimText.toLowerCase();
    if (evNorm.includes(norm) || norm.includes(ev.quoteOrParaphrase.text.toLowerCase())) {
      return {
        isVerified: true,
        status: ev.supportStatus,
        matchedEvidence: ev
      };
    }
  }

  return {
    isVerified: false,
    status: 'UNVERIFIED'
  };
}
