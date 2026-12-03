// scripts/runDbMigrationTests.ts
//
// REM-011 — migration runner proof suite.
//
// Proves, against a REAL throwaway Postgres database created and dropped
// by this suite:
//   Part A — the runner provisions an empty database: runDatabaseMigrations()
//            reports 'applied' and all 10 app tables exist.
//   Part B — the migrated shape matches src/db/schema.ts: load-bearing
//            columns, types, nullability, defaults, unique indexes, the
//            user_study_state FK, text (non-serial) PKs on paid_sales /
//            paid_mock_attempts, and the partial unique index on
//            paid_sales.provider_order_id with its WHERE predicate.
//   Part C — idempotency: a second run reports 'up-to-date' and records
//            no new row in drizzle.__drizzle_migrations.
//   Part D — store round-trips against the migrated DB through the
//            public seams (entitlements, completion, certificates, mock
//            attempts, sales + webhook idempotency, src/db/users.ts
//            study-state and document-record helpers).
//
// Connection settings come from the environment:
//   MIGRATION_TEST_SQL_HOST / MIGRATION_TEST_SQL_USER /
//   MIGRATION_TEST_SQL_PASSWORD (falling back to SQL_HOST / SQL_USER /
//   SQL_PASSWORD); the admin database (the one the throwaway database is
//   created from) is MIGRATION_TEST_SQL_DB, else SQL_DB_NAME, else
//   'postgres'.
// With NO host configured the suite prints SKIPPED and exits 0, so the
// default gate stays green on machines without Postgres. When a host IS
// configured but unreachable, that is a FAILURE (exit 1) — an explicit
// configuration must not silently pass.

import crypto from 'node:crypto';
import { Client } from 'pg';

const testHost = process.env.MIGRATION_TEST_SQL_HOST || process.env.SQL_HOST;
const testUser = process.env.MIGRATION_TEST_SQL_USER || process.env.SQL_USER;
const testPassword = process.env.MIGRATION_TEST_SQL_PASSWORD || process.env.SQL_PASSWORD;
const adminDbName = process.env.MIGRATION_TEST_SQL_DB || process.env.SQL_DB_NAME || 'postgres';

if (!testHost?.trim()) {
  console.log(
    'SKIPPED — no test Postgres configured (set MIGRATION_TEST_SQL_HOST, ' +
      'MIGRATION_TEST_SQL_USER and MIGRATION_TEST_SQL_PASSWORD to run the DB migration tests)',
  );
  console.log('DB MIGRATION TESTS: 0/0 passed (skipped)');
  process.exit(0);
}

const LOCAL_SQL_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);
// Mirrors resolvePoolSsl in src/db/index.ts: hosted Postgres (e.g. Neon)
// requires verified TLS; local hosts stay plaintext.
const testSsl = LOCAL_SQL_HOSTS.has(testHost.trim().toLowerCase())
  ? undefined
  : { rejectUnauthorized: true };

const throwawayDb = `eem_migtest_${process.pid}_${crypto.randomBytes(4).toString('hex')}`;

let passCount = 0;
let failCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function fail(label: string, detail?: unknown) {
  failCount += 1;
  console.log(`❌ FAIL: ${label}${detail !== undefined ? ` — ${detail instanceof Error ? detail.message : String(detail)}` : ''}`);
}
function assert(cond: unknown, label: string) {
  if (cond) pass(label);
  else fail(label);
}

const APP_TABLES = [
  'users',
  'documents',
  'user_study_state',
  'entitlements',
  'paid_lesson_completions',
  'paid_mock_results',
  'certificates',
  'paid_sales',
  'paid_processed_webhook_events',
  'paid_mock_attempts',
];

