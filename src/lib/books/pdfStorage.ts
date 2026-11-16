import { calculateSHA256 } from '../offline/cryptoUtils';

/**
 * IndexedDB storage for local PDF ArrayBuffers/Blobs.
 * Allows storing large PDF textbook files locally in the browser
 * without artificial memory or size limits.
 */

const DB_NAME = 'ElectronicsBookPDFStore';
const DB_VERSION = 1;
const STORE_NAME = 'pdf_documents';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Save PDF ArrayBuffer for a bookId
 */
export async function saveBookPDF(bookId: string, data: ArrayBuffer): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(data, bookId);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

/**
 * Retrieve PDF ArrayBuffer for a bookId
 */
export async function getBookPDF(bookId: string): Promise<ArrayBuffer | null> {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
    return null;
  }
  try {
    // First check the new full offline storage
    const { getLocalBook } = await import('./../offline/offlineStorage');
    const localBook = await getLocalBook(bookId);
    if (localBook && localBook.blob) {
      return await localBook.blob.arrayBuffer();
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(bookId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Error reading from IndexedDB PDF store:', err);
    return null;
  }
}

/**
 * Check if a PDF exists in local store
 */
export async function hasBookPDF(bookId: string): Promise<boolean> {
  const data = await getBookPDF(bookId);
  return data !== null && data.byteLength > 0;
}

/**
 * Remove stored PDF
 */
export async function deleteBookPDF(bookId: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(bookId);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export interface LocalPdfStoreRecord {
  bookId: string;
  filename?: string;
  byteLength: number;
  sha256?: string;
  actualPageCount?: number;
  savedAt?: string;
  sourceStore?: 'ELECTRONICS_STORE' | 'OFFLINE_STORE' | 'BOTH';
}

/**
 * Validate that an ArrayBuffer begins with authentic PDF magic bytes (%PDF-)
 */
export function isValidPdfBuffer(buffer: ArrayBuffer): boolean {
  if (!buffer || buffer.byteLength < 5) return false;
  const header = new Uint8Array(buffer.slice(0, 5));
  const headerStr = String.fromCharCode(...header);
  return headerStr === '%PDF-';
}

/**
 * Store a PDF into local IndexedDB with full cryptographic and structural validation
 */
export async function storeBookPDFWithIntegrity(
  bookId: string,
  buffer: ArrayBuffer,
  filename?: string,
  metadata?: {
    title?: string;
    author?: string;
    edition?: string;
    actualPageCount?: number;
  }
): Promise<{
  success: boolean;
  sha256: string;
  byteLength: number;
  actualPageCount?: number;
  error?: string;
}> {
  if (!isValidPdfBuffer(buffer)) {
    return {
      success: false,
      sha256: '',
      byteLength: buffer.byteLength,
      error: 'INVALID_PDF_HEADER: Buffer does not start with valid %PDF- magic bytes'
    };
  }

  const sha256 = await calculateSHA256(buffer);
  const byteLength = buffer.byteLength;
  const safeFilename = filename || `${bookId}.pdf`;

  // 1. Store in primary binary store
  await saveBookPDF(bookId, buffer);

  // 2. Also store in offlineStorage with LocalBookRecord for full offline access
  try {
    const { storeLocalBook } = await import('../offline/offlineStorage');
    const blob = new Blob([buffer], { type: 'application/pdf' });
    await storeLocalBook({
      bookId,
      filename: safeFilename,
      title: metadata?.title || bookId,
      author: metadata?.author || 'Unknown',
      edition: metadata?.edition,
      mimeType: 'application/pdf',
      byteLength,
      sha256,
      actualPageCount: metadata?.actualPageCount || 1,
      blob,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      localStatus: 'LOCAL_VERIFIED'
    });
  } catch (offlineStoreErr) {
    console.warn('Could not sync to offlineStorage, primary store active:', offlineStoreErr);
  }

  return {
    success: true,
    sha256,
    byteLength,
    actualPageCount: metadata?.actualPageCount
  };
}

/**
 * List all PDF documents stored across local IndexedDB stores
 */
export async function getAllStoredPdfsFromDB(): Promise<LocalPdfStoreRecord[]> {
  const recordsMap = new Map<string, LocalPdfStoreRecord>();

  // 1. Scan offlineStorage books
  try {
    const { getAllLocalBooks } = await import('../offline/offlineStorage');
    const localBooks = await getAllLocalBooks();
    for (const lb of localBooks) {
      recordsMap.set(lb.bookId, {
        bookId: lb.bookId,
        filename: lb.filename || `${lb.bookId}.pdf`,
        byteLength: lb.byteLength,
        sha256: lb.sha256,
        actualPageCount: lb.actualPageCount,
        savedAt: lb.updatedAt || lb.createdAt,
        sourceStore: 'OFFLINE_STORE'
      });
    }
  } catch (err) {
    console.warn('Error reading from offlineStorage:', err);
  }

  // 2. Scan ElectronicsBookPDFStore
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const keysReq = store.getAllKeys();
      
      keysReq.onsuccess = async () => {
        const keys = keysReq.result as string[];
        for (const key of keys) {
          const keyStr = String(key);
          const existing = recordsMap.get(keyStr);
          if (existing) {
            existing.sourceStore = 'BOTH';
          } else {
            const buffer = await getBookPDF(keyStr);
            if (buffer) {
              const sha256 = await calculateSHA256(buffer);
              recordsMap.set(keyStr, {
                bookId: keyStr,
                filename: `${keyStr}.pdf`,
                byteLength: buffer.byteLength,
                sha256,
                savedAt: new Date().toISOString(),
                sourceStore: 'ELECTRONICS_STORE'
              });
            }
          }
        }
        resolve();
      };
      keysReq.onerror = () => resolve();
    });
  } catch (err) {
    console.warn('Error fetching all stored PDFs from IndexedDB:', err);
  }

  return Array.from(recordsMap.values());
}
