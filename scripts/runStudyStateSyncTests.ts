// scripts/runStudyStateSyncTests.ts
//
// REM-013 / REM-027 / REM-024 — study-state sync proof suite (Fix 9).
//
// Proves:
//   Part A — mergeStudyState + diffStudyStateMeta (pure): union
//            completions, per-key latest-wins with tombstones, tie
//            rules, note conflict resolution, sanitizers, diff stamping.
//   Part B — per-user storage scoping + legacy adoption
//            (src/lib/userStorage.ts) against a Map-backed Storage stub.
//   Part C — server store vs real Postgres (env-driven, house pattern
//            from runDbMigrationTests.ts): migrations apply 0000+0001,
//            snapshot round-trip, per-user isolation, the stale-device
//            audit scenario, tombstones, and replace semantics through
//            src/db/users.ts public seams. SKIPPED (exit 0 for this
//            part only) when no test Postgres is configured.
//   Part D — sync client (src/lib/studyState/studyStateSync.ts) with
//            stubbed deps: enablement, fetch/push parsing, merged
//            result wins, error throwing, auth header + URL.
//   Part E — backup compatibility: scoped keys are exported and
//            validate through src/lib/backupService.ts.
//
// Connection settings for Part C come from the environment:
//   SYNC_TEST_SQL_HOST / SYNC_TEST_SQL_USER / SYNC_TEST_SQL_PASSWORD
//   (falling back to MIGRATION_TEST_SQL_*, then SQL_*).

import crypto from 'node:crypto';
import { Client } from 'pg';

import {
  emptyStudyStateData,
  emptyStudyStateMeta,
  mergeStudyState,
  diffStudyStateMeta,
  sanitizeStudyStateData,
  sanitizeStudyStateMeta,
  type StudyStateData,
  type StudyStateMeta,
  type StudyStateNote,
} from '../src/lib/studyState/mergeStudyState';
import {
  LEARNING_STORAGE_KEYS,
  LEGACY_STATE_OWNER_KEY,
  STUDY_META_KEY,
  scopedStorageKey,
  setActiveStorageUid,
  adoptLegacyLearningState,
} from '../src/lib/userStorage';
import {
  isStudySyncEnabled,
  fetchStudyStateSnapshot,
  pushStudyStateSnapshot,
} from '../src/lib/studyState/studyStateSync';
import {
  collectLocalStorageExport,
  validateLocalStorageValue,
} from '../src/lib/backupService';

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
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const note = (id: string, text: string, date = '2026-01-01', page = 1): StudyStateNote => ({ id, page, text, date });
function data(partial: Partial<StudyStateData>): StudyStateData {
  return { ...emptyStudyStateData(), ...partial };
}
function meta(partial: Partial<StudyStateMeta>): StudyStateMeta {
  return { ...emptyStudyStateMeta(), ...partial };
}

