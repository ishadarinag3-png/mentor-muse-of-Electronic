import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Zap,
  Moon,
  Sun,
  Monitor,
  ChevronDown,
  Check,
  Home,
  Cpu,
  Calculator,
  Info,
  RotateCcw,
  ArrowLeft,
  LogIn,
  LogOut,
  User as UserIcon,
  HardDrive,
  Settings as SettingsIcon,
  ListChecks
} from 'lucide-react';
import { NavigationTab } from '../../types';
import { BUILD_REVISION } from '../../lib/buildInfo';
import { User } from '../../lib/firebase';
import { useModalFocus } from '../../lib/useModalFocus';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import {
  CURRICULUM_LESSON_INDEX,
  getLightweightLessonHierarchy,
  CurriculumLessonIndexItem
} from '../../lib/curriculum/curriculumIndex';
import {
  DisplayPreferences,
  ThemePreference,
  getDisplayPreferences,
  setThemePreference
} from '../../lib/themeService';
import { safeGetItem } from '../../lib/safeStorage';
import { scopedStorageKey } from '../../lib/userStorage';

interface SidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  onSelectLesson?: (lessonId: string, preferredSource?: 'curriculum' | 'syllabus' | 'components') => void;
  completedLessonIds: string[];
  currentLessonId?: string | null;
  onResetProgress: () => void;
  /* FA-012: the header action cluster lives here below lg (the header
     cluster is hidden there because the row cannot fit it). These are the
     SAME handlers/state as the header buttons. */
  currentUser?: User | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
  onOpenSettings?: () => void;
  onOpenStorage?: () => void;
}

interface DrawerLesson {
  id: string;
  title: string;
  number: string;
  completed: boolean;
}

interface DrawerGroup {
  topicId: string;
  topicNumber: number;
  title: string;
  lessons: DrawerLesson[];
  completedCount: number;
}

/* Exhaustive tree (Knight's order, 2026-11-18): the panel lists EVERY
   lesson chapter in the app, in three sections. The Syllabus and
   Component Library structures are mapped from their registries into
   these lightweight drawer shapes when the data chunks land. */
type PanelSectionId = 'course' | 'syllabus' | 'components';

interface DrawerSyllabusFolder {
  id: string;
  folderCode: string;
  title: string;
  lessons: { id: string; title: string }[];
}

interface DrawerComponentChapter {
  id: string;
  categoryNumber: number;
  title: string;
  lessons: { id: string; title: string; number: number }[];
}

/* The Component Library keeps its own completion store (the key owned by
   ComponentLibrarySection as COMPONENT_COMPLETED_LESSONS_STORAGE_KEY).
   The panel reads the same key so its Component Library ticks are the
   section's own records — never a second, panel-only record. */
const COMPONENT_COMPLETED_STORAGE_KEY = 'elec_component_completed_lessons';

type DrawerIcon = React.ComponentType<{ className?: string; style?: React.CSSProperties }>;

const THEME_TOGGLE_OPTIONS: { id: ThemePreference; label: string; icon: DrawerIcon }[] = [
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'system', label: 'System', icon: Monitor }
];

const QUICK_LINKS: { id: NavigationTab; label: string; icon: DrawerIcon }[] = [
  { id: 'overview', label: 'Home', icon: Home },
  { id: 'components', label: 'Component Library', icon: Cpu },
  { id: 'calculator', label: 'Calculators', icon: Calculator },
  { id: 'mcq', label: 'MCQ & Viva', icon: ListChecks }
];

/**
 * Slide-in lesson drawer (modelled on the reference panel Knight
 * supplied): brand header, Dark / Light / System theme toggle, and the
 * app's FULL lesson catalogue as one collapsible tree with three
 * sections — the Circuit Theory Course (canonical topics, numbered
 * lessons, real completion ticks), the Electronics Syllabus (26 folders)
 * and the Component Library (12 chapters) — plus quick links, and an
 * about / reset-progress footer. The drawer's old overall-progress
 * window was removed on Knight's order (2026-11-18): progress lives on
 * the Overview page, and the panel is a single list layer. Per-lesson
 * ticks remain, driven by each source's own completion store: the
 * course's completedLessonIds prop and the Component Library's own
 * storage key. Syllabus lessons show NO ticks — the app records no
 * syllabus lesson completion anywhere (the Syllabus tab tracks concept
 * mastery, a different signal), so the panel does not fake one. All
 * state comes from the app's real stores — the lightweight curriculum
 * index, the syllabus registry, the component index, App's
 * completedLessonIds, and themeService.
 */
