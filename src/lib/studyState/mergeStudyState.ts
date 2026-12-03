// src/lib/studyState/mergeStudyState.ts
//
// REM-027 / REM-013 / REM-024 (Fix 9 — sync cluster): shared, pure merge
// logic for user study state. This module is imported by BOTH the server
// store (src/db/users.ts) and the client sync layer, so it must stay free
// of browser and Node imports — pure TypeScript only.
//
// Merge policy (deterministic, non-lossy):
//   - completedLessons: UNION — a completion recorded on any device is
//     never lost by a sync from another device.
//   - bookmarks / lastReadPages: PER-KEY latest-wins. Each key carries an
//     epoch-ms timestamp in StudyStateMeta; the side with the newer
//     timestamp wins for that key. A timestamp present while the key is
//     ABSENT from that side's data is a deletion tombstone and wins the
//     same way. Exact timestamp ties merge conservatively (bookmarks:
//     union of pages; lastReadPages: max page) so a tie never loses data.
//   - notes: PER-NOTE timestamps, keyed `${bookId}:${noteId}` in the meta.
//     Notes union by id within each book; when the same id has differing
//     content, the side with the newer per-note timestamp wins (ties fall
//     back to the later note.date, then to side `b`). A tombstone deletes
//     a note only when it is strictly newer than the other side's
//     timestamp for that note.
//   - Result meta keeps the per-key max timestamp from both sides
//     (tombstones included, so deletions keep propagating), and
//     updatedAt is the max of both sides' updatedAt and every per-key ts.
//
// Sanitizers follow the FA-002 spirit (see the loaders in src/App.tsx):
// stored / transported values are untrusted input — keep salvageable
// valid entries, drop anything corrupt or wrong-typed, never throw.

export interface StudyStateNote {
  id: string;
  page: number;
  text: string;
  date: string;
  quote?: string;
}

export interface StudyStateData {
  completedLessons: string[];
  bookmarks: Record<string, number[]>;
  lastReadPages: Record<string, number>;
  notes: Record<string, StudyStateNote[]>;
}

export interface StudyStateMeta {
  bookmarks: Record<string, number>;
  lastReadPages: Record<string, number>;
  notes: Record<string, number>;
  updatedAt: number;
}

export function emptyStudyStateData(): StudyStateData {
  return { completedLessons: [], bookmarks: {}, lastReadPages: {}, notes: {} };
}

export function emptyStudyStateMeta(): StudyStateMeta {
  return { bookmarks: {}, lastReadPages: {}, notes: {}, updatedAt: 0 };
}

// ---------------------------------------------------------------------------
// Sanitizers (FA-002 style: salvage valid entries, never throw)
// ---------------------------------------------------------------------------

const isPlainRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

const isValidTimestamp = (value: unknown): value is number =>
  isFiniteNumber(value) && value >= 0;

function sanitizeNote(raw: unknown): StudyStateNote | null {
  if (!isPlainRecord(raw)) return null;
  if (typeof raw.id !== 'string' || typeof raw.text !== 'string') return null;
  const note: StudyStateNote = {
    id: raw.id,
    page: isFiniteNumber(raw.page) ? raw.page : 0,
    text: raw.text,
    date: typeof raw.date === 'string' ? raw.date : '',
  };
  if (typeof raw.quote === 'string') note.quote = raw.quote;
  return note;
}

