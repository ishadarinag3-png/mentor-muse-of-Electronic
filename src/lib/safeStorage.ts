// src/lib/safeStorage.ts
// FA-029: one shared safe-storage helper. Every localStorage write that goes
// through here is guarded: a throwing setItem (quota full, storage blocked,
// private-mode SecurityError) can never crash an effect or a click handler.
// Failures are NOT swallowed silently — the first failure per page session
// dispatches a window event that App.tsx turns into a one-time, dismissible
// user notice ("Storage is full or blocked — progress can't be saved on
// this device").

export const STORAGE_FAILURE_EVENT = 'ee-storage-failure';

let failureNotified = false;

/** Test/reset hook: allow the one-time notice to be shown again. */
export function resetStorageFailureNotification(): void {
  failureNotified = false;
}

function notifyStorageFailure(key: string, err: unknown): void {
  console.warn(`[safeStorage] write failed for "${key}":`, err);
  if (failureNotified) return;
  failureNotified = true;
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(STORAGE_FAILURE_EVENT, { detail: { key } }));
    } catch {
      // dispatch must never throw into the caller
    }
  }
}

export function safeGetItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Returns true when the value was actually persisted. */
export function safeSetItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    notifyStorageFailure(key, err);
    return false;
  }
}

/** JSON convenience wrapper over safeSetItem. */
export function safeSetJson(key: string, value: unknown): boolean {
  try {
    return safeSetItem(key, JSON.stringify(value));
  } catch (err) {
    notifyStorageFailure(key, err);
    return false;
  }
}

export function safeRemoveItem(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (err) {
    notifyStorageFailure(key, err);
    return false;
  }
}
