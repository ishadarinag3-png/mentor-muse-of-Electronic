// src/lib/workbench/persistence/workbenchStore.ts
import { WorkbenchSaveState } from '../types';
import { safeSetItem } from '../../safeStorage';
import { scopedStorageKey } from '../../userStorage';

const STORAGE_KEY = 'eem_workbench_saved_circuits_v1';

export function getSavedWorkbenchCircuits(): WorkbenchSaveState[] {
  try {
    const raw = localStorage.getItem(scopedStorageKey(STORAGE_KEY));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(item => item && item.schemaVersion === 1);
    }
    return [];
  } catch {
    return [];
  }
}

export function saveWorkbenchCircuit(presetId: string, presetName: string, componentValues: Record<string, number>, userNotes?: string): WorkbenchSaveState {
  const existing = getSavedWorkbenchCircuits();
  const newState: WorkbenchSaveState = {
    schemaVersion: 1,
    id: `wb_${presetId}_${Date.now()}`,
    presetId,
    presetName,
    savedAt: new Date().toISOString(),
    componentValues: { ...componentValues },
    userNotes
  };

  const updated = [newState, ...existing.filter(item => item.id !== newState.id)].slice(0, 20); // Keep last 20
  // FA-029: guarded write — a quota/blocked-storage failure can no longer
  // throw into the click handler; it surfaces via the safe-storage notice.
  safeSetItem(scopedStorageKey(STORAGE_KEY), JSON.stringify(updated));
  return newState;
}

export function deleteSavedWorkbenchCircuit(id: string): void {
  const existing = getSavedWorkbenchCircuits();
  const filtered = existing.filter(item => item.id !== id);
  safeSetItem(scopedStorageKey(STORAGE_KEY), JSON.stringify(filtered));
}
