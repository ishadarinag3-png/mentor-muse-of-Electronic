// src/lib/research/replacementAnalyzer.ts
import { DatasheetRecord, ComponentComparison } from './types';
import { findDatasheetsByPartNumber } from './authoritativeDatasheets';

export function analyzeComponentReplacement(
  originalPart: string,
  candidatePart: string
): ComponentComparison {
  const origList = findDatasheetsByPartNumber(originalPart);
  const candList = findDatasheetsByPartNumber(candidatePart);

  const orig = origList[0];
  const cand = candList[0];

  const parts = [originalPart.toUpperCase(), candidatePart.toUpperCase()];

  if (!orig || !cand) {
    return {
      parts,
      parameters: [
        {
          name: 'Authoritative Datasheet Status',
          category: 'DOCUMENTATION',
          values: {
            [parts[0]]: orig ? 'VERIFIED' : 'UNVERIFIED / NOT IN REPOSITORY',
            [parts[1]]: cand ? 'VERIFIED' : 'UNVERIFIED / NOT IN REPOSITORY'
          },
          status: 'PARTIALLY_SUPPORTED'
        }
      ],
      replacementAnalysis: {
        originalPart: parts[0],
        candidatePart: parts[1],
        compatibility: { electrical: false, pin: false, thermal: false, application: false },
        isDropIn: false,
        riskLevel: 'HIGH',
        notes: [
          `One or both components (${!orig ? parts[0] : ''} ${!cand ? parts[1] : ''}) do not have a verified authoritative datasheet record in the local repository.`,
          `Cannot guarantee electrical or pin equivalence without verified documentation.`
        ],
        recommendations: [
          `Fetch official manufacturer datasheets for both parts before attempting breadboard or PCB substitution.`
        ]
      }
    };
  }

  // Extract core ratings for comparison
  const getRating = (ds: DatasheetRecord, sym: string): string => {
    const abs = ds.absoluteMaximumRatings.find(r => r.symbol.includes(sym));
    if (abs) return `${abs.max} ${abs.unit}`;
    const elec = ds.electricalCharacteristics.find(e => e.symbol.includes(sym));
    if (elec) {
      const v = elec.typ ?? elec.max ?? elec.min;
      return v !== undefined ? `${v} ${elec.unit}` : 'N/A';
    }
    return 'N/A';
  };

  const getElec = (ds: DatasheetRecord, sym: string): string => {
    const elec = ds.electricalCharacteristics.find(e => e.symbol.includes(sym));
    if (elec) {
      const v = elec.typ ?? elec.max ?? elec.min;
      return v !== undefined ? `${v} ${elec.unit}` : 'N/A';
    }
    return 'N/A';
  };

  // Compare packages and pinout
  const pinCompat = orig.package === cand.package && orig.pinCount === cand.pinCount;
  
  // Electrical checks:
  // For MOSFET:
  const isMosfet = orig.description.includes('MOSFET') && cand.description.includes('MOSFET');
  const isOpAmp = orig.description.includes('Amplifier') && cand.description.includes('Amplifier');

  let electricalCompat = true;
  let thermalCompat = true;
  let appCompat = true;
  const notes: string[] = [];
  const recommendations: string[] = [];

  // Parameter table rows
  const parameters: ComponentComparison['parameters'] = [];

  parameters.push({
    name: 'Manufacturer',
    category: 'IDENTITY',
    values: { [parts[0]]: orig.manufacturer, [parts[1]]: cand.manufacturer },
    status: 'SUPPORTED'
  });

  parameters.push({
    name: 'Package & Pin Count',
    category: 'MECHANICAL',
    values: { [parts[0]]: `${orig.package} (${orig.pinCount} pins)`, [parts[1]]: `${cand.package} (${cand.pinCount} pins)` },
    status: 'SUPPORTED'
  });

  if (isMosfet) {
    const vdsOrig = parseFloat(getRating(orig, 'V_DS'));
    const vdsCand = parseFloat(getRating(cand, 'V_DS'));
    const idOrig = parseFloat(getRating(orig, 'I_D'));
    const idCand = parseFloat(getRating(cand, 'I_D'));
    const rdsOrig = getElec(orig, 'R_DS(on)');
    const rdsCand = getElec(cand, 'R_DS(on)');
    const vgsThOrig = getElec(orig, 'V_GS(th)');
    const vgsThCand = getElec(cand, 'V_GS(th)');

    parameters.push({
      name: 'VDS Breakdown Voltage (Absolute Max)',
      category: 'MAX_RATINGS',
      values: { [parts[0]]: `${vdsOrig} V`, [parts[1]]: `${vdsCand} V` },
      status: 'SUPPORTED'
    });

    parameters.push({
      name: 'Continuous Drain Current ID (Max)',
      category: 'MAX_RATINGS',
      values: { [parts[0]]: `${idOrig} A`, [parts[1]]: `${idCand} A` },
      status: 'SUPPORTED'
    });

    parameters.push({
      name: 'On-Resistance RDS(on)',
      category: 'ELECTRICAL',
      values: { [parts[0]]: rdsOrig, [parts[1]]: rdsCand },
      status: 'SUPPORTED'
    });

    parameters.push({
      name: 'Gate Threshold Voltage VGS(th)',
      category: 'ELECTRICAL',
      values: { [parts[0]]: vgsThOrig, [parts[1]]: vgsThCand },
      status: 'SUPPORTED'
    });

    // Evaluate gate drive compatibility
    // e.g. IRFZ44N vs IRLZ44N
    if (orig.partNumber === 'IRFZ44N' && cand.partNumber === 'IRLZ44N') {
      notes.push('IRLZ44N is a LOGIC-LEVEL gate MOSFET (VGS(th) 1.0V - 2.0V). It can be driven directly by 5V or 3.3V microcontrollers.');
      notes.push('IRFZ44N requires 10V gate drive. If your circuit provides 10V - 12V gate drive, IRLZ44N works, but check gate voltage limits (IRLZ44N VGS(max) is ±16V vs ±20V on IRFZ44N).');
      recommendations.push('Verify gate drive voltage does not exceed ±16V when replacing IRFZ44N with IRLZ44N.');
    } else if (orig.partNumber === 'IRLZ44N' && cand.partNumber === 'IRFZ44N') {
      electricalCompat = false;
      notes.push('CRITICAL: IRFZ44N is a STANDARD gate MOSFET requiring 10V VGS to fully saturate. If the circuit uses a 5V/3.3V MCU gate drive, IRFZ44N will remain in the linear region, causing massive heating and potential destruction.');
      recommendations.push('DO NOT replace logic-level IRLZ44N with IRFZ44N unless adding a dedicated gate driver IC providing at least 10V VGS.');
    }
  } else if (isOpAmp) {
    const vsOrig = getRating(orig, 'V_S') || getRating(orig, 'V_CC');
    const vsCand = getRating(cand, 'V_S') || getRating(cand, 'V_CC');
    const vosOrig = getElec(orig, 'V_OS');
    const vosCand = getElec(cand, 'V_OS');
    const gbwOrig = getElec(orig, 'GBW') || getElec(orig, 'B_1');
    const gbwCand = getElec(cand, 'GBW') || getElec(cand, 'B_1');

    parameters.push({
      name: 'Supply Voltage (Absolute Max)',
      category: 'MAX_RATINGS',
      values: { [parts[0]]: vsOrig, [parts[1]]: vsCand },
      status: 'SUPPORTED'
    });

    parameters.push({
      name: 'Input Offset Voltage VOS (Typ / Max)',
      category: 'ELECTRICAL',
      values: { [parts[0]]: vosOrig, [parts[1]]: vosCand },
      status: 'SUPPORTED'
    });

    parameters.push({
      name: 'Gain Bandwidth Product (GBW)',
      category: 'DYNAMIC',
      values: { [parts[0]]: gbwOrig, [parts[1]]: gbwCand },
      status: 'SUPPORTED'
    });

    if (orig.partNumber === 'LM358' && cand.partNumber === 'LM358B') {
      notes.push('LM358B is a direct next-generation upgrade of legacy LM358 with higher voltage tolerance (36V vs 32V), lower input offset voltage (typ 0.3mV vs 2mV), and built-in EMI filtering.');
      notes.push('Pinout and footprint are 100% identical.');
      recommendations.push('LM358B is an ideal drop-in replacement with superior precision and noise immunity.');
    }
  }

  const isDropIn = pinCompat && electricalCompat && thermalCompat && appCompat;

  return {
    parts,
    parameters,
    replacementAnalysis: {
      originalPart: parts[0],
      candidatePart: parts[1],
      compatibility: {
        electrical: electricalCompat,
        pin: pinCompat,
        thermal: thermalCompat,
        application: appCompat
      },
      isDropIn,
      riskLevel: isDropIn ? 'LOW' : (!electricalCompat ? 'HIGH' : 'MEDIUM'),
      notes,
      recommendations
    }
  };
}
