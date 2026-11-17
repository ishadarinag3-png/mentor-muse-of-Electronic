import { BookRecord } from './types';

export const BOOKS_LIBRARY: BookRecord[] = [
  {
    id: 'opamps-for-everyone',
    bookId: 'opamps-for-everyone',
    documentId: 'opamps_for_everyone_doc',
    localBookId: 'opamps-for-everyone',
    localDocumentId: 'opamps_for_everyone_doc',
    storageIdentifier: 'opamps_for_everyone_doc',
    remoteFileSearchStoreId: null,
    remoteFileSearchDocumentId: null,
    documentType: 'METADATA_ONLY_BOOK',
    isSampleDemo: false,
    isAuthoritative: true,
    isTestFixture: false,
    catalogClassification: 'METADATA_ONLY',
    ragVerificationState: 'NOT_CONFIGURED',
    citationStatus: 'UNVERIFIED',
    pageTextStatus: 'UNAVAILABLE',
    title: 'Op Amps for Everyone',
    author: 'Ron Mancini & Bruce Carter (Texas Instruments)',
    edition: '5th Edition (Newnes)',
    isbn: '978-0128116487',
    filename: 'opamps-for-everyone.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: undefined,
    sha256: undefined,
    totalPages: 520,
    sourceOrigin: 'METADATA_CATALOG',
    fileSearchStoreId: null,
    pdfResource: {
      status: 'UNAVAILABLE'
    },
    fileSearchResource: {
      status: 'NOT_INDEXED',
      storeId: null,
      documentId: null
    },
    localResource: {
      isStoredLocally: false
    },
    metadataStatus: 'AVAILABLE',
    pdfStatus: 'UNAVAILABLE',
    ragStatus: 'UNAVAILABLE',
    readerStatus: 'UNAVAILABLE',
    lastVerifiedAt: '2026-09-15T00:00:00Z',
    ingestionStatus: 'METADATA_ONLY',
    readerAvailabilityStatus: 'ATTACH_REQUIRED',
    ragAvailabilityStatus: 'NOT_INDEXED',
    aiAvailabilityStatus: 'UNAVAILABLE',
    reconciliationClassification: 'MATCHED',
    createdAt: '2026-01-20T08:00:00Z',
    updatedAt: '2026-09-15T00:00:00Z',
    pdfUrl: undefined,
    category: 'ANALOG',
    description: 'Authoritative operational amplifier design reference by Texas Instruments (520 pages). Physical PDF binary is not pre-bundled. Please attach or import your genuine textbook PDF to enable reading.',
    recommendedFor: ['Single-supply op-amp design', 'Active filter tables', 'Stability and phase margin', 'Instrumentation amps'],
    chapters: [
      { id: 'oaf-ch1', title: 'Chapter 1: The Ideal Operational Amplifier', startPage: 1, endPage: 28, curriculumTopicId: 'opamps' },
      { id: 'oaf-ch2', title: 'Chapter 2: Feedback Theory and Loop Gain Analysis', startPage: 29, endPage: 74, curriculumTopicId: 'feedback' },
      { id: 'oaf-ch3', title: 'Chapter 3: Standard Op Amp Circuit Configurations', startPage: 75, endPage: 140, curriculumTopicId: 'opamps' },
      { id: 'oaf-ch4', title: 'Chapter 4: Single-Supply Op Amp Design & Biasing', startPage: 141, endPage: 218, curriculumTopicId: 'opamps' },
      { id: 'oaf-ch5', title: 'Chapter 5: Active Filter Design Techniques', startPage: 219, endPage: 320, curriculumTopicId: 'filters' },
      { id: 'oaf-ch6', title: 'Chapter 6: Practical High-Speed PCB Layout & Decoupling', startPage: 321, endPage: 520 }
    ]
  },
  {
    id: 'microelectronic-circuits-sedra',
    bookId: 'microelectronic-circuits-sedra',
    documentId: 'doc_ms_2026_004',
    localBookId: 'microelectronic-circuits-sedra',
    localDocumentId: 'doc_ms_2026_004',
    storageIdentifier: 'doc_ms_2026_004',
    remoteFileSearchStoreId: null,
    remoteFileSearchDocumentId: null,
    documentType: 'METADATA_ONLY_BOOK',
    isSampleDemo: false,
    isAuthoritative: false,
    citationStatus: 'UNVERIFIED',
    pageTextStatus: 'UNAVAILABLE',
    title: 'Microelectronic Circuits',
    author: 'Adel S. Sedra & Kenneth C. Smith',
    edition: '8th Edition (Oxford University Press)',
    isbn: '978-0190853464',
    filename: 'microelectronic-circuits.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: undefined,
    sha256: undefined,
    totalPages: 1472,
    sourceOrigin: 'METADATA_CATALOG',
    fileSearchStoreId: null,
    pdfResource: {
      status: 'UNAVAILABLE'
    },
    fileSearchResource: {
      status: 'NOT_INDEXED',
      storeId: null,
      documentId: null
    },
    localResource: {
      isStoredLocally: false
    },
    metadataStatus: 'AVAILABLE',
    pdfStatus: 'UNAVAILABLE',
    ragStatus: 'UNAVAILABLE',
    readerStatus: 'UNAVAILABLE',
    lastVerifiedAt: '2026-09-14T10:40:00Z',
    ingestionStatus: 'METADATA_ONLY',
    readerAvailabilityStatus: 'UNAVAILABLE',
    ragAvailabilityStatus: 'NOT_INDEXED',
    aiAvailabilityStatus: 'UNAVAILABLE',
    reconciliationClassification: 'MATCHED',
    createdAt: '2026-02-10T08:00:00Z',
    updatedAt: '2026-09-14T10:40:00Z',
    category: 'ANALOG',
    description: 'Metadata record for semiconductor device physics and circuit analysis textbook. PDF binary file is not currently stored on disk.',
    recommendedFor: ['Device physics', 'Small-signal analysis', 'High frequency modeling', 'Feedback stability'],
    chapters: [
      { id: 'ms-ch1', title: 'Chapter 1: Signals and Amplifiers', startPage: 1, endPage: 52, curriculumTopicId: 'elec-basics' },
      { id: 'ms-ch2', title: 'Chapter 2: Operational Amplifiers', startPage: 53, endPage: 110, curriculumTopicId: 'opamps' },
      { id: 'ms-ch3', title: 'Chapter 3: Semiconductor Diodes', startPage: 111, endPage: 178 }
    ]
  },
  {
    id: 'electric-circuits-nilsson',
    bookId: 'electric-circuits-nilsson',
    documentId: 'doc_ec_2026_005',
    localBookId: 'electric-circuits-nilsson',
    localDocumentId: 'doc_ec_2026_005',
    storageIdentifier: 'doc_ec_2026_005',
    remoteFileSearchStoreId: null,
    remoteFileSearchDocumentId: null,
    documentType: 'METADATA_ONLY_BOOK',
    isSampleDemo: false,
    isAuthoritative: false,
    citationStatus: 'UNVERIFIED',
    pageTextStatus: 'UNAVAILABLE',
    title: 'Electric Circuits',
    author: 'James W. Nilsson & Susan A. Riedel',
    edition: '11th Edition (Pearson)',
    isbn: '978-0134746968',
    filename: 'electric-circuits-nilsson.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: undefined,
    sha256: undefined,
    totalPages: 816,
    sourceOrigin: 'METADATA_CATALOG',
    fileSearchStoreId: null,
    pdfResource: {
      status: 'UNAVAILABLE'
    },
    fileSearchResource: {
      status: 'NOT_INDEXED',
      storeId: null,
      documentId: null
    },
    localResource: {
      isStoredLocally: false
    },
    metadataStatus: 'AVAILABLE',
    pdfStatus: 'UNAVAILABLE',
    ragStatus: 'UNAVAILABLE',
    readerStatus: 'UNAVAILABLE',
    lastVerifiedAt: '2026-09-14T10:40:00Z',
    ingestionStatus: 'METADATA_ONLY',
    readerAvailabilityStatus: 'UNAVAILABLE',
    ragAvailabilityStatus: 'NOT_INDEXED',
    aiAvailabilityStatus: 'UNAVAILABLE',
    reconciliationClassification: 'MATCHED',
    createdAt: '2026-02-15T08:00:00Z',
    updatedAt: '2026-09-14T10:40:00Z',
    category: 'FUNDAMENTALS',
    description: 'Metadata record for foundational circuit analysis textbook. PDF binary file is not currently stored on disk.',
    recommendedFor: ['Network theorems', 'Nodal/Mesh equations', 'Laplace s-domain', 'AC phasor analysis'],
    chapters: [
      { id: 'ec-ch1', title: 'Chapter 1: Circuit Variables & Basic Laws', startPage: 1, endPage: 38, curriculumTopicId: 'elec-basics' },
      { id: 'ec-ch2', title: 'Chapter 2: Circuit Elements & Ohm’s Law', startPage: 39, endPage: 80, curriculumTopicId: 'dc-circuits' }
    ]
  }
];

