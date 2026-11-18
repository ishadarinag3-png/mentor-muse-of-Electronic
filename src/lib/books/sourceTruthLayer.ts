import { BOOKS_LIBRARY } from './libraryData';
import { BookRecord } from './types';

export type EvidenceTruthState =
  | 'UNAVAILABLE'
  | 'METADATA_ONLY'
  | 'LOCAL_DOCUMENT'
  | 'PAGE_TEXT_AVAILABLE'
  | 'RETRIEVAL_AVAILABLE'
  | 'SOURCE_VERIFIED'
  | 'CALCULATED'
  | 'INFERRED'
  | 'UNVERIFIED'
  | 'CONFLICTING';

export type MetadataStatus = 'AVAILABLE' | 'UNAVAILABLE';
export type PDFStatus = 'AVAILABLE' | 'UNAVAILABLE' | 'CORRUPT';
export type ReaderStatus = 'AVAILABLE' | 'UNAVAILABLE';
export type PageTextStatus = 'AVAILABLE' | 'UNAVAILABLE';
export type RAGStatus = 'UNAVAILABLE' | 'VERIFIED';
export type CitationStatus = 'VERIFIED' | 'UNVERIFIED';

/**
 * Separable citation verification levels (P1.3, 2026-11-17). Each level states
 * exactly what has been established about a citation — no more:
 * - UNVERIFIED: nothing established (unknown book, mismatched document).
 * - METADATA_CHECKED: the book exists in the catalogue and its bibliographic
 *   metadata (title, edition, page count) is on record; the source document
 *   itself is not available in the app.
 * - DOCUMENT_AVAILABLE: the source document binary is available locally
 *   (e.g. a demo fixture), but the cited page has not been retrieved/checked.
 * - PAGE_RETRIEVED: the cited page is within the document and its text (or a
 *   remote retrieval index entry) is available. Retrieval establishes that the
 *   page EXISTS — it does not establish that the page supports the claim.
 * - CLAIM_SUPPORTED / HUMAN_REVIEWED: reserved for a future claim-level
 *   evidence ledger (passage comparison / human review). This layer NEVER
 *   returns them: no code in the app compares a cited passage against a
 *   lesson claim, so no citation may be presented as claim-verified.
 *
 * Legacy note: `citationStatus: 'VERIFIED'` is retained in the type for
 * compatibility but is never returned by verifyCitationTruth since P1.3 —
 * it previously fired on retrieval-index presence alone, which overstated
 * what had been checked.
 */
export type CitationVerificationLevel =
  | 'UNVERIFIED'
  | 'METADATA_CHECKED'
  | 'DOCUMENT_AVAILABLE'
  | 'PAGE_RETRIEVED'
  | 'CLAIM_SUPPORTED'
  | 'HUMAN_REVIEWED';
export type DocumentType = 'REAL_SOURCE_DOCUMENT' | 'DEMO_SAMPLE_DOCUMENT' | 'METADATA_ONLY_BOOK';

export interface BookTruthReport {
  bookId: string;
  title: string;
  documentType: DocumentType;
  isSampleDemo: boolean;
  isAuthoritative: boolean;
  metadataStatus: MetadataStatus;
  pdfStatus: PDFStatus;
  readerStatus: ReaderStatus;
  ragStatus: RAGStatus;
  remoteFileSearchStoreId: string | null;
  remoteFileSearchDocumentId: string | null;
  totalPages: number;
  overallEvidenceState: EvidenceTruthState;
  truthSummary: string;
}

export interface CitationTruthReport {
  bookId: string;
  requestedPage: number;
  citationStatus: CitationStatus;
  /** What has actually been established about this citation (see type docs). */
  verificationLevel: CitationVerificationLevel;
  evidenceState: EvidenceTruthState;
  isPageWithinBounds: boolean;
  isRealSourceDocument: boolean;
  reason: string;
}

export interface ProviderTruthReport {
  provider: string;
  status: 'NOT_CONFIGURED' | 'CONFIGURED' | 'CONNECTIVITY_TESTED' | 'AUTHENTICATED' | 'MODEL_TESTED' | 'GENERATION_TESTED' | 'READY' | 'FAILED';
  hasApiKey: boolean;
  hasTestedGeneration: boolean;
  diagnostic: string;
}

