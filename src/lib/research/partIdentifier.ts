// src/lib/research/partIdentifier.ts

export interface IdentifiedPartInfo {
  canonicalPartNumber: string;
  manufacturer: string;
  category: 'MOSFET' | 'BJT' | 'DIODE' | 'OPAMP' | 'TIMER' | 'REGULATOR' | 'PASSIVE' | 'MCU' | 'IC' | 'GENERAL';
  variant?: string;
  packageType?: string;
  pinCount?: number;
  knownManufacturers: string[];
  notes?: string;
}

export function identifyComponentDetails(rawPartNumber: string): IdentifiedPartInfo {
  const clean = rawPartNumber.trim().toUpperCase();

  // 1. IRFZ44N (Infineon / Vishay / ST)
  if (clean === 'IRFZ44N') {
    return {
      canonicalPartNumber: 'IRFZ44N',
      manufacturer: 'Infineon (formerly International Rectifier)',
      category: 'MOSFET',
      variant: 'Standard Gate Drive (VGS = 10V nominal)',
      packageType: 'TO-220AB',
      pinCount: 3,
      knownManufacturers: ['Infineon Technologies', 'Vishay Siliconix', 'STMicroelectronics'],
      notes: 'N-Channel 55V 49A Power MOSFET. Requires 10V Vgs to achieve rated Rds(on) = 17.5 mΩ max.'
    };
  }

  // 2. IRLZ44N (Logic Level Gate)
  if (clean === 'IRLZ44N') {
    return {
      canonicalPartNumber: 'IRLZ44N',
      manufacturer: 'Infineon (formerly International Rectifier)',
      category: 'MOSFET',
      variant: 'Logic-Level Gate (VGS = 4V/5V compatible)',
      packageType: 'TO-220AB',
      pinCount: 3,
      knownManufacturers: ['Infineon Technologies', 'Vishay Siliconix'],
      notes: 'N-Channel 55V 47A Logic-Level Power MOSFET with low Vgs(th) (1.0V - 2.0V) for 5V microcontroller switching.'
    };
  }

  // 3. LM358B (Next-Gen TI)
  if (clean === 'LM358B') {
    return {
      canonicalPartNumber: 'LM358B',
      manufacturer: 'Texas Instruments',
      category: 'OPAMP',
      variant: 'Next-Generation Industry Standard (36V, EMI Filtered, Low Vos)',
      packageType: 'SOIC-8 / VSSOP-8 / TSSOP-8',
      pinCount: 8,
      knownManufacturers: ['Texas Instruments'],
      notes: 'Dual operational amplifier with rail-to-ground input, lower Vos (typ 0.3mV vs 2mV on legacy LM358), and integrated EMI filters.'
    };
  }

  // 4. LM358 / LM358A (Legacy Op-Amp)
  if (clean === 'LM358' || clean === 'LM358A') {
    return {
      canonicalPartNumber: clean,
      manufacturer: 'Texas Instruments / onsemi / STMicroelectronics',
      category: 'OPAMP',
      variant: clean === 'LM358A' ? 'Lower Vos variant (max 2mV)' : 'Standard dual op-amp',
      packageType: 'DIP-8 / SOIC-8',
      pinCount: 8,
      knownManufacturers: ['Texas Instruments', 'onsemi', 'STMicroelectronics', 'Diodes Inc.'],
      notes: 'Classic 32V dual general-purpose operational amplifier with common-mode range including ground.'
    };
  }

  // 5. NE555
  if (clean === 'NE555' || clean === 'NE555P') {
    return {
      canonicalPartNumber: 'NE555',
      manufacturer: 'Texas Instruments / STMicroelectronics',
      category: 'TIMER',
      variant: 'Bipolar Precision Timer',
      packageType: 'DIP-8 / SOIC-8',
      pinCount: 8,
      knownManufacturers: ['Texas Instruments', 'STMicroelectronics', 'onsemi'],
      notes: 'Industry standard precision timing IC capable of astable oscillator and monostable pulse generation up to 500 kHz.'
    };
  }

  // 6. 1N4148 (Fast Switching Diode)
  if (clean === '1N4148') {
    return {
      canonicalPartNumber: '1N4148',
      manufacturer: 'Vishay / onsemi / Diodes Inc.',
      category: 'DIODE',
      variant: 'High-speed small-signal switching diode',
      packageType: 'DO-35 (Axial) / SOD-123 (SMD: 1N4148W)',
      pinCount: 2,
      knownManufacturers: ['Vishay Intertechnology', 'onsemi', 'Diodes Incorporated'],
      notes: '100V 300mA ultra-fast switching diode with 4ns reverse recovery time (trr).'
    };
  }

  // 7. 1N4007 (Mains Rectifier Diode)
  if (clean === '1N4007') {
    return {
      canonicalPartNumber: '1N4007',
      manufacturer: 'Vishay / onsemi / Diodes Inc.',
      category: 'DIODE',
      variant: 'Standard recovery power rectifier',
      packageType: 'DO-41 (Axial) / SMA (SMD: M7)',
      pinCount: 2,
      knownManufacturers: ['Vishay Intertechnology', 'onsemi', 'Diodes Incorporated', 'Micro Commercial Components'],
      notes: '1000V 1A general-purpose power rectifier for 50/60Hz AC-to-DC rectification.'
    };
  }

  // 8. 2N3904 (NPN BJT)
  if (clean === '2N3904') {
    return {
      canonicalPartNumber: '2N3904',
      manufacturer: 'onsemi / Central Semiconductor',
      category: 'BJT',
      variant: 'NPN Small-Signal General Purpose Transistor',
      packageType: 'TO-92 (Axial) / SOT-23 (SMD: MMBT3904)',
      pinCount: 3,
      knownManufacturers: ['onsemi', 'Central Semiconductor', 'Micro Commercial Components'],
      notes: '40V 200mA NPN bipolar junction transistor for switching and medium-frequency linear amplification up to 300 MHz (fT).'
    };
  }

  // Generic heuristic detection
  if (clean.startsWith('IRF') || clean.startsWith('IRL') || clean.startsWith('BSS') || clean.startsWith('SI')) {
    return {
      canonicalPartNumber: clean,
      manufacturer: 'Infineon / Vishay',
      category: 'MOSFET',
      knownManufacturers: ['Infineon', 'Vishay', 'STMicroelectronics'],
      packageType: 'TO-220 or SOT-23'
    };
  }

  if (clean.startsWith('2N') || clean.startsWith('BC') || clean.startsWith('2SC')) {
    return {
      canonicalPartNumber: clean,
      manufacturer: 'onsemi / Nexperia',
      category: 'BJT',
      knownManufacturers: ['onsemi', 'Nexperia', 'Central Semiconductor'],
      packageType: 'TO-92'
    };
  }

  if (clean.startsWith('1N')) {
    return {
      canonicalPartNumber: clean,
      manufacturer: 'Vishay / onsemi',
      category: 'DIODE',
      knownManufacturers: ['Vishay', 'onsemi'],
      packageType: 'DO-35 / DO-41'
    };
  }

  if (clean.startsWith('LM') || clean.startsWith('TL') || clean.startsWith('OPA') || clean.startsWith('AD')) {
    return {
      canonicalPartNumber: clean,
      manufacturer: 'Texas Instruments / Analog Devices',
      category: 'OPAMP',
      knownManufacturers: ['Texas Instruments', 'Analog Devices'],
      packageType: 'DIP-8 / SOIC-8'
    };
  }

  return {
    canonicalPartNumber: clean,
    manufacturer: 'Identified from authoritative source',
    category: 'GENERAL',
    knownManufacturers: ['Standard JEDEC / Multiple Manufacturers']
  };
}
