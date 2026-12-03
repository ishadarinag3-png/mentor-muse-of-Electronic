// src/lib/research/researchHistoryStore.ts
import { ResearchSession } from './types';
import { scopedStorageKey } from '../userStorage';

const STORAGE_KEY = 'eem_research_history_v1';
const MAX_SAVED_SESSIONS = 25;

export function loadSavedResearchSessions(): ResearchSession[] {
  try {
    const raw = localStorage.getItem(scopedStorageKey(STORAGE_KEY));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (err) {
    console.warn('Failed to load saved research history:', err);
    return [];
  }
}

export function saveResearchSession(session: ResearchSession): void {
  try {
    const existing = loadSavedResearchSessions();
    // Filter out duplicates with the same id or exact query
    const filtered = existing.filter(s => s.id !== session.id && s.query.toLowerCase() !== session.query.toLowerCase());
    const updated = [session, ...filtered].slice(0, MAX_SAVED_SESSIONS);
    localStorage.setItem(scopedStorageKey(STORAGE_KEY), JSON.stringify(updated));
  } catch (err) {
    console.warn('Failed to save research session:', err);
  }
}

export function deleteSavedResearchSession(sessionId: string): ResearchSession[] {
  try {
    const existing = loadSavedResearchSessions();
    const updated = existing.filter(s => s.id !== sessionId);
    localStorage.setItem(scopedStorageKey(STORAGE_KEY), JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn('Failed to delete research session:', err);
    return [];
  }
}

export function clearAllResearchSessions(): void {
  try {
    localStorage.removeItem(scopedStorageKey(STORAGE_KEY));
  } catch (err) {
    console.warn('Failed to clear research sessions:', err);
  }
}
