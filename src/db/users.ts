import { db } from './index.ts';
import { users, documents, userStudyState } from './schema.ts';
import { eq } from 'drizzle-orm';
import {
  mergeStudyState,
  sanitizeStudyStateData,
  sanitizeStudyStateMeta,
  type StudyStateData,
  type StudyStateMeta,
} from '../lib/studyState/mergeStudyState.ts';

// ---------------------------------------------------------------------------
// Study-state row parsing (REM-027 / Fix 9): the JSON columns are untrusted
// on read exactly as they are on write — every parse goes through the
// shared sanitizers in mergeStudyState.ts, so a corrupt or legacy blob
// degrades to salvageable entries instead of throwing.
// ---------------------------------------------------------------------------

type StudyStateRow = typeof userStudyState.$inferSelect;

function parseJsonColumn(raw: string | null | undefined, fallback: string): unknown {
  try {
    return JSON.parse(raw || fallback);
  } catch {
    try {
      return JSON.parse(fallback);
    } catch {
      return null;
    }
  }
}

export function parseStudyStateDataFromRow(row: StudyStateRow): StudyStateData {
  return sanitizeStudyStateData({
    completedLessons: parseJsonColumn(row.completedLessonsJson, '[]'),
    bookmarks: parseJsonColumn(row.bookmarksJson, '{}'),
    lastReadPages: parseJsonColumn(row.lastReadPagesJson, '{}'),
    notes: parseJsonColumn(row.notesJson, '{}'),
  });
}

export function parseStudyStateMetaFromRow(row: StudyStateRow): StudyStateMeta {
  return sanitizeStudyStateMeta(parseJsonColumn((row as { metaJson?: string }).metaJson, '{}'));
}

export function parseStudyStateRow(row: StudyStateRow): {
  data: StudyStateData;
  meta: StudyStateMeta;
  updatedAt: StudyStateRow['updatedAt'];
} {
  return {
    data: parseStudyStateDataFromRow(row),
    meta: parseStudyStateMetaFromRow(row),
    updatedAt: row.updatedAt,
  };
}

export async function getOrCreateUser(uid: string, email: string, displayName?: string | null) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email: email || 'user@example.com',
        displayName: displayName || null,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: email || 'user@example.com',
          displayName: displayName || null,
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user profile.', { cause: error });
  }
}

export async function getUserStudyStateByUid(uid: string) {
  try {
    const rows = await db
      .select()
      .from(userStudyState)
      .where(eq(userStudyState.uid, uid));
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in getUserStudyStateByUid:', error);
    throw new Error('Failed to load user study state.', { cause: error });
  }
}

export async function getUserStudyStateSnapshotByUid(uid: string) {
  try {
    const row = await getUserStudyStateByUid(uid);
    if (!row) return null;
    return parseStudyStateRow(row);
  } catch (error) {
    console.error('Database query failed in getUserStudyStateSnapshotByUid:', error);
    throw new Error('Failed to load user study state snapshot.', { cause: error });
  }
}

