import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ArrowLeft, AlertTriangle, BookOpen, GraduationCap, Home, X } from 'lucide-react';
import { NavigationTab } from './types';
import { Header } from './components/common/Header';
import { SidePanel } from './components/common/SidePanel';
import { BreadcrumbTrail, BreadcrumbSegment } from './components/common/BreadcrumbTrail';
import { OverviewSection } from './components/overview/OverviewSection';
import { Suspense } from 'react';
import { LazySectionFallback } from './components/common/LazySectionFallback';
import { SectionErrorBoundary } from './components/common/SectionErrorBoundary';
import type { ActiveSyllabusLessonBreadcrumbInfo } from './components/syllabus/ElectronicsSyllabusSection';
import { withChunkHeal } from './lib/chunkReloadGuard';

// Lazy-loaded Application Sections (Deferred until tab activation).
// Every factory is wrapped in withChunkHeal (2026-11-22): a chunk that
// loads successfully clears the self-heal reload guard, so if a LATER
// deploy strands this shell, SectionErrorBoundary may auto-reload once
// more. A failed chunk propagates to that boundary untouched.
const CurriculumSection = React.lazy(withChunkHeal(() =>
  import('./components/curriculum/CurriculumSection').then(m => ({ default: m.CurriculumSection }))
));
const ElectronicsSyllabusSection = React.lazy(withChunkHeal(() =>
  import('./components/syllabus/ElectronicsSyllabusSection').then(m => ({ default: m.ElectronicsSyllabusSection }))
));
const ComponentLibrarySection = React.lazy(withChunkHeal(() =>
  import('./components/componentLibrary/ComponentLibrarySection').then(m => ({ default: m.ComponentLibrarySection }))
));
const BooksSection = React.lazy(withChunkHeal(() =>
  import('./components/books/BooksSection').then(m => ({ default: m.BooksSection }))
));
const CalculatorSection = React.lazy(withChunkHeal(() =>
  import('./components/calculator/CalculatorSection').then(m => ({ default: m.CalculatorSection }))
));
const WorkbenchSection = React.lazy(withChunkHeal(() =>
  import('./components/workbench/WorkbenchSection').then(m => ({ default: m.WorkbenchSection }))
));
const MentorSection = React.lazy(withChunkHeal(() =>
  import('./components/mentor/MentorSection').then(m => ({ default: m.MentorSection }))
));
const ResearchSection = React.lazy(withChunkHeal(() =>
  import('./components/research/ResearchSection').then(m => ({ default: m.ResearchSection }))
));
const McqSection = React.lazy(withChunkHeal(() =>
  import('./components/mcq/McqSection').then(m => ({ default: m.McqSection }))
));
const PaidCourseSection = React.lazy(withChunkHeal(() => import('./components/paidcourse/PaidCourseSection').then(m => ({ default: m.PaidCourseSection }))));
const VerifyCertificatePage = React.lazy(withChunkHeal(() => import('./components/paidcourse/VerifyCertificatePage').then(m => ({ default: m.VerifyCertificatePage }))));

// Lazy-loaded Full-screen & Secondary Modals (Deferred until opened)
const FullScreenStudyModal = React.lazy(withChunkHeal(() =>
  import('./components/study/FullScreenStudyModal').then(m => ({ default: m.FullScreenStudyModal }))
));
const BookReaderModal = React.lazy(withChunkHeal(() =>
  import('./components/books/BookReaderModal').then(m => ({ default: m.BookReaderModal }))
));
const StorageManagementModal = React.lazy(withChunkHeal(() =>
  import('./components/books/StorageManagementModal').then(m => ({ default: m.StorageManagementModal }))
));
const SettingsModal = React.lazy(withChunkHeal(() =>
  import('./components/settings/SettingsModal').then(m => ({ default: m.SettingsModal }))
));

import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import {
  CURRICULUM_LESSON_INDEX,
  CURRICULUM_LESSON_ID_SET,
  SYLLABUS_ONLY_LESSON_ID_SET,
  getLightweightLessonHierarchy,
  getLightweightModuleById,
  getLightweightLevelById,
  getLightweightSyllabusFolderById,
  resolveCurriculumLessonIdFromIndex
} from './lib/curriculum/curriculumIndex';
import { BOOKS_LIBRARY } from './lib/books/libraryData';
import { CurriculumLesson } from './lib/curriculum/types';
import { BookMetadata } from './lib/books/types';
import { auth, signInWithGoogle, signOutUser, onAuthStateChanged, User } from './lib/firebase';
// Tracker removal (Knight's order, 2026-11-17): the study trackers —
// daily goals, the study streak, and study-time telemetry — were deleted
// from the app to keep it simple. Their localStorage keys are purged once
// on startup (below) so no dead tracker data lingers on device or leaks
// into backups; nothing writes them any more.
const TRACKER_STORAGE_KEYS = [
  'elec_daily_study_streak',
  'elec_study_streak_days',
  'elec_last_active_date',
  'elec_total_study_time_seconds',
  'elec_daily_study_seconds_map',
  'elec_session_study_seconds',
  'elec_daily_completed_lessons_by_date',
  'elec_daily_goal_target_minutes',
  'elec_daily_goal_target_lessons'
] as const;
import { safeSetItem, safeRemoveItem, STORAGE_FAILURE_EVENT } from './lib/safeStorage';
import {
  STUDY_META_KEY,
  adoptLegacyLearningState,
  scopedStorageKey,
  setActiveStorageUid
} from './lib/userStorage';
import {
  emptyStudyStateMeta,
  mergeStudyState,
  diffStudyStateMeta,
  sanitizeStudyStateMeta,
  type StudyStateData,
  type StudyStateMeta
} from './lib/studyState/mergeStudyState';
import {
  fetchStudyStateSnapshot,
  pushStudyStateSnapshot,
  type StudyStateSnapshot
} from './lib/studyState/studyStateSync';
import { getDisplayPreferences, applyDisplayPreferencesToDOM } from './lib/themeService';

// FA-058: map Firebase Auth error codes to short, human reasons for the
// auth-failure banner. Unknown errors get a plain retry message — the raw
// code/message is never shown to the learner.
function humaniseAuthError(err: unknown, action: 'in' | 'out'): string {
  const code = (err as { code?: string } | null)?.code || '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'The Google sign-in window was closed before sign-in finished. Click Sign In to try again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in window. Allow popups for this site, then click Sign In again.';
    case 'auth/network-request-failed':
      return 'A network error stopped it. Check your connection, then try again.';
    case 'auth/unauthorized-domain':
      return 'This site is not authorised for Google sign-in. Please try again later.';
    case 'auth/operation-not-allowed':
      return 'Google sign-in is not enabled for this app right now. Please try again later.';
    case 'auth/too-many-requests':
      return 'Too many attempts in a row. Wait a moment, then try again.';
    default:
      return action === 'in'
        ? 'Sign-in did not complete. Click Sign In to try again.'
        : 'Sign-out did not complete. Please try again.';
  }
}

interface NavigationSnapshot {
  tab: NavigationTab;
  syllabusFolderId: string | null;
  curriculumLesson?: CurriculumLesson | null;
  syllabusLessonId?: string | null;
  syllabusLessonTitle?: string | null;
  book?: BookMetadata | null;
  bookPage?: number;
  label: string;
}

// FA-002: localStorage values are untrusted input. A value that is valid JSON
// but the wrong shape (written by an older app version, an extension, or a
// manual edit) used to flow straight into state and crash the app on every
// load (`new Set(...)` / iteration over a non-array). These loaders validate
// the parsed shape, keep any salvageable valid entries, and fall back to an
// empty state for anything corrupt or wrong-typed.
type BookNote = { id: string; page: number; text: string; date: string; quote?: string };

const isPlainRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const parseStoredJson = (key: string): unknown => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : undefined;
  } catch {
    return undefined;
  }
};

// REM-024 / FIX 9: the four loaders take the storage key to read, so the
// same shape validation serves the guest (legacy) keys and each
// signed-in user's scoped keys. The defaults are the legacy literals,
// so module-init / guest behaviour is byte-identical to before.
const loadCompletedLessonIds = (key: string = 'elec_completed_lessons'): string[] => {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(key);
  } catch {
    return [];
  }
  // FA-025a: first run is genuinely empty. The historical default
  // ['ohm-dc-fundamentals'] gave every brand-new user a phantom completed
  // lesson (which is not even one of the 85 canonical lessons, so Overview
  // and Course disagreed about progress).
  if (!saved) return [];
  try {
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
};

const loadBookBookmarks = (key: string = 'elec_book_bookmarks'): Record<string, number[]> => {
  const parsed = parseStoredJson(key);
  if (!isPlainRecord(parsed)) return {};
  const out: Record<string, number[]> = {};
  for (const [bookId, pages] of Object.entries(parsed)) {
    if (Array.isArray(pages)) {
      out[bookId] = pages.filter(
        (p): p is number => typeof p === 'number' && Number.isFinite(p)
      );
    }
  }
  return out;
};

const loadLastReadPages = (key: string = 'elec_last_read_pages'): Record<string, number> => {
  const parsed = parseStoredJson(key);
  if (!isPlainRecord(parsed)) return {};
  const out: Record<string, number> = {};
  for (const [bookId, page] of Object.entries(parsed)) {
    if (typeof page === 'number' && Number.isFinite(page)) out[bookId] = page;
  }
  return out;
};

const loadBookNotes = (key: string = 'elec_book_notes'): Record<string, BookNote[]> => {
  const parsed = parseStoredJson(key);
  if (!isPlainRecord(parsed)) return {};
  const out: Record<string, BookNote[]> = {};
  for (const [bookId, notes] of Object.entries(parsed)) {
    if (Array.isArray(notes)) {
      out[bookId] = notes.filter(
        (n): n is BookNote =>
          isPlainRecord(n) && typeof n.id === 'string' && typeof n.text === 'string'
      );
    }
  }
  return out;
};

// FIX 9: the sync metadata (per-key change timestamps for the merge)
// is stored per scope under the scoped STUDY_META_KEY. Anything absent
// or corrupt recovers to an empty meta — sync then treats every local
// key as never-changed, which merges conservatively (union / local
// presence) instead of crashing.
const loadStudyStateMeta = (uid: string | null): StudyStateMeta => {
  const parsed = parseStoredJson(scopedStorageKey(STUDY_META_KEY, uid));
  return parsed === undefined ? emptyStudyStateMeta() : sanitizeStudyStateMeta(parsed);
};

