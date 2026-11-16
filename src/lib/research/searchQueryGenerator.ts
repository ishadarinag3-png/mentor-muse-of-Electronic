// src/lib/research/searchQueryGenerator.ts
import { SourceType, ResearchSourceItem } from './types';

export interface GeneratedSearchPlan {
  targetedQueries: string[];
  primaryQuery: string;
  expectedSourceType: SourceType;
  expectedPriority: number;
}

const AUTHORITATIVE_DOMAINS: Record<string, { type: SourceType; priority: number; name: string }> = {
  'ti.com': { type: 'MANUFACTURER_DATASHEET', priority: 1, name: 'Texas Instruments' },
  'infineon.com': { type: 'MANUFACTURER_DATASHEET', priority: 1, name: 'Infineon Technologies' },
  'vishay.com': { type: 'MANUFACTURER_DATASHEET', priority: 1, name: 'Vishay Intertechnology' },
  'onsemi.com': { type: 'MANUFACTURER_DATASHEET', priority: 1, name: 'onsemi' },
  'st.com': { type: 'MANUFACTURER_DATASHEET', priority: 1, name: 'STMicroelectronics' },
  'analog.com': { type: 'MANUFACTURER_DATASHEET', priority: 1, name: 'Analog Devices' },
  'microchip.com': { type: 'MANUFACTURER_DATASHEET', priority: 1, name: 'Microchip Technology' },
  'nxp.com': { type: 'MANUFACTURER_DATASHEET', priority: 1, name: 'NXP Semiconductors' },
  'diodes.com': { type: 'MANUFACTURER_DATASHEET', priority: 1, name: 'Diodes Incorporated' },
  'rohm.com': { type: 'MANUFACTURER_DATASHEET', priority: 1, name: 'ROHM Semiconductor' },
  'renesas.com': { type: 'MANUFACTURER_DATASHEET', priority: 1, name: 'Renesas Electronics' },
  'jedec.org': { type: 'STANDARD', priority: 4, name: 'JEDEC Solid State Technology Association' },
  'ipc.org': { type: 'STANDARD', priority: 4, name: 'IPC International' },
  'ieee.org': { type: 'STANDARD', priority: 4, name: 'IEEE Standards' },
  'iec.ch': { type: 'STANDARD', priority: 4, name: 'IEC Standards' },
  'nist.gov': { type: 'GOVERNMENT', priority: 4, name: 'NIST Physical Measurement Laboratory' },
  'mit.edu': { type: 'ACADEMIC', priority: 5, name: 'MIT OpenCourseWare / EECS' },
  'berkeley.edu': { type: 'ACADEMIC', priority: 5, name: 'UC Berkeley EECS' },
  'stanford.edu': { type: 'ACADEMIC', priority: 5, name: 'Stanford University' }
};

export function generateSearchPlan(query: string, partNumber?: string, category?: string): GeneratedSearchPlan {
  const targetedQueries: string[] = [];

  if (partNumber) {
    const p = partNumber.toUpperCase();
    targetedQueries.push(`${p} official manufacturer datasheet pdf`);
    targetedQueries.push(`${p} electrical characteristics absolute maximum ratings`);
    targetedQueries.push(`${p} application note reference design circuit`);
    targetedQueries.push(`${p} pinout package TO-220 SOIC DIP`);

    return {
      targetedQueries,
      primaryQuery: `${p} datasheet electrical specifications`,
      expectedSourceType: 'MANUFACTURER_DATASHEET',
      expectedPriority: 1
    };
  }

  // If no part number, build based on category
  if (category === 'STANDARDS') {
    return {
      targetedQueries: [
        `${query} official standard specification PDF`,
        `${query} IPC JEDEC IEC technical guidelines`
      ],
      primaryQuery: `${query} official engineering standard`,
      expectedSourceType: 'STANDARD',
      expectedPriority: 4
    };
  }

  if (category === 'APPLICATION_NOTE') {
    return {
      targetedQueries: [
        `${query} manufacturer application note AN reference design`,
        `${query} layout guidelines PCB schematic`
      ],
      primaryQuery: `${query} application note`,
      expectedSourceType: 'APPLICATION_NOTE',
      expectedPriority: 3
    };
  }

  return {
    targetedQueries: [
      `${query} engineering physics datasheet`,
      `${query} circuit analysis derivation`
    ],
    primaryQuery: query,
    expectedSourceType: 'TECHNICAL_PUBLICATION',
    expectedPriority: 7
  };
}

/**
 * Validates a URL and classifies source type and priority.
 * Detects fake/invalid URLs.
 */
export function classifySourceUrl(rawUrl: string, title?: string): {
  isValid: boolean;
  sourceType: SourceType;
  priority: number;
  domain: string;
  isManufacturer: boolean;
} {
  if (!rawUrl || typeof rawUrl !== 'string' || rawUrl.trim() === '' || rawUrl === '#' || rawUrl === 'about:blank') {
    return {
      isValid: false,
      sourceType: 'GENERAL_WEB',
      priority: 8,
      domain: '',
      isManufacturer: false
    };
  }

  try {
    const parsed = new URL(rawUrl);
    const hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');

    // Check known domains
    for (const [authDomain, meta] of Object.entries(AUTHORITATIVE_DOMAINS)) {
      if (hostname === authDomain || hostname.endsWith('.' + authDomain)) {
        let actualType = meta.type;
        if (parsed.pathname.endsWith('.pdf') || parsed.pathname.includes('datasheet')) {
          actualType = 'MANUFACTURER_DATASHEET';
        } else if (parsed.pathname.includes('product') || parsed.pathname.includes('/p/')) {
          actualType = 'MANUFACTURER_PRODUCT_PAGE';
        } else if (parsed.pathname.includes('appnote') || parsed.pathname.includes('an-') || parsed.pathname.includes('application-notes')) {
          actualType = 'APPLICATION_NOTE';
        }

        return {
          isValid: true,
          sourceType: actualType,
          priority: meta.priority,
          domain: hostname,
          isManufacturer: meta.priority <= 3
        };
      }
    }

    // Check .edu or .gov
    if (hostname.endsWith('.edu') || hostname.endsWith('.ac.uk')) {
      return {
        isValid: true,
        sourceType: 'ACADEMIC',
        priority: 5,
        domain: hostname,
        isManufacturer: false
      };
    }

    if (hostname.endsWith('.gov')) {
      return {
        isValid: true,
        sourceType: 'GOVERNMENT',
        priority: 4,
        domain: hostname,
        isManufacturer: false
      };
    }

    // Technical distributors / encyclopedias
    if (hostname.includes('digikey.') || hostname.includes('mouser.') || hostname.includes('allaboutcircuits.') || hostname.includes('electronics-tutorials.')) {
      return {
        isValid: true,
        sourceType: 'TECHNICAL_PUBLICATION',
        priority: 7,
        domain: hostname,
        isManufacturer: false
      };
    }

    return {
      isValid: true,
      sourceType: 'GENERAL_WEB',
      priority: 8,
      domain: hostname,
      isManufacturer: false
    };
  } catch {
    return {
      isValid: false,
      sourceType: 'GENERAL_WEB',
      priority: 8,
      domain: '',
      isManufacturer: false
    };
  }
}
