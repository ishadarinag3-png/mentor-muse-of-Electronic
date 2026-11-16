import { idbGet, idbPut, idbDelete, idbGetAll, STORES } from './idb';
import { BookRecord } from '../books/types';

export interface LocalBookRecord {
  bookId: string;
  filename: string;
  title: string;
  author: string;
  edition?: string;
  mimeType: string;
  byteLength: number;
  sha256: string;
  actualPageCount: number;
  blob: Blob;
  createdAt: string;
  updatedAt: string;
  localStatus: 'LOCAL_VERIFIED' | 'LOCAL_COPY_CORRUPTED' | 'DOWNLOAD_INTERRUPTED' | 'UNVERIFIED';
}

export interface LocalPageText {
  id: string; // `${bookId}_${pageNumber}`
  bookId: string;
  pageNumber: number;
  text: string;
  characterCount: number;
  extractionStatus: 'PAGE_TEXT_AVAILABLE' | 'PAGE_TEXT_UNAVAILABLE';
}

export interface SearchIndexEntry {
  id: string; // `${bookId}_${pageNumber}`
  bookId: string;
  pageNumber: number;
  normalizedText: string;
  tokens: string[];
}

export async function storeLocalBook(record: LocalBookRecord): Promise<void> {
  await idbPut(STORES.BOOKS, record);
}

export async function getLocalBook(bookId: string): Promise<LocalBookRecord | null> {
  return await idbGet<LocalBookRecord>(STORES.BOOKS, bookId);
}

export async function getAllLocalBooks(): Promise<LocalBookRecord[]> {
  return await idbGetAll<LocalBookRecord>(STORES.BOOKS);
}

export async function deleteLocalBook(bookId: string): Promise<void> {
  await idbDelete(STORES.BOOKS, bookId);
  // Also remove all page texts and search indices for this book
  const pages = await idbGetAll<LocalPageText>(STORES.PAGE_TEXTS);
  for (const page of pages) {
    if (page.bookId === bookId) {
      await idbDelete(STORES.PAGE_TEXTS, page.id);
    }
  }
  const searchEntries = await idbGetAll<SearchIndexEntry>(STORES.SEARCH_INDEX);
  for (const entry of searchEntries) {
    if (entry.bookId === bookId) {
      await idbDelete(STORES.SEARCH_INDEX, entry.id);
    }
  }
}

export async function storePageText(page: LocalPageText): Promise<void> {
  await idbPut(STORES.PAGE_TEXTS, page);
}

export async function getPageText(bookId: string, pageNumber: number): Promise<LocalPageText | null> {
  return await idbGet<LocalPageText>(STORES.PAGE_TEXTS, `${bookId}_${pageNumber}`);
}

export async function storeSearchIndex(entry: SearchIndexEntry): Promise<void> {
  await idbPut(STORES.SEARCH_INDEX, entry);
}

export async function searchLocalBooks(query: string, bookIdFilter?: string): Promise<{ bookId: string; pageNumber: number; snippet: string }[]> {
  const entries = await idbGetAll<SearchIndexEntry>(STORES.SEARCH_INDEX);
  const normalizedQuery = query.toLowerCase();
  const results = [];

  for (const entry of entries) {
    if (bookIdFilter && entry.bookId !== bookIdFilter) continue;
    
    if (entry.normalizedText.includes(normalizedQuery)) {
      const idx = entry.normalizedText.indexOf(normalizedQuery);
      const start = Math.max(0, idx - 40);
      const end = Math.min(entry.normalizedText.length, idx + query.length + 40);
      const snippet = '...' + entry.normalizedText.substring(start, end).replace(/\n/g, ' ') + '...';
      
      results.push({
        bookId: entry.bookId,
        pageNumber: entry.pageNumber,
        snippet
      });
    }
  }
  
  return results.slice(0, 50); // limit to top 50
}