// ---------------------------------------------------------------------------
// Part A — merge + diff (pure)
// ---------------------------------------------------------------------------
function partA() {
  console.log('\n--- Part A: merge + diff (pure) ---');

  // Completion union
  {
    const r = mergeStudyState(
      { data: data({ completedLessons: ['L1', 'L2'] }), meta: meta({}) },
      { data: data({ completedLessons: ['L2', 'L3'] }), meta: meta({}) },
    );
    assert(eq(r.data.completedLessons, ['L1', 'L2', 'L3']), 'A: completion union');
  }

  // Bookmark newer-side wins both directions
  {
    const aNewer = mergeStudyState(
      { data: data({ bookmarks: { book1: [3] } }), meta: meta({ bookmarks: { book1: 2000 } }) },
      { data: data({ bookmarks: { book1: [1] } }), meta: meta({ bookmarks: { book1: 1000 } }) },
    );
    assert(eq(aNewer.data.bookmarks, { book1: [3] }), 'A: bookmark newer side wins (a newer)');
    const bNewer = mergeStudyState(
      { data: data({ bookmarks: { book1: [1] } }), meta: meta({ bookmarks: { book1: 1000 } }) },
      { data: data({ bookmarks: { book1: [3] } }), meta: meta({ bookmarks: { book1: 2000 } }) },
    );
    assert(eq(bNewer.data.bookmarks, { book1: [3] }), 'A: bookmark newer side wins (b newer)');
  }

  // Bookmark tombstone deletes
  {
    const r = mergeStudyState(
      { data: data({ bookmarks: { book1: [1] } }), meta: meta({ bookmarks: { book1: 1000 } }) },
      { data: data({}), meta: meta({ bookmarks: { book1: 2000 } }) },
    );
    assert(eq(r.data.bookmarks, {}), 'A: bookmark tombstone (newer, key absent) deletes');
    assert(r.meta.bookmarks['book1'] === 2000, 'A: bookmark tombstone ts retained in result meta');
  }

  // Bookmark exact-tie unions pages
  {
    const r = mergeStudyState(
      { data: data({ bookmarks: { book1: [1, 3] } }), meta: meta({ bookmarks: { book1: 1000 } }) },
      { data: data({ bookmarks: { book1: [2, 3] } }), meta: meta({ bookmarks: { book1: 1000 } }) },
    );
    assert(eq(r.data.bookmarks, { book1: [1, 2, 3] }), 'A: bookmark exact tie unions pages');
  }

  // lastReadPages newer wins + tie takes max
  {
    const newer = mergeStudyState(
      { data: data({ lastReadPages: { book1: 10 } }), meta: meta({ lastReadPages: { book1: 1000 } }) },
      { data: data({ lastReadPages: { book1: 50 } }), meta: meta({ lastReadPages: { book1: 2000 } }) },
    );
    assert(newer.data.lastReadPages['book1'] === 50, 'A: lastReadPages newer wins');
    const tie = mergeStudyState(
      { data: data({ lastReadPages: { book1: 50 } }), meta: meta({ lastReadPages: { book1: 1000 } }) },
      { data: data({ lastReadPages: { book1: 30 } }), meta: meta({ lastReadPages: { book1: 1000 } }) },
    );
    assert(tie.data.lastReadPages['book1'] === 50, 'A: lastReadPages tie takes max page');
  }

  // Notes union by id across books
  {
    const r = mergeStudyState(
      { data: data({ notes: { book1: [note('n1', 'a1')], book2: [note('n2', 'a2')] } }), meta: meta({}) },
      { data: data({ notes: { book1: [note('n3', 'b3')], book3: [note('n4', 'b4')] } }), meta: meta({}) },
    );
    const ids = (b: string) => (r.data.notes[b] ?? []).map((n) => n.id).sort();
    assert(
      eq(ids('book1'), ['n1', 'n3']) && eq(ids('book2'), ['n2']) && eq(ids('book3'), ['n4']),
      'A: notes union by id across books',
    );
  }

  // Note content conflict: meta ts, then note.date, then b-wins
  {
    const byTs = mergeStudyState(
      { data: data({ notes: { book1: [note('n1', 'from-a', '2026-01-01')] } }), meta: meta({ notes: { 'book1:n1': 2000 } }) },
      { data: data({ notes: { book1: [note('n1', 'from-b', '2026-06-01')] } }), meta: meta({ notes: { 'book1:n1': 1000 } }) },
    );
    assert(byTs.data.notes['book1'][0].text === 'from-a', 'A: note conflict resolved by meta ts (newer ts wins despite older date)');
    const byDate = mergeStudyState(
      { data: data({ notes: { book1: [note('n1', 'from-a', '2026-02-01')] } }), meta: meta({ notes: { 'book1:n1': 1000 } }) },
      { data: data({ notes: { book1: [note('n1', 'from-b', '2026-01-01')] } }), meta: meta({ notes: { 'book1:n1': 1000 } }) },
    );
    assert(byDate.data.notes['book1'][0].text === 'from-a', 'A: note conflict tie on ts resolved by later note.date');
    const bWins = mergeStudyState(
      { data: data({ notes: { book1: [note('n1', 'from-a', '2026-01-01')] } }), meta: meta({ notes: { 'book1:n1': 1000 } }) },
      { data: data({ notes: { book1: [note('n1', 'from-b', '2026-01-01')] } }), meta: meta({ notes: { 'book1:n1': 1000 } }) },
    );
    assert(bWins.data.notes['book1'][0].text === 'from-b', 'A: note conflict full tie resolved b-wins');
  }

  // Note tombstones
  {
    const legacyDeleted = mergeStudyState(
      { data: data({ notes: { book1: [note('n1', 'legacy')] } }), meta: meta({}) },
      { data: data({}), meta: meta({ notes: { 'book1:n1': 1000 } }) },
    );
    assert(eq(legacyDeleted.data.notes, {}), 'A: note tombstone deletes a legacy (ts 0) note');
    const newerSurvives = mergeStudyState(
      { data: data({ notes: { book1: [note('n1', 'newer')] } }), meta: meta({ notes: { 'book1:n1': 2000 } }) },
      { data: data({}), meta: meta({ notes: { 'book1:n1': 1000 } }) },
    );
    assert(
      newerSurvives.data.notes['book1']?.[0]?.text === 'newer',
      'A: note tombstone does NOT delete a note whose other-side ts is newer',
    );
  }

  // Result meta carries per-key max ts
  {
    const r = mergeStudyState(
      { data: data({ bookmarks: { b1: [1] }, lastReadPages: { b1: 1 } }), meta: meta({ bookmarks: { b1: 1000 }, lastReadPages: { b1: 3000 }, notes: { 'bk:n1': 500 }, updatedAt: 1000 }) },
      { data: data({ bookmarks: { b1: [2] }, lastReadPages: { b1: 2 } }), meta: meta({ bookmarks: { b1: 2000 }, lastReadPages: { b1: 1500 }, notes: { 'bk:n1': 900 }, updatedAt: 2000 }) },
    );
    assert(
      r.meta.bookmarks['b1'] === 2000 && r.meta.lastReadPages['b1'] === 3000 && r.meta.notes['bk:n1'] === 900 && r.meta.updatedAt === 3000,
      'A: result meta carries per-key max ts (and updatedAt is the overall max)',
    );
  }

  // Sanitize drops garbage without throwing
  {
    let threw = false;
    let cleanData: StudyStateData = emptyStudyStateData();
    let cleanMeta: StudyStateMeta = emptyStudyStateMeta();
    try {
      cleanData = sanitizeStudyStateData({
        completedLessons: ['L1', 42, null, 'L2', 'L1'],
        bookmarks: { book1: [1, Number.NaN, 3], bookBad: 'nope' },
        lastReadPages: { book1: Number.NaN, book2: 7 },
        notes: {
          book1: [
            { id: 'n1', page: 2, text: 'ok', date: '2026-01-01' },
            { page: 1, text: 'no id' },
            { id: 'n2', page: 1 },
            'garbage',
          ],
        },
      } as unknown);
      cleanMeta = sanitizeStudyStateMeta({
        bookmarks: { b1: -5, b2: 100 },
        lastReadPages: { b1: Number.NaN },
        notes: {},
        updatedAt: -1,
      } as unknown);
      // Garbage top-level inputs must not throw either.
      sanitizeStudyStateData(null);
      sanitizeStudyStateData('junk');
      sanitizeStudyStateMeta(undefined);
      mergeStudyState({ data: null as any, meta: null as any }, { data: undefined as any, meta: undefined as any });
    } catch {
      threw = true;
    }
    assert(!threw, 'A: sanitize/merge never throw on garbage');
    assert(eq(cleanData.completedLessons, ['L1', 'L2']), 'A: sanitize drops non-string lesson ids (and dedupes)');
    assert(eq(cleanData.bookmarks, { book1: [1, 3] }), 'A: sanitize drops NaN bookmark pages and non-array bookmarks');
    assert(eq(cleanData.lastReadPages, { book2: 7 }), 'A: sanitize drops NaN lastReadPages');
    assert(
      cleanData.notes['book1']?.length === 1 && cleanData.notes['book1'][0].id === 'n1',
      'A: sanitize drops notes without id/text',
    );
    assert(
      eq(cleanMeta.bookmarks, { b2: 100 }) && eq(cleanMeta.lastReadPages, {}) && cleanMeta.updatedAt === 0,
      'A: sanitize drops negative / NaN meta timestamps',
    );
  }

  // diffStudyStateMeta
  {
    const prevMeta = meta({ bookmarks: { b1: 100, b2: 100 }, lastReadPages: { b1: 100 }, notes: { 'book1:n1': 100 }, updatedAt: 100 });
    const prev = data({
      bookmarks: { b1: [1], b2: [2] },
      lastReadPages: { b1: 10 },
      notes: { book1: [note('n1', 'old')] },
    });
    const next = data({
      bookmarks: { b1: [1, 9], b2: [2] },
      lastReadPages: { b1: 10 },
      notes: { book1: [note('n1', 'old')] },
    });
    const out = diffStudyStateMeta(prev, next, prevMeta, 5000);
    assert(out.bookmarks['b1'] === 5000, 'A: diff stamps a changed bookmark key with now');
    assert(out.bookmarks['b2'] === 100, 'A: diff leaves an unchanged bookmark key ts untouched');
    assert(out.lastReadPages['b1'] === 100 && out.notes['book1:n1'] === 100, 'A: diff leaves unchanged lastRead/notes ts untouched');
    assert(out.updatedAt === 5000, 'A: diff sets updatedAt := now');

    const removed = diffStudyStateMeta(prev, data({}), prevMeta, 6000);
    assert(
      removed.bookmarks['b1'] === 6000 && removed.bookmarks['b2'] === 6000 &&
        removed.lastReadPages['b1'] === 6000 && removed.notes['book1:n1'] === 6000,
      'A: diff stamps removals (tombstones) for bookmarks, lastReadPages and notes',
    );

    const reordered = diffStudyStateMeta(
      data({ bookmarks: { b1: [2, 1] } }),
      data({ bookmarks: { b1: [1, 2] } }),
      meta({ bookmarks: { b1: 100 } }),
      7000,
    );
    assert(reordered.bookmarks['b1'] === 100, 'A: diff ignores pure bookmark page reordering (page-SET compare)');
  }
}

