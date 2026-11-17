import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Bookmark, 
  BookmarkCheck, 
  FileText, 
  Sparkles, 
  ListOrdered,
  Maximize2,
  Minimize2,
  ArrowLeft,
  ArrowRight,
  Highlighter,
  Settings,
  Eye,
  EyeOff
} from 'lucide-react';
import { BookMetadata } from '../../lib/books/types';
import { BookReaderProvider } from '../../lib/books/BookReaderContext';
import { PDFCanvasViewer } from './PDFCanvasViewer';
import { AIBookAssistantPanel } from './AIBookAssistantPanel';
import { BookHighlightsModal } from './BookHighlightsModal';
import { ReaderSettingsModal } from './ReaderSettingsModal';
import { getReaderSettings, saveLastReadPage, getLastReadPage } from '../../lib/books/annotationsService';
import { addStudyTime } from '../../lib/study/studyStatsService';
import { useModalFocus } from '../../lib/useModalFocus';

interface BookReaderModalProps {
  book: BookMetadata;
  initialPageNumber?: number;
  isOpen: boolean;
  onClose: () => void;
  onOpenCurriculumTopic?: (topicId: string) => void;
  onOpenCalculatorFormula?: (formulaId: string) => void;
  onOpenWorkbenchPreset?: (presetId: string) => void;
  onOpenMentorWithPrompt?: (prompt: string) => void;
  bookmarks: number[];
  onToggleBookmark: (bookId: string, pageNumber: number) => void;
  notes: { id: string; page: number; text: string; date: string; quote?: string }[];
  onSaveNote: (bookId: string, pageNumber: number, noteText: string, quote?: string) => void;
  currentLessonId?: string;
  currentLessonTitle?: string;
}

// Configurable constants for swipe gesture sensitivity and intentionality
export const SWIPE_THRESHOLD_MIN_PX = 50; // Minimum horizontal distance (px) to register an intentional page-turn swipe
export const SWIPE_MAX_DURATION_MS = 300;  // Maximum duration (ms) for a crisp swipe (rejects slow scrolling or dragging)
export const SWIPE_MAX_VERTICAL_DEVIATION_PX = 45; // Maximum vertical drift (px) permitted during a horizontal swipe

