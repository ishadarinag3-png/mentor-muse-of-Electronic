import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  BookOpen, 
  Cpu, 
  Calculator, 
  GraduationCap, 
  MessageSquare, 
  Sliders, 
  Library, 
  Settings as SettingsIcon,
  Zap,
  HardDrive,
  WifiOff,
  Wifi,
  Microscope,
  FolderTree,
  LogIn,
  LogOut,
  User as UserIcon,
  Flame,
  Trophy,
  Calendar,
  CheckCircle2,
  Search,
  X,
  Menu,
  ArrowLeft,
  ArrowRight,
  Moon,
  Sun,
  Shield,
  Monitor,
  Lock
} from 'lucide-react';
import { NavigationTab } from '../../types';
import { useNetwork } from './NetworkProvider';
import { User } from '../../lib/firebase';
import { prefetchStudyModal } from '../../lib/prefetchStudyModal';
import {
  DailyStudyStreakData,
  loadDailyStreak,
  getLast7DaysActivity
} from '../../lib/studyStreak';
import type {
  GlobalSearchCategory,
  GlobalSearchResultItem,
  GlobalSearchResults,
  LessonSearchResult,
  ChapterSearchResult,
  FormulaSearchResult
} from '../../lib/globalSearch';
import { CURRICULUM_LESSON_INDEX } from '../../lib/curriculum/curriculumIndex';
import { COMPONENT_LIBRARY_LESSON_INDEX } from '../../lib/componentLibrary/componentIndex';
import { BOOKS_LIBRARY } from '../../lib/books/libraryData';
import { FORMULA_REGISTRY } from '../../lib/calculator/formulaRegistry';
import {
  DisplayPreferences,
  getDisplayPreferences,
  setThemeMode,
  setScreenScaleMode,
  setTouchLockEnabled,
  THEME_OPTIONS,
  SCREEN_SCALE_OPTIONS
} from '../../lib/themeService';

