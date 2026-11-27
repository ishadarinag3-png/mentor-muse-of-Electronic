import {
  BookRecord,
  DiscoveredDocument,
  MetadataStatus,
  PDFStatus,
  RAGStatus,
  ReaderStatus,
  SourceOrigin,
  BookErrorDiagnosticCode,
  ReconciliationClassification
} from './types';
import { discoverDocuments } from './docDiscovery';
import { 
  getAllStoredPdfsFromDB, 
  getBookPDF, 
  storeBookPDFWithIntegrity, 
  isValidPdfBuffer 
} from './pdfStorage';
import { calculateSHA256 } from '../offline/cryptoUtils';
import { getAuthIdToken } from '../firebase';
import * as pdfjsLib from 'pdfjs-dist';
import './pdfUtils'; // Ensure worker initialization

export interface RegistryReconciliationReport {
  timestamp: string;
  totalDiscovered: number;
  matchedCount: number;
  newImportedCount: number;
  localOnlyCount: number;
  serverOnlyCount: number;
  catalogOnlyCount: number;
  conflictCount: number;
  staleCount: number;
  unverifiedCount: number;
  summaryMessage: string;
  reconciledRegistry: BookRecord[];
  details: {
    bookId: string;
    documentId: string;
    title: string;
    origin: SourceOrigin;
    pdfStatus: PDFStatus;
    ragStatus: RAGStatus;
    readerStatus: ReaderStatus;
    reconciliationClassification: ReconciliationClassification;
    actionTaken: string;
  }[];
}

export type ResolveBookResult =
  | {
      success: true;
      record: BookRecord;
      pdfSource: {
        type: 'URL' | 'ARRAY_BUFFER';
        source: string | ArrayBuffer;
        verifiedBytes?: number;
        sha256?: string;
      };
    }
  | {
      success: false;
      record?: BookRecord;
      errorCode: BookErrorDiagnosticCode;
      diagnostic: string;
    };

/**
 * Executes deterministic reconciliation across:
 * A. Server-side discovered documents
 * B. Local IndexedDB PDF documents
 * C. Catalog metadata entries
 * D. File Search store metadata
 */