/**
 * Centralized Source-Truth Engine
 */

export function getBookTruthReport(bookId: string, customCatalog?: BookRecord[]): BookTruthReport {
  const catalog = customCatalog || BOOKS_LIBRARY;
  const book = catalog.find(b => b.bookId === bookId || b.id === bookId);

  if (!book) {
    return {
      bookId,
      title: 'Unknown Book',
      documentType: 'METADATA_ONLY_BOOK',
      isSampleDemo: false,
      isAuthoritative: false,
      metadataStatus: 'UNAVAILABLE',
      pdfStatus: 'UNAVAILABLE',
      readerStatus: 'UNAVAILABLE',
      ragStatus: 'UNAVAILABLE',
      remoteFileSearchStoreId: null,
      remoteFileSearchDocumentId: null,
      totalPages: 0,
      overallEvidenceState: 'UNAVAILABLE',
      truthSummary: `Book '${bookId}' was not found in catalog.`
    };
  }

  const isSampleDemo = book.isSampleDemo ?? (book.id === 'demo-test-fixture');
  const documentType: DocumentType = book.documentType || (isSampleDemo ? 'DEMO_SAMPLE_DOCUMENT' : (book.pdfStatus === 'AVAILABLE' ? 'REAL_SOURCE_DOCUMENT' : 'METADATA_ONLY_BOOK'));
  const isAuthoritative = book.isAuthoritative ?? (documentType === 'REAL_SOURCE_DOCUMENT' || book.catalogClassification === 'METADATA_ONLY');
  const metadataStatus: MetadataStatus = book.metadataStatus === 'AVAILABLE' ? 'AVAILABLE' : 'UNAVAILABLE';
  const pdfStatus: PDFStatus = book.pdfStatus === 'AVAILABLE' ? 'AVAILABLE' : 'UNAVAILABLE';
  const readerStatus: ReaderStatus = (pdfStatus === 'AVAILABLE' && book.readerStatus === 'READY') ? 'AVAILABLE' : 'UNAVAILABLE';
  
  // RAG status is ONLY VERIFIED if a verified remote File Search store exists and has been tested
  const remoteStoreId = book.remoteFileSearchStoreId ?? null;
  const remoteDocId = book.remoteFileSearchDocumentId ?? null;
  const ragStatus: RAGStatus = (remoteStoreId && book.ragStatus === 'VERIFIED') ? 'VERIFIED' : 'UNAVAILABLE';

  let overallEvidenceState: EvidenceTruthState = 'UNAVAILABLE';
  if (ragStatus === 'VERIFIED') {
    overallEvidenceState = 'RETRIEVAL_AVAILABLE';
  } else if (readerStatus === 'AVAILABLE') {
    overallEvidenceState = isSampleDemo ? 'LOCAL_DOCUMENT' : 'LOCAL_DOCUMENT';
  } else if (metadataStatus === 'AVAILABLE') {
    overallEvidenceState = 'METADATA_ONLY';
  }

  const truthSummary = isSampleDemo
    ? `Sample Demo Document (${book.totalPages || 0} pgs). PDF reader ${readerStatus}. Remote RAG NOT connected.`
    : (pdfStatus === 'AVAILABLE' 
      ? `Local Source Document. PDF reader ${readerStatus}. Remote RAG NOT connected.` 
      : `Metadata Only. PDF binary unavailable.`);

  return {
    bookId: book.bookId,
    title: book.title,
    documentType,
    isSampleDemo,
    isAuthoritative,
    metadataStatus,
    pdfStatus,
    readerStatus,
    ragStatus,
    remoteFileSearchStoreId: remoteStoreId,
    remoteFileSearchDocumentId: remoteDocId,
    totalPages: book.totalPages || 0,
    overallEvidenceState,
    truthSummary
  };
}

