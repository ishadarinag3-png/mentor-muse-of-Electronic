import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ArrowLeft, BookOpen, GraduationCap } from 'lucide-react';
import { NavigationTab } from './types';
import { Header } from './components/common/Header';
import { SidePanel } from './components/common/SidePanel';
import { BreadcrumbTrail, BreadcrumbSegment } from './components/common/BreadcrumbTrail';
import { OverviewSection } from './components/overview/OverviewSection';
import { Suspense } from 'react';
import { LazySectionFallback } from './components/common/LazySectionFallback';
import { SectionErrorBoundary } from './components/common/SectionErrorBoundary';
import type { ActiveSyllabusLessonBreadcrumbInfo } from './components/syllabus/ElectronicsSyllabusSection';

// Lazy-loaded Application Sections (Deferred until tab activation)
const CurriculumSection = React.lazy(() =>
  import('./components/curriculum/CurriculumSection').then(m => ({ default: m.CurriculumSection }))
);
const ElectronicsSyllabusSection = React.lazy(() =>
  import('./components/syllabus/ElectronicsSyllabusSection').then(m => ({ default: m.ElectronicsSyllabusSection }))
);
const ComponentLibrarySection = React.lazy(() =>
  import('./components/componentLibrary/ComponentLibrarySection').then(m => ({ default: m.ComponentLibrarySection }))
);
const BooksSection = React.lazy(() =>
  import('./components/books/BooksSection').then(m => ({ default: m.BooksSection }))
);
const CalculatorSection = React.lazy(() =>
  import('./components/calculator/CalculatorSection').then(m => ({ default: m.CalculatorSection }))
);
const WorkbenchSection = React.lazy(() =>
  import('./components/workbench/WorkbenchSection').then(m => ({ default: m.WorkbenchSection }))
);
const MentorSection = React.lazy(() =>
  import('./components/mentor/MentorSection').then(m => ({ default: m.MentorSection }))
);
const ResearchSection = React.lazy(() =>
  import('./components/research/ResearchSection').then(m => ({ default: m.ResearchSection }))
);

// Lazy-loaded Full-screen & Secondary Modals (Deferred until opened)
const FullScreenStudyModal = React.lazy(() =>
  import('./components/study/FullScreenStudyModal').then(m => ({ default: m.FullScreenStudyModal }))
);
const BookReaderModal = React.lazy(() =>
  import('./components/books/BookReaderModal').then(m => ({ default: m.BookReaderModal }))
);
const StorageManagementModal = React.lazy(() =>
  import('./components/books/StorageManagementModal').then(m => ({ default: m.StorageManagementModal }))
);
const SettingsModal = React.lazy(() =>
  import('./components/settings/SettingsModal').then(m => ({ default: m.SettingsModal }))
);