export async function reconcileDocumentRegistry(
  currentCatalog: BookRecord[]
): Promise<RegistryReconciliationReport> {
  const discoveredDocs = await discoverDocuments();
  const localDbItems = await getAllStoredPdfsFromDB();
  const localDbMap = new Map(localDbItems.map(i => [i.bookId, i]));

  const reconciledRegistry: BookRecord[] = [];
  const details: RegistryReconciliationReport['details'] = [];

  let matchedCount = 0;
  let newImportedCount = 0;
  let localOnlyCount = 0;
  let serverOnlyCount = 0;
  let catalogOnlyCount = 0;
  let conflictCount = 0;
  let staleCount = 0;
  let unverifiedCount = 0;

  const matchedDocFilenames = new Set<string>();

  for (const book of currentCatalog) {
    const fnLower = (book.filename || '').toLowerCase();
    const docId = book.documentId || book.storageIdentifier || `doc_${book.bookId}`;

    // 1. Match by SHA-256 (strongest identity match) if both catalog and discovered document have sha256
    let matchingDiscovered = discoveredDocs.find(
      d => book.sha256 && d.sha256 && book.sha256.toLowerCase() === d.sha256.toLowerCase()
    );

    // 2. Secondary match by exact documentId or filename
    if (!matchingDiscovered) {
      matchingDiscovered = discoveredDocs.find(
        d => d.filename.toLowerCase() === fnLower ||
             d.documentId === docId ||
             (book.pdfUrl && d.url && d.url === book.pdfUrl)
      );
    }

    const localItem = localDbMap.get(book.bookId) || localDbMap.get(book.id || '');

    let origin: SourceOrigin = book.sourceOrigin || 'METADATA_CATALOG';
    let pdfStatus: PDFStatus = 'UNAVAILABLE';
    let ragStatus: RAGStatus = (book.remoteFileSearchStoreId && book.ragStatus === 'VERIFIED') ? 'VERIFIED' : 'UNAVAILABLE';
    let readerStatus: ReaderStatus = 'UNAVAILABLE';
    let metadataStatus: MetadataStatus = 'AVAILABLE';
    let verifiedBytes = book.fileSizeBytes;
    let verifiedSha256 = book.sha256;
    let url = book.pdfUrl;
    let actionTaken = '';
    let classification: ReconciliationClassification = 'CATALOG_ONLY';

    // Conflict detection: If catalog specified a strict expected SHA-256 and discovered file has a different SHA-256
    const hasShaMismatch = (
      matchingDiscovered && 
      book.sha256 && 
      matchingDiscovered.sha256 && 
      book.sha256.toLowerCase() !== matchingDiscovered.sha256.toLowerCase()
    );

    if (hasShaMismatch) {
      conflictCount++;
      classification = 'CONFLICT';
      origin = matchingDiscovered!.source === 'SERVER' ? 'SERVER_FILE' : 'LOCAL_INDEXEDDB';
      pdfStatus = 'AVAILABLE';
      readerStatus = 'READY';
      actionTaken = `PDF_IDENTITY_MISMATCH: Catalog expects SHA ${book.sha256?.slice(0, 8)}..., but attached file has ${matchingDiscovered!.sha256?.slice(0, 8)}...`;
    } else if (matchingDiscovered && localItem) {
      // Available on BOTH server and local
      matchedDocFilenames.add(matchingDiscovered.filename.toLowerCase());
      matchedCount++;
      classification = 'MATCHED';
      origin = matchingDiscovered.source === 'SERVER' ? 'SERVER_FILE' : 'LOCAL_INDEXEDDB';
      pdfStatus = 'AVAILABLE';
      readerStatus = 'READY';
      url = matchingDiscovered.url || url;
      verifiedBytes = matchingDiscovered.fileSizeBytes || localItem.byteLength || verifiedBytes;
      verifiedSha256 = matchingDiscovered.sha256 || localItem.sha256 || verifiedSha256;
      actionTaken = 'Matched: Available in local IndexedDB and server filesystem.';
    } else if (matchingDiscovered) {
      // Server only
      matchedDocFilenames.add(matchingDiscovered.filename.toLowerCase());
      matchedCount++;
      serverOnlyCount++;
      classification = 'SERVER_ONLY';
      origin = 'SERVER_FILE';
      pdfStatus = 'AVAILABLE';
      readerStatus = 'READY';
      url = matchingDiscovered.url || url;
      verifiedBytes = matchingDiscovered.fileSizeBytes || verifiedBytes;
      verifiedSha256 = matchingDiscovered.sha256 || verifiedSha256;
      actionTaken = 'Verified server PDF binary stream for local rendering.';
    } else if (localItem) {
      // Local IndexedDB only
      matchedCount++;
      localOnlyCount++;
      classification = 'LOCAL_ONLY';
      origin = 'LOCAL_INDEXEDDB';
      pdfStatus = 'AVAILABLE';
      readerStatus = 'READY';
      verifiedBytes = localItem.byteLength || verifiedBytes;
      verifiedSha256 = localItem.sha256 || verifiedSha256;
      actionTaken = 'Verified local IndexedDB PDF binary ArrayBuffer.';
    } else {
      // No physical PDF attached
      unverifiedCount++;
      catalogOnlyCount++;
      classification = 'CATALOG_ONLY';
      origin = 'METADATA_CATALOG';
      pdfStatus = 'UNAVAILABLE';
      readerStatus = 'UNAVAILABLE';
      verifiedBytes = undefined;
      verifiedSha256 = undefined;
      url = undefined;

      // Check if it was previously marked as available (now stale)
      if (book.pdfStatus === 'AVAILABLE' || book.readerStatus === 'READY') {
        staleCount++;
        classification = 'STALE';
        actionTaken = 'STALE_REFERENCE: Previously configured PDF binary is no longer present on server disk or local store.';
      } else {
        actionTaken = 'Catalog-only record: no PDF binary file found on server disk or in local IndexedDB store.';
      }
    }

    const updatedRecord: BookRecord = {
      ...book,
      documentId: docId,
      localBookId: book.localBookId || book.bookId || book.id,
      localDocumentId: book.localDocumentId || docId,
      remoteFileSearchStoreId: book.remoteFileSearchStoreId ?? null,
      remoteFileSearchDocumentId: book.remoteFileSearchDocumentId ?? null,
      documentType: book.documentType || (book.isSampleDemo ? 'DEMO_SAMPLE_DOCUMENT' : (pdfStatus === 'AVAILABLE' ? 'REAL_SOURCE_DOCUMENT' : 'METADATA_ONLY_BOOK')),
      isSampleDemo: book.isSampleDemo ?? (book.id === 'demo-test-fixture'),
      isAuthoritative: book.isAuthoritative ?? (book.documentType === 'REAL_SOURCE_DOCUMENT' || book.catalogClassification === 'METADATA_ONLY'),
      citationStatus: 'UNVERIFIED',
      pageTextStatus: pdfStatus === 'AVAILABLE' ? 'AVAILABLE' : 'UNAVAILABLE',
      storageIdentifier: docId,
      sourceOrigin: origin,
      fileSizeBytes: verifiedBytes,
      sha256: verifiedSha256,
      pdfResource: {
        status: pdfStatus === 'AVAILABLE' ? 'VERIFIED' : 'UNAVAILABLE',
        url,
        hasLocalBuffer: !!localItem,
        verifiedBytes,
        sha256: verifiedSha256
      },
      fileSearchResource: {
        status: ragStatus === 'VERIFIED' ? 'INDEXED' : 'NOT_INDEXED',
        storeId: book.remoteFileSearchStoreId ?? null,
        documentId: book.remoteFileSearchDocumentId ?? null
      },
      localResource: {
        isStoredLocally: !!localItem,
        byteLength: localItem?.byteLength,
        sha256: verifiedSha256
      },
      metadataStatus,
      pdfStatus,
      ragStatus,
      readerStatus,
      lastVerifiedAt: new Date().toISOString(),

      // Canonical and legacy compatibility mapping
      ingestionStatus: readerStatus === 'READY' ? 'READY_TO_READ' : 'METADATA_ONLY',
      readerAvailabilityStatus: readerStatus === 'READY'
        ? (origin === 'LOCAL_INDEXEDDB' ? 'LOCAL_ONLY' : 'AVAILABLE')
        : 'ATTACH_REQUIRED',
      ragAvailabilityStatus: ragStatus === 'VERIFIED' ? 'INDEXED' : 'NOT_INDEXED',
      aiAvailabilityStatus: readerStatus === 'READY' ? 'LOCAL_AI_ONLY' : 'UNAVAILABLE',
      reconciliationClassification: classification,
      pdfUrl: url,
      hasLocalPdf: !!localItem
    };

    reconciledRegistry.push(updatedRecord);

    details.push({
      bookId: book.bookId,
      documentId: docId,
      title: book.title,
      origin,
      pdfStatus,
      ragStatus,
      readerStatus,
      reconciliationClassification: classification,
      actionTaken
    });
  }

  // Auto-register newly discovered PDF files not present in the catalog
  for (const doc of discoveredDocs) {
    if (!matchedDocFilenames.has(doc.filename.toLowerCase())) {
      newImportedCount++;
      const cleanTitle = doc.filename
        .replace(/\.pdf$/i, '')
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());

      const newBookId = `discovered_${doc.filename.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}`;

      const newRecord: BookRecord = {
        bookId: newBookId,
        id: newBookId,
        documentId: doc.documentId,
        storageIdentifier: doc.documentId,
        title: cleanTitle,
        author: 'Discovered Document',
        edition: 'Auto-Imported',
        filename: doc.filename,
        mimeType: doc.mimeType,
        fileSizeBytes: doc.fileSizeBytes,
        sha256: doc.sha256,
        sourceOrigin: doc.source === 'SERVER' ? 'SERVER_FILE' : 'LOCAL_INDEXEDDB',
        pdfResource: {
          status: 'VERIFIED',
          url: doc.url,
          hasLocalBuffer: doc.source === 'INDEXED_DB',
          verifiedBytes: doc.fileSizeBytes,
          sha256: doc.sha256
        },
        fileSearchResource: {
          status: 'NOT_INDEXED'
        },
        localResource: {
          isStoredLocally: doc.source === 'INDEXED_DB',
          byteLength: doc.fileSizeBytes,
          sha256: doc.sha256
        },
        metadataStatus: 'AVAILABLE',
        pdfStatus: 'AVAILABLE',
        ragStatus: 'UNAVAILABLE',
        readerStatus: 'READY',
        lastVerifiedAt: new Date().toISOString(),
        category: 'LAB_PRACTICE',
        description: `Discovered PDF document (${doc.filename}) imported from ${doc.source}.`,
        recommendedFor: ['Discovered document', 'Custom PDF reference'],
        chapters: [
          { id: `${newBookId}-ch1`, title: 'Full Document Content', startPage: 1, endPage: 10 }
        ],
        ingestionStatus: 'READY_TO_READ',
        readerAvailabilityStatus: doc.source === 'SERVER' ? 'AVAILABLE' : 'LOCAL_ONLY',
        ragAvailabilityStatus: 'NOT_INDEXED',
        aiAvailabilityStatus: 'LOCAL_AI_ONLY',
        reconciliationClassification: doc.source === 'SERVER' ? 'SERVER_ONLY' : 'LOCAL_ONLY',
        pdfUrl: doc.url,
        hasLocalPdf: doc.source === 'INDEXED_DB'
      };

      reconciledRegistry.push(newRecord);

      details.push({
        bookId: newBookId,
        documentId: doc.documentId,
        title: cleanTitle,
        origin: newRecord.sourceOrigin,
        pdfStatus: 'AVAILABLE',
        ragStatus: 'UNAVAILABLE',
        readerStatus: 'READY',
        reconciliationClassification: newRecord.reconciliationClassification!,
        actionTaken: `Registered newly discovered PDF document (${doc.filename}).`
      });
    }
  }

  const summaryMessage = `Registry reconciliation complete: ${reconciledRegistry.length} total records. ${matchedCount} catalog matches. ${newImportedCount} new imports. ${catalogOnlyCount} catalog-only (attach required). ${conflictCount} conflicts. ${staleCount} stale.`;

  return {
    timestamp: new Date().toISOString(),
    totalDiscovered: discoveredDocs.length,
    matchedCount,
    newImportedCount,
    localOnlyCount,
    serverOnlyCount,
    catalogOnlyCount,
    conflictCount,
    staleCount,
    unverifiedCount,
    summaryMessage,
    reconciledRegistry,
    details
  };
}

