import { idbGet, idbPut, idbDelete, idbGetAll, STORES } from './idb';

export interface OfflineNote {
  id: string;
  bookId?: string;
  pageNumber?: number;
  lessonId?: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface OfflineBookmark {
  id: string; // `${bookId}_${pageNumber}`
  bookId: string;
  pageNumber: number;
  title: string;
  createdAt: string;
}

export async function storeNote(note: OfflineNote): Promise<void> {
  await idbPut(STORES.NOTES, note);
}

export async function getNote(id: string): Promise<OfflineNote | null> {
  return await idbGet<OfflineNote>(STORES.NOTES, id);
}

export async function getAllNotes(): Promise<OfflineNote[]> {
  return await idbGetAll<OfflineNote>(STORES.NOTES);
}

export async function deleteNote(id: string): Promise<void> {
  await idbDelete(STORES.NOTES, id);
}

export async function storeBookmark(bookmark: OfflineBookmark): Promise<void> {
  await idbPut(STORES.BOOKMARKS, bookmark);
}

export async function getBookmark(id: string): Promise<OfflineBookmark | null> {
  return await idbGet<OfflineBookmark>(STORES.BOOKMARKS, id);
}

export async function getAllBookmarks(): Promise<OfflineBookmark[]> {
  return await idbGetAll<OfflineBookmark>(STORES.BOOKMARKS);
}

export async function deleteBookmark(id: string): Promise<void> {
  await idbDelete(STORES.BOOKMARKS, id);
}

// Simple wrapper for Progress events
export interface OfflineProgressEvent {
  id: string; // event ID
  type: 'LESSON_STARTED' | 'LESSON_COMPLETED' | 'MASTERY_CHECK' | 'PRACTICE_ANSWER';
  lessonId: string;
  timestamp: string;
  data?: any;
}

export async function storeProgressEvent(event: OfflineProgressEvent): Promise<void> {
  await idbPut(STORES.PROGRESS, event);
}

export async function getAllProgressEvents(): Promise<OfflineProgressEvent[]> {
  return await idbGetAll<OfflineProgressEvent>(STORES.PROGRESS);
}
