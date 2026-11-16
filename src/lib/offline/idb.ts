// src/lib/offline/idb.ts

const DB_NAME = 'eem_offline_db';
const DB_VERSION = 2;

export const STORES = {
  BOOKS: 'books', // Store for Book PDFs (binary blobs) and metadata
  PAGE_TEXTS: 'page_texts', // Extracted page text (bookId_pageNumber)
  LESSON_CACHE: 'lesson_cache', // Cached lessons
  NOTES: 'notes', // User notes
  BOOKMARKS: 'bookmarks', // User bookmarks
  HIGHLIGHTS: 'highlights', // User persistent highlights
  READER_SETTINGS: 'reader_settings', // Reader preferences & reading position
  PROGRESS: 'progress', // Curriculum progress
  SEARCH_INDEX: 'search_index' // Local text search index
};

let dbPromise: Promise<IDBDatabase> | null = null;

export function getDB(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB is not supported in this environment'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('Failed to open IndexedDB:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      // Create Object Stores
      if (!db.objectStoreNames.contains(STORES.BOOKS)) {
        db.createObjectStore(STORES.BOOKS, { keyPath: 'bookId' });
      }
      if (!db.objectStoreNames.contains(STORES.PAGE_TEXTS)) {
        db.createObjectStore(STORES.PAGE_TEXTS, { keyPath: 'id' }); // id = bookId + '_' + pageNumber
      }
      if (!db.objectStoreNames.contains(STORES.LESSON_CACHE)) {
        db.createObjectStore(STORES.LESSON_CACHE, { keyPath: 'id' }); // id = lessonId + depth
      }
      if (!db.objectStoreNames.contains(STORES.NOTES)) {
        const notesStore = db.createObjectStore(STORES.NOTES, { keyPath: 'id' });
        notesStore.createIndex('bookId', 'bookId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.BOOKMARKS)) {
        const bookmarksStore = db.createObjectStore(STORES.BOOKMARKS, { keyPath: 'id' });
        bookmarksStore.createIndex('bookId', 'bookId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.PROGRESS)) {
        db.createObjectStore(STORES.PROGRESS, { keyPath: 'id' }); // e.g., 'mastered_lessons'
      }
      if (!db.objectStoreNames.contains(STORES.SEARCH_INDEX)) {
        const searchStore = db.createObjectStore(STORES.SEARCH_INDEX, { keyPath: 'id' });
        searchStore.createIndex('bookId', 'bookId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.HIGHLIGHTS)) {
        const highlightStore = db.createObjectStore(STORES.HIGHLIGHTS, { keyPath: 'id' });
        highlightStore.createIndex('bookId', 'bookId', { unique: false });
        highlightStore.createIndex('bookId_page', ['bookId', 'pageNumber'], { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.READER_SETTINGS)) {
        db.createObjectStore(STORES.READER_SETTINGS, { keyPath: 'id' });
      }
    };
  });

  return dbPromise;
}

export async function idbGet<T>(storeName: string, key: string): Promise<T | null> {
  if (typeof indexedDB === 'undefined') return null;
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(key);
    
    request.onsuccess = () => resolve(request.result as T || null);
    request.onerror = () => reject(request.error);
  });
}

export async function idbPut<T>(storeName: string, item: T): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(item);
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function idbDelete(storeName: string, key: string): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(key);
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function idbGetAll<T>(storeName: string): Promise<T[]> {
  if (typeof indexedDB === 'undefined') return [];
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();
    
    request.onsuccess = () => resolve(request.result as T[]);
    request.onerror = () => reject(request.error);
  });
}

export async function idbClear(storeName: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