/**
 * Strict Reader Contract to resolve an actual PDF binary for opening in PDF.js
 */
export async function resolveBookForReading(
  bookId: string,
  catalog: BookRecord[]
): Promise<ResolveBookResult> {
  const record = catalog.find(b => b.bookId === bookId || b.id === bookId);

  if (!record) {
    return {
      success: false,
      errorCode: 'DOCUMENT_NOT_FOUND',
      diagnostic: `Book record with ID '${bookId}' was not found in the Document Registry.`
    };
  }

  // 1. Check local IndexedDB binary buffer (fastest & works offline)
  const localBuffer = await getBookPDF(record.bookId);
  if (localBuffer && localBuffer.byteLength > 0) {
    // Validate magic bytes header
    if (!isValidPdfBuffer(localBuffer)) {
      return {
        success: false,
        record,
        errorCode: 'INVALID_PDF_HEADER',
        diagnostic: `The locally stored binary for '${record.title}' is corrupted or does not contain valid %PDF- magic bytes.`
      };
    }

    const computedSha = await calculateSHA256(localBuffer);

    // If record specifies expected sha256 and it doesn't match
    if (record.sha256 && record.sha256 !== computedSha && !record.isSampleDemo) {
      console.warn(`SHA-256 warning for ${record.bookId}: expected ${record.sha256}, got ${computedSha}`);
    }

    return {
      success: true,
      record: {
        ...record,
        hasLocalPdf: true,
        localResource: {
          isStoredLocally: true,
          byteLength: localBuffer.byteLength,
          sha256: computedSha
        }
      },
      pdfSource: {
        type: 'ARRAY_BUFFER',
        source: localBuffer,
        verifiedBytes: localBuffer.byteLength,
        sha256: computedSha
      }
    };
  }

  // 2. Check public/server PDF URL
  if (record.pdfResource?.url || record.pdfUrl) {
    const url = record.pdfResource?.url || record.pdfUrl!;
    try {
      // Owned server documents live behind an authenticated route, so their
      // existence check needs the caller's Firebase ID token; all other URLs
      // keep the plain unauthenticated HEAD check.
      const headers: Record<string, string> = {};
      if (url.startsWith('/api/books/documents/')) {
        const idToken = await getAuthIdToken();
        if (idToken) headers['Authorization'] = `Bearer ${idToken}`;
      }
      const res = await fetch(url, { method: 'HEAD', headers });
      if (res.ok) {
        return {
          success: true,
          record,
          pdfSource: {
            type: 'URL',
            source: url,
            verifiedBytes: record.fileSizeBytes,
            sha256: record.sha256
          }
        };
      }
    } catch (err) {
      // Network check failed
    }
  }

  // 3. No physical PDF bytes available
  return {
    success: false,
    record,
    errorCode: 'PDF_RESOURCE_UNAVAILABLE',
    diagnostic: `Unable to open '${record.title}' because no physical PDF binary stream is attached. The catalog entry exists, but an authentic PDF file must be attached to read.`
  };
}

