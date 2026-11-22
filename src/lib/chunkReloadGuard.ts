/**
 * Chunk self-heal guard (Knight's phone report, 2026-11-22).
 *
 * Failure class: a returning visitor's browser holds the PREVIOUS
 * deploy's app shell. When they open a lazy section, that shell asks
 * for a chunk file the new deploy no longer ships; the server's SPA
 * fallback answers with index.html, the browser rejects it
 * ("'text/html' is not a valid JavaScript MIME type") and the section
 * error boundary shows "Unable to load …". The live build is healthy —
 * the visitor's shell is simply stale, and ONE full-page reload (which
 * fetches the fresh shell + fresh chunk names) cures it.
 *
 * This module is the machinery for that cure, kept pure/storage-free
 * at its core so scripts/runChunkHealTests.ts can prove the logic:
 *
 *   - isChunkLoadError() classifies the stale-shell error family
 *     (dynamic-import failure / chunk 404 / MIME mismatch) and nothing
 *     else — genuine render bugs must NOT trigger a reload.
 *   - decideChunkRecovery() is the loop-safety rule: at most ONE
 *     automatic reload per CHUNK_RELOAD_WINDOW_MS. If a chunk fails
 *     again inside the window, the build itself is broken and the
 *     caller must show the error screen instead of looping.
 *   - withChunkHeal() wraps React.lazy import factories: a chunk that
 *     loads successfully CLEARS the guard, so a later deploy can heal
 *     again; a failed chunk leaves the guard to the boundary.
 *
 * Storage is sessionStorage (per-tab, survives the healing reload,
 * dies with the tab). If sessionStorage is unavailable (hardened
 * private mode), an in-memory fallback is used — it cannot survive a
 * reload, which weakens the loop guard to the time window of a single
 * page lifetime; that trade-off is accepted and documented rather than
 * crashing on storage access.
 */

export const CHUNK_RELOAD_GUARD_KEY = 'eem_chunk_self_heal_last_reload_at';

/** Minimum spacing between two automatic self-heal reloads. */
export const CHUNK_RELOAD_WINDOW_MS = 60_000;

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const memoryFallback = new Map<string, string>();
const memoryStorage: KeyValueStorage = {
  getItem: (k) => (memoryFallback.has(k) ? (memoryFallback.get(k) as string) : null),
  setItem: (k, v) => {
    memoryFallback.set(k, v);
  },
  removeItem: (k) => {
    memoryFallback.delete(k);
  },
};

/** sessionStorage when usable, else the in-memory fallback. */
export function resolveChunkHealStorage(): KeyValueStorage {
  try {
    if (typeof sessionStorage !== 'undefined') {
      const probe = '__eem_chunk_heal_probe__';
      sessionStorage.setItem(probe, '1');
      sessionStorage.removeItem(probe);
      return sessionStorage;
    }
  } catch {
    /* fall through to memory storage */
  }
  return memoryStorage;
}

const CHUNK_ERROR_PATTERNS = [
  'dynamically imported module', // Chrome: "Failed to fetch dynamically imported module" / "error loading dynamically imported module" (Firefox)
  'Loading chunk', // webpack-style chunk failure wording
  'Importing a module script failed', // Safari
  'valid JavaScript MIME type', // Chrome/Edge MIME mismatch: "'text/html' is not a valid JavaScript MIME type"
  'MIME type', // Firefox: "Loading module … was blocked because of a disallowed MIME type"
] as const;

/**
 * True only for the stale-shell / chunk-delivery error family.
 * Deliberately narrow: render errors, TypeErrors and app bugs return
 * false so the boundary keeps showing them (a reload cannot fix them).
 */
export function isChunkLoadError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const name = (error as { name?: unknown }).name;
  if (name === 'ChunkLoadError') return true;
  const message = (error as { message?: unknown }).message;
  if (typeof message !== 'string') return false;
  return CHUNK_ERROR_PATTERNS.some((p) => message.includes(p));
}

export type ChunkRecoveryDecision = 'reload' | 'show-error';

/**
 * The loop-safety rule, pure: reload is allowed only when no automatic
 * reload has happened within the window. A second chunk failure inside
 * the window means the fresh shell ALSO failed — a genuinely broken
 * build — so the error screen must show instead of reloading forever.
 */
export function decideChunkRecovery(
  lastReloadAtMs: number | null,
  nowMs: number,
  windowMs: number = CHUNK_RELOAD_WINDOW_MS
): ChunkRecoveryDecision {
  if (lastReloadAtMs === null || !Number.isFinite(lastReloadAtMs)) return 'reload';
  return nowMs - lastReloadAtMs >= windowMs ? 'reload' : 'show-error';
}

export function readChunkReloadStamp(storage: KeyValueStorage = resolveChunkHealStorage()): number | null {
  try {
    const raw = storage.getItem(CHUNK_RELOAD_GUARD_KEY);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export function stampChunkReload(nowMs: number, storage: KeyValueStorage = resolveChunkHealStorage()): void {
  try {
    storage.setItem(CHUNK_RELOAD_GUARD_KEY, String(nowMs));
  } catch {
    /* storage full/blocked — the in-page decision has already been made */
  }
}

/** Reset the guard: a section chunk loaded fine, so a future deploy may heal again. */
export function clearChunkReloadGuard(storage: KeyValueStorage = resolveChunkHealStorage()): void {
  try {
    storage.removeItem(CHUNK_RELOAD_GUARD_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * Called by the error boundary when a section fails to load. Returns
 * true when the caller should perform ONE full-page reload now (the
 * attempt is stamped first, so a repeat failure inside the window
 * returns false and the error screen shows). Non-chunk errors and the
 * offline case never heal by reload — offline is the caller's check,
 * kept out of this pure-ish helper on purpose.
 */
export function attemptChunkSelfHeal(
  error: unknown,
  nowMs: number = Date.now(),
  storage: KeyValueStorage = resolveChunkHealStorage()
): boolean {
  if (!isChunkLoadError(error)) return false;
  const decision = decideChunkRecovery(readChunkReloadStamp(storage), nowMs);
  if (decision !== 'reload') return false;
  stampChunkReload(nowMs, storage);
  return true;
}

/**
 * Wrap a React.lazy import factory: on success the self-heal guard is
 * cleared (the shell is demonstrably fresh); on failure the error
 * propagates untouched to the error boundary, which decides whether
 * the guarded reload applies.
 */
export function withChunkHeal<T>(factory: () => Promise<T>): () => Promise<T> {
  return () =>
    factory().then((mod) => {
      clearChunkReloadGuard();
      return mod;
    });
}
