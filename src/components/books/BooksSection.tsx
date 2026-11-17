import React, { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  Sparkles, 
  Bookmark, 
  Layers, 
  CheckCircle2, 
  HardDrive, 
  FileText, 
  ArrowRight, 
  Upload, 
  RefreshCw, 
  AlertTriangle,
  Database,
  Bot,
  Info,
  CheckCircle,
  X
} from 'lucide-react';
import { BookMetadata } from '../../lib/books/types';
import { BOOKS_LIBRARY } from '../../lib/books/libraryData';
import { saveBookPDF } from '../../lib/books/pdfStorage';
import { runBookCatalogReconciliation, ReconciliationReport } from '../../lib/books/bookSync';
import { resolveBookForReading } from '../../lib/books/bookRegistry';
import { BookDetailsModal } from './BookDetailsModal';
import { BookDiagnosticModal } from './BookDiagnosticModal';

// Phase 4: the Grounding and Phase 5A diagnostic suites are development-only
// tools and are intentionally NOT shipped in production builds. In
// production these components are null (their dynamic imports — and the
// test-suite modules behind them — are eliminated at build time) and the
// two "SUITE" buttons are hidden. The suite modules are unchanged in
// source and still run in development builds.
const DIAGNOSTIC_SUITES_ENABLED = import.meta.env.DEV;
const GroundingDiagnosticModal = DIAGNOSTIC_SUITES_ENABLED
  ? React.lazy(() =>
      import('./GroundingDiagnosticModal').then((m) => ({ default: m.GroundingDiagnosticModal }))
    )
  : null;
const Phase5aDiagnosticModal = DIAGNOSTIC_SUITES_ENABLED
  ? React.lazy(() =>
      import('./Phase5aDiagnosticModal').then((m) => ({ default: m.Phase5aDiagnosticModal }))
    )
  : null;
import { ShieldCheck, FileCheck } from 'lucide-react';
import { attachBookPDF } from '../../lib/books/bookRegistry';

interface BooksSectionProps {
  onOpenBook: (bookId: string, pageNumber?: number) => void;
  onOpenCurriculumTopic?: (topicId: string) => void;
  onAskAI?: (book: BookMetadata) => void;
  lastReadPages: Record<string, number>;
  bookmarks: Record<string, number[]>;
}

