// src/lib/studyState/studyStateSync.ts
// REM-013 / REMEDIATION FIX 9: client for the server study-state API
// (GET/PUT /api/user/study-state) plus the small orchestration seams
// App.tsx builds on. This module is deliberately free of React and of
// any storage access: App owns the local state and the localStorage
// persistence; this module only talks to the server and sanitizes what
// comes back through the shared merge module
// (src/lib/studyState/mergeStudyState.ts).
//
// Fail-soft contract: both network functions THROW on any failure
// (network error, non-2xx, success:false, malformed body). Callers
// catch and keep the local state untouched — local state is always
// the source of truth when the server cannot be reached (which, until
// a database is configured — REM-005 — is the expected production
// behaviour: the route answers 500 and the app simply works offline).

import { getAuthIdToken } from '../firebase';
import {
  emptyStudyStateMeta,
  sanitizeStudyStateData,
  sanitizeStudyStateMeta,
  type StudyStateData,
  type StudyStateMeta,
} from './mergeStudyState';

export interface StudyStateSnapshot {
  data: StudyStateData;
  meta: StudyStateMeta;
}

/** Optional dependency injection, for unit tests (Worker C). */
export interface StudyStateSyncDeps {
  getToken?: () => Promise<string | null>;
  fetchFn?: typeof fetch;
}

const STUDY_STATE_URL = '/api/user/study-state';

/** Sync is enabled exactly when a user is signed in. */
export function isStudySyncEnabled(
  user: { uid: string } | null | undefined,
): boolean {
  return !!user;
}

async function resolveDeps(deps?: StudyStateSyncDeps): Promise<{
  fetchFn: typeof fetch;
  headers: Record<string, string>;
}> {
  const getToken = deps?.getToken ?? getAuthIdToken;
  const fetchFn = deps?.fetchFn ?? fetch;
  const token = await getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return { fetchFn, headers };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function parseJsonBody(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function assertSuccess(res: Response, body: unknown, action: string): void {
  if (!res.ok) {
    throw new Error(`study-state ${action} failed: HTTP ${res.status}`);
  }
  if (!isPlainRecord(body) || body.success !== true) {
    throw new Error(`study-state ${action} failed: unsuccessful response`);
  }
}

function snapshotFromStateRecord(
  state: Record<string, unknown>,
  topLevelMeta: unknown,
): StudyStateSnapshot {
  const data = sanitizeStudyStateData({
    completedLessons: state.completedLessons,
    bookmarks: state.bookmarks,
    lastReadPages: state.lastReadPages,
    notes: state.notes,
  });
  // GET carries meta inside the state payload; PUT returns it at the
  // top level. Accept either location.
  const rawMeta = state.meta !== undefined ? state.meta : topLevelMeta;
  const meta =
    rawMeta !== undefined
      ? sanitizeStudyStateMeta(rawMeta)
      : emptyStudyStateMeta();
  return { data, meta };
}

/**
 * Fetch the server's persisted snapshot for the signed-in user.
 * Returns null when the server has no persisted state yet
 * (hasPersistedState false). Throws on any failure.
 */
export async function fetchStudyStateSnapshot(
  deps?: StudyStateSyncDeps,
): Promise<StudyStateSnapshot | null> {
  const { fetchFn, headers } = await resolveDeps(deps);
  const res = await fetchFn(STUDY_STATE_URL, { method: 'GET', headers });
  const body = await parseJsonBody(res);
  assertSuccess(res, body, 'fetch');
  const record = body as Record<string, unknown>;
  if (record.hasPersistedState !== true || !isPlainRecord(record.state)) {
    return null;
  }
  return snapshotFromStateRecord(record.state, record.meta);
}

/**
 * Push a snapshot to the server. The server merges it with its stored
 * copy and returns the authoritative merged snapshot
 * `{ success, updatedAt, state, meta }`, which is sanitized and
 * returned here. With `replace: true` the server replaces its stored
 * datasets with the pushed ones (used by progress reset). Throws on
 * any failure; the caller's local state stays untouched.
 */
export async function pushStudyStateSnapshot(
  snapshot: StudyStateSnapshot,
  opts?: { replace?: boolean },
  deps?: StudyStateSyncDeps,
): Promise<StudyStateSnapshot> {
  const { fetchFn, headers } = await resolveDeps(deps);
  const res = await fetchFn(STUDY_STATE_URL, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      completedLessons: snapshot.data.completedLessons,
      bookmarks: snapshot.data.bookmarks,
      lastReadPages: snapshot.data.lastReadPages,
      notes: snapshot.data.notes,
      meta: snapshot.meta,
      ...(opts?.replace ? { replace: true } : {}),
    }),
  });
  const body = await parseJsonBody(res);
  assertSuccess(res, body, 'push');
  const record = body as Record<string, unknown>;
  if (isPlainRecord(record.state)) {
    return snapshotFromStateRecord(record.state, record.meta);
  }
  // A success response without a state payload: nothing authoritative
  // came back, so hand the caller its own (sanitized) snapshot.
  return {
    data: sanitizeStudyStateData(snapshot.data),
    meta: sanitizeStudyStateMeta(snapshot.meta),
  };
}
