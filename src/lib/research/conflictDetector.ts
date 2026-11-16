// src/lib/research/conflictDetector.ts
import { DatasheetRecord, SourceConflict } from './types';
import { findDatasheetsByPartNumber } from './authoritativeDatasheets';

export function detectDatasheetConflicts(partNumber: string): SourceConflict[] {
  const matches = findDatasheetsByPartNumber(partNumber);
  const conflicts: SourceConflict[] = [];

  if (matches.length < 2) {
    return conflicts;
  }

  // Compare across manufacturers (e.g. Infineon IRFZ44N vs Vishay IRFZ44N)
  for (let i = 0; i < matches.length; i++) {
    for (let j = i + 1; j < matches.length; j++) {
      const dsA = matches[i];
      const dsB = matches[j];

      // Compare RDS(on)
      const rdsA = dsA.electricalCharacteristics.find(e => e.symbol.includes('R_DS(on)'));
      const rdsB = dsB.electricalCharacteristics.find(e => e.symbol.includes('R_DS(on)'));

      if (rdsA && rdsB) {
        const valA = `${rdsA.max ?? rdsA.typ} ${rdsA.unit}`;
        const valB = `${rdsB.max ?? rdsB.typ} ${rdsB.unit}`;

        if (valA !== valB) {
          conflicts.push({
            parameter: 'On-State Resistance R_DS(on)',
            sourceA: {
              sourceName: `${dsA.manufacturer} Official Datasheet`,
              manufacturer: dsA.manufacturer,
              value: valA,
              condition: rdsA.testCondition,
              url: dsA.sourceURL
            },
            sourceB: {
              sourceName: `${dsB.manufacturer} Official Datasheet`,
              manufacturer: dsB.manufacturer,
              value: valB,
              condition: rdsB.testCondition,
              url: dsB.sourceURL
            },
            difference: `${dsA.manufacturer} rates max RDS(on) at ${valA} under [${rdsA.testCondition}], whereas ${dsB.manufacturer} rates it at ${valB} under [${rdsB.testCondition}].`,
            possibleExplanation: 'Different semiconductor fabrication technologies, silicon die sizing, and test pulses between manufacturers.',
            verifiedConclusion: `DO NOT treat ${partNumber} as identical across different manufacturers. When designing for worst-case conduction loss, consult the specific manufacturer's datasheet for the device physically installed.`
          });
        }
      }

      // Compare Power Dissipation PD(max)
      const pdA = dsA.absoluteMaximumRatings.find(r => r.symbol.includes('P_D'));
      const pdB = dsB.absoluteMaximumRatings.find(r => r.symbol.includes('P_D'));

      if (pdA && pdB && pdA.max !== pdB.max) {
        conflicts.push({
          parameter: 'Maximum Power Dissipation P_D',
          sourceA: {
            sourceName: `${dsA.manufacturer} Official Datasheet`,
            manufacturer: dsA.manufacturer,
            value: `${pdA.max} ${pdA.unit}`,
            condition: pdA.conditions,
            url: dsA.sourceURL
          },
          sourceB: {
            sourceName: `${dsB.manufacturer} Official Datasheet`,
            manufacturer: dsB.manufacturer,
            value: `${pdB.max} ${pdB.unit}`,
            condition: pdB.conditions,
            url: dsB.sourceURL
          },
          difference: `${dsA.manufacturer} specifies ${pdA.max} W while ${dsB.manufacturer} specifies ${pdB.max} W.`,
          possibleExplanation: 'Different thermal test fixtures, derating slope assumptions, or package lead frame alloys.',
          verifiedConclusion: 'Always calculate thermal dissipation using actual heat-sink thermal resistance rather than headline maximum package dissipation ratings.'
        });
      }
    }
  }

  return conflicts;
}