export const SidePanel: React.FC<SidePanelProps> = ({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  onSelectLesson,
  completedLessonIds,
  currentLessonId,
  onResetProgress,
  currentUser,
  onSignIn,
  onSignOut,
  onOpenSettings,
  onOpenStorage
}) => {
  // FA-014: shared modal focus (focus-in, Tab trap, Esc via onClose, restore).
  const dialogRef = useModalFocus<HTMLElement>(isOpen, onClose);
  const [displayPrefs, setDisplayPrefs] = useState<DisplayPreferences>(() => getDisplayPreferences());
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [openSections, setOpenSections] = useState<Set<PanelSectionId>>(new Set(['course']));
  const [syllabusFolders, setSyllabusFolders] = useState<DrawerSyllabusFolder[] | null>(null);
  const [componentChapters, setComponentChapters] = useState<DrawerComponentChapter[] | null>(null);
  const [componentCompletedIds, setComponentCompletedIds] = useState<string[]>([]);
  const [showAbout, setShowAbout] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const prevOpenRef = useRef(false);

  // Keep the theme toggle in sync with the rest of the app (Header menu,
  // Settings modal, OS scheme changes while in 'system' mode).
  useEffect(() => {
    const handlePrefsEvent = (e: Event) => {
      const custom = e as CustomEvent<DisplayPreferences>;
      setDisplayPrefs(custom.detail || getDisplayPreferences());
    };
    const handleStorage = () => setDisplayPrefs(getDisplayPreferences());
    window.addEventListener('ee-display-prefs-change', handlePrefsEvent);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('ee-display-prefs-change', handlePrefsEvent);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);

  // Component Library completion, read from that library's own store
  // (same guarded parse the section itself uses). Refreshed on every
  // drawer open so ticks reflect lessons completed since the last open.
  const readComponentCompleted = (): string[] => {
    try {
      // REM-024: resolve through the active per-user scope at read time —
      // guests read the legacy key unchanged; a signed-in learner's ticks
      // come from their own namespaced store, not the device guest store.
      const raw = safeGetItem(scopedStorageKey(COMPONENT_COMPLETED_STORAGE_KEY));
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === 'string')
        : [];
    } catch {
      return [];
    }
  };
  const componentCompletedSet = useMemo(
    () => new Set(componentCompletedIds),
    [componentCompletedIds]
  );

  // App's reset (which this panel's own footer can trigger) dispatches
  // 'ee-progress-reset' after clearing the stores; drop the in-memory
  // Component Library copy too so cleared ticks cannot linger here.
  useEffect(() => {
    const onReset = () => setComponentCompletedIds([]);
    window.addEventListener('ee-progress-reset', onReset);
    return () => window.removeEventListener('ee-progress-reset', onReset);
  }, []);

  // Topic tree (rebuilt per Knight's side-panel feedback): the 85 published
  // lessons grouped by their CANONICAL TOPIC (CANONICAL_TOPICS via the
  // lightweight hierarchy), so the headers name the governing theorem, law
  // or circuit family — Ohm's Law, Kirchhoff's Laws, Network Theorems,
  // Voltage Dividers, RC Filters… Groups appear in true curriculum order:
  // iterating CURRICULUM_LESSON_INDEX (whose order is the Course tab's own
  // published sequence) and grouping by first appearance yields every topic
  // that has lessons, every lesson exactly once, in course order. Topics
  // with 0 lessons never appear (they have no first appearance). Lessons
  // are numbered within their topic (3.1, 3.2, …), mirroring the reference
  // panel's module.lesson scheme.
  const groups = useMemo<DrawerGroup[]>(() => {
    const byTopic = new Map<
      string,
      { topicId: string; title: string; items: CurriculumLessonIndexItem[] }
    >();
    for (const item of CURRICULUM_LESSON_INDEX) {
      const topic = getLightweightLessonHierarchy(item.id).topic;
      if (!topic) continue;
      let group = byTopic.get(topic.id);
      if (!group) {
        group = { topicId: topic.id, title: topic.title, items: [] };
        byTopic.set(topic.id, group);
      }
      group.items.push(item);
    }
    return [...byTopic.values()].map((g, groupIndex) => {
      const topicNumber = groupIndex + 1;
      const lessons: DrawerLesson[] = g.items.map((item, i) => ({
        id: item.id,
        title: item.title,
        number: `${topicNumber}.${i + 1}`,
        completed: completedSet.has(item.id)
      }));
      return {
        topicId: g.topicId,
        topicNumber,
        title: g.title,
        lessons,
        completedCount: lessons.filter((l) => l.completed).length
      };
    });
  }, [completedSet]);

  const totalLessons = useMemo(() => groups.reduce((sum, g) => sum + g.lessons.length, 0), [groups]);
  const totalCompleted = useMemo(() => groups.reduce((sum, g) => sum + g.completedCount, 0), [groups]);

  // Section-header counts are computed from the loaded registries —
  // never literals — so they cannot drift from the data.
  const syllabusTotalLessons = useMemo(
    () => (syllabusFolders ? syllabusFolders.reduce((s, f) => s + f.lessons.length, 0) : 0),
    [syllabusFolders]
  );
  const componentTotalLessons = useMemo(
    () => (componentChapters ? componentChapters.reduce((s, c) => s + c.lessons.length, 0) : 0),
    [componentChapters]
  );

  const firstIncompleteGroupId = useMemo(() => {
    const g = groups.find((grp) => grp.completedCount < grp.lessons.length);
    return g ? g.topicId : null;
  }, [groups]);

  // On each open: expand the group with the current lesson (else the first
  // unfinished group), and reset the transient footer/about views.
  useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      const currentGroup = currentLessonId
        ? groups.find((g) => g.lessons.some((l) => l.id === currentLessonId))
        : undefined;
      const target = currentGroup || groups.find((g) => g.topicId === firstIncompleteGroupId) || groups[0];
      setExpanded(new Set(target ? [target.topicId] : []));
      // Exhaustive tree defaults: only the Course section is open (with
      // the group above expanded); Syllabus and Component Library start
      // collapsed. Component Library ticks are re-read from their store.
      setOpenSections(new Set<PanelSectionId>(['course']));
      setComponentCompletedIds(readComponentCompleted());
      setShowAbout(false);
      setConfirmReset(false);
      setDisplayPrefs(getDisplayPreferences());
    }
    prevOpenRef.current = isOpen;
  }, [isOpen, groups, currentLessonId, firstIncompleteGroupId]);

  // Body scroll is locked while the drawer is open. (Esc handling and
  // focus trapping live in useModalFocus above — FA-014.)
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Exhaustive-tree data: the Syllabus registry and the Component
  // Library index are heavy data modules that live in lazy chunks (the
  // sections and the header's global search load them the same way), so
  // the panel imports them on first open instead of pulling them into
  // the entry bundle. Until they land, the two section headers render
  // without counts rather than with guessed numbers; if a chunk is
  // unavailable (e.g. offline before its first fetch), the sections
  // stay header-only for that open and the load is retried next open.
  const treeDataRequestedRef = useRef(false);
  useEffect(() => {
    if (!isOpen || treeDataRequestedRef.current) return;
    treeDataRequestedRef.current = true;
    let cancelled = false;
    Promise.all([
      import('../../lib/syllabus/syllabusRegistry'),
      import('../../lib/componentLibrary/componentIndex')
    ])
      .then(([syl, comp]) => {
        if (cancelled) return;
        setSyllabusFolders(
          syl.ALL_SYLLABUS_FOLDERS.map((folder) => {
            const lessons: { id: string; title: string }[] = [];
            for (const mod of folder.modules) {
              for (const chap of mod.chapters) {
                for (const topic of chap.topics) {
                  for (const lesson of topic.lessons) {
                    lessons.push({ id: lesson.id, title: lesson.title });
                  }
                }
              }
            }
            return {
              id: folder.id,
              folderCode: folder.folderCode,
              title: folder.title,
              lessons
            };
          })
        );
        setComponentChapters(
          comp.COMPONENT_CATEGORIES_INDEX.map((cat) => ({
            id: cat.id,
            categoryNumber: cat.categoryNumber,
            title: cat.title,
            lessons: comp.COMPONENT_LIBRARY_LESSON_INDEX.filter(
              (l) => l.categoryId === cat.id
            ).map((l) => ({ id: l.id, title: l.title, number: l.lessonNumber }))
          }))
        );
      })
      .catch(() => {
        treeDataRequestedRef.current = false;
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  // The About overlay is absolutely positioned inside the (now scrollable)
  // drawer, so it is anchored to the drawer's content origin: if the
  // drawer was scrolled down to reach the footer, the overlay's top —
  // including its Back button — would sit above the visible area. Snap
  // the drawer back to the top whenever About opens.
  useEffect(() => {
    if (showAbout) dialogRef.current?.scrollTo({ top: 0 });
  }, [showAbout, dialogRef]);

  // Drawer show/hide mechanics (side-panel fix, Knight's phone report: the
  // panel opened on a fresh load but never again after watching a lesson).
  // The previous implementation kept the drawer permanently mounted and
  // toggled it with an inline-style `visibility` TRANSITION whose delay
  // changed with state (0ms opening / 300ms closing) — a fragile mechanism:
  // if the visibility transition is dropped or mis-timed by the browser
  // (WebKit is known to mishandle visibility transitions whose transition
  // definition changes in the same style update), the drawer stays
  // `visibility: hidden` forever even though React state, the DOM and the
  // transform are all correct — the panel "never appears again" until a
  // fresh page load. The drawer now mounts on open, slides in on the next
  // frame via a plain transform transition, slides out on close, and
  // UNMOUNTS 320ms later: no visibility transitions anywhere, and no
  // permanent full-screen overlay left in the DOM to intercept taps or
  // confuse hit-testing after any journey.
  const [isMounted, setIsMounted] = useState(isOpen);
  const [isShown, setIsShown] = useState(false);
  useEffect(() => {
    if (isOpen) {
      setIsMounted(true);
      // Next-frame flip so the closed-state paint commits first and the
      // transform transition actually animates.
      const t = window.setTimeout(() => setIsShown(true), 20);
      return () => window.clearTimeout(t);
    }
    setIsShown(false);
    const t = window.setTimeout(() => setIsMounted(false), 320);
    return () => window.clearTimeout(t);
  }, [isOpen]);

  const toggleGroup = (topicId: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) {
        next.delete(topicId);
      } else {
        next.add(topicId);
      }
      return next;
    });
  };

  const toggleSection = (sectionId: PanelSectionId) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const handleLessonClick = (lessonId: string) => {
    if (onSelectLesson) {
      onSelectLesson(lessonId, 'curriculum');
    } else {
      onSelectTab('curriculum');
    }
    onClose();
  };

  // Syllabus clicks go through App with the 'syllabus' source, exactly
  // as the Syllabus tab's own navigation resolves: shared Stage-0
  // lessons land on the canonical Curriculum body, syllabus-only
  // lessons open in the Syllabus lesson modal with folder context.
  const handleSyllabusLessonClick = (lessonId: string) => {
    if (onSelectLesson) {
      onSelectLesson(lessonId, 'syllabus');
    } else {
      onSelectTab('syllabus');
    }
    onClose();
  };

  const handleComponentLessonClick = (lessonId: string) => {
    if (onSelectLesson) {
      onSelectLesson(lessonId, 'components');
    } else {
      onSelectTab('components');
    }
    onClose();
  };

  const handleQuickLink = (tab: NavigationTab) => {
    onSelectTab(tab);
    onClose();
  };

  // FA-012: header-cluster actions, run through the same App handlers as
  // the header buttons; the drawer closes first so the modal opens cleanly.
  const handlePanelAction = (fn?: () => void) => {
    onClose();
    if (fn) fn();
  };

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmReset(false);
  };

  // One collapsible header per tree section. The meta line carries the
  // registry-computed counts; it is omitted until the section's data
  // has loaded (Course data is local, so its counts are always ready).
  const renderSectionHeader = (sectionId: PanelSectionId, title: string, meta: string | null) => {
    const isSectionOpen = openSections.has(sectionId);
    return (
      <button
        type="button"
        id={`side-panel-section-${sectionId}`}
        onClick={() => toggleSection(sectionId)}
        aria-expanded={isSectionOpen}
        className="w-full flex items-center gap-2 px-2 py-2.5 rounded-lg hover:bg-slate-900 transition-colors text-left"
      >
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            isSectionOpen ? '' : '-rotate-90'
          }`}
        />
        <span className="flex-1 min-w-0">
          <span className="block text-[13px] font-bold text-white leading-tight">{title}</span>
          {meta && (
            <span className="block text-[11px] font-mono text-slate-400 mt-0.5">{meta}</span>
          )}
        </span>
      </button>
    );
  };

  if (!isMounted) return null;

  return (
    <div
      className={`fixed inset-0 z-[70] ${isOpen ? '' : 'pointer-events-none'}`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop — a real <button>, not a plain div: iOS Safari does
          not deliver tap → click to non-interactive elements through
          React's root-level event delegation, so a div backdrop can
          leave the drawer impossible to dismiss by tapping outside it
          on an iPhone (Knight's report, 2026-11-18). A button receives
          genuine clicks on every platform. tabIndex={-1} keeps it out
          of the keyboard order — the drawer's own controls own focus. */}
      <button
        id="side-panel-backdrop"
        type="button"
        tabIndex={-1}
        onClick={onClose}
        aria-label="Close course menu"
        className={`absolute inset-0 block h-full w-full cursor-pointer border-0 p-0 bg-black/55 transition-opacity duration-300 ${
          isShown ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Drawer */}
      <aside
        ref={dialogRef}
        tabIndex={-1}
        id="side-panel-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Course menu and topic tree"
        className={`absolute left-0 top-0 h-dvh w-[85vw] max-w-[340px] bg-slate-950 border-r border-slate-800 shadow-2xl flex flex-col overflow-y-auto transition-transform duration-300 ease-out ${
          isShown ? 'translate-x-0' : '-translate-x-[105%]'
        }`}
      >
        {/* 1. Brand header */}
        <div className="shrink-0 flex items-center gap-2.5 px-4 pt-[max(1rem,env(safe-area-inset-top,0px))] pb-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#14532d] to-[#0c2e1b] border border-[#1e4634] p-0.5 shadow-lg shadow-emerald-900/20 shrink-0">
            <div className="w-full h-full bg-[#071410] rounded-[10px] flex items-center justify-center">
              <Zap className="w-5 h-5 text-amber-400 fill-amber-400/20" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold tracking-tight text-white leading-tight">
              Electronics Engineering Mentor
            </p>
            <p className="text-[11px] text-slate-400 leading-tight mt-0.5">Circuit Theory Course</p>
          </div>
          <button
            id="side-panel-close-btn"
            type="button"
            onClick={onClose}
            title="Close menu"
            aria-label="Close course menu"
            className="p-1.5 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Theme toggle */}
        <div className="shrink-0 px-4">
          <p className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-slate-400">
            Theme
          </p>
          <div
            className="mt-1.5 grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800"
            role="group"
            aria-label="Theme preference"
          >
            {THEME_TOGGLE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isActive = displayPrefs.themePreference === opt.id;
              return (
                <button
                  key={opt.id}
                  id={`side-panel-theme-${opt.id}`}
                  type="button"
                  onClick={() => setDisplayPrefs(setThemePreference(opt.id))}
                  aria-pressed={isActive}
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : ''}`} />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
          {displayPrefs.themePreference === 'system' && (
            <p className="mt-1.5 text-[11px] text-slate-500">
              Following your device — currently {displayPrefs.theme === 'dark' ? 'Dark' : 'Paper (light)'}.
            </p>
          )}
        </div>

        {/* (The drawer's overall-progress window — label, x/85 count and
            bar — was REMOVED on Knight's direct order, 2026-11-18: the
            panel is a single list layer, and progress lives on the
            Overview page. Per-lesson completion ticks inside the tree
            below are part of the list, not a progress window, and stay.) */}

        {/* 3. Exhaustive lesson tree. Layout history: the tree used to be
            flex-1 with its OWN overflow-y-auto (a nested scroller inside
            the scrolling drawer) plus a min-h-[180px] floor — the
            2026-11-18 band-aid for the tree being squeezed to a sliver
            by the drawer's ~643px of shrink-0 sections. Knight's phone
            screenshot of 2026-12-06 showed that structure still broken
            on mobile: the shrink-0 sections (brand header, theme, quick
            links, Account & App, footer) left the tree only ~180-210px
            of its ~1060px, so lesson rows were clipped at the tree box's
            edge and lay geometrically UNDER the quick-links card (a tap
            at a clipped row's position hit the card — the "link is not
            working" half of the report); a touch drag scrolled only
            whichever box it started in; the drawer itself had zero
            scroll range (flex absorbed everything into the tree), and
            the drawer's h-full sizing against the large viewport left
            the footer / install button clipped behind the phone
            browser's chrome with no safe-area bottom padding.
            Fix (2026-12-06): below lg the drawer is ONE scrolling
            column — the aside is the only scroller and the tree takes
            its natural height in flow between the theme toggle and the
            quick links, so every row is reachable by scrolling the
            drawer and nothing sits on top of anything else. The drawer
            height is h-dvh (dynamic viewport height) so its bottom
            tracks the VISIBLE area on mobile browsers, and the footer
            carries safe-area bottom padding. At lg+ the original
            desktop layout is unchanged: the tree is flex-1 with its
            internal scroll and the sections below stay pinned visible. */}
        <nav
          id="side-panel-topic-tree"
          className="mt-3 px-2 py-2 border-t border-slate-800 lg:flex-1 lg:min-h-[180px] lg:overflow-y-auto"
          aria-label="All lessons: Circuit Theory Course, Electronics Syllabus and Component Library"
        >
          {renderSectionHeader(
            'course',
            'Circuit Theory Course',
            `${groups.length} topics · ${totalLessons} lessons`
          )}
          {openSections.has('course') &&
            groups.map((group) => {
              const isExpanded = expanded.has(group.topicId);
              const isComplete = group.completedCount === group.lessons.length;
              const isStartHere = group.topicId === firstIncompleteGroupId;
              return (
                <div key={group.topicId} className="mb-0.5">
                  <button
                    type="button"
                    id={`side-panel-group-${group.topicId}`}
                    onClick={() => toggleGroup(group.topicId)}
                    aria-expanded={isExpanded}
                    className="w-full flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-slate-900 transition-colors text-left"
                  >
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isExpanded ? '' : '-rotate-90'
                      }`}
                    />
                    <span className="shrink-0 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25">
                      T{group.topicNumber}
                    </span>
                    <span className="flex-1 min-w-0 text-[13px] font-semibold text-slate-100 leading-tight line-clamp-2">
                      {group.title}
                    </span>
                    {isStartHere && (
                      <span
                        className={`shrink-0 px-1.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide ${
                          group.completedCount === 0
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {group.completedCount === 0 ? 'START HERE' : 'CONTINUE'}
                      </span>
                    )}
                    {isComplete && (
                      <span className="shrink-0 flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <span className="shrink-0 text-[11px] font-mono text-slate-400">
                      {group.completedCount}/{group.lessons.length}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="pb-1">
                      {group.lessons.map((lesson) => {
                        const isCurrent = currentLessonId === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            id={`side-panel-lesson-${lesson.id}`}
                            onClick={() => handleLessonClick(lesson.id)}
                            className="w-full flex items-start gap-2.5 pl-9 pr-2 py-[7px] rounded-lg hover:bg-slate-900 transition-colors text-left"
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-[1px] w-[18px] h-[18px] shrink-0 rounded-[5px] border flex items-center justify-center ${
                                lesson.completed
                                  ? 'bg-emerald-500 border-emerald-500'
                                  : 'border-slate-600'
                              }`}
                            >
                              {lesson.completed && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                            </span>
                            <span className="w-8 shrink-0 mt-[2px] text-[11px] font-mono text-slate-500">
                              {lesson.number}
                            </span>
                            <span
                              className={`flex-1 min-w-0 text-[13px] leading-snug line-clamp-2 ${
                                lesson.completed ? 'text-slate-400' : 'text-slate-200'
                              }`}
                            >
                              {lesson.title}
                            </span>
                            {isCurrent && (
                              <span
                                title="Currently open"
                                className="mt-[7px] w-1.5 h-1.5 shrink-0 rounded-full bg-emerald-400"
                              />
                            )}
                          </button>
                        );
                    })}
                  </div>
                )}
              </div>
            );
            })}

          {renderSectionHeader(
            'syllabus',
            'Electronics Syllabus',
            syllabusFolders
              ? `${syllabusFolders.length} folders · ${syllabusTotalLessons} lessons`
              : null
          )}
          {openSections.has('syllabus') &&
            (syllabusFolders ? (
              syllabusFolders.map((folder) => {
                const folderKey = `syl:${folder.id}`;
                const isFolderExpanded = expanded.has(folderKey);
                return (
                  <div key={folder.id} className="mb-0.5">
                    <button
                      type="button"
                      id={`side-panel-sylfolder-${folder.id}`}
                      onClick={() => toggleGroup(folderKey)}
                      aria-expanded={isFolderExpanded}
                      className="w-full flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-slate-900 transition-colors text-left"
                    >
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                          isFolderExpanded ? '' : '-rotate-90'
                        }`}
                      />
                      <span className="shrink-0 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/25">
                        {folder.folderCode}
                      </span>
                      <span className="flex-1 min-w-0 text-[13px] font-semibold text-slate-100 leading-tight line-clamp-2">
                        {folder.title}
                      </span>
                      <span className="shrink-0 text-[11px] font-mono text-slate-400">
                        {folder.lessons.length} lessons
                      </span>
                    </button>

                    {isFolderExpanded && (
                      <div className="pb-1">
                        {folder.lessons.map((lesson, i) => {
                          const isCurrent = currentLessonId === lesson.id;
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              id={`side-panel-syl-lesson-${lesson.id}`}
                              onClick={() => handleSyllabusLessonClick(lesson.id)}
                              className="w-full flex items-start gap-2.5 pl-9 pr-2 py-[7px] rounded-lg hover:bg-slate-900 transition-colors text-left"
                            >
                              <span className="w-8 shrink-0 mt-[2px] text-[11px] font-mono text-slate-500">
                                {i + 1}
                              </span>
                              <span className="flex-1 min-w-0 text-[13px] leading-snug line-clamp-2 text-slate-200">
                                {lesson.title}
                              </span>
                              {isCurrent && (
                                <span
                                  title="Currently open"
                                  className="mt-[7px] w-1.5 h-1.5 shrink-0 rounded-full bg-emerald-400"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="px-3 py-2 text-[12px] text-slate-500">Loading syllabus…</p>
            ))}

          {renderSectionHeader(
            'components',
            'Component Library',
            componentChapters
              ? `${componentChapters.length} chapters · ${componentTotalLessons} lessons`
              : null
          )}
          {openSections.has('components') &&
            (componentChapters ? (
              componentChapters.map((chapter) => {
                const chapterKey = `comp:${chapter.id}`;
                const isChapterExpanded = expanded.has(chapterKey);
                const chapterCompleted = chapter.lessons.filter((l) =>
                  componentCompletedSet.has(l.id)
                ).length;
                const isChapterComplete =
                  chapter.lessons.length > 0 && chapterCompleted === chapter.lessons.length;
                return (
                  <div key={chapter.id} className="mb-0.5">
                    <button
                      type="button"
                      id={`side-panel-compcat-${chapter.id}`}
                      onClick={() => toggleGroup(chapterKey)}
                      aria-expanded={isChapterExpanded}
                      className="w-full flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-slate-900 transition-colors text-left"
                    >
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                          isChapterExpanded ? '' : '-rotate-90'
                        }`}
                      />
                      <span className="shrink-0 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold text-violet-400 bg-violet-500/10 border border-violet-500/25">
                        C{chapter.categoryNumber}
                      </span>
                      <span className="flex-1 min-w-0 text-[13px] font-semibold text-slate-100 leading-tight line-clamp-2">
                        {chapter.title}
                      </span>
                      {isChapterComplete && (
                        <span className="shrink-0 flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                      <span className="shrink-0 text-[11px] font-mono text-slate-400">
                        {chapterCompleted}/{chapter.lessons.length}
                      </span>
                    </button>

                    {isChapterExpanded && (
                      <div className="pb-1">
                        {chapter.lessons.map((lesson) => {
                          const isDone = componentCompletedSet.has(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              id={`side-panel-comp-lesson-${lesson.id}`}
                              onClick={() => handleComponentLessonClick(lesson.id)}
                              className="w-full flex items-start gap-2.5 pl-9 pr-2 py-[7px] rounded-lg hover:bg-slate-900 transition-colors text-left"
                            >
                              <span
                                aria-hidden="true"
                                className={`mt-[1px] w-[18px] h-[18px] shrink-0 rounded-[5px] border flex items-center justify-center ${
                                  isDone
                                    ? 'bg-emerald-500 border-emerald-500'
                                    : 'border-slate-600'
                                }`}
                              >
                                {isDone && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                              </span>
                              <span className="w-8 shrink-0 mt-[2px] text-[11px] font-mono text-slate-500">
                                {lesson.number}
                              </span>
                              <span
                                className={`flex-1 min-w-0 text-[13px] leading-snug line-clamp-2 ${
                                  isDone ? 'text-slate-400' : 'text-slate-200'
                                }`}
                              >
                                {lesson.title}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="px-3 py-2 text-[12px] text-slate-500">Loading component library…</p>
            ))}
        </nav>

        {/* 4. Quick links */}
        <div className="shrink-0 border-t border-slate-800 p-3 space-y-1.5">
          {QUICK_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                type="button"
                id={`side-panel-link-${link.id}`}
                onClick={() => handleQuickLink(link.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-[13px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-slate-900 border-slate-600 text-white'
                    : 'bg-slate-900/60 border-slate-800 text-slate-200 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <Icon
                  className="w-4 h-4 shrink-0"
                  style={{ color: `var(--signal-${link.id})` }}
                />
                <span className="flex-1 text-left">{link.label}</span>
              </button>
            );
          })}
        </div>

        {/* 4b. FA-012: Account & App — the header action cluster (Sign In,
            Storage, Settings, Install App) duplicated here because the
            header row cannot fit it below lg. Same handlers as Header. */}
        <div className="shrink-0 border-t border-slate-800 p-3 space-y-1.5">
          <p className="px-1 text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-slate-400">
            Account &amp; App
          </p>
          {currentUser ? (
            <button
              type="button"
              id="side-panel-signout-btn"
              onClick={() => handlePanelAction(onSignOut)}
              title={`Signed in as ${currentUser.email || currentUser.displayName || 'User'} — tap to sign out`}
              className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[40px] rounded-xl border bg-slate-900/60 border-slate-800 text-slate-200 hover:border-slate-700 hover:bg-slate-900 text-[13px] font-semibold transition-colors"
            >
              <UserIcon className="w-4 h-4 shrink-0 text-amber-400" />
              <span className="flex-1 text-left truncate">
                {currentUser.displayName || currentUser.email?.split('@')[0] || 'Account'}
              </span>
              <LogOut className="w-4 h-4 shrink-0 text-slate-400" />
              <span>Sign Out</span>
            </button>
          ) : (
            onSignIn && (
              <button
                type="button"
                id="side-panel-signin-btn"
                onClick={() => handlePanelAction(onSignIn)}
                title="Sign in with Google — progress is stored on this device; sign-in does not yet sync across devices"
                className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[40px] rounded-xl border bg-slate-900/60 border-slate-800 text-slate-200 hover:border-slate-700 hover:bg-slate-900 text-[13px] font-semibold transition-colors"
              >
                <LogIn className="w-4 h-4 shrink-0 text-amber-400" />
                <span className="flex-1 text-left">Sign In</span>
              </button>
            )
          )}
          <button
            type="button"
            id="side-panel-storage-btn"
            onClick={() => handlePanelAction(onOpenStorage)}
            className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[40px] rounded-xl border bg-slate-900/60 border-slate-800 text-slate-200 hover:border-slate-700 hover:bg-slate-900 text-[13px] font-semibold transition-colors"
          >
            <HardDrive className="w-4 h-4 shrink-0 text-emerald-400" />
            <span className="flex-1 text-left">Storage</span>
          </button>
          <button
            type="button"
            id="side-panel-settings-btn"
            onClick={() => handlePanelAction(onOpenSettings)}
            className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[40px] rounded-xl border bg-slate-900/60 border-slate-800 text-slate-200 hover:border-slate-700 hover:bg-slate-900 text-[13px] font-semibold transition-colors"
          >
            <SettingsIcon className="w-4 h-4 shrink-0 text-slate-300" />
            <span className="flex-1 text-left">Settings</span>
          </button>
          <div className="[&_button]:w-full [&_button]:min-h-[40px]">
            <PWAInstallButton />
          </div>
        </div>

        {/* 5. Footer: about / reset progress. Bottom padding honours the
            mobile safe area so the drawer's last row is never hidden
            behind the phone's home indicator / browser chrome when the
            single-column drawer is scrolled to its end. */}
        <div className="shrink-0 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] border-t border-slate-800">
          {confirmReset ? (
            <div
              id="side-panel-reset-confirm"
              className="rounded-xl bg-red-500/10 border border-red-500/30 p-3"
            >
              <p className="text-xs font-bold text-red-400">Reset all lesson progress?</p>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                This clears: your {totalCompleted} completed course lesson
                {totalCompleted === 1 ? '' : 's'} of {totalLessons}, all Component Library progress,
                bookmarks and notes, and your concept mastery records. Kept: book bookmarks,
                book notes and last-read pages, and theme/settings.
              </p>
              <div className="flex gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="side-panel-reset-confirm-btn"
                  onClick={handleConfirmReset}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-400 text-on-accent text-xs font-bold transition-colors"
                >
                  Reset Progress
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <button
                type="button"
                id="side-panel-about-btn"
                onClick={() => setShowAbout(true)}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
              >
                <Info className="w-3.5 h-3.5" />
                <span>about</span>
              </button>
              <button
                type="button"
                id="side-panel-reset-btn"
                onClick={() => setConfirmReset(true)}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-red-400 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>reset progress</span>
              </button>
            </div>
          )}
        </div>

        {/* About overlay (inside the drawer) */}
        {showAbout && (
          <div className="absolute inset-0 bg-slate-950 z-10 flex flex-col p-5 overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowAbout(false)}
              className="self-start flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <div className="mt-6 flex flex-col items-start">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#14532d] to-[#0c2e1b] border border-[#1e4634] p-0.5 shadow-lg shadow-emerald-900/20">
                <div className="w-full h-full bg-[#071410] rounded-[14px] flex items-center justify-center">
                  <Zap className="w-6 h-6 text-amber-400 fill-amber-400/20" />
                </div>
              </div>
              <h3 className="mt-3 font-serif text-xl font-bold text-white leading-snug">
                Electronics Engineering Mentor
              </h3>
              <p className="mt-1 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-amber-400">
                Version 5.0
              </p>
              <p id="side-panel-build-stamp" className="mt-0.5 text-[11px] font-mono text-slate-500">
                Build {BUILD_REVISION}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                An AI-powered mentor for learning electronics: a guided {totalLessons}-lesson Circuit
                Theory course with worked examples, schematics and real component photos, plus a
                26-folder syllabus, component library, textbook library, engineering calculators and
                a circuit workbench.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 w-full">
                <div className="rounded-xl bg-slate-900 border border-slate-800 px-2 py-2.5 text-center">
                  <p className="text-base font-extrabold text-white font-mono">{totalLessons}</p>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Lessons</p>
                </div>
                <div className="rounded-xl bg-slate-900 border border-slate-800 px-2 py-2.5 text-center">
                  <p className="text-base font-extrabold text-white font-mono">{groups.length}</p>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Topics</p>
                </div>
              </div>
              <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
                Progress is stored on this device only — signing in does not yet sync it across
                devices. Built for phone-first study — short lessons, real diagrams, honest numbers.
              </p>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default SidePanel;
