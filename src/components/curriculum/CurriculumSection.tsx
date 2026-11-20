import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  ChevronRight, 
  Zap, 
  Cpu, 
  Calculator as CalcIcon,
  Play,
  Unlock,
  AlertCircle,
  Search,
  Filter,
  BarChart3,
  X,
  Layers,
  Award,
  BookMarked,
  HelpCircle,
  Compass,
  Tag,
  FileText,
  Globe,
  History,
  Trash2,
  CornerDownLeft
} from 'lucide-react';
import { CurriculumRegistry } from '../../lib/curriculum/curriculumRegistry';
import { NotesDownloadCard } from '../common/NotesDownloadCard';
import { CurriculumLesson } from '../../lib/curriculum/types';
import { BOOKS_LIBRARY } from '../../lib/books/libraryData';
import { hasVerifiedDocument } from '../../lib/books/sourceTruthLayer';
import { getConceptMastery, getOverallConceptMasteryStats } from '../../lib/curriculum/masteryStore';
import { prefetchStudyModal } from '../../lib/prefetchStudyModal';
import type { LessonSearchResult } from '../../lib/globalSearch';

const RECENT_SEARCHES_STORAGE_KEY = 'elec_curriculum_recent_searches';
const MAX_RECENT_SEARCHES = 8;

const POPULAR_KEYWORDS: string[] = [
  "Ohm's Law",
  "Voltage Divider",
  "Kirchhoff's Laws",
  "RC Circuit",
  "Inductor",
  "Diode",
  "BJT",
  "MOSFET",
  "Op-Amp",
  "Active Filters",
  "Voltage Regulators",
  "Digital Logic",
  "Microcontrollers",
  "Multimeter",
  "Oscilloscope",
  "PCB Layout"
];

export interface SearchableTextbookTopic {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookCategory: string;
  topicTitle: string;
  startPage: number;
  endPage?: number;
  curriculumTopicId?: string;
  linkedLessonTitle?: string;
  keywords: string[];
  sourceType: 'chapter' | 'lesson-reference';
}

type SearchContentScope = 'ALL' | 'LESSONS' | 'TEXTBOOK_TOPICS';

interface CurriculumSectionProps {
  onStartLesson: (lesson: CurriculumLesson) => void;
  onStartLessonById?: (lessonId: string) => void;
  onOpenBookAtPage: (bookId: string, pageNumber: number) => void;
  completedLessonIds: string[];
  selectedLevel?: string;
  onSelectLevel?: (levelId: string) => void;
  selectedModuleId?: string;
  onSelectModuleId?: (moduleId: string) => void;
}