export function sanitizeStudyStateData(raw: unknown): StudyStateData {
  const out = emptyStudyStateData();
  try {
    if (!isPlainRecord(raw)) return out;

    if (Array.isArray(raw.completedLessons)) {
      const seen = new Set<string>();
      for (const id of raw.completedLessons) {
        if (typeof id === 'string' && !seen.has(id)) {
          seen.add(id);
          out.completedLessons.push(id);
        }
      }
    }

    if (isPlainRecord(raw.bookmarks)) {
      for (const [bookId, pages] of Object.entries(raw.bookmarks)) {
        if (!Array.isArray(pages)) continue;
        const clean = pages.filter(isFiniteNumber);
        out.bookmarks[bookId] = [...new Set(clean)].sort((x, y) => x - y);
      }
    }

    if (isPlainRecord(raw.lastReadPages)) {
      for (const [bookId, page] of Object.entries(raw.lastReadPages)) {
        if (isFiniteNumber(page)) out.lastReadPages[bookId] = page;
      }
    }

    if (isPlainRecord(raw.notes)) {
      for (const [bookId, notes] of Object.entries(raw.notes)) {
        if (!Array.isArray(notes)) continue;
        const clean: StudyStateNote[] = [];
        const seen = new Set<string>();
        for (const entry of notes) {
          const note = sanitizeNote(entry);
          if (note && !seen.has(note.id)) {
            seen.add(note.id);
            clean.push(note);
          }
        }
        out.notes[bookId] = clean;
      }
    }
  } catch {
    return emptyStudyStateData();
  }
  return out;
}

function sanitizeTimestampRecord(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isPlainRecord(raw)) return out;
  for (const [key, value] of Object.entries(raw)) {
    if (isValidTimestamp(value)) out[key] = value;
  }
  return out;
}

export function sanitizeStudyStateMeta(raw: unknown): StudyStateMeta {
  const out = emptyStudyStateMeta();
  try {
    if (!isPlainRecord(raw)) return out;
    out.bookmarks = sanitizeTimestampRecord(raw.bookmarks);
    out.lastReadPages = sanitizeTimestampRecord(raw.lastReadPages);
    out.notes = sanitizeTimestampRecord(raw.notes);
    out.updatedAt = isValidTimestamp(raw.updatedAt) ? raw.updatedAt : 0;
  } catch {
    return emptyStudyStateMeta();
  }
  return out;
}

// ---------------------------------------------------------------------------
// Merge
// ---------------------------------------------------------------------------

function notesEqual(x: StudyStateNote, y: StudyStateNote): boolean {
  return (
    x.id === y.id &&
    x.page === y.page &&
    x.text === y.text &&
    x.date === y.date &&
    (x.quote ?? undefined) === (y.quote ?? undefined)
  );
}

