// src/components/syllabus/ElectronicsSyllabusSection.tsx
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { 
  FolderTree, 
  Folder, 
  BookOpen, 
  Cpu, 
  Calculator as CalcIcon, 
  FlaskConical, 
  Rocket, 
  ShieldAlert, 
  CheckCircle2, 
  ExternalLink, 
  ChevronRight, 
  ChevronDown, 
  Search, 
  X, 
  Clock, 
  Sparkles, 
  Layers, 
  Languages, 
  Tag, 
  ArrowLeft, 
  Play, 
  HelpCircle, 
  Activity,
  Unlock,
  GraduationCap,
  Atom,
  Radio,
  Zap,
  Briefcase,
  Sliders,
  Shield,
  Sun,
  Bot
} from 'lucide-react';
import { 
  ALL_SYLLABUS_FOLDERS, 
  getSyllabusFolderById, 
  searchSyllabus, 
  getSyllabusSummaryStats,
  getLessonContextById
} from '../../lib/syllabus/syllabusRegistry';
import { FORMULA_REGISTRY } from '../../lib/calculator/formulaRegistry';
import { 
  SyllabusFolder, 
  SyllabusLessonNode, 
  SyllabusLab, 
  SyllabusProject,
  SyllabusLevel,
  SyllabusSearchResult
} from '../../lib/syllabus/types';
import { getAllConceptMastery, getConceptMastery } from '../../lib/curriculum/masteryStore';
import { CURRICULUM_LESSON_ID_SET } from '../../lib/curriculum/curriculumIndex';
import { SyllabusLessonModal } from './SyllabusLessonModal';
import { SyllabusLabModal } from './SyllabusLabModal';
import { SyllabusProjectModal } from './SyllabusProjectModal';

export interface ActiveSyllabusLessonBreadcrumbInfo {
  id: string;
  title: string;
  lessonNumber?: number;
  folderId?: string;
  folderCode?: string;
  folderTitle?: string;
  moduleId?: string;
  moduleNumber?: number;
  moduleTitle?: string;
  chapterId?: string;
  chapterNumber?: number;
  chapterTitle?: string;
  topicId?: string;
  topicTitle?: string;
}

interface ElectronicsSyllabusSectionProps {
  onOpenBookAtPage: (bookId: string, pageNumber: number) => void;
  onOpenCalculatorFormula?: (formulaId: string) => void;
  onOpenWorkbenchPreset?: (presetId: string) => void;
  onOpenMentorWithPrompt?: (prompt: string) => void;
  initialLessonId?: string | null;
  onClearInitialLesson?: () => void;
  selectedFolderId?: string | null;
  onSelectFolderId?: (folderId: string | null) => void;
  selectedLevelFilter?: number | 'ALL';
  onSelectLevelFilter?: (level: number | 'ALL') => void;
  selectedModuleId?: string | null;
  onSelectModuleId?: (moduleId: string | null) => void;
  activeSubTab?: 'modules' | 'labs' | 'projects' | 'calculators' | 'workbench';
  onSelectSubTab?: (subTab: 'modules' | 'labs' | 'projects' | 'calculators' | 'workbench') => void;
  onActiveLessonChange?: (lessonInfo: ActiveSyllabusLessonBreadcrumbInfo | null) => void;
  closeModalSignal?: number;
  /**
   * Phase 3 (one ID, one body): lessons whose ID belongs to the canonical
   * Curriculum catalogue (the 78 Stage-0 IDs shared with the Syllabus) are
   * opened through the App's canonical lesson path so the learner always
   * gets the Curriculum body — never the Syllabus-adapted copy. Only the
   * 37 syllabus-only lessons open in the Syllabus lesson modal.
   */
  onStartLessonById?: (lessonId: string, preferredSource?: 'curriculum' | 'syllabus' | 'components') => void;
}