// ---------------------------------------------------------------------------
// FA-005 / FA-006 / FA-007 / FA-009 — URL scheme & History-API foundation.
//
// The app stays a state-driven SPA; the URL is a projection of the existing
// navigation state, using the audit register's query-param scheme:
//   /?tab=<tabId>
//   /?tab=curriculum&lesson=<lessonId>   (an open curriculum lesson)
//   /?tab=syllabus&folder=<folderId>     (a selected syllabus folder)
//   /verify/<id>                         (public standalone certificate
//                                         verification page — not a tab)
// Plain '/' (Overview, nothing open) keeps working unchanged, so existing
// bookmarks and the PWA start_url ('/') are unaffected.
//
// Browser history and the pre-existing in-app stack (navHistory) are
// reconciled, not duplicated: a sync effect pushes exactly one browser
// entry per tab / lesson / folder change (never for a re-click of the
// active tab), and the popstate listener applies browser Back/Forward
// through the same state setters the in-app controls use, popping or
// pushing the in-app stack only for plain tab/folder transitions (lesson
// open/close never touched the in-app stack, so it is left alone there —
// except the jump-away-from-a-lesson snapshot, which is consumed when
// Back lands on that lesson again).
// ---------------------------------------------------------------------------

const VALID_TABS: readonly NavigationTab[] = [
  'overview',
  'syllabus',
  'curriculum',
  'components',
  'books',
  'calculator',
  'workbench',
  'research',
  'mentor',
  'mcq',
  'paidcourse'
];

interface BrowserNavState {
  tab: NavigationTab;
  lessonId: string | null;
  folderId: string | null;
  navIndex: number;
}

interface ParsedNav {
  tab: NavigationTab;
  lessonId: string | null;
  folderId: string | null;
  isNotFound: boolean;
  reason: string;
  verifyId: string | null;
}

const buildNavUrl = (nav: { tab: NavigationTab; lessonId: string | null; folderId: string | null }): string => {
  const params = new URLSearchParams();
  if (nav.lessonId) {
    params.set('tab', nav.tab);
    params.set('lesson', nav.lessonId);
    if (nav.folderId) params.set('folder', nav.folderId);
  } else if (nav.tab === 'syllabus' && nav.folderId) {
    params.set('tab', 'syllabus');
    params.set('folder', nav.folderId);
  } else if (nav.tab !== 'overview') {
    params.set('tab', nav.tab);
  }
  const qs = params.toString();
  return qs ? `/?${qs}` : '/';
};

// Parse the current location once. Unknown pathnames, tabs, lessons and
// folders are reported (FA-009) instead of silently landing on Overview;
// unrelated extra query params are ignored.
const parseUrlNav = (): ParsedNav => {
  const pathname = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  let isNotFound = false;
  let reason = '';
  // Public certificate verification page: /verify/<id> is a standalone
  // page, not a tab, and must not be flagged as an unknown pathname.
  let verifyId: string | null = null;
  const verifyMatch = /^\/verify\/([^/]+)\/?$/.exec(pathname);
  if (verifyMatch) {
    try {
      verifyId = decodeURIComponent(verifyMatch[1]);
    } catch {
      verifyId = verifyMatch[1];
    }
  }
  if (!verifyMatch && pathname !== '/' && pathname !== '/index.html') {
    isNotFound = true;
    reason = `No page exists at ${pathname}`;
  }
  const tabParam = params.get('tab');
  const lessonParam = params.get('lesson');
  const folderParam = params.get('folder');

  let tab: NavigationTab = 'overview';
  if (tabParam) {
    if ((VALID_TABS as readonly string[]).includes(tabParam)) {
      tab = tabParam as NavigationTab;
    } else {
      isNotFound = true;
      reason = `Unknown section "${tabParam}"`;
    }
  }

  let lessonId: string | null = null;
  if (lessonParam) {
    if (CURRICULUM_LESSON_ID_SET.has(lessonParam) || SYLLABUS_ONLY_LESSON_ID_SET.has(lessonParam)) {
      lessonId = lessonParam;
      if (!tabParam) {
        tab =
          SYLLABUS_ONLY_LESSON_ID_SET.has(lessonParam) && !CURRICULUM_LESSON_ID_SET.has(lessonParam)
            ? 'syllabus'
            : 'curriculum';
      }
    } else {
      isNotFound = true;
      reason = `Unknown lesson "${lessonParam}"`;
    }
  }

  let folderId: string | null = null;
  if (folderParam) {
    const folder = getLightweightSyllabusFolderById(folderParam);
    if (folder) {
      // A folder belongs to the syllabus; honour it when the tab is the
      // syllabus or unspecified, ignore it alongside an explicit other tab.
      if (!tabParam || tabParam === 'syllabus') {
        folderId = folder.id;
        tab = 'syllabus';
      }
    } else {
      isNotFound = true;
      reason = `Unknown syllabus folder "${folderParam}"`;
    }
  }

  return { tab, lessonId, folderId, isNotFound, reason, verifyId };
};