export const BookReaderModal: React.FC<BookReaderModalProps> = ({
  book,
  initialPageNumber = 1,
  isOpen,
  onClose,
  onOpenCurriculumTopic,
  onOpenCalculatorFormula,
  onOpenWorkbenchPreset,
  onOpenMentorWithPrompt,
  bookmarks = [],
  onToggleBookmark,
  notes = [],
  onSaveNote,
  currentLessonId,
  currentLessonTitle
}) => {
  const [currentPageNum, setCurrentPageNum] = useState<number>(initialPageNumber);
  const [totalPages, setTotalPages] = useState<number>(book.totalPages || 1);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [showAIPanel, setShowAIPanel] = useState<boolean>(false);
  const [showTOC, setShowTOC] = useState<boolean>(false);
  const [showNotesModal, setShowNotesModal] = useState<boolean>(false);
  const [newNoteText, setNewNoteText] = useState<string>('');
  const [selectedText, setSelectedText] = useState<string>('');
  const [extractedPageText, setExtractedPageText] = useState<string>('');
  const [pageJumpInput, setPageJumpInput] = useState<string>(String(initialPageNumber));
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [showHighlightsModal, setShowHighlightsModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  // FA-014: shared modal focus. Esc goes through the existing onClose;
  // suspended while the nested highlights/settings dialogs are open.
  const dialogRef = useModalFocus<HTMLDivElement>(isOpen, onClose, {
    suspended: showHighlightsModal || showSettingsModal || showNotesModal
  });
  const [resumePrompt, setResumePrompt] = useState<{ savedPage: number } | null>(null);
  const [isDistractionFree, setIsDistractionFree] = useState<boolean>(false);

  // Touch swipe gesture refs with timing and distance thresholds
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const touchStartTimeRef = useRef<number | null>(null);
  const isMultiTouchRef = useRef<boolean>(false);

  // Toggle or restore distraction-free reading mode on canvas interaction
  const handleCanvasInteraction = (forceState?: boolean) => {
    if (typeof forceState === 'boolean') {
      setIsDistractionFree(forceState);
      if (forceState) {
        setShowAIPanel(false);
        setShowTOC(false);
      }
    } else {
      setIsDistractionFree(prev => {
        const next = !prev;
        if (next) {
          setShowAIPanel(false);
          setShowTOC(false);
        }
        return next;
      });
    }
  };

  // Load saved reader settings & last read page
  useEffect(() => {
    async function loadSettings() {
      const settings = await getReaderSettings();
      if (settings.aiPanelDefaultOpen) {
        setShowAIPanel(true);
      }
    }
    loadSettings();
  }, []);

  // Track active study duration while reading textbook
  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      addStudyTime(5);
    }, 5000);
    return () => clearInterval(timer);
  }, [isOpen]);

  useEffect(() => {
    let isCurrent = true;
    async function initPage() {
      const bookKey = String(book.bookId || book.id || 'default_book');
      // If user passed a specific initial page > 1, prioritize it
      if (initialPageNumber && initialPageNumber > 1) {
        if (isCurrent) {
          setCurrentPageNum(initialPageNumber);
          setPageJumpInput(String(initialPageNumber));
          setResumePrompt(null);
        }
      } else {
        // Otherwise check saved last read page from IndexedDB
        const lastPage = await getLastReadPage(bookKey);
        if (isCurrent) {
          if (lastPage > 1) {
            setResumePrompt({ savedPage: lastPage });
            setCurrentPageNum(lastPage);
            setPageJumpInput(String(lastPage));
          } else {
            setCurrentPageNum(1);
            setPageJumpInput('1');
            setResumePrompt(null);
          }
        }
      }
      if (isCurrent) {
        setTotalPages(book.totalPages || 1);
        setExtractedPageText('');
        setSelectedText('');
      }
    }

    initPage();
    return () => {
      isCurrent = false;
    };
  }, [initialPageNumber, book.id, book.bookId]);

  // Synchronize native fullscreen state with component state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullScreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Desktop Keyboard Shortcuts (Left/Right Arrows, PageUp/Down, Esc for Full Screen/Close)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toUpperCase();
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        if (currentPageNum > 1) {
          handlePageChange(currentPageNum - 1);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        if (currentPageNum < totalPages) {
          handlePageChange(currentPageNum + 1);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (isFullScreen) {
          setIsFullScreen(false);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, currentPageNum, totalPages, isFullScreen, onClose]);

  if (!isOpen) return null;

  const isBookmarked = bookmarks.includes(currentPageNum);
  const pageNotes = notes.filter(n => n.page === currentPageNum);
  const completionPercentage = totalPages > 0
    ? Math.min(100, Math.max(0, Math.round((currentPageNum / totalPages) * 100)))
    : 0;

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPageNum(newPage);
      setPageJumpInput(String(newPage));
      setSelectedText('');
      setExtractedPageText(''); // Clear stale text immediately when changing page
      saveLastReadPage(bookKey, newPage);
    }
  };

  const handleToggleFullScreen = () => {
    const container = document.getElementById('book-reader-modal-container');
    if (!document.fullscreenElement) {
      if (container?.requestFullscreen) {
        container.requestFullscreen().catch(() => {});
      }
      setIsFullScreen(true);
      setShowAIPanel(false);
      setShowTOC(false);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullScreen(false);
    }
  };

  const bookKey = book.bookId || book.id || '';

  const handlePageJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(pageJumpInput, 10);
    if (!isNaN(parsed) && parsed >= 1 && parsed <= totalPages) {
      handlePageChange(parsed);
    } else {
      setPageJumpInput(String(currentPageNum));
    }
  };

  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    onSaveNote(bookKey, currentPageNum, newNoteText, selectedText || undefined);
    setNewNoteText('');
    setSelectedText('');
    setShowNotesModal(false);
  };

  // Modal Container Touch Event Handlers for Swipe Gestures
  const handleContainerTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement | null;
    // Explicitly verify the target element is within the PDF viewer canvas/viewport container, not controls or panels
    const isInsideViewer = target && (
      target.closest('.pdf-viewer-container') ||
      target.closest('canvas') ||
      target.closest('.textLayer') ||
      target.id === 'book-reader-modal-container'
    );
    const isExcludedControl = target && (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('textarea') ||
      target.closest('form') ||
      target.closest('.reader-sidebar-panel') ||
      target.closest('header')
    );

    if (!isInsideViewer || isExcludedControl) {
      touchStartXRef.current = null;
      touchStartYRef.current = null;
      touchStartTimeRef.current = null;
      return;
    }

    // If multi-touch (pinch-to-zoom gesture), flag it to prevent swipe
    if (e.touches.length > 1) {
      isMultiTouchRef.current = true;
      touchStartXRef.current = null;
      touchStartYRef.current = null;
      touchStartTimeRef.current = null;
      return;
    }
    isMultiTouchRef.current = false;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    touchStartTimeRef.current = Date.now();
  };

  const handleContainerTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 1) {
      isMultiTouchRef.current = true;
    }
  };

  const handleContainerTouchEnd = (e: React.TouchEvent) => {
    const startTime = touchStartTimeRef.current;
    const startX = touchStartXRef.current;
    const startY = touchStartYRef.current;

    // Reset touch refs immediately
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    touchStartTimeRef.current = null;

    // 1. Explicitly verify the target element is the PDF viewer viewport container
    const target = e.target as HTMLElement | null;
    const isInsideViewer = target && (
      target.closest('.pdf-viewer-container') ||
      target.closest('canvas') ||
      target.closest('.textLayer') ||
      target.id === 'book-reader-modal-container'
    );
    const isExcludedControl = target && (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('textarea') ||
      target.closest('form') ||
      target.closest('.reader-sidebar-panel') ||
      target.closest('header')
    );

    if (!isInsideViewer || isExcludedControl) {
      return;
    }

    // 2. Track interaction states (pinch-to-zoom, text selection, active zoom panning)
    const selection = window.getSelection();
    const hasActiveTextSelection = Boolean(selection && selection.toString().trim().length > 0);
    const isPinchZooming = isMultiTouchRef.current;
    const isZoomPanning = zoomLevel > 110;

    // Aggregate interaction state flag
    const isInteracting = isPinchZooming || hasActiveTextSelection || isZoomPanning;

    if (isMultiTouchRef.current) {
      isMultiTouchRef.current = false;
    }

    // Abort navigation if user is interacting with zoom, text selection, or pinch gestures
    if (isInteracting) {
      return;
    }

    if (startX === null || startY === null || startTime === null) return;

    const diffX = e.changedTouches[0].clientX - startX;
    const diffY = e.changedTouches[0].clientY - startY;
    const durationMs = Date.now() - startTime;

    // 3. Guard against time limit: a swipe must be completed within SWIPE_MAX_DURATION_MS
    // Longer touch events correspond to reading, scrolling, or dragging rather than a page-turn gesture.
    if (durationMs > SWIPE_MAX_DURATION_MS) {
      return;
    }

    // 4. Check swipe thresholds: horizontal drag >= SWIPE_THRESHOLD_MIN_PX and vertical movement <= SWIPE_MAX_VERTICAL_DEVIATION_PX
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);

    if (absDiffX >= SWIPE_THRESHOLD_MIN_PX && absDiffY <= SWIPE_MAX_VERTICAL_DEVIATION_PX) {
      if (diffX < 0 && currentPageNum < totalPages) {
        // Swipe Left -> Next Page
        handlePageChange(currentPageNum + 1);
      } else if (diffX > 0 && currentPageNum > 1) {
        // Swipe Right -> Previous Page
        handlePageChange(currentPageNum - 1);
      }
    }
  };

  return (
    <BookReaderProvider book={book as any} initialPageNumber={currentPageNum} currentLessonId={currentLessonId} currentLessonTitle={currentLessonTitle}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`Book reader: ${book.title}`}
        id="book-reader-modal-container"
        onTouchStart={handleContainerTouchStart}
        onTouchMove={handleContainerTouchMove}
        onTouchEnd={handleContainerTouchEnd}
        className={`book-reader-modal fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col h-[100dvh] w-full overflow-hidden select-text pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] ${
          isDistractionFree ? 'reader-distraction-free' : ''
        }`}
      >
      {/* 0. TOP VISUAL BOOK COMPLETION PROGRESS BAR */}
      <div
        id="book-reader-progress-bar"
        role="progressbar"
        aria-valuenow={completionPercentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Book completion progress: ${completionPercentage}%`}
        title={`Book completion: ${completionPercentage}% (Page ${currentPageNum} of ${totalPages})`}
        className="w-full h-1.5 bg-slate-900 border-b border-slate-800/80 shrink-0 overflow-hidden z-40 relative"
      >
        <div
          className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-all duration-300 ease-out"
          style={{ width: `${completionPercentage}%` }}
        />
      </div>

      {/* 1. TOP READER TOOLBAR (STREAMLINED & IMMERSIVE) */}
      <header className={`sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-2 sm:px-4 py-1.5 flex items-center justify-between shrink-0 gap-1 sm:gap-2 transition-all duration-300 ${
        isFullScreen ? 'bg-slate-900 border-amber-500/30' : ''
      } ${
        isDistractionFree ? 'opacity-0 -translate-y-full pointer-events-none h-0 py-0 border-none overflow-hidden' : 'opacity-100 translate-y-0'
      }`}>
        
        {/* Left: Dedicated Back Button & Book Title */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink">
          <button
            id="close-book-reader-btn"
            onClick={onClose}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-slate-200 hover:text-white rounded-lg text-xs font-bold transition-colors shrink-0 shadow-sm"
            title="Back to Library (Esc)"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
            <span>Back</span>
          </button>

          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-bold text-white truncate max-w-[100px] xs:max-w-[140px] sm:max-w-xs md:max-w-md">
              {book.title}
            </h2>
            <p className="text-[11px] sm:text-[11px] text-slate-400 truncate hidden sm:block">
              {book.author}
            </p>
          </div>
        </div>

        {/* Center: Previous / Next, Page Number Jump & Completion Percentage */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            id="reader-prev-page-btn"
            onClick={() => handlePageChange(currentPageNum - 1)}
            disabled={currentPageNum <= 1}
            className="p-1 sm:p-1.5 min-w-[40px] min-h-[40px] justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-0.5 text-xs font-semibold"
            title="Previous Page (←)"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
            <span className="hidden md:inline">Prev</span>
          </button>

          <form onSubmit={handlePageJumpSubmit} className="flex items-center gap-0.5 sm:gap-1">
            <input
              id="page-jump-input"
              type="number"
              min={1}
              max={totalPages}
              value={pageJumpInput}
              onChange={(e) => setPageJumpInput(e.target.value)}
              onBlur={() => {
                const parsed = parseInt(pageJumpInput, 10);
                if (!isNaN(parsed) && parsed >= 1 && parsed <= totalPages) {
                  handlePageChange(parsed);
                } else {
                  setPageJumpInput(String(currentPageNum));
                }
              }}
              className="w-9 sm:w-12 bg-slate-950 border border-slate-700 rounded-lg px-0.5 py-0.5 sm:py-1 text-[11px] sm:text-xs text-center text-amber-400 font-mono font-bold focus:outline-none focus:border-amber-500"
            />
            <span className="text-[11px] sm:text-xs text-slate-400 font-mono">/ {totalPages}</span>
            <button
              type="submit"
              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold transition-colors hidden md:inline-block"
              title="Go to page"
            >
              Go
            </button>
          </form>

          <button
            id="reader-next-page-btn"
            onClick={() => handlePageChange(currentPageNum + 1)}
            disabled={currentPageNum >= totalPages}
            className="p-1 sm:p-1.5 min-w-[40px] min-h-[40px] justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-0.5 text-xs font-semibold"
            title="Next Page (→)"
          >
            <span className="hidden md:inline">Next</span>
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
          </button>

          {/* Visual Completion Percentage Badge */}
          <div
            id="book-reader-progress-badge"
            title={`${completionPercentage}% of book completed (Page ${currentPageNum} of ${totalPages})`}
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-950/90 border border-slate-800 text-[11px] sm:text-xs font-mono font-semibold text-amber-400"
          >
            <div className="w-8 sm:w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden hidden xs:block">
              <div
                className="h-full bg-amber-400 transition-all duration-300 ease-out rounded-full"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <span id="book-reader-progress-text">{completionPercentage}%</span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          
          <button
            id="toggle-toc-btn"
            onClick={() => setShowTOC(!showTOC)}
            className={`p-1.5 min-w-[40px] min-h-[40px] justify-center rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
              showTOC ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Table of Contents"
          >
            <ListOrdered className="w-4 h-4" />
            <span className="hidden xl:inline">TOC</span>
          </button>

          <button
            id="toggle-bookmark-btn"
            onClick={() => onToggleBookmark(bookKey, currentPageNum)}
            className={`p-1.5 min-w-[40px] min-h-[40px] justify-center rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
              isBookmarked ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title={isBookmarked ? 'Remove Bookmark' : 'Bookmark this Page'}
          >
            {isBookmarked ? <BookmarkCheck className="w-4 h-4 text-amber-400" /> : <Bookmark className="w-4 h-4" />}
          </button>

          <button
            id="reader-notes-btn"
            onClick={() => setShowNotesModal(true)}
            className="p-1.5 min-w-[40px] min-h-[40px] text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center gap-1 text-xs"
            title="Page Notes"
          >
            <FileText className="w-4 h-4 text-blue-400" />
            {pageNotes.length > 0 && (
              <span className="w-3.5 h-3.5 rounded-full bg-blue-500 text-[8px] font-bold flex items-center justify-center text-on-accent">
                {pageNotes.length}
              </span>
            )}
          </button>

          <button
            id="reader-highlights-btn"
            onClick={() => setShowHighlightsModal(true)}
            className="p-1.5 min-w-[40px] min-h-[40px] justify-center text-slate-400 hover:text-amber-300 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1 text-xs hidden sm:flex"
            title="My Highlights"
          >
            <Highlighter className="w-4 h-4 text-amber-400" />
          </button>

          {/* Distraction-Free Toggle */}
          <button
            id="toggle-distraction-free-btn"
            onClick={() => handleCanvasInteraction()}
            className={`p-1.5 min-w-[40px] min-h-[40px] justify-center sm:px-2 sm:py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
              isDistractionFree
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title={isDistractionFree ? "Restore Controls (or tap canvas)" : "Distraction-Free Mode (tap canvas)"}
          >
            {isDistractionFree ? (
              <>
                <Eye className="w-4 h-4 text-amber-400" />
                <span className="hidden lg:inline">Focus</span>
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4" />
                <span className="hidden lg:inline">Focus</span>
              </>
            )}
          </button>

          <button
            id="toggle-fullscreen-btn"
            onClick={handleToggleFullScreen}
            className={`p-1.5 min-w-[40px] min-h-[40px] justify-center sm:px-2 sm:py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              isFullScreen
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-md'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
            title={isFullScreen ? 'Exit Full Screen (Esc)' : 'Full Screen'}
          >
            {isFullScreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-slate-950" />
                <span className="hidden md:inline">Exit</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:inline">Full</span>
              </>
            )}
          </button>

          <button
            id="toggle-ai-assistant-btn"
            onClick={() => setShowAIPanel(!showAIPanel)}
            className={`px-2 sm:px-2.5 py-1 min-h-[40px] rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-sm ${
              showAIPanel
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'bg-slate-800 text-amber-400 border border-amber-500/40 hover:bg-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI</span>
          </button>

        </div>

      </header>

      {/* 2. READER BODY */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Resume reading toast banner */}
        {resumePrompt && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 border border-amber-500/50 text-amber-200 text-xs px-4 py-2 rounded-full shadow-2xl backdrop-blur-md flex items-center gap-3 animate-fadeIn">
            <span>Resumed reading at saved position: <strong>Page {resumePrompt.savedPage}</strong></span>
            <button
              onClick={() => {
                handlePageChange(1);
                setResumePrompt(null);
              }}
              className="text-amber-400 hover:text-white underline font-semibold text-[11px]"
            >
              Start at Page 1
            </button>
            <button
              onClick={() => setResumePrompt(null)}
              className="text-slate-400 hover:text-white p-0.5 rounded"
            >
              ✕
            </button>
          </div>
        )}
        
        {/* TOC Sidebar Drawer */}
        {showTOC && (
          <div className="reader-sidebar-panel w-72 bg-slate-900 border-r border-slate-800 z-20 flex flex-col h-full shadow-2xl absolute md:relative">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-amber-400" />
                <span>Table of Contents</span>
              </h3>
              <button onClick={() => setShowTOC(false)} className="text-slate-400 hover:text-white p-1">
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {(book.chapters || []).map((ch) => {
                const isCurrent = currentPageNum >= ch.startPage && currentPageNum <= ch.endPage;
                return (
                  <button
                    key={ch.id}
                    onClick={() => {
                      handlePageChange(ch.startPage);
                      setShowTOC(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl text-xs transition-all flex flex-col ${
                      isCurrent
                        ? 'bg-amber-500/15 border border-amber-500/30 text-amber-300 font-semibold'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span>{ch.title}</span>
                    <span className="text-[11px] text-slate-500 mt-1">Pages {ch.startPage} – {ch.endPage}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* CENTER: REAL PDF CANVAS VIEWER */}
        <PDFCanvasViewer
          bookId={bookKey}
          bookTitle={book.title}
          isSampleDemo={book.isSampleDemo}
          isTestFixture={book.isTestFixture}
          pdfUrl={book.pdfResource?.url || book.pdfUrl}
          currentPageNum={currentPageNum}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          onPageLoaded={(text, loadedPageNum, numPages) => {
            if (loadedPageNum === currentPageNum) {
              setExtractedPageText(text);
            }
            if (numPages && numPages !== totalPages) {
              setTotalPages(numPages);
            }
          }}
          onTextSelected={(text) => setSelectedText(text)}
          zoomLevel={zoomLevel}
          onZoomChange={(newZoom) => setZoomLevel(newZoom)}
          isFullScreen={isFullScreen}
          onToggleFullScreen={handleToggleFullScreen}
          onAskAIAboutHighlight={(text) => {
            setSelectedText(text);
            setShowAIPanel(true);
          }}
          onCanvasInteraction={handleCanvasInteraction}
          isDistractionFree={isDistractionFree}
        />

        {/* RIGHT: AI ASSISTANT PANEL */}
        {showAIPanel && (
          <div className="reader-sidebar-panel fixed inset-x-0 bottom-0 max-h-[70vh] md:max-h-full md:relative md:w-96 lg:w-[420px] md:h-full z-40 shadow-2xl flex flex-col bg-slate-950 border-t md:border-t-0 md:border-l border-slate-800 rounded-t-2xl md:rounded-none transition-all">
            <div className="md:hidden flex items-center justify-between p-2.5 bg-slate-900 border-b border-slate-800 rounded-t-2xl">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Assistant • Page {currentPageNum}</span>
              </div>
              <button
                onClick={() => setShowAIPanel(false)}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs text-slate-300 font-semibold"
              >
                Close ✕
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <AIBookAssistantPanel
                book={book}
                currentPageNum={currentPageNum}
                pageText={extractedPageText}
                selectedText={selectedText}
                currentLessonId={currentLessonId}
                currentLessonTitle={currentLessonTitle}
                onClearSelectedText={() => setSelectedText('')}
                onOpenCurriculumTopic={onOpenCurriculumTopic}
                onOpenCalculatorFormula={onOpenCalculatorFormula}
                onOpenWorkbenchPreset={onOpenWorkbenchPreset}
              />
            </div>
          </div>
        )}

        {/* DISTRACTION-FREE FLOATING RESTORE & BACK PILL */}
        {isDistractionFree && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-auto flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-full bg-slate-900/95 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-bold shadow-2xl border border-slate-700 backdrop-blur-md flex items-center gap-1.5 transition-all"
              title="Back to Library"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
              <span>Back</span>
            </button>
            <button
              onClick={() => handleCanvasInteraction()}
              className="px-3 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-amber-300 text-xs font-semibold shadow-2xl border border-amber-500/30 backdrop-blur-md flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95"
              title="Tap canvas or click here to restore controls"
            >
              <Eye className="w-3.5 h-3.5 text-amber-400" />
              <span>Page {currentPageNum} • Tap for controls</span>
            </button>
          </div>
        )}

      </div>

      {/* NOTES MODAL */}
      {showNotesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                <span>Notes for Page {currentPageNum}</span>
              </h3>
              <button onClick={() => setShowNotesModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            {selectedText && (
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-amber-300">
                <span className="font-semibold text-slate-400 block mb-1">Attached Excerpt:</span>
                "{selectedText}"
              </div>
            )}

            <textarea
              aria-label="Page note"
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              placeholder="Type your personal note or calculation observation..."
              rows={4}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />

            {/* Existing Notes */}
            {pageNotes.length > 0 && (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                <p className="text-xs font-semibold text-slate-400">Previous Notes:</p>
                {pageNotes.map((pn) => (
                  <div key={pn.id} className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs space-y-1.5">
                    {pn.quote && (
                      <div className="text-[11px] text-amber-300/90 italic border-l-2 border-amber-500/40 pl-2">
                        "{pn.quote}"
                      </div>
                    )}
                    <div className="text-slate-200">{pn.text}</div>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-[11px] text-slate-500">{new Date(pn.date).toLocaleDateString()}</span>
                      {onOpenMentorWithPrompt && (
                        <button
                          type="button"
                          onClick={() => {
                            const quotePart = pn.quote ? `\nHighlighted Quote: "${pn.quote}"` : '';
                            const prompt = `From "${book.title}" (Page ${pn.page}):${quotePart}\nMy Engineering Note: "${pn.text}"\n\nPlease explain the underlying electronics principles and help me analyze this.`;
                            setShowNotesModal(false);
                            onClose();
                            onOpenMentorWithPrompt(prompt);
                          }}
                          className="px-2 py-0.5 rounded bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-300 text-[11px] font-semibold flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Export to AI Mentor</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                onClick={() => setShowNotesModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              {onOpenMentorWithPrompt && (
                <button
                  type="button"
                  disabled={!newNoteText.trim() && !selectedText.trim()}
                  onClick={() => {
                    const trimmedDraft = newNoteText.trim();
                    if (trimmedDraft) {
                      onSaveNote(bookKey, currentPageNum, trimmedDraft, selectedText || undefined);
                      setNewNoteText('');
                    }
                    const quotePart = selectedText.trim()
                      ? `\nHighlighted Quote: "${selectedText.trim()}"`
                      : '';
                    const notePart = trimmedDraft ? `\nMy Engineering Note: "${trimmedDraft}"` : '';
                    const prompt = `From "${book.title}" (Page ${currentPageNum}):${quotePart}${notePart}\n\nPlease explain the underlying electronics principles and help me analyze this.`;
                    setShowNotesModal(false);
                    onClose();
                    onOpenMentorWithPrompt(prompt);
                  }}
                  className="px-4 py-2 min-h-[40px] rounded-xl bg-indigo-600 hover:bg-indigo-500 text-on-accent text-xs font-bold disabled:opacity-40 flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Export to AI Mentor</span>
                </button>
              )}
              <button
                onClick={handleAddNote}
                disabled={!newNoteText.trim()}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold disabled:opacity-40"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HIGHLIGHTS MANAGEMENT MODAL */}
      <BookHighlightsModal
        isOpen={showHighlightsModal}
        onClose={() => setShowHighlightsModal(false)}
        bookId={bookKey}
        bookTitle={book.title}
        onNavigateToPage={(pageNum) => {
          handlePageChange(pageNum);
          setShowHighlightsModal(false);
        }}
        onAskAIAboutHighlight={(text) => {
          setSelectedText(text);
          setShowHighlightsModal(false);
          setShowAIPanel(true);
        }}
      />

      {/* READER SETTINGS MODAL */}
      <ReaderSettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />

      </div>
    </BookReaderProvider>
  );
};
