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
