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
  Settings as SettingsIcon
} from 'lucide-react';
import { NavigationTab } from '../../types';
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

type DrawerIcon = React.ComponentType<{ className?: string; style?: React.CSSProperties }>;

const THEME_TOGGLE_OPTIONS: { id: ThemePreference; label: string; icon: DrawerIcon }[] = [
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'system', label: 'System', icon: Monitor }
];

const QUICK_LINKS: { id: NavigationTab; label: string; icon: DrawerIcon }[] = [
  { id: 'overview', label: 'Home', icon: Home },
  { id: 'components', label: 'Component Library', icon: Cpu },
  { id: 'calculator', label: 'Calculators', icon: Calculator }
];

/**
 * Slide-in course drawer (modelled on the reference panel Knight supplied):
 * brand header, Dark / Light / System theme toggle, overall course progress,
 * the Circuit Theory Course as a collapsible tree of canonical TOPICS
 * (theorem/law-forward headers, in curriculum order) with numbered lessons
 * and real completion indicators, quick links, and an about /
 * reset-progress footer. All state comes from the app's real stores — the
 * lightweight curriculum index, App's completedLessonIds, and themeService.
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
  const progressPct = totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0;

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

  const handleLessonClick = (lessonId: string) => {
    if (onSelectLesson) {
      onSelectLesson(lessonId, 'curriculum');
    } else {
      onSelectTab('curriculum');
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
        className={`absolute left-0 top-0 h-full w-[85vw] max-w-[340px] bg-slate-950 border-r border-slate-800 shadow-2xl flex flex-col overflow-y-auto transition-transform duration-300 ease-out ${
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

        {/* 3. Overall progress */}
        <div className="shrink-0 px-4 pt-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-slate-400">
              Progress
            </p>
            <span className="text-xs font-mono font-bold text-slate-300" id="side-panel-progress-count">
              {totalCompleted}/{totalLessons}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* 4. Topic tree. min-h guarantees the tree a usable share of the
            drawer on short viewports (Knight's iPhone report, 2026-11-18:
            "side panel being concealed by other layer"). The drawer is a
            fixed-height flex column whose other sections are all
            shrink-0 (~643px at phone width: brand header with its 47px
            safe-area padding, theme toggle + system note, progress,
            quick links, Account & App, footer), so the flex-1 tree
            absorbed the ENTIRE shortfall — at Chrome iOS's ~677px web
            viewport it collapsed to ~35px (one clipped group row), and
            to ~18px with the comfortable screen scale. No overlay was
            involved and the colours were fine (16:1 contrast on paper):
            the tree was squeezed out by the panel's own sections. With
            the min-height, the sections below the tree overflow the
            drawer instead, and the drawer's own overflow-y-auto (on the
            aside) keeps them reachable by scrolling — on tall viewports
            nothing overflows and the layout is exactly as before. */}
        <nav
          id="side-panel-topic-tree"
          className="flex-1 min-h-[180px] overflow-y-auto mt-3 px-2 py-2 border-t border-slate-800"
          aria-label="Circuit Theory Course topics"
        >
          {groups.map((group) => {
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
        </nav>

        {/* 5. Quick links */}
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

        {/* 5b. FA-012: Account & App — the header action cluster (Sign In,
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

        {/* 6. Footer: about / reset progress */}
        <div className="shrink-0 px-4 py-3 border-t border-slate-800">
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
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                An AI-powered mentor for learning electronics: a guided {totalLessons}-lesson Circuit
                Theory course with worked examples, schematics and real component photos, plus a
                26-folder syllabus, component library, textbook library, engineering calculators and
                a circuit workbench.
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2 w-full">
                <div className="rounded-xl bg-slate-900 border border-slate-800 px-2 py-2.5 text-center">
                  <p className="text-base font-extrabold text-white font-mono">{totalLessons}</p>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Lessons</p>
                </div>
                <div className="rounded-xl bg-slate-900 border border-slate-800 px-2 py-2.5 text-center">
                  <p className="text-base font-extrabold text-white font-mono">{groups.length}</p>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Topics</p>
                </div>
                <div className="rounded-xl bg-slate-900 border border-slate-800 px-2 py-2.5 text-center">
                  <p className="text-base font-extrabold text-white font-mono">{totalCompleted}</p>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Done</p>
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