async function main(): Promise<number> {
  const adminClient = new Client({
    host: testHost,
    user: testUser,
    password: testPassword,
    database: adminDbName,
    ssl: testSsl,
    connectionTimeoutMillis: 15000,
  });
  await adminClient.connect();

  let testClient: Client | null = null;
  try {
    await adminClient.query(`CREATE DATABASE "${throwawayDb}"`);
    console.log(`Created throwaway database ${throwawayDb}`);

    // Point the app modules at the throwaway database BEFORE importing
    // any of them: src/db/index.ts builds its pool from these env vars
    // at import time, and the stores import it lazily on first use.
    process.env.SQL_HOST = testHost;
    process.env.SQL_USER = testUser;
    process.env.SQL_PASSWORD = testPassword;
    process.env.SQL_DB_NAME = throwawayDb;

    testClient = new Client({
      host: testHost,
      user: testUser,
      password: testPassword,
      database: throwawayDb,
      ssl: testSsl,
      connectionTimeoutMillis: 15000,
    });
    await testClient.connect();
    const q = async (text: string, params?: unknown[]) =>
      (await testClient!.query(text, params as any)).rows;

    // --- Part A: provision an empty database -------------------------------
    const tablesBefore = await q(
      `SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = ANY($1)`,
      [APP_TABLES],
    );
    assert(tablesBefore.length === 0, `A1: all 10 app tables absent before migration (found ${tablesBefore.length})`);

    const migrateModule = await import('../src/db/migrate');
    assert(
      typeof migrateModule.resolveMigrationsFolder === 'function' &&
        (migrateModule.resolveMigrationsFolder()?.endsWith('drizzle') ?? false),
      'A2: resolveMigrationsFolder() locates the committed drizzle/ folder',
    );

    const firstRun = await migrateModule.runDatabaseMigrations();
    assert(
      firstRun.status === 'applied',
      `A3: first runDatabaseMigrations() reports 'applied' (got '${firstRun.status}')`,
    );
    assert(
      (firstRun.appliedCount ?? 0) >= 1,
      `A3: first run appliedCount >= 1 (got ${firstRun.appliedCount})`,
    );

    const tablesAfter = await q(
      `SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = ANY($1)`,
      [APP_TABLES],
    );
    const presentTables = new Set(tablesAfter.map((r: any) => r.table_name));
    for (const table of APP_TABLES) {
      assert(presentTables.has(table), `A4: table '${table}' exists after migration`);
    }

    // --- Part B: migrated shape ---------------------------------------------
    const column = async (table: string, col: string) => {
      const rows = await q(
        `SELECT data_type, is_nullable, column_default, is_identity
           FROM information_schema.columns
          WHERE table_schema = 'public' AND table_name = $1 AND column_name = $2`,
        [table, col],
      );
      return rows[0] ?? null;
    };
    const indexDef = async (indexName: string) => {
      const rows = await q(
        `SELECT indexdef FROM pg_indexes WHERE schemaname = 'public' AND indexname = $1`,
        [indexName],
      );
      return (rows[0]?.indexdef as string | undefined) ?? null;
    };
    const primaryKeyColumns = async (table: string) => {
      const rows = await q(
        `SELECT kcu.column_name
           FROM information_schema.table_constraints tc
           JOIN information_schema.key_column_usage kcu
             ON tc.constraint_name = kcu.constraint_name
            AND tc.table_schema = kcu.table_schema
          WHERE tc.table_schema = 'public' AND tc.constraint_type = 'PRIMARY KEY'
            AND tc.table_name = $1`,
        [table],
      );
      return rows.map((r: any) => r.column_name);
    };

    const usersUid = await column('users', 'uid');
    assert(usersUid?.data_type === 'text' && usersUid?.is_nullable === 'NO', 'B: users.uid is text NOT NULL');

    const studyMetaJson = await column('user_study_state', 'meta_json');
    assert(
      studyMetaJson?.data_type === 'text' && studyMetaJson?.is_nullable === 'NO' &&
        String(studyMetaJson?.column_default ?? '').includes("'{}'"),
      'B: user_study_state.meta_json is text NOT NULL with default \'{}\' (0001_study_state_meta)',
    );

    const docId = await indexDef('documents_document_id_unique');
    assert(!!docId && docId.includes('UNIQUE') && docId.includes('document_id'), 'B: documents.document_id has a unique index');
    const bookIdIdx = await indexDef('documents_book_id_unique');
    assert(!!bookIdIdx && bookIdIdx.includes('UNIQUE') && bookIdIdx.includes('book_id'), 'B: documents.book_id has a unique index');

    const fkRows = await q(
      `SELECT ccu.table_name AS ref_table, ccu.column_name AS ref_column
         FROM information_schema.table_constraints tc
         JOIN information_schema.key_column_usage kcu
           ON tc.constraint_name = kcu.constraint_name
          AND tc.table_schema = kcu.table_schema
         JOIN information_schema.constraint_column_usage ccu
           ON tc.constraint_name = ccu.constraint_name
          AND tc.table_schema = ccu.table_schema
        WHERE tc.table_schema = 'public' AND tc.constraint_type = 'FOREIGN KEY'
          AND tc.table_name = 'user_study_state' AND kcu.column_name = 'user_id'`,
    );
    assert(
      fkRows.length === 1 && fkRows[0].ref_table === 'users' && fkRows[0].ref_column === 'id',
      'B: user_study_state.user_id is a FK → users.id',
    );

    const entIdx = await indexDef('entitlements_uid_product_unique');
    assert(
      !!entIdx && entIdx.includes('UNIQUE') && entIdx.includes('uid') && entIdx.includes('product_id'),
      'B: entitlements unique index entitlements_uid_product_unique on (uid, product_id)',
    );

    const plcIdx = await indexDef('paid_lesson_completions_uid_lesson_unique');
    assert(
      !!plcIdx && plcIdx.includes('UNIQUE') && plcIdx.includes('uid') &&
        plcIdx.includes('product_id') && plcIdx.includes('lesson_id'),
      'B: paid_lesson_completions unique index on (uid, product_id, lesson_id)',
    );

    const scorePct = await column('paid_mock_results', 'score_pct');
    assert(
      scorePct?.data_type === 'double precision' && scorePct?.is_nullable === 'NO',
      'B: paid_mock_results.score_pct is double precision NOT NULL',
    );
    const passedCol = await column('paid_mock_results', 'passed');
    assert(
      passedCol?.data_type === 'boolean' && String(passedCol?.column_default ?? '').includes('false'),
      'B: paid_mock_results.passed is boolean with default false',
    );

    const certVerifyIdx = await indexDef('certificates_verify_id_unique');
    assert(!!certVerifyIdx && certVerifyIdx.includes('UNIQUE') && certVerifyIdx.includes('verify_id'), 'B: certificates unique index on verify_id');
    const certUidIdx = await indexDef('certificates_uid_product_unique');
    assert(
      !!certUidIdx && certUidIdx.includes('UNIQUE') && certUidIdx.includes('uid') && certUidIdx.includes('product_id'),
      'B: certificates unique index on (uid, product_id)',
    );

    const saleId = await column('paid_sales', 'id');
    assert(saleId?.data_type === 'text', 'B: paid_sales.id is text');
    assert(
      (await primaryKeyColumns('paid_sales')).includes('id'),
      'B: paid_sales.id is the primary key',
    );
    assert(
      saleId?.column_default === null && saleId?.is_identity === 'NO',
      'B: paid_sales.id is NOT a serial/identity column (no default, not identity)',
    );
    const saleOrderIdx = await indexDef('paid_sales_provider_order_unique');
    assert(
      !!saleOrderIdx && saleOrderIdx.includes('UNIQUE') && saleOrderIdx.includes('provider_order_id'),
      'B: paid_sales unique index paid_sales_provider_order_unique on provider_order_id',
    );
    assert(
      !!saleOrderIdx && saleOrderIdx.includes('WHERE') && saleOrderIdx.includes('IS NOT NULL'),
      `B: paid_sales_provider_order_unique is a PARTIAL index (indexdef carries a WHERE predicate)`,
    );

    assert(
      (await primaryKeyColumns('paid_processed_webhook_events')).includes('event_id'),
      'B: paid_processed_webhook_events.event_id is the primary key',
    );

    const attemptId = await column('paid_mock_attempts', 'id');
    assert(
      attemptId?.data_type === 'text' && (await primaryKeyColumns('paid_mock_attempts')).includes('id'),
      'B: paid_mock_attempts.id is a text primary key',
    );
    const expiresAt = await column('paid_mock_attempts', 'expires_at');
    assert(
      expiresAt?.is_nullable === 'NO' && expiresAt?.column_default === null,
      'B: paid_mock_attempts.expires_at is NOT NULL with NO default',
    );
    const questionIds = await column('paid_mock_attempts', 'question_ids');
    assert(questionIds?.is_nullable === 'NO', 'B: paid_mock_attempts.question_ids is NOT NULL');

    // --- Part C: idempotency ---------------------------------------------------
    const migCountBefore = Number(
      (await q(`SELECT count(*)::int AS count FROM drizzle.__drizzle_migrations`))[0]?.count ?? 0,
    );
    const secondRun = await migrateModule.runDatabaseMigrations();
    assert(
      secondRun.status === 'up-to-date' && secondRun.appliedCount === 0,
      `C: second runDatabaseMigrations() reports 'up-to-date' with appliedCount 0 (got '${secondRun.status}', ${secondRun.appliedCount})`,
    );
    const migCountAfter = Number(
      (await q(`SELECT count(*)::int AS count FROM drizzle.__drizzle_migrations`))[0]?.count ?? 0,
    );
    assert(
      migCountBefore === 2 && migCountAfter === 2,
      `C: drizzle.__drizzle_migrations still holds exactly 2 rows after the second run (before ${migCountBefore}, after ${migCountAfter})`,
    );

    // --- Part D: store round-trips ---------------------------------------------
    const entitlements = await import('../src/lib/paid/entitlements');
    const completion = await import('../src/lib/paid/completion');
    const certificates = await import('../src/lib/paid/certificates');
    const mockAttempts = await import('../src/lib/paid/mockAttempts');
    const sales = await import('../src/lib/paid/sales');
    const dbUsers = await import('../src/db/users');

    const PRODUCT = completion.PAID_COURSE_PRODUCT_ID;
    const LESSONS = completion.PAID_COURSE_LESSON_IDS;
    const suffix = crypto.randomBytes(4).toString('hex');
    const entUid = `migtest-ent-${suffix}`;
    const certUid = `migtest-cert-${suffix}`;

    // Entitlements: grant → has → duplicate grant stays 1 row → revoke.
    assert(entitlements.entitlementStoreBackend() === 'postgres', 'D: entitlementStoreBackend() is postgres');
    await entitlements.grantEntitlement({ uid: entUid, productId: PRODUCT, provider: 'fixture' });
    assert(await entitlements.hasActiveEntitlement(entUid, PRODUCT), 'D: hasActiveEntitlement true after grantEntitlement');
    await entitlements.grantEntitlement({ uid: entUid, productId: PRODUCT, provider: 'fixture' });
    const entRows = await q(`SELECT count(*)::int AS count FROM entitlements WHERE uid = $1 AND product_id = $2`, [entUid, PRODUCT]);
    assert(Number(entRows[0]?.count) === 1, `D: duplicate grantEntitlement leaves exactly 1 entitlements row (got ${entRows[0]?.count})`);
    await entitlements.revokeEntitlement({ uid: entUid, productId: PRODUCT });
    assert(!(await entitlements.hasActiveEntitlement(entUid, PRODUCT)), 'D: hasActiveEntitlement false after revokeEntitlement');

    // Completion: lesson mark + mock pass read back through the state seam.
    assert(completion.completionStoreBackend() === 'postgres', 'D: completionStoreBackend() is postgres');
    await entitlements.grantEntitlement({ uid: certUid, productId: PRODUCT, provider: 'fixture' });
    const mark = await completion.markLessonComplete(certUid, LESSONS[0]);
    assert(mark.ok, 'D: markLessonComplete succeeds for an entitled user');
    const mockPass = await completion.recordMockPass(certUid, 'mock-mcq-full', 90);
    assert(mockPass.ok && mockPass.record.passed === true, 'D: recordMockPass records a pass at 90%');
    const stateAfterMark = await completion.getCompletionState(certUid);
    assert(
      stateAfterMark.completedLessonIds.includes(LESSONS[0]) && stateAfterMark.hasMockPass,
      'D: getCompletionState reads back the lesson completion and the mock pass',
    );

    // Certificates: complete the course for the throwaway uid, issue, verify.
    assert(certificates.certificateStoreBackend() === 'postgres', 'D: certificateStoreBackend() is postgres');
    for (const lessonId of LESSONS) {
      const r = await completion.markLessonComplete(certUid, lessonId);
      if (!r.ok) throw new Error(`setup failed marking lesson ${lessonId}`);
    }
    const issued = await certificates.issueCertificate(certUid, 'Migration Tester');
    assert(issued.ok, 'D: issueCertificate succeeds for the fully-completed throwaway user');
    if (issued.ok) {
      assert(/^EEM-/.test(issued.certificate.verifyId), `D: verify ID matches /^EEM-/ (${issued.certificate.verifyId})`);
      const view = await certificates.getCertificateByVerifyId(issued.certificate.verifyId);
      assert(
        view !== null && view.displayName === 'Migration Tester' &&
          view.courseTitle === issued.certificate.courseTitle &&
          view.issuedDate === issued.certificate.issuedAt.slice(0, 10),
        'D: getCertificateByVerifyId returns the public shape (name/course/date)',
      );
      const reissued = await certificates.issueCertificate(certUid, 'Migration Tester');
      assert(
        reissued.ok && reissued.alreadyIssued && reissued.certificate.verifyId === issued.certificate.verifyId,
        'D: re-issue returns the same verify ID',
      );
    }

    // Mock attempts: create through the seam, read back through the store.
    assert(mockAttempts.mockAttemptStoreBackend() === 'postgres', 'D: mockAttemptStoreBackend() is postgres');
    const attempt = await mockAttempts.createMockAttempt(certUid, 'mock-mcq-full');
    assert(attempt.ok, 'D: createMockAttempt succeeds for an entitled user');
    if (attempt.ok) {
      const stored = await mockAttempts.getMockAttemptStore().getAttempt(attempt.attempt.id);
      assert(
        stored !== null && stored.uid === certUid && stored.status === 'open' &&
          stored.questionIds.length === attempt.attempt.questionIds.length,
        'D: getMockAttemptStore().getAttempt reads the created attempt back',
      );
    }

    // Sales: create → attach order → mark paid; webhook event recorded once.
    assert(sales.saleStoreBackend() === 'postgres', 'D: saleStoreBackend() is postgres');
    const sale = await sales.createSale({
      uid: certUid,
      email: 'migtest@example.com',
      productId: PRODUCT,
      provider: 'razorpay',
      amountPaise: 29900,
      currency: 'INR',
    });
    assert(sale.status === 'created' && typeof sale.id === 'string' && sale.id.length > 0, 'D: createSale returns a created sale with a server id');
    const orderId = `order_migtest_${suffix}`;
    const attached = await sales.attachProviderOrder(sale.id, orderId);
    assert(attached?.providerOrderId === orderId, 'D: attachProviderOrder binds the provider order id');
    const paid = await sales.markPaid({ providerOrderId: orderId, providerPaymentId: `pay_migtest_${suffix}` });
    assert(paid?.status === 'paid', 'D: markPaid transitions the sale to paid');
    const eventId = `evt_migtest_${suffix}`;
    await sales.recordProcessedEvent(eventId, 'payment.captured');
    await sales.recordProcessedEvent(eventId, 'payment.captured');
    assert(await sales.hasProcessedEvent(eventId), 'D: hasProcessedEvent true after recordProcessedEvent');
    const eventRows = await q(
      `SELECT count(*)::int AS count FROM paid_processed_webhook_events WHERE event_id = $1`,
      [eventId],
    );
    assert(
      Number(eventRows[0]?.count) === 1,
      `D: duplicate recordProcessedEvent is recorded exactly once (got ${eventRows[0]?.count} rows)`,
    );

    // src/db/users.ts: user + study state round trip.
    const userRow = await dbUsers.getOrCreateUser(certUid, 'migtest@example.com', 'Migration Tester');
    assert(userRow?.uid === certUid, 'D: getOrCreateUser returns the row for the throwaway uid');
    await dbUsers.saveUserStudyState({
      uid: certUid,
      email: 'migtest@example.com',
      displayName: 'Migration Tester',
      completedLessons: ['migtest-lesson-1'],
      bookmarks: {},
      lastReadPages: {},
      notes: {},
    });
    const studyState = await dbUsers.getUserStudyStateByUid(certUid);
    assert(
      studyState !== null && (studyState.completedLessonsJson ?? '').includes('migtest-lesson-1'),
      'D: saveUserStudyState → getUserStudyStateByUid round trip',
    );

    // src/db/users.ts: document record round trip.
    const bookId = `migtest-book-${suffix}`;
    await dbUsers.insertDocumentRecord({
      documentId: `migtest-doc-${suffix}`,
      bookId,
      ownerUid: certUid,
      filename: 'migtest.pdf',
      byteLength: 1234,
      sha256: 'migtest-sha',
      storageUri: `private://uploads/migtest-${suffix}.pdf`,
      uploadStatus: 'UPLOADED',
      indexingStatus: 'UPLOADED',
    });
    const docRow = await dbUsers.getDocumentRecordByBookId(bookId);
    assert(docRow !== null && docRow.ownerUid === certUid, 'D: insertDocumentRecord → getDocumentRecordByBookId round trip');
    const ownedDocs = await dbUsers.listDocumentRecordsByOwnerUid(certUid);
    assert(ownedDocs.some((d: any) => d.bookId === bookId), 'D: listDocumentRecordsByOwnerUid includes the inserted record');
    await dbUsers.deleteDocumentRecord(bookId);
    assert((await dbUsers.getDocumentRecordByBookId(bookId)) === null, 'D: deleteDocumentRecord removes the record');

    // Row cleanup for the throwaway uids (the database itself is dropped
    // in the finally below, which is the final cleanup).
    await q(`DELETE FROM entitlements WHERE uid = ANY($1)`, [[entUid, certUid]]).catch(() => undefined);
  } finally {
    try {
      await testClient?.end();
    } catch {
      /* already closed */
    }
    try {
      // Live connections to the throwaway DB (the shared app pool) would
      // block DROP DATABASE, so terminate them first.
      await adminClient.query(
        `SELECT pg_terminate_backend(pid) FROM pg_stat_activity
          WHERE datname = $1 AND pid <> pg_backend_pid()`,
        [throwawayDb],
      );
      await adminClient.query(`DROP DATABASE IF EXISTS "${throwawayDb}"`);
      console.log(`Dropped throwaway database ${throwawayDb}`);
    } catch (dropErr) {
      console.error(`⚠️ Failed to drop throwaway database ${throwawayDb}:`, dropErr);
    }
    try {
      await adminClient.end();
    } catch {
      /* already closed */
    }
  }

  console.log(`\nDB MIGRATION TESTS: ${passCount}/${passCount + failCount} passed`);
  return failCount > 0 ? 1 : 0;
}

main()
  .then(async (code) => {
    try {
      await (globalThis as any)._postgresPool?.end();
    } catch {
      /* pool already closed */
    }
    process.exit(code);
  })
  .catch(async (err) => {
    console.error(`\n❌ runDbMigrationTests FAILED: ${err instanceof Error ? err.message : err}`);
    console.log(`DB MIGRATION TESTS: ${passCount}/${passCount + failCount + 1} passed`);
    try {
      await (globalThis as any)._postgresPool?.end();
    } catch {
      /* pool already closed */
    }
    process.exit(1);
  });
