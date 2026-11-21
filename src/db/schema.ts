import { relations } from 'drizzle-orm';
import { boolean, integer, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

// 1. Users table (linked to Firebase Auth UID)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('student'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 2. Documents table (persistent textbook & PDF metadata, integrity hashes, and RAG verification status)
export const documents = pgTable('documents', {
  id: serial('id').primaryKey(),
  documentId: text('document_id').notNull().unique(),
  bookId: text('book_id').notNull().unique(),
  ownerUid: text('owner_uid'), // Nullable for system-seeded textbooks; set to users.uid for user uploads
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull().default('application/pdf'),
  byteLength: integer('byte_length').notNull().default(0),
  sha256: text('sha256').notNull().default(''),
  storageBackend: text('storage_backend').notNull().default('local'), // 'local' | 'gcs'
  storageUri: text('storage_uri').notNull().default(''),
  uploadStatus: text('upload_status').notNull().default('NOT_UPLOADED'), // NOT_UPLOADED | UPLOADED | FAILED
  indexingStatus: text('indexing_status').notNull().default('NOT_UPLOADED'), // NOT_UPLOADED | UPLOADED | INDEXING | INDEXED | RETRIEVAL_VERIFIED | FAILED
  fileSearchStoreId: text('file_search_store_id'),
  remoteDocumentName: text('remote_document_name'),
  actualPageCount: integer('actual_page_count'),
  lastRetrievalVerificationAt: timestamp('last_retrieval_verification_at'),
  errorMessage: text('error_message'),
  isTestFixture: boolean('is_test_fixture').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 3. User Study State table (persists completed lessons, bookmarks, last read pages, and notes across devices)
export const userStudyState = pgTable('user_study_state', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  uid: text('uid').notNull().unique(),
  completedLessonsJson: text('completed_lessons_json').notNull().default('[]'),
  bookmarksJson: text('bookmarks_json').notNull().default('{}'),
  lastReadPagesJson: text('last_read_pages_json').notNull().default('{}'),
  notesJson: text('notes_json').notNull().default('{}'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 4. Entitlements table (Paid Course Phase T1 — PAID-COURSE-PLAN.md §4.2).
// One row per user per product: who owns which paid product. The server is
// the only writer, and only via grantEntitlement() in
// src/lib/paid/entitlements.ts — called by the payment webhook (T2) or by a
// manual admin grant. `uid` is the verified Firebase Auth UID (the same key
// the study-state routes use); there is deliberately no FK to users.id so an
// entitlement can be granted before the user's profile row exists.
export const entitlements = pgTable('entitlements', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull(), // Firebase Auth UID
  productId: text('product_id').notNull(),
  status: text('status').notNull().default('active'), // active | revoked
  provider: text('provider').notNull().default('manual'), // manual | razorpay | stripe | fixture
  providerPaymentId: text('provider_payment_id'),
  grantedBy: text('granted_by'), // admin uid for manual grants; provider/webhook marker otherwise
  grantedAt: timestamp('granted_at').defaultNow().notNull(),
  revokedAt: timestamp('revoked_at'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('entitlements_uid_product_unique').on(table.uid, table.productId),
]);

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  studyStates: many(userStudyState),
}));

export const userStudyStateRelations = relations(userStudyState, ({ one }) => ({
  user: one(users, {
    fields: [userStudyState.userId],
    references: [users.id],
  }),
}));