export function verifyCitationTruth(
  param1: string | { bookId: string; documentId?: string; pageNumber: number; quotedText?: string }, 
  param2?: number | BookRecord[], 
  param3?: BookRecord[]
): CitationTruthReport {
  let bookId: string;
  let requestedPage: number;
  let documentId: string | undefined;
  let customCatalog: BookRecord[] | undefined;

  if (typeof param1 === 'object' && param1 !== null) {
    bookId = param1.bookId;
    requestedPage = param1.pageNumber;
    documentId = param1.documentId;
    customCatalog = param2 as BookRecord[];
  } else {
    bookId = param1 as string;
    requestedPage = param2 as number;
    customCatalog = param3;
  }

  const truthReport = getBookTruthReport(bookId, customCatalog);

  if (truthReport.metadataStatus === 'UNAVAILABLE') {
    return {
      bookId,
      requestedPage,
      citationStatus: 'UNVERIFIED',
      verificationLevel: 'UNVERIFIED',
      evidenceState: 'UNAVAILABLE',
      isPageWithinBounds: false,
      isRealSourceDocument: false,
      reason: `Book ID '${bookId}' does not exist in catalog.`
    };
  }

  // Document ID mismatch check
  if (documentId && documentId !== `doc_${bookId}` && documentId !== truthReport.remoteFileSearchDocumentId) {
    return {
      bookId,
      requestedPage,
      citationStatus: 'UNVERIFIED',
      verificationLevel: 'UNVERIFIED',
      evidenceState: 'UNAVAILABLE',
      isPageWithinBounds: false,
      isRealSourceDocument: false,
      reason: `Document ID '${documentId}' does not match book '${bookId}'.`
    };
  }

  if (truthReport.pdfStatus === 'UNAVAILABLE') {
    return {
      bookId,
      requestedPage,
      citationStatus: 'UNVERIFIED',
      verificationLevel: 'METADATA_CHECKED',
      evidenceState: 'METADATA_ONLY',
      isPageWithinBounds: false,
      isRealSourceDocument: false,
      reason: `Bibliographic metadata for '${truthReport.title}' is on record, but the PDF document is not available in the app, so the cited page cannot be retrieved and the claim is unverified.`
    };
  }

  if (requestedPage <= 0 || requestedPage > truthReport.totalPages) {
    return {
      bookId,
      requestedPage,
      citationStatus: 'UNVERIFIED',
      verificationLevel: 'DOCUMENT_AVAILABLE',
      evidenceState: 'UNAVAILABLE',
      isPageWithinBounds: false,
      isRealSourceDocument: truthReport.documentType === 'REAL_SOURCE_DOCUMENT',
      reason: `Page ${requestedPage} exceeds document total pages (${truthReport.totalPages}).`
    };
  }

  if (truthReport.isSampleDemo) {
    return {
      bookId,
      requestedPage,
      citationStatus: 'UNVERIFIED',
      verificationLevel: 'DOCUMENT_AVAILABLE',
      evidenceState: 'LOCAL_DOCUMENT',
      isPageWithinBounds: true,
      isRealSourceDocument: false,
      reason: `Citation references sample/demo document (Page ${requestedPage} of ${truthReport.totalPages}). Unverified against full published textbook.`
    };
  }

  if (truthReport.ragStatus === 'VERIFIED') {
    return {
      bookId,
      requestedPage,
      citationStatus: 'UNVERIFIED',
      verificationLevel: 'PAGE_RETRIEVED',
      evidenceState: 'RETRIEVAL_AVAILABLE',
      isPageWithinBounds: true,
      isRealSourceDocument: true,
      reason: `Page ${requestedPage} is retrievable via a configured remote retrieval index. Retrieval establishes that the page exists in the source; the cited claim has not been compared against the page text, so the citation is not claim-verified.`
    };
  }

  return {
    bookId,
    requestedPage,
    citationStatus: 'UNVERIFIED',
    verificationLevel: 'PAGE_RETRIEVED',
    evidenceState: 'PAGE_TEXT_AVAILABLE',
    isPageWithinBounds: true,
    isRealSourceDocument: truthReport.isAuthoritative,
    reason: `Page text extracted locally from PDF.js (Page ${requestedPage}). Page retrieval alone does not verify that the page supports the cited claim.`
  };
}

export function hasVerifiedDocument(bookId: string): boolean {
  const report = getBookTruthReport(bookId);
  return report.pdfStatus === 'AVAILABLE';
}

export function getVerifiedDocument(bookId: string): { actualPageCount: number } | null {
  const report = getBookTruthReport(bookId);
  if (report.pdfStatus === 'AVAILABLE') {
    return { actualPageCount: report.totalPages };
  }
  return null;
}