export const App: React.FC = () => {
  // FA-006 / FA-007: the initial location is parsed exactly once and seeds
  // the navigation state, so a refresh or a shared link restores the tab,
  // lesson and folder instead of always resetting to Overview.
  const [initialNav] = useState<ParsedNav>(() => parseUrlNav());

  // Navigation & Hierarchy State
  const [activeTab, setActiveTab] = useState<NavigationTab>(initialNav.tab);
  const [selectedCurriculumLevel, setSelectedCurriculumLevel] = useState<string>('ALL');
  const [selectedCurriculumModuleId, setSelectedCurriculumModuleId] = useState<string>('ALL');
  const [selectedSyllabusFolderId, setSelectedSyllabusFolderId] = useState<string | null>(initialNav.folderId);
  const [isNotFound, setIsNotFound] = useState<boolean>(initialNav.isNotFound);
  const [notFoundReason] = useState<string>(initialNav.reason);
  const [selectedSyllabusModuleId, setSelectedSyllabusModuleId] = useState<string | null>(null);
  const [selectedSyllabusLevel, setSelectedSyllabusLevel] = useState<number | 'ALL'>('ALL');
  const [syllabusSubTab, setSyllabusSubTab] = useState<'modules' | 'labs' | 'projects' | 'calculators' | 'workbench'>('modules');
  const [activeSyllabusLessonInfo, setActiveSyllabusLessonInfo] = useState<ActiveSyllabusLessonBreadcrumbInfo | null>(null);
  const [closeSyllabusModalSignal, setCloseSyllabusModalSignal] = useState<number>(0);
  const [navHistory, setNavHistory] = useState<NavigationSnapshot[]>([]);

  // FA-005: browser-history bookkeeping. browserNavRef mirrors the current
  // browser entry (its navIndex orders Back vs Forward); the two flags keep
  // the URL-sync effect from re-pushing state that popstate or the initial
  // deep-link restore is in the middle of applying.
  const browserNavRef = useRef<BrowserNavState>({
    tab: initialNav.tab,
    lessonId: initialNav.lessonId,
    folderId: initialNav.folderId,
    navIndex: 0
  });
  const isApplyingPopStateRef = useRef(false);
  const initialRestorePendingRef = useRef<boolean>(Boolean(initialNav.lessonId) && !initialNav.isNotFound);

  // FA-080: scroll position of the lesson list, recorded when a lesson
  // opens and restored when the reader closes back to the list.
  const lessonReturnScrollYRef = useRef<number | null>(null);
  const restoreLessonScroll = useCallback(() => {
    const y = lessonReturnScrollYRef.current;
    if (y === null) return;
    lessonReturnScrollYRef.current = null;
    // Let the list re-render after the reader unmounts before scrolling.
    window.setTimeout(() => window.scrollTo(0, y), 80);
  }, []);

  // Closing the study reader goes through the browser when the reader has
  // its own history entry, so the in-app Back button and browser Back are
  // the same action (popstate performs the actual close + scroll restore).
  const handleCloseStudyModal = useCallback(() => {
    if (browserNavRef.current.lessonId && browserNavRef.current.navIndex > 0) {
      window.history.back();
      return;
    }
    setIsStudyModalOpen(false);
    restoreLessonScroll();
  }, [restoreLessonScroll]);

  // FA-009: leaving the not-found view for Overview.
  const handleNotFoundGoHome = useCallback(() => {
    setIsNotFound(false);
    setIsStudyModalOpen(false);
    setIsBookReaderOpen(false);
    setActiveTab('overview');
    setSelectedSyllabusFolderId(null);
    const navIndex = browserNavRef.current.navIndex;
    browserNavRef.current = { tab: 'overview', lessonId: null, folderId: null, navIndex };
    window.history.replaceState({ tab: 'overview', lessonId: null, folderId: null, navIndex }, '', '/');
  }, []);

  // Tracker removal: purge the deleted trackers' localStorage keys once
  // on startup. Idempotent — after this change nothing writes them again,
  // so later runs find nothing to remove.
  useEffect(() => {
    for (const key of TRACKER_STORAGE_KEYS) {
      safeRemoveItem(key);
    }
  }, []);

  // FA-029: one-time storage-failure notice. safeStorage dispatches
  // STORAGE_FAILURE_EVENT on the first failed write of the session; the
  // banner is dismissible and never re-appears within the session.
  const [showStorageNotice, setShowStorageNotice] = useState(false);
  const storageNoticeShownRef = useRef(false);
  useEffect(() => {
    const onFailure = () => {
      if (storageNoticeShownRef.current) return;
      storageNoticeShownRef.current = true;
      setShowStorageNotice(true);
    };
    window.addEventListener(STORAGE_FAILURE_EVENT, onFailure);
    return () => window.removeEventListener(STORAGE_FAILURE_EVENT, onFailure);
  }, []);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    applyDisplayPreferencesToDOM(getDisplayPreferences());
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // FA-058: sign-in/sign-out failures used to be console-only, leaving the
  // learner clicking Sign In with zero feedback. They now surface in a
  // dismissible App-level banner (same pattern as the FA-029 storage
  // notice) with a humanised reason — never a raw Firebase error code.
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  useEffect(() => {
    if (!authNotice) return;
    const t = setTimeout(() => setAuthNotice(null), 15000);
    return () => clearTimeout(t);
  }, [authNotice]);

  const handleSignIn = async () => {
    setAuthNotice(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Sign in error:', err);
      setAuthNotice(`Sign-in failed — ${humaniseAuthError(err, 'in')}`);
    }
  };

  const handleSignOut = async () => {
    setAuthNotice(null);
    try {
      await signOutUser();
    } catch (err) {
      console.error('Sign out error:', err);
      setAuthNotice(`Sign-out failed — ${humaniseAuthError(err, 'out')}`);
    }
  };

  // Study Modal State (Part 5A)
  const [activeLesson, setActiveLesson] = useState<CurriculumLesson | null>(null);
  const [isStudyModalOpen, setIsStudyModalOpen] = useState(false);
  // FA-079: title of a lesson being opened by ID. The by-ID path must load
  // the curriculum registry before the lesson object (and with it the
  // reader's titled Suspense fallback) exists — until then this title
  // drives a fallback overlay so the wait is never a generic spinner.
  const [pendingLessonTitle, setPendingLessonTitle] = useState<string | null>(null);

  // Book Reader Modal State (Part 5B)
  const [activeBook, setActiveBook] = useState<BookMetadata | null>(null);
  const [targetBookPage, setTargetBookPage] = useState<number>(1);
  const [isBookReaderOpen, setIsBookReaderOpen] = useState(false);

  // Cross-tool jump state
  const [activeFormulaId, setActiveFormulaId] = useState<string>('ohms_law_v');
  const [activeWorkbenchPresetId, setActiveWorkbenchPresetId] = useState<string>('basic-dc-divider');
  const [mentorInitialPrompt, setMentorInitialPrompt] = useState<string>('');
  const [targetSyllabusLessonId, setTargetSyllabusLessonId] = useState<string | null>(null);
  const [targetComponentLessonId, setTargetComponentLessonId] = useState<string | null>(null);

  // Modals
  const [isStorageModalOpen, setIsStorageModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Side Panel (drawer) navigation
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);

  // Helper to push current navigation state onto history stack
  const pushCurrentStateToHistory = useCallback((customLabel?: string) => {
    const label =
      customLabel ||
      (isStudyModalOpen && activeLesson
        ? `Lesson: ${activeLesson.title}`
        : activeSyllabusLessonInfo
        ? `Lesson: ${activeSyllabusLessonInfo.title}`
        : isBookReaderOpen && activeBook
        ? `Book: ${activeBook.title} (p.${targetBookPage})`
        : activeTab === 'syllabus' && selectedSyllabusFolderId
        ? 'Syllabus Folder'
        : `Back to ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}`);

    setNavHistory((prev) => [
      ...prev.slice(-19),
      {
        tab: activeTab,
        syllabusFolderId: selectedSyllabusFolderId,
        curriculumLesson: isStudyModalOpen ? activeLesson : null,
        syllabusLessonId: activeSyllabusLessonInfo?.id || null,
        syllabusLessonTitle: activeSyllabusLessonInfo?.title || null,
        book: isBookReaderOpen ? activeBook : null,
        bookPage: isBookReaderOpen ? targetBookPage : undefined,
        label
      }
    ]);
  }, [activeTab, selectedSyllabusFolderId, isStudyModalOpen, activeLesson, activeSyllabusLessonInfo, isBookReaderOpen, activeBook, targetBookPage]);

  const handleSelectTabWithHistory = useCallback((nextTab: NavigationTab) => {
    // FA-005: re-clicking the already-active tab is a no-op — in
    // particular it must not create a duplicate browser history entry
    // (the URL-sync effect also guards on equality). The one exception
    // is leaving the FA-009 not-found view, where the click is real
    // navigation even if the underlying tab value is unchanged.
    if (nextTab === activeTab && !isStudyModalOpen && !isBookReaderOpen && !isNotFound) return;
    if (isNotFound) setIsNotFound(false);
    pushCurrentStateToHistory();
    setIsStudyModalOpen(false);
    setIsBookReaderOpen(false);
    setActiveTab(nextTab);
  }, [activeTab, isStudyModalOpen, isBookReaderOpen, isNotFound, pushCurrentStateToHistory]);

  const handleSelectSyllabusFolder = useCallback((folderId: string | null) => {
    if (folderId !== selectedSyllabusFolderId) {
      pushCurrentStateToHistory(selectedSyllabusFolderId ? 'Back to Syllabus Folder' : 'Back to All 26 Folders');
      setSelectedSyllabusFolderId(folderId);
    }
  }, [selectedSyllabusFolderId, pushCurrentStateToHistory]);

  const handleGlobalGoBack = useCallback(() => {
    if (isStudyModalOpen) {
      // FA-005: identical to browser Back from the reader (see
      // handleCloseStudyModal) — popstate closes the reader and restores
      // the list scroll position.
      handleCloseStudyModal();
      return;
    }
    if (isBookReaderOpen) {
      setIsBookReaderOpen(false);
      return;
    }
    if (activeSyllabusLessonInfo) {
      setCloseSyllabusModalSignal((prev) => prev + 1);
      return;
    }
    if (navHistory.length > 0) {
      const last = navHistory[navHistory.length - 1];
      // FA-005: plain tab/folder snapshots are mirrored in browser
      // history, so go back through the browser and let popstate apply
      // the state (it also pops this in-app stack). Book and
      // syllabus-lesson snapshots have no URL form — restore those
      // in-app exactly as before.
      if (
        !last.book &&
        !last.syllabusLessonId &&
        !browserNavRef.current.lessonId &&
        browserNavRef.current.navIndex > 0
      ) {
        window.history.back();
        return;
      }
      setNavHistory((prev) => prev.slice(0, -1));
      setActiveTab(last.tab);
      setSelectedSyllabusFolderId(last.syllabusFolderId);
      if (last.curriculumLesson) {
        setActiveLesson(last.curriculumLesson);
        setIsStudyModalOpen(true);
      } else if (last.syllabusLessonId) {
        setTargetSyllabusLessonId(last.syllabusLessonId);
      } else if (last.book) {
        setActiveBook(last.book);
        setTargetBookPage(last.bookPage || 1);
        setIsBookReaderOpen(true);
      }
      return;
    }
    if (activeTab === 'syllabus' && selectedSyllabusFolderId) {
      if (!browserNavRef.current.lessonId && browserNavRef.current.navIndex > 0) {
        window.history.back();
        return;
      }
      setSelectedSyllabusFolderId(null);
      return;
    }
    if (activeTab !== 'overview') {
      if (!browserNavRef.current.lessonId && browserNavRef.current.navIndex > 0) {
        window.history.back();
        return;
      }
      setActiveTab('overview');
    }
    // R3 fallback (Knight's phone-nav requirements, 2026-11-18): the
    // header Back button is now ALWAYS rendered, so it must never be a
    // dead control. Reaching this point means there was nothing to go
    // back to — no modal or lesson open, no in-app history, no folder —
    // so the defined fallback is Home itself: leave the not-found view
    // if that is what is showing, otherwise return to the top of the
    // page (the start of Overview).
    if (isNotFound) {
      handleNotFoundGoHome();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [isStudyModalOpen, isBookReaderOpen, activeSyllabusLessonInfo, navHistory, activeTab, selectedSyllabusFolderId, handleCloseStudyModal, isNotFound, handleNotFoundGoHome]);

  const canGoBack =
    isStudyModalOpen ||
    isBookReaderOpen ||
    Boolean(activeSyllabusLessonInfo) ||
    navHistory.length > 0 ||
    (activeTab === 'syllabus' && Boolean(selectedSyllabusFolderId)) ||
    activeTab !== 'overview';

  const latestHistoryItem = navHistory.length > 0 ? navHistory[navHistory.length - 1] : null;
  const backButtonLabel = latestHistoryItem?.label || (activeTab !== 'overview' ? 'Back to Overview' : 'Back');

  // Persistence (LocalStorage) — FA-002: all four stores load through the
  // shape-validating loaders defined above; a corrupt or wrong-type stored
  // value recovers to an empty state instead of crashing every load.
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(loadCompletedLessonIds);

  const [bookmarks, setBookmarks] = useState<Record<string, number[]>>(loadBookBookmarks);

  const [lastReadPages, setLastReadPages] = useState<Record<string, number>>(loadLastReadPages);

  const [notes, setNotes] = useState<Record<string, BookNote[]>>(loadBookNotes);

  // FIX 9 (REM-013/REM-024): per-user storage scope + study-state sync.
  // scopeUidRef mirrors currentUser?.uid for the save effects below:
  // they resolve the scoped key from the ref AT WRITE TIME, so a write
  // always lands in the scope that is active when it runs. The initial
  // scope is guest (null), so a never-signed-in session reads and
  // writes the legacy keys exactly as before — no fetch calls, same
  // keys, same values.
  const scopeUidRef = useRef<string | null>(null);
  const studyMetaRef = useRef<StudyStateMeta>(emptyStudyStateMeta());
  const prevStudyDataRef = useRef<StudyStateData | null>(null);
  const studyDataRef = useRef<StudyStateData>({
    completedLessons: completedLessonIds,
    bookmarks,
    lastReadPages,
    notes
  });
  studyDataRef.current = {
    completedLessons: completedLessonIds,
    bookmarks,
    lastReadPages,
    notes
  };
  const syncReadyRef = useRef(false);
  const syncWarnedRef = useRef(false);
  const pushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persistStudyMeta = useCallback(() => {
    safeSetItem(
      scopedStorageKey(STUDY_META_KEY, scopeUidRef.current),
      JSON.stringify(studyMetaRef.current)
    );
  }, []);

  const warnSyncOnce = useCallback((err: unknown) => {
    if (syncWarnedRef.current) return;
    syncWarnedRef.current = true;
    console.warn(
      '[studyStateSync] Server sync unavailable; keeping local study state only.',
      err
    );
  }, []);

  // Apply an authoritative/merged snapshot: the prev-data ref is set
  // BEFORE the state setters, so the change-driven push effect sees the
  // applied data as its baseline and does not echo it back to the
  // server. The four save effects persist it to the scoped keys.
  const applyStudySnapshot = useCallback(
    (snapshot: StudyStateSnapshot) => {
      prevStudyDataRef.current = snapshot.data;
      studyMetaRef.current = snapshot.meta;
      persistStudyMeta();
      setCompletedLessonIds(snapshot.data.completedLessons);
      setBookmarks(snapshot.data.bookmarks);
      setLastReadPages(snapshot.data.lastReadPages);
      setNotes(snapshot.data.notes);
    },
    [persistStudyMeta]
  );

  // Save changes to LocalStorage. FA-029: all four effects write through
  // the shared safe-storage helper — a throwing setItem (quota/blocked)
  // can no longer crash the effect; the failure surfaces once via the
  // storage notice banner instead. FIX 9: the key is the CURRENT
  // scope's key — the legacy literal for guests, `__u_<uid>`-scoped
  // when signed in.
  useEffect(() => {
    safeSetItem(scopedStorageKey('elec_completed_lessons', scopeUidRef.current), JSON.stringify(completedLessonIds));
  }, [completedLessonIds]);

  useEffect(() => {
    safeSetItem(scopedStorageKey('elec_book_bookmarks', scopeUidRef.current), JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    safeSetItem(scopedStorageKey('elec_last_read_pages', scopeUidRef.current), JSON.stringify(lastReadPages));
  }, [lastReadPages]);

  useEffect(() => {
    safeSetItem(scopedStorageKey('elec_book_notes', scopeUidRef.current), JSON.stringify(notes));
  }, [notes]);

  // FIX 9: scope transitions. Runs when the signed-in user changes:
  //  - sign-in: adopt the legacy guest state into this user's scope
  //    (first signed-in user only — see adoptLegacyLearningState),
  //    load the four datasets + meta from the scoped keys, then
  //    converge with the server (fetch -> merge -> apply -> push ->
  //    apply the authoritative result). Any failure is fail-soft:
  //    local scoped state is kept, sync is marked ready anyway, and a
  //    single console.warn is emitted per sign-in. Nothing blocks or
  //    errors the UI. (Until a database is configured — REM-005 — the
  //    production route answers 500; that is expected and harmless.)
  //  - sign-out: reload the four datasets from the LEGACY keys, so the
  //    guest state is exactly what it was before sign-in.
  // The initial guest mount (null -> null) returns immediately.
  useEffect(() => {
    const uid = currentUser?.uid ?? null;
    if (uid === scopeUidRef.current) return;
    if (pushTimerRef.current) {
      clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    syncReadyRef.current = false;

    if (!uid) {
      // Sign-out: back to the guest scope.
      scopeUidRef.current = null;
      setActiveStorageUid(null);
      const guestData: StudyStateData = {
        completedLessons: loadCompletedLessonIds(),
        bookmarks: loadBookBookmarks(),
        lastReadPages: loadLastReadPages(),
        notes: loadBookNotes()
      };
      prevStudyDataRef.current = guestData;
      studyMetaRef.current = loadStudyStateMeta(null);
      setCompletedLessonIds(guestData.completedLessons);
      setBookmarks(guestData.bookmarks);
      setLastReadPages(guestData.lastReadPages);
      setNotes(guestData.notes);
      return;
    }

    // Sign-in. Adoption runs BEFORE setActiveStorageUid dispatches
    // 'ee-user-scope-changed', so listeners reloading on that event
    // (Component Library, mastery cache) read the adopted scoped keys,
    // not the empty pre-adoption ones.
    scopeUidRef.current = uid;
    adoptLegacyLearningState(uid);
    setActiveStorageUid(uid);
    const localData: StudyStateData = {
      completedLessons: loadCompletedLessonIds(scopedStorageKey('elec_completed_lessons', uid)),
      bookmarks: loadBookBookmarks(scopedStorageKey('elec_book_bookmarks', uid)),
      lastReadPages: loadLastReadPages(scopedStorageKey('elec_last_read_pages', uid)),
      notes: loadBookNotes(scopedStorageKey('elec_book_notes', uid))
    };
    prevStudyDataRef.current = localData;
    studyMetaRef.current = loadStudyStateMeta(uid);
    syncWarnedRef.current = false;
    setCompletedLessonIds(localData.completedLessons);
    setBookmarks(localData.bookmarks);
    setLastReadPages(localData.lastReadPages);
    setNotes(localData.notes);

    void (async () => {
      try {
        const server = await fetchStudyStateSnapshot();
        if (scopeUidRef.current !== uid) return;
        if (server) {
          const merged = mergeStudyState(
            { data: localData, meta: studyMetaRef.current },
            server
          );
          applyStudySnapshot(merged);
          try {
            const returned = await pushStudyStateSnapshot(merged);
            if (scopeUidRef.current !== uid) return;
            if (JSON.stringify(returned) !== JSON.stringify(merged)) {
              applyStudySnapshot(returned);
            }
          } catch (err) {
            warnSyncOnce(err);
          }
        }
      } catch (err) {
        if (scopeUidRef.current === uid) warnSyncOnce(err);
      } finally {
        if (scopeUidRef.current === uid) syncReadyRef.current = true;
      }
    })();
  }, [currentUser, applyStudySnapshot, warnSyncOnce]);

  // FIX 9: change-driven push. On every dataset change while signed in
  // (and after the sign-in convergence has run): stamp the changed keys
  // into the meta, persist the meta, and debounce-push the snapshot.
  // The server's returned snapshot is applied only when it differs
  // from the current local data. Failures keep local state untouched —
  // it is always the source of truth. The first invocation after each
  // scope load only initialises the prev-data baseline.
  useEffect(() => {
    const current: StudyStateData = {
      completedLessons: completedLessonIds,
      bookmarks,
      lastReadPages,
      notes
    };
    const prev = prevStudyDataRef.current;
    if (!prev) {
      prevStudyDataRef.current = current;
      return;
    }
    if (JSON.stringify(prev) === JSON.stringify(current)) return;
    prevStudyDataRef.current = current;
    if (!scopeUidRef.current || !syncReadyRef.current) return;

    studyMetaRef.current = diffStudyStateMeta(prev, current, studyMetaRef.current, Date.now());
    persistStudyMeta();

    if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
    pushTimerRef.current = setTimeout(() => {
      pushTimerRef.current = null;
      const uidAtPush = scopeUidRef.current;
      if (!uidAtPush) return;
      void pushStudyStateSnapshot({
        data: studyDataRef.current,
        meta: studyMetaRef.current
      })
        .then((returned) => {
          if (scopeUidRef.current !== uidAtPush) return;
          if (JSON.stringify(returned.data) !== JSON.stringify(studyDataRef.current)) {
            applyStudySnapshot(returned);
          } else if (JSON.stringify(returned.meta) !== JSON.stringify(studyMetaRef.current)) {
            studyMetaRef.current = returned.meta;
            persistStudyMeta();
          }
        })
        .catch((err) => {
          // Debounced, so at most one warn per burst of changes.
          console.warn('[studyStateSync] Push failed; local study state kept.', err);
        });
    }, 2000);
  }, [completedLessonIds, bookmarks, lastReadPages, notes, persistStudyMeta, applyStudySnapshot]);

  // Handlers for Study
  const handleStartLesson = (lesson: CurriculumLesson) => {
    setPendingLessonTitle(null);
    // FA-080: remember where the list was scrolled to so closing the
    // reader can restore it (filters are controlled state and are left
    // exactly as the learner set them).
    lessonReturnScrollYRef.current = window.scrollY;
    const hierarchy = getLightweightLessonHierarchy(lesson.id);
    if (hierarchy.level) {
      setSelectedCurriculumLevel(hierarchy.level.id);
    }
    if (hierarchy.module) {
      setSelectedCurriculumModuleId(hierarchy.module.id);
    }
    setActiveLesson(lesson);
    setIsStudyModalOpen(true);
  };

  const handleStartLessonById = async (
    lessonId: string,
    preferredSource?: 'curriculum' | 'syllabus' | 'components'
  ) => {
    if (preferredSource === 'components' || lessonId.startsWith('comp-')) {
      pushCurrentStateToHistory();
      setTargetComponentLessonId(lessonId);
      setActiveTab('components');
      return;
    }

    // Phase 3 (one ID, one body): resolution no longer depends on the
    // active tab or preferred source — a Curriculum-catalogue ID always
    // resolves to the canonical Curriculum lesson; only syllabus-only IDs
    // fall through to the Syllabus section below.
    const resolvedCurriculumId = resolveCurriculumLessonIdFromIndex(lessonId, {
      preferredSource
    });

    if (resolvedCurriculumId) {
      // FA-079: show the titled fallback while the registry chunk loads.
      const pendingEntry = CURRICULUM_LESSON_INDEX.find(l => l.id === resolvedCurriculumId);
      if (pendingEntry) setPendingLessonTitle(pendingEntry.title);
      try {
        const { CurriculumRegistry } = await import('./lib/curriculum/curriculumRegistry');
        const lesson = CurriculumRegistry.getLesson(resolvedCurriculumId);
        if (lesson) {
          handleStartLesson(lesson);
          return;
        }
      } catch (err) {
        console.error('Failed to load curriculum lesson dynamically:', err);
      }
    }

    setPendingLessonTitle(null);
    pushCurrentStateToHistory();
    setTargetSyllabusLessonId(lessonId);
    setActiveTab('syllabus');
  };

  const handleCompleteLesson = (lessonId: string) => {
    // Lesson completion is the app's one progress record. (The daily-goal
    // map and streak recording that used to happen here were deleted with
    // the trackers — see TRACKER_STORAGE_KEYS.)
    if (!completedLessonIds.includes(lessonId)) {
      setCompletedLessonIds(prev => [...prev, lessonId]);
    }
  };

  // Side Panel "reset progress" (FA-010): clears ALL lesson-progress
  // stores — canonical course completions, the Component Library trio,
  // and concept mastery. Kept by design (and stated in the SidePanel
  // confirm copy): book bookmarks / notes / last-read pages, and
  // theme/settings.
  const handleResetProgress = useCallback(() => {
    // FIX 9: every learning key is resolved in the CURRENT scope, so a
    // signed-in user's reset clears their scoped stores (the guest
    // stores are untouched), and a guest's reset is byte-identical to
    // before. Baseline the prev-data ref to the cleared snapshot first,
    // so the change-driven push effect does not re-push (and thereby
    // re-union) the completions this reset is clearing.
    const clearedData: StudyStateData = {
      ...studyDataRef.current,
      completedLessons: []
    };
    prevStudyDataRef.current = clearedData;
    setCompletedLessonIds([]);
    safeSetItem(scopedStorageKey('elec_completed_lessons', scopeUidRef.current), JSON.stringify([]));
    for (const key of TRACKER_STORAGE_KEYS) {
      safeRemoveItem(key);
    }
    safeRemoveItem(scopedStorageKey('elec_component_completed_lessons', scopeUidRef.current));
    safeRemoveItem(scopedStorageKey('elec_component_bookmarks', scopeUidRef.current));
    safeRemoveItem(scopedStorageKey('elec_component_notes', scopeUidRef.current));
    safeRemoveItem(scopedStorageKey('eem_concept_mastery_v1', scopeUidRef.current));
    // FIX 9: when signed in, clear the server copy of completions too.
    // replace:true — a normal merge would union the server's
    // completions straight back. Bookmarks / notes / last-read pages
    // are intentionally KEPT by reset (see the comment above), so they
    // are pushed at their current values. Fire-and-forget, fail-soft.
    if (scopeUidRef.current) {
      void pushStudyStateSnapshot(
        { data: clearedData, meta: studyMetaRef.current },
        { replace: true }
      ).catch((err) => {
        console.warn('[studyStateSync] Reset push failed; local reset kept.', err);
      });
    }
    // Clear the mastery module's in-memory cache too (same module
    // instance the Course tab uses), so cleared records cannot be
    // re-persisted by a later attempt in this session.
    void import('./lib/curriculum/masteryStore')
      .then((m) => m.resetAllConceptMastery())
      .catch(() => undefined);
    // If the Component Library is mounted, drop its in-memory copies so
    // they are not re-saved over the cleared keys.
    try {
      window.dispatchEvent(new CustomEvent('ee-progress-reset'));
    } catch {
      // dispatch is best-effort; the storage keys are already cleared
    }
  }, []);

  // Handlers for Books
  const handleOpenBook = (bookId: string, pageNumber: number = 1) => {
    const book = BOOKS_LIBRARY.find(b => b.id === bookId || b.bookId === bookId);
    if (book) {
      setActiveBook(book);
      setTargetBookPage(pageNumber);
      setIsBookReaderOpen(true);
      const key = String(book.bookId || book.id || bookId);
      setLastReadPages(prev => ({ ...prev, [key]: pageNumber, [bookId]: pageNumber }));
    }
  };

  const handleToggleBookmark = (bookId: string, pageNumber: number) => {
    setBookmarks(prev => {
      const list = prev[bookId] || [];
      const updated = list.includes(pageNumber)
        ? list.filter(p => p !== pageNumber)
        : [...list, pageNumber];
      return { ...prev, [bookId]: updated };
    });
  };

  const handleSaveNote = (bookId: string, pageNumber: number, noteText: string, quote?: string) => {
    setNotes(prev => {
      const bookNotes = prev[bookId] || [];
      const newNote = {
        id: `note-${Date.now()}`,
        page: pageNumber,
        text: noteText,
        date: new Date().toISOString(),
        quote
      };
      return { ...prev, [bookId]: [...bookNotes, newNote] };
    });
  };

  // Bridge handlers (preserve return-to-lesson / return-to-book state in history!)
  const handleOpenCalculatorFormula = (formulaId: string) => {
    pushCurrentStateToHistory();
    setActiveFormulaId(formulaId);
    setIsStudyModalOpen(false);
    setIsBookReaderOpen(false);
    setActiveTab('calculator');
  };

  const handleOpenWorkbenchPreset = (presetId: string) => {
    pushCurrentStateToHistory();
    setActiveWorkbenchPresetId(presetId);
    setIsStudyModalOpen(false);
    setIsBookReaderOpen(false);
    setActiveTab('workbench');
  };

  const handleOpenMentorWithPrompt = (prompt: string) => {
    pushCurrentStateToHistory();
    setMentorInitialPrompt(prompt);
    setIsStudyModalOpen(false);
    setIsBookReaderOpen(false);
    setActiveTab('mentor');
  };

  // -------------------------------------------------------------------------
  // FA-005 / FA-006 / FA-007 — browser-history synchronisation.
  // -------------------------------------------------------------------------

  // Open a curriculum lesson by id without touching either history stack
  // (used by popstate and by the initial deep-link restore).
  const openCurriculumLessonById = useCallback(async (lessonId: string) => {
    // FA-079: titled fallback while the registry chunk loads (deep links
    // and browser Back/Forward land here on a cold app).
    const pendingEntry = CURRICULUM_LESSON_INDEX.find(l => l.id === lessonId);
    if (pendingEntry) setPendingLessonTitle(pendingEntry.title);
    try {
      const { CurriculumRegistry } = await import('./lib/curriculum/curriculumRegistry');
      const lesson = CurriculumRegistry.getLesson(lessonId);
      if (lesson) {
        handleStartLesson(lesson);
      } else {
        setPendingLessonTitle(null);
      }
    } catch (err) {
      setPendingLessonTitle(null);
      console.error('Failed to load curriculum lesson dynamically:', err);
    }
    // handleStartLesson is a stable per-render closure over setters and
    // refs only; re-creating this callback per render is unnecessary.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Initial restore (FA-006 / FA-007): stamp the entry the app was loaded
  // with so Back to it carries our state, then open a deep-linked lesson
  // through the existing lesson-opening machinery.
  const didRestoreRef = useRef(false);
  useEffect(() => {
    if (didRestoreRef.current) return;
    didRestoreRef.current = true;
    window.history.replaceState(
      {
        tab: initialNav.tab,
        lessonId: initialNav.lessonId,
        folderId: initialNav.folderId,
        navIndex: 0
      },
      '',
      window.location.href
    );
    if (initialNav.lessonId && !initialNav.isNotFound) {
      void handleStartLessonById(initialNav.lessonId);
      // Failsafe: if the lesson cannot load, release the URL-sync hold so
      // normal navigation resumes instead of staying suppressed.
      window.setTimeout(() => {
        initialRestorePendingRef.current = false;
      }, 6000);
    } else {
      initialRestorePendingRef.current = false;
    }
    // Mount-once by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Release the URL-sync hold once the deep-linked lesson is actually open.
  useEffect(() => {
    if (!initialRestorePendingRef.current || !initialNav.lessonId) return;
    if (
      (isStudyModalOpen && activeLesson?.id === initialNav.lessonId) ||
      targetSyllabusLessonId === initialNav.lessonId ||
      activeSyllabusLessonInfo?.id === initialNav.lessonId
    ) {
      initialRestorePendingRef.current = false;
    }
  }, [isStudyModalOpen, activeLesson, targetSyllabusLessonId, activeSyllabusLessonInfo, initialNav.lessonId]);

  // URL sync: project navigation state into the browser history. Exactly
  // one push per genuine change; identical state never pushes (this is
  // what makes re-clicking the active tab free of duplicate entries).
  useEffect(() => {
    if (isNotFound) return;
    if (isApplyingPopStateRef.current) return;
    if (initialRestorePendingRef.current) return;
    const desired: Omit<BrowserNavState, 'navIndex'> = {
      tab: activeTab,
      lessonId: isStudyModalOpen && activeLesson ? activeLesson.id : null,
      folderId: activeTab === 'syllabus' ? selectedSyllabusFolderId : null
    };
    const prev = browserNavRef.current;
    if (prev.tab === desired.tab && prev.lessonId === desired.lessonId && prev.folderId === desired.folderId) {
      return;
    }
    // A syllabus-only deep link lives in the URL lesson param while the
    // Syllabus section opens it; don't clobber that param mid-open.
    if (!desired.lessonId) {
      const urlLessonParam = new URLSearchParams(window.location.search).get('lesson');
      if (
        urlLessonParam &&
        (urlLessonParam === targetSyllabusLessonId || urlLessonParam === activeSyllabusLessonInfo?.id)
      ) {
        return;
      }
    }
    const url = buildNavUrl(desired);
    if (prev.lessonId && desired.lessonId) {
      // Lesson → lesson (the reader's Prev/Next buttons): replace, so
      // Back from the reader returns to the list, not the prior lesson.
      window.history.replaceState({ ...desired, navIndex: prev.navIndex }, '', url);
      browserNavRef.current = { ...desired, navIndex: prev.navIndex };
      return;
    }
    const navIndex = prev.navIndex + 1;
    window.history.pushState({ ...desired, navIndex }, '', url);
    browserNavRef.current = { ...desired, navIndex };
  }, [activeTab, isStudyModalOpen, activeLesson, selectedSyllabusFolderId, isNotFound, targetSyllabusLessonId, activeSyllabusLessonInfo]);

  // popstate: apply the browser entry through the existing navigation
  // state machinery and reconcile the in-app stack (see the FA-005 note
  // at the top of this file for the exact rules).
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const raw = event.state as Partial<BrowserNavState> | null;
      let target: BrowserNavState;
      if (raw && typeof raw.tab === 'string' && (VALID_TABS as readonly string[]).includes(raw.tab)) {
        target = {
          tab: raw.tab as NavigationTab,
          lessonId: typeof raw.lessonId === 'string' ? raw.lessonId : null,
          folderId: typeof raw.folderId === 'string' ? raw.folderId : null,
          navIndex:
            typeof raw.navIndex === 'number'
              ? raw.navIndex
              : Math.max(0, browserNavRef.current.navIndex - 1)
        };
      } else {
        // An entry we did not stamp (e.g. restored session): fall back to
        // parsing the URL it carries.
        const parsed = parseUrlNav();
        if (parsed.isNotFound) {
          setIsNotFound(true);
          return;
        }
        target = {
          tab: parsed.tab,
          lessonId: parsed.lessonId,
          folderId: parsed.folderId,
          navIndex: Math.max(0, browserNavRef.current.navIndex - 1)
        };
      }

      const prev = browserNavRef.current;
      const direction =
        target.navIndex < prev.navIndex ? 'back' : target.navIndex > prev.navIndex ? 'forward' : 'same';
      isApplyingPopStateRef.current = true;
      browserNavRef.current = target;
      setIsNotFound(false);

      // Reconcile the in-app stack.
      const top = navHistory.length > 0 ? navHistory[navHistory.length - 1] : null;
      if (target.lessonId && top?.curriculumLesson && top.curriculumLesson.id === target.lessonId) {
        // Back/Forward landed on a lesson the learner had jumped away
        // from: its return snapshot is now consumed.
        setNavHistory((p) => p.slice(0, -1));
      } else if (!prev.lessonId && !target.lessonId) {
        if (direction === 'back') {
          setNavHistory((p) => p.slice(0, -1));
        } else if (direction === 'forward') {
          pushCurrentStateToHistory();
        }
      }
      // Lesson open/close transitions leave the in-app stack untouched:
      // opening a lesson never pushed onto it.

      // Apply the target state.
      setIsBookReaderOpen(false);
      setActiveTab(target.tab);
      setSelectedSyllabusFolderId(target.folderId);
      if (target.lessonId) {
        if (CURRICULUM_LESSON_ID_SET.has(target.lessonId)) {
          void openCurriculumLessonById(target.lessonId);
        } else {
          setIsStudyModalOpen(false);
          setTargetSyllabusLessonId(target.lessonId);
        }
      } else if (isStudyModalOpen) {
        setIsStudyModalOpen(false);
        restoreLessonScroll();
      }
      window.setTimeout(() => {
        isApplyingPopStateRef.current = false;
      }, 0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [navHistory, pushCurrentStateToHistory, isStudyModalOpen, restoreLessonScroll, openCurriculumLessonById]);

  // Build hierarchy breadcrumb trail for the top of the main viewport
  const { breadcrumbSegments, breadcrumbSummary, handleBreadcrumbStepUp, breadcrumbStepUpLabel } = useMemo(() => {
    const segments: BreadcrumbSegment[] = [
      {
        id: 'academy-home',
        label: 'Academy',
        iconType: 'home',
        onClick: () => handleSelectTabWithHistory('overview'),
        isCurrent: activeTab === 'overview' && !isStudyModalOpen && !isBookReaderOpen
      }
    ];
    let summary = '';
    let stepUp: (() => void) | undefined;
    let stepUpLabel = 'Up Level';

    if (activeTab === 'curriculum' || (isStudyModalOpen && activeLesson)) {
      const resetToCurriculumRoot = () => {
        setIsStudyModalOpen(false);
        setSelectedCurriculumLevel('ALL');
        setSelectedCurriculumModuleId('ALL');
        setActiveTab('curriculum');
      };

      const isAtCurriculumRoot =
        activeTab === 'curriculum' &&
        !isStudyModalOpen &&
        selectedCurriculumLevel === 'ALL' &&
        selectedCurriculumModuleId === 'ALL';

      segments.push({
        id: 'curriculum-root',
        label: 'Circuit Theory Course',
        iconType: 'curriculum',
        onClick: resetToCurriculumRoot
      });

      if (isStudyModalOpen && activeLesson) {
        const h = getLightweightLessonHierarchy(activeLesson.id);
        if (h.level) {
          segments.push({
            id: `curriculum-level-${h.level.id}`,
            label: h.level.title,
            iconType: 'level',
            onClick: () => {
              setIsStudyModalOpen(false);
              setSelectedCurriculumLevel(h.level!.id);
              setSelectedCurriculumModuleId('ALL');
              setActiveTab('curriculum');
            }
          });
        }
        if (h.module) {
          segments.push({
            id: `curriculum-module-${h.module.id}`,
            label: h.module.title,
            iconType: 'module',
            onClick: () => {
              setIsStudyModalOpen(false);
              setSelectedCurriculumLevel(h.module!.levelId);
              setSelectedCurriculumModuleId(h.module!.id);
              setActiveTab('curriculum');
            }
          });
        }
        if (h.chapter) {
          segments.push({
            id: `curriculum-chapter-${h.chapter.id}`,
            label: h.chapter.title,
            iconType: 'chapter',
            onClick: () => {
              setIsStudyModalOpen(false);
              if (h.module) {
                setSelectedCurriculumLevel(h.module.levelId);
                setSelectedCurriculumModuleId(h.module.id);
              }
              setActiveTab('curriculum');
            }
          });
        }
        segments.push({
          id: `curriculum-lesson-${activeLesson.id}`,
          badge: 'LESSON',
          label: activeLesson.title,
          iconType: 'lesson',
          isCurrent: true
        });
        summary = activeLesson.moduleTitle || 'Canonical Curriculum Lesson';
        stepUp = () => setIsStudyModalOpen(false);
        stepUpLabel = 'Back to Module';
      } else if (isAtCurriculumRoot) {
        segments.push({
          id: 'curriculum-all-modules',
          label: 'All 4 Tiers & 10 Modules',
          iconType: 'module',
          isCurrent: true
        });
        summary = '4 Tiers • 10 Modules';
      } else {
        const modObj =
          selectedCurriculumModuleId !== 'ALL'
            ? getLightweightModuleById(selectedCurriculumModuleId)
            : null;
        const resolvedLevelId = modObj ? modObj.levelId : selectedCurriculumLevel;
        const lvlObj =
          resolvedLevelId !== 'ALL' ? getLightweightLevelById(resolvedLevelId) : null;

        if (lvlObj) {
          segments.push({
            id: `curriculum-level-${lvlObj.id}`,
            label: lvlObj.title,
            iconType: 'level',
            isCurrent: !modObj,
            onClick: modObj
              ? () => {
                  setSelectedCurriculumModuleId('ALL');
                }
              : undefined
          });
        }

        if (modObj) {
          segments.push({
            id: `curriculum-module-${modObj.id}`,
            label: modObj.title,
            iconType: 'module',
            isCurrent: true
          });
          summary = `${modObj.chapterIds.length} Chapters`;
          stepUp = () => setSelectedCurriculumModuleId('ALL');
          stepUpLabel = 'All Level Modules';
        } else if (lvlObj) {
          summary = `${lvlObj.moduleIds.length} Modules in Tier`;
          stepUp = resetToCurriculumRoot;
          stepUpLabel = 'All Tiers';
        }
      }
    } else if (activeTab === 'syllabus') {
      const resetToSyllabusRoot = () => {
        setCloseSyllabusModalSignal((prev) => prev + 1);
        setSelectedSyllabusFolderId(null);
        setSelectedSyllabusModuleId(null);
        setSelectedSyllabusLevel('ALL');
        setSyllabusSubTab('modules');
      };

      segments.push({
        id: 'syllabus-root',
        label: '26-Folder Syllabus',
        iconType: 'syllabus',
        onClick: resetToSyllabusRoot
      });

      const folder = selectedSyllabusFolderId
        ? getLightweightSyllabusFolderById(selectedSyllabusFolderId)
        : null;

      if (folder) {
        segments.push({
          id: `syllabus-level-${folder.levelNumber}`,
          badge: `L${folder.levelNumber}`,
          label: folder.level,
          iconType: 'level',
          onClick: () => {
            setCloseSyllabusModalSignal((prev) => prev + 1);
            setSelectedSyllabusFolderId(null);
            setSelectedSyllabusModuleId(null);
            setSelectedSyllabusLevel(folder.levelNumber);
          }
        });

        const isAtFolderRoot =
          !activeSyllabusLessonInfo &&
          !selectedSyllabusModuleId &&
          syllabusSubTab === 'modules';

        segments.push({
          id: `syllabus-folder-${folder.id}`,
          badge: `FOLDER ${folder.folderCode}`,
          label: folder.title,
          iconType: 'folder',
          isCurrent: isAtFolderRoot,
          onClick: isAtFolderRoot
            ? undefined
            : () => {
                setCloseSyllabusModalSignal((prev) => prev + 1);
                setSelectedSyllabusModuleId(null);
                setSyllabusSubTab('modules');
              }
        });

        if (activeSyllabusLessonInfo) {
          if (activeSyllabusLessonInfo.moduleTitle) {
            segments.push({
              id: `syllabus-module-${activeSyllabusLessonInfo.moduleId || 'active'}`,
              badge: activeSyllabusLessonInfo.moduleNumber
                ? `MOD ${activeSyllabusLessonInfo.moduleNumber}`
                : undefined,
              label: activeSyllabusLessonInfo.moduleTitle,
              iconType: 'module',
              onClick: () => {
                setCloseSyllabusModalSignal((prev) => prev + 1);
                if (activeSyllabusLessonInfo.moduleId) {
                  setSelectedSyllabusModuleId(activeSyllabusLessonInfo.moduleId);
                }
                setSyllabusSubTab('modules');
              }
            });
          }
          if (activeSyllabusLessonInfo.chapterTitle) {
            segments.push({
              id: `syllabus-chapter-${activeSyllabusLessonInfo.chapterId || 'active'}`,
              badge: activeSyllabusLessonInfo.chapterNumber
                ? `CH ${activeSyllabusLessonInfo.chapterNumber}`
                : undefined,
              label: activeSyllabusLessonInfo.chapterTitle,
              iconType: 'chapter',
              onClick: () => {
                setCloseSyllabusModalSignal((prev) => prev + 1);
                if (activeSyllabusLessonInfo.moduleId) {
                  setSelectedSyllabusModuleId(activeSyllabusLessonInfo.moduleId);
                }
                setSyllabusSubTab('modules');
              }
            });
          }
          if (activeSyllabusLessonInfo.topicTitle) {
            segments.push({
              id: `syllabus-topic-${activeSyllabusLessonInfo.topicId || 'active'}`,
              label: activeSyllabusLessonInfo.topicTitle,
              iconType: 'topic',
              onClick: () => {
                setCloseSyllabusModalSignal((prev) => prev + 1);
                if (activeSyllabusLessonInfo.moduleId) {
                  setSelectedSyllabusModuleId(activeSyllabusLessonInfo.moduleId);
                }
                setSyllabusSubTab('modules');
              }
            });
          }
          segments.push({
            id: `syllabus-lesson-${activeSyllabusLessonInfo.id}`,
            badge: activeSyllabusLessonInfo.lessonNumber
              ? `L${activeSyllabusLessonInfo.lessonNumber}`
              : 'LESSON',
            label: activeSyllabusLessonInfo.title,
            iconType: 'lesson',
            isCurrent: true
          });
          summary = `Folder ${folder.folderCode} • Lesson ${activeSyllabusLessonInfo.lessonNumber || ''}`;
          stepUp = () => setCloseSyllabusModalSignal((prev) => prev + 1);
          stepUpLabel = 'Back to Folder';
        } else if (syllabusSubTab === 'modules' && selectedSyllabusModuleId) {
          const activeMod = folder.modules.find((m) => m.id === selectedSyllabusModuleId);
          if (activeMod) {
            segments.push({
              id: `syllabus-module-${activeMod.id}`,
              badge: `MOD ${activeMod.moduleNumber}`,
              label: activeMod.title,
              iconType: 'module',
              isCurrent: true
            });
            summary = `${activeMod.chaptersCount} Chapters`;
            stepUp = () => setSelectedSyllabusModuleId(null);
            stepUpLabel = 'All Folder Modules';
          }
        } else if (syllabusSubTab !== 'modules') {
          const subTabMap: Record<
            string,
            { label: string; icon: BreadcrumbSegment['iconType'] }
          > = {
            labs: { label: `Practical Labs (${folder.labsCount})`, icon: 'lab' },
            projects: { label: `Capstone Projects (${folder.projectsCount})`, icon: 'project' },
            calculators: { label: `Calculators (${folder.calculatorsCount})`, icon: 'calculator' },
            workbench: { label: `Workbench Presets (${folder.workbenchPresetsCount})`, icon: 'workbench' }
          };
          const sub = subTabMap[syllabusSubTab];
          if (sub) {
            segments.push({
              id: `syllabus-subtab-${syllabusSubTab}`,
              label: sub.label,
              iconType: sub.icon,
              isCurrent: true
            });
            stepUp = () => setSyllabusSubTab('modules');
            stepUpLabel = 'Folder Modules';
          }
        } else {
          summary = `${folder.modules.length} Modules • ${folder.estimatedHours}h`;
          stepUp = () => setSelectedSyllabusFolderId(null);
          stepUpLabel = 'All 26 Folders';
        }
      } else if (selectedSyllabusLevel !== 'ALL') {
        const levelNames: Record<number, string> = {
          1: 'Level 1: Foundation (Folders 01–03)',
          2: 'Level 2: Core Electronics (Folders 04–07)',
          3: 'Level 3: Intermediate (Folders 08–11)',
          4: 'Level 4: Advanced (Folders 12–16)',
          5: 'Level 5: Professional (Folders 17–24)',
          6: 'Level 6: Expert / Research (Folders 25–26)'
        };
        segments.push({
          id: `syllabus-level-${selectedSyllabusLevel}`,
          badge: `L${selectedSyllabusLevel}`,
          label: levelNames[selectedSyllabusLevel] || `Level ${selectedSyllabusLevel}`,
          iconType: 'level',
          isCurrent: true
        });
        summary = `Filtered by Level ${selectedSyllabusLevel}`;
        stepUp = () => setSelectedSyllabusLevel('ALL');
        stepUpLabel = 'All 26 Folders';
      } else {
        segments.push({
          id: 'syllabus-all-folders',
          label: 'All 26 Folders & Engineering Modules',
          iconType: 'module',
          isCurrent: true
        });
        summary = '6 Levels • 26 Folders';
      }
    } else if (activeTab === 'overview') {
      segments.push({
        id: 'overview-dashboard',
        label: 'Engineering Dashboard & Learning Pathways',
        iconType: 'curriculum',
        isCurrent: true
      });
      summary = '26 Syllabus Folders • 10 Curriculum Modules';
    } else {
      // Other viewport tabs (Books, Calculator, Workbench, Research, Mentor)
      // If user jumped from a syllabus/curriculum module or lesson, include that parent path in the trail!
      if (latestHistoryItem?.syllabusFolderId) {
        const originFolder = getLightweightSyllabusFolderById(latestHistoryItem.syllabusFolderId);
        if (originFolder) {
          segments.push({
            id: 'origin-syllabus',
            label: '26-Folder Syllabus',
            iconType: 'syllabus',
            onClick: () => {
              setSelectedSyllabusFolderId(null);
              setActiveTab('syllabus');
            }
          });
          segments.push({
            id: `origin-folder-${originFolder.id}`,
            badge: `FOLDER ${originFolder.folderCode}`,
            label: originFolder.title,
            iconType: 'folder',
            onClick: () => {
              setSelectedSyllabusFolderId(originFolder.id);
              setActiveTab('syllabus');
            }
          });
        }
      } else if (latestHistoryItem?.curriculumLesson) {
        const h = getLightweightLessonHierarchy(latestHistoryItem.curriculumLesson.id);
        segments.push({
          id: 'origin-curriculum',
          label: 'Circuit Theory Course',
          iconType: 'curriculum',
          onClick: () => setActiveTab('curriculum')
        });
        if (h.module) {
          segments.push({
            id: `origin-module-${h.module.id}`,
            label: h.module.title,
            iconType: 'module',
            onClick: () => {
              setSelectedCurriculumLevel(h.module!.levelId);
              setSelectedCurriculumModuleId(h.module!.id);
              setActiveTab('curriculum');
            }
          });
        }
      }

      const tabMeta: Record<
        string,
        { label: string; icon: BreadcrumbSegment['iconType']; summary: string }
      > = {
        components: {
          label: 'Component Engineering Library',
          icon: 'module',
          summary: '12 Categories • Complete Practical Resistor Guide'
        },
        books: {
          label: 'Reference Textbook Library',
          icon: 'book',
          summary: 'Source-Grounded Engineering Library'
        },
        calculator: {
          label: 'Electronics Engineering Calculator',
          icon: 'calculator',
          summary: 'Deterministic Solver'
        },
        workbench: {
          label: 'Circuit Simulation Workbench',
          icon: 'workbench',
          summary: 'Preset Analytical Solvers (MNA on Bridge Preset)'
        },
        research: {
          label: 'Research & Verification Hub',
          icon: 'research',
          summary: 'Literature & Standards'
        },
        mentor: {
          label: 'AI Engineering Mentor',
          icon: 'mentor',
          summary: 'Context-Grounded Tutoring'
        },
        mcq: {
          label: 'MCQ & Viva',
          icon: 'module',
          summary: 'Chapterwise MCQ Practice & Answer Keys'
        },
        paidcourse: { label: 'Arduino & Circuit Projects', icon: 'module', summary: 'Paid Course · Circuit Design, Projects & ESP32' }
      };

      const meta = tabMeta[activeTab] || {
        label: activeTab,
        icon: 'module',
        summary: ''
      };

      segments.push({
        id: `tab-${activeTab}`,
        label: meta.label,
        iconType: meta.icon,
        isCurrent: true
      });
      summary = meta.summary;
    }

    return {
      breadcrumbSegments: segments,
      breadcrumbSummary: summary,
      handleBreadcrumbStepUp: stepUp,
      breadcrumbStepUpLabel: stepUpLabel
    };
  }, [
    activeTab,
    isStudyModalOpen,
    activeLesson,
    isBookReaderOpen,
    selectedCurriculumLevel,
    selectedCurriculumModuleId,
    selectedSyllabusFolderId,
    selectedSyllabusModuleId,
    selectedSyllabusLevel,
    syllabusSubTab,
    activeSyllabusLessonInfo,
    latestHistoryItem,
    handleSelectTabWithHistory
  ]);

  // Public certificate verification page (/verify/<id>): a standalone
  // shell with no app chrome. initialNav is constant for the page load,
  // so this branch is stable across renders.
  if (initialNav.verifyId) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950">
        <SectionErrorBoundary sectionName="Certificate verification">
          <Suspense fallback={<LazySectionFallback section="verify" label="Checking certificate…" />}>
            <VerifyCertificatePage verifyId={initialNav.verifyId} />
          </Suspense>
        </SectionErrorBoundary>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">

      {/* App Main Header */}
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTabWithHistory}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onOpenStorage={() => setIsStorageModalOpen(true)}
        onOpenSidePanel={() => setIsSidePanelOpen(true)}
        currentUser={currentUser}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onSelectLesson={handleStartLessonById}
        onSelectBookChapter={handleOpenBook}
        onSelectFormula={handleOpenCalculatorFormula}
        canGoBack={canGoBack}
        backLabel={backButtonLabel}
        onGoBack={handleGlobalGoBack}
      />

      {/* FA-029: one-time storage-failure notice (dismissible) */}
      {showStorageNotice && (
        <div
          id="storage-failure-banner"
          role="alert"
          className="bg-red-500/15 border-b border-red-500/40 px-4 sm:px-6 py-2.5"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-red-200">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>
                <strong>Storage is full or blocked</strong> — progress can&apos;t be saved on this
                device. Free up space or check your browser&apos;s site-data settings.
              </span>
            </div>
            <button
              type="button"
              id="storage-failure-dismiss-btn"
              onClick={() => setShowStorageNotice(false)}
              aria-label="Dismiss storage warning"
              className="p-1.5 text-red-300 hover:text-white hover:bg-red-500/20 rounded-lg transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* FA-058: sign-in/sign-out failure notice (dismissible, auto-dismisses) */}
      {authNotice && (
        <div
          id="auth-failure-banner"
          role="alert"
          className="bg-red-500/15 border-b border-red-500/40 px-4 sm:px-6 py-2.5"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-red-200">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{authNotice}</span>
            </div>
            <button
              type="button"
              id="auth-failure-dismiss-btn"
              onClick={() => setAuthNotice(null)}
              aria-label="Dismiss sign-in warning"
              className="p-1.5 text-red-300 hover:text-white hover:bg-red-500/20 rounded-lg transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Side Panel (drawer) — topic tree, progress, theme & quick links */}
      <SidePanel
        isOpen={isSidePanelOpen}
        onClose={() => setIsSidePanelOpen(false)}
        activeTab={activeTab}
        onSelectTab={handleSelectTabWithHistory}
        onSelectLesson={handleStartLessonById}
        completedLessonIds={completedLessonIds}
        currentLessonId={activeLesson?.id ?? activeSyllabusLessonInfo?.id ?? null}
        onResetProgress={handleResetProgress}
        currentUser={currentUser}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onOpenStorage={() => setIsStorageModalOpen(true)}
      />

      {/* Contextual Return-to-Lesson / Return-to-Book Bar when jumping to Calculator, Workbench, or Mentor */}
      {!isNotFound &&
        !isStudyModalOpen &&
        !isBookReaderOpen &&
        latestHistoryItem &&
        (latestHistoryItem.curriculumLesson || latestHistoryItem.syllabusLessonId || latestHistoryItem.book) && (
          <div
            id="return-to-study-banner"
            className="bg-slate-900/95 border-b border-amber-500/30 px-4 sm:px-6 lg:px-8 py-2"
          >
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-300 truncate">
                {latestHistoryItem.curriculumLesson || latestHistoryItem.syllabusLessonId ? (
                  <GraduationCap className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                )}
                <span className="truncate">
                  Studying:{' '}
                  <strong className="text-white">
                    {latestHistoryItem.curriculumLesson
                      ? latestHistoryItem.curriculumLesson.title
                      : latestHistoryItem.syllabusLessonTitle
                      ? latestHistoryItem.syllabusLessonTitle
                      : `${latestHistoryItem.book?.title} (Page ${latestHistoryItem.bookPage || 1})`}
                  </strong>
                </span>
              </div>
              <button
                id="return-to-study-btn"
                type="button"
                onClick={handleGlobalGoBack}
                className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>
                  {latestHistoryItem.curriculumLesson || latestHistoryItem.syllabusLessonId
                    ? 'Back to Lesson'
                    : 'Back to Book'}
                </span>
              </button>
            </div>
          </div>
        )}

      {/* Main Tab Viewport */}
      <main className="flex-1 pb-16 md:pb-8">
        {/* Top-of-Viewport Hierarchy Breadcrumb Navigation Trail */}
        {!isNotFound && (
          <BreadcrumbTrail
            segments={breadcrumbSegments}
            contextSummary={breadcrumbSummary}
            onStepUp={handleBreadcrumbStepUp}
            stepUpLabel={breadcrumbStepUpLabel}
          />
        )}

        {isNotFound ? (
          /* FA-009: a real not-found view for unknown paths / tabs /
             lessons, instead of silently landing on Overview. Styled with
             the same panel/button language as SectionErrorBoundary. */
          <div id="not-found-view" className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white">Page not found</h2>
              <p className="text-sm text-slate-400 max-w-lg mx-auto">
                {notFoundReason ? `${notFoundReason}. ` : ''}
                The link you followed does not match any section of the Electronics Engineering
                Mentor — it may be mistyped or out of date.
              </p>
            </div>
            <button
              id="not-found-overview-btn"
              type="button"
              onClick={handleNotFoundGoHome}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg transition-all"
            >
              <Home className="w-4 h-4" />
              <span>Go to Overview</span>
            </button>
          </div>
        ) : (
          <>
        {activeTab === 'overview' && (
          <SectionErrorBoundary sectionName="Overview">
            <OverviewSection
              onSelectTab={handleSelectTabWithHistory}
              onOpenBook={handleOpenBook}
              onStartLesson={handleStartLessonById}
              completedLessonIds={completedLessonIds}
            />
          </SectionErrorBoundary>
        )}

        {activeTab !== 'overview' && (
          <SectionErrorBoundary
            sectionName={activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            onGoToOverview={() => handleSelectTabWithHistory('overview')}
          >
            <Suspense fallback={<LazySectionFallback section={activeTab} />}>
              {activeTab === 'curriculum' && (
                <CurriculumSection
                  onStartLesson={handleStartLesson}
                  onStartLessonById={handleStartLessonById}
                  onOpenBookAtPage={handleOpenBook}
                  completedLessonIds={completedLessonIds}
                  selectedLevel={selectedCurriculumLevel}
                  onSelectLevel={setSelectedCurriculumLevel}
                  selectedModuleId={selectedCurriculumModuleId}
                  onSelectModuleId={setSelectedCurriculumModuleId}
                />
              )}

              {activeTab === 'syllabus' && (
                <ElectronicsSyllabusSection
                  onOpenBookAtPage={handleOpenBook}
                  onOpenCalculatorFormula={handleOpenCalculatorFormula}
                  onOpenWorkbenchPreset={handleOpenWorkbenchPreset}
                  onOpenMentorWithPrompt={handleOpenMentorWithPrompt}
                  initialLessonId={targetSyllabusLessonId}
                  onClearInitialLesson={() => setTargetSyllabusLessonId(null)}
                  selectedFolderId={selectedSyllabusFolderId}
                  onSelectFolderId={handleSelectSyllabusFolder}
                  selectedLevelFilter={selectedSyllabusLevel}
                  onSelectLevelFilter={setSelectedSyllabusLevel}
                  selectedModuleId={selectedSyllabusModuleId}
                  onSelectModuleId={setSelectedSyllabusModuleId}
                  activeSubTab={syllabusSubTab}
                  onSelectSubTab={setSyllabusSubTab}
                  onActiveLessonChange={setActiveSyllabusLessonInfo}
                  closeModalSignal={closeSyllabusModalSignal}
                  onStartLessonById={handleStartLessonById}
                />
              )}

              {activeTab === 'components' && (
                <ComponentLibrarySection
                  initialLessonId={targetComponentLessonId}
                  onOpenCalculatorFormula={handleOpenCalculatorFormula}
                  onOpenWorkbenchPreset={handleOpenWorkbenchPreset}
                  onOpenMentorWithPrompt={handleOpenMentorWithPrompt}
                />
              )}

              {activeTab === 'books' && (
                <BooksSection
                  onOpenBook={handleOpenBook}
                  onOpenCurriculumTopic={handleStartLessonById}
                  bookmarks={bookmarks}
                  lastReadPages={lastReadPages}
                />
              )}

              {activeTab === 'calculator' && (
                <CalculatorSection
                  initialFormulaId={activeFormulaId}
                  onOpenWorkbenchPreset={handleOpenWorkbenchPreset}
                />
              )}

              {activeTab === 'workbench' && (
                <WorkbenchSection
                  initialPresetId={activeWorkbenchPresetId}
                />
              )}

              {activeTab === 'research' && (
                <ResearchSection />
              )}

              {activeTab === 'mentor' && (
                <MentorSection
                  initialPrompt={mentorInitialPrompt}
                  onOpenBookAtPage={handleOpenBook}
                  onOpenCalculatorFormula={handleOpenCalculatorFormula}
                  onOpenWorkbenchPreset={handleOpenWorkbenchPreset}
                />
              )}

              {activeTab === 'mcq' && (
                <McqSection />
              )}

              {activeTab === 'paidcourse' && (
                <PaidCourseSection currentUser={currentUser} onSignIn={handleSignIn} />
              )}
            </Suspense>
          </SectionErrorBoundary>
        )}
          </>
        )}
      </main>

      {/* FA-079: titled fallback while a by-ID lesson open loads the
          registry chunk (the reader itself is not mounted yet). */}
      {pendingLessonTitle && !isStudyModalOpen && (
        <LazySectionFallback section="modal" label={`Opening ${pendingLessonTitle}...`} />
      )}

      {/* FULL-SCREEN STUDY EXPERIENCE MODAL (Part 5A) */}
      {activeLesson && isStudyModalOpen && (
        <SectionErrorBoundary
          sectionName="Study Experience"
          isModal
          onCloseModal={handleCloseStudyModal}
        >
          <Suspense fallback={<LazySectionFallback section="modal" label={`Opening ${activeLesson.title}...`} />}>
            <FullScreenStudyModal
              lesson={activeLesson}
              isOpen={isStudyModalOpen}
              onClose={handleCloseStudyModal}
              onCompleteLesson={handleCompleteLesson}
              onOpenBookAtPage={handleOpenBook}
              onOpenCalculatorFormula={handleOpenCalculatorFormula}
              onOpenWorkbenchPreset={handleOpenWorkbenchPreset}
              onOpenMentorWithPrompt={handleOpenMentorWithPrompt}
              localNotes={notes}
              localBookmarks={bookmarks}
              completedLessonIds={completedLessonIds}
              onNavigateToLesson={handleStartLesson}
            />
          </Suspense>
        </SectionErrorBoundary>
      )}

      {/* DEDICATED BOOK READER MODAL (Part 5B) */}
      {activeBook && isBookReaderOpen && (
        <SectionErrorBoundary
          sectionName="Textbook Reader"
          isModal
          onCloseModal={() => setIsBookReaderOpen(false)}
        >
          <Suspense fallback={<LazySectionFallback section="modal" label={`Opening ${activeBook.title}...`} />}>
            <BookReaderModal
              book={activeBook}
              initialPageNumber={targetBookPage}
              isOpen={isBookReaderOpen}
              onClose={() => setIsBookReaderOpen(false)}
              onOpenCurriculumTopic={handleStartLessonById}
              onOpenCalculatorFormula={handleOpenCalculatorFormula}
              onOpenWorkbenchPreset={handleOpenWorkbenchPreset}
              onOpenMentorWithPrompt={handleOpenMentorWithPrompt}
              bookmarks={bookmarks[activeBook.bookId || activeBook.id || ''] || []}
              onToggleBookmark={handleToggleBookmark}
              notes={notes[activeBook.bookId || activeBook.id || ''] || []}
              onSaveNote={handleSaveNote}
              currentLessonId={activeLesson?.id}
              currentLessonTitle={activeLesson?.title}
            />
          </Suspense>
        </SectionErrorBoundary>
      )}

      {/* OFFLINE INDICATOR */}
      <OfflineIndicator />

      {/* STORAGE MANAGEMENT MODAL */}
      {isStorageModalOpen && (
        <SectionErrorBoundary
          sectionName="Storage Management"
          isModal
          onCloseModal={() => setIsStorageModalOpen(false)}
        >
          <Suspense fallback={<LazySectionFallback section="modal" label="Loading Storage Manager..." />}>
            <StorageManagementModal
              isOpen={isStorageModalOpen}
              onClose={() => setIsStorageModalOpen(false)}
            />
          </Suspense>
        </SectionErrorBoundary>
      )}

      {/* SETTINGS MODAL */}
      {isSettingsModalOpen && (
        <SectionErrorBoundary
          sectionName="Settings"
          isModal
          onCloseModal={() => setIsSettingsModalOpen(false)}
        >
          <Suspense fallback={<LazySectionFallback section="modal" label="Loading Settings..." />}>
            <SettingsModal
              isOpen={isSettingsModalOpen}
              onClose={() => setIsSettingsModalOpen(false)}
            />
          </Suspense>
        </SectionErrorBoundary>
      )}

    </div>
  );
};

export default App;