// ---------------------------------------------------------------------------
// Part B — scoping + adoption (Map-backed Storage stub)
// ---------------------------------------------------------------------------
class MapStorage {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  clear(): void {
    this.map.clear();
  }
  get length(): number {
    return this.map.size;
  }
  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }
}

function partB() {
  console.log('\n--- Part B: scoping + adoption ---');
  assert(LEARNING_STORAGE_KEYS.length === 13, `B: LEARNING_STORAGE_KEYS has 13 keys (got ${LEARNING_STORAGE_KEYS.length})`);
  assert(STUDY_META_KEY === 'elec_study_state_meta_v1', 'B: STUDY_META_KEY exact');

  // Guest = base verbatim (module starts in guest scope).
  let setThrew = false;
  try {
    setActiveStorageUid(null);
  } catch {
    setThrew = true;
  }
  assert(!setThrew, 'B: setActiveStorageUid(null) in Node (window undefined) does not throw');
  assert(scopedStorageKey('elec_completed_lessons') === 'elec_completed_lessons', 'B: scopedStorageKey guest (no uid) = base verbatim');
  assert(scopedStorageKey('elec_completed_lessons', null) === 'elec_completed_lessons', 'B: scopedStorageKey explicit null = base verbatim');
  assert(scopedStorageKey('elec_completed_lessons', 'userA') === 'elec_completed_lessons__u_userA', 'B: scopedStorageKey uid format exact');

  // setActiveStorageUid changes the default scope and must not throw.
  try {
    setActiveStorageUid('userZ');
    assert(scopedStorageKey('elec_completed_lessons') === 'elec_completed_lessons__u_userZ', 'B: scopedStorageKey defaults to the active uid');
    setActiveStorageUid(null);
    assert(scopedStorageKey('elec_completed_lessons') === 'elec_completed_lessons', 'B: scopedStorageKey returns to guest after setActiveStorageUid(null)');
  } catch (e) {
    fail('B: setActiveStorageUid with a uid in Node does not throw', e);
  }

  // Seed legacy keys with known payloads.
  const storage = new MapStorage();
  const payloads: Record<string, string> = {};
  for (const base of LEARNING_STORAGE_KEYS) {
    payloads[base] = `legacy::${base}`;
    storage.setItem(base, payloads[base]);
  }
  // Realistic payloads for the two keys the task names explicitly.
  payloads['elec_completed_lessons'] = JSON.stringify(['lesson-1', 'lesson-2', 'lesson-3']);
  storage.setItem('elec_completed_lessons', payloads['elec_completed_lessons']);
  payloads['elec_book_notes'] = JSON.stringify({ book1: [{ id: 'n1', page: 4, text: 'hello', date: '2026-01-01' }] });
  storage.setItem('elec_book_notes', payloads['elec_book_notes']);
  const legacyBefore = LEARNING_STORAGE_KEYS.map((k) => storage.getItem(k));

  const adoptedA = adoptLegacyLearningState('uidA', storage);
  assert(
    eq([...adoptedA].sort(), [...LEARNING_STORAGE_KEYS].sort()),
    'B: adopt for uid A returns all seeded base keys',
  );
  assert(
    LEARNING_STORAGE_KEYS.every((base) => storage.getItem(scopedStorageKey(base, 'uidA')) === payloads[base]),
    'B: A-scoped copies are byte-identical to the legacy payloads',
  );
  assert(
    eq(LEARNING_STORAGE_KEYS.map((k) => storage.getItem(k)), legacyBefore),
    'B: legacy values are UNCHANGED after adoption',
  );
  assert(storage.getItem(LEGACY_STATE_OWNER_KEY) === 'uidA', 'B: adoption claims the marker for uid A');

  const adoptedB = adoptLegacyLearningState('uidB', storage);
  assert(eq(adoptedB, []), 'B: adopt for uid B (marker = A) returns []');
  assert(
    LEARNING_STORAGE_KEYS.every((base) => storage.getItem(scopedStorageKey(base, 'uidB')) === null),
    'B: adopt for uid B creates no B-scoped copies of legacy data',
  );

  // Re-adopt for A does not overwrite a changed A-scoped key.
  const changedKey = 'elec_completed_lessons';
  storage.setItem(scopedStorageKey(changedKey, 'uidA'), JSON.stringify(['lesson-99']));
  const reAdopted = adoptLegacyLearningState('uidA', storage);
  assert(
    storage.getItem(scopedStorageKey(changedKey, 'uidA')) === JSON.stringify(['lesson-99']),
    'B: re-adopt for A does not overwrite an A-scoped key that has since changed',
  );
  assert(!reAdopted.includes(changedKey), 'B: re-adopt does not report the changed key as adopted');

  // Empty legacy still claims the marker.
  const emptyStorage = new MapStorage();
  const adoptedEmpty = adoptLegacyLearningState('uidC', emptyStorage);
  assert(eq(adoptedEmpty, []) && emptyStorage.getItem(LEGACY_STATE_OWNER_KEY) === 'uidC', 'B: adoption with empty legacy returns [] but still claims the marker');
}