/**
 * Synthetic PDF test fixture — TEST/DIAGNOSTIC USE ONLY.
 *
 * This record is intentionally NOT part of BOOKS_LIBRARY: it must never
 * appear in the learner-facing Books library, global search, or catalog.
 * It exists so the server-side document registry (serverBookRegistry) can
 * seed a test-fixture identity for the Phase-1 RAG diagnostic suite
 * (Case G) and PDF-viewer verification. The fixture PDF binary itself is
 * no longer bundled in `public/`; it is preserved outside the deployable
 * tree (electronics-mentor-private/demo-engineering-fixture.pdf).
 */
export const DEMO_TEST_FIXTURE_BOOK: BookRecord = {
  id: 'demo-test-fixture',
  bookId: 'demo-test-fixture',
  documentId: 'doc_demo_fixture_001',
  localBookId: 'demo-test-fixture',
  localDocumentId: 'doc_demo_fixture_001',
  storageIdentifier: 'doc_demo_fixture_001',
  remoteFileSearchStoreId: null,
  remoteFileSearchDocumentId: null,
  documentType: 'DEMO_SAMPLE_DOCUMENT',
  isSampleDemo: true,
  isAuthoritative: false,
  isTestFixture: true,
  catalogClassification: 'TEST_FIXTURE',
  ragVerificationState: 'NOT_CONFIGURED',
  citationStatus: 'UNVERIFIED',
  pageTextStatus: 'AVAILABLE',
  title: '[DEMO / TEST DOCUMENT] Engineering Mechanics Test Fixture',
  author: 'Synthetic Test Harness',
  edition: 'Test Fixture (50 Pages)',
  filename: 'demo-engineering-fixture.pdf',
  mimeType: 'application/pdf',
  fileSizeBytes: 87593,
  sha256: 'aaf4433214a71fea4ce067835aa547564578e12751083144145eb4d9bff6b5c1',
  totalPages: 50,
  sourceOrigin: 'SERVER_FILE',
  fileSearchStoreId: null,
  pdfResource: {
    status: 'VERIFIED',
    url: '/books/demo-engineering-fixture.pdf',
    verifiedBytes: 87593,
    sha256: 'aaf4433214a71fea4ce067835aa547564578e12751083144145eb4d9bff6b5c1'
  },
  fileSearchResource: {
    status: 'NOT_INDEXED',
    storeId: null,
    documentId: null
  },
  localResource: {
    isStoredLocally: false
  },
  metadataStatus: 'AVAILABLE',
  pdfStatus: 'AVAILABLE',
  ragStatus: 'UNAVAILABLE',
  readerStatus: 'READY',
  lastVerifiedAt: '2026-09-15T00:00:00Z',
  ingestionStatus: 'READY_TO_READ',
  readerAvailabilityStatus: 'AVAILABLE',
  ragAvailabilityStatus: 'NOT_INDEXED',
  aiAvailabilityStatus: 'LOCAL_AI_ONLY',
  reconciliationClassification: 'MATCHED',
  createdAt: '2026-01-15T08:00:00Z',
  updatedAt: '2026-09-15T00:00:00Z',
  pdfUrl: '/books/demo-engineering-fixture.pdf',
  category: 'LAB_PRACTICE',
  description: 'Bundled synthetic 50-page test fixture for verifying PDF canvas rendering, zoom levels, and page navigation mechanics. Not a real textbook.',
  recommendedFor: ['Test Harness', 'PDF.js Verification', 'Viewer Testing'],
  chapters: [
    { id: 'demo-ch1', title: 'Chapter 1: Test Section Alpha', startPage: 1, endPage: 10 },
    { id: 'demo-ch2', title: 'Chapter 2: Test Section Beta', startPage: 11, endPage: 20 },
    { id: 'demo-ch3', title: 'Chapter 3: Test Section Gamma', startPage: 21, endPage: 30 },
    { id: 'demo-ch4', title: 'Chapter 4: Test Section Delta', startPage: 31, endPage: 40 },
    { id: 'demo-ch5', title: 'Chapter 5: Test Section Epsilon', startPage: 41, endPage: 50 }
  ]
};
