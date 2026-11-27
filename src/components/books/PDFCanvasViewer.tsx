import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  Loader2, 
  AlertCircle, 
  Search, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  FileText,
  Upload,
  CheckCircle2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { PDFDocumentRef, loadPDFDocument, renderPDFPageToCanvas, searchPDFDocument, cancelCanvasRender } from '../../lib/books/pdfUtils';
import { getBookPDF, hasBookPDF } from '../../lib/books/pdfStorage';
import { getAuthIdToken } from '../../lib/firebase';
import { HighlightManager } from './HighlightManager';

interface PDFCanvasViewerProps {
  bookId: string;
  bookTitle?: string;
  isSampleDemo?: boolean;
  isTestFixture?: boolean;
  pdfUrl?: string;
  currentPageNum: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
  onPageLoaded: (pageText: string, loadedPageNum: number, totalPages?: number) => void;
  onTextSelected?: (text: string) => void;
  zoomLevel: number; // Percentage, e.g. 100
  onZoomChange: (newZoom: number) => void;
  onAttachPDFSuccess?: () => void;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
  onAskAIAboutHighlight?: (text: string) => void;
  onCanvasInteraction?: () => void;
  isDistractionFree?: boolean;
}

export const PDFCanvasViewer: React.FC<PDFCanvasViewerProps> = ({
  bookId,
  bookTitle,
  isSampleDemo = false,
  isTestFixture = false,
  pdfUrl,
  currentPageNum,
  totalPages,
  onPageChange,
  onPageLoaded,
  onTextSelected,
  zoomLevel,
  onZoomChange,
  onAttachPDFSuccess,
  isFullScreen = false,
  onToggleFullScreen,
  onAskAIAboutHighlight,
  onCanvasInteraction,
  isDistractionFree = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchStartTime = useRef<number | null>(null);
  const onPageLoadedRef = useRef(onPageLoaded);
  useEffect(() => {
    onPageLoadedRef.current = onPageLoaded;
  }, [onPageLoaded]);

  // Ref to access latest page number during document initialization without re-triggering document load (PERF-01)
  const currentPageNumRef = useRef<number>(currentPageNum);
  useEffect(() => {
    currentPageNumRef.current = currentPageNum;
  }, [currentPageNum]);

  // Track document load generation and active PDF.js handles for deterministic cleanup (Task 1 & Task 4)
  const docLoadGenerationRef = useRef<number>(0);
  const activeLoadingTaskRef = useRef<{ destroy?: () => Promise<void> | void } | null>(null);
  const activePdfRef = useRef<PDFDocumentRef | null>(null);

  const [pdfRef, setPdfRef] = useState<PDFDocumentRef | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [renderingPage, setRenderingPage] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [extractedPageText, setExtractedPageText] = useState<string>('');
  const renderRequestIdRef = useRef<number>(0);
  
  // Search state inside PDF
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<{ pageNumber: number; matchSnippet: string }[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [showSearchModal, setShowSearchModal] = useState<boolean>(false);

  const cleanupQueueRef = useRef<Promise<void>>(Promise.resolve());

  const releaseActiveResources = useCallback((): Promise<void> => {
    // 1. Invalidate active generation and render request IDs immediately
    docLoadGenerationRef.current += 1;
    renderRequestIdRef.current += 1;

    // Capture resources synchronously to prevent stale duplicate destruction
    const canvasToClean = canvasRef.current;
    const docToDestroy = activePdfRef.current;
    activePdfRef.current = null;
    const taskToCancel = activeLoadingTaskRef.current;
    activeLoadingTaskRef.current = null;

    // Clear obsolete text-layer DOM immediately
    if (textLayerRef.current) {
      textLayerRef.current.replaceChildren();
    }

    const performCleanup = async (): Promise<void> => {
      // 2 & 3. Cancel active render task and await settlement
      if (canvasToClean) {
        try {
          await cancelCanvasRender(canvasToClean);
        } catch {
          // Ignore render cancellation settlement errors
        }
      }

      // 4. Ensure obsolete text-layer DOM is completely cleared
      if (textLayerRef.current) {
        textLayerRef.current.replaceChildren();
      }

      // 5. Destroy in-flight loading task through authoritative path
      if (taskToCancel && typeof taskToCancel.destroy === 'function') {
        try {
          await taskToCancel.destroy();
        } catch {
          // Absorb task destruction errors
        }
      }

      // Destroy PDF document through authoritative idempotent lifecycle path
      if (docToDestroy && typeof docToDestroy.destroy === 'function') {
        try {
          await docToDestroy.destroy();
        } catch {
          // Absorb doc destruction errors
        }
      }
    };

    const cleanupPromise = cleanupQueueRef.current.catch(() => {}).then(performCleanup);
    cleanupQueueRef.current = cleanupPromise;
    return cleanupPromise;
  }, []);

  // Load PDF document from local IndexedDB store or remote pdfUrl.
  // Depends ONLY on document identity (bookId, pdfUrl) — NOT currentPageNum (PERF-01).
  const loadDocument = useCallback(async () => {
    // Await settlement of any previous cleanup sequence before starting a new load
    await releaseActiveResources();

    docLoadGenerationRef.current += 1;
    const currentLoadGen = docLoadGenerationRef.current;

    setPdfRef(null);
    setExtractedPageText('');
    setLoading(true);
    setErrorMsg(null);

    try {
      let source: ArrayBuffer | string | null = null;

      // 1. Check local IndexedDB store first for offline / user-attached PDFs
      const localData = await getBookPDF(bookId);
      if (currentLoadGen !== docLoadGenerationRef.current) {
        return;
      }

      if (localData) {
        source = localData;
      } else if (pdfUrl && pdfUrl.startsWith('/api/books/documents/')) {
        // 2a. Owned server documents sit behind an authenticated route that
        // PDF.js cannot send an Authorization header to, so fetch the bytes
        // with the caller's Firebase ID token and hand PDF.js the buffer
        // (same path as the IndexedDB branch above, incl. the stale-load
        // guard and the %PDF- magic-byte check below).
        const idToken = await getAuthIdToken();
        if (!idToken) {
          throw new Error('Sign-in required to read this server document.');
        }
        const res = await fetch(pdfUrl, {
          headers: { Authorization: `Bearer ${idToken}` }
        });
        if (currentLoadGen !== docLoadGenerationRef.current) {
          return;
        }
        if (!res.ok) {
          throw new Error(`Server document request failed (${res.status}).`);
        }
        source = await res.arrayBuffer();
        if (currentLoadGen !== docLoadGenerationRef.current) {
          return;
        }
      } else if (pdfUrl) {
        // 2. Pass remote/static URL directly to PDF.js so it can use HTTP Range (206 Partial Content)
        // streaming instead of downloading the entire PDF into an ArrayBuffer upfront (PERF-02)
        source = pdfUrl;
      }

      if (!source) {
        if (currentLoadGen === docLoadGenerationRef.current) {
          setLoading(false);
          setErrorMsg('Reader unavailable: The document exists in the catalog, but no readable document source is currently attached.');
        }
        return;
      }

      // Check magic bytes if loaded from local ArrayBuffer
      if (typeof source !== 'string' && source instanceof ArrayBuffer) {
        const header = new Uint8Array(source.slice(0, 5));
        const headerStr = String.fromCharCode(...header);
        if (headerStr !== '%PDF-') {
          if (currentLoadGen === docLoadGenerationRef.current) {
            setLoading(false);
            setErrorMsg('PDF_IDENTITY_MISMATCH: The loaded binary is corrupted or does not contain valid %PDF- magic bytes.');
          }
          return;
        }
      }

      const doc = await loadPDFDocument(source, {
        onLoadingTask: (task) => {
          if (currentLoadGen === docLoadGenerationRef.current) {
            activeLoadingTaskRef.current = task;
          } else {
            try {
              void task.destroy();
            } catch {
              // ignore
            }
          }
        }
      });

      // If another book was selected or component unmounted while loading, destroy immediately
      if (currentLoadGen !== docLoadGenerationRef.current) {
        await doc.destroy();
        return;
      }

      activeLoadingTaskRef.current = null;
      activePdfRef.current = doc;
      setPdfRef(doc);
      setLoading(false);
      // Immediately notify parent of real total pages using latest page ref
      onPageLoadedRef.current('', currentPageNumRef.current, doc.numPages);
    } catch (err: any) {
      if (currentLoadGen !== docLoadGenerationRef.current) {
        return;
      }
      if (err?.name === 'AbortException' || err?.message?.includes('Worker was destroyed')) {
        return;
      }
      console.error('Failed to load PDF document:', err);
      setLoading(false);
      setErrorMsg(`Failed to parse PDF document: ${err.message || 'Corrupted or invalid format'}`);
    }
  }, [bookId, pdfUrl, releaseActiveResources]);

  useEffect(() => {
    void loadDocument();

    return () => {
      // Invalidate any in-flight load and release all PDF.js document/page/task resources safely
      void releaseActiveResources();
    };
  }, [loadDocument, releaseActiveResources]);

  // Render current page onto canvas whenever pdfRef, currentPageNum, or zoomLevel changes
  useEffect(() => {
    if (!pdfRef || !canvasRef.current) return;

    renderRequestIdRef.current += 1;
    const currentRequestId = renderRequestIdRef.current;
    const targetPage = currentPageNum;
    const targetDocRef = pdfRef;

    setRenderingPage(true);
    setExtractedPageText(''); // Immediately clear internal state for new target page

    const renderCurrentPage = async () => {
      try {
        const scale = zoomLevel / 100;
        const renderResult = await renderPDFPageToCanvas(
          targetDocRef.pdfDoc,
          targetPage,
          canvasRef.current!,
          scale,
          textLayerRef.current
        );

        // Ensure this render operation was not cancelled or superseded by a newer page/book
        if (
          renderResult.cancelled ||
          currentRequestId !== renderRequestIdRef.current ||
          activePdfRef.current !== targetDocRef
        ) {
          return;
        }

        // Reuse the text already extracted once during renderPDFPageToCanvas (PERF-08)
        const rawText = renderResult.pageText;
        const textToReport = rawText && rawText.trim().length > 0
          ? rawText.trim()
          : 'PAGE_TEXT_UNAVAILABLE';

        setExtractedPageText(textToReport);
        setRenderingPage(false);
        onPageLoadedRef.current(textToReport, targetPage, targetDocRef.numPages);
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException' && !err?.message?.includes('cancelled')) {
          console.error('Error rendering PDF page:', err);
        }
        if (currentRequestId === renderRequestIdRef.current && activePdfRef.current === targetDocRef) {
          setRenderingPage(false);
        }
      }
    };

    void renderCurrentPage();

    return () => {
      if (canvasRef.current) {
        void cancelCanvasRender(canvasRef.current);
      }
    };
  }, [pdfRef, currentPageNum, zoomLevel]);

  // Mobile Touch / Swipe Gesture Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 1) {
      touchStartX.current = null;
      touchStartY.current = null;
      touchStartTime.current = null;
      return;
    }
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    touchStartTime.current = Date.now();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null || touchStartTime.current === null) return;
    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    const diffY = e.changedTouches[0].clientY - touchStartY.current;
    const duration = Date.now() - touchStartTime.current;

    touchStartX.current = null;
    touchStartY.current = null;
    touchStartTime.current = null;

    // Guard against active text selection
    const selection = window.getSelection();
    const hasSelection = selection && selection.toString().trim().length > 0;

    // Trigger page navigation if deltaX calculation satisfies: abs(deltaX) > 50px, duration < 300ms, vertical deviation < 45px, zoom <= 110%, no text selection
    if (!hasSelection && zoomLevel <= 110 && Math.abs(diffX) > 50 && Math.abs(diffY) < 45 && duration < 300) {
      if (diffX < 0 && currentPageNum < totalPages) {
        onPageChange(currentPageNum + 1);
      } else if (diffX > 0 && currentPageNum > 1) {
        onPageChange(currentPageNum - 1);
      }
    } else if (!hasSelection && Math.abs(diffX) < 10 && Math.abs(diffY) < 10) {
      // Tap on canvas (without dragging) toggles distraction-free mode if no text is selected
      if (onCanvasInteraction) {
        onCanvasInteraction();
      }
    }
  };

  // Handle user text selection inside the extracted text layer or canvas container
  const handleMouseUp = (e: React.MouseEvent) => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 3) {
      const text = selection.toString().trim();
      if (onTextSelected) {
        onTextSelected(text);
      }
    }
  };

  const handleContainerClick = (e: React.MouseEvent) => {
    // Avoid toggling if user clicked interactive buttons/inputs or was selecting text
    const target = e.target as HTMLElement;
    if (
      target.closest('button') || 
      target.closest('input') || 
      target.closest('form') ||
      target.closest('label') ||
      target.closest('.highlight-anchor')
    ) {
      return;
    }
    const selection = window.getSelection();
    if (!selection || selection.toString().trim().length === 0) {
      if (onCanvasInteraction) {
        onCanvasInteraction();
      }
    }
  };

  // Perform search in PDF
  const handlePerformSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      if (pdfRef && pdfRef.pdfDoc) {
        // Direct in-document text extraction search
        const docMatches = await searchPDFDocument(pdfRef.pdfDoc, searchQuery);
        if (docMatches.length > 0) {
          setSearchResults(docMatches);
          setIsSearching(false);
          return;
        }
      }

      // Fallback: search persistent IndexedDB search index
      const { searchLocalBooks } = await import('../../lib/offline/offlineStorage');
      const matches = await searchLocalBooks(searchQuery, bookId);
      
      setSearchResults(matches.map(m => ({
        pageNumber: m.pageNumber,
        matchSnippet: m.snippet
      })));
    } catch (err) {
      console.error('PDF Search Error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  // Attach local PDF file from disk
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const { importBookForOffline } = await import('../../lib/offline/offlineImportService');
      const uploadRes = await importBookForOffline(file, {
        bookId: bookId,
        title: 'Uploaded Book',
        author: 'Local File',
      });

      if (!uploadRes.success) {
        setErrorMsg(uploadRes.error || 'Failed to import book offline.');
        setLoading(false);
        return;
      }
      
      if (onAttachPDFSuccess) {
        onAttachPDFSuccess();
      }

      await loadDocument();
    } catch (err: any) {
      setErrorMsg(`Failed to upload PDF: ${err.message}`);
      setLoading(false);
    }
  };

  // Render Error or Missing PDF state
  if (errorMsg) {
    const isMissingPdf = errorMsg.includes('Reader unavailable') || errorMsg.includes('missing') || errorMsg.includes('PDF_RESOURCE_UNAVAILABLE');
    const failureReason = isMissingPdf 
      ? 'PDF file has not been uploaded to local storage or server disk.'
      : errorMsg;

    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-slate-950 text-slate-200 space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <AlertCircle className="w-8 h-8" />
        </div>

        <div className="max-w-md space-y-2">
          <h3 className="text-xl font-bold text-white tracking-tight">Unable to load this book's PDF.</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            The textbook requires an authentic physical PDF file to render genuine pages and extract study text.
          </p>
        </div>

        {/* Structured Diagnostics Box */}
        <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl p-4 text-left font-mono text-xs space-y-2.5 shadow-xl">
          <div className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2 flex items-center justify-between">
            <span>Diagnostics</span>
            <span className="text-amber-400">READER STATUS</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            <span className="text-slate-500 font-sans">Book:</span>
            <span className="col-span-2 text-white font-sans font-bold truncate">{bookTitle || bookId}</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            <span className="text-slate-500 font-sans">Book ID:</span>
            <span className="col-span-2 text-cyan-400 truncate">{bookId}</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            <span className="text-slate-500 font-sans">Status:</span>
            <span className="col-span-2 text-amber-400 font-bold">PDF NOT AVAILABLE</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            <span className="text-slate-500 font-sans">Failure reason:</span>
            <span className="col-span-2 text-slate-300 font-sans text-[11px] leading-relaxed">{failureReason}</span>
          </div>
        </div>

        {/* Action Buttons: Attach PDF File and Retry */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <label className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer transition-all flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95">
            <Upload className="w-4 h-4" />
            <span>Attach PDF File to Read</span>
            <input 
              type="file" 
              accept="application/pdf" 
              onChange={handleFileUpload} 
              className="hidden" 
            />
          </label>

          <button
            onClick={() => loadDocument()}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center gap-2 border border-slate-700"
          >
            <span>Retry Loading</span>
          </button>
        </div>
      </div>
    );
  }

  // Render Initial Loading
  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-950 text-slate-300 space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
        <span className="text-xs font-semibold text-slate-400">Parsing PDF Document & Initializing Canvas...</span>
      </div>
    );
  }

  const isDemoOrTestDocument = isSampleDemo || isTestFixture || bookId === 'demo-test-fixture';

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden relative">

      {/* DEMO / TEST DOCUMENT PERMANENT BANNER */}
      {isDemoOrTestDocument && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-amber-200 shrink-0 z-20">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-extrabold text-[11px] tracking-wider uppercase">
              DEMO / TEST DOCUMENT
            </span>
            <span className="text-xs text-amber-200/90 font-medium">
              This is a sample document for testing navigation and reader functionality. Replace with the genuine book PDF to access actual textbook content.
            </span>
          </div>

          <label className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1.5 shrink-0 shadow">
            <Upload className="w-3.5 h-3.5" />
            <span>Attach Authentic PDF</span>
            <input 
              type="file" 
              accept="application/pdf" 
              onChange={handleFileUpload} 
              className="hidden" 
            />
          </label>
        </div>
      )}
      
      {/* TOOLBAR CONTROLS BAR */}
      <div className="bg-slate-900 border-b border-slate-800 px-2 sm:px-4 py-1.5 flex items-center justify-between text-xs gap-1.5 sm:gap-2 shrink-0 overflow-x-auto no-scrollbar">
        
        {/* Zoom Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            onClick={() => onZoomChange(Math.max(40, zoomLevel - 15))}
            className="p-1 sm:p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <span className="font-mono text-[11px] sm:text-[11px] text-amber-400 font-bold min-w-[34px] sm:min-w-[40px] text-center">
            {zoomLevel}%
          </span>

          <button
            onClick={() => onZoomChange(Math.min(300, zoomLevel + 15))}
            className="p-1 sm:p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              if (containerRef.current) {
                const availableWidth = Math.max(280, containerRef.current.clientWidth - 16);
                const computedZoom = Math.min(250, Math.max(40, Math.round((availableWidth / 595.28) * 100)));
                onZoomChange(computedZoom);
              } else {
                onZoomChange(100);
              }
            }}
            className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-[11px] font-semibold text-amber-300 border border-amber-500/30"
            title="Fit Width"
          >
            Fit Width
          </button>

          <button
            onClick={() => onZoomChange(100)}
            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-300 hidden sm:inline-block"
            title="Reset Zoom"
          >
            100%
          </button>
        </div>

        {/* Search Within PDF */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setShowSearchModal(!showSearchModal)}
            className="px-2 sm:px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium flex items-center gap-1 sm:gap-1.5 transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Search Text</span>
          </button>
        </div>

      </div>

      {/* SEARCH MODAL OVERLAY */}
      {showSearchModal && (
        <div className="absolute top-12 left-2 right-2 sm:left-4 sm:right-4 z-30 max-w-md mx-auto bg-slate-900 border border-slate-700 rounded-2xl p-4 shadow-2xl space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-amber-400" />
              <span>Search inside PDF Document</span>
            </h4>
            <button onClick={() => setShowSearchModal(false)} className="text-slate-400 hover:text-white text-xs p-1">
              ✕
            </button>
          </div>

          <form onSubmit={handlePerformSearch} className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search inside this PDF document"
              placeholder="Search equations, topics, terms..."
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold disabled:opacity-40"
            >
              {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Search'}
            </button>
          </form>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="max-h-48 overflow-y-auto space-y-1.5 pt-2 border-t border-slate-800">
              {searchResults.map((res, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    onPageChange(res.pageNumber);
                    setShowSearchModal(false);
                  }}
                  className="w-full text-left p-2 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-xs space-y-1 transition-colors border border-slate-800"
                >
                  <div className="font-bold text-amber-400">Page {res.pageNumber}</div>
                  <div className="text-[11px] text-slate-300 line-clamp-2">{res.matchSnippet}</div>
                </button>
              ))}
            </div>
          )}

          {searchResults.length === 0 && searchQuery && !isSearching && (
            <p className="text-[11px] text-slate-500 italic">No matches found for "{searchQuery}".</p>
          )}
        </div>
      )}

      {/* CANVAS VIEWPORT CONTAINER - ZERO EXTRA MARGINS ON MOBILE */}
      <div 
        ref={containerRef}
        onClick={handleContainerClick}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="pdf-viewer-container flex-1 overflow-auto p-1 sm:p-4 md:p-6 flex flex-col items-center justify-start select-text relative w-full"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {/* Floating Side Edge Page Navigation Buttons (Compact & High Contrast) */}
        <button
          id="floating-prev-page-btn"
          onClick={() => onPageChange(currentPageNum - 1)}
          disabled={currentPageNum <= 1}
          className="fixed left-1.5 sm:left-4 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3.5 rounded-full bg-slate-900/85 hover:bg-slate-800 text-slate-100 border border-slate-700/80 shadow-2xl backdrop-blur-md disabled:opacity-0 disabled:pointer-events-none transition-all active:scale-90 flex items-center justify-center"
          title="Previous Page (←)"
          aria-label="Previous Page"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400" />
        </button>

        <button
          id="floating-next-page-btn"
          onClick={() => onPageChange(currentPageNum + 1)}
          disabled={currentPageNum >= totalPages}
          className="fixed right-1.5 sm:right-4 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3.5 rounded-full bg-slate-900/85 hover:bg-slate-800 text-slate-100 border border-slate-700/80 shadow-2xl backdrop-blur-md disabled:opacity-0 disabled:pointer-events-none transition-all active:scale-90 flex items-center justify-center"
          title="Next Page (→)"
          aria-label="Next Page"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400" />
        </button>

        {renderingPage && (
          <div className="sticky top-2 bg-amber-500 text-slate-950 font-bold px-3 py-1 rounded-full text-[11px] shadow-lg flex items-center gap-1.5 z-20 animate-pulse">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>Rendering Page {currentPageNum}...</span>
          </div>
        )}

        <div className="relative bg-white rounded-lg sm:rounded-xl shadow-2xl overflow-hidden border border-slate-800 my-1 sm:my-auto transition-all max-w-full">
          <canvas ref={canvasRef} className="block max-w-full h-auto" />
          {/* PDF.js Text Layer overlay aligned over canvas */}
          <div 
            ref={textLayerRef} 
            className="textLayer absolute inset-0 select-text overflow-hidden" 
            style={{ pointerEvents: 'auto' }}
          />
        </div>

        {/* Extracted Text View Toggle (Collapsible on Mobile) */}
        {extractedPageText && (
          <div className="w-full max-w-2xl mt-4 sm:mt-6 bg-slate-900/90 border border-slate-800 rounded-xl p-3 sm:p-4 text-xs text-slate-300 space-y-2 mb-4">
            <div className="flex items-center justify-between font-bold text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-2">
              <span className="flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span>Extracted Text (Page {currentPageNum})</span>
              </span>
              <span className="text-emerald-400 font-mono">Real PDF Text</span>
            </div>
            <div className="max-h-32 sm:max-h-36 overflow-y-auto leading-relaxed select-text font-sans whitespace-pre-line text-slate-200 text-[11px] sm:text-xs">
              {extractedPageText}
            </div>
          </div>
        )}

        {/* Persistent Highlighting System */}
        <HighlightManager
          bookId={bookId}
          currentPageNum={currentPageNum}
          extractedPageText={extractedPageText}
          onAskAIAboutHighlight={onAskAIAboutHighlight}
        />

      </div>

    </div>
  );
};
