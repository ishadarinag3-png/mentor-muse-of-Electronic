import { relations, sql } from 'drizzle-orm';
import { boolean, doublePrecision, integer, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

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
  metaJson: text('meta_json').notNull().default('{}'),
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

// 5. Paid Lesson Completions table (Paid Course Phase T3).
// One row per user per paid lesson, first completion time kept. Previously
// created only by lazy `CREATE TABLE IF NOT EXISTS` DDL in
// src/lib/paid/completion.ts (PostgresCompletionStore.ensureReady);
// now defined here so drizzle-kit migrations (REM-011) cover it.
export const paidLessonCompletions = pgTable('paid_lesson_completions', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull(), // Firebase Auth UID
  productId: text('product_id').notNull(),
  lessonId: text('lesson_id').notNull(),
  completedAt: timestamp('completed_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('paid_lesson_completions_uid_lesson_unique').on(table.uid, table.productId, table.lessonId),
]);

// 6. Paid Mock Results table (Paid Course Phase T3).
// Append-only attempt history: every recorded mock attempt is kept, each
// with the mock's authored pass mark at record time and whether the score
// met it. Previously created only by lazy `CREATE TABLE IF NOT EXISTS`
// DDL in src/lib/paid/completion.ts (PostgresCompletionStore.ensureReady);
// now defined here so drizzle-kit migrations (REM-011) cover it.
export const paidMockResults = pgTable('paid_mock_results', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull(), // Firebase Auth UID
  productId: text('product_id').notNull(),
  mockId: text('mock_id').notNull(),
  scorePct: doublePrecision('score_pct').notNull(),
  passPercent: doublePrecision('pass_percent'),
  passed: boolean('passed').notNull().default(false),
  recordedAt: timestamp('recorded_at').defaultNow().notNull(),
});

// 7. Certificates table (Paid Course Phase T3).
// One certificate per user per product, identified publicly by its
// verify_id (EEM-XXXXXXXX). Previously created only by lazy
// `CREATE TABLE IF NOT EXISTS` DDL in src/lib/paid/certificates.ts
// (PostgresCertificateStore.ensureReady); now defined here so
// drizzle-kit migrations (REM-011) cover it.
export const certificates = pgTable('certificates', {
  id: serial('id').primaryKey(),
  verifyId: text('verify_id').notNull(),
  uid: text('uid').notNull(), // Firebase Auth UID
  productId: text('product_id').notNull(),
  displayName: text('display_name').notNull(),
  courseTitle: text('course_title').notNull(),
  issuedAt: timestamp('issued_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('certificates_verify_id_unique').on(table.verifyId),
  uniqueIndex('certificates_uid_product_unique').on(table.uid, table.productId),
]);

// 8. Paid Sales table (Paid Course Phase T2).
// One record per purchase attempt; the sale's own id is the provider
// order `receipt`, binding a later webhook back to the exact signed-in
// user who started the purchase. The id is TEXT (generated by the
// server), not serial. Previously created only by lazy
// `CREATE TABLE IF NOT EXISTS` DDL in src/lib/paid/sales.ts
// (PostgresSaleStore.ensureReady); now defined here so drizzle-kit
// migrations (REM-011) cover it.
export const paidSales = pgTable('paid_sales', {
  id: text('id').primaryKey(),
  uid: text('uid').notNull(), // Firebase Auth UID
  email: text('email'),
  productId: text('product_id').notNull(),
  provider: text('provider').notNull(),
  providerOrderId: text('provider_order_id'),
  providerPaymentId: text('provider_payment_id'),
  providerRefundId: text('provider_refund_id'),
  amountPaise: integer('amount_paise').notNull(),
  currency: text('currency').notNull().default('INR'),
  status: text('status').notNull().default('created'), // created | paid | failed | refunded
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  paidAt: timestamp('paid_at'),
  refundedAt: timestamp('refunded_at'),
}, (table) => [
  uniqueIndex('paid_sales_provider_order_unique').on(table.providerOrderId).where(sql`${table.providerOrderId} IS NOT NULL`),
]);

// 9. Paid Processed Webhook Events table (Paid Course Phase T2).
// Idempotency set of provider event ids already handled — providers
// deliver webhooks at-least-once, so a duplicate delivery must be a
// harmless no-op. Previously created only by lazy
// `CREATE TABLE IF NOT EXISTS` DDL in src/lib/paid/sales.ts
// (PostgresSaleStore.ensureReady); now defined here so drizzle-kit
// migrations (REM-011) cover it.
export const paidProcessedWebhookEvents = pgTable('paid_processed_webhook_events', {
  eventId: text('event_id').primaryKey(),
  eventType: text('event_type').notNull(),
  receivedAt: timestamp('received_at').defaultNow().notNull(),
});

// 10. Paid Mock Attempts table (REM-001 server-graded mock attempts).
// One row per server-graded mock attempt: the server draws the questions,
// stores the served order in question_ids (JSON-encoded TEXT), and grades
// the submission itself. The id is TEXT (generated by the server), not
// serial. Previously created only by lazy `CREATE TABLE IF NOT EXISTS`
// DDL in src/lib/paid/mockAttempts.ts
// (PostgresMockAttemptStore.ensureReady); now defined here so
// drizzle-kit migrations (REM-011) cover it.
export const paidMockAttempts = pgTable('paid_mock_attempts', {
  id: text('id').primaryKey(),
  uid: text('uid').notNull(), // Firebase Auth UID
  productId: text('product_id').notNull(),
  mockId: text('mock_id').notNull(),
  questionIds: text('question_ids').notNull(),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  status: text('status').notNull().default('open'), // open | graded | expired
  scorePct: doublePrecision('score_pct'),
  correctCount: integer('correct_count'),
  passed: boolean('passed'),
  submittedAt: timestamp('submitted_at'),
});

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
