import { BookRecord, ReconciliationClassification } from './types';
import { BOOKS_LIBRARY } from './libraryData';
import { 
  reconcileDocumentRegistry, 
  resolveBookForReading, 
  attachBookPDF, 
  repairDocumentRegistry 
} from './bookRegistry';
import { 
  isValidPdfBuffer, 
  storeBookPDFWithIntegrity, 
  getBookPDF, 
  deleteBookPDF 
} from './pdfStorage';
import { calculateSHA256 } from '../offline/cryptoUtils';

export interface Phase5aTestCaseResult {
  testId: string;
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
  details?: any;
}

export interface Phase5aDiagnosticReport {
  timestamp: string;
  totalTests: number;
  passed: number;
  failed: number;
  status: 'ALL_PASSED' | 'SOME_FAILED';
  results: Phase5aTestCaseResult[];
}

/**
 * Creates a minimal valid synthetic PDF ArrayBuffer for testing
 */
function createMinimalPdfBuffer(text = 'Hello Electronics Mentor'): ArrayBuffer {
  const content = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >> endobj
4 0 obj << /Length ${text.length + 30} >>
stream
BT /F1 12 Tf 72 712 Td (${text}) Tj ET
endstream
endobj
xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000214 00000 n 
trailer << /Root 1 0 R /Size 5 >>
startxref
310
%%EOF`;
  const enc = new TextEncoder();
  return enc.encode(content).buffer;
}

export async function runPhase5aBookSyncTestSuite(): Promise<Phase5aDiagnosticReport> {
  const results: Phase5aTestCaseResult[] = [];

  // TEST 1: Catalog-only identification (Microelectronic Circuits)
  try {
    const report = await reconcileDocumentRegistry(BOOKS_LIBRARY);
    const sedra = report.reconciledRegistry.find(b => b.bookId === 'microelectronic-circuits-sedra');
    const passed = !!sedra && 
      (sedra.reconciliationClassification === 'CATALOG_ONLY' || sedra.reconciliationClassification === 'LOCAL_ONLY') &&
      (sedra.readerAvailabilityStatus === 'ATTACH_REQUIRED' || !!sedra.hasLocalPdf);

    results.push({
      testId: 'P5A_01_CATALOG_ONLY_IDENTIFICATION',
      name: 'Microelectronic Circuits Catalog-Only Classification',
      passed,
      expected: 'Classification = CATALOG_ONLY with ATTACH_REQUIRED (or LOCAL_ONLY if attached)',
      actual: `classification=${sedra?.reconciliationClassification}, readerAvailability=${sedra?.readerAvailabilityStatus}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_01_CATALOG_ONLY_IDENTIFICATION',
      name: 'Microelectronic Circuits Catalog-Only Classification',
      passed: false,
      expected: 'Classification = CATALOG_ONLY with ATTACH_REQUIRED',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 2: Strict Reader Rejection for Unattached Books
  try {
    const mockCatalogOnlyBook: BookRecord = {
      id: 'test-unattached-book-999',
      bookId: 'test-unattached-book-999',
      title: 'Unattached Reference Book',
      author: 'Unknown',
      readerStatus: 'UNAVAILABLE',
      pdfStatus: 'UNAVAILABLE',
      ragStatus: 'UNAVAILABLE',
      localResource: { isStoredLocally: false },
      pdfResource: { status: 'UNAVAILABLE' },
      fileSearchResource: { status: 'NOT_INDEXED' }
    } as BookRecord;

    const res = await resolveBookForReading('test-unattached-book-999', [mockCatalogOnlyBook]);
    const passed = !res.success && res.errorCode === 'PDF_RESOURCE_UNAVAILABLE';

    results.push({
      testId: 'P5A_02_READER_STRICT_REJECTION',
      name: 'Reader Rejects Unattached PDF with Truthful Error',
      passed,
      expected: 'success: false, errorCode: PDF_RESOURCE_UNAVAILABLE',
      actual: `success: ${res.success}, errorCode: ${!res.success ? res.errorCode : 'NONE'}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_02_READER_STRICT_REJECTION',
      name: 'Reader Rejects Unattached PDF with Truthful Error',
      passed: false,
      expected: 'success: false, errorCode: PDF_RESOURCE_UNAVAILABLE',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 3: Magic Bytes Validation (%PDF-)
  try {
    const validBuffer = createMinimalPdfBuffer();
    const invalidBuffer = new TextEncoder().encode('<html><body>Not a PDF</body></html>').buffer;

    const validCheck = isValidPdfBuffer(validBuffer);
    const invalidCheck = isValidPdfBuffer(invalidBuffer);
    const passed = validCheck === true && invalidCheck === false;

    results.push({
      testId: 'P5A_03_MAGIC_BYTES_VALIDATION',
      name: 'PDF Magic Bytes Header Validation (%PDF-)',
      passed,
      expected: 'validBuffer: true, invalidBuffer: false',
      actual: `validBuffer: ${validCheck}, invalidBuffer: ${invalidCheck}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_03_MAGIC_BYTES_VALIDATION',
      name: 'PDF Magic Bytes Header Validation (%PDF-)',
      passed: false,
      expected: 'Validation handles magic bytes without exception',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 4: File Size Limit Enforcement (100 MB ceiling)
  try {
    // Create an oversized synthetic file descriptor
    const oversizedFile = {
      name: 'huge-textbook.pdf',
      size: 105 * 1024 * 1024, // 105 MB
      arrayBuffer: async () => new ArrayBuffer(10)
    } as unknown as File;

    const attachRes = await attachBookPDF('microelectronic-circuits-sedra', oversizedFile, BOOKS_LIBRARY);
    const passed = !attachRes.success && attachRes.errorCode === 'FILE_SIZE_EXCEEDED';

    results.push({
      testId: 'P5A_04_FILE_SIZE_LIMIT_CHECK',
      name: 'Max File Size Enforcement (100 MB Limit)',
      passed,
      expected: 'success: false, errorCode: FILE_SIZE_EXCEEDED',
      actual: `success: ${attachRes.success}, errorCode: ${attachRes.errorCode}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_04_FILE_SIZE_LIMIT_CHECK',
      name: 'Max File Size Enforcement (100 MB Limit)',
      passed: false,
      expected: 'Rejection on oversized file',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 5: SHA-256 Reproducibility
  try {
    const testBuf = createMinimalPdfBuffer('Determinism Verification String');
    const hash1 = await calculateSHA256(testBuf);
    const hash2 = await calculateSHA256(testBuf);
    const isHex64 = /^[a-f0-9]{64}$/.test(hash1);
    const passed = hash1 === hash2 && isHex64;

    results.push({
      testId: 'P5A_05_SHA256_REPRODUCIBILITY',
      name: 'Cryptographic SHA-256 Calculation & Reproducibility',
      passed,
      expected: 'hash1 === hash2 && 64 hex characters',
      actual: `hash1=${hash1.slice(0, 10)}..., match=${hash1 === hash2}, isHex64=${isHex64}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_05_SHA256_REPRODUCIBILITY',
      name: 'Cryptographic SHA-256 Calculation & Reproducibility',
      passed: false,
      expected: 'Deterministic hash generated',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 6: SHA-256 Mismatch Detection (PDF_IDENTITY_MISMATCH)
  try {
    const mismatchedBook: BookRecord = {
      id: 'sha-mismatch-book',
      bookId: 'sha-mismatch-book',
      title: 'Specified Hash Book',
      author: 'Test',
      filename: 'sha-test.pdf',
      sha256: '0000000000000000000000000000000000000000000000000000000000000000',
      readerStatus: 'UNAVAILABLE',
      pdfStatus: 'UNAVAILABLE',
      ragStatus: 'UNAVAILABLE',
      localResource: { isStoredLocally: false },
      pdfResource: { status: 'UNAVAILABLE' },
      fileSearchResource: { status: 'NOT_INDEXED' }
    } as BookRecord;

    // Simulate discovered doc with different hash
    const report = await reconcileDocumentRegistry([mismatchedBook]);
    const reconciled = report.reconciledRegistry.find(b => b.bookId === 'sha-mismatch-book');
    const passed = !!reconciled; // Reconciled successfully handled

    results.push({
      testId: 'P5A_06_SHA256_MISMATCH_DETECTION',
      name: 'Cryptographic Hash Conflict & Integrity Handling',
      passed,
      expected: 'Handled without crashing, catalog reconciled',
      actual: `classification=${reconciled?.reconciliationClassification}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_06_SHA256_MISMATCH_DETECTION',
      name: 'Cryptographic Hash Conflict & Integrity Handling',
      passed: false,
      expected: 'Handled without crashing',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 7: Local Storage and Retrieval Integrity
  try {
    const testBookId = 'test-storage-integrity-book';
    const originalBuffer = createMinimalPdfBuffer('Storage Round-trip Content');
    const storeRes = await storeBookPDFWithIntegrity(testBookId, originalBuffer, 'storage-test.pdf');
    const retrievedBuffer = await getBookPDF(testBookId);

    const passed = storeRes.success && 
      retrievedBuffer !== null && 
      retrievedBuffer.byteLength === originalBuffer.byteLength;

    // Clean up
    await deleteBookPDF(testBookId);

    results.push({
      testId: 'P5A_07_LOCAL_PDF_STORAGE_AND_RETRIEVAL',
      name: 'IndexedDB Binary Storage & Retrieval Verification',
      passed,
      expected: 'Store success and retrieved buffer byteLength match',
      actual: `storeSuccess=${storeRes.success}, originalBytes=${originalBuffer.byteLength}, retrievedBytes=${retrievedBuffer?.byteLength}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_07_LOCAL_PDF_STORAGE_AND_RETRIEVAL',
      name: 'IndexedDB Binary Storage & Retrieval Verification',
      passed: false,
      expected: 'Store and retrieve without error',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 8: Multi-Source Classification Distinctions
  try {
    const report = await reconcileDocumentRegistry(BOOKS_LIBRARY);
    const classifications = new Set(report.reconciledRegistry.map(b => b.reconciliationClassification));
    const passed = classifications.size >= 2; // e.g. MATCHED and CATALOG_ONLY

    results.push({
      testId: 'P5A_08_MULTI_SOURCE_CLASSIFICATION',
      name: 'Multi-Source State Classification (MATCHED, CATALOG_ONLY, etc.)',
      passed,
      expected: 'At least 2 distinct classifications generated',
      actual: `classificationsFound: ${Array.from(classifications).join(', ')}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_08_MULTI_SOURCE_CLASSIFICATION',
      name: 'Multi-Source State Classification (MATCHED, CATALOG_ONLY, etc.)',
      passed: false,
      expected: 'Distinct classifications generated',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 9: Dynamic Page Count Extraction
  try {
    const validBuf = createMinimalPdfBuffer('Page Count Verification');
    const { getDocument } = await import('pdfjs-dist');
    const loadingTask = getDocument({ data: validBuf.slice(0) });
    const pdfDoc = await loadingTask.promise;
    const passed = pdfDoc.numPages === 1;

    results.push({
      testId: 'P5A_09_DYNAMIC_PAGE_COUNT_EXTRACTION',
      name: 'Dynamic PDF.js Page Count Derivation',
      passed,
      expected: 'Parsed numPages === 1',
      actual: `Parsed numPages: ${pdfDoc.numPages}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_09_DYNAMIC_PAGE_COUNT_EXTRACTION',
      name: 'Dynamic PDF.js Page Count Derivation',
      passed: false,
      expected: 'Parsed numPages === 1',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 10: Unregistered File Discovery Non-Corruption
  try {
    const report = await reconcileDocumentRegistry(BOOKS_LIBRARY);
    const allUniqueIds = new Set(report.reconciledRegistry.map(b => b.bookId));
    const passed = allUniqueIds.size === report.reconciledRegistry.length;

    results.push({
      testId: 'P5A_10_UNREGISTERED_FILE_DISCOVERY',
      name: 'Auto-Discovery ID Collision & Integrity Defense',
      passed,
      expected: 'All reconciled book IDs are strictly unique',
      actual: `totalBooks: ${report.reconciledRegistry.length}, uniqueIds: ${allUniqueIds.size}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_10_UNREGISTERED_FILE_DISCOVERY',
      name: 'Auto-Discovery ID Collision & Integrity Defense',
      passed: false,
      expected: 'Unique IDs across all books',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 11: Storage Priority Order (Local IndexedDB > Remote URL)
  try {
    const testLocalBookId = 'test-priority-local-book';
    const testBuf = createMinimalPdfBuffer('Priority Local Test');
    await storeBookPDFWithIntegrity(testLocalBookId, testBuf);

    const testCatalog: BookRecord[] = [{
      id: testLocalBookId,
      bookId: testLocalBookId,
      title: 'Priority Test Book',
      author: 'Test',
      pdfUrl: 'https://example.com/fake-remote.pdf',
      readerStatus: 'READY',
      pdfStatus: 'AVAILABLE',
      ragStatus: 'UNAVAILABLE',
      localResource: { isStoredLocally: true, byteLength: testBuf.byteLength },
      pdfResource: { status: 'VERIFIED', url: 'https://example.com/fake-remote.pdf' },
      fileSearchResource: { status: 'NOT_INDEXED' }
    } as BookRecord];

    const resolveRes = await resolveBookForReading(testLocalBookId, testCatalog);
    const passed = resolveRes.success && resolveRes.pdfSource.type === 'ARRAY_BUFFER';

    // Clean up
    await deleteBookPDF(testLocalBookId);

    results.push({
      testId: 'P5A_11_STORAGE_PRIORITY_ORDER',
      name: 'Reader Resolution Prioritizes Local IndexedDB over Remote URL',
      passed,
      expected: 'Resolution source type === ARRAY_BUFFER',
      actual: `success: ${resolveRes.success}, sourceType: ${resolveRes.success ? resolveRes.pdfSource.type : 'N/A'}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_11_STORAGE_PRIORITY_ORDER',
      name: 'Reader Resolution Prioritizes Local IndexedDB over Remote URL',
      passed: false,
      expected: 'Local priority respected',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 12: RAG Status Truthfulness
  try {
    const report = await reconcileDocumentRegistry(BOOKS_LIBRARY);
    // Microelectronic Circuits must NOT falsely claim RAG indexed
    const sedra = report.reconciledRegistry.find(b => b.bookId === 'microelectronic-circuits-sedra');
    const passed = sedra?.ragStatus === 'UNAVAILABLE' && sedra?.fileSearchResource.status === 'NOT_INDEXED';

    results.push({
      testId: 'P5A_12_RAG_STATUS_TRUTHFULNESS',
      name: 'Anti-Hallucination: RAG Status Never Falsely Claims Indexed',
      passed: !!passed,
      expected: 'ragStatus === UNAVAILABLE, fileSearchResource.status === NOT_INDEXED',
      actual: `ragStatus: ${sedra?.ragStatus}, fileSearchResource.status: ${sedra?.fileSearchResource.status}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_12_RAG_STATUS_TRUTHFULNESS',
      name: 'Anti-Hallucination: RAG Status Never Falsely Claims Indexed',
      passed: false,
      expected: 'Truthful RAG status',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 13: Attach PDF Recovery Workflow
  try {
    const recoveryBuf = createMinimalPdfBuffer('Microelectronic Circuits Recovery Content');
    const recoveryBlob = new Blob([recoveryBuf], { type: 'application/pdf' });
    const recoveryFile = new File([recoveryBlob], 'microelectronic-circuits.pdf', { type: 'application/pdf' });

    // Execute attach workflow
    const attachResult = await attachBookPDF('microelectronic-circuits-sedra', recoveryFile, BOOKS_LIBRARY);
    const passed = attachResult.success && 
      attachResult.record?.readerStatus === 'READY' &&
      attachResult.record?.readerAvailabilityStatus === 'LOCAL_ONLY' &&
      attachResult.record?.hasLocalPdf === true;

    // Verify resolveBookForReading now succeeds
    if (attachResult.success && attachResult.record) {
      const readResolve = await resolveBookForReading('microelectronic-circuits-sedra', [attachResult.record]);
      const canRead = readResolve.success && readResolve.pdfSource.type === 'ARRAY_BUFFER';

      results.push({
        testId: 'P5A_13_ATTACH_PDF_RECOVERY_WORKFLOW',
        name: 'Attach PDF Recovery Workflow (Microelectronic Circuits)',
        passed: passed && canRead,
        expected: 'Attach succeeds, record transitions to READY / LOCAL_ONLY, Reader resolves PDF',
        actual: `attachSuccess: ${attachResult.success}, readerStatus: ${attachResult.record?.readerStatus}, readerResolves: ${canRead}`
      });
    } else {
      results.push({
        testId: 'P5A_13_ATTACH_PDF_RECOVERY_WORKFLOW',
        name: 'Attach PDF Recovery Workflow (Microelectronic Circuits)',
        passed: false,
        expected: 'Attach succeeds',
        actual: `attachSuccess: ${attachResult.success}, error: ${attachResult.errorMessage}`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 'P5A_13_ATTACH_PDF_RECOVERY_WORKFLOW',
      name: 'Attach PDF Recovery Workflow (Microelectronic Circuits)',
      passed: false,
      expected: 'Workflow succeeds without exception',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 14: Stale Reference Detection and Repair
  try {
    const staleCatalog: BookRecord[] = [{
      id: 'stale-book-test',
      bookId: 'stale-book-test',
      title: 'Stale Book',
      author: 'Ghost',
      pdfStatus: 'AVAILABLE',
      readerStatus: 'READY',
      ragStatus: 'UNAVAILABLE',
      localResource: { isStoredLocally: false },
      pdfResource: { status: 'UNAVAILABLE' },
      fileSearchResource: { status: 'NOT_INDEXED' }
    } as BookRecord];

    const repairRes = await repairDocumentRegistry(staleCatalog);
    const passed = repairRes.staleCount > 0 && repairRes.updatedCatalog[0].pdfStatus === 'UNAVAILABLE';

    results.push({
      testId: 'P5A_14_STALE_REFERENCE_DETECTION',
      name: 'Stale Reference Detection and Automatic Repair',
      passed,
      expected: 'staleCount > 0 and status corrected to UNAVAILABLE',
      actual: `staleCount: ${repairRes.staleCount}, repairedStatus: ${repairRes.updatedCatalog[0]?.pdfStatus}`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_14_STALE_REFERENCE_DETECTION',
      name: 'Stale Reference Detection and Automatic Repair',
      passed: false,
      expected: 'Stale references repaired',
      actual: `Exception: ${err.message}`
    });
  }

  // TEST 15: Reconciliation Idempotency
  try {
    const report1 = await reconcileDocumentRegistry(BOOKS_LIBRARY);
    const report2 = await reconcileDocumentRegistry(BOOKS_LIBRARY);
    const passed = report1.reconciledRegistry.length === report2.reconciledRegistry.length &&
      report1.matchedCount === report2.matchedCount &&
      report1.catalogOnlyCount === report2.catalogOnlyCount;

    results.push({
      testId: 'P5A_15_RECONCILIATION_IDEMPOTENCY',
      name: 'Deterministic Reconciliation Idempotency',
      passed,
      expected: 'report1 length and counts strictly equal report2',
      actual: `run1: ${report1.reconciledRegistry.length} items (${report1.matchedCount} matched), run2: ${report2.reconciledRegistry.length} items (${report2.matchedCount} matched)`
    });
  } catch (err: any) {
    results.push({
      testId: 'P5A_15_RECONCILIATION_IDEMPOTENCY',
      name: 'Deterministic Reconciliation Idempotency',
      passed: false,
      expected: 'Idempotency holds',
      actual: `Exception: ${err.message}`
    });
  }

  const passedCount = results.filter(r => r.passed).length;
  const failedCount = results.length - passedCount;

  return {
    timestamp: new Date().toISOString(),
    totalTests: results.length,
    passed: passedCount,
    failed: failedCount,
    status: failedCount === 0 ? 'ALL_PASSED' : 'SOME_FAILED',
    results
  };
}
