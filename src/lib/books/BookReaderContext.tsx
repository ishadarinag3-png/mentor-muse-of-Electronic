import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { BookRecord, RAGVerificationState } from './types';
import { getBookTruthReport } from './sourceTruthLayer';

export interface BookReaderContextState {
  bookId: string;
  documentId: string;
  fileSearchStoreId: string | null;
  canonicalTitle: string;
  author: string;
  edition: string;
  pdfResourceIdentity: string | null;
  localResourceIdentity: string | null;
  actualPageNumber: number;
  actualPageCount: number;
  catalogPageCount: number;
  hasPageCountMismatch: boolean;
  pageText: string | null;
  selectedText: string | null;
  readerStatus: string;
  pdfStatus: string;
  ragStatus: string;
  ragRetrievalStatus: RAGVerificationState;
  readerContextVersion: number;
  computedSha256: string | null;
  hasIdentityMismatch: boolean;
  currentLessonId?: string;
  currentLessonTitle?: string;
}

interface BookReaderContextValue extends BookReaderContextState {
  setPageNumber: (page: number) => void;
  setActualPageCount: (count: number) => void;
  setPageText: (text: string | null) => void;
  setSelectedText: (text: string | null) => void;
  setComputedSha256: (sha: string | null, isMismatch?: boolean) => void;
  clearPageContext: () => void;
  incrementVersion: () => number;
}

const BookReaderContext = createContext<BookReaderContextValue | null>(null);

interface BookReaderProviderProps {
  book: BookRecord;
  initialPageNumber?: number;
  currentLessonId?: string;
  currentLessonTitle?: string;
  children: React.ReactNode;
}

export const BookReaderProvider: React.FC<BookReaderProviderProps> = ({
  book,
  initialPageNumber = 1,
  currentLessonId,
  currentLessonTitle,
  children
}) => {
  const truthReport = getBookTruthReport(book.bookId || book.id || '');

  const [actualPageNumber, setActualPageNumberState] = useState<number>(initialPageNumber);
  const [actualPageCount, setActualPageCountState] = useState<number>(book.totalPages || 1);
  const [pageText, setPageTextState] = useState<string | null>(null);
  const [selectedText, setSelectedTextState] = useState<string | null>(null);
  const [readerContextVersion, setReaderContextVersion] = useState<number>(1);
  const [computedSha256, setComputedSha256State] = useState<string | null>(null);
  const [hasIdentityMismatch, setHasIdentityMismatch] = useState<boolean>(false);

  useEffect(() => {
    setActualPageNumberState(initialPageNumber);
  }, [initialPageNumber]);

  const catalogPageCount = book.totalPages || 0;
  const hasPageCountMismatch = actualPageCount > 0 && catalogPageCount > 0 && actualPageCount !== catalogPageCount;

  const setPageNumber = useCallback((newPage: number) => {
    setReaderContextVersion(v => v + 1);
    setActualPageNumberState(newPage);
    // Clear page context when switching pages
    setPageTextState(null);
    setSelectedTextState(null);
  }, []);

  const setActualPageCount = useCallback((count: number) => {
    if (count > 0) {
      setActualPageCountState(count);
    }
  }, []);

  const setPageText = useCallback((text: string | null) => {
    setPageTextState(text && text.trim().length > 0 ? text.trim() : null);
  }, []);

  const setSelectedText = useCallback((text: string | null) => {
    setSelectedTextState(text && text.trim().length > 0 ? text.trim() : null);
  }, []);

  const setComputedSha256 = useCallback((sha: string | null, isMismatch: boolean = false) => {
    setComputedSha256State(sha);
    setHasIdentityMismatch(isMismatch);
  }, []);

  const clearPageContext = useCallback(() => {
    setPageTextState(null);
    setSelectedTextState(null);
  }, []);

  const incrementVersion = useCallback(() => {
    setReaderContextVersion(v => v + 1);
    return readerContextVersion + 1;
  }, [readerContextVersion]);

  const value = useMemo<BookReaderContextValue>(() => ({
    bookId: book.bookId || book.id || '',
    documentId: book.storageIdentifier || book.documentId || '',
    fileSearchStoreId: book.remoteFileSearchStoreId || book.fileSearchStoreId || null,
    canonicalTitle: book.title,
    author: book.author || 'Unknown Author',
    edition: book.edition || '1st Edition',
    pdfResourceIdentity: book.pdfResource?.url || book.pdfUrl || null,
    localResourceIdentity: book.localBookId || book.bookId || null,
    actualPageNumber,
    actualPageCount,
    catalogPageCount,
    hasPageCountMismatch,
    pageText,
    selectedText,
    readerStatus: truthReport.readerStatus,
    pdfStatus: hasIdentityMismatch ? 'CORRUPT' : truthReport.pdfStatus,
    ragStatus: truthReport.ragStatus,
    ragRetrievalStatus: book.ragVerificationState || 'NOT_CONFIGURED',
    readerContextVersion,
    computedSha256,
    hasIdentityMismatch,
    currentLessonId,
    currentLessonTitle,
    setPageNumber,
    setActualPageCount,
    setPageText,
    setSelectedText,
    setComputedSha256,
    clearPageContext,
    incrementVersion
  }), [
    book,
    truthReport,
    actualPageNumber,
    actualPageCount,
    catalogPageCount,
    hasPageCountMismatch,
    pageText,
    selectedText,
    readerContextVersion,
    computedSha256,
    hasIdentityMismatch,
    currentLessonId,
    currentLessonTitle,
    setPageNumber,
    setActualPageCount,
    setPageText,
    setSelectedText,
    setComputedSha256,
    clearPageContext,
    incrementVersion
  ]);

  return (
    <BookReaderContext.Provider value={value}>
      {children}
    </BookReaderContext.Provider>
  );
};

export function useBookReaderContext(): BookReaderContextValue {
  const ctx = useContext(BookReaderContext);
  if (!ctx) {
    throw new Error('useBookReaderContext must be used within a BookReaderProvider');
  }
  return ctx;
}