export const CurriculumSection: React.FC<CurriculumSectionProps> = ({
  onStartLesson,
  onStartLessonById,
  onOpenBookAtPage,
  completedLessonIds = [],
  selectedLevel: controlledLevel,
  onSelectLevel,
  selectedModuleId: controlledModuleId,
  onSelectModuleId
}) => {
  const [internalLevel, setInternalLevel] = useState<string>('ALL');
  const [internalModuleId, setInternalModuleId] = useState<string>('ALL');
  const selectedLevel = controlledLevel !== undefined ? controlledLevel : internalLevel;
  const selectedModuleId = controlledModuleId !== undefined ? controlledModuleId : internalModuleId;

  const setSelectedLevel = useCallback(
    (levelId: string) => {
      setInternalLevel(levelId);
      onSelectLevel?.(levelId);
    },
    [onSelectLevel]
  );

  const setSelectedModuleId = useCallback(
    (moduleId: string) => {
      setInternalModuleId(moduleId);
      onSelectModuleId?.(moduleId);
    },
    [onSelectModuleId]
  );

  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [contentScope, setContentScope] = useState<SearchContentScope>('ALL');
  const [searchAllCategories, setSearchAllCategories] = useState<boolean>(true);
  const [showCoverageModal, setShowCoverageModal] = useState<boolean>(false);
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState<boolean>(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, MAX_RECENT_SEARCHES);
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchDropdownContainerRef = useRef<HTMLDivElement>(null);

  // Save recent searches to localStorage
  const persistRecentSearches = useCallback((updated: string[]) => {
    setRecentSearches(updated);
    try {
      if (updated.length === 0) {
        localStorage.removeItem(RECENT_SEARCHES_STORAGE_KEY);
      } else {
        localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify(updated));
      }
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const recordRecentSearch = useCallback(
    (rawTerm: string) => {
      const cleaned = rawTerm.trim();
      if (cleaned.length < 2) return;
      setRecentSearches((prev) => {
        const deduplicated = [
          cleaned,
          ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())
        ].slice(0, MAX_RECENT_SEARCHES);
        try {
          localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify(deduplicated));
        } catch {
          // Ignore storage write errors
        }
        return deduplicated;
      });
    },
    []
  );

  const removeRecentSearch = useCallback(
    (termToRemove: string) => {
      const updated = recentSearches.filter((item) => item.toLowerCase() !== termToRemove.toLowerCase());
      persistRecentSearches(updated);
    },
    [recentSearches, persistRecentSearches]
  );

  const clearAllRecentSearches = useCallback(() => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_STORAGE_KEY);
    } catch {
      // Ignore storage remove errors
    }
  }, []);

  const applySearchQuery = useCallback(
    (queryToRun: string, shouldCloseDropdown = true) => {
      setSearchQuery(queryToRun);
      if (queryToRun.trim().length >= 2) {
        recordRecentSearch(queryToRun);
      }
      if (shouldCloseDropdown) {
        setIsSearchDropdownOpen(false);
      }
    },
    [recordRecentSearch]
  );

  // Close search dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchDropdownContainerRef.current &&
        !searchDropdownContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const levels: { id: string; label: string; desc: string }[] = [
    { id: 'ALL', label: 'All Levels', desc: 'Complete 4-Tier Electronics Engineering Curriculum' },
    { id: 'LEVEL_1_FOUNDATIONS', label: 'Level 1: Foundations', desc: 'DC circuits, Ohm’s law, passive components' },
    { id: 'LEVEL_2_CIRCUITS', label: 'Level 2: Circuits & Analysis', desc: 'KVL/KCL, Thévenin & Norton, network theorems, RC filters' },
    { id: 'LEVEL_3_ACTIVE_DEVICES', label: 'Level 3: Active & Analog', desc: 'Op-amp amplifiers & negative feedback' },
    { id: 'LEVEL_4_SYSTEMS', label: 'Level 4: Embedded Systems', desc: 'Arduino & microcontrollers — the Uno, the IDE, sketches & digital I/O' }
  ];

  const allLessons = useMemo(() => CurriculumRegistry.getPublishedLessons(), []);
  // Phase 3: only offer modules that actually contain published lessons.
  // Several canonical modules (Diodes, Transistors, Digital Logic, Data
  // Converters, PCB — Chapters 9–15) are mapped future courses with zero
  // published lessons today; presenting them as selectable filters sent
  // learners to a misleading "no matches" empty state.
  const publishedLessonCountByModule = useMemo(() => {
    const counts = new Map<string, number>();
    for (const lesson of allLessons) {
      if (lesson.moduleId) {
        counts.set(lesson.moduleId, (counts.get(lesson.moduleId) || 0) + 1);
      }
    }
    return counts;
  }, [allLessons]);
  const availableModules = useMemo(
    () =>
      CurriculumRegistry.getModules(
        selectedLevel !== 'ALL' ? (selectedLevel as any) : undefined
      ).filter(mod => (publishedLessonCountByModule.get(mod.id) || 0) > 0),
    [selectedLevel, publishedLessonCountByModule]
  );
  // True when the current level/module selection contains no published
  // lessons at all (a planned future course, not a search/filter miss).
  const selectionHasNoPublishedLessons = useMemo(() => {
    if (selectedModuleId !== 'ALL') {
      return (publishedLessonCountByModule.get(selectedModuleId) || 0) === 0;
    }
    if (selectedLevel !== 'ALL') {
      return !allLessons.some(l => l.level === selectedLevel);
    }
    return false;
  }, [selectedModuleId, selectedLevel, allLessons, publishedLessonCountByModule]);
  const coverageStats = useMemo(() => CurriculumRegistry.getCurriculumCoverage(), []);
  const masteryStats = useMemo(() => getOverallConceptMasteryStats(), [completedLessonIds]);
  const progress = useMemo(() => CurriculumRegistry.validateProgress(completedLessonIds), [completedLessonIds]);

  // Build unified index of all Textbook Topics & Chapters (from BOOKS_LIBRARY + lesson bookReferences)
  const allTextbookTopics = useMemo<SearchableTextbookTopic[]>(() => {
    const topics: SearchableTextbookTopic[] = [];
    const seenKeys = new Set<string>();

    for (const book of BOOKS_LIBRARY) {
      const resolvedBookId = book.id || book.bookId || '';
      if (!resolvedBookId) continue;

      for (const ch of book.chapters || []) {
        const key = `${resolvedBookId}:${ch.id}`;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);

        const linkedLesson = ch.curriculumTopicId
          ? allLessons.find(
              (l) =>
                l.id === ch.curriculumTopicId ||
                l.id.includes(ch.curriculumTopicId!) ||
                (l.conceptIds || []).includes(ch.curriculumTopicId!)
            )
          : undefined;

        topics.push({
          id: key,
          bookId: resolvedBookId,
          bookTitle: book.title,
          bookAuthor: book.author,
          bookCategory: (book.category || 'TEXTBOOK').replace(/_/g, ' '),
          topicTitle: ch.title,
          startPage: ch.startPage,
          endPage: ch.endPage,
          curriculumTopicId: linkedLesson?.id || ch.curriculumTopicId,
          linkedLessonTitle: linkedLesson?.title,
          keywords: [
            ch.title,
            book.title,
            book.author,
            book.category || '',
            ch.curriculumTopicId || '',
            ...(book.recommendedFor || []),
            ...(linkedLesson?.keywords || [])
          ],
          sourceType: 'chapter'
        });
      }
    }

    // Also include explicit lesson bookReferences so every lesson's textbook topic citation is searchable
    for (const lesson of allLessons) {
      for (const ref of lesson.bookReferences || []) {
        const key = `${ref.bookId}:p${ref.pageNumber}:${lesson.id}`;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);

        const bookObj = BOOKS_LIBRARY.find((b) => b.id === ref.bookId || b.bookId === ref.bookId);
        topics.push({
          id: key,
          bookId: ref.bookId,
          bookTitle: ref.bookTitle || bookObj?.title || 'Engineering Reference',
          bookAuthor: ref.author || bookObj?.author || 'Reference Author',
          bookCategory: (bookObj?.category || 'REFERENCE').replace(/_/g, ' '),
          topicTitle: `${ref.sectionTitle || ref.chapter || lesson.title} (${lesson.moduleTitle})`,
          startPage: ref.pageNumber,
          curriculumTopicId: lesson.id,
          linkedLessonTitle: lesson.title,
          keywords: [
            ref.sectionTitle || '',
            ref.chapter || '',
            ref.bookTitle || '',
            lesson.title,
            lesson.moduleTitle || '',
            ...(lesson.keywords || [])
          ],
          sourceType: 'lesson-reference'
        });
      }
    }

    return topics;
  }, [allLessons]);

  const hasActiveKeyword = searchQuery.trim().length > 0;

  // Filtered recent searches matching current input (or all recent searches if input is empty)
  const matchingRecentSearches = useMemo(() => {
    if (!hasActiveKeyword) return recentSearches;
    const q = searchQuery.trim().toLowerCase();
    return recentSearches.filter((item) => item.toLowerCase().includes(q));
  }, [recentSearches, searchQuery, hasActiveKeyword]);

  const filteredLessons = useMemo(() => {
    const selectedModuleObj =
      selectedModuleId !== 'ALL' ? CurriculumRegistry.getModuleById(selectedModuleId) : null;

    return allLessons.filter(lesson => {
      // When global search across all categories is enabled and user is typing a keyword,
      // bypass category/level/difficulty/status filters so users don't have to browse categories.
      const bypassCategoryFilters = hasActiveKeyword && searchAllCategories;

      if (!bypassCategoryFilters) {
        if (selectedLevel !== 'ALL' && lesson.level !== selectedLevel) {
          return false;
        }
        if (selectedModuleId !== 'ALL') {
          const matchesId = lesson.moduleId === selectedModuleId;
          const matchesTitle =
            selectedModuleObj &&
            (lesson.moduleTitle || '').toLowerCase() === selectedModuleObj.title.toLowerCase();
          if (!matchesId && !matchesTitle) {
            return false;
          }
        }
        if (selectedDifficulty !== 'ALL' && lesson.difficulty !== selectedDifficulty) {
          return false;
        }
        if (selectedStatus !== 'ALL') {
          const status = lesson.contentStatus || 'DRAFT';
          if (status !== selectedStatus) return false;
        }
      }

      if (hasActiveKeyword) {
        const terms = searchQuery.toLowerCase().trim().split(/\s+/);
        const lessonKeywords = lesson.keywords || [];
        const bookRefsText = (lesson.bookReferences || [])
          .map(r => `${r.bookTitle} ${r.chapter || ''} ${r.sectionTitle || ''}`)
          .join(' ')
          .toLowerCase();

        const matchesAllTerms = terms.every(term => {
          const matchesTitle = lesson.title.toLowerCase().includes(term);
          const matchesKeywords = lessonKeywords.some(kw => kw.toLowerCase().includes(term));
          const matchesDesc = (lesson.shortDescription || lesson.description || '').toLowerCase().includes(term);
          const matchesModule = (lesson.moduleTitle || '').toLowerCase().includes(term);
          const matchesObjs = (lesson.learningObjectives || []).some(o => o.toLowerCase().includes(term));
          const matchesPrereqs = (lesson.prerequisites || []).some(p => p.toLowerCase().includes(term));
          const matchesMath = (lesson.mathematicalModel || []).some(m => m.name.toLowerCase().includes(term) || m.plain.toLowerCase().includes(term));
          const matchesConcepts = (lesson.conceptIds || []).some(c => c.toLowerCase().includes(term));
          const matchesHardware = (lesson.hardwareApplication || '').toLowerCase().includes(term);
          const matchesBookRef = bookRefsText.includes(term);

          return (
            matchesTitle ||
            matchesKeywords ||
            matchesDesc ||
            matchesModule ||
            matchesObjs ||
            matchesPrereqs ||
            matchesMath ||
            matchesConcepts ||
            matchesHardware ||
            matchesBookRef
          );
        });

        if (!matchesAllTerms) {
          return false;
        }
      }
      return true;
    });
  }, [allLessons, selectedLevel, selectedModuleId, selectedDifficulty, selectedStatus, searchQuery, hasActiveKeyword, searchAllCategories]);

  // Filter Textbook Topics & Chapters by keyword
  const filteredTextbookTopics = useMemo(() => {
    if (!hasActiveKeyword) {
      return allTextbookTopics;
    }
    const terms = searchQuery.toLowerCase().trim().split(/\s+/);
    return allTextbookTopics.filter((topic) => {
      const searchableBlob = [
        topic.topicTitle,
        topic.bookTitle,
        topic.bookAuthor,
        topic.bookCategory,
        topic.linkedLessonTitle || '',
        ...topic.keywords
      ]
        .join(' ')
        .toLowerCase();

      return terms.every((term) => searchableBlob.includes(term));
    });
  }, [allTextbookTopics, searchQuery, hasActiveKeyword]);

  // Also pull matching 26-Folder Master Syllabus lessons when a keyword is entered (loaded on demand)
  const [matchingSyllabusLessons, setMatchingSyllabusLessons] = useState<LessonSearchResult[]>([]);

  useEffect(() => {
    if (!hasActiveKeyword) {
      setMatchingSyllabusLessons([]);
      return;
    }
    let active = true;
    import('../../lib/globalSearch')
      .then((mod) => {
        if (!active) return;
        const globalRes = mod.searchGlobalCatalog(searchQuery, 12);
        const canonicalIds = new Set(allLessons.map((l) => l.id));
        setMatchingSyllabusLessons(globalRes.lessons.filter((l) => !canonicalIds.has(l.id)));
      })
      .catch(() => {
        if (active) setMatchingSyllabusLessons([]);
      });
    return () => {
      active = false;
    };
  }, [searchQuery, hasActiveKeyword, allLessons]);

  const handleOpenLinkedTopicLesson = (topic: SearchableTextbookTopic) => {
    if (hasActiveKeyword) {
      recordRecentSearch(searchQuery);
    }
    if (!topic.curriculumTopicId) return;
    const directMatch = allLessons.find(
      (l) =>
        l.id === topic.curriculumTopicId ||
        l.id.includes(topic.curriculumTopicId!) ||
        (l.conceptIds || []).includes(topic.curriculumTopicId!)
    );
    if (directMatch) {
      onStartLesson(directMatch);
      return;
    }
    if (onStartLessonById) {
      onStartLessonById(topic.curriculumTopicId);
    }
  };

  const showLessonsSection = contentScope === 'ALL' || contentScope === 'LESSONS';
  const showTextbookTopicsSection =
    contentScope === 'TEXTBOOK_TOPICS' || (contentScope === 'ALL' && hasActiveKeyword);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950/15 to-slate-900 border border-slate-800 border-t-2 border-t-emerald-500/60 rounded-3xl p-6 sm:p-10 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
            <span>Circuit Theory Course — the guided 85-lesson sequence</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight">
            Electronics Engineering Learning Track
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-sans">
            Prerequisite-driven engineering system covering physical electron drift, mathematical derivations, real bench testing, simulation procedures, and textbook source grounding.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <div className="inline-flex items-center gap-1.5 text-xs text-emerald-300/90 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20 font-medium">
              <Unlock className="w-3.5 h-3.5 text-emerald-400" />
              <span>All lessons remain 100% unlocked for non-linear exploration.</span>
            </div>
            <button
              onClick={() => setShowCoverageModal(true)}
              className="inline-flex items-center gap-1.5 text-xs text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 px-3 py-1 rounded-lg border border-sky-500/30 font-medium transition-colors"
            >
              <BarChart3 className="w-3.5 h-3.5 text-sky-400" />
              <span>Coverage & Analytics ({coverageStats.percentageReady}% ready)</span>
            </button>
          </div>
        </div>

        {/* Progress & Mastery Metrics */}
        <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
          <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl flex flex-col items-center justify-center min-w-[220px] text-center shadow-lg">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Lessons Mastered</span>
            <div className="text-3xl font-extrabold text-emerald-400 mt-1 font-mono">
              {progress.validCompletedIds.length} / {progress.totalValidLessons}
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
              <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${progress.completionPercentage}%` }} />
            </div>
            <span className="text-[11px] text-slate-400 mt-2">{progress.completionPercentage}% Completed</span>
          </div>

          {masteryStats.totalTracked > 0 && (
            <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl flex items-center justify-between text-xs gap-4 shadow-lg">
              <div>
                <span className="text-slate-400 block font-medium">Concept Mastery</span>
                <span className="text-emerald-400 font-bold font-mono text-sm">{masteryStats.masteredCount} Mastered</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block font-medium">Avg Confidence</span>
                <span className="text-amber-400 font-bold font-mono text-sm">{masteryStats.averageConfidence}%</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 1b. Basic Electronics Notes PDF download (GAP-FILL §C.3) */}
      <NotesDownloadCard />

      {/* 2. Global Curriculum & Textbook Topic Search Bar */}
      <div id="curriculum-search-bar" className="space-y-4 bg-slate-900/80 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-amber-400" />
            <span className="text-xs sm:text-sm font-bold text-white">
              Global Curriculum & Textbook Topic Search
            </span>
            <span className="hidden md:inline-block text-xs text-slate-400">
              — Instantly filter across all lessons, modules, and textbook chapters by keyword
            </span>
          </div>

          {/* Content Scope Tabs (Lessons + Textbook Topics) */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
            <button
              id="scope-all-btn"
              type="button"
              onClick={() => setContentScope('ALL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                contentScope === 'ALL'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All ({filteredLessons.length + filteredTextbookTopics.length})</span>
            </button>
            <button
              id="scope-lessons-btn"
              type="button"
              onClick={() => setContentScope('LESSONS')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                contentScope === 'LESSONS'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Lessons ({filteredLessons.length})</span>
            </button>
            <button
              id="scope-textbooks-btn"
              type="button"
              onClick={() => setContentScope('TEXTBOOK_TOPICS')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                contentScope === 'TEXTBOOK_TOPICS'
                  ? 'bg-indigo-500 text-on-accent font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Textbook Topics ({filteredTextbookTopics.length})</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Global Search Input Box + Dropdown with Recent Searches */}
          <div ref={searchDropdownContainerRef} className="relative flex-1">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4 text-amber-400" />
            </div>
            <input
              ref={searchInputRef}
              id="curriculum-search-input"
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchDropdownOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!isSearchDropdownOpen) {
                  setIsSearchDropdownOpen(true);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  if (isSearchDropdownOpen) {
                    setIsSearchDropdownOpen(false);
                  } else {
                    setSearchQuery('');
                  }
                } else if (e.key === 'Enter' && searchQuery.trim().length >= 2) {
                  recordRecentSearch(searchQuery);
                  setIsSearchDropdownOpen(false);
                }
              }}
              placeholder="Search lessons & textbook topics by keyword (e.g. Ohm's Law, Diode, BJT, Op-Amp, Scherz, Filter, KVL)..."
              className="w-full bg-slate-950 border border-slate-700/80 rounded-2xl pl-10 pr-44 py-3 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all shadow-inner"
              aria-label="Global search for lessons and textbook topics by keyword"
              aria-expanded={isSearchDropdownOpen}
              aria-controls="curriculum-search-dropdown"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {searchQuery && (
                <button
                  id="curriculum-search-clear-btn"
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setIsSearchDropdownOpen(true);
                    searchInputRef.current?.focus();
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  title="Clear search query (Esc)"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30">
                {filteredLessons.length} {filteredLessons.length === 1 ? 'lesson' : 'lessons'}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono text-indigo-300 bg-indigo-500/10 border border-indigo-500/30">
                {filteredTextbookTopics.length} {filteredTextbookTopics.length === 1 ? 'topic' : 'topics'}
              </span>
            </div>

            {/* Interactive Search Dropdown with 'Recent' Category Pill-Shaped Tags & Quick Results */}
            {isSearchDropdownOpen && (
              <div
                id="curriculum-search-dropdown"
                className="absolute left-0 right-0 top-full mt-2 z-40 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden divide-y divide-slate-800/80 max-h-[440px] overflow-y-auto"
              >
                {/* Dropdown Category Header Bar (including 'Recent' category) */}
                <div className="px-3 py-2 bg-slate-900/90 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      <History className="w-3 h-3 text-amber-400" />
                      <span>Recent ({matchingRecentSearches.length})</span>
                    </span>
                    {hasActiveKeyword && (
                      <>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                          <GraduationCap className="w-3 h-3 text-amber-400" />
                          <span>Lessons ({filteredLessons.length})</span>
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                          <BookOpen className="w-3 h-3 text-indigo-400" />
                          <span>Topics ({filteredTextbookTopics.length})</span>
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
                    Click a pill tag to re-run query
                  </span>
                </div>

                {/* 'Recent' Category Section — Clickable Pill-Shaped Tags */}
                <div id="curriculum-recent-searches-list" className="p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between px-0.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-amber-400" />
                      <span>Recent</span>
                      <span className="text-[11px] font-mono text-slate-400 font-normal">
                        ({matchingRecentSearches.length})
                      </span>
                    </span>
                    <button
                      id="curriculum-clear-recent-searches-btn"
                      type="button"
                      disabled={recentSearches.length === 0}
                      onClick={clearAllRecentSearches}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition-all ${
                        recentSearches.length > 0
                          ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 hover:text-rose-200 border-rose-500/30 cursor-pointer'
                          : 'bg-slate-900/50 text-slate-600 border-slate-800/80 cursor-not-allowed'
                      }`}
                      title={
                        recentSearches.length > 0
                          ? 'Remove all stored recent search terms from localStorage'
                          : 'No recent search history to clear'
                      }
                      aria-label="Clear History"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Clear History</span>
                    </button>
                  </div>

                  {matchingRecentSearches.length > 0 ? (
                    <div
                      id="curriculum-recent-pill-tags"
                      className="flex flex-wrap items-center gap-2 pt-0.5"
                      role="list"
                      aria-label="Recent searches"
                    >
                      {matchingRecentSearches.map((recentQuery) => {
                        const isCurrentActive =
                          searchQuery.trim().toLowerCase() === recentQuery.toLowerCase();
                        return (
                          <div
                            key={recentQuery}
                            role="listitem"
                            className={`inline-flex items-center rounded-full border text-xs font-medium transition-all shadow-sm group ${
                              isCurrentActive
                                ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-amber-500/20'
                                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-amber-300 border-slate-700/80 hover:border-amber-500/40'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => applySearchQuery(recentQuery, true)}
                              className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-l-full focus:outline-none"
                              title={`Re-run search for "${recentQuery}"`}
                            >
                              <Clock
                                className={`w-3 h-3 shrink-0 ${
                                  isCurrentActive
                                    ? 'text-slate-950'
                                    : 'text-amber-400/80 group-hover:text-amber-300'
                                }`}
                              />
                              <span className="truncate max-w-[200px]">{recentQuery}</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeRecentSearch(recentQuery);
                              }}
                              className={`pr-2.5 pl-1 py-1 rounded-r-full transition-colors focus:outline-none ${
                                isCurrentActive
                                  ? 'text-slate-900 hover:text-rose-900'
                                  : 'text-slate-500 hover:text-rose-400'
                              }`}
                              title={`Remove "${recentQuery}" from recent searches`}
                              aria-label={`Remove ${recentQuery} from recent searches`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="px-2 py-2 text-xs text-slate-500 flex items-center justify-between gap-2">
                      <span>
                        {recentSearches.length === 0
                          ? 'No recent searches yet. Search a keyword and press Enter or pick a topic to save it as a pill tag.'
                          : `No recent searches matching "${searchQuery}".`}
                      </span>
                    </div>
                  )}
                </div>

                {/* Live Instant Matches Preview when typing a keyword */}
                {hasActiveKeyword && (
                  <div className="p-3 space-y-3 bg-slate-950/90">
                    {/* Save & Apply Current Query Button */}
                    <button
                      id="curriculum-apply-search-query-btn"
                      type="button"
                      onClick={() => applySearchQuery(searchQuery, true)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold transition-colors"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Search className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          Filter curriculum by <strong>"{searchQuery.trim()}"</strong>
                        </span>
                      </span>
                      <span className="text-[11px] font-mono bg-amber-500/20 px-2 py-0.5 rounded text-amber-200 shrink-0">
                        Enter ↵
                      </span>
                    </button>

                    {/* Quick Jump to Top Matching Lessons */}
                    {filteredLessons.length > 0 && (
                      <div className="space-y-1">
                        <span className="px-1 text-[11px] font-bold uppercase tracking-wider text-amber-400/90 block">
                          Top Matching Lessons ({filteredLessons.length})
                        </span>
                        {filteredLessons.slice(0, 3).map((lesson) => (
                          <button
                            key={lesson.id}
                            type="button"
                            onMouseEnter={prefetchStudyModal}
                            onTouchStart={prefetchStudyModal}
                            onClick={() => {
                              recordRecentSearch(searchQuery);
                              setIsSearchDropdownOpen(false);
                              onStartLesson(lesson);
                            }}
                            className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-900 text-left transition-colors group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <GraduationCap className="w-4 h-4 text-amber-400 shrink-0" />
                              <div className="truncate">
                                <div className="text-xs font-bold text-slate-100 group-hover:text-amber-300 truncate">
                                  {lesson.title}
                                </div>
                                <div className="text-[11px] text-slate-400 truncate">
                                  {lesson.moduleTitle}
                                </div>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Quick Jump to Top Matching Textbook Topics */}
                    {filteredTextbookTopics.length > 0 && (
                      <div className="space-y-1">
                        <span className="px-1 text-[11px] font-bold uppercase tracking-wider text-indigo-400/90 block">
                          Top Textbook Topics ({filteredTextbookTopics.length})
                        </span>
                        {filteredTextbookTopics.slice(0, 3).map((topic) => (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => {
                              recordRecentSearch(searchQuery);
                              setIsSearchDropdownOpen(false);
                              onOpenBookAtPage(topic.bookId, topic.startPage);
                            }}
                            className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-900 text-left transition-colors group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                              <div className="truncate">
                                <div className="text-xs font-bold text-slate-100 group-hover:text-indigo-300 truncate">
                                  {topic.topicTitle}
                                </div>
                                <div className="text-[11px] text-slate-400 truncate">
                                  {topic.bookTitle} • p.{topic.startPage}
                                </div>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Difficulty:</span>
            <select
              id="curriculum-difficulty-filter"
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
            >
              <option value="ALL">All Difficulties</option>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
              <option value="RESEARCH">Research</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Status:</span>
            <select
              id="curriculum-status-filter"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
            >
              <option value="ALL">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="SOURCE_GROUNDED">Source-Grounded</option>
              <option value="DRAFT">Draft</option>
              <option value="PLANNED">Planned</option>
            </select>
          </div>
        </div>

        {/* Popular Keyword Discovery Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 pb-1">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap flex items-center gap-1 shrink-0">
            <Tag className="w-3 h-3 text-amber-400" />
            <span>Quick Keywords:</span>
          </span>
          {POPULAR_KEYWORDS.map((kw) => {
            const isSelected = searchQuery.trim().toLowerCase() === kw.toLowerCase();
            return (
              <button
                key={kw}
                id={`keyword-chip-${kw.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => {
                  if (isSelected) {
                    setSearchQuery('');
                  } else {
                    applySearchQuery(kw, true);
                  }
                }}
                className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1 ${
                  isSelected
                    ? 'bg-emerald-600 text-slate-950 font-bold shadow-sm shadow-emerald-600/20'
                    : 'bg-slate-950/80 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 hover:bg-slate-800'
                }`}
                title={`Filter lessons & textbook topics by "${kw}"`}
              >
                <span>{kw}</span>
                {isSelected && <X className="w-3 h-3 ml-0.5" />}
              </button>
            );
          })}
        </div>

        {/* Level Selector Pills & Global Search Override Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
            {levels.map((lvl) => (
              <button
                key={lvl.id}
                id={`level-select-${lvl.id.toLowerCase()}`}
                onClick={() => {
                  setSelectedLevel(lvl.id);
                  setSelectedModuleId('ALL');
                  if (hasActiveKeyword && lvl.id !== 'ALL') {
                    setSearchAllCategories(false);
                  }
                }}
                className={`px-4 py-1.5 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  selectedLevel === lvl.id && (!hasActiveKeyword || !searchAllCategories || lvl.id === 'ALL')
                    ? 'bg-emerald-600 text-slate-950 font-bold shadow-md shadow-emerald-600/20'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800 hover:bg-slate-800'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>

          {hasActiveKeyword && (selectedLevel !== 'ALL' || selectedModuleId !== 'ALL' || selectedDifficulty !== 'ALL' || selectedStatus !== 'ALL') && (
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none shrink-0 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
              <input
                type="checkbox"
                checked={searchAllCategories}
                onChange={(e) => setSearchAllCategories(e.target.checked)}
                className="rounded border-slate-700 text-amber-500 focus:ring-amber-500"
              />
              <span>Search across all categories</span>
            </label>
          )}
        </div>

        {/* Module Selector Pills (Hierarchy Step within Level) */}
        <div
          id="curriculum-module-selector"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2 border-t border-slate-800/60"
        >
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap flex items-center gap-1 shrink-0">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span>Modules:</span>
          </span>
          <button
            id="module-select-all"
            type="button"
            onClick={() => setSelectedModuleId('ALL')}
            className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedModuleId === 'ALL'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800 hover:bg-slate-800'
            }`}
          >
            All Modules ({availableModules.length})
          </button>
          {availableModules.map((mod) => {
            const isSelected = selectedModuleId === mod.id;
            return (
              <button
                key={mod.id}
                id={`module-select-${mod.id}`}
                type="button"
                onClick={() => {
                  setSelectedLevel(mod.levelId);
                  setSelectedModuleId(isSelected ? 'ALL' : mod.id);
                  if (hasActiveKeyword) {
                    setSearchAllCategories(false);
                  }
                }}
                className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm shadow-amber-500/20'
                    : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800 hover:bg-slate-800'
                }`}
                title={mod.description}
              >
                {mod.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count & Active Search Info */}
      <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 px-1 gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span>
            Showing <strong className="text-slate-100">{filteredLessons.length}</strong> of {allLessons.length} canonical lessons
            {(hasActiveKeyword || contentScope !== 'LESSONS') && (
              <>
                {' '}and <strong className="text-indigo-300">{filteredTextbookTopics.length}</strong> textbook{' '}
                {filteredTextbookTopics.length === 1 ? 'topic' : 'topics'}
              </>
            )}
          </span>
          {searchQuery && (
            <span className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-xs font-medium">
              <span>Keyword: <strong>"{searchQuery}"</strong></span>
              <button
                onClick={() => setSearchQuery('')}
                className="hover:text-white transition-colors"
                title="Clear keyword filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
        {(selectedLevel !== 'ALL' || selectedModuleId !== 'ALL' || selectedDifficulty !== 'ALL' || selectedStatus !== 'ALL' || searchQuery || contentScope !== 'ALL') && (
          <button
            id="curriculum-clear-all-filters-btn"
            onClick={() => {
              setSelectedLevel('ALL');
              setSelectedModuleId('ALL');
              setSelectedDifficulty('ALL');
              setSelectedStatus('ALL');
              setSearchQuery('');
              setContentScope('ALL');
              setSearchAllCategories(true);
            }}
            className="text-amber-400 hover:underline font-medium"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* 3. Empty State when neither Lessons nor Textbook Topics match */}
      {filteredLessons.length === 0 && filteredTextbookTopics.length === 0 && matchingSyllabusLessons.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <BookOpen className="w-10 h-10 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-white">
            {!searchQuery && selectionHasNoPublishedLessons
              ? 'No lessons published in this part of the curriculum yet'
              : 'No lessons or textbook topics match your search'}
          </h3>
          {searchQuery ? (
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              No lessons or textbook chapters found matching <strong className="text-amber-400">"{searchQuery}"</strong>. Try clicking one of the engineering keywords below:
            </p>
          ) : selectionHasNoPublishedLessons ? (
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              This level/module is a planned future course: its chapters are mapped in the curriculum roadmap, but no lessons have been published for it yet. The published course today is the 85-lesson Circuit Theory sequence — reset the filters or choose Level 1 to start there.
            </p>
          ) : (
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Try adjusting your difficulty level or status filters to view curriculum lessons and textbook topics.
            </p>
          )}

          {/* Quick suggestions when empty */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2 max-w-lg mx-auto">
            {["Ohm's Law", "Voltage Divider", "Kirchhoff's Laws", "RC Circuit", "Diode", "BJT", "Op-Amp", "Multimeter"].map((kw) => (
              <button
                key={kw}
                onClick={() => setSearchQuery(kw)}
                className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-medium border border-slate-700 transition-colors"
              >
                #{kw}
              </button>
            ))}
          </div>

          <div className="pt-3">
            <button
              id="curriculum-reset-search-btn"
              onClick={() => {
                setSelectedLevel('ALL');
                setSelectedDifficulty('ALL');
                setSelectedStatus('ALL');
                setSearchQuery('');
                setContentScope('ALL');
              }}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-amber-500/10"
            >
              Reset All Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          {/* 3A. Canonical Curriculum Lessons Grid */}
          {showLessonsSection && filteredLessons.length > 0 && (
            <div className="space-y-4">
              {hasActiveKeyword ? (
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-emerald-400" />
                    <h2 className="text-lg font-bold text-white">
                      Matching Curriculum Lessons ({filteredLessons.length})
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">Filtered across all curriculum tiers</span>
                </div>
              ) : (
                <h2 className="sr-only">Curriculum Lessons</h2>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredLessons.map((lesson) => {
                  const isCompleted = progress.validCompletedIds.includes(lesson.id);
                  const prereqStatus = CurriculumRegistry.getPrerequisiteStatus(lesson.id, progress.validCompletedIds);
                  const firstBookRef = lesson.bookReferences && lesson.bookReferences[0];
                  const isBookAvailable = firstBookRef ? hasVerifiedDocument(firstBookRef.bookId) : false;
                  const conceptRecord = getConceptMastery(lesson.id, lesson.title);

                  // Status Badge Styling
                  const status = lesson.contentStatus || 'DRAFT';
                  let statusBadge = (
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                      {status}
                    </span>
                  );
                  if (status === 'PUBLISHED') {
                    statusBadge = (
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        PUBLISHED
                      </span>
                    );
                  } else if (status === 'SOURCE_GROUNDED') {
                    statusBadge = (
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                        SOURCE-GROUNDED
                      </span>
                    );
                  }

                  return (
                    <div
                      key={lesson.id}
                      onMouseEnter={prefetchStudyModal}
                      onTouchStart={prefetchStudyModal}
                      className={`bg-slate-900 border rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all shadow-lg group ${
                        isCompleted
                          ? 'border-emerald-500/40 bg-gradient-to-br from-slate-900 to-emerald-950/20'
                          : 'border-slate-800 hover:border-emerald-500/50'
                      }`}
                    >
                      <div className="space-y-4">
                        
                        {/* Top Badges */}
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase">
                              {(lesson.level || 'LEVEL_1_FOUNDATIONS').replace(/_/g, ' ')}
                            </span>
                            {statusBadge}
                            {lesson.difficulty && (
                              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-800/80 text-slate-300 border border-slate-700">
                                {lesson.difficulty}
                              </span>
                            )}
                            {lesson.lessonType && (
                              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                                {lesson.lessonType}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {lesson.estimatedMinutes || 25}m
                            </span>

                            {isCompleted ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Mastered
                              </span>
                            ) : !prereqStatus.isMet ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20" title={`Missing recommended prerequisites: ${prereqStatus.missingPrereqs.join(', ')}`}>
                                <AlertCircle className="w-3 h-3 text-amber-400" />
                                Prereqs Pending
                              </span>
                            ) : null}
                          </div>
                        </div>

                        {/* Lesson Title & Summary */}
                        <div>
                          <h3 className="text-xl font-bold text-white group-hover:text-amber-300 transition-colors leading-snug">
                            {lesson.title}
                          </h3>
                          <p className="text-xs text-amber-400/90 font-medium mt-0.5">
                            {lesson.moduleTitle}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-2 font-sans line-clamp-2">
                            {lesson.shortDescription}
                          </p>
                        </div>

                        {/* Concept Mastery Record if attempted */}
                        {conceptRecord.attempts > 0 && (
                          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 flex items-center justify-between text-[11px]">
                            <span className="text-slate-400 flex items-center gap-1">
                              <Award className="w-3.5 h-3.5 text-amber-400" />
                              <span>Practice Level: <strong className="text-slate-200">{conceptRecord.level}</strong></span>
                            </span>
                            <span className="text-emerald-400 font-mono font-bold">
                              {conceptRecord.confidence}% Confidence ({conceptRecord.correctAnswers}/{conceptRecord.attempts})
                            </span>
                          </div>
                        )}

                        {/* Objectives Preview */}
                        <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 space-y-1.5">
                          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                            Key Outcomes:
                          </span>
                          {(lesson.learningObjectives || []).slice(0, 2).map((obj, oIdx) => (
                            <div key={oIdx} className="text-xs text-slate-300 flex items-start gap-2">
                              <span className="text-amber-400">✓</span>
                              <span className="line-clamp-1">{obj}</span>
                            </div>
                          ))}
                        </div>

                        {/* Keywords Tag Pills */}
                        {lesson.keywords && lesson.keywords.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <Tag className="w-3 h-3 text-slate-500 shrink-0" />
                            {lesson.keywords.slice(0, 4).map((kw, kidx) => {
                              const isMatch = searchQuery.trim() && kw.toLowerCase().includes(searchQuery.trim().toLowerCase());
                              return (
                                <button
                                  key={kidx}
                                  type="button"
                                  onClick={() => applySearchQuery(kw, true)}
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors ${
                                    isMatch
                                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold shadow-sm'
                                      : 'bg-slate-950/70 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
                                  }`}
                                  title={`Filter lessons by "${kw}"`}
                                >
                                  #{kw}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Textbook Reference Snippet */}
                        {firstBookRef && (
                          <div className="text-[11px] flex items-center gap-1.5 pt-1">
                            <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                            <span className="text-indigo-300 truncate">
                              Ref: {firstBookRef.bookTitle}, p.{firstBookRef.pageNumber}
                            </span>
                          </div>
                        )}

                      </div>

                      {/* Action Buttons */}
                      <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2">
                        <button
                          id={`start-lesson-${lesson.id}`}
                          onMouseEnter={prefetchStudyModal}
                          onTouchStart={prefetchStudyModal}
                          onClick={() => {
                            if (hasActiveKeyword) recordRecentSearch(searchQuery);
                            onStartLesson(lesson);
                          }}
                          className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/10"
                        >
                          <Play className="w-4 h-4 fill-slate-950" />
                          <span>{isCompleted ? 'Review Lesson' : 'Start Full-Screen Lesson'}</span>
                        </button>

                        {firstBookRef && (
                          <button
                            onClick={() => {
                              if (hasActiveKeyword) recordRecentSearch(searchQuery);
                              onOpenBookAtPage(firstBookRef.bookId, firstBookRef.pageNumber);
                            }}
                            className={`p-2.5 rounded-xl border transition-colors ${
                              isBookAvailable
                                ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700'
                                : 'bg-slate-900 hover:bg-slate-800 text-indigo-300 border-slate-800'
                            }`}
                            title={`Open ${firstBookRef.bookTitle} (p.${firstBookRef.pageNumber})`}
                          >
                            <BookOpen className="w-4 h-4 text-indigo-400" />
                          </button>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3B. Matching 26-Folder Master Syllabus Lessons (when searching by keyword) */}
          {showLessonsSection && hasActiveKeyword && matchingSyllabusLessons.length > 0 && onStartLessonById && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-lg font-bold text-white">
                    Matching 26-Folder Syllabus Lessons ({matchingSyllabusLessons.length})
                  </h2>
                </div>
                <span className="text-xs text-slate-400">Direct jump to full syllabus engineering modules</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {matchingSyllabusLessons.map((sLesson) => (
                  <div
                    key={sLesson.id}
                    className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all shadow-md"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                          Folder {String(sLesson.folderNumber).padStart(2, '0')}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">{sLesson.badge}</span>
                      </div>
                      <h3 className="text-base font-bold text-white leading-snug">{sLesson.title}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2">{sLesson.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onMouseEnter={prefetchStudyModal}
                      onTouchStart={prefetchStudyModal}
                      onClick={() => {
                        recordRecentSearch(searchQuery);
                        onStartLessonById(sLesson.id);
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Open Syllabus Lesson</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3C. Matching Textbook Topics & Chapters Section */}
          {showTextbookTopicsSection && filteredTextbookTopics.length > 0 && (
            <div id="curriculum-textbook-topics-results" className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-lg font-bold text-white">
                    {hasActiveKeyword
                      ? `Matching Textbook Topics & Chapters (${filteredTextbookTopics.length})`
                      : `All Textbook Topics & Chapters (${filteredTextbookTopics.length})`}
                  </h2>
                </div>
                <span className="text-xs text-slate-400">
                  Direct chapter & page access across engineering reference textbooks
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredTextbookTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="bg-slate-900/95 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all shadow-lg group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 uppercase">
                          {topic.bookCategory}
                        </span>
                        <span className="text-xs font-mono text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          {topic.endPage
                            ? `pp. ${topic.startPage}–${topic.endPage}`
                            : `Page ${topic.startPage}`}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors leading-snug">
                        {topic.topicTitle}
                      </h3>

                      <div className="text-xs text-slate-300 flex items-start gap-1.5">
                        <BookMarked className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-slate-200 block">{topic.bookTitle}</span>
                          <span className="text-slate-400 text-[11px]">{topic.bookAuthor}</span>
                        </div>
                      </div>

                      {topic.linkedLessonTitle && (
                        <div className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">Linked Lesson: <strong>{topic.linkedLessonTitle}</strong></span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (hasActiveKeyword) recordRecentSearch(searchQuery);
                          onOpenBookAtPage(topic.bookId, topic.startPage);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-on-accent font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Open Textbook (p.{topic.startPage})</span>
                      </button>

                      {topic.curriculumTopicId && (
                        <button
                          type="button"
                          onClick={() => handleOpenLinkedTopicLesson(topic)}
                          className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                          title="Open linked curriculum lesson"
                        >
                          <Play className="w-3 h-3 fill-amber-300" />
                          <span>Lesson</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Coverage & Analytics Modal */}
      {showCoverageModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2 text-sky-400">
                <BarChart3 className="w-5 h-5" />
                <h3 className="text-xl font-bold text-white">Curriculum Coverage & Integrity</h3>
              </div>
              <button
                onClick={() => setShowCoverageModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Overall Score */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 uppercase font-semibold">Ready & Grounded Score</span>
                <div className="text-3xl font-extrabold text-amber-400 mt-1 font-mono">
                  {coverageStats.percentageReady}%
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {coverageStats.totalLessons} total registered engineering lessons
                </p>
              </div>
              <div className="w-24 h-24 rounded-full border-4 border-slate-800 flex items-center justify-center border-t-amber-400 border-r-emerald-400">
                <span className="text-xl font-bold text-white font-mono">{coverageStats.percentageReady}%</span>
              </div>
            </div>

            {/* Status Breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Content Status Distribution</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(coverageStats.byContentStatus).map(([st, count]) => (
                  <div key={st} className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
                    <span className="text-[11px] font-medium text-slate-400 block">{st}</span>
                    <span className="text-lg font-bold text-white font-mono">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Level Breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tiers & Modules</h4>
              <div className="space-y-2">
                {Object.entries(coverageStats.byLevel).map(([lvl, data]) => (
                  <div key={lvl} className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-200 block">{lvl.replace(/_/g, ' ')}</span>
                      <span className="text-slate-400">Published / Grounded: {data.published + data.sourceGrounded}</span>
                    </div>
                    <span className="font-mono font-bold text-amber-400">{data.total} Lessons</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowCoverageModal(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
              >
                Close Audit View
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
