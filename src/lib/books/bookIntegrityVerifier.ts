import { loadPDFDocument, extractPDFPageText } from './pdfUtils';
import { BOOKS_LIBRARY } from './libraryData';
import { BookRecord } from './types';

export interface DocumentPageSample {
  pageNumber: number;
  textSnippet: string;
  charCount: number;
}

export type IntegrityClassification =
  | 'REAL_SOURCE_DOCUMENT'
  | 'DEMO_TEST_FIXTURE'
  | 'SYNTHETIC_INVALID_PRODUCTION_BOOK'
  | 'PDF_UNAVAILABLE';

export interface BookIntegrityReport {
  bookId: string;
  title: string;
  sha256?: string;
  byteSize?: number;
  actualPageCount: number;
  isPdfLoaded: boolean;
  pageSamples: DocumentPageSample[];
  isSyntheticTemplate: boolean;
  classification: IntegrityClassification;
  diagnosticReason: string;
  timestamp: string;
}

export interface CatalogIntegrityAuditReport {
  timestamp: string;
  totalBooksAudited: number;
  realSourceDocuments: number;
  metadataOnlyBooks: number;
  demoTestFixtures: number;
  syntheticInvalidBooks: number;
  reports: BookIntegrityReport[];
  status: 'ALL_VALID' | 'SYNTHETIC_DETECTED';
}

/**
 * Calculates SHA-256 hash of an ArrayBuffer in browser / Node environment
 */
export async function computeSha256(buffer: ArrayBuffer): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  return 'SHA256_COMPUTATION_UNAVAILABLE';
}

/**
 * Normalizes text by removing all digits and extra spaces for structural similarity check
 */
