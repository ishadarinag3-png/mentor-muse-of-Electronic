import { BookRecord } from '../../lib/books/types';
import { BOOKS_LIBRARY } from '../../lib/books/libraryData';
import { getAllBookmarks } from '../../lib/books/annotationsService';
import { getAllHighlights } from '../../lib/books/annotationsService';
import { getAllNotes } from '../../lib/offline/offlineUserData';

export interface CompiledLearningFootprint {
  metadata: {
    exportDate: string;
    appName: string;
    appVersion: string;
    totalNotes: number;
    totalBookmarks: number;
    totalHighlights: number;
    completedLessonsCount: number;
    activeLessonContext?: {
      id: string;
      title: string;
      moduleTitle: string;
    };
  };
  learningSummary: {
    totalBooksReferenced: number;
    booksWithActivity: string[];
    completedLessonIds: string[];
  };
  notesByBook: Record<
    string,
    {
      bookTitle: string;
      author: string;
      notes: {
        id: string;
        page: number;
        text: string;
        date: string;
        quote?: string;
        source: 'LOCAL_STORAGE' | 'INDEXED_DB';
      }[];
    }
  >;
  bookmarksByBook: Record<
    string,
    {
      bookTitle: string;
      author: string;
      bookmarkedPages: number[];
      details: {
        pageNumber: number;
        createdAt?: string;
        note?: string;
      }[];
    }
  >;
  highlightsByBook: Record<
    string,
    {
      bookTitle: string;
      author: string;
      highlights: {
        id: string;
        pageNumber: number;
        text: string;
        color: string;
        note?: string;
        createdAt: string;
      }[];
    }
  >;
}

/**
 * Compiles all saved notes, bookmarked pages, and highlights across both
 * React state / localStorage and IndexedDB into a single comprehensive learning footprint.
 */