export const ElectronicsSyllabusSection: React.FC<ElectronicsSyllabusSectionProps> = ({
  onOpenBookAtPage,
  onOpenCalculatorFormula,
  onOpenWorkbenchPreset,
  onOpenMentorWithPrompt,
  initialLessonId,
  onClearInitialLesson,
  selectedFolderId: controlledFolderId,
  onSelectFolderId,
  selectedLevelFilter: controlledLevelFilter,
  onSelectLevelFilter,
  selectedModuleId: controlledModuleId,
  onSelectModuleId,
  activeSubTab: controlledSubTab,
  onSelectSubTab,
  onActiveLessonChange,
  closeModalSignal = 0,
  onStartLessonById
}) => {
  // Navigation & selection state
  const [internalFolderId, setInternalFolderId] = useState<string | null>(null);
  const [internalModuleId, setInternalModuleId] = useState<string | null>(null);
  const [internalLevelFilter, setInternalLevelFilter] = useState<number | 'ALL'>('ALL');
  const [internalSubTab, setInternalSubTab] = useState<'modules' | 'labs' | 'projects' | 'calculators' | 'workbench'>('modules');

  const selectedFolderId = controlledFolderId !== undefined ? controlledFolderId : internalFolderId;
  const selectedModuleId = controlledModuleId !== undefined ? controlledModuleId : internalModuleId;
  const selectedLevelFilter = controlledLevelFilter !== undefined ? controlledLevelFilter : internalLevelFilter;
  const activeFolderSubTab = controlledSubTab !== undefined ? controlledSubTab : internalSubTab;

  const setSelectedFolderId = useCallback((folderId: string | null) => {
    setInternalFolderId(folderId);
    setInternalModuleId(null);
    onSelectFolderId?.(folderId);
    onSelectModuleId?.(null);
  }, [onSelectFolderId, onSelectModuleId]);

  const setSelectedModuleId = useCallback((moduleId: string | null) => {
    setInternalModuleId(moduleId);
    onSelectModuleId?.(moduleId);
  }, [onSelectModuleId]);

  const setSelectedLevelFilter = useCallback((level: number | 'ALL') => {
    setInternalLevelFilter(level);
    onSelectLevelFilter?.(level);
  }, [onSelectLevelFilter]);

  const setActiveFolderSubTab = useCallback((subTab: 'modules' | 'labs' | 'projects' | 'calculators' | 'workbench') => {
    setInternalSubTab(subTab);
    onSelectSubTab?.(subTab);
  }, [onSelectSubTab]);

  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals for deep inspection
  const [activeLessonContext, setActiveLessonContext] = useState<{
    lesson: SyllabusLessonNode;
    folder: SyllabusFolder;
    module: any;
    chapter: any;
    topic: any;
  } | null>(null);

  const [activeLabContext, setActiveLabContext] = useState<{
    lab: SyllabusLab;
    folder: SyllabusFolder;
  } | null>(null);

  const [activeProjectContext, setActiveProjectContext] = useState<{
    project: SyllabusProject;
    folder: SyllabusFolder;
  } | null>(null);

  // Phase 3 (one ID, one body): a lesson ID that belongs to the canonical
  // Curriculum catalogue always opens the canonical Curriculum body via the
  // App-level handler — from this tab exactly as from every other entry point.
  const isCanonicalCurriculumLesson = useCallback(
    (lessonId: string) => CURRICULUM_LESSON_ID_SET.has(lessonId) && Boolean(onStartLessonById),
    [onStartLessonById]
  );

  // Deterministic Cross-Syllabus Lesson Navigation Callback (Previous / Next)
  const handleNavigateToLesson = useCallback((targetLessonId: string) => {
    if (isCanonicalCurriculumLesson(targetLessonId)) {
      // Prev/Next landed on a shared Stage-0 lesson: close the syllabus
      // modal and open the canonical Curriculum body instead.
      setActiveLessonContext(null);
      onStartLessonById?.(targetLessonId, 'curriculum');
      return;
    }
    const targetCtx = getLessonContextById(targetLessonId);
    if (!targetCtx) {
      console.warn(`Target lesson "${targetLessonId}" not found in syllabus registry`);
      return;
    }
    setActiveLessonContext({
      lesson: targetCtx.lesson,
      folder: targetCtx.folder,
      module: targetCtx.module,
      chapter: targetCtx.chapter,
      topic: targetCtx.topic
    });
  }, [isCanonicalCurriculumLesson, onStartLessonById]);

  useEffect(() => {
    if (initialLessonId) {
      if (isCanonicalCurriculumLesson(initialLessonId)) {
        // Deep link / bookmark for a shared Stage-0 lesson: canonical body.
        onStartLessonById?.(initialLessonId, 'curriculum');
        onClearInitialLesson?.();
        return;
      }
      const targetCtx = getLessonContextById(initialLessonId);
      if (targetCtx) {
        setSelectedFolderId(targetCtx.folder.id);
        setActiveLessonContext({
          lesson: targetCtx.lesson,
          folder: targetCtx.folder,
          module: targetCtx.module,
          chapter: targetCtx.chapter,
          topic: targetCtx.topic
        });
      }
      onClearInitialLesson?.();
    }
  }, [initialLessonId, onClearInitialLesson, setSelectedFolderId, isCanonicalCurriculumLesson, onStartLessonById]);

  useEffect(() => {
    if (activeLessonContext) {
      onActiveLessonChange?.({
        id: activeLessonContext.lesson.id,
        title: activeLessonContext.lesson.title,
        lessonNumber: activeLessonContext.lesson.lessonNumber,
        folderId: activeLessonContext.folder.id,
        folderCode: activeLessonContext.folder.folderCode,
        folderTitle: activeLessonContext.folder.title,
        moduleId: activeLessonContext.module?.id,
        moduleNumber: activeLessonContext.module?.moduleNumber,
        moduleTitle: activeLessonContext.module?.title,
        chapterId: activeLessonContext.chapter?.id,
        chapterNumber: activeLessonContext.chapter?.chapterNumber,
        chapterTitle: activeLessonContext.chapter?.title,
        topicId: activeLessonContext.topic?.id,
        topicTitle: activeLessonContext.topic?.title
      });
    } else {
      onActiveLessonChange?.(null);
    }
  }, [activeLessonContext, onActiveLessonChange]);

  useEffect(() => {
    if (closeModalSignal > 0) {
      setActiveLessonContext(null);
      setActiveLabContext(null);
      setActiveProjectContext(null);
    }
  }, [closeModalSignal]);

  // Stats & Mastery tracking
  const [masteryTick, setMasteryTick] = useState<number>(0);
  const stats = useMemo(() => getSyllabusSummaryStats(), []);

  const syllabusMasteryStats = useMemo(() => {
    const allRecords = getAllConceptMastery();
    let mastered = 0;
    let inProgress = 0;
    
    // Check all lessons in the syllabus
    for (const folder of ALL_SYLLABUS_FOLDERS) {
      for (const mod of folder.modules) {
        for (const chap of mod.chapters) {
          for (const top of chap.topics) {
            for (const les of top.lessons) {
              const rec = allRecords[les.id];
              if (rec) {
                if (rec.level === 'MASTERED') mastered++;
                else if (rec.level === 'COMPETENT' || rec.level === 'PRACTICING' || rec.level === 'INTRODUCED') inProgress++;
              }
            }
          }
        }
      }
    }

    const pct = stats.totalLessons > 0 ? Math.round((mastered / stats.totalLessons) * 100) : 0;
    return { mastered, inProgress, total: stats.totalLessons, percentage: pct };
  }, [stats.totalLessons, masteryTick]);

  // Filtered folders
  const filteredFolders = useMemo(() => {
    return ALL_SYLLABUS_FOLDERS.filter(folder => {
      if (selectedLevelFilter !== 'ALL' && folder.levelNumber !== selectedLevelFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesFolder = folder.title.toLowerCase().includes(q) ||
          folder.folderCode.includes(q) ||
          folder.description.toLowerCase().includes(q) ||
          folder.relatedComponents.some(c => c.toLowerCase().includes(q));
        
        if (!matchesFolder) {
          // Check if any lesson inside matches
          const hasMatchingLesson = folder.modules.some(m => 
            m.title.toLowerCase().includes(q) ||
            m.chapters.some(c => 
              c.title.toLowerCase().includes(q) ||
              c.topics.some(t => 
                t.title.toLowerCase().includes(q) ||
                t.lessons.some(l => l.title.toLowerCase().includes(q) || l.shortDescription.toLowerCase().includes(q))
              )
            )
          );
          if (!hasMatchingLesson) return false;
        }
      }
      return true;
    });
  }, [selectedLevelFilter, searchQuery]);

  // Live search results
  const searchResults: SyllabusSearchResult[] = useMemo(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) return [];
    return searchSyllabus(searchQuery).slice(0, 15);
  }, [searchQuery]);

  const selectedFolder = useMemo(() => {
    return selectedFolderId ? getSyllabusFolderById(selectedFolderId) : null;
  }, [selectedFolderId]);

  // Helper for Level Badge Styling
  const getLevelBadgeStyle = (levelNumber: number) => {
    switch (levelNumber) {
      case 1:
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 2:
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      case 3:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 4:
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 5:
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 6:
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  // Helper to open a specific lesson from anywhere.
  // Phase 3 (one ID, one body): shared Stage-0 lessons open the canonical
  // Curriculum body via the App-level handler; only syllabus-only lessons
  // open in the Syllabus lesson modal (with their folder context).
  const handleOpenLesson = (
    lesson: SyllabusLessonNode,
    folder: SyllabusFolder,
    module: any,
    chapter: any,
    topic: any
  ) => {
    if (isCanonicalCurriculumLesson(lesson.id)) {
      onStartLessonById?.(lesson.id, 'curriculum');
      return;
    }
    setActiveLessonContext({ lesson, folder, module, chapter, topic });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* 1. TOP HEADER BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900 border border-slate-800 border-t-2 border-t-teal-600/60 rounded-3xl p-6 sm:p-10 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 min-h-[32px] rounded-full bg-amber-500/10 border border-amber-500/30 text-aa-amber text-xs font-semibold">
            <FolderTree className="w-3.5 h-3.5 text-amber-400" />
            <span>Complete 26-Folder Canonical Electronics Curriculum</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight">
            Electronics Engineering Syllabus
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-sans">
            Chronological engineering pathway spanning from fundamental electron drift and Ohm's law to quantum cryogenic CMOS and high-frequency power electronics.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <div className="inline-flex items-center gap-1.5 text-xs text-aa-amber bg-amber-500/10 px-3 py-1 min-h-[32px] rounded-lg border border-amber-500/20 font-medium">
              <Unlock className="w-3.5 h-3.5 text-amber-400" />
              <span>100% Unlocked: All 26 folders are accessible from the start.</span>
            </div>
            <span className="text-xs text-slate-400 bg-slate-800/80 px-3 py-1 rounded-lg border border-slate-700">
              Prerequisites provide educational guidance without locking material.
            </span>
          </div>
        </div>

        {/* Global Curriculum Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0">
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl text-center shadow-lg">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Total Folders</span>
            <span className="text-2xl font-extrabold text-amber-400 font-mono">26</span>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl text-center shadow-lg">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Mastery Progress</span>
            <span className="text-2xl font-extrabold text-emerald-400 font-mono">{syllabusMasteryStats.percentage}%</span>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl text-center shadow-lg">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Hands-on Labs</span>
            <span className="text-2xl font-extrabold text-sky-400 font-mono">{stats.totalLabs}</span>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl text-center shadow-lg">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Capstone Projects</span>
            <span className="text-2xl font-extrabold text-purple-400 font-mono">{stats.totalProjects}</span>
          </div>
        </div>
      </div>

      {/* Syllabus Mastery Progress Bar */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold text-white tracking-tight">Syllabus Mastery Progress</span>
          </div>
          <p className="text-xs text-slate-400 font-sans">
            {syllabusMasteryStats.mastered} of {syllabusMasteryStats.total} lessons mastered ({syllabusMasteryStats.percentage}% complete) • {syllabusMasteryStats.inProgress} in progress
          </p>
        </div>
        <div className="w-full sm:w-64 space-y-1.5">
          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden border border-slate-700/50">
            <div 
              className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full rounded-full transition-all duration-500" 
              style={{ width: `${Math.max(2, syllabusMasteryStats.percentage)}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>{syllabusMasteryStats.mastered} Mastered</span>
            <span>{syllabusMasteryStats.total} Total</span>
          </div>
        </div>
      </div>

      {/* 2. SEARCH & LEVEL FILTER BAR */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4 text-amber-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search syllabus by title, component, topic, lab, or keyword"
              placeholder="Search syllabus by title, component, topic, lab, or keyword (e.g., GaN, BJT, Op-Amp, Buck, CAN Bus, 4 Kelvin)..."
              className="w-full bg-slate-950 border border-slate-700/80 rounded-2xl pl-10 pr-24 py-2.5 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 transition-all shadow-inner"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  title="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[11px] font-mono text-slate-400 bg-slate-800/80 border border-slate-700">
                {filteredFolders.length} of 26 Folders
              </span>
            </div>
          </div>
        </div>

        {/* Level Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
          <span className="text-xs text-slate-400 font-medium whitespace-nowrap mr-1">Level:</span>
          {[
            { id: 'ALL', label: 'All Levels (01-26)' },
            { id: 1, label: 'L1: Foundation (01-03)' },
            { id: 2, label: 'L2: Core (04-07)' },
            { id: 3, label: 'L3: Intermediate (08-11)' },
            { id: 4, label: 'L4: Advanced (12-16)' },
            { id: 5, label: 'L5: Professional (17-24)' },
            { id: 6, label: 'L6: Expert / Research (25-26)' },
          ].map((lvl) => {
            const isSelected = selectedLevelFilter === lvl.id;
            return (
              <button
                key={lvl.label}
                onClick={() => setSelectedLevelFilter(lvl.id as any)}
                className={`px-3 py-1.5 min-h-[40px] rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                    : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800'
                }`}
              >
                {lvl.label}
              </button>
            );
          })}
        </div>

        {/* Live Search Quick Results Dropdown (if searching) */}
        {searchResults.length > 0 && (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2 max-h-64 overflow-y-auto">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block mb-1">
              Search Results ({searchResults.length} matches):
            </span>
            <div className="space-y-1.5">
              {searchResults.map((res, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => {
                    setSelectedFolderId(res.folderId);
                    setSearchQuery('');
                  }}
                  className="w-full text-left p-2.5 min-h-[40px] rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800/80 hover:border-amber-500/40 cursor-pointer flex items-center justify-between gap-3 transition-colors text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-amber-400 font-bold">[{res.type.toUpperCase()}]</span>
                      <span className="font-bold text-white">{res.title}</span>
                    </div>
                    <p className="text-slate-400 truncate max-w-xl">{res.subtitle}</p>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 shrink-0">
                    Folder {res.folderCode}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. MAIN CONTENT: FOLDER DETAIL VIEW OR 26-FOLDER GRID */}
      {selectedFolder ? (
        /* ========================================================================= */
        /* DETAILED FOLDER VIEW                                                      */
        /* ========================================================================= */
        <div className="space-y-6 animate-fadeIn">
          
          {/* Back Button */}
          <button
            id="syllabus-folder-back-btn"
            onClick={() => setSelectedFolderId(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-slate-200 hover:text-white text-xs sm:text-sm font-bold transition-all shadow-md"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span>Back to All 26 Folders</span>
          </button>

          {/* Folder Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 font-mono text-xl font-bold flex items-center justify-center shadow-lg shadow-amber-500/10">
                  {selectedFolder.folderCode}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getLevelBadgeStyle(selectedFolder.levelNumber)}`}>
                      {selectedFolder.level}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>{selectedFolder.estimatedHours} Hours Required</span>
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
                    {selectedFolder.title}
                  </h2>
                </div>
              </div>

              {onOpenMentorWithPrompt && (
                <button
                  onClick={() => onOpenMentorWithPrompt(`I am studying syllabus folder "${selectedFolder.folderCode} ${selectedFolder.title}". Give me an overview of the core physics, mathematical models, and practical circuit applications.`)}
                  className="px-4 py-2 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-sky-400" />
                  <span>Discuss Folder with AI Mentor</span>
                </button>
              )}
            </div>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-sans max-w-4xl">
              {selectedFolder.description}
            </p>

            {/* Prerequisites Guidance & Related Components */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Prerequisite Guidance (Non-locking)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedFolder.prerequisites.length > 0 ? (
                    selectedFolder.prerequisites.map((p, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300">
                        {p}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-emerald-400 italic">Zero prerequisites — perfect entry point for beginners.</span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
                  Core Physical Components & ICs
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedFolder.relatedComponents.map((c, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] font-mono text-amber-300">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Verified Textbook Grounding */}
            {selectedFolder.relatedBooks.length > 0 && (
              <div className="pt-2 border-t border-slate-800/80 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-400 block">
                  Grounded Canonical Textbooks
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedFolder.relatedBooks.map((b, i) => (
                    <div key={i} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-white block">{b.title}</span>
                        <span className="text-slate-400 text-[11px]">{b.relevanceNote}</span>
                      </div>
                      <button
                        onClick={() => onOpenBookAtPage(b.bookId, 1)}
                        className="px-2.5 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 font-semibold shrink-0 text-[11px] flex items-center gap-1"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Folder Sub-Tabs Navigation */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveFolderSubTab('modules')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeFolderSubTab === 'modules'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Folder className="w-4 h-4" />
              <span>Modules & Lessons ({selectedFolder.modules.length})</span>
            </button>

            <button
              onClick={() => setActiveFolderSubTab('labs')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeFolderSubTab === 'labs'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FlaskConical className="w-4 h-4" />
              <span>Practical Labs ({selectedFolder.labs.length})</span>
            </button>

            <button
              onClick={() => setActiveFolderSubTab('projects')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeFolderSubTab === 'projects'
                  ? 'bg-purple-500 text-slate-950 font-bold shadow-md shadow-purple-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Rocket className="w-4 h-4" />
              <span>Projects ({selectedFolder.projects.length})</span>
            </button>

            <button
              onClick={() => setActiveFolderSubTab('calculators')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeFolderSubTab === 'calculators'
                  ? 'bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <CalcIcon className="w-4 h-4" />
              <span>Calculators ({selectedFolder.calculators.length})</span>
            </button>

            <button
              onClick={() => setActiveFolderSubTab('workbench')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeFolderSubTab === 'workbench'
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-400/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>Workbench Presets ({selectedFolder.workbenchPresets.length})</span>
            </button>
          </div>

          {/* SUBTAB CONTENT */}

          {/* 1. MODULES & LESSONS */}
          {activeFolderSubTab === 'modules' && (
            <div className="space-y-6">
              {selectedFolder.modules.length > 0 && (
                <div
                  id="syllabus-folder-module-pills"
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
                >
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap shrink-0">
                    Folder Modules:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedModuleId(null)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                      !selectedModuleId
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    All Modules ({selectedFolder.modules.length})
                  </button>
                  {selectedFolder.modules.map((mod) => {
                    const isModSelected = selectedModuleId === mod.id;
                    return (
                      <button
                        key={mod.id}
                        id={`syllabus-module-pill-${mod.id}`}
                        type="button"
                        onClick={() => setSelectedModuleId(isModSelected ? null : mod.id)}
                        className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                          isModSelected
                            ? 'bg-amber-500 text-slate-950 font-bold shadow-sm shadow-amber-500/20'
                            : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800 hover:bg-slate-800'
                        }`}
                      >
                        Module {mod.moduleNumber}: {mod.title}
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedFolder.modules
                .filter((mod) => !selectedModuleId || mod.id === selectedModuleId)
                .map((mod) => (
                <div key={mod.id} className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-xl">
                  <div className="border-b border-slate-800/80 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono text-amber-400 font-bold">
                        <span>MODULE {mod.moduleNumber}</span>
                      </div>
                      <h3 className="text-xl font-bold text-white tracking-tight mt-1">
                        {mod.title}
                      </h3>
                      <p className="text-sm text-slate-400 mt-1 font-sans">
                        {mod.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedModuleId(selectedModuleId === mod.id ? null : mod.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors self-start sm:self-center shrink-0 ${
                        selectedModuleId === mod.id
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-950 text-slate-400 hover:text-white border-slate-800'
                      }`}
                    >
                      {selectedModuleId === mod.id ? 'Showing Module Only (Show All)' : 'Focus Module'}
                    </button>
                  </div>

                  {/* Chapters */}
                  <div className="space-y-6 pl-0 sm:pl-4 border-l-0 sm:border-l-2 border-slate-800">
                    {mod.chapters.map((ch) => (
                      <div key={ch.id} className="space-y-4">
                        <div className="space-y-1">
                          <span className="text-xs font-mono text-sky-400 font-bold">
                            CHAPTER {ch.chapterNumber}: {ch.title}
                          </span>
                          <p className="text-xs text-slate-400">{ch.description}</p>
                        </div>

                        {/* Topics */}
                        <div className="space-y-4 pl-0 sm:pl-4">
                          {ch.topics.map((top) => (
                            <div key={top.id} className="space-y-3">
                              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-amber-400" />
                                <span>{top.title}</span>
                              </span>

                              {/* Lessons Cards */}
                              <div className="grid grid-cols-1 gap-3">
                                {top.lessons.map((les) => (
                                  <div
                                    key={les.id}
                                    className="bg-slate-950 border border-slate-800/90 hover:border-amber-500/40 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all shadow-md group"
                                  >
                                    <div className="space-y-1.5 flex-1">
                                      <div className="flex items-center gap-2">
                                        <span className="w-6 h-6 rounded-lg bg-amber-500/15 text-amber-400 text-xs font-mono font-bold flex items-center justify-center">
                                          {les.lessonNumber}
                                        </span>
                                        <h4 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                                          {les.title}
                                        </h4>
                                      </div>

                                      <p className="text-xs text-slate-300 leading-relaxed font-sans pl-8">
                                        {les.shortDescription}
                                      </p>

                                      <div className="flex flex-wrap items-center gap-2 pl-8 pt-1">
                                        {(() => {
                                          const mastery = getConceptMastery(les.id);
                                          if (mastery.level === 'MASTERED') {
                                            return (
                                              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                                                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                                                <span>Mastered</span>
                                              </span>
                                            );
                                          } else if (mastery.level === 'COMPETENT') {
                                            return (
                                              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40">
                                                Competent
                                              </span>
                                            );
                                          } else if (mastery.level === 'PRACTICING' || mastery.level === 'INTRODUCED') {
                                            return (
                                              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                                In Progress
                                              </span>
                                            );
                                          }
                                          return (
                                            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-slate-400 border border-slate-700">
                                              Not Started
                                            </span>
                                          );
                                        })()}
                                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                          {les.status}
                                        </span>
                                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                                          <Clock className="w-3 h-3 text-amber-400" />
                                          <span>{les.estimatedMinutes} min</span>
                                        </span>
                                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                                          <Languages className="w-3 h-3 text-sky-400" />
                                          <span>ਪੰਜਾਬੀ Included</span>
                                        </span>
                                      </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                                      <button
                                        onClick={() => handleOpenLesson(les, selectedFolder, mod, ch, top)}
                                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-md shadow-amber-500/20"
                                      >
                                        <Play className="w-3.5 h-3.5 fill-slate-950" />
                                        <span>Start Lesson</span>
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 2. PRACTICAL LABS */}
          {activeFolderSubTab === 'labs' && (
            <div className="space-y-4">
              {selectedFolder.labs.length > 0 ? (
                selectedFolder.labs.map((lab) => (
                  <div key={lab.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                        <FlaskConical className="w-3.5 h-3.5" />
                        <span>PRACTICAL LAB</span>
                      </div>
                      <h3 className="text-xl font-bold text-white">{lab.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">{lab.objective}</p>
                      
                      {lab.safetyWarnings && lab.safetyWarnings.length > 0 && (
                        <div className="flex items-center gap-1.5 text-xs text-rose-300 bg-rose-500/10 px-3 py-1.5 rounded-xl border border-rose-500/20 font-medium">
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          <span>{lab.safetyWarnings[0]}</span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => setActiveLabContext({ lab, folder: selectedFolder })}
                      className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors shrink-0 shadow-lg shadow-emerald-500/20 self-start md:self-center"
                    >
                      <FlaskConical className="w-4 h-4" />
                      <span>Open Lab Procedure</span>
                    </button>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-400 bg-slate-900 rounded-3xl border border-slate-800">
                  No dedicated lab procedures for this folder yet.
                </div>
              )}
            </div>
          )}

          {/* 3. CAPSTONE PROJECTS */}
          {activeFolderSubTab === 'projects' && (
            <div className="space-y-4">
              {selectedFolder.projects.length > 0 ? (
                selectedFolder.projects.map((proj) => (
                  <div key={proj.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 text-xs font-mono text-purple-400">
                        <Rocket className="w-3.5 h-3.5" />
                        <span>CAPSTONE PROJECT • {proj.level.toUpperCase()}</span>
                      </div>
                      <h3 className="text-xl font-bold text-white">{proj.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">{proj.description}</p>
                    </div>

                    <button
                      onClick={() => setActiveProjectContext({ project: proj, folder: selectedFolder })}
                      className="px-5 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors shrink-0 shadow-lg shadow-purple-500/20 self-start md:self-center"
                    >
                      <Rocket className="w-4 h-4" />
                      <span>View Specifications</span>
                    </button>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-400 bg-slate-900 rounded-3xl border border-slate-800">
                  No projects declared for this folder yet.
                </div>
              )}
            </div>
          )}

          {/* 4. DETERMINISTIC CALCULATORS */}
          {activeFolderSubTab === 'calculators' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedFolder.calculators.map((calc, idx) => (
                <div key={idx} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3 shadow-xl flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
                      <CalcIcon className="w-3.5 h-3.5" />
                      <span>DETERMINISTIC FORMULA</span>
                    </div>
                    <h4 className="text-lg font-bold text-white">{calc.name}</h4>
                    <p className="text-xs text-slate-400">{calc.description}</p>
                    <div className="p-3 bg-slate-950 rounded-xl font-mono text-xs text-sky-300 border border-slate-800">
                      {calc.equation}
                    </div>
                  </div>

                  {onOpenCalculatorFormula && calc.formulaId && FORMULA_REGISTRY[calc.formulaId] ? (
                    <button
                      onClick={() => onOpenCalculatorFormula(calc.formulaId!)}
                      className="w-full py-2 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <span>Open in Interactive Calculator</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    /* REM-009: reference-only formula — no honest
                       interactive-calculator equivalent exists, so the
                       card says so instead of offering a dead button. */
                    <p className="w-full py-2 rounded-xl bg-slate-800/40 text-slate-500 border border-slate-800 text-xs font-semibold text-center">
                      Reference formula — not in the interactive calculator
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 5. WORKBENCH PRESETS */}
          {activeFolderSubTab === 'workbench' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedFolder.workbenchPresets.map((preset, idx) => (
                <div key={idx} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3 shadow-xl flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                      <Cpu className="w-3.5 h-3.5" />
                      <span>{preset.category.toUpperCase()}</span>
                    </div>
                    <h4 className="text-lg font-bold text-white">{preset.name}</h4>
                    <p className="text-xs text-slate-400">{preset.description}</p>
                  </div>

                  {onOpenWorkbenchPreset && (
                    <button
                      onClick={() => onOpenWorkbenchPreset(preset.presetId)}
                      className="w-full py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <span>Simulate Circuit in Workbench</span>
                      <Play className="w-3.5 h-3.5 fill-amber-400" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Bottom Back Button for long folder views */}
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setSelectedFolderId(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-slate-200 hover:text-white text-xs sm:text-sm font-bold transition-all shadow-md"
            >
              <ArrowLeft className="w-4 h-4 text-amber-400" />
              <span>Back to All 26 Folders</span>
            </button>
          </div>

        </div>
      ) : (
        /* ========================================================================= */
        /* 26-FOLDER EXPLORER GRID VIEW                                              */
        /* ========================================================================= */
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Showing {filteredFolders.length} Canonical Folders (Chronological Progression)
            </h2>
            <span className="text-xs text-amber-400/90 font-mono">
              Click any folder to view modules & lessons
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredFolders.map((folder) => {
              const levelStyle = getLevelBadgeStyle(folder.levelNumber);

              return (
                <button
                  type="button"
                  key={folder.id}
                  id={`folder-card-${folder.folderCode}`}
                  onClick={() => setSelectedFolderId(folder.id)}
                  className="text-left w-full bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 rounded-3xl p-6 space-y-4 cursor-pointer transition-all hover:scale-[1.01] hover:shadow-2xl hover:shadow-amber-500/5 flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    {/* Top line: Number & Level Badge */}
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-base font-bold flex items-center justify-center group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors">
                        {folder.folderCode}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${levelStyle}`}>
                        {folder.level}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors tracking-tight">
                        {folder.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-3 leading-relaxed font-sans">
                        {folder.description}
                      </p>
                    </div>

                    {/* Components Preview */}
                    <div className="flex flex-wrap gap-1 pt-1">
                      {folder.relatedComponents.slice(0, 3).map((c, i) => (
                        <span key={i} className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-300 truncate max-w-[140px]">
                          {c}
                        </span>
                      ))}
                      {folder.relatedComponents.length > 3 && (
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-md bg-slate-950 text-slate-500">
                          +{folder.relatedComponents.length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1 font-mono text-[11px]">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span>{folder.estimatedHours}h study</span>
                    </span>

                    <span className="flex items-center gap-1 text-amber-400 font-semibold group-hover:translate-x-1 transition-transform">
                      <span>Explore</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL 1: SYLLABUS LESSON DEEP 5-TIER MODAL */}
      {activeLessonContext && (
        <SyllabusLessonModal
          lesson={activeLessonContext.lesson}
          folder={activeLessonContext.folder}
          module={activeLessonContext.module}
          chapter={activeLessonContext.chapter}
          topic={activeLessonContext.topic}
          onClose={() => setActiveLessonContext(null)}
          onOpenBookAtPage={onOpenBookAtPage}
          onOpenCalculatorFormula={onOpenCalculatorFormula}
          onOpenWorkbenchPreset={onOpenWorkbenchPreset}
          onOpenMentorWithPrompt={onOpenMentorWithPrompt}
          onMasteryUpdated={() => setMasteryTick(t => t + 1)}
          onNavigateToLesson={handleNavigateToLesson}
        />
      )}

      {/* MODAL 2: LAB EXECUTION MODAL */}
      {activeLabContext && (
        <SyllabusLabModal
          lab={activeLabContext.lab}
          folder={activeLabContext.folder}
          onClose={() => setActiveLabContext(null)}
          onOpenWorkbenchPreset={onOpenWorkbenchPreset}
        />
      )}

      {/* MODAL 3: CAPSTONE PROJECT MODAL */}
      {activeProjectContext && (
        <SyllabusProjectModal
          project={activeProjectContext.project}
          folder={activeProjectContext.folder}
          onClose={() => setActiveProjectContext(null)}
          onOpenWorkbenchPreset={onOpenWorkbenchPreset}
        />
      )}

    </div>
  );
};
