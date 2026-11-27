export type BookIngestionStatus =
  | 'METADATA_ONLY'
  | 'UPLOADING'
  | 'PROCESSING'
  | 'READY_TO_READ'
  | 'READY_FOR_RAG'
  | 'READY_FOR_AI'
  | 'ERROR';

export type ReaderAvailabilityStatus =
  | 'AVAILABLE'
  | 'UNAVAILABLE'
  | 'ATTACH_REQUIRED'
  | 'LOCAL_ONLY'
  | 'ERROR';

export type RAGAvailabilityStatus =
  | 'INDEXED'
  | 'NOT_INDEXED'
  | 'INDEXING'
  | 'ERROR';

export type AIAvailabilityStatus =
  | 'AI_READY'
  | 'LOCAL_AI_ONLY'
  | 'UNAVAILABLE';

export type ReconciliationClassification =
  | 'MATCHED'
  | 'LOCAL_ONLY'
  | 'REMOTE_ONLY'
  | 'SERVER_ONLY'
  | 'RAG_ONLY'
  | 'CATALOG_ONLY'
  | 'METADATA_ONLY'
  | 'CONFLICT'
  | 'STALE'
  | 'ERROR';

export type BookErrorDiagnosticCode =
  | 'DOCUMENT_NOT_FOUND'
  | 'DOCUMENT_NOT_READABLE'
  | 'PDF_RESOURCE_UNAVAILABLE'
  | 'PDF_IDENTITY_MISMATCH'
  | 'PAGE_COUNT_MISMATCH'
  | 'INVALID_PDF_HEADER'
  | 'FILE_SIZE_EXCEEDED'
  | 'INDEX_NOT_READY'
  | 'RAG_UNAVAILABLE'
  | 'RAG_RETRIEVAL_FAILED'
  | 'AI_PROVIDER_UNAVAILABLE'
  | 'SYNC_FAILED'
  | 'UNSUPPORTED_FORMAT'
  | 'PERMISSION_ERROR'
  | 'STORAGE_QUOTA_EXCEEDED'
  | 'UNKNOWN_ERROR';

export type SourceOrigin =
  | 'SERVER_FILE'
  | 'LOCAL_INDEXEDDB'
  | 'REMOTE_URL'
  | 'FILE_SEARCH'
  | 'METADATA_CATALOG';

export type RAGVerificationState =
  | 'NOT_UPLOADED'
  | 'UPLOADED'
  | 'INDEXING'
  | 'INDEXED'
  | 'RETRIEVAL_VERIFIED'
  | 'FAILED'
  | 'NOT_CONFIGURED'
  | 'CONFIGURED_UNTESTED'
  | 'UPLOADING'
  | 'READY'
  | 'AUTH_FAILED'
  | 'INDEX_FAILED'
  | 'RETRIEVAL_FAILED'
  | 'NOT_FOUND'
  | 'ERROR';

export type CatalogClassification =
  | 'METADATA_ONLY'
  | 'PDF_AVAILABLE'
  | 'RAG_INDEXED'
  | 'RAG_RETRIEVAL_VERIFIED'
  | 'TEST_FIXTURE';

export interface EvidenceItem {
  sourceType: 'RAG_RETRIEVAL' | 'LOCAL_PDF_CANVAS' | 'NONE';
  bookId: string;
  documentId: string | null;
  fileSearchStoreId: string | null;
  pageNumber: number | null;
  sectionTitle?: string;
  retrievedText: string;
  retrievalScoreOrRank?: number;
  verified: boolean;
  verificationReason: string;
  retrievedAt: string;
}

export interface RealDocumentIdentity {
  bookId: string;
  documentId: string;
  fileSearchStoreId: string | null;
  filename: string;
  mimeType: string;
  byteLength: number;
  sha256: string;
  actualPageCount?: number | null;
  createdAt: string;
  updatedAt: string;
  indexingStatus: RAGVerificationState;
  lastRetrievalVerificationAt?: string | null;
  isTestFixture?: boolean;
  /** REM-002/003/004: owner of a user-uploaded document (Firebase uid).
   *  Null/absent for system-seeded catalog books, which stay public. */
  ownerUid?: string | null;
  /** REM-002/003/004: where the binary lives. User uploads use
   *  `private://uploads/<storageKey>.pdf` and are served only through the
   *  authenticated document API; seeded books keep their legacy URI. */
  storageUri?: string | null;
}