export async function compileLearningFootprint(params: {
  localNotes: Record<string, { id: string; page: number; text: string; date: string; quote?: string }[]>;
  localBookmarks: Record<string, number[]>;
  completedLessonIds?: string[];
  activeLesson?: {
    id: string;
    title: string;
    moduleTitle: string;
  };
}): Promise<CompiledLearningFootprint> {
  const { localNotes, localBookmarks, completedLessonIds = [], activeLesson } = params;

  // Book metadata lookup helper
  const booksMap = new Map<string, BookRecord>();
  for (const b of BOOKS_LIBRARY) {
    const key1 = b.bookId || b.id;
    const key2 = b.id;
    if (key1) booksMap.set(key1, b);
    if (key2) booksMap.set(key2, b);
  }

  // FA-026b: the same book is keyed by `id` in some stores and by `bookId`
  // in others, so the localStorage and IndexedDB copies of the same
  // bookmark/note used to merge under two different keys and be listed /
  // counted twice. Resolve every alias to ONE canonical identity
  // (bookId || id) and dedupe by stable identity (canonical book + page,
  // plus note text for notes) so a bookmark or note can never appear twice.
  const canonicalBookId = (bookId: string): string => {
    const found = booksMap.get(bookId);
    if (!found) return bookId;
    return found.bookId || found.id || bookId;
  };

  const getBookInfo = (bookId: string) => {
    const found = booksMap.get(bookId);
    return {
      title: found?.title || `Textbook (${bookId})`,
      author: found?.author || 'Unknown Author'
    };
  };

  // 1. Compile Notes (merging localStorage state and IndexedDB notes)
  const notesByBook: CompiledLearningFootprint['notesByBook'] = {};
  let totalNotesCount = 0;

  // From props / localStorage (keyed by canonical book identity, deduped
  // by id and by page+text so the same note is never counted twice)
  for (const [rawBookId, noteList] of Object.entries(localNotes)) {
    if (!Array.isArray(noteList) || noteList.length === 0) continue;
    const bookId = canonicalBookId(rawBookId);
    const bookInfo = getBookInfo(bookId);
    if (!notesByBook[bookId]) {
      notesByBook[bookId] = {
        bookTitle: bookInfo.title,
        author: bookInfo.author,
        notes: []
      };
    }
    for (const n of noteList) {
      const exists = notesByBook[bookId].notes.some(
        (x) => x.id === n.id || (x.page === n.page && x.text === n.text)
      );
      if (exists) continue;
      notesByBook[bookId].notes.push({
        id: n.id,
        page: n.page,
        text: n.text,
        date: n.date,
        quote: n.quote,
        source: 'LOCAL_STORAGE'
      });
      totalNotesCount++;
    }
  }

  // Also query IDB notes if any exist that weren't captured
  try {
    const idbNotes = await getAllNotes();
    for (const inote of idbNotes) {
      const bookId = canonicalBookId(inote.bookId || 'general_notes');
      const bookInfo = getBookInfo(bookId);
      if (!notesByBook[bookId]) {
        notesByBook[bookId] = {
          bookTitle: bookInfo.title,
          author: bookInfo.author,
          notes: []
        };
      }
      // Dedupe by stable identity: same id, or same page + same text
      const exists = notesByBook[bookId].notes.some(
        n => n.id === inote.id || (n.page === inote.pageNumber && n.text === inote.content)
      );
      if (!exists) {
        notesByBook[bookId].notes.push({
          id: inote.id,
          page: inote.pageNumber || 1,
          text: inote.content,
          date: inote.createdAt || inote.updatedAt || new Date().toISOString(),
          source: 'INDEXED_DB'
        });
        totalNotesCount++;
      }
    }
  } catch (err) {
    console.warn('Could not read IDB notes for footprint compilation:', err);
  }

  // Sort notes by page
  for (const bKey of Object.keys(notesByBook)) {
    notesByBook[bKey].notes.sort((a, b) => a.page - b.page);
  }

  // 2. Compile Bookmarks (merging localStorage state and IndexedDB bookmarks)
  const bookmarksByBook: CompiledLearningFootprint['bookmarksByBook'] = {};
  let totalBookmarksCount = 0;

  for (const [rawBookId, pages] of Object.entries(localBookmarks)) {
    if (!Array.isArray(pages) || pages.length === 0) continue;
    const bookId = canonicalBookId(rawBookId);
    const bookInfo = getBookInfo(bookId);
    if (!bookmarksByBook[bookId]) {
      bookmarksByBook[bookId] = {
        bookTitle: bookInfo.title,
        author: bookInfo.author,
        bookmarkedPages: [],
        details: []
      };
    }
    for (const p of pages) {
      if (!bookmarksByBook[bookId].bookmarkedPages.includes(p)) {
        bookmarksByBook[bookId].bookmarkedPages.push(p);
        bookmarksByBook[bookId].details.push({
          pageNumber: p
        });
        totalBookmarksCount++;
      }
    }
  }

  // Check IDB bookmarks
  try {
    const idbBookmarks = await getAllBookmarks();
    for (const ibm of idbBookmarks) {
      const bookId = canonicalBookId(ibm.bookId);
      const bookInfo = getBookInfo(bookId);
      if (!bookmarksByBook[bookId]) {
        bookmarksByBook[bookId] = {
          bookTitle: bookInfo.title,
          author: bookInfo.author,
          bookmarkedPages: [],
          details: []
        };
      }
      if (!bookmarksByBook[bookId].bookmarkedPages.includes(ibm.pageNumber)) {
        bookmarksByBook[bookId].bookmarkedPages.push(ibm.pageNumber);
        bookmarksByBook[bookId].details.push({
          pageNumber: ibm.pageNumber,
          createdAt: ibm.createdAt,
          note: ibm.note
        });
        totalBookmarksCount++;
      }
    }
  } catch (err) {
    console.warn('Could not read IDB bookmarks for footprint compilation:', err);
  }

  // Sort bookmarks
  for (const bKey of Object.keys(bookmarksByBook)) {
    bookmarksByBook[bKey].bookmarkedPages.sort((a, b) => a - b);
    bookmarksByBook[bKey].details.sort((a, b) => a.pageNumber - b.pageNumber);
  }

  // 3. Compile Highlights from IndexedDB
  const highlightsByBook: CompiledLearningFootprint['highlightsByBook'] = {};
  let totalHighlightsCount = 0;

  try {
    const idbHighlights = await getAllHighlights();
    for (const hl of idbHighlights) {
      const bookId = canonicalBookId(hl.bookId);
      const bookInfo = getBookInfo(bookId);
      if (!highlightsByBook[bookId]) {
        highlightsByBook[bookId] = {
          bookTitle: bookInfo.title,
          author: bookInfo.author,
          highlights: []
        };
      }
      // Dedupe by stable identity (highlight id, or book+page+text)
      const hlText = hl.selectedText || hl.contextSnippet || '';
      const exists = highlightsByBook[bookId].highlights.some(
        (x) => x.id === hl.id || (x.pageNumber === hl.pageNumber && x.text === hlText)
      );
      if (exists) continue;
      highlightsByBook[bookId].highlights.push({
        id: hl.id,
        pageNumber: hl.pageNumber,
        text: hlText,
        color: hl.color,
        createdAt: hl.createdAt
      });
      totalHighlightsCount++;
    }
  } catch (err) {
    console.warn('Could not read IDB highlights for footprint compilation:', err);
  }

  // Sort highlights
  for (const bKey of Object.keys(highlightsByBook)) {
    highlightsByBook[bKey].highlights.sort((a, b) => a.pageNumber - b.pageNumber);
  }

  // Books with activity
  const activeBookIdsSet = new Set<string>([
    ...Object.keys(notesByBook),
    ...Object.keys(bookmarksByBook),
    ...Object.keys(highlightsByBook)
  ]);

  return {
    metadata: {
      exportDate: new Date().toISOString(),
      appName: 'Electronics Engineering Mentor',
      appVersion: '5.0.0',
      totalNotes: totalNotesCount,
      totalBookmarks: totalBookmarksCount,
      totalHighlights: totalHighlightsCount,
      completedLessonsCount: completedLessonIds.length,
      activeLessonContext: activeLesson
        ? {
            id: activeLesson.id,
            title: activeLesson.title,
            moduleTitle: activeLesson.moduleTitle
          }
        : undefined
    },
    learningSummary: {
      totalBooksReferenced: activeBookIdsSet.size,
      booksWithActivity: Array.from(activeBookIdsSet),
      completedLessonIds
    },
    notesByBook,
    bookmarksByBook,
    highlightsByBook
  };
}

