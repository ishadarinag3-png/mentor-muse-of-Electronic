/**
 * Real Large PDF Upload Service (0 MB through 100 MB)
 * Supports binary streaming upload, progress reporting, cancellation,
 * >100 MB explicit rejection, and Gemini File Search store verification.
 */

import { saveBookPDF } from './pdfStorage';
import { BookMetadata } from './types';

export const MAX_PDF_SIZE_BYTES = 100 * 1024 * 1024; // Exactly 100 MB boundary (104,857,600 bytes)

export interface UploadProgressInfo {
  loadedBytes: number;
  totalBytes: number;
  percent: number;
  stage: 'SAVING_LOCAL' | 'UPLOADING_SERVER' | 'INDEXING_RAG' | 'COMPLETE' | 'FAILED';
}

export interface UploadResult {
  success: boolean;
  bookId: string;
  filename: string;
  fileSizeBytes: number;
  sha256?: string;
  pdfStatus: 'AVAILABLE' | 'UNAVAILABLE';
  ragStatus: 'VERIFIED' | 'UNAVAILABLE';
  error?: string;
  code?: string;
}

/**
 * Perform real binary upload for large PDF files (up to 100 MB)
 */
export async function uploadLargeBookPdf(
  bookId: string,
  file: File,
  onProgress?: (progress: UploadProgressInfo) => void,
  signal?: AbortSignal
): Promise<UploadResult> {
  // 1. Explicit Size Check: Files > 100 MB MUST be rejected
  if (file.size > MAX_PDF_SIZE_BYTES) {
    const errorObj = {
      success: false,
      bookId,
      filename: file.name,
      fileSizeBytes: file.size,
      pdfStatus: 'UNAVAILABLE' as const,
      ragStatus: 'UNAVAILABLE' as const,
      code: 'FILE_TOO_LARGE',
      error: `FILE_TOO_LARGE: File size (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds maximum allowed limit of 100 MB.`
    };
    if (onProgress) {
      onProgress({
        loadedBytes: 0,
        totalBytes: file.size,
        percent: 0,
        stage: 'FAILED'
      });
    }
    return errorObj;
  }

  // 2. Local IndexedDB Save for instant Canvas Rendering
  if (onProgress) {
    onProgress({
      loadedBytes: 0,
      totalBytes: file.size,
      percent: 10,
      stage: 'SAVING_LOCAL'
    });
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    await saveBookPDF(bookId, arrayBuffer);
  } catch (idbErr: any) {
    console.warn('IndexedDB local storage warning:', idbErr);
  }

  if (signal?.aborted) {
    return {
      success: false,
      bookId,
      filename: file.name,
      fileSizeBytes: file.size,
      pdfStatus: 'AVAILABLE',
      ragStatus: 'UNAVAILABLE',
      code: 'UPLOAD_CANCELLED',
      error: 'Upload cancelled by user'
    };
  }

  // 3. Binary Streaming Upload to Server Endpoint
  if (onProgress) {
    onProgress({
      loadedBytes: 0,
      totalBytes: file.size,
      percent: 20,
      stage: 'UPLOADING_SERVER'
    });
  }

  return new Promise<UploadResult>((resolve) => {
    const xhr = new XMLHttpRequest();
    const safeFilename = `${bookId.replace(/[^a-zA-Z0-9._-]/g, '_')}.pdf`;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.min(90, Math.round(20 + (event.loaded / event.total) * 70));
        onProgress({
          loadedBytes: event.loaded,
          totalBytes: event.total,
          percent,
          stage: 'UPLOADING_SERVER'
        });
      }
    };

    xhr.onload = () => {
      try {
        if (xhr.status >= 200 && xhr.status < 300) {
          const res = JSON.parse(xhr.responseText);
          if (res.success) {
            const ragVerified = res.document?.ragStatus === 'VERIFIED';
            if (onProgress) {
              onProgress({
                loadedBytes: file.size,
                totalBytes: file.size,
                percent: 100,
                stage: 'COMPLETE'
              });
            }
            resolve({
              success: true,
              bookId,
              filename: safeFilename,
              fileSizeBytes: file.size,
              sha256: res.document?.sha256,
              pdfStatus: 'AVAILABLE',
              ragStatus: ragVerified ? 'VERIFIED' : 'UNAVAILABLE'
            });
            return;
          } else {
            resolve({
              success: false,
              bookId,
              filename: safeFilename,
              fileSizeBytes: file.size,
              pdfStatus: 'AVAILABLE',
              ragStatus: 'UNAVAILABLE',
              code: res.code || 'UPLOAD_FAILED',
              error: res.message || 'Upload server error'
            });
            return;
          }
        } else {
          let errData: any = {};
          try {
            errData = JSON.parse(xhr.responseText);
          } catch (_) {}

          resolve({
            success: false,
            bookId,
            filename: safeFilename,
            fileSizeBytes: file.size,
            pdfStatus: 'UNAVAILABLE',
            ragStatus: 'UNAVAILABLE',
            code: errData.code || (xhr.status === 413 ? 'FILE_TOO_LARGE' : 'HTTP_ERROR'),
            error: errData.message || `Server returned status ${xhr.status}`
          });
        }
      } catch (e: any) {
        resolve({
          success: false,
          bookId,
          filename: safeFilename,
          fileSizeBytes: file.size,
          pdfStatus: 'AVAILABLE',
          ragStatus: 'UNAVAILABLE',
          code: 'PARSE_ERROR',
          error: e.message
        });
      }
    };

    xhr.onerror = () => {
      resolve({
        success: false,
        bookId,
        filename: safeFilename,
        fileSizeBytes: file.size,
        pdfStatus: 'AVAILABLE',
        ragStatus: 'UNAVAILABLE',
        code: 'NETWORK_ERROR',
        error: 'Network connection failed during binary upload'
      });
    };

    xhr.onabort = () => {
      resolve({
        success: false,
        bookId,
        filename: safeFilename,
        fileSizeBytes: file.size,
        pdfStatus: 'AVAILABLE',
        ragStatus: 'UNAVAILABLE',
        code: 'UPLOAD_CANCELLED',
        error: 'Upload cancelled'
      });
    };

    if (signal) {
      signal.addEventListener('abort', () => xhr.abort());
    }

    xhr.open('POST', '/api/books/upload-stream');
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.setRequestHeader('x-filename', safeFilename);
    xhr.setRequestHeader('x-book-id', bookId);
    xhr.setRequestHeader('x-file-size', String(file.size));
    xhr.send(file);
  });
}