export const BooksSection: React.FC<BooksSectionProps> = ({
  onOpenBook,
  onAskAI,
  lastReadPages,
  bookmarks
}) => {
  const [catalog, setCatalog] = useState<BookMetadata[]>(BOOKS_LIBRARY);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [activeStatusFilter, setActiveStatusFilter] = useState<string>('ALL');
  const [uploadingBookId, setUploadingBookId] = useState<string | null>(null);

  // Sync state & report modal
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncReport, setSyncReport] = useState<ReconciliationReport | null>(null);

  // Modals state
  const [selectedBookForDetails, setSelectedBookForDetails] = useState<BookMetadata | null>(null);
  const [diagnosticBook, setDiagnosticBook] = useState<BookMetadata | null>(null);
  const [isGroundingModalOpen, setIsGroundingModalOpen] = useState(false);
  const [isPhase5aModalOpen, setIsPhase5aModalOpen] = useState(false);

  const categories = [
    { id: 'ALL', label: 'All Catalog' },
    { id: 'LAB_PRACTICE', label: 'Prototyping & Bench' },
    { id: 'ANALOG', label: 'Analog & Op-Amps' },
    { id: 'DESIGN', label: 'Circuit Design' },
    { id: 'FUNDAMENTALS', label: 'Network Fundamentals' }
  ];

  const handleSyncBooks = async () => {
    try {
      setIsSyncing(true);
      const report = await runBookCatalogReconciliation(catalog);
      setCatalog(report.reconciledRegistry);
      setSyncReport(report);
    } catch (err) {
      console.error('Failed to run book reconciliation:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleFileUpload = async (bookId: string, file: File) => {
    try {
      setUploadingBookId(bookId);
      const res = await attachBookPDF(bookId, file, catalog);
      
      if (!res.success) {
        alert(res.errorMessage || 'Failed to attach PDF file.');
        setUploadingBookId(null);
        return;
      }

      if (res.record) {
        setCatalog(prev => prev.map(b => {
          if (b.id === bookId || b.bookId === bookId) {
            return {
              ...b,
              ...res.record,
              hasLocalPdf: true,
              readerAvailabilityStatus: 'LOCAL_ONLY',
              reconciliationClassification: 'LOCAL_ONLY',
              pdfStatus: 'AVAILABLE'
            };
          }
          return b;
        }));
      }

      setUploadingBookId(null);
      // Open book immediately
      onOpenBook(bookId, 1);
    } catch (err: any) {
      console.error('Failed to attach PDF file:', err);
      alert(`Failed to attach PDF file: ${err.message || err}`);
      setUploadingBookId(null);
    }
  };

  const handleAttemptOpenBook = async (book: BookMetadata) => {
    const res = await resolveBookForReading(book.bookId, catalog);
    if (res.success) {
      const bookKey = book.bookId || book.id || '';
      const lastPage = lastReadPages[bookKey] || 1;
      onOpenBook(bookKey, lastPage);
    } else {
      setDiagnosticBook(book);
    }
  };

  const filteredBooks = catalog.filter(book => {
    const matchesCategory = activeCategory === 'ALL' || book.category === activeCategory;
    const matchesStatus = 
      activeStatusFilter === 'ALL' ||
      (activeStatusFilter === 'READABLE' && (book.readerAvailabilityStatus === 'AVAILABLE' || book.readerAvailabilityStatus === 'LOCAL_ONLY')) ||
      (activeStatusFilter === 'INDEXED' && book.ragAvailabilityStatus === 'INDEXED') ||
      (activeStatusFilter === 'METADATA' && book.ingestionStatus === 'METADATA_ONLY');

    const matchesSearch = 
      !searchQuery.trim() ||
      (book.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (book.author || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (book.description || '').toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      
      {/* 1. HERO HEADER */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/10 to-slate-900 border border-slate-800 border-t-2 border-t-indigo-500/60 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 min-h-[32px] rounded-full bg-amber-500/10 border border-amber-500/20 text-aa-amber text-xs font-mono font-bold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Textbook Library & Document Discovery Engine</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight">
              Electronics Engineering Textbooks
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Read world-standard engineering textbooks with page-by-page rendering, real PDF text extraction, and grounded AI assistance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {DIAGNOSTIC_SUITES_ENABLED && (
              <button
                id="phase5a-diagnostics-action"
                onClick={() => setIsPhase5aModalOpen(true)}
                className="px-3.5 py-3 min-h-[44px] bg-slate-900 hover:bg-slate-800 text-aa-cyan hover:text-cyan-200 font-bold text-xs rounded-2xl flex items-center gap-2 transition-all border border-cyan-500/30 shadow-md"
                title="Run 15-Point Phase 5A Book Sync & Document Recovery Diagnostic Suite"
              >
                <FileCheck className="w-4 h-4 text-cyan-400" />
                <span>BOOK SYNC SUITE</span>
              </button>
            )}

            {DIAGNOSTIC_SUITES_ENABLED && (
              <button
                id="grounding-diagnostics-action"
                onClick={() => setIsGroundingModalOpen(true)}
                className="px-3.5 py-3 min-h-[44px] bg-slate-900 hover:bg-slate-800 text-aa-amber hover:text-amber-200 font-bold text-xs rounded-2xl flex items-center gap-2 transition-all border border-amber-500/30 shadow-md"
                title="Run 14-Point AI Grounding & Anti-Hallucination Diagnostic Suite"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>GROUNDING SUITE</span>
              </button>
            )}

            <button
              id="sync-books-action"
              onClick={handleSyncBooks}
              disabled={isSyncing}
              className="px-4 py-3 min-h-[44px] bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-on-accent font-bold text-xs rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/20 border border-indigo-500/30"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Synchronizing...' : 'SYNC BOOKS'}</span>
            </button>

            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center min-w-[90px]">
              <div className="text-lg font-bold text-amber-400 font-mono">{catalog.length}</div>
              <div className="text-[11px] text-slate-400 font-medium uppercase">Catalog Books</div>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center min-w-[90px]">
              <div className="text-lg font-bold text-emerald-400 font-mono">
                {catalog.filter(b => b.readerAvailabilityStatus === 'AVAILABLE' || b.readerAvailabilityStatus === 'LOCAL_ONLY').length}
              </div>
              <div className="text-[11px] text-slate-400 font-medium uppercase">Ready to Read</div>
            </div>
          </div>
        </div>

        {/* Sync Report Banner if active */}
        {syncReport && (
          <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-4 flex items-start justify-between gap-4 text-xs animate-fadeIn">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-bold text-indigo-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Reconciliation Complete</span>
              </div>
              <p className="text-slate-300">{syncReport.summaryMessage}</p>
              <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-mono text-slate-400">
                <span>Discovered: <strong className="text-white">{syncReport.totalDiscovered}</strong></span>
                <span>Matched: <strong className="text-emerald-400">{syncReport.matchedCount}</strong></span>
                <span>New Imports: <strong className="text-cyan-400">{syncReport.newImportedCount}</strong></span>
                <span>Local IndexedDB: <strong className="text-amber-400">{syncReport.localOnlyCount}</strong></span>
              </div>
            </div>
            <button
              onClick={() => setSyncReport(null)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Search Bar */}
        <div className="pt-2">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
            <input
              id="book-library-search"
              aria-label="Search textbooks by title, author, or topic"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search textbooks by title, author, or topic..."
              className="w-full bg-slate-950/90 border border-slate-700/80 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors shadow-inner"
            />
          </div>
        </div>
      </div>

      {/* 2. CATEGORY & STATUS FILTER TABS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`whitespace-nowrap px-3.5 py-1.5 min-h-[40px] rounded-xl text-xs font-semibold transition-all ${
                activeCategory === cat.id
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="font-semibold text-slate-500">Filter:</span>
          <button
            onClick={() => setActiveStatusFilter('ALL')}
            className={`px-2.5 py-1 min-h-[40px] inline-flex items-center rounded-lg text-[11px] font-medium transition-colors ${
              activeStatusFilter === 'ALL' ? 'bg-slate-800 text-white' : 'hover:text-slate-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveStatusFilter('READABLE')}
            className={`px-2.5 py-1 min-h-[40px] inline-flex items-center rounded-lg text-[11px] font-medium transition-colors ${
              activeStatusFilter === 'READABLE' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'hover:text-slate-200'
            }`}
          >
            Ready to Read
          </button>
          <button
            onClick={() => setActiveStatusFilter('METADATA')}
            className={`px-2.5 py-1 min-h-[40px] inline-flex items-center rounded-lg text-[11px] font-medium transition-colors ${
              activeStatusFilter === 'METADATA' ? 'bg-slate-800 text-slate-400' : 'hover:text-slate-200'
            }`}
          >
            Metadata Only
          </button>
        </div>

      </div>

      {/* 3. BOOK CARDS GRID */}
      <h2 className="sr-only">Textbook catalogue</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBooks.map((book) => {
          const bKey = book.bookId || book.id || '';
          const bookBookmarksList = bookmarks[bKey] || [];
          const lastPage = lastReadPages[bKey] || 1;
          const isReadable = book.readerAvailabilityStatus === 'AVAILABLE' || book.readerAvailabilityStatus === 'LOCAL_ONLY';
          const categoryText = (book.category || 'LAB_PRACTICE').replace(/_/g, ' ');

          return (
            <div
              key={bKey}
              className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 hover:shadow-xl space-y-4 group"
            >
              {/* Header Info & Status Badges */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20">
                    {categoryText}
                  </span>

                  {/* Status Badges */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(book.isSampleDemo || book.isTestFixture || book.catalogClassification === 'TEST_FIXTURE' || bKey === 'demo-test-fixture') && (
                      <span className="text-xs font-bold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30 flex items-center gap-1" title="Test fixture for PDF rendering and navigation testing">
                        <span>🧪 TEST FIXTURE</span>
                      </span>
                    )}

                    {book.pdfStatus === 'AVAILABLE' || isReadable ? (
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1" title="📖 Verified PDF binary available">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>📖 PDF Ready</span>
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 flex items-center gap-1" title="⚠️ Physical PDF file missing on disk">
                        <AlertTriangle className="w-3 h-3 text-amber-400" />
                        <span>⚠️ PDF Unavailable</span>
                      </span>
                    )}

                    {book.ragStatus === 'AVAILABLE' || book.ragAvailabilityStatus === 'INDEXED' ? (
                      <span className="text-xs font-bold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 flex items-center gap-1" title="🔎 Document vector index active">
                        <Database className="w-3 h-3 text-indigo-400" />
                        <span>🔎 RAG Indexed</span>
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700 flex items-center gap-1" title="⚠️ Unindexed in vector database">
                        <span>⚠️ RAG Unindexed</span>
                      </span>
                    )}

                    {(book.localResource?.isStoredLocally || book.hasLocalPdf) && (
                      <span className="text-xs font-bold text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20 flex items-center gap-1" title="💾 PDF saved locally in IndexedDB">
                        <HardDrive className="w-3 h-3 text-cyan-400" />
                        <span>💾 Local Copy</span>
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-white group-hover:text-amber-400 transition-colors line-clamp-2">
                    {book.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {book.author} • <span className="text-slate-500">{book.edition}</span>
                  </p>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                  {book.description || ''}
                </p>
              </div>

              {/* Metadata & Technical Identifiers */}
              <div className="space-y-3 border-t border-slate-800/80 pt-4">
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 font-mono">
                  <div>Pages: <strong className="text-slate-200">{book.totalPages || 'N/A'}</strong></div>
                  <div>Size: <strong className="text-slate-200">{book.fileSizeBytes ? (book.fileSizeBytes / (1024 * 1024)).toFixed(1) + ' MB' : 'N/A'}</strong></div>
                  <div className="col-span-2 truncate">
                    Storage ID: <strong className="text-emerald-400">{book.storageIdentifier || book.documentId || 'N/A'}</strong>
                  </div>
                </div>

                {/* Recommended Tags */}
                <div className="flex flex-wrap gap-1">
                  {(book.recommendedFor || []).slice(0, 3).map((tag, tIdx) => (
                    <span key={tIdx} className="text-[11px] bg-slate-950 text-slate-400 px-2 py-0.5 rounded border border-slate-800">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-2">
                  <button
                    id={`read-book-${book.id}`}
                    onClick={() => handleAttemptOpenBook(book)}
                    className={`flex-1 px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-md ${
                      isReadable
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                        : 'bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {isReadable ? (
                      <>
                        <BookOpen className="w-4 h-4" />
                        <span>{lastPage > 1 ? `Resume Page ${lastPage}` : 'Open Textbook'}</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-amber-400" />
                        <span>Attach PDF to Read</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => setSelectedBookForDetails(book)}
                    className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                    title="View Detailed Book Metadata & Registry info"
                  >
                    <Info className="w-4 h-4 text-cyan-400" />
                  </button>

                  {onAskAI && (
                    <button
                      onClick={() => onAskAI(book)}
                      className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-400 transition-colors"
                      title="Ask AI Assistant about this book"
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                  )}
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {/* Book Details Modal */}
      {selectedBookForDetails && (
        <BookDetailsModal
          book={selectedBookForDetails}
          isOpen={true}
          onClose={() => setSelectedBookForDetails(null)}
          onOpenBook={handleAttemptOpenBook}
          onAskAI={(b) => {
            if (onAskAI) onAskAI(b);
          }}
          onAttachPdf={(book, file) => handleFileUpload(book.bookId || book.id || '', file)}
          onSync={handleSyncBooks}
        />
      )}

      {/* Book Diagnostic Modal (When PDF is unavailable) */}
      {diagnosticBook && (
        <BookDiagnosticModal
          book={diagnosticBook}
          isOpen={true}
          onClose={() => setDiagnosticBook(null)}
          onAttachPdf={(file) => handleFileUpload(diagnosticBook.bookId || diagnosticBook.id || '', file)}
          onSync={handleSyncBooks}
          onOpenBook={onOpenBook}
          onOpenSuiteModal={
            DIAGNOSTIC_SUITES_ENABLED ? () => setIsPhase5aModalOpen(true) : undefined
          }
        />
      )}

      {/* Phase 3 Grounding & Anti-Hallucination Diagnostic Modal (dev-only, Phase 4) */}
      {GroundingDiagnosticModal && (
        <React.Suspense fallback={null}>
          <GroundingDiagnosticModal
            isOpen={isGroundingModalOpen}
            onClose={() => setIsGroundingModalOpen(false)}
          />
        </React.Suspense>
      )}

      {/* Phase 5A Document Synchronization & Recovery Diagnostic Modal (dev-only, Phase 4) */}
      {Phase5aDiagnosticModal && (
        <React.Suspense fallback={null}>
          <Phase5aDiagnosticModal
            isOpen={isPhase5aModalOpen}
            onClose={() => setIsPhase5aModalOpen(false)}
            onRefreshCatalog={handleSyncBooks}
          />
        </React.Suspense>
      )}

    </div>
  );
};