function noteDateMs(note: StudyStateNote): number {
  const parsed = Date.parse(note.date);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function mergeStudyState(
  a: { data: StudyStateData; meta: StudyStateMeta },
  b: { data: StudyStateData; meta: StudyStateMeta },
): { data: StudyStateData; meta: StudyStateMeta } {
  const dataA = sanitizeStudyStateData(a?.data);
  const dataB = sanitizeStudyStateData(b?.data);
  const metaA = sanitizeStudyStateMeta(a?.meta);
  const metaB = sanitizeStudyStateMeta(b?.meta);

  const data = emptyStudyStateData();
  const meta = emptyStudyStateMeta();

  // completedLessons: union (a's order first, then b's extras).
  {
    const seen = new Set<string>();
    for (const id of [...dataA.completedLessons, ...dataB.completedLessons]) {
      if (!seen.has(id)) {
        seen.add(id);
        data.completedLessons.push(id);
      }
    }
  }

  // bookmarks: per-key latest-wins with tombstones; tie → union of pages.
  {
    const keys = new Set<string>([
      ...Object.keys(dataA.bookmarks),
      ...Object.keys(dataB.bookmarks),
      ...Object.keys(metaA.bookmarks),
      ...Object.keys(metaB.bookmarks),
    ]);
    for (const bookId of keys) {
      const tsA = metaA.bookmarks[bookId] ?? 0;
      const tsB = metaB.bookmarks[bookId] ?? 0;
      const hasA = Object.prototype.hasOwnProperty.call(dataA.bookmarks, bookId);
      const hasB = Object.prototype.hasOwnProperty.call(dataB.bookmarks, bookId);
      if (tsA > tsB) {
        if (hasA) data.bookmarks[bookId] = [...dataA.bookmarks[bookId]];
      } else if (tsB > tsA) {
        if (hasB) data.bookmarks[bookId] = [...dataB.bookmarks[bookId]];
      } else {
        // Exact tie.
        if (hasA && hasB) {
          data.bookmarks[bookId] = [...new Set([...dataA.bookmarks[bookId], ...dataB.bookmarks[bookId]])].sort(
            (x, y) => x - y,
          );
        } else if (hasA) {
          data.bookmarks[bookId] = [...dataA.bookmarks[bookId]];
        } else if (hasB) {
          data.bookmarks[bookId] = [...dataB.bookmarks[bookId]];
        }
        // Neither side has the key: both tombstoned (or only meta noise) — stays deleted.
      }
      if (
        Object.prototype.hasOwnProperty.call(metaA.bookmarks, bookId) ||
        Object.prototype.hasOwnProperty.call(metaB.bookmarks, bookId)
      ) {
        meta.bookmarks[bookId] = Math.max(tsA, tsB);
      }
    }
  }

  // lastReadPages: per-key latest-wins with tombstones; tie → max page.
  {
    const keys = new Set<string>([
      ...Object.keys(dataA.lastReadPages),
      ...Object.keys(dataB.lastReadPages),
      ...Object.keys(metaA.lastReadPages),
      ...Object.keys(metaB.lastReadPages),
    ]);
    for (const bookId of keys) {
      const tsA = metaA.lastReadPages[bookId] ?? 0;
      const tsB = metaB.lastReadPages[bookId] ?? 0;
      const hasA = Object.prototype.hasOwnProperty.call(dataA.lastReadPages, bookId);
      const hasB = Object.prototype.hasOwnProperty.call(dataB.lastReadPages, bookId);
      if (tsA > tsB) {
        if (hasA) data.lastReadPages[bookId] = dataA.lastReadPages[bookId];
      } else if (tsB > tsA) {
        if (hasB) data.lastReadPages[bookId] = dataB.lastReadPages[bookId];
      } else {
        if (hasA && hasB) {
          data.lastReadPages[bookId] = Math.max(dataA.lastReadPages[bookId], dataB.lastReadPages[bookId]);
        } else if (hasA) {
          data.lastReadPages[bookId] = dataA.lastReadPages[bookId];
        } else if (hasB) {
          data.lastReadPages[bookId] = dataB.lastReadPages[bookId];
        }
      }
      if (
        Object.prototype.hasOwnProperty.call(metaA.lastReadPages, bookId) ||
        Object.prototype.hasOwnProperty.call(metaB.lastReadPages, bookId)
      ) {
        meta.lastReadPages[bookId] = Math.max(tsA, tsB);
      }
    }
  }

  // notes: per-note latest-wins with tombstones; union by note id per book.
  {
    interface NoteEntry {
      bookId: string;
      note: StudyStateNote;
    }
    const byKeyA = new Map<string, NoteEntry>();
    const byKeyB = new Map<string, NoteEntry>();
    for (const [bookId, notes] of Object.entries(dataA.notes)) {
      for (const note of notes) byKeyA.set(`${bookId}:${note.id}`, { bookId, note });
    }
    for (const [bookId, notes] of Object.entries(dataB.notes)) {
      for (const note of notes) byKeyB.set(`${bookId}:${note.id}`, { bookId, note });
    }

    const keys = new Set<string>([
      ...byKeyA.keys(),
      ...byKeyB.keys(),
      ...Object.keys(metaA.notes),
      ...Object.keys(metaB.notes),
    ]);

    for (const key of keys) {
      const tsA = metaA.notes[key] ?? 0;
      const tsB = metaB.notes[key] ?? 0;
      const entryA = byKeyA.get(key);
      const entryB = byKeyB.get(key);

      let winner: NoteEntry | undefined;
      if (entryA && entryB) {
        if (notesEqual(entryA.note, entryB.note)) {
          winner = entryA;
        } else if (tsA > tsB) {
          winner = entryA;
        } else if (tsB > tsA) {
          winner = entryB;
        } else {
          // Tie on timestamps: later note.date wins; still tied → b wins.
          winner = noteDateMs(entryA.note) > noteDateMs(entryB.note) ? entryA : entryB;
        }
      } else if (entryA && !entryB) {
        // b lacks the note. It is a tombstone deletion only when b carries
        // a timestamp for this note that is strictly newer than a's.
        const bTombstones = Object.prototype.hasOwnProperty.call(metaB.notes, key) && tsB > tsA;
        if (!bTombstones) winner = entryA;
      } else if (!entryA && entryB) {
        const aTombstones = Object.prototype.hasOwnProperty.call(metaA.notes, key) && tsA > tsB;
        if (!aTombstones) winner = entryB;
      }
      // Neither side has the note: stays deleted / absent.

      if (winner) {
        if (!data.notes[winner.bookId]) data.notes[winner.bookId] = [];
        data.notes[winner.bookId].push({ ...winner.note });
      }
      if (
        Object.prototype.hasOwnProperty.call(metaA.notes, key) ||
        Object.prototype.hasOwnProperty.call(metaB.notes, key)
      ) {
        meta.notes[key] = Math.max(tsA, tsB);
      }
    }
  }

  // updatedAt: max of both sides and every surviving per-key timestamp.
  let maxTs = Math.max(metaA.updatedAt, metaB.updatedAt);
  for (const record of [meta.bookmarks, meta.lastReadPages, meta.notes]) {
    for (const ts of Object.values(record)) {
      if (ts > maxTs) maxTs = ts;
    }
  }
  meta.updatedAt = maxTs;

  return { data, meta };
}

// ---------------------------------------------------------------------------
// Diff — stamp `now` on every key whose value changed between two snapshots
// ---------------------------------------------------------------------------

function numberArraysEqual(x: number[], y: number[]): boolean {
  const sx = [...new Set(x)].sort((p, q) => p - q);
  const sy = [...new Set(y)].sort((p, q) => p - q);
  return sx.length === sy.length && sx.every((v, i) => v === sy[i]);
}

export function diffStudyStateMeta(
  prev: StudyStateData,
  next: StudyStateData,
  prevMeta: StudyStateMeta,
  now: number,
): StudyStateMeta {
  const prevData = sanitizeStudyStateData(prev);
  const nextData = sanitizeStudyStateData(next);
  const out = sanitizeStudyStateMeta(prevMeta);
  const stamp = isValidTimestamp(now) ? now : 0;

  // bookmarks: added, removed, or page-set changed → stamp.
  {
    const keys = new Set<string>([...Object.keys(prevData.bookmarks), ...Object.keys(nextData.bookmarks)]);
    for (const bookId of keys) {
      const before = prevData.bookmarks[bookId];
      const after = nextData.bookmarks[bookId];
      const changed =
        (before === undefined) !== (after === undefined) ||
        (before !== undefined && after !== undefined && !numberArraysEqual(before, after));
      if (changed) out.bookmarks[bookId] = stamp;
    }
  }

  // lastReadPages: added, removed, or page changed → stamp.
  {
    const keys = new Set<string>([...Object.keys(prevData.lastReadPages), ...Object.keys(nextData.lastReadPages)]);
    for (const bookId of keys) {
      if (prevData.lastReadPages[bookId] !== nextData.lastReadPages[bookId]) {
        out.lastReadPages[bookId] = stamp;
      }
    }
  }

  // notes: per note id — added, removed, or content changed → stamp.
  {
    const bookIds = new Set<string>([...Object.keys(prevData.notes), ...Object.keys(nextData.notes)]);
    for (const bookId of bookIds) {
      const beforeById = new Map<string, StudyStateNote>();
      const afterById = new Map<string, StudyStateNote>();
      for (const note of prevData.notes[bookId] ?? []) beforeById.set(note.id, note);
      for (const note of nextData.notes[bookId] ?? []) afterById.set(note.id, note);
      const noteIds = new Set<string>([...beforeById.keys(), ...afterById.keys()]);
      for (const noteId of noteIds) {
        const before = beforeById.get(noteId);
        const after = afterById.get(noteId);
        const changed =
          (before === undefined) !== (after === undefined) ||
          (before !== undefined && after !== undefined && !notesEqual(before, after));
        if (changed) out.notes[`${bookId}:${noteId}`] = stamp;
      }
    }
  }

  out.updatedAt = stamp;
  return out;
}