export type MetadataStatus = 'AVAILABLE' | 'MISSING' | 'UNAVAILABLE';
export type PDFStatus = 'AVAILABLE' | 'UNAVAILABLE' | 'CORRUPT' | 'UNKNOWN';
export type RAGStatus = 'AVAILABLE' | 'UNAVAILABLE' | 'INDEXING' | 'FAILED' | 'VERIFIED' | 'UNKNOWN';
export type ReaderStatus = 'READY' | 'UNAVAILABLE' | 'FAILED' | 'UNKNOWN';
export type PageTextStatus = 'AVAILABLE' | 'UNAVAILABLE';
export type CitationStatus = 'VERIFIED' | 'UNVERIFIED';
export type DocumentType = 'REAL_SOURCE_DOCUMENT' | 'DEMO_SAMPLE_DOCUMENT' | 'METADATA_ONLY_BOOK';

export interface PDFResourceRef {
  status: 'VERIFIED' | 'UNAVAILABLE' | 'CORRUPT';
  url?: string;
  hasLocalBuffer?: boolean;
  verifiedBytes?: number;
  sha256?: string;
}

export interface FileSearchResourceRef {
  status: 'INDEXED' | 'NOT_INDEXED' | 'INDEXING' | 'FAILED';
  storeId?: string | null;
  documentId?: string | null;
}

export interface LocalResourceRef {
  isStoredLocally: boolean;
  byteLength?: number;
  sha256?: string;
}

export interface DiscoveredDocument {
  documentId: string;
  filename: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256?: string;
  source: 'SERVER' | 'INDEXED_DB';
  url?: string;
  fileSearchStoreId?: string | null;
  updatedAt?: string;
  createdAt?: string;
}

export interface BookChapter {
  id: string;
  title: string;
  startPage: number;
  endPage: number;
  curriculumTopicId?: string;
}

/**
 * Canonical Authoritative BookRecord
 */
export interface BookRecord {
  bookId: string;
  documentId: string;
  localBookId?: string;
  localDocumentId?: string;
  remoteFileSearchStoreId?: string | null;
  remoteFileSearchDocumentId?: string | null;
  documentType?: DocumentType;
  isSampleDemo?: boolean;
  isAuthoritative?: boolean;
  isTestFixture?: boolean;
  catalogClassification?: CatalogClassification;
  ragVerificationState?: RAGVerificationState;
  citationStatus?: CitationStatus;
  pageTextStatus?: PageTextStatus;
  title: string;
  author: string;
  edition: string;
  filename?: string;
  mimeType?: string;
  fileSizeBytes?: number;
  sha256?: string;
  sourceOrigin: SourceOrigin;
  pdfResource: PDFResourceRef;
  fileSearchResource: FileSearchResourceRef;
  localResource: LocalResourceRef;
  metadataStatus: MetadataStatus;
  pdfStatus: PDFStatus;
  ragStatus: RAGStatus;
  readerStatus: ReaderStatus;
  lastVerifiedAt: string;

  // Additional catalog details
  id?: string; // Stable alias for bookId
  isbn?: string;
  totalPages?: number;
  storageIdentifier?: string; // Alias for documentId
  fileSearchStoreId?: string | null;
  category?: 'FUNDAMENTALS' | 'ANALOG' | 'DIGITAL' | 'DESIGN' | 'LAB_PRACTICE';
  description?: string;
  recommendedFor?: string[];
  chapters?: BookChapter[];
  createdAt?: string;
  updatedAt?: string;

  // Backward-compatibility legacy status fields
  ingestionStatus?: BookIngestionStatus;
  readerAvailabilityStatus?: ReaderAvailabilityStatus;
  ragAvailabilityStatus?: RAGAvailabilityStatus;
  aiAvailabilityStatus?: AIAvailabilityStatus;
  reconciliationClassification?: ReconciliationClassification;
  pdfUrl?: string;
  hasLocalPdf?: boolean;
}

export type BookMetadata = BookRecord;

export interface ReaderAIContext {
  bookId: string;
  documentId?: string;
  title?: string;
  bookTitle?: string;
  author?: string;
  edition?: string;
  pdfResource?: string | PDFResourceRef | null;
  currentPage?: number;
  pageNumber?: number;
  totalPages?: number;
  pageText?: string | null;
  selectedText?: string | null;
  selectionPage?: number | null;
  currentLessonId?: string | null;
  currentLessonTitle?: string | null;
  fileSearchStoreId?: string | null;
  remoteDocumentId?: string | null;
  pdfVerificationState?: 'VERIFIED' | 'UNAVAILABLE' | 'UNTESTED' | 'CORRUPT';
  ragVerificationState?: RAGVerificationState;
  onlineOfflineState?: 'ONLINE' | 'OFFLINE';
  aiProvider?: string;
}