// ---------------------------------------------------------------------------
// Part C — server store vs real Postgres (env-driven)
// ---------------------------------------------------------------------------
async function partC() {
  console.log('\n--- Part C: server store vs real Postgres ---');
  const testHost =
    process.env.SYNC_TEST_SQL_HOST || process.env.MIGRATION_TEST_SQL_HOST || process.env.SQL_HOST;
  const testUser =
    process.env.SYNC_TEST_SQL_USER || process.env.MIGRATION_TEST_SQL_USER || process.env.SQL_USER;
  const testPassword =
    process.env.SYNC_TEST_SQL_PASSWORD || process.env.MIGRATION_TEST_SQL_PASSWORD || process.env.SQL_PASSWORD;
  const adminDbName =
    process.env.SYNC_TEST_SQL_DB || process.env.MIGRATION_TEST_SQL_DB || process.env.SQL_DB_NAME || 'postgres';

  if (!testHost?.trim()) {
    console.log(
      'SKIPPED — Part C: no test Postgres configured (set SYNC_TEST_SQL_HOST, ' +
        'SYNC_TEST_SQL_USER and SYNC_TEST_SQL_PASSWORD to run the server-store proofs)',
    );
    return;
  }

  const LOCAL_SQL_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);
  const testSsl = LOCAL_SQL_HOSTS.has(testHost.trim().toLowerCase())
    ? undefined
    : { rejectUnauthorized: true };
  const throwawayDb = `eem_synctest_${process.pid}_${crypto.randomBytes(4).toString('hex')}`;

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

    // Point the app modules at the throwaway DB BEFORE importing them.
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

    const migrateModule = await import('../src/db/migrate');
    const firstRun = await migrateModule.runDatabaseMigrations();
    assert(
      firstRun.status === 'applied',
      `C: runDatabaseMigrations() reports 'applied' on a fresh DB (got '${firstRun.status}')`,
    );
    const migRows = await q(`SELECT count(*)::int AS count FROM drizzle.__drizzle_migrations`);
    assert(Number(migRows[0]?.count) === 2, `C: fresh DB records 2 migrations (0000 + 0001) (got ${migRows[0]?.count})`);
    const metaCol = await q(
      `SELECT data_type, is_nullable, column_default FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'user_study_state' AND column_name = 'meta_json'`,
    );
    assert(
      metaCol.length === 1 && metaCol[0].data_type === 'text',
      'C: user_study_state.meta_json exists after migrations (0001 applied), type text',
    );

    const dbUsers = await import('../src/db/users');
    const suffix = crypto.randomBytes(4).toString('hex');
    const uidA = `synctest-a-${suffix}`;
    const uidB = `synctest-b-${suffix}`;
    const email = 'synctest@example.com';

    // (i) Round-trip data + meta exactly.
    const v1Data = {
      completedLessons: ['L1'],
      bookmarks: { book1: [1, 2] },
      lastReadPages: { book1: 10 },
      notes: { book1: [note('n1', 'hello', '2026-01-01', 1)] },
    };
    const v1Meta = meta({ bookmarks: { book1: 1000 }, lastReadPages: { book1: 1000 }, notes: { 'book1:n1': 1000 }, updatedAt: 1000 });
    await dbUsers.saveUserStudyState({ uid: uidA, email, displayName: 'Sync A', ...v1Data, meta: v1Meta });
    const snap1 = await dbUsers.getUserStudyStateSnapshotByUid(uidA);
    assert(snap1 !== null, 'C(i): snapshot exists after save for user A');
    assert(snap1 !== null && eq(snap1.data, v1Data), 'C(i): snapshot data round-trips exactly');
    assert(snap1 !== null && eq(snap1.meta, v1Meta), 'C(i): snapshot meta round-trips exactly');

    // (ii) User B is separate / null.
    const snapB = await dbUsers.getUserStudyStateSnapshotByUid(uidB);
    assert(snapB === null, 'C(ii): user B snapshot is null — no bleed from user A');

    // (iii) THE AUDIT SCENARIO: newer v2, then a stale whole-blob save.
    const v2Data = {
      completedLessons: ['L1', 'L2'],
      bookmarks: { book1: [3] },
      lastReadPages: { book1: 50 },
      notes: { book1: [note('n1', 'hello', '2026-01-01', 1)] },
    };
    const v2Meta = meta({ bookmarks: { book1: 2000 }, lastReadPages: { book1: 2000 }, notes: { 'book1:n1': 2000 }, updatedAt: 2000 });
    await dbUsers.saveUserStudyState({ uid: uidA, email, displayName: 'Sync A', ...v2Data, meta: v2Meta });

    const staleData = {
      completedLessons: ['L1'],
      bookmarks: { book1: [1] },
      lastReadPages: { book1: 10 },
      notes: { book1: [note('n1', 'hello', '2026-01-01', 1)] },
    };
    const staleMeta = meta({ bookmarks: { book1: 1000 }, lastReadPages: { book1: 1000 }, notes: { 'book1:n1': 1000 }, updatedAt: 1000 });
    await dbUsers.saveUserStudyState({ uid: uidA, email, displayName: 'Sync A', ...staleData, meta: staleMeta });
    const snapAfterStale = await dbUsers.getUserStudyStateSnapshotByUid(uidA);
    assert(snapAfterStale !== null && eq(snapAfterStale.data.bookmarks, { book1: [3] }), 'C(iii): stale save keeps newer bookmarks book1=[3]');
    assert(snapAfterStale !== null && snapAfterStale.data.lastReadPages['book1'] === 50, 'C(iii): stale save keeps newer lastReadPages book1=50');
    assert(
      snapAfterStale !== null && snapAfterStale.data.completedLessons.includes('L2') && snapAfterStale.data.completedLessons.includes('L1'),
      'C(iii): stale save keeps completion L2 (union) — the stale write clobbered nothing',
    );

    // (iv) Tombstones: stale does not delete a newer note; newer does.
    await dbUsers.saveUserStudyState({
      uid: uidA,
      email,
      displayName: 'Sync A',
      completedLessons: ['L1', 'L2'],
      bookmarks: {},
      lastReadPages: {},
      notes: {},
      meta: meta({ notes: { 'book1:n1': 1500 }, updatedAt: 1500 }),
    });
    const snapStaleTomb = await dbUsers.getUserStudyStateSnapshotByUid(uidA);
    assert(
      (snapStaleTomb?.data.notes['book1'] ?? []).some((n) => n.id === 'n1'),
      'C(iv): a stale-side tombstone does NOT delete a newer note',
    );
    await dbUsers.saveUserStudyState({
      uid: uidA,
      email,
      displayName: 'Sync A',
      completedLessons: ['L1', 'L2'],
      bookmarks: {},
      lastReadPages: {},
      notes: {},
      meta: meta({ notes: { 'book1:n1': 3000 }, updatedAt: 3000 }),
    });
    const snapNewTomb = await dbUsers.getUserStudyStateSnapshotByUid(uidA);
    assert(
      !(snapNewTomb?.data.notes['book1'] ?? []).some((n) => n.id === 'n1'),
      'C(iv): a newer tombstone DOES delete the note',
    );

    // (v) replace:true overwrites wholesale.
    const resetData = {
      completedLessons: ['LX'],
      bookmarks: { book9: [9] },
      lastReadPages: { book9: 9 },
      notes: { book9: [note('nx', 'reset', '2026-03-01', 9)] },
    };
    const resetMeta = meta({ bookmarks: { book9: 4000 }, lastReadPages: { book9: 4000 }, notes: { 'book9:nx': 4000 }, updatedAt: 4000 });
    await dbUsers.saveUserStudyState({ uid: uidA, email, displayName: 'Sync A', ...resetData, meta: resetMeta, replace: true });
    const snapReset = await dbUsers.getUserStudyStateSnapshotByUid(uidA);
    assert(snapReset !== null && eq(snapReset.data, resetData), 'C(v): replace:true overwrites the datasets wholesale');
    assert(snapReset !== null && eq(snapReset.meta, resetMeta), 'C(v): replace:true overwrites the meta wholesale');
  } finally {
    try {
      await testClient?.end();
    } catch {
      /* already closed */
    }
    try {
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
    try {
      await (globalThis as any)._postgresPool?.end();
    } catch {
      /* pool already closed */
    }
    // The shared pool is closed now; drop the global so nothing reuses it.
    (globalThis as any)._postgresPool = undefined;
  }
}