function normalizeStructure(text: string): string {
  return text
    .toLowerCase()
    .replace(/[0-9]/g, '')
    .replace(/[^a-z\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Calculate Jaccard word similarity between two text samples
 */
function calculateWordSimilarity(textA: string, textB: string): number {
  const wordsA = new Set(normalizeStructure(textA).split(' ').filter(w => w.length > 2));
  const wordsB = new Set(normalizeStructure(textB).split(' ').filter(w => w.length > 2));

  if (wordsA.size === 0 || wordsB.size === 0) return 0;

  const intersection = new Set([...wordsA].filter(x => wordsB.has(x)));
  const union = new Set([...wordsA, ...wordsB]);

  return intersection.size / union.size;
}

/**
 * Performs deep data-integrity verification on a PDF document
 */
export async function verifyDocumentIntegrity(
  docBytesOrUrl: ArrayBuffer | Uint8Array | string,
  bookMetadata: {
    bookId: string;
    title: string;
    isSampleDemo?: boolean;
    isTestFixture?: boolean;
    catalogClassification?: string;
  }
): Promise<BookIntegrityReport> {
  const timestamp = new Date().toISOString();
  let byteSize: number | undefined;
  let sha256: string | undefined;

  if (docBytesOrUrl instanceof ArrayBuffer) {
    byteSize = docBytesOrUrl.byteLength;
    sha256 = await computeSha256(docBytesOrUrl);
  } else if (docBytesOrUrl instanceof Uint8Array) {
    byteSize = docBytesOrUrl.byteLength;
    sha256 = await computeSha256(docBytesOrUrl.buffer as ArrayBuffer);
  }

  try {
    const { numPages, pdfDoc } = await loadPDFDocument(docBytesOrUrl);

    // Extract text samples from first 3 pages
    const pageSamples: DocumentPageSample[] = [];
    const maxSamplePages = Math.min(numPages, 3);

    for (let p = 1; p <= maxSamplePages; p++) {
      const text = await extractPDFPageText(pdfDoc, p);
      pageSamples.push({
        pageNumber: p,
        textSnippet: text.substring(0, 150),
        charCount: text.length
      });
    }

    // Check for repetitive synthetic template markers
    const knownSyntheticMarkers = [
      'key engineering rule: always derate power dissipation',
      'decoupling rule: place 0.1uf ceramic bypass capacitor',
      'practical electronics for inventors - page',
      'op amps for everyone - page'
    ];

    let hasSyntheticMarkers = false;
    for (const sample of pageSamples) {
      const lower = sample.textSnippet.toLowerCase();
      if (knownSyntheticMarkers.some(marker => lower.includes(marker))) {
        hasSyntheticMarkers = true;
        break;
      }
    }

    // Check structural similarity between Page 1 and Page 2
    let highStructuralSimilarity = false;
    if (pageSamples.length >= 2) {
      const sim = calculateWordSimilarity(pageSamples[0].textSnippet, pageSamples[1].textSnippet);
      if (sim > 0.82) {
        highStructuralSimilarity = true;
      }
    }

    const isSyntheticTemplate = hasSyntheticMarkers || (pageSamples.length >= 2 && highStructuralSimilarity);

    const isDeclaredDemo = !!bookMetadata.isSampleDemo || 
      !!bookMetadata.isTestFixture || 
      bookMetadata.title.includes('[DEMO') ||
      bookMetadata.bookId === 'demo-test-fixture';

    let classification: IntegrityClassification;
    let diagnosticReason: string;

    if (isSyntheticTemplate) {
      if (isDeclaredDemo) {
        classification = 'DEMO_TEST_FIXTURE';
        diagnosticReason = 'Document contains synthetic template structure, correctly isolated and labeled as a test fixture.';
      } else {
        classification = 'SYNTHETIC_INVALID_PRODUCTION_BOOK';
        diagnosticReason = `CRITICAL INTEGRITY FAILURE: Document pages contain repetitive synthetic template content. Must NOT be presented as authentic textbook '${bookMetadata.title}'.`;
      }
    } else {
      classification = 'REAL_SOURCE_DOCUMENT';
      diagnosticReason = 'Verified genuine document: page content exhibits natural semantic variance without synthetic template markers.';
    }

    return {
      bookId: bookMetadata.bookId,
      title: bookMetadata.title,
      sha256,
      byteSize,
      actualPageCount: numPages,
      isPdfLoaded: true,
      pageSamples,
      isSyntheticTemplate,
      classification,
      diagnosticReason,
      timestamp
    };
  } catch (err: any) {
    return {
      bookId: bookMetadata.bookId,
      title: bookMetadata.title,
      sha256,
      byteSize,
      actualPageCount: 0,
      isPdfLoaded: false,
      pageSamples: [],
      isSyntheticTemplate: false,
      classification: 'PDF_UNAVAILABLE',
      diagnosticReason: `Unable to open PDF binary: ${err?.message || 'File not found or corrupted.'}`,
      timestamp
    };
  }
}

/**
 * Runs a complete audit across all books in the catalog
 */
export async function runCatalogIntegrityAudit(
  catalog: BookRecord[] = BOOKS_LIBRARY
): Promise<CatalogIntegrityAuditReport> {
  const reports: BookIntegrityReport[] = [];

  let realSourceDocuments = 0;
  let metadataOnlyBooks = 0;
  let demoTestFixtures = 0;
  let syntheticInvalidBooks = 0;

  for (const book of catalog) {
    if (book.pdfStatus === 'AVAILABLE' && book.pdfUrl) {
      const report = await verifyDocumentIntegrity(book.pdfUrl, {
        bookId: book.bookId,
        title: book.title,
        isSampleDemo: book.isSampleDemo,
        isTestFixture: book.isTestFixture,
        catalogClassification: book.catalogClassification
      });
      reports.push(report);

      if (report.classification === 'REAL_SOURCE_DOCUMENT') {
        realSourceDocuments++;
      } else if (report.classification === 'DEMO_TEST_FIXTURE') {
        demoTestFixtures++;
      } else if (report.classification === 'SYNTHETIC_INVALID_PRODUCTION_BOOK') {
        syntheticInvalidBooks++;
      }
    } else {
      // Book is metadata-only
      metadataOnlyBooks++;
      reports.push({
        bookId: book.bookId,
        title: book.title,
        actualPageCount: 0,
        isPdfLoaded: false,
        pageSamples: [],
        isSyntheticTemplate: false,
        classification: 'PDF_UNAVAILABLE',
        diagnosticReason: 'No physical PDF pre-bundled. Physical copy attachment required for reading.',
        timestamp: new Date().toISOString()
      });
    }
  }

  return {
    timestamp: new Date().toISOString(),
    totalBooksAudited: catalog.length,
    realSourceDocuments,
    metadataOnlyBooks,
    demoTestFixtures,
    syntheticInvalidBooks,
    reports,
    status: syntheticInvalidBooks === 0 ? 'ALL_VALID' : 'SYNTHETIC_DETECTED'
  };
}
