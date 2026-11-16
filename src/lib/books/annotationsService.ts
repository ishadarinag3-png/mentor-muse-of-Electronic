import { idbGet, idbPut, idbDelete, idbGetAll, STORES } from '../offline/idb';
import { BookHighlight, BookBookmark, ReaderSettings, HighlightColor } from './types';

const SETTINGS_KEY = 'global_reader_settings';

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  readingMode: 'page',
  pageDisplay: 'fit-width',
  defaultZoom: 1.0,
  theme: 'system',
  aiPanelDefaultOpen: false,
  defaultHighlightColor: 'yellow',
  autoHideToolbar: false,
  showPageControls: true
};

// ==================== HIGHLIGHTS ====================

export async function saveHighlight(highlight: BookHighlight): Promise<void> {
  await idbPut<BookHighlight>(STORES.HIGHLIGHTS, highlight);
}

export async function getHighlightsForBook(bookId: string): Promise<BookHighlight[]> {
  const all = await idbGetAll<BookHighlight>(STORES.HIGHLIGHTS);
  return all
    .filter((h: BookHighlight) => h.bookId === bookId)
    .sort((a: BookHighlight, b: BookHighlight) => a.pageNumber - b.pageNumber || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getHighlightsForPage(bookId: string, pageNumber: number): Promise<BookHighlight[]> {
  const bookHighlights = await getHighlightsForBook(bookId);
  return bookHighlights.filter((h: BookHighlight) => h.pageNumber === pageNumber);
}

export async function updateHighlightColor(id: string, color: HighlightColor): Promise<void> {
  const existing = await idbGet<BookHighlight>(STORES.HIGHLIGHTS, id);
  if (existing) {
    existing.color = color;
    existing.updatedAt = new Date().toISOString();
    await idbPut<BookHighlight>(STORES.HIGHLIGHTS, existing);
  }
}

export async function deleteHighlight(id: string): Promise<void> {
  await idbDelete(STORES.HIGHLIGHTS, id);
}

export async function getAllHighlights(): Promise<BookHighlight[]> {
  return await idbGetAll<BookHighlight>(STORES.HIGHLIGHTS);
}

// ==================== BOOKMARKS ====================

export async function saveBookmark(bookmark: BookBookmark): Promise<void> {
  await idbPut<BookBookmark>(STORES.BOOKMARKS, bookmark);
}

export async function getBookmarksForBook(bookId: string): Promise<BookBookmark[]> {
  const all = await idbGetAll<BookBookmark>(STORES.BOOKMARKS);
  return all
    .filter((b: BookBookmark) => b.bookId === bookId)
    .sort((a: BookBookmark, b: BookBookmark) => a.pageNumber - b.pageNumber);
}

export async function deleteBookmark(id: string): Promise<void> {
  await idbDelete(STORES.BOOKMARKS, id);
}

export async function getAllBookmarks(): Promise<BookBookmark[]> {
  return await idbGetAll<BookBookmark>(STORES.BOOKMARKS);
}

export async function toggleBookmark(bookId: string, pageNumber: number, note?: string): Promise<boolean> {
  const bookmarks = await getBookmarksForBook(bookId);
  const existing = bookmarks.find((b: BookBookmark) => b.pageNumber === pageNumber);
  if (existing) {
    await deleteBookmark(existing.id);
    return false; // Removed
  } else {
    const newBookmark: BookBookmark = {
      id: `bm_${bookId}_${pageNumber}_${Date.now()}`,
      bookId,
      pageNumber,
      note,
      createdAt: new Date().toISOString()
    };
    await saveBookmark(newBookmark);
    return true; // Added
  }
}

// ==================== READER SETTINGS & LAST READ ====================

export async function getReaderSettings(): Promise<ReaderSettings> {
  try {
    const saved = await idbGet<{ id: string; settings: ReaderSettings }>(STORES.READER_SETTINGS, SETTINGS_KEY);
    if (saved && saved.settings) {
      return { ...DEFAULT_READER_SETTINGS, ...saved.settings };
    }
  } catch (err) {
    console.warn('Failed to load reader settings from IDB:', err);
  }
  return DEFAULT_READER_SETTINGS;
}

export async function saveReaderSettings(settings: Partial<ReaderSettings>): Promise<ReaderSettings> {
  const current = await getReaderSettings();
  const updated: ReaderSettings = { ...current, ...settings };
  try {
    await idbPut<{ id: string; settings: ReaderSettings }>(STORES.READER_SETTINGS, { id: SETTINGS_KEY, settings: updated });
  } catch (err) {
    console.warn('Failed to save reader settings to IDB:', err);
  }
  return updated;
}

export async function getLastReadPage(bookId: string): Promise<number> {
  try {
    const res = await idbGet<{ id: string; pageNumber: number }>(STORES.READER_SETTINGS, `last_page_${bookId}`);
    return res ? res.pageNumber : 1;
  } catch {
    return 1;
  }
}

export async function saveLastReadPage(bookId: string, pageNumber: number): Promise<void> {
  try {
    await idbPut<{ id: string; pageNumber: number }>(STORES.READER_SETTINGS, { id: `last_page_${bookId}`, pageNumber });
  } catch (err) {
    console.warn('Failed to save last read page:', err);
  }
}
