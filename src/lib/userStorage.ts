// src/lib/userStorage.ts
// REM-024 / REMEDIATION FIX 9: per-user namespacing of learning state.
//
// Until now every learner on a shared device shared ONE set of
// localStorage keys: signing in as a different person showed (and
// overwrote) the previous person's progress. Learning-state keys are
// now scoped per signed-in user:
//
//   guest (no sign-in)  -> the legacy base key, byte-identical to the
//                          historical behaviour (`elec_completed_lessons`)
//   signed-in user      -> `${base}__u_${uid}`
//
// Preferences (theme, math engine, reader settings), the lesson cache
// and other non-learning keys are deliberately NOT scoped — they are
// device settings, not a learner's record.

/** The 13 localStorage learning-state base keys (unscoped / guest form). */
export const LEARNING_STORAGE_KEYS = [
  'elec_completed_lessons',
  'elec_book_bookmarks',
  'elec_last_read_pages',
  'elec_book_notes',
  'elec_component_completed_lessons',
  'elec_component_bookmarks',
  'elec_component_notes',
  'eem_component_quiz_drafts_v1',
  'eem_concept_mastery_v1',
  'eem_lesson_practice_drafts_v1',
  'eem_calculator_draft_v1',
  'eem_workbench_saved_circuits_v1',
  'eem_research_history_v1',
] as const;

/** Session-scoped learning keys (sessionStorage, same scoping rule). */
export const SESSION_LEARNING_KEYS = [
  'eem_mentor_messages_v1',
  'eem-mcq-session-v1',
] as const;

/**
 * Base key of the study-state sync metadata (per-key change timestamps
 * used by the merge in src/lib/studyState/mergeStudyState.ts). Scoped
 * via scopedStorageKey like the other learning keys, but NOT part of
 * legacy adoption — no legacy copy of it exists.
 */
export const STUDY_META_KEY = 'elec_study_state_meta_v1';

/** Marker recording which uid first adopted the legacy (guest) keys. */
export const LEGACY_STATE_OWNER_KEY = 'elec_legacy_state_owner_v1';

/** Dispatched on window whenever the active storage scope changes. */
export const USER_SCOPE_CHANGED_EVENT = 'ee-user-scope-changed';

let activeUid: string | null = null;

/** The uid whose scope is currently active, or null for the guest scope. */
export function getActiveStorageUid(): string | null {
  return activeUid;
}

/**
 * Resolve a base learning key for a user scope. With no uid (guest) the
 * base key is returned unchanged — guest storage is byte-identical to
 * the pre-scoping app. `uid` defaults to the module-held active uid.
 */
export function scopedStorageKey(base: string, uid: string | null = activeUid): string {
  return uid ? `${base}__u_${uid}` : base;
}

/**
 * Set the active storage scope. Dispatches 'ee-user-scope-changed' on
 * window when (and only when) the scope actually changes, so stores
 * with in-memory caches can reload from the newly active keys.
 */
export function setActiveStorageUid(uid: string | null): void {
  const next = uid || null;
  if (next === activeUid) return;
  activeUid = next;
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(USER_SCOPE_CHANGED_EVENT));
    } catch {
      // dispatch must never throw into the caller
    }
  }
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

/**
 * One-time migration per REM-024's prescription: the legacy (guest)
 * keys migrate to the FIRST signed-in user.
 *
 * - Marker (`elec_legacy_state_owner_v1`) absent  -> this uid becomes
 *   the owner (marker is written) and adoption runs.
 * - Marker === uid                                -> adoption runs
 *   (idempotent catch-up for keys written by the guest store later).
 * - Marker present and !== uid                    -> adopt nothing: a
 *   later, different user must never inherit the first user's legacy
 *   state.
 *
 * Adoption copies each legacy value VERBATIM into the scoped key when
 * the scoped key is absent. The legacy key is never deleted or
 * modified — it remains the guest store. Returns the base keys that
 * were adopted. All storage access is defensive: a throwing storage
 * (quota, blocked, private mode) simply adopts nothing.
 */
export function adoptLegacyLearningState(
  uid: string,
  storage: StorageLike | null = defaultStorage(),
): string[] {
  if (!uid || !storage) return [];
  let owner: string | null = null;
  try {
    owner = storage.getItem(LEGACY_STATE_OWNER_KEY);
  } catch {
    return [];
  }
  if (owner !== null && owner !== uid) return [];
  if (owner === null) {
    try {
      storage.setItem(LEGACY_STATE_OWNER_KEY, uid);
    } catch {
      return [];
    }
  }
  const adopted: string[] = [];
  for (const base of LEARNING_STORAGE_KEYS) {
    try {
      if (storage.getItem(scopedStorageKey(base, uid)) !== null) continue;
      const legacy = storage.getItem(base);
      if (legacy === null) continue;
      storage.setItem(scopedStorageKey(base, uid), legacy);
      adopted.push(base);
    } catch {
      // one bad key must not stop the rest of the adoption
    }
  }
  return adopted;
}