/**
 * Downloads the compiled footprint object as a formatted JSON file.
 */
export function downloadFootprintAsJSON(footprint: CompiledLearningFootprint, customFilename?: string): void {
  const filename = customFilename || `learning_footprint_${new Date().toISOString().slice(0, 10)}.json`;
  const jsonStr = JSON.stringify(footprint, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Downloads the compiled footprint as a clean Markdown report for review and printing.
 */
export function downloadFootprintAsMarkdown(footprint: CompiledLearningFootprint, customFilename?: string): void {
  const filename = customFilename || `learning_footprint_${new Date().toISOString().slice(0, 10)}.md`;
  
  let md = `# Electronics Engineering Mentor — Personal Learning Footprint\n\n`;
  md += `**Export Date:** ${new Date(footprint.metadata.exportDate).toLocaleString()}\n`;
  md += `**Application:** ${footprint.metadata.appName} (v${footprint.metadata.appVersion})\n\n`;

  if (footprint.metadata.activeLessonContext) {
    md += `### Current Study Session Context\n`;
    md += `- **Lesson:** ${footprint.metadata.activeLessonContext.title}\n`;
    md += `- **Module:** ${footprint.metadata.activeLessonContext.moduleTitle}\n`;
    md += `- **ID:** \`${footprint.metadata.activeLessonContext.id}\`\n\n`;
  }

  md += `## 1. Study Summary Overview\n\n`;
  md += `- **Saved Notes:** ${footprint.metadata.totalNotes}\n`;
  md += `- **Bookmarked Pages:** ${footprint.metadata.totalBookmarks}\n`;
  md += `- **Highlighted Excerpts:** ${footprint.metadata.totalHighlights}\n`;
  md += `- **Completed Curriculum Lessons:** ${footprint.metadata.completedLessonsCount}\n`;
  md += `- **Textbooks with Active Engagement:** ${footprint.learningSummary.totalBooksReferenced}\n\n`;

  // Notes Section
  md += `## 2. Saved Notes & Observations\n\n`;
  const noteBookKeys = Object.keys(footprint.notesByBook);
  if (noteBookKeys.length === 0) {
    md += `*No notes recorded yet.*\n\n`;
  } else {
    for (const bKey of noteBookKeys) {
      const bData = footprint.notesByBook[bKey];
      md += `### 📖 ${bData.bookTitle}\n`;
      md += `*Author(s): ${bData.author}*\n\n`;
      for (const n of bData.notes) {
        md += `#### Page ${n.page} (${new Date(n.date).toLocaleDateString()})\n`;
        if (n.quote) {
          md += `> "${n.quote}"\n\n`;
        }
        md += `${n.text}\n\n`;
      }
    }
  }

  // Bookmarks Section
  md += `## 3. Bookmarked Reference Pages\n\n`;
  const bmBookKeys = Object.keys(footprint.bookmarksByBook);
  if (bmBookKeys.length === 0) {
    md += `*No bookmarks saved yet.*\n\n`;
  } else {
    for (const bKey of bmBookKeys) {
      const bData = footprint.bookmarksByBook[bKey];
      md += `### 📖 ${bData.bookTitle}\n`;
      md += `- **Pages:** ${bData.bookmarkedPages.join(', ')}\n\n`;
    }
  }

  // Highlights Section
  if (footprint.metadata.totalHighlights > 0) {
    md += `## 4. Key Highlighted Excerpts\n\n`;
    for (const [bKey, hData] of Object.entries(footprint.highlightsByBook)) {
      md += `### 📖 ${hData.bookTitle}\n`;
      for (const h of hData.highlights) {
        md += `- **Page ${h.pageNumber}** [${h.color}]: "${h.text}"\n`;
        if (h.note) {
          md += `  *Note:* ${h.note}\n`;
        }
      }
      md += `\n`;
    }
  }

  md += `---\n*Generated deterministically from verified local storage and client-side database records.*\n`;

  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