export interface BookAIContext {
  bookId: string;
  documentId?: string;
  title?: string;
  bookTitle?: string;
  author?: string;
  edition?: string;
  pageNumber?: number;
  currentPage?: number;
  printedPageNumber?: number;
  pdfPageIndex?: number;
  pageText?: string;
  selectedText?: string;
  selectionPage?: number | null;
  userQuestion?: string;
  currentLessonId?: string;
  currentLessonTitle?: string;
  currentChapterId?: string;
  currentChapterTitle?: string;
  fileSearchStoreId?: string | null;
  remoteDocumentId?: string | null;
  pdfVerificationState?: 'VERIFIED' | 'UNAVAILABLE' | 'UNTESTED' | 'CORRUPT';
  ragVerificationState?: RAGVerificationState;
  onlineOfflineState?: 'ONLINE' | 'OFFLINE';
  aiProvider?: string;
}

export interface BookPageContent {
  bookId: string;
  pageNumber: number;
  chapterTitle: string;
  sectionTitle: string;
  text: string;
  equations?: { id: string; latex: string; plain: string; description: string; calculatorFormulaId?: string }[];
  figures?: { id: string; caption: string; diagramType: 'SCHEMATIC' | 'GRAPH' | 'WAVEFORM' | 'BLOCK'; circuitId?: string; asciiArt?: string }[];
  practicalTips?: string[];
  keyTerms?: string[];
  curriculumTopicId?: string;
}

export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink' | 'orange';

export interface BookHighlight {
  id: string; // unique highlightId
  bookId: string;
  documentId?: string;
  pageNumber: number;
  selectedText: string;
  color: HighlightColor;
  position?: {
    boundingRect?: { top: number; left: number; width: number; height: number };
    startOffset?: number;
    endOffset?: number;
  };
  contextSnippet?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookBookmark {
  id: string;
  bookId: string;
  pageNumber: number;
  note?: string;
  createdAt: string;
}

export interface ReaderSettings {
  readingMode: 'page' | 'continuous';
  pageDisplay: 'fit-width' | 'fit-page' | 'custom';
  defaultZoom: number;
  theme: 'system' | 'light' | 'dark';
  aiPanelDefaultOpen: boolean;
  defaultHighlightColor: HighlightColor;
  autoHideToolbar: boolean;
  showPageControls: boolean;
}

export interface BookNote {
  id: string;
  bookId: string;
  pageNumber: number;
  selectedText?: string;
  noteText: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookSearchResult {
  bookId: string;
  bookTitle: string;
  author: string;
  pageNumber: number;
  sectionTitle: string;
  snippet: string;
  matchScore: number;
}

export interface AISourceCitation {
  type: 'BOOK_SOURCE' | 'AI_EXPLANATION' | 'CALCULATED' | 'INFERENCE' | 'GENERAL_KNOWLEDGE';
  bookTitle?: string;
  author?: string;
  edition?: string;
  pageNumber?: number;
  sectionTitle?: string;
  exactQuote?: string;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface GroundedBookAIAnswer {
  answer: string;
  evidence: EvidenceItem[];
  citations: AISourceCitation[];
  currentPageUsed: number | null;
  selectedTextUsed?: string | null;
  sourceStatus: 'VERIFIED' | 'SOURCE_SUPPORTED' | 'CALCULATED' | 'INFERRED' | 'UNVERIFIED' | 'CONFLICTING';
  provider: string;
  model?: string;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  warnings: string[];
  geminiFileSearchUsed: boolean;
  conflictDetails?: {
    sourceA: string;
    claimA: string;
    sourceB: string;
    claimB: string;
    explanation: string;
  };
}

export interface AIBookAnswer {
  summary: string;
  detailedExplanation: string;
  citations: AISourceCitation[];
  calculatedSteps?: string[];
  inferences?: string[];
  punjabiTranslation?: string;
  suggestedAction?: {
    type: 'CALCULATE' | 'WORKBENCH' | 'LESSON' | 'PRACTICE';
    label: string;
    payloadId: string;
  };
}