// ---------------------------------------------------------------------------
// Part D — sync client (stubbed deps)
// ---------------------------------------------------------------------------
function stubResponse(body: unknown, init?: { ok?: boolean; status?: number }) {
  return {
    ok: init?.ok ?? true,
    status: init?.status ?? 200,
    json: async () => body,
  } as Response;
}

async function partD() {
  console.log('\n--- Part D: sync client (stubbed deps) ---');
  assert(isStudySyncEnabled(null) === false, 'D: isStudySyncEnabled(null) === false');
  assert(isStudySyncEnabled(undefined) === false, 'D: isStudySyncEnabled(undefined) === false');
  assert(isStudySyncEnabled({ uid: 'u1' }) === true, 'D: isStudySyncEnabled({uid}) === true');

  const getToken = async () => 'stub-token-123';

  // hasPersistedState:false → null; also capture URL + Authorization.
  let capturedUrl: unknown = null;
  let capturedInit: any = null;
  const noState = await fetchStudyStateSnapshot({
    getToken,
    fetchFn: (async (url: unknown, init: unknown) => {
      capturedUrl = url;
      capturedInit = init;
      return stubResponse({ success: true, hasPersistedState: false });
    }) as typeof fetch,
  });
  assert(noState === null, 'D: fetch with hasPersistedState:false returns null');
  assert(capturedUrl === '/api/user/study-state', `D: fetch URL is '/api/user/study-state' (got ${String(capturedUrl)})`);
  assert(
    capturedInit?.headers?.Authorization === 'Bearer stub-token-123',
    'D: fetch Authorization header carried the stub token',
  );
  assert(capturedInit?.method === 'GET', 'D: fetch uses GET');

  // State payload → parsed {data, meta} with meta read from state.meta.
  const withState = await fetchStudyStateSnapshot({
    getToken,
    fetchFn: (async () =>
      stubResponse({
        success: true,
        hasPersistedState: true,
        state: {
          completedLessons: ['L1'],
          bookmarks: { b1: [1] },
          lastReadPages: { b1: 5 },
          notes: {},
          meta: { bookmarks: { b1: 111 }, lastReadPages: {}, notes: {}, updatedAt: 111 },
        },
      })) as typeof fetch,
  });
  assert(
    withState !== null && eq(withState.data.completedLessons, ['L1']) && withState.data.lastReadPages['b1'] === 5,
    'D: fetch parses a state payload into {data, meta}',
  );
  assert(withState !== null && withState.meta.bookmarks['b1'] === 111 && withState.meta.updatedAt === 111, 'D: fetch reads meta from state.meta');

  // Push returns the server's merged snapshot — the RETURNED one wins.
  let pushUrl: unknown = null;
  let pushInit: any = null;
  const pushed = await pushStudyStateSnapshot(
    { data: data({ completedLessons: ['L1'] }), meta: meta({ updatedAt: 100 }) },
    {},
    {
      getToken,
      fetchFn: (async (url: unknown, init: unknown) => {
        pushUrl = url;
        pushInit = init;
        return stubResponse({
          success: true,
          updatedAt: '2026-01-01T00:00:00.000Z',
          state: { completedLessons: ['L1', 'L2'], bookmarks: { b9: [9] }, lastReadPages: {}, notes: {} },
          meta: { bookmarks: { b9: 999 }, lastReadPages: {}, notes: {}, updatedAt: 999 },
        });
      }) as typeof fetch,
    },
  );
  assert(
    eq(pushed.data.completedLessons, ['L1', 'L2']) && eq(pushed.data.bookmarks, { b9: [9] }) && pushed.meta.updatedAt === 999,
    'D: push returns the server merged snapshot (returned snapshot wins over what was sent)',
  );
  assert(pushUrl === '/api/user/study-state' && pushInit?.method === 'PUT' && pushInit?.headers?.Authorization === 'Bearer stub-token-123', 'D: push uses PUT to the study-state URL with the stub token');

  // Errors throw.
  let threw500 = false;
  try {
    await fetchStudyStateSnapshot({
      getToken,
      fetchFn: (async () => stubResponse({ success: false }, { ok: false, status: 500 })) as typeof fetch,
    });
  } catch {
    threw500 = true;
  }
  assert(threw500, 'D: fetchFn returning {ok:false, status:500} throws');

  let threwSuccessFalse = false;
  try {
    await pushStudyStateSnapshot(
      { data: emptyStudyStateData(), meta: emptyStudyStateMeta() },
      {},
      {
        getToken,
        fetchFn: (async () => stubResponse({ success: false })) as typeof fetch,
      },
    );
  } catch {
    threwSuccessFalse = true;
  }
  assert(threwSuccessFalse, 'D: {success:false} response throws');
}

