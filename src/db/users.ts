import { db } from './index.ts';
import { users, documents, userStudyState } from './schema.ts';
import { eq } from 'drizzle-orm';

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

export async function saveUserStudyState(params: {
  uid: string;
  email: string;
  displayName?: string | null;
  completedLessons: string[];
  bookmarks: Record<string, number[]>;
  lastReadPages: Record<string, number>;
  notes: Record<string, any[]>;
}) {
  try {
    const userRecord = await getOrCreateUser(params.uid, params.email, params.displayName);
    const result = await db
      .insert(userStudyState)
      .values({
        userId: userRecord.id,
        uid: params.uid,
        completedLessonsJson: JSON.stringify(params.completedLessons || []),
        bookmarksJson: JSON.stringify(params.bookmarks || {}),
        lastReadPagesJson: JSON.stringify(params.lastReadPages || {}),
        notesJson: JSON.stringify(params.notes || {}),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: userStudyState.uid,
        set: {
          completedLessonsJson: JSON.stringify(params.completedLessons || []),
          bookmarksJson: JSON.stringify(params.bookmarks || {}),
          lastReadPagesJson: JSON.stringify(params.lastReadPages || {}),
          notesJson: JSON.stringify(params.notes || {}),
          updatedAt: new Date(),
        },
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