import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface HeaderProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  onOpenSettings: () => void;
  onOpenStorage: () => void;
  onOpenSidePanel?: () => void;
  currentUser?: User | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
  studyStreak?: DailyStudyStreakData;
  onSelectLesson?: (lessonId: string, preferredSource?: 'curriculum' | 'syllabus' | 'components') => void;
  onSelectBookChapter?: (bookId: string, startPage: number) => void;
  onSelectFormula?: (formulaId: string) => void;
  canGoBack?: boolean;
  backLabel?: string;
  onGoBack?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onOpenSettings,
  onOpenStorage,
  onOpenSidePanel,
  currentUser,
  onSignIn,
  onSignOut,
  studyStreak,
  onSelectLesson,
  onSelectBookChapter,
  onSelectFormula,
  canGoBack = false,
  backLabel = 'Back',
  onGoBack
}) => {
  const { status: networkStatus } = useNetwork();
  const [localStreak, setLocalStreak] = useState<DailyStudyStreakData>(() => loadDailyStreak());
  const [isStreakOpen, setIsStreakOpen] = useState(false);
  const streakDropdownRef = useRef<HTMLDivElement>(null);

  // Theme Mode & Screen Adjustment Popover State
  const [displayPrefs, setDisplayPrefs] = useState<DisplayPreferences>(() => getDisplayPreferences());
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const themeDropdownRef = useRef<HTMLDivElement>(null);

  // Global Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchCategoryFilter, setSearchCategoryFilter] = useState<'all' | GlobalSearchCategory>('all');
  const [highlightedIndex, setHighlightedIndex] = useState<number>(0);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const effectiveStreak = studyStreak || localStreak;
  const last7Days = getLast7DaysActivity(effectiveStreak);

  // Lazy-loaded full catalog search function (loaded only when user types a search query)
  const [fullSearchFn, setFullSearchFn] = useState<((q: string, limit?: number) => GlobalSearchResults) | null>(null);

  useEffect(() => {
    if (!searchQuery.trim() || fullSearchFn) return;
    let active = true;
    import('../../lib/globalSearch')
      .then((mod) => {
        if (active) {
          setFullSearchFn(() => mod.searchGlobalCatalog);
        }
      })
      .catch(() => {
        // Fallback to lightweight index if chunk fails
      });
    return () => {
      active = false;
    };
  }, [searchQuery, fullSearchFn]);

  const searchResults = useMemo<GlobalSearchResults>(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) {
      return { query: searchQuery, lessons: [], chapters: [], formulas: [], totalCount: 0 };
    }
    if (fullSearchFn) {
      return fullSearchFn(searchQuery, 6);
    }

    // Immediate synchronous fallback using lightweight index while full search chunk loads
    const tokens = normalized.split(/\s+/).filter(Boolean);
    const lessons: LessonSearchResult[] = [];
    for (const cLesson of CURRICULUM_LESSON_INDEX) {
      const blob = `${cLesson.id} ${cLesson.title} ${cLesson.moduleTitle} ${cLesson.shortDescription}`.toLowerCase();
      if (tokens.every((t) => blob.includes(t))) {
        lessons.push({
          type: 'lesson',
          id: cLesson.id,
          title: cLesson.title,
          subtitle: `${cLesson.moduleTitle} • ${cLesson.shortDescription}`,
          badge: `${cLesson.difficulty} • ${cLesson.estimatedMinutes}m`,
          folderNumber: 1,
          source: 'curriculum',
          score: cLesson.title.toLowerCase().includes(normalized) ? 100 : 50
        });
      }
    }
    for (const compLesson of COMPONENT_LIBRARY_LESSON_INDEX) {
      const blob = `${compLesson.id} ${compLesson.title} ${compLesson.subtitle} ${compLesson.tags.join(' ')}`.toLowerCase();
      if (tokens.every((t) => blob.includes(t))) {
        lessons.push({
          type: 'lesson',
          id: compLesson.id,
          title: compLesson.title,
          subtitle: `Component Library (Resistors L${compLesson.lessonNumber}) • ${compLesson.subtitle}`,
          badge: `${compLesson.difficulty} • ${compLesson.estimatedMinutes}m`,
          folderNumber: compLesson.lessonNumber,
          source: 'components',
          score: compLesson.title.toLowerCase().includes(normalized) ? 100 : 50
        });
      }
    }
    lessons.sort((a, b) => b.score - a.score);

    const chapters: ChapterSearchResult[] = [];
    for (const book of BOOKS_LIBRARY) {
      const resolvedBookId = book.id || book.bookId || '';
      for (const ch of book.chapters || []) {
        const blob = `${ch.title} ${book.title} ${book.author} ${book.category}`.toLowerCase();
        if (resolvedBookId && tokens.every((t) => blob.includes(t))) {
          chapters.push({
            type: 'chapter',
            id: `${resolvedBookId}:${ch.id}`,
            bookId: resolvedBookId,
            bookTitle: book.title,
            bookAuthor: book.author,
            chapterTitle: ch.title,
            startPage: ch.startPage,
            endPage: ch.endPage,
            curriculumTopicId: ch.curriculumTopicId,
            score: ch.title.toLowerCase().includes(normalized) ? 100 : 50
          });
        }
      }
    }

    const formulas: FormulaSearchResult[] = [];
    for (const f of Object.values(FORMULA_REGISTRY)) {
      const blob = `${f.id} ${f.name} ${f.category} ${f.plainEquation} ${f.description}`.toLowerCase();
      if (tokens.every((t) => blob.includes(t))) {
        formulas.push({
          type: 'formula',
          id: f.id,
          name: f.name,
          category: f.category,
          plainEquation: f.plainEquation,
          description: f.description,
          score: f.name.toLowerCase().includes(normalized) ? 100 : 50
        });
      }
    }

    const lSlice = lessons.slice(0, 6);
    const cSlice = chapters.slice(0, 6);
    const fSlice = formulas.slice(0, 6);
    return {
      query: searchQuery,
      lessons: lSlice,
      chapters: cSlice,
      formulas: fSlice,
      totalCount: lSlice.length + cSlice.length + fSlice.length
    };
  }, [searchQuery, fullSearchFn]);

  const flatVisibleItems = useMemo<GlobalSearchResultItem[]>(() => {
    const items: GlobalSearchResultItem[] = [];
    if (searchCategoryFilter === 'all' || searchCategoryFilter === 'lesson') {
      items.push(...searchResults.lessons);
    }
    if (searchCategoryFilter === 'all' || searchCategoryFilter === 'chapter') {
      items.push(...searchResults.chapters);
    }
    if (searchCategoryFilter === 'all' || searchCategoryFilter === 'formula') {
      items.push(...searchResults.formulas);
    }
    return items;
  }, [searchResults, searchCategoryFilter]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchQuery, searchCategoryFilter]);

  useEffect(() => {
    const handleStorageChange = () => {
      setLocalStreak(loadDailyStreak());
      setDisplayPrefs(getDisplayPreferences());
    };
    const handleDisplayPrefsEvent = (e: Event) => {
      const custom = e as CustomEvent<DisplayPreferences>;
      if (custom.detail) {
        setDisplayPrefs(custom.detail);
      } else {
        setDisplayPrefs(getDisplayPreferences());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('ee-display-prefs-change', handleDisplayPrefsEvent);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('ee-display-prefs-change', handleDisplayPrefsEvent);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (streakDropdownRef.current && !streakDropdownRef.current.contains(e.target as Node)) {
        setIsStreakOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
      if (themeDropdownRef.current && !themeDropdownRef.current.contains(e.target as Node)) {
        setIsThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global keyboard shortcut (Ctrl+K or Cmd+K) to focus header search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isSearchOpen]);

  const handleActivateResult = (item: GlobalSearchResultItem) => {
    setIsSearchOpen(false);
    if (item.type === 'lesson') {
      if (onSelectLesson) {
        onSelectLesson(item.id, item.source);
      } else {
        onSelectTab('syllabus');
      }
    } else if (item.type === 'chapter') {
      if (onSelectBookChapter) {
        onSelectBookChapter(item.bookId, item.startPage);
      } else {
        onSelectTab('books');
      }
    } else if (item.type === 'formula') {
      if (onSelectFormula) {
        onSelectFormula(item.id);
      } else {
        onSelectTab('calculator');
      }
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatVisibleItems.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % flatVisibleItems.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatVisibleItems.length > 0) {
        setHighlightedIndex((prev) => (prev - 1 + flatVisibleItems.length) % flatVisibleItems.length);
      }
    } else if (e.key === 'Enter' && flatVisibleItems.length > 0) {
      e.preventDefault();
      const target = flatVisibleItems[highlightedIndex] || flatVisibleItems[0];
      if (target) {
        handleActivateResult(target);
      }
    } else if (e.key === 'Escape') {
      setIsSearchOpen(false);
      searchInputRef.current?.blur();
    }
  };
  
  const navItems: { id: NavigationTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: Zap },
    { id: 'syllabus', label: 'Electronics Syllabus', icon: FolderTree },
    { id: 'curriculum', label: 'Circuit Theory Course', icon: GraduationCap },
    { id: 'components', label: 'Component Library', icon: Sliders },
    { id: 'books', label: 'Books', icon: Library },
    { id: 'mentor', label: 'AI Mentor', icon: MessageSquare },
    { id: 'research', label: 'Research', icon: Microscope },
    { id: 'calculator', label: 'Calculator', icon: Calculator },
    { id: 'workbench', label: 'Workbench', icon: Cpu },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* Left: Side Panel Menu + Dedicated Back Button (when applicable) + Logo / Brand */}
          <div className="flex items-center gap-2 shrink-0">
            {onOpenSidePanel && (
              <button
                id="side-panel-open-btn"
                type="button"
                onClick={onOpenSidePanel}
                title="Course menu — topics, progress & theme"
                aria-label="Open course menu with topic tree"
                className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center -ml-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-slate-700 shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            {canGoBack && onGoBack && (
              <button
                id="header-global-back-btn"
                type="button"
                onClick={onGoBack}
                title={backLabel}
                aria-label={backLabel}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 hover:border-amber-500/40 text-slate-200 hover:text-white text-xs font-bold transition-all shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
                <span>Back</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectTab('overview')}
              aria-label="Electronics Mentor — go to Overview"
              className="flex items-center gap-2.5 min-h-[40px] cursor-pointer select-none group shrink-0 text-left bg-transparent border-0 p-0"
              id="brand-logo-btn"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#14532d] to-[#0c2e1b] border border-[#1e4634] p-0.5 shadow-lg shadow-emerald-900/20 group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-[#071410] rounded-[10px] flex items-center justify-center">
                  <Zap className="w-5 h-5 text-amber-400 fill-amber-400/20" />
                </div>
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm sm:text-base tracking-tight text-white group-hover:text-amber-400 transition-colors">
                    Electronics Mentor
                  </span>
                {networkStatus === 'OFFLINE' ? (
                  <span className="flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-full">
                    <WifiOff className="w-3 h-3" />
                    OFFLINE
                  </span>
                ) : (
                  <span className="hidden 2xl:inline-block px-2 py-0.5 text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full">
                    v5.0
                  </span>
                )}
              </div>
              <p className="hidden xl:block text-[11px] text-slate-400">Engineering Learning & Circuit Analysis</p>
              </div>
            </button>
          </div>

          {/* Navigation Items (Desktop) */}
          <nav className="hidden lg:flex items-center space-x-1 overflow-x-auto no-scrollbar" id="main-navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-btn-${item.id}`}
                  onClick={() => onSelectTab(item.id)}
                  style={
                    isActive
                      ? ({ '--nav-accent': `var(--signal-${item.id})` } as React.CSSProperties)
                      : undefined
                  }
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-all whitespace-nowrap border ${
                    isActive
                      ? 'nav-signal-active border-transparent'
                      : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 xl:w-4 xl:h-4 ${isActive ? '' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.id === 'books' && (
                    <span className="ml-0.5 px-1.5 py-0.2 text-[11px] font-bold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
                      RAG
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Global Search Bar, Daily Study Streak & Quick Actions */}
          <div className="flex items-center gap-2 flex-1 lg:flex-initial justify-end">
            
            {/* Global Search Bar */}
            <div className="relative flex-1 min-w-0 max-w-xs sm:max-w-sm lg:w-60 xl:w-72" ref={searchContainerRef}>
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  id="header-global-search-input"
                  type="text"
                  value={searchQuery}
                  onFocus={() => setIsSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search lessons, chapters, formulas..."
                  aria-label="Global search for lessons, textbook chapters, or calculator formulas"
                  className="w-full pl-8 pr-14 py-1.5 rounded-lg bg-slate-950/90 border border-slate-700/80 hover:border-slate-600 focus:border-amber-500/70 focus:ring-2 focus:ring-amber-500/20 text-xs sm:text-sm text-white placeholder-slate-400 outline-none transition-all"
                />
                {searchQuery ? (
                  <button
                    id="header-global-search-clear"
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search query"
                    className="absolute right-2 p-1 text-slate-400 hover:text-white rounded-md"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-block absolute right-2 px-1.5 py-0.5 text-[11px] font-mono text-slate-400 bg-slate-900 border border-slate-700 rounded pointer-events-none">
                    ⌘K
                  </kbd>
                )}
              </div>

              {/* Global Search Results Dropdown */}
              {isSearchOpen && (
                <div
                  id="header-global-search-dropdown"
                  className="absolute right-0 left-0 sm:left-auto sm:w-[440px] mt-2 max-sm:fixed max-sm:inset-x-3 max-sm:top-14 max-sm:mt-0 rounded-xl bg-slate-900 border border-slate-700/90 shadow-2xl z-50 overflow-hidden"
                >
                  {/* Filter Tabs */}
                  <div className="flex items-center justify-between px-3 py-2 bg-slate-950/80 border-b border-slate-800 gap-1">
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: 'all', label: 'All', count: searchResults.totalCount },
                          { id: 'lesson', label: 'Lessons', count: searchResults.lessons.length },
                          { id: 'chapter', label: 'Chapters', count: searchResults.chapters.length },
                          { id: 'formula', label: 'Formulas', count: searchResults.formulas.length },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setSearchCategoryFilter(tab.id)}
                          className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors flex items-center gap-1 ${
                            searchCategoryFilter === tab.id
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                          }`}
                        >
                          <span>{tab.label}</span>
                          {searchQuery.trim() !== '' && (
                            <span className="text-[11px] opacity-80">({tab.count})</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Results Body */}
                  <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/70">
                    {searchQuery.trim() === '' ? (
                      <div className="p-4 text-left">
                        <p className="text-xs font-semibold text-slate-300 mb-2">
                          Quick Search Suggestions
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {['Ohm\'s Law', 'MOSFET', 'Op-Amp', 'Kirchhoff', 'Thevenin', 'RC Filter', '555 Timer', 'Rectifier'].map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => {
                                setSearchQuery(term);
                                searchInputRef.current?.focus();
                              }}
                              className="px-2.5 py-1 rounded-lg text-xs bg-slate-800/80 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border border-slate-700/70 hover:border-amber-500/30 transition-colors"
                            >
                              {term}
                            </button>
                          ))}
                        </div>
                        <p className="mt-3 text-[11px] text-slate-400">
                          Type any keyword to search across all 170 lessons (Circuit Theory course, full syllabus & component library), textbook chapters, and 39 engineering calculator formulas.
                        </p>
                      </div>
                    ) : flatVisibleItems.length === 0 ? (
                      <div className="p-6 text-center">
                        <p className="text-sm font-medium text-slate-300">
                          No matches found for "{searchQuery}"
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          Try searching for a component (e.g., BJT, MOSFET, Op-Amp), theorem (Thevenin, Ohm), or formula.
                        </p>
                      </div>
                    ) : (
                      <div className="py-1.5">
                        {/* Lessons Group */}
                        {(searchCategoryFilter === 'all' || searchCategoryFilter === 'lesson') &&
                          searchResults.lessons.length > 0 && (
                            <div className="px-2 py-1">
                              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                                <GraduationCap className="w-3.5 h-3.5" />
                                <span>Lessons ({searchResults.lessons.length})</span>
                              </div>
                              {searchResults.lessons.map((lesson) => {
                                const itemIdx = flatVisibleItems.findIndex(
                                  (i) => i.type === 'lesson' && i.id === lesson.id
                                );
                                const isHighlighted = itemIdx === highlightedIndex;
                                return (
                                  <button
                                    key={lesson.id}
                                    type="button"
                                    onClick={() => handleActivateResult(lesson)}
                                    onMouseEnter={() => { setHighlightedIndex(itemIdx); prefetchStudyModal(); }}
                                    onTouchStart={prefetchStudyModal}
                                    className={`w-full text-left px-2.5 py-2 rounded-lg flex items-start justify-between gap-2 transition-colors ${
                                      isHighlighted ? 'bg-slate-800/90 text-white' : 'hover:bg-slate-800/50 text-slate-200'
                                    }`}
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="text-xs font-semibold text-white truncate">
                                        {lesson.title}
                                      </div>
                                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                                        {lesson.subtitle}
                                      </div>
                                    </div>
                                    <span className="shrink-0 px-1.5 py-0.5 rounded text-[11px] font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                      {lesson.badge}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                        {/* Textbook Chapters Group */}
                        {(searchCategoryFilter === 'all' || searchCategoryFilter === 'chapter') &&
                          searchResults.chapters.length > 0 && (
                            <div className="px-2 py-1">
                              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>Textbook Chapters ({searchResults.chapters.length})</span>
                              </div>
                              {searchResults.chapters.map((chapter) => {
                                const itemIdx = flatVisibleItems.findIndex(
                                  (i) => i.type === 'chapter' && i.id === chapter.id
                                );
                                const isHighlighted = itemIdx === highlightedIndex;
                                return (
                                  <button
                                    key={chapter.id}
                                    type="button"
                                    onClick={() => handleActivateResult(chapter)}
                                    onMouseEnter={() => setHighlightedIndex(itemIdx)}
                                    className={`w-full text-left px-2.5 py-2 rounded-lg flex items-start justify-between gap-2 transition-colors ${
                                      isHighlighted ? 'bg-slate-800/90 text-white' : 'hover:bg-slate-800/50 text-slate-200'
                                    }`}
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="text-xs font-semibold text-white truncate">
                                        {chapter.chapterTitle}
                                      </div>
                                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                                        {chapter.bookTitle} ({chapter.bookAuthor})
                                      </div>
                                    </div>
                                    <span className="shrink-0 px-1.5 py-0.5 rounded text-[11px] font-mono bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                                      p.{chapter.startPage}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                        {/* Calculator Formulas Group */}
                        {(searchCategoryFilter === 'all' || searchCategoryFilter === 'formula') &&
                          searchResults.formulas.length > 0 && (
                            <div className="px-2 py-1">
                              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                                <Calculator className="w-3.5 h-3.5" />
                                <span>Calculator Formulas ({searchResults.formulas.length})</span>
                              </div>
                              {searchResults.formulas.map((formula) => {
                                const itemIdx = flatVisibleItems.findIndex(
                                  (i) => i.type === 'formula' && i.id === formula.id
                                );
                                const isHighlighted = itemIdx === highlightedIndex;
                                return (
                                  <button
                                    key={formula.id}
                                    type="button"
                                    onClick={() => handleActivateResult(formula)}
                                    onMouseEnter={() => setHighlightedIndex(itemIdx)}
                                    className={`w-full text-left px-2.5 py-2 rounded-lg flex items-start justify-between gap-2 transition-colors ${
                                      isHighlighted ? 'bg-slate-800/90 text-white' : 'hover:bg-slate-800/50 text-slate-200'
                                    }`}
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="text-xs font-semibold text-white truncate">
                                        {formula.name}
                                      </div>
                                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                                        {formula.description}
                                      </div>
                                    </div>
                                    <span className="shrink-0 px-1.5 py-0.5 rounded text-[11px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                      {formula.plainEquation}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                      </div>
                    )}
                  </div>

                  {/* Footer hint */}
                  <div className="px-3 py-1.5 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Use ↑↓ arrows and Enter to jump</span>
                    <span className="flex items-center gap-1">
                      ESC to close <ArrowRight className="w-2.5 h-2.5" />
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Daily Study Streak Counter */}
            <div className="relative shrink-0" ref={streakDropdownRef}>
              <button
                id="daily-study-streak-btn"
                onClick={() => setIsStreakOpen(prev => !prev)}
                title={`Daily Study Streak: ${effectiveStreak.currentStreak} ${effectiveStreak.currentStreak === 1 ? 'day' : 'days'} (Best: ${effectiveStreak.longestStreak})`}
                aria-label="Daily Study Streak"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-amber-500/10 hover:from-amber-500/25 hover:to-orange-500/25 border border-amber-500/30 text-amber-300 transition-all shadow-sm"
              >
                <Flame className="w-4 h-4 text-orange-400 fill-orange-500/40 animate-pulse" />
                <span className="font-bold text-xs sm:text-sm tabular-nums text-white" id="daily-streak-count">
                  {effectiveStreak.currentStreak}
                </span>
                <span className="hidden 2xl:inline text-[11px] font-semibold text-amber-300/90">
                  Day Streak
                </span>
              </button>

              {/* Streak Commitment Details Popover */}
              {isStreakOpen && (
                <div
                  id="daily-study-streak-popover"
                  className="absolute right-0 mt-2 w-72 rounded-xl bg-slate-900 border border-slate-700/80 shadow-2xl p-4 z-50 text-left"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-orange-500/15 border border-orange-500/30 flex items-center justify-center">
                        <Flame className="w-5 h-5 text-orange-400 fill-orange-500/30" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Daily Study Streak
                        </h4>
                        <p className="text-lg font-extrabold text-white leading-tight">
                          {effectiveStreak.currentStreak} {effectiveStreak.currentStreak === 1 ? 'Day' : 'Days'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-1 text-[11px] font-semibold text-amber-400">
                        <Trophy className="w-3.5 h-3.5" />
                        <span>Best: {effectiveStreak.longestStreak}d</span>
                      </div>
                      <span className="text-[11px] text-emerald-400 flex items-center justify-end gap-1 mt-0.5">
                        <CheckCircle2 className="w-3 h-3" /> Active Today
                      </span>
                    </div>
                  </div>

                  {/* Last 7 Days Commitment Visualizer */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
                      <span className="flex items-center gap-1 font-medium">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        Last 7 Days Activity
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {effectiveStreak.activeDates.length} total days
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {last7Days.map((day) => (
                        <div
                          key={day.dateKey}
                          title={`${day.dateKey}: ${day.isActive ? 'Studied' : 'No activity'}`}
                          className="flex flex-col items-center gap-1"
                        >
                          <span className={`text-[11px] font-semibold ${day.isToday ? 'text-amber-400' : 'text-slate-400'}`}>
                            {day.dayLabel}
                          </span>
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center border text-xs font-bold transition-all ${
                              day.isActive
                                ? 'bg-gradient-to-br from-amber-500/30 to-orange-500/30 border-amber-400/50 text-amber-300 shadow-sm shadow-orange-500/10'
                                : 'bg-slate-800/60 border-slate-700/60 text-slate-600'
                            } ${day.isToday ? 'ring-1 ring-amber-400/60' : ''}`}
                          >
                            {day.isActive ? <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400/40" /> : '·'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-400 leading-relaxed">
                    Complete lessons, run circuit simulations, or review textbooks daily to build your engineering mastery streak.
                  </p>
                </div>
              )}
            </div>

            {/* FA-012: action cluster — header on lg+, SidePanel below lg.
                Each element hides itself below lg (no wrapper, so the
                desktop flex layout is byte-identical to before). */}
            <span className="hidden lg:block shrink-0">
              <PWAInstallButton />
            </span>

            {currentUser ? (
              <button
                id="user-signout-btn"
                onClick={onSignOut}
                title={`Signed in as ${currentUser.email || currentUser.displayName || 'User'} — Click to sign out`}
                className="px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors hidden lg:flex items-center gap-1.5 text-xs font-medium border border-slate-800 hover:border-slate-700 shrink-0"
              >
                <UserIcon className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden xl:inline max-w-[100px] truncate">
                  {currentUser.displayName || currentUser.email?.split('@')[0] || 'Account'}
                </span>
                <LogOut className="w-3.5 h-3.5 text-slate-400" />
              </button>
            ) : (
              onSignIn && (
                <button
                  id="user-signin-btn"
                  onClick={onSignIn}
                  title="Sign in with Google — progress is stored on this device; sign-in does not yet sync across devices"
                  className="px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors hidden lg:flex items-center gap-1.5 text-xs font-medium border border-slate-800 hover:border-slate-700 shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden xl:inline">Sign In</span>
                </button>
              )
            )}
            
            {/* Theme Mode (Dark / Knight / Light) & Screen Adjustment Selector */}
            <div className="relative shrink-0 hidden lg:block" ref={themeDropdownRef}>
              <button
                id="theme-display-menu-btn"
                type="button"
                onClick={() => setIsThemeMenuOpen((prev) => !prev)}
                title={`Theme: ${displayPrefs.theme.toUpperCase()} • Screen: ${displayPrefs.screenScale}`}
                aria-label="Select Theme Mode (Dark, Knight, Light) and Screen Adjustment"
                className="px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                {displayPrefs.theme === 'light' ? (
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                ) : displayPrefs.theme === 'knight' ? (
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-sky-400" />
                )}
                <span className="hidden sm:inline capitalize">{displayPrefs.theme}</span>
              </button>

              {isThemeMenuOpen && (
                <div
                  id="theme-display-popover"
                  className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-4 z-50 text-left space-y-4"
                >
                  {/* 1. Theme Mode Selector: Dark / Knight / Light */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Sun className="w-3.5 h-3.5 text-amber-400" />
                        <span>Theme Mode</span>
                      </span>
                      <span className="text-[11px] font-mono text-amber-400 uppercase font-bold">
                        {displayPrefs.theme} mode
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {THEME_OPTIONS.map((opt) => {
                        const isSelected = displayPrefs.theme === opt.id;
                        return (
                          <button
                            key={opt.id}
                            id={`select-theme-${opt.id}`}
                            type="button"
                            onClick={() => setDisplayPrefs(setThemeMode(opt.id))}
                            className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                              isSelected
                                ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-md'
                                : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                            }`}
                          >
                            {opt.id === 'dark' && <Moon className="w-4 h-4" />}
                            {opt.id === 'knight' && <Shield className="w-4 h-4" />}
                            {opt.id === 'light' && <Sun className="w-4 h-4" />}
                            <span className="text-[11px]">{opt.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Screen Adjustment Scale Selector */}
                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Monitor className="w-3.5 h-3.5 text-sky-400" />
                        <span>Screen Adjustment</span>
                      </span>
                      <span className="text-[11px] font-mono text-sky-400 font-bold">
                        {SCREEN_SCALE_OPTIONS.find((s) => s.id === displayPrefs.screenScale)?.zoomPercent}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {SCREEN_SCALE_OPTIONS.map((scaleOpt) => {
                        const isSelected = displayPrefs.screenScale === scaleOpt.id;
                        return (
                          <button
                            key={scaleOpt.id}
                            id={`select-scale-${scaleOpt.id}`}
                            type="button"
                            onClick={() => setDisplayPrefs(setScreenScaleMode(scaleOpt.id))}
                            className={`px-2.5 py-1.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                              isSelected
                                ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold'
                                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            <span className="text-[11px]">{scaleOpt.label}</span>
                            <span className="text-[11px] font-mono opacity-80">{scaleOpt.zoomPercent}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Touch-Lock Smooth Screen Stabilization */}
                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Lock Screen Drift</span>
                      </span>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Prevents screen wobble while dragging sliders
                      </p>
                    </div>

                    <button
                      type="button"
                      id="toggle-touch-lock-btn"
                      onClick={() => setDisplayPrefs(setTouchLockEnabled(!displayPrefs.touchLock))}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors shrink-0 ${
                        displayPrefs.touchLock
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      {displayPrefs.touchLock ? 'Locked' : 'Unlocked'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              id="storage-mgmt-btn"
              onClick={onOpenStorage}
              title="Book Library Storage & Offline Cache"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors hidden lg:flex items-center gap-1.5 text-xs font-medium border border-transparent hover:border-slate-700 shrink-0"
            >
              <HardDrive className="w-4 h-4 text-emerald-400" />
              <span className="hidden xl:inline text-slate-300">Storage</span>
            </button>

            <button
              id="settings-modal-btn"
              onClick={onOpenSettings}
              title="Settings & AI Providers"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-slate-700 shrink-0 hidden lg:block"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* Tablet/Mobile Navigation Bar */}
      <div className="lg:hidden flex items-center justify-start overflow-x-auto no-scrollbar border-t border-slate-800 bg-slate-950/95 py-2 px-2 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`mobile-nav-btn-${item.id}`}
              onClick={() => onSelectTab(item.id)}
              style={
                isActive
                  ? ({ '--nav-accent': `var(--signal-${item.id})` } as React.CSSProperties)
                  : undefined
              }
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[11px] font-medium shrink-0 transition-colors border border-transparent ${
                isActive ? 'nav-signal-active font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-4 h-4 mb-0.5 ${isActive ? '' : 'text-slate-400'}`} />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};

