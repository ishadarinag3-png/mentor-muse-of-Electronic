/**
 * DEMO / LEGACY STATIC BOOK CONTENT
 * 
 * STRICT INTEGRITY DIRECTIVE:
 * This file contains synthetic/demo page descriptions used solely for legacy static mockups.
 * Under NO circumstances should this database be used as an authoritative textbook source
 * or passed into the ReaderAIContext / Book AI Grounding pipeline.
 * Real Book AI Grounding MUST exclusively extract text dynamically from the active PDF.js
 * canvas/document and/or the remote Gemini File Search store for the verified book.
 */

import { BookPageContent } from './types';

export const BOOK_PAGES_DATABASE: Record<string, Record<number, BookPageContent>> = {
  'opamps-for-everyone': {
    42: {
      bookId: 'opamps-for-everyone',
      pageNumber: 42,
      chapterTitle: 'Chapter 3: Standard Op Amp Circuit Configurations',
      sectionTitle: '3.1 The Inverting and Non-Inverting Amplifier',
      text: `The operational amplifier is a high-gain DC-coupled differential voltage amplifier. In closed-loop negative feedback configurations, the op-amp operates under the two golden rules:
1. Virtual Short Rule: The op-amp output drives voltage back to force the differential input voltage to zero (V+ ≈ V-).
2. Infinite Input Impedance: Zero current enters either the inverting (-) or non-inverting (+) input pins (I+ = I- = 0).

Inverting Configuration:
The non-inverting terminal is tied to Ground (0V). Because V- = V+ = 0V, the inverting node acts as a "Virtual Ground".
Current from the input flows through Rin and must continue entirely through Rf:
I_in = Vin / Rin
Vout = -I_in × Rf = -Vin × (Rf / Rin)
Closed-Loop Gain: Av = -Rf / Rin

Non-Inverting Configuration:
Input is applied directly to the (+) terminal. The feedback divider taps Vout to the (-) terminal:
Closed-Loop Gain: Av = 1 + (Rf / Rin)
Vout = Vin × [ 1 + (Rf / Rin) ]`,
      equations: [
        {
          id: 'opamp-inv-eq',
          latex: 'V_{out} = -V_{in} \\times \\frac{R_f}{R_{in}}',
          plain: 'Vout = -Vin * (Rf / Rin)',
          description: 'Inverting Amplifier Closed-Loop Output Voltage',
          calculatorFormulaId: 'opamp_inverting'
        }
      ],
      figures: [
        {
          id: 'fig-3-2',
          caption: 'Figure 3.2: Inverting op-amp topology with virtual ground node at inverting input.',
          diagramType: 'SCHEMATIC',
          circuitId: 'opamp-inverting-circuit'
        }
      ],
      practicalTips: [
        'Always place a 0.1 µF ceramic bypass capacitor directly between each op-amp supply pin (V+ and V-) and ground within 5mm of the IC package to prevent high-frequency parasitic oscillation.',
        'Watch the Gain-Bandwidth Product (GBWP). If an op-amp has a GBWP of 10 MHz and you configure a gain of 100, your effective -3dB bandwidth is restricted to 100 kHz.'
      ],
      keyTerms: ['Virtual Ground', 'Negative Feedback', 'Golden Rules', 'Closed-Loop Gain', 'Gain-Bandwidth Product', 'Bypass Capacitors'],
      curriculumTopicId: 'opamps'
    }
  }
};

export function getBookPage(bookId: string, pageNumber: number): BookPageContent | null {
  const book = BOOK_PAGES_DATABASE[bookId];
  if (!book) return null;
  if (book[pageNumber]) return book[pageNumber];
  return null;
}

export function searchBooks(query: string, bookIdFilter?: string): { bookId: string; pageNumber: number; sectionTitle: string; snippet: string }[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  const results: { bookId: string; pageNumber: number; sectionTitle: string; snippet: string }[] = [];

  for (const bId in BOOK_PAGES_DATABASE) {
    if (bookIdFilter && bId !== bookIdFilter) continue;
    const pages = BOOK_PAGES_DATABASE[bId];
    for (const pNum in pages) {
      const page = pages[Number(pNum)];
      if (
        page.text.toLowerCase().includes(q) ||
        page.sectionTitle.toLowerCase().includes(q) ||
        page.keyTerms?.some(k => k.toLowerCase().includes(q))
      ) {
        // extract short snippet
        const idx = page.text.toLowerCase().indexOf(q);
        const start = Math.max(0, idx - 40);
        const end = Math.min(page.text.length, idx + 80);
        const snippet = (start > 0 ? '...' : '') + page.text.substring(start, end) + (end < page.text.length ? '...' : '');

        results.push({
          bookId: bId,
          pageNumber: page.pageNumber,
          sectionTitle: page.sectionTitle,
          snippet
        });
      }
    }
  }

  return results;
}