import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import {
  CURRICULUM_LESSON_INDEX,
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
import { DailyStudyStreakData, loadAndRecordDailyStreak, recordStudyMinutesToStreak } from './lib/studyStreak';
import { recordLessonCompletedToday, DAILY_GOAL_KEYS } from './lib/study/dailyGoalService';
import { getDisplayPreferences, applyDisplayPreferencesToDOM } from './lib/themeService';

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

const loadCompletedLessonIds = (): string[] => {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem('elec_completed_lessons');
  } catch {
    return [];
  }
  if (!saved) return ['ohm-dc-fundamentals']; // first run — historical default
  try {
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
};

const loadBookBookmarks = (): Record<string, number[]> => {
  const parsed = parseStoredJson('elec_book_bookmarks');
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

const loadLastReadPages = (): Record<string, number> => {
  const parsed = parseStoredJson('elec_last_read_pages');
  if (!isPlainRecord(parsed)) return {};
  const out: Record<string, number> = {};
  for (const [bookId, page] of Object.entries(parsed)) {
    if (typeof page === 'number' && Number.isFinite(page)) out[bookId] = page;
  }
  return out;
};

const loadBookNotes = (): Record<string, BookNote[]> => {
  const parsed = parseStoredJson('elec_book_notes');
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

export const App: React.FC = () => {
  // Navigation & Hierarchy State
  const [activeTab, setActiveTab] = useState<NavigationTab>('overview');
  const [selectedCurriculumLevel, setSelectedCurriculumLevel] = useState<string>('ALL');
  const [selectedCurriculumModuleId, setSelectedCurriculumModuleId] = useState<string>('ALL');
  const [selectedSyllabusFolderId, setSelectedSyllabusFolderId] = useState<string | null>(null);
  const [selectedSyllabusModuleId, setSelectedSyllabusModuleId] = useState<string | null>(null);
  const [selectedSyllabusLevel, setSelectedSyllabusLevel] = useState<number | 'ALL'>('ALL');
  const [syllabusSubTab, setSyllabusSubTab] = useState<'modules' | 'labs' | 'projects' | 'calculators' | 'workbench'>('modules');
  const [activeSyllabusLessonInfo, setActiveSyllabusLessonInfo] = useState<ActiveSyllabusLessonBreadcrumbInfo | null>(null);
  const [closeSyllabusModalSignal, setCloseSyllabusModalSignal] = useState<number>(0);
  const [navHistory, setNavHistory] = useState<NavigationSnapshot[]>([]);

  // Daily Study Streak State (LocalStorage backed)
  const [studyStreak, setStudyStreak] = useState<DailyStudyStreakData>(() => loadAndRecordDailyStreak());

  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    applyDisplayPreferencesToDOM(getDisplayPreferences());
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Sign in error:', err);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  // Study Modal State (Part 5A)
  const [activeLesson, setActiveLesson] = useState<CurriculumLesson | null>(null);
  const [isStudyModalOpen, setIsStudyModalOpen] = useState(false);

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
    if (nextTab === activeTab && !isStudyModalOpen && !isBookReaderOpen) return;
    pushCurrentStateToHistory();
    setIsStudyModalOpen(false);
    setIsBookReaderOpen(false);
    setActiveTab(nextTab);
  }, [activeTab, isStudyModalOpen, isBookReaderOpen, pushCurrentStateToHistory]);

  const handleSelectSyllabusFolder = useCallback((folderId: string | null) => {
    if (folderId !== selectedSyllabusFolderId) {
      pushCurrentStateToHistory(selectedSyllabusFolderId ? 'Back to Syllabus Folder' : 'Back to All 26 Folders');
      setSelectedSyllabusFolderId(folderId);
    }
  }, [selectedSyllabusFolderId, pushCurrentStateToHistory]);

  const handleGlobalGoBack = useCallback(() => {
    if (isStudyModalOpen) {
      setIsStudyModalOpen(false);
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
      setSelectedSyllabusFolderId(null);
      return;
    }
    if (activeTab !== 'overview') {
      setActiveTab('overview');
    }
  }, [isStudyModalOpen, isBookReaderOpen, activeSyllabusLessonInfo, navHistory, activeTab, selectedSyllabusFolderId]);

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

  // Save changes to LocalStorage
  useEffect(() => {
    localStorage.setItem('elec_completed_lessons', JSON.stringify(completedLessonIds));
    setStudyStreak(loadAndRecordDailyStreak());
  }, [completedLessonIds]);

  useEffect(() => {
    localStorage.setItem('elec_book_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('elec_last_read_pages', JSON.stringify(lastReadPages));
  }, [lastReadPages]);

  useEffect(() => {
    localStorage.setItem('elec_book_notes', JSON.stringify(notes));
  }, [notes]);

  // Handlers for Study
  const handleStartLesson = (lesson: CurriculumLesson) => {
    const hierarchy = getLightweightLessonHierarchy(lesson.id);
    if (hierarchy.level) {
      setSelectedCurriculumLevel(hierarchy.level.id);
    }
    if (hierarchy.module) {
      setSelectedCurriculumModuleId(hierarchy.module.id);
    }
    setActiveLesson(lesson);
    setIsStudyModalOpen(true);
    setStudyStreak(loadAndRecordDailyStreak());
  };

  const handleStartLessonById = async (
    lessonId: string,
    preferredSource?: 'curriculum' | 'syllabus' | 'components'
  ) => {
    if (preferredSource === 'components' || lessonId.startsWith('comp-')) {
      pushCurrentStateToHistory();
      setTargetComponentLessonId(lessonId);
      setActiveTab('components');
      setStudyStreak(loadAndRecordDailyStreak());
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

    pushCurrentStateToHistory();
    setTargetSyllabusLessonId(lessonId);
    setActiveTab('syllabus');
    setStudyStreak(loadAndRecordDailyStreak());
  };

  const handleCompleteLesson = (lessonId: string) => {
    recordLessonCompletedToday(lessonId);
    if (!completedLessonIds.includes(lessonId)) {
      const lessonMeta = CURRICULUM_LESSON_INDEX.find(l => l.id === lessonId);
      const estimatedMinutes = lessonMeta?.estimatedMinutes || 25;
      setStudyStreak(recordStudyMinutesToStreak(estimatedMinutes));
      setCompletedLessonIds(prev => [...prev, lessonId]);
    }
  };

  // Side Panel "reset progress": clears the canonical completed-lessons store
  // and the daily-goal completion map derived from it. The study streak is an
  // activity log (days studied / minutes), not lesson progress, so it is kept.
  const handleResetProgress = useCallback(() => {
    setCompletedLessonIds([]);
    try {
      localStorage.setItem('elec_completed_lessons', JSON.stringify([]));
      localStorage.removeItem(DAILY_GOAL_KEYS.COMPLETED_LESSONS_MAP);
    } catch {
      // ignore storage errors — the state reset above still applies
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
          summary: 'Interactive Nodal & Transient Solver'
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
        }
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
        studyStreak={studyStreak}
        onSelectLesson={handleStartLessonById}
        onSelectBookChapter={handleOpenBook}
        onSelectFormula={handleOpenCalculatorFormula}
        canGoBack={canGoBack}
        backLabel={backButtonLabel}
        onGoBack={handleGlobalGoBack}
      />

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
      />

      {/* Contextual Return-to-Lesson / Return-to-Book Bar when jumping to Calculator, Workbench, or Mentor */}
      {!isStudyModalOpen &&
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
        <BreadcrumbTrail
          segments={breadcrumbSegments}
          contextSummary={breadcrumbSummary}
          onStepUp={handleBreadcrumbStepUp}
          stepUpLabel={breadcrumbStepUpLabel}
        />

        {activeTab === 'overview' && (
          <SectionErrorBoundary sectionName="Overview">
            <OverviewSection
              onSelectTab={handleSelectTabWithHistory}
              onOpenBook={handleOpenBook}
              onStartLesson={handleStartLessonById}
              completedLessonIds={completedLessonIds}
              studyStreak={studyStreak}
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
            </Suspense>
          </SectionErrorBoundary>
        )}
      </main>

      {/* FULL-SCREEN STUDY EXPERIENCE MODAL (Part 5A) */}
      {activeLesson && isStudyModalOpen && (
        <SectionErrorBoundary
          sectionName="Study Experience"
          isModal
          onCloseModal={() => setIsStudyModalOpen(false)}
        >
          <Suspense fallback={<LazySectionFallback section="modal" label={`Opening ${activeLesson.title}...`} />}>
            <FullScreenStudyModal
              lesson={activeLesson}
              isOpen={isStudyModalOpen}
              onClose={() => setIsStudyModalOpen(false)}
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