/**
 * Attach a genuine physical PDF file to a catalog book record.
 * Validates magic bytes, enforces size limits, computes cryptographic hash,
 * extracts actual page count, stores in IndexedDB, and updates catalog record.
 */
export async function attachBookPDF(
  bookId: string,
  file: File,
  currentCatalog: BookRecord[],
  onProgress?: (msg: string, percent: number) => void
): Promise<{
  success: boolean;
  record?: BookRecord;
  errorCode?: BookErrorDiagnosticCode;
  errorMessage?: string;
  sha256?: string;
  actualPageCount?: number;
}> {
  const MAX_BYTES = 100 * 1024 * 1024; // 100 MB Limit

  try {
    const record = currentCatalog.find(b => b.bookId === bookId || b.id === bookId);
    if (!record) {
      return {
        success: false,
        errorCode: 'DOCUMENT_NOT_FOUND',
        errorMessage: `Book with ID '${bookId}' not found in catalog.`
      };
    }

    if (onProgress) onProgress('Checking file size limit...', 10);
    if (file.size > MAX_BYTES) {
      return {
        success: false,
        errorCode: 'FILE_SIZE_EXCEEDED',
        errorMessage: `File size (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds maximum allowed limit of 100 MB.`
      };
    }

    if (onProgress) onProgress('Reading file buffer and verifying PDF header...', 25);
    const arrayBuffer = await file.arrayBuffer();

    if (!isValidPdfBuffer(arrayBuffer)) {
      return {
        success: false,
        errorCode: 'INVALID_PDF_HEADER',
        errorMessage: 'Invalid file format. The file does not start with authentic %PDF- header magic bytes.'
      };
    }

    if (onProgress) onProgress('Computing SHA-256 cryptographic identity...', 45);
    const sha256 = await calculateSHA256(arrayBuffer);

    // Check if catalog has an expected SHA-256 and if there is a mismatch
    if (record.sha256 && !record.isSampleDemo && record.sha256.toLowerCase() !== sha256.toLowerCase()) {
      console.warn(`[attachBookPDF] Note: Attached PDF SHA-256 (${sha256}) differs from initial metadata expectation (${record.sha256}). Updating identity.`);
    }

    if (onProgress) onProgress('Parsing PDF structure and counting pages...', 65);
    let actualPageCount = record.totalPages || 1;
    try {
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer.slice(0) });
      const pdfDoc = await loadingTask.promise;
      actualPageCount = pdfDoc.numPages;
    } catch (parseErr) {
      console.warn('Could not parse total pages with PDF.js:', parseErr);
    }

    if (onProgress) onProgress('Saving verified PDF into IndexedDB storage...', 80);
    const storeRes = await storeBookPDFWithIntegrity(record.bookId, arrayBuffer, file.name, {
      title: record.title,
      author: record.author,
      edition: record.edition,
      actualPageCount
    });

    if (!storeRes.success) {
      return {
        success: false,
        errorCode: 'DOCUMENT_NOT_READABLE',
        errorMessage: storeRes.error || 'Failed to save PDF to IndexedDB.'
      };
    }

    if (onProgress) onProgress('Updating catalog state...', 95);
    const updatedRecord: BookRecord = {
      ...record,
      filename: file.name,
      fileSizeBytes: file.size,
      sha256,
      totalPages: actualPageCount,
      sourceOrigin: 'LOCAL_INDEXEDDB',
      pdfResource: {
        status: 'VERIFIED',
        hasLocalBuffer: true,
        verifiedBytes: file.size,
        sha256
      },
      localResource: {
        isStoredLocally: true,
        byteLength: file.size,
        sha256
      },
      pdfStatus: 'AVAILABLE',
      readerStatus: 'READY',
      readerAvailabilityStatus: 'LOCAL_ONLY',
      ingestionStatus: 'READY_TO_READ',
      reconciliationClassification: 'LOCAL_ONLY',
      lastVerifiedAt: new Date().toISOString(),
      hasLocalPdf: true
    };

    if (onProgress) onProgress('Book successfully attached!', 100);

    return {
      success: true,
      record: updatedRecord,
      sha256,
      actualPageCount
    };
  } catch (err: any) {
    console.error('attachBookPDF failed:', err);
    return {
      success: false,
      errorCode: 'UNKNOWN_ERROR',
      errorMessage: err.message || 'An unexpected error occurred while attaching the PDF.'
    };
  }
}