// ---------------------------------------------------------------------------
// Part E — backup compatibility
// ---------------------------------------------------------------------------
function partE() {
  console.log('\n--- Part E: backup compatibility ---');
  const storage = new MapStorage();
  (globalThis as any).localStorage = storage;
  try {
    storage.setItem('elec_completed_lessons__u_testA', JSON.stringify(['L1', 'L2']));
    storage.setItem('elec_completed_lessons', JSON.stringify(['L0']));
    storage.setItem('unrelated_key', 'should-not-export');
    const exported = collectLocalStorageExport();
    assert('elec_completed_lessons__u_testA' in exported, 'E: collectLocalStorageExport includes the scoped key');
    assert('elec_completed_lessons' in exported, 'E: collectLocalStorageExport includes the legacy key');
    assert(!('unrelated_key' in exported), 'E: collectLocalStorageExport excludes non-app keys');
    assert(
      validateLocalStorageValue('elec_completed_lessons__u_testA', JSON.stringify(['L1'])) === true,
      'E: validateLocalStorageValue(scoped elec_completed_lessons key, valid JSON array string) is true (generic path)',
    );
  } finally {
    delete (globalThis as any).localStorage;
  }
}

async function main(): Promise<number> {
  partA();
  partB();
  await partC();
  await partD();
  partE();
  console.log(`\nSTUDY STATE SYNC TESTS: ${passCount}/${passCount + failCount} passed`);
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
    console.error(`\n❌ runStudyStateSyncTests FAILED: ${err instanceof Error ? err.message : err}`);
    console.log(`STUDY STATE SYNC TESTS: ${passCount}/${passCount + failCount + 1} passed`);
    try {
      await (globalThis as any)._postgresPool?.end();
    } catch {
      /* pool already closed */
    }
    process.exit(1);
  });
