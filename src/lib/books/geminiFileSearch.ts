/**
 * Gemini File Search Service Foundation
 * Handles server-side File Search store lifecycle, resumable upload,
 * status checks, and retrieval verification.
 * 
 * CRITICAL: GEMINI_API_KEY is never exposed to the client.
 */

import { RAGVerificationState, EvidenceItem, RealDocumentIdentity } from './types';

export interface FileSearchStoreInfo {
  storeId: string;
  storeName: string;
  displayName: string;
  createTime?: string;
  updateTime?: string;
}

export interface FileSearchUploadResult {
  success: boolean;
  documentName?: string;
  storeName?: string;
  state?: string;
  error?: string;
}

export interface FileSearchRetrievalResult {
  success: boolean;
  query: string;
  storeName: string;
  groundedContent?: string;
  evidenceItems: EvidenceItem[];
  rawGroundingMetadata?: any;
  error?: string;
}

export interface BookRAGServerStatus {
  bookId: string;
  verificationState: RAGVerificationState;
  fileSearchStoreId: string | null;
  remoteDocumentId: string | null;
  filename: string | null;
  fileSizeBytes: number;
  sha256: string | null;
  actualPageCount: number | null;
  lastRetrievalVerificationAt: string | null;
  isVerified: boolean;
  isTestFixture: boolean;
  message: string;
}

/**
 * Client-side helper: Fetch server-verified RAG status for a book
 */
export async function fetchBookRAGStatus(bookId: string): Promise<BookRAGServerStatus> {
  try {
    const res = await fetch(`/api/books/${encodeURIComponent(bookId)}/status`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }
    const data = await res.json();
    return data;
  } catch (err: any) {
    return {
      bookId,
      verificationState: 'ERROR',
      fileSearchStoreId: null,
      remoteDocumentId: null,
      filename: null,
      fileSizeBytes: 0,
      sha256: null,
      actualPageCount: null,
      lastRetrievalVerificationAt: null,
      isVerified: false,
      isTestFixture: false,
      message: err.message || 'Failed to query book status'
    };
  }
}

/**
 * Client-side helper: Execute an active retrieval test against Gemini File Search store
 */
export async function executeBookRetrievalTest(
  bookId: string,
  testQuery: string = 'What are the main technical concepts in this document?'
): Promise<FileSearchRetrievalResult> {
  try {
    const res = await fetch(`/api/books/${encodeURIComponent(bookId)}/retrieval-test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: testQuery })
    });
    const data = await res.json();
    return data;
  } catch (err: any) {
    return {
      success: false,
      query: testQuery,
      storeName: '',
      evidenceItems: [],
      error: err.message || 'Network error executing retrieval test'
    };
  }
}