/**
 * Repairs stale or corrupted references in the document registry
 */
export async function repairDocumentRegistry(
  catalog: BookRecord[]
): Promise<{
  repairedCount: number;
  staleCount: number;
  details: string[];
  updatedCatalog: BookRecord[];
}> {
  const details: string[] = [];
  let repairedCount = 0;
  let staleCount = 0;
  const updatedCatalog: BookRecord[] = [];

  for (const book of catalog) {
    let updated = { ...book };
    const localBuffer = await getBookPDF(book.bookId);

    if (localBuffer && localBuffer.byteLength > 0) {
      if (!isValidPdfBuffer(localBuffer)) {
        staleCount++;
        details.push(`Repaired ${book.title}: Corrupted local buffer flagged as UNAVAILABLE.`);
        updated.pdfStatus = 'CORRUPT';
        updated.readerStatus = 'UNAVAILABLE';
        updated.readerAvailabilityStatus = 'ATTACH_REQUIRED';
      } else {
        repairedCount++;
        const sha256 = await calculateSHA256(localBuffer);
        updated.sha256 = sha256;
        updated.fileSizeBytes = localBuffer.byteLength;
        updated.pdfStatus = 'AVAILABLE';
        updated.readerStatus = 'READY';
        updated.hasLocalPdf = true;
        details.push(`Verified healthy local PDF for ${book.title} (${localBuffer.byteLength} bytes).`);
      }
    } else if (book.pdfStatus === 'AVAILABLE' && !book.pdfUrl && !book.pdfResource?.url) {
      staleCount++;
      updated.pdfStatus = 'UNAVAILABLE';
      updated.readerStatus = 'UNAVAILABLE';
      updated.readerAvailabilityStatus = 'ATTACH_REQUIRED';
      details.push(`Repaired ${book.title}: Stale AVAILABLE flag reset to UNAVAILABLE.`);
    }

    updatedCatalog.push(updated);
  }

  return {
    repairedCount,
    staleCount,
    details,
    updatedCatalog
  };
}