export async function saveUserStudyState(params: {
  uid: string;
  email: string;
  displayName?: string | null;
  completedLessons: string[];
  bookmarks: Record<string, number[]>;
  lastReadPages: Record<string, number>;
  notes: Record<string, any[]>;
  meta?: unknown;
  replace?: boolean;
}) {
  try {
    const userRecord = await getOrCreateUser(params.uid, params.email, params.displayName);

    // REM-027: incoming state is sanitized before it is stored or merged —
    // the client is never trusted to send well-shaped blobs.
    const incomingData = sanitizeStudyStateData({
      completedLessons: params.completedLessons || [],
      bookmarks: params.bookmarks || {},
      lastReadPages: params.lastReadPages || {},
      notes: params.notes || {},
    });
    const incomingMeta = sanitizeStudyStateMeta(params.meta);

    let dataToPersist = incomingData;
    let metaToPersist = incomingMeta;

    if (!params.replace) {
      // REM-027: default save MERGES with the stored row instead of the
      // old blind whole-blob overwrite, so a stale device can no longer
      // erase newer progress from another device. Incoming is side `a`
      // and stored is side `b`, so the stored row wins exact note-content
      // ties (mergeStudyState's documented tie-break).
      const existing = await getUserStudyStateByUid(params.uid);
      if (existing) {
        const merged = mergeStudyState(
          { data: incomingData, meta: incomingMeta },
          {
            data: parseStudyStateDataFromRow(existing),
            meta: parseStudyStateMetaFromRow(existing),
          },
        );
        dataToPersist = merged.data;
        metaToPersist = merged.meta;
      }
    }

    const values = {
      completedLessonsJson: JSON.stringify(dataToPersist.completedLessons),
      bookmarksJson: JSON.stringify(dataToPersist.bookmarks),
      lastReadPagesJson: JSON.stringify(dataToPersist.lastReadPages),
      notesJson: JSON.stringify(dataToPersist.notes),
      metaJson: JSON.stringify(metaToPersist),
      updatedAt: new Date(),
    };

    const result = await db
      .insert(userStudyState)
      .values({
        userId: userRecord.id,
        uid: params.uid,
        ...values,
      })
      .onConflictDoUpdate({
        target: userStudyState.uid,
        set: values,
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in saveUserStudyState:', error);
    throw new Error('Failed to persist user study state.', { cause: error });
  }
}

export async function upsertDocumentMetadata(doc: {
  documentId: string;
  bookId: string;
  ownerUid?: string | null;
  filename: string;
  mimeType?: string;
  byteLength: number;
  sha256: string;
  storageBackend?: string;
  storageUri: string;
  uploadStatus: string;
  indexingStatus: string;
  fileSearchStoreId?: string | null;
  remoteDocumentName?: string | null;
  actualPageCount?: number | null;
  lastRetrievalVerificationAt?: Date | null;
  errorMessage?: string | null;
  isTestFixture?: boolean;
}) {
  try {
    const result = await db
      .insert(documents)
      .values({
        documentId: doc.documentId,
        bookId: doc.bookId,
        ownerUid: doc.ownerUid || null,
        filename: doc.filename,
        mimeType: doc.mimeType || 'application/pdf',
        byteLength: doc.byteLength,
        sha256: doc.sha256,
        storageBackend: doc.storageBackend || 'local',
        storageUri: doc.storageUri,
        uploadStatus: doc.uploadStatus,
        indexingStatus: doc.indexingStatus,
        fileSearchStoreId: doc.fileSearchStoreId || null,
        remoteDocumentName: doc.remoteDocumentName || null,
        actualPageCount: doc.actualPageCount ?? null,
        lastRetrievalVerificationAt: doc.lastRetrievalVerificationAt || null,
        errorMessage: doc.errorMessage || null,
        isTestFixture: Boolean(doc.isTestFixture),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: documents.bookId,
        set: {
          documentId: doc.documentId,
          ownerUid: doc.ownerUid || null,
          filename: doc.filename,
          mimeType: doc.mimeType || 'application/pdf',
          byteLength: doc.byteLength,
          sha256: doc.sha256,
          storageBackend: doc.storageBackend || 'local',
          storageUri: doc.storageUri,
          uploadStatus: doc.uploadStatus,
          indexingStatus: doc.indexingStatus,
          fileSearchStoreId: doc.fileSearchStoreId || null,
          remoteDocumentName: doc.remoteDocumentName || null,
          actualPageCount: doc.actualPageCount ?? null,
          lastRetrievalVerificationAt: doc.lastRetrievalVerificationAt || null,
          errorMessage: doc.errorMessage || null,
          isTestFixture: Boolean(doc.isTestFixture),
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in upsertDocumentMetadata:', error);
    throw new Error('Failed to persist document metadata.', { cause: error });
  }
}

export async function listPersistedDocuments() {
  try {
    return await db.select().from(documents);
  } catch (error) {
    console.error('Database query failed in listPersistedDocuments:', error);
    throw new Error('Failed to query persisted documents.', { cause: error });
  }
}

// ---------------------------------------------------------------------------
// Document-record helpers for the private user-document store
// (REM-002/003/004 — src/lib/books/userDocuments.ts Postgres backend).
// These operate on the existing `documents` table; user uploads are stored
// with storageBackend 'private-local' and a `private://uploads/<key>.pdf`
// storageUri, from which the storage key is recovered by the caller.
// ---------------------------------------------------------------------------

export interface DocumentRecordInput {
  documentId: string;
  bookId: string;
  ownerUid?: string | null;
  filename: string;
  mimeType?: string;
  byteLength: number;
  sha256: string;
  storageBackend?: string;
  storageUri: string;
  uploadStatus: string;
  indexingStatus: string;
  actualPageCount?: number | null;
}

export async function insertDocumentRecord(doc: DocumentRecordInput) {
  try {
    const result = await db
      .insert(documents)
      .values({
        documentId: doc.documentId,
        bookId: doc.bookId,
        ownerUid: doc.ownerUid || null,
        filename: doc.filename,
        mimeType: doc.mimeType || 'application/pdf',
        byteLength: doc.byteLength,
        sha256: doc.sha256,
        storageBackend: doc.storageBackend || 'private-local',
        storageUri: doc.storageUri,
        uploadStatus: doc.uploadStatus,
        indexingStatus: doc.indexingStatus,
        actualPageCount: doc.actualPageCount ?? null,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: documents.bookId,
        set: {
          documentId: doc.documentId,
          ownerUid: doc.ownerUid || null,
          filename: doc.filename,
          mimeType: doc.mimeType || 'application/pdf',
          byteLength: doc.byteLength,
          sha256: doc.sha256,
          storageBackend: doc.storageBackend || 'private-local',
          storageUri: doc.storageUri,
          uploadStatus: doc.uploadStatus,
          indexingStatus: doc.indexingStatus,
          actualPageCount: doc.actualPageCount ?? null,
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in insertDocumentRecord:', error);
    throw new Error('Failed to insert document record.', { cause: error });
  }
}

export async function getDocumentRecordByBookId(bookId: string) {
  try {
    const rows = await db
      .select()
      .from(documents)
      .where(eq(documents.bookId, bookId));
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in getDocumentRecordByBookId:', error);
    throw new Error('Failed to query document record by bookId.', { cause: error });
  }
}

export async function listDocumentRecordsByOwnerUid(ownerUid: string) {
  try {
    return await db
      .select()
      .from(documents)
      .where(eq(documents.ownerUid, ownerUid));
  } catch (error) {
    console.error('Database query failed in listDocumentRecordsByOwnerUid:', error);
    throw new Error('Failed to list document records by owner.', { cause: error });
  }
}

export async function deleteDocumentRecord(bookId: string) {
  try {
    const result = await db
      .delete(documents)
      .where(eq(documents.bookId, bookId))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Database query failed in deleteDocumentRecord:', error);
    throw new Error('Failed to delete document record.', { cause: error });
  }
}

/** Alias kept for callers that think in metadata terms. */
export async function deleteDocumentMetadata(bookId: string) {
  return deleteDocumentRecord(bookId);
}

export async function findDocumentRecordByFilename(filename: string) {
  try {
    const rows = await db
      .select()
      .from(documents)
      .where(eq(documents.filename, filename));
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in findDocumentRecordByFilename:', error);
    throw new Error('Failed to find document record by filename.', { cause: error });
  }
}

export async function getPersistedDocumentByBookId(bookId: string) {
  try {
    const rows = await db
      .select()
      .from(documents)
      .where(eq(documents.bookId, bookId));
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in getPersistedDocumentByBookId:', error);
    throw new Error('Failed to query document by bookId.', { cause: error });
  }
}
