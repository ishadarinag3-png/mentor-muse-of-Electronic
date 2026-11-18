import React, { useState, useEffect, useMemo } from 'react';
import type {
  ComponentCalculatorId,
  ComponentCategoryId,
  ComponentChapter,
  ComponentLesson,
  ComponentPersonalNote,
} from '../../lib/componentLibrary/types';
import {
  COMPONENT_CATEGORIES_INDEX,
  COMPONENT_LIBRARY_LESSON_INDEX,
} from '../../lib/componentLibrary/componentIndex';
import { MathRenderer } from '../common/MathRenderer';
import { ResistorSchematicsCard } from './ResistorSchematicsSVG';
import { ResistorInteractiveCalculators } from './ResistorInteractiveCalculators';
import { CapacitorSchematicsCard } from './CapacitorSchematicsSVG';
import { CapacitorInteractiveCalculators } from './CapacitorInteractiveCalculators';
import { InductorSchematicsCard } from './InductorSchematicsSVG';
import { InductorInteractiveCalculators } from './InductorInteractiveCalculators';
import { DiodesSchematicsCard } from './DiodesSchematicsSVG';
import { DiodesInteractiveCalculators } from './DiodesInteractiveCalculators';
import { BjtSchematicsCard } from './BjtSchematicsSVG';
import { BjtInteractiveCalculators } from './BjtInteractiveCalculators';
import { MosfetsSchematicsCard } from './MosfetsSchematicsSVG';
import { MosfetsInteractiveCalculators } from './MosfetsInteractiveCalculators';
import { OpampsSchematicsCard } from './OpampsSchematicsSVG';
import { OpampsInteractiveCalculators } from './OpampsInteractiveCalculators';
import { PowerSchematicsCard } from './PowerSchematicsSVG';
import { PowerInteractiveCalculators } from './PowerInteractiveCalculators';
import { LogicSchematicsCard } from './LogicSchematicsSVG';
import { LogicInteractiveCalculators } from './LogicInteractiveCalculators';
import { SensorsSchematicsCard } from './SensorsSchematicsSVG';
import { SensorsInteractiveCalculators } from './SensorsInteractiveCalculators';
import { ElectromechanicalSchematicsCard } from './ElectromechanicalSchematicsSVG';
import { ElectromechanicalInteractiveCalculators } from './ElectromechanicalInteractiveCalculators';
import { ProtectionSchematicsCard } from './ProtectionSchematicsSVG';
import { ProtectionInteractiveCalculators } from './ProtectionInteractiveCalculators';
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FileText,
  Filter,
  FlaskConical,
  HelpCircle,
  Layers,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Table,
  Trash2,
  Wrench,
  Zap,
  AlertTriangle,
  Calculator as CalculatorIcon,
} from 'lucide-react';

export const COMPONENT_COMPLETED_LESSONS_STORAGE_KEY = 'elec_component_completed_lessons';
export const COMPONENT_BOOKMARKS_STORAGE_KEY = 'elec_component_bookmarks';
export const COMPONENT_NOTES_STORAGE_KEY = 'elec_component_notes';

export type ComponentLibrarySubTab =
  | 'lessons'
  | 'applications'
  | 'calculators'
  | 'diagrams'
  | 'technologies'
  | 'datasheet-failure'
  | 'projects'
  | 'quiz'
  | 'sections-19'
  | 'bookmarks-notes';

interface ComponentLibrarySectionProps {
  initialCategoryId?: ComponentCategoryId;
  initialLessonId?: string | null;
  onOpenCalculatorFormula?: (formulaId: string) => void;
  onOpenWorkbenchPreset?: (presetId: string) => void;
  onOpenMentorWithPrompt?: (prompt: string) => void;
}

export const ComponentLibrarySection: React.FC<ComponentLibrarySectionProps> = ({
  initialCategoryId = 'comp-cat-01-resistors',
  initialLessonId = null,
  onOpenCalculatorFormula,
  onOpenWorkbenchPreset,
  onOpenMentorWithPrompt,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<ComponentCategoryId>(() => {
    if (initialLessonId?.startsWith('comp-pro-')) return 'comp-cat-12-protection-components';
    if (initialLessonId?.startsWith('comp-em-')) return 'comp-cat-11-electromechanical-frequency';
    if (initialLessonId?.startsWith('comp-sen-')) return 'comp-cat-10-sensors-transducers';
    if (initialLessonId?.startsWith('comp-log-')) return 'comp-cat-08-logic-digital-ics';
    if (initialLessonId?.startsWith('comp-pwr-')) return 'comp-cat-09-power-management-ics';
    if (initialLessonId?.startsWith('comp-op-')) return 'comp-cat-07-op-amps';
    if (initialLessonId?.startsWith('comp-mos-')) return 'comp-cat-06-mosfets-jfets';
    if (initialLessonId?.startsWith('comp-bjt-')) return 'comp-cat-05-bjt-transistors';
    if (initialLessonId?.startsWith('comp-dio-')) return 'comp-cat-04-diodes';
    if (initialLessonId?.startsWith('comp-ind-')) return 'comp-cat-03-inductors-transformers';
    if (initialLessonId?.startsWith('comp-cap-')) return 'comp-cat-02-capacitors';
    if (initialLessonId?.startsWith('comp-res-')) return 'comp-cat-01-resistors';
    return initialCategoryId;
  });
  const [activeSubTab, setActiveSubTab] = useState<ComponentLibrarySubTab>('lessons');
  const [activeLessonId, setActiveLessonId] = useState<string>(
    initialLessonId ?? 'comp-res-lesson-01',
  );
  const [activeCalculatorId, setActiveCalculatorId] = useState<ComponentCalculatorId>(
    'calc-res-01-ohms-law-power',
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('ALL');
  const [appDomainFilter, setAppDomainFilter] = useState<string>('ALL');
  const [appSearchQuery, setAppSearchQuery] = useState<string>('');

  // On-demand lazy loaded chapters cache
  const [loadedChapters, setLoadedChapters] = useState<
    Partial<Record<ComponentCategoryId, ComponentChapter>>
  >({});
  const [isLoadingChapter, setIsLoadingChapter] = useState<boolean>(true);

  // Isolated Component Library Progress, Bookmarks, and Personal Notes
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(COMPONENT_COMPLETED_LESSONS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [bookmarkedLessonIds, setBookmarkedLessonIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(COMPONENT_BOOKMARKS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [personalNotes, setPersonalNotes] = useState<ComponentPersonalNote[]>(() => {
    try {
      const raw = localStorage.getItem(COMPONENT_NOTES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [noteTitleDraft, setNoteTitleDraft] = useState<string>('');
  const [noteContentDraft, setNoteContentDraft] = useState<string>('');

  // Quiz state — FA-011c: persisted with the same draft pattern as the
  // lesson reader, so a refresh does not wipe quiz answers.
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem('eem_component_quiz_drafts_v1');
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed.answers === 'object' && parsed.answers !== null
        ? parsed.answers
        : {};
    } catch {
      return {};
    }
  });
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('eem_component_quiz_drafts_v1');
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed.submitted === 'object' && parsed.submitted !== null
        ? parsed.submitted
        : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        'eem_component_quiz_drafts_v1',
        JSON.stringify({ answers: quizAnswers, submitted: quizSubmitted }),
      );
    } catch {
      // ignore storage quota errors
    }
  }, [quizAnswers, quizSubmitted]);

  // FA-010: when App resets all lesson progress, drop this section's
  // in-memory copies too so they are not re-saved over the cleared keys.
  useEffect(() => {
    const onReset = () => {
      setCompletedLessonIds([]);
      setBookmarkedLessonIds([]);
      setPersonalNotes([]);
    };
    window.addEventListener('ee-progress-reset', onReset);
    return () => window.removeEventListener('ee-progress-reset', onReset);
  }, []);

  // Sync external initialLessonId if navigated from Global Search
  useEffect(() => {
    if (initialLessonId) {
      if (initialLessonId.startsWith('comp-pro-')) {
        setSelectedCategoryId('comp-cat-12-protection-components');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      } else if (initialLessonId.startsWith('comp-em-')) {
        setSelectedCategoryId('comp-cat-11-electromechanical-frequency');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      } else if (initialLessonId.startsWith('comp-sen-')) {
        setSelectedCategoryId('comp-cat-10-sensors-transducers');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      } else if (initialLessonId.startsWith('comp-log-')) {
        setSelectedCategoryId('comp-cat-08-logic-digital-ics');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      } else if (initialLessonId.startsWith('comp-pwr-')) {
        setSelectedCategoryId('comp-cat-09-power-management-ics');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      } else if (initialLessonId.startsWith('comp-op-')) {
        setSelectedCategoryId('comp-cat-07-op-amps');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      } else if (initialLessonId.startsWith('comp-mos-')) {
        setSelectedCategoryId('comp-cat-06-mosfets-jfets');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      } else if (initialLessonId.startsWith('comp-bjt-')) {
        setSelectedCategoryId('comp-cat-05-bjt-transistors');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      } else if (initialLessonId.startsWith('comp-dio-')) {
        setSelectedCategoryId('comp-cat-04-diodes');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      } else if (initialLessonId.startsWith('comp-ind-')) {
        setSelectedCategoryId('comp-cat-03-inductors-transformers');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      } else if (initialLessonId.startsWith('comp-cap-')) {
        setSelectedCategoryId('comp-cat-02-capacitors');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      } else if (initialLessonId.startsWith('comp-res-')) {
        setSelectedCategoryId('comp-cat-01-resistors');
        setActiveSubTab('lessons');
        setActiveLessonId(initialLessonId);
      }
    }
  }, [initialLessonId]);

  // Lazy-load the selected chapter on demand
  useEffect(() => {
    let cancelled = false;
    setAppDomainFilter('ALL');
    setAppSearchQuery('');

    if (selectedCategoryId === 'comp-cat-01-resistors') {
      if (!activeLessonId.startsWith('comp-res-')) {
        setActiveLessonId('comp-res-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-res-')) {
        setActiveCalculatorId('calc-res-01-ohms-law-power');
      }
      if (loadedChapters['comp-cat-01-resistors']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/resistors')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-01-resistors': mod.RESISTOR_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else if (selectedCategoryId === 'comp-cat-02-capacitors') {
      if (!activeLessonId.startsWith('comp-cap-')) {
        setActiveLessonId('comp-cap-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-cap-')) {
        setActiveCalculatorId('calc-cap-01-capacitance-charge-voltage');
      }
      if (loadedChapters['comp-cat-02-capacitors']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/capacitors')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-02-capacitors': mod.CAPACITOR_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else if (selectedCategoryId === 'comp-cat-03-inductors-transformers') {
      if (!activeLessonId.startsWith('comp-ind-')) {
        setActiveLessonId('comp-ind-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-ind-')) {
        setActiveCalculatorId('calc-ind-01-inductive-reactance');
      }
      if (loadedChapters['comp-cat-03-inductors-transformers']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/inductors')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-03-inductors-transformers': mod.INDUCTOR_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else if (selectedCategoryId === 'comp-cat-04-diodes') {
      if (!activeLessonId.startsWith('comp-dio-')) {
        setActiveLessonId('comp-dio-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-dio-')) {
        setActiveCalculatorId('calc-dio-01-led-series-resistor');
      }
      if (loadedChapters['comp-cat-04-diodes']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/diodes')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-04-diodes': mod.DIODE_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else if (selectedCategoryId === 'comp-cat-12-protection-components') {
      if (!activeLessonId.startsWith('comp-pro-')) {
        setActiveLessonId('comp-pro-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-pro-')) {
        setActiveCalculatorId('calc-pro-01-fuse-selection-i2t');
      }
      if (loadedChapters['comp-cat-12-protection-components']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/protection')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-12-protection-components': mod.PRO_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else if (selectedCategoryId === 'comp-cat-11-electromechanical-frequency') {
      if (!activeLessonId.startsWith('comp-em-')) {
        setActiveLessonId('comp-em-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-em-')) {
        setActiveCalculatorId('calc-em-01-crystal-load-capacitance');
      }
      if (loadedChapters['comp-cat-11-electromechanical-frequency']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/electromechanical')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-11-electromechanical-frequency': mod.EM_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else if (selectedCategoryId === 'comp-cat-10-sensors-transducers') {
      if (!activeLessonId.startsWith('comp-sen-')) {
        setActiveLessonId('comp-sen-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-sen-')) {
        setActiveCalculatorId('calc-sen-01-ntc-beta');
      }
      if (loadedChapters['comp-cat-10-sensors-transducers']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/sensors')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-10-sensors-transducers': mod.SEN_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else if (selectedCategoryId === 'comp-cat-08-logic-digital-ics') {
      if (!activeLessonId.startsWith('comp-log-')) {
        setActiveLessonId('comp-log-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-log-')) {
        setActiveCalculatorId('calc-log-01-noise-margins');
      }
      if (loadedChapters['comp-cat-08-logic-digital-ics']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/logic')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-08-logic-digital-ics': mod.LOG_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else if (selectedCategoryId === 'comp-cat-09-power-management-ics') {
      if (!activeLessonId.startsWith('comp-pwr-')) {
        setActiveLessonId('comp-pwr-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-pwr-')) {
        setActiveCalculatorId('calc-pwr-01-lm317-output');
      }
      if (loadedChapters['comp-cat-09-power-management-ics']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/power')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-09-power-management-ics': mod.PWR_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else if (selectedCategoryId === 'comp-cat-07-op-amps') {
      if (!activeLessonId.startsWith('comp-op-')) {
        setActiveLessonId('comp-op-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-op-')) {
        setActiveCalculatorId('calc-op-01-inverting-amplifier');
      }
      if (loadedChapters['comp-cat-07-op-amps']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/opamps')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-07-op-amps': mod.OP_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else if (selectedCategoryId === 'comp-cat-06-mosfets-jfets') {
      if (!activeLessonId.startsWith('comp-mos-')) {
        setActiveLessonId('comp-mos-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-mos-')) {
        setActiveCalculatorId('calc-mos-01-conduction-loss-thermal');
      }
      if (loadedChapters['comp-cat-06-mosfets-jfets']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/mosfets')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-06-mosfets-jfets': mod.MOS_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else if (selectedCategoryId === 'comp-cat-05-bjt-transistors') {
      if (!activeLessonId.startsWith('comp-bjt-')) {
        setActiveLessonId('comp-bjt-lesson-01');
      }
      if (!activeCalculatorId.startsWith('calc-bjt-')) {
        setActiveCalculatorId('calc-bjt-01-voltage-divider-bias');
      }
      if (loadedChapters['comp-cat-05-bjt-transistors']) {
        setIsLoadingChapter(false);
        return;
      }
      setIsLoadingChapter(true);
      import('../../lib/componentLibrary/chapters/bjt')
        .then((mod) => {
          if (!cancelled) {
            setLoadedChapters((prev) => ({
              ...prev,
              'comp-cat-05-bjt-transistors': mod.BJT_COMPLETE_CHAPTER,
            }));
            setIsLoadingChapter(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoadingChapter(false);
        });
    } else {
      setIsLoadingChapter(false);
    }

    return () => {
      cancelled = true;
    };
  }, [selectedCategoryId, loadedChapters, activeLessonId, activeCalculatorId]);

  // Persist isolated component library progress, bookmarks, and notes
  useEffect(() => {
    try {
      localStorage.setItem(
        COMPONENT_COMPLETED_LESSONS_STORAGE_KEY,
        JSON.stringify(completedLessonIds),
      );
    } catch {
      // ignore storage quota errors
    }
  }, [completedLessonIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        COMPONENT_BOOKMARKS_STORAGE_KEY,
        JSON.stringify(bookmarkedLessonIds),
      );
    } catch {
      // ignore
    }
  }, [bookmarkedLessonIds]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPONENT_NOTES_STORAGE_KEY, JSON.stringify(personalNotes));
    } catch {
      // ignore
    }
  }, [personalNotes]);

  const toggleLessonComplete = (lessonId: string) => {
    setCompletedLessonIds((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId],
    );
  };

  const toggleLessonBookmark = (lessonId: string) => {
    setBookmarkedLessonIds((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId],
    );
  };

  const activeChapter: ComponentChapter | undefined = loadedChapters[selectedCategoryId];

  const handleAddNote = (lessonId: string, lessonTitle: string) => {
    const trimmedContent = noteContentDraft.trim();
    if (!trimmedContent) return;
    const nowIso = new Date().toISOString();
    const newNote: ComponentPersonalNote = {
      id: `comp-note-${Date.now()}`,
      lessonId,
      chapterId: activeChapter?.id ?? 'comp-ch-01-resistors',
      title: noteTitleDraft.trim() || `Note on ${lessonTitle}`,
      content: trimmedContent,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    };
    setPersonalNotes((prev) => [newNote, ...prev]);
    setNoteTitleDraft('');
    setNoteContentDraft('');
  };

  const handleDeleteNote = (noteId: string) => {
    setPersonalNotes((prev) => prev.filter((n) => n.id !== noteId));
  };

  const selectedCategoryMeta = useMemo(
    () =>
      COMPONENT_CATEGORIES_INDEX.find((c) => c.id === selectedCategoryId) ??
      COMPONENT_CATEGORIES_INDEX[0],
    [selectedCategoryId],
  );

  const categoryLessonMetas = useMemo(
    () => COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === selectedCategoryId),
    [selectedCategoryId],
  );

  const filteredLessonMetas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categoryLessonMetas.filter((lesson) => {
      if (difficultyFilter !== 'ALL' && lesson.difficulty !== difficultyFilter) {
        return false;
      }
      if (!q) return true;
      return (
        lesson.title.toLowerCase().includes(q) ||
        lesson.subtitle.toLowerCase().includes(q) ||
        lesson.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [categoryLessonMetas, searchQuery, difficultyFilter]);

  const activeLesson: ComponentLesson | undefined = useMemo(() => {
    if (!activeChapter) return undefined;
    return (
      activeChapter.lessons.find((l) => l.id === activeLessonId) ??
      activeChapter.lessons[0]
    );
  }, [activeChapter, activeLessonId]);

  const completedTotalCount = useMemo(
    () =>
      COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => completedLessonIds.includes(l.id)).length,
    [completedLessonIds],
  );

  const completedCategoryCount = useMemo(
    () => categoryLessonMetas.filter((l) => completedLessonIds.includes(l.id)).length,
    [categoryLessonMetas, completedLessonIds],
  );

  const totalProgressPercent = Math.round(
    (completedTotalCount / Math.max(COMPONENT_LIBRARY_LESSON_INDEX.length, 1)) * 100,
  );

  const applicationDomains = useMemo(() => {
    if (!activeChapter) return [];
    return Array.from(new Set(activeChapter.applicationCatalogue.map((a) => a.domain)));
  }, [activeChapter]);

  const filteredApplications = useMemo(() => {
    if (!activeChapter) return [];
    const q = appSearchQuery.trim().toLowerCase();
    return activeChapter.applicationCatalogue.filter((app) => {
      if (appDomainFilter !== 'ALL' && app.domain !== appDomainFilter) return false;
      if (!q) return true;
      return (
        app.title.toLowerCase().includes(q) ||
        app.circuitRole.toLowerCase().includes(q) ||
        app.domain.toLowerCase().includes(q) ||
        app.typicalValues.toLowerCase().includes(q)
      );
    });
  }, [activeChapter, appDomainFilter, appSearchQuery]);

  const jumpToLessonWithCategory = (lessonId: string) => {
    if (lessonId.startsWith('comp-pro-')) {
      setSelectedCategoryId('comp-cat-12-protection-components');
    } else if (lessonId.startsWith('comp-em-')) {
      setSelectedCategoryId('comp-cat-11-electromechanical-frequency');
    } else if (lessonId.startsWith('comp-sen-')) {
      setSelectedCategoryId('comp-cat-10-sensors-transducers');
    } else if (lessonId.startsWith('comp-log-')) {
      setSelectedCategoryId('comp-cat-08-logic-digital-ics');
    } else if (lessonId.startsWith('comp-pwr-')) {
      setSelectedCategoryId('comp-cat-09-power-management-ics');
    } else if (lessonId.startsWith('comp-op-')) {
      setSelectedCategoryId('comp-cat-07-op-amps');
    } else if (lessonId.startsWith('comp-mos-')) {
      setSelectedCategoryId('comp-cat-06-mosfets-jfets');
    } else if (lessonId.startsWith('comp-bjt-')) {
      setSelectedCategoryId('comp-cat-05-bjt-transistors');
    } else if (lessonId.startsWith('comp-dio-')) {
      setSelectedCategoryId('comp-cat-04-diodes');
    } else if (lessonId.startsWith('comp-ind-')) {
      setSelectedCategoryId('comp-cat-03-inductors-transformers');
    } else if (lessonId.startsWith('comp-cap-')) {
      setSelectedCategoryId('comp-cat-02-capacitors');
    } else if (lessonId.startsWith('comp-res-')) {
      setSelectedCategoryId('comp-cat-01-resistors');
    }
    setActiveLessonId(lessonId);
    setActiveSubTab('lessons');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Top Banner: Component Engineering Library Header & Progress */}
      <div className="rounded-3xl border border-slate-800 border-t-2 border-t-violet-500/60 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-5 sm:p-6 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-aa-amber">
              <Cpu className="w-4 h-4" />
              <span>Component Engineering Knowledge Library</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-serif text-slate-100 tracking-tight">
              Component Engineering Library
            </h1>
            <p className="text-sm text-slate-400 max-w-3xl">
              Practical hardware design reference covering physics, internal construction, mathematical models,
              manufacturer thermal derating curves, circuit topologies, interactive calculators, failure analysis,
              and bench verification.
            </p>
          </div>

          {/* Isolated Component Library Progress Card */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 min-w-[280px] space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400 uppercase">Library Progress (Ch 1–12)</span>
              <span className="text-amber-400 font-bold">
                {completedTotalCount} / {COMPONENT_LIBRARY_LESSON_INDEX.length} Lessons ({totalProgressPercent}%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${totalProgressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pt-1">
              <span>
                {selectedCategoryMeta.shortTitle}: {completedCategoryCount}/{categoryLessonMetas.length}
              </span>
              <span>Bookmarks: {bookmarkedLessonIds.length}</span>
              <span>Notes: {personalNotes.length}</span>
            </div>
          </div>
        </div>

        {/* Component Category Selector (only categories with real lessons are shown) */}
        <div className="mt-6 pt-5 border-t border-slate-800/80">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Select Component Category
            </span>
            <span className="text-xs font-mono text-emerald-400">
              Chapters 1 (Resistors), 2 (Capacitors), 3 (Inductors & Transformers), 4 (Diodes), 5 (BJT Transistors), 6 (MOSFETs & JFETs), 7 (Op-Amps), 8 (Logic & Digital ICs), 9 (Power Management ICs), 10 (Sensors & Transducers), 11 (Electromechanical & Frequency) & 12 (Protection Components) Complete — All 12 Chapters
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {COMPONENT_CATEGORIES_INDEX.filter((cat) => cat.status === 'complete').map((cat) => {
              const isSelected = cat.id === selectedCategoryId;
              const isComplete = cat.status === 'complete';
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`text-left p-2.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500/60 text-slate-100 shadow-sm'
                      : 'bg-slate-900/70 border-slate-800/90 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-amber-400 font-bold">#{cat.categoryNumber} {cat.symbolText}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-xs font-bold ${
                        isComplete
                          ? 'bg-emerald-500/20 text-aa-emerald border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isComplete ? 'LIVE' : 'PLAN'}
                    </span>
                  </div>
                  <div className="text-xs font-bold mt-1 truncate">{cat.shortTitle}</div>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            More component categories are coming later.
          </p>
        </div>
      </div>

      {/* If User Selects a Planned Category (Categories 3–12), Show Category Architecture & Related Links */}
      {selectedCategoryMeta.status !== 'complete' ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-amber-400">
                Category {selectedCategoryMeta.categoryNumber} • 19-Section Engineering Template Ready
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1">
                {selectedCategoryMeta.primaryChapterTitle}
              </h2>
              <p className="text-sm text-slate-400 mt-1">{selectedCategoryMeta.summary}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-01-resistors')}
                className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-amber-400 transition-colors"
              >
                Open Chapter 1: Resistors
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-02-capacitors')}
                className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-emerald-400 transition-colors"
              >
                Open Chapter 2: Capacitors
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-03-inductors-transformers')}
                className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-sky-400 transition-colors"
              >
                Open Chapter 3: Inductors & Transformers
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-04-diodes')}
                className="px-4 py-2 rounded-xl bg-violet-500 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-violet-400 transition-colors"
              >
                Open Chapter 4: Diodes
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-05-bjt-transistors')}
                className="px-4 py-2 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-rose-400 transition-colors"
              >
                Open Chapter 5: BJT Transistors
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-06-mosfets-jfets')}
                className="px-4 py-2 rounded-xl bg-teal-500 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-teal-400 transition-colors"
              >
                Open Chapter 6: MOSFETs & JFETs
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-07-op-amps')}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-cyan-400 transition-colors"
              >
                Open Chapter 7: Op-Amps
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-08-logic-digital-ics')}
                className="px-4 py-2 rounded-xl bg-indigo-500 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-indigo-400 transition-colors"
              >
                Open Chapter 8: Logic & Digital ICs
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-09-power-management-ics')}
                className="px-4 py-2 rounded-xl bg-orange-500 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-orange-400 transition-colors"
              >
                Open Chapter 9: Power Management ICs
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-10-sensors-transducers')}
                className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-emerald-400 transition-colors"
              >
                Open Chapter 10: Sensors & Transducers
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-11-electromechanical-frequency')}
                className="px-4 py-2 rounded-xl bg-amber-600 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-amber-500 transition-colors"
              >
                Open Chapter 11: Electromechanical & Frequency
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('comp-cat-12-protection-components')}
                className="px-4 py-2 rounded-xl bg-red-600 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-red-500 transition-colors"
              >
                Open Chapter 12: Protection Components
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              <h3 className="text-xs font-mono uppercase tracking-wider text-sky-400 mb-2">
                Core Component Variants in This Category
              </h3>
              <ul className="list-disc list-inside text-sm text-slate-300 space-y-1.5">
                {selectedCategoryMeta.coreComponentTypes.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
                Critical Datasheet & Design Parameters
              </h3>
              <ul className="list-disc list-inside text-sm text-slate-300 space-y-1.5">
                {selectedCategoryMeta.keyParameters.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Related Categories Cross-Navigation */}
          <div className="pt-2">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block mb-2">
              Related Component Categories
            </span>
            <div className="flex flex-wrap gap-2">
              {selectedCategoryMeta.relatedCategoryIds.map((relId) => {
                const relCat = COMPONENT_CATEGORIES_INDEX.find((c) => c.id === relId);
                if (!relCat) return null;
                return (
                  <button
                    key={relId}
                    type="button"
                    onClick={() => setSelectedCategoryId(relId)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-200 border border-slate-700"
                  >
                    #{relCat.categoryNumber} {relCat.title}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* COMPLETE CHAPTER VIEWER (CHAPTER 1: RESISTORS OR CHAPTER 2: CAPACITORS) */
        <div className="space-y-6">
          {/* Chapter Sub-Navigation Bar */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-900/90 p-2 rounded-xl border border-slate-800">
            {[
              {
                id: 'lessons',
                label: `${activeChapter?.lessons.length ?? 16} Lessons`,
                icon: BookOpen,
              },
              {
                id: 'applications',
                label: `${activeChapter?.applicationCatalogue.length ?? 24} Applications`,
                icon: Layers,
              },
              {
                id: 'calculators',
                label: `${activeChapter?.calculators.length ?? 8} Calculators`,
                icon: CalculatorIcon,
              },
              {
                id: 'diagrams',
                label: `${activeChapter?.diagrams.length ?? 8} Circuit Diagrams`,
                icon: Cpu,
              },
              { id: 'technologies', label: 'Technology Matrix', icon: Table },
              { id: 'datasheet-failure', label: 'Datasheets & Failures', icon: Wrench },
              {
                id: 'projects',
                label: `${activeChapter?.practicalProjects.length ?? 5} Hardware Projects`,
                icon: FlaskConical,
              },
              {
                id: 'quiz',
                label: `${activeChapter?.quizBank.length ?? 16}-Q Engineering Quiz`,
                icon: HelpCircle,
              },
              { id: 'sections-19', label: '19-Section Index', icon: FileText },
              {
                id: 'bookmarks-notes',
                label: `Bookmarks & Notes (${bookmarkedLessonIds.length + personalNotes.length})`,
                icon: Bookmark,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSubTab(tab.id as ComponentLibrarySubTab)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {isLoadingChapter || !activeChapter ? (
            <div className="p-12 rounded-2xl border border-slate-800 bg-slate-900/50 text-center text-slate-400 font-mono text-sm">
              Loading “{selectedCategoryMeta.primaryChapterTitle}”...
            </div>
          ) : (
            <>
              {/* ============================================================ */}
              {/* SUB-TAB 1: 16 MODULAR LESSONS VIEWER                         */}
              {/* ============================================================ */}
              {activeSubTab === 'lessons' && activeLesson && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Sidebar: Search, Filter & 16-Lesson List */}
                  <div className="lg:col-span-4 space-y-4">
                    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-3">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          aria-label="Search lessons in this category"
                          placeholder={`Search ${categoryLessonMetas.length} ${selectedCategoryMeta.shortTitle.toLowerCase()} lessons...`}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <select
                          value={difficultyFilter}
                          onChange={(e) => setDifficultyFilter(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-mono"
                        >
                          <option value="ALL">All Difficulty Levels ({categoryLessonMetas.length})</option>
                          <option value="Foundation">Foundation</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                          <option value="Professional">Professional</option>
                        </select>
                      </div>

                      <div className="space-y-1.5 max-h-[680px] overflow-y-auto pr-1">
                        {filteredLessonMetas.map((meta) => {
                          const isCurrent = meta.id === activeLesson.id;
                          const isDone = completedLessonIds.includes(meta.id);
                          const isBookmarked = bookmarkedLessonIds.includes(meta.id);
                          return (
                            <button
                              key={meta.id}
                              type="button"
                              onClick={() => setActiveLessonId(meta.id)}
                              className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                                isCurrent
                                  ? 'bg-amber-500/15 border-amber-500/60 text-slate-100'
                                  : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[11px] font-mono">
                                <span className="text-amber-400 font-bold">
                                  Lesson {meta.lessonNumber} • {meta.estimatedMinutes}m
                                </span>
                                <div className="flex items-center gap-1.5">
                                  {isBookmarked && (
                                    <Bookmark className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                  )}
                                  {isDone && (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                  )}
                                </div>
                              </div>
                              <div className="text-xs font-bold mt-1 line-clamp-2">{meta.title}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right Content Area: Active Lesson Full Study View */}
                  <div className="lg:col-span-8 space-y-6">
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 space-y-6">
                      {/* Lesson Header & Action Controls */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800 pb-5">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                              Lesson {activeLesson.lessonNumber} of {activeChapter.lessons.length}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-sky-300">
                              {activeLesson.difficulty}
                            </span>
                            <span className="text-slate-400">
                              {activeLesson.estimatedMinutes} min study
                            </span>
                          </div>
                          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-100">
                            {activeLesson.title}
                          </h2>
                          <p className="text-sm text-slate-400">{activeLesson.subtitle}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleLessonBookmark(activeLesson.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono border flex items-center gap-1.5 transition-colors ${
                              bookmarkedLessonIds.includes(activeLesson.id)
                                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                            <span>
                              {bookmarkedLessonIds.includes(activeLesson.id)
                                ? 'Bookmarked'
                                : 'Bookmark'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleLessonComplete(activeLesson.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border flex items-center gap-1.5 transition-colors ${
                              completedLessonIds.includes(activeLesson.id)
                                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-emerald-500/40'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              {completedLessonIds.includes(activeLesson.id)
                                ? 'Completed'
                                : 'Mark Complete'}
                            </span>
                          </button>
                        </div>
                      </div>

                      {/* Learning Objectives */}
                      <div className="bg-slate-950/70 rounded-xl p-4 border border-slate-800/90">
                        <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold mb-2">
                          Engineering Learning Objectives
                        </h3>
                        <ul className="space-y-1.5 text-sm text-slate-300">
                          {activeLesson.learningObjectives.map((obj, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-emerald-400 font-mono text-xs mt-0.5">
                                {i + 1}.
                              </span>
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Theory & Engineering Callout Sections */}
                      <div className="space-y-5">
                        {activeLesson.sections.map((sec) => (
                          <div key={sec.id} className="space-y-3">
                            <h3 className="text-lg font-bold text-amber-300">{sec.heading}</h3>
                            {sec.bodyParagraphs.map((para, pIdx) => (
                              <p key={pIdx} className="text-sm sm:text-base text-slate-300 leading-relaxed">
                                {para}
                              </p>
                            ))}
                            {sec.keyBullets && sec.keyBullets.length > 0 && (
                              <ul className="list-disc list-inside text-sm text-slate-300 space-y-1.5 bg-slate-950/50 p-3.5 rounded-lg border border-slate-800/80">
                                {sec.keyBullets.map((b, bIdx) => (
                                  <li key={bIdx}>{b}</li>
                                ))}
                              </ul>
                            )}
                            {sec.engineeringCallout && (
                              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 space-y-1">
                                <div className="text-xs font-mono uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1.5">
                                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                                  <span>{sec.engineeringCallout.title}</span>
                                </div>
                                <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                                  {sec.engineeringCallout.text}
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Governing Mathematical Equations */}
                      <div className="space-y-4 pt-2">
                        <h3 className="text-sm font-mono uppercase tracking-wider text-sky-400 font-bold">
                          Mathematical Models & Governing Equations
                        </h3>
                        {activeLesson.equations.map((eq) => (
                          <div
                            key={eq.id}
                            className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className="text-sm font-bold text-slate-100">{eq.title}</h4>
                              <div className="flex items-center gap-2">
                                {eq.linkedCalculatorId && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveCalculatorId(eq.linkedCalculatorId!);
                                      setActiveSubTab('calculators');
                                    }}
                                    className="px-2.5 py-1 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-mono hover:bg-amber-500/25"
                                  >
                                    Open Chapter Calculator
                                  </button>
                                )}
                                {eq.linkedAppCalculatorFormulaId && onOpenCalculatorFormula && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onOpenCalculatorFormula(eq.linkedAppCalculatorFormulaId!)
                                    }
                                    className="px-2.5 py-1 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 text-xs font-mono hover:bg-sky-500/25"
                                  >
                                    Open System Calculator
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="py-2 px-3 bg-slate-900 rounded-lg border border-slate-800/80 overflow-x-auto">
                              <MathRenderer latex={eq.latex} block={true} />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              {eq.variables.map((v) => (
                                <div
                                  key={v.symbol}
                                  className="p-2 rounded bg-slate-900/60 border border-slate-800/60"
                                >
                                  <span className="font-mono font-bold text-amber-300">
                                    {v.name} [{v.unit}]
                                  </span>
                                  <p className="text-slate-400 mt-0.5">{v.description}</p>
                                </div>
                              ))}
                            </div>

                            <div className="text-xs text-slate-400 border-t border-slate-800/80 pt-2">
                              <span className="text-slate-200 font-semibold">Engineering Note: </span>
                              {eq.engineeringNotes}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Step-by-Step Worked Engineering Calculations */}
                      <div className="space-y-4 pt-2">
                        <h3 className="text-sm font-mono uppercase tracking-wider text-emerald-400 font-bold">
                          Step-by-Step Worked Engineering Calculations
                        </h3>
                        {activeLesson.workedCalculations.map((wc) => (
                          <div
                            key={wc.id}
                            className="p-4 sm:p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4"
                          >
                            <div>
                              <h4 className="text-base font-bold text-slate-100">{wc.title}</h4>
                              <p className="text-xs sm:text-sm text-slate-300 mt-1">{wc.scenario}</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {wc.givenParameters.map((g) => (
                                <div
                                  key={g.symbol}
                                  className="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-mono"
                                >
                                  <span className="text-sky-300 font-bold">
                                    {g.symbol} = {g.value} {g.unit}
                                  </span>{' '}
                                  <span className="text-slate-400">— {g.description}</span>
                                </div>
                              ))}
                            </div>

                            <div className="space-y-3">
                              {wc.steps.map((st) => (
                                <div
                                  key={st.stepNumber}
                                  className="p-3 rounded-lg bg-slate-900/90 border border-slate-800/90 space-y-1.5"
                                >
                                  <div className="text-xs font-bold text-amber-300">
                                    Step {st.stepNumber}: {st.label}
                                  </div>
                                  <div className="overflow-x-auto">
                                    <MathRenderer
                                      latex={`${st.formulaLatex} \\implies ${st.substitutionLatex}`}
                                    />
                                  </div>
                                  <div className="text-xs font-mono text-emerald-300 font-bold">
                                    Result: {st.result}
                                  </div>
                                  <p className="text-xs text-slate-400">{st.explanation}</p>
                                </div>
                              ))}
                            </div>

                            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs sm:text-sm">
                              <div className="font-mono font-bold text-emerald-300">
                                Final Answer: {wc.finalAnswer}
                              </div>
                              <p className="text-slate-300 mt-1">{wc.engineeringConclusion}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Linked Circuit Schematics for This Lesson */}
                      {activeLesson.diagramIds.length > 0 && (
                        <div className="space-y-4 pt-2">
                          <h3 className="text-sm font-mono uppercase tracking-wider text-amber-400 font-bold">
                            Lesson Circuit Diagrams
                          </h3>
                          {activeLesson.diagramIds.map((dId) => {
                            const diag = activeChapter.diagrams.find((d) => d.id === dId);
                            if (!diag) return null;
                            if (selectedCategoryId === 'comp-cat-12-protection-components') {
                              return (
                                <ProtectionSchematicsCard
                                  key={diag.id}
                                  diagram={diag}
                                  onOpenCalculator={(calcId) => {
                                    setActiveCalculatorId(calcId as ComponentCalculatorId);
                                    setActiveSubTab('calculators');
                                  }}
                                  onOpenWorkbench={onOpenWorkbenchPreset}
                                />
                              );
                            }
                            if (selectedCategoryId === 'comp-cat-11-electromechanical-frequency') {
                              return (
                                <ElectromechanicalSchematicsCard
                                  key={diag.id}
                                  diagram={diag}
                                  onOpenCalculator={(calcId) => {
                                    setActiveCalculatorId(calcId as ComponentCalculatorId);
                                    setActiveSubTab('calculators');
                                  }}
                                  onOpenWorkbench={onOpenWorkbenchPreset}
                                />
                              );
                            }
                            if (selectedCategoryId === 'comp-cat-10-sensors-transducers') {
                              return (
                                <SensorsSchematicsCard
                                  key={diag.id}
                                  diagram={diag}
                                  onOpenCalculator={(calcId) => {
                                    setActiveCalculatorId(calcId as ComponentCalculatorId);
                                    setActiveSubTab('calculators');
                                  }}
                                  onOpenWorkbench={onOpenWorkbenchPreset}
                                />
                              );
                            }
                            if (selectedCategoryId === 'comp-cat-08-logic-digital-ics') {
                              return (
                                <LogicSchematicsCard
                                  key={diag.id}
                                  diagram={diag}
                                  onOpenCalculator={(calcId) => {
                                    setActiveCalculatorId(calcId as ComponentCalculatorId);
                                    setActiveSubTab('calculators');
                                  }}
                                  onOpenWorkbench={onOpenWorkbenchPreset}
                                />
                              );
                            }
                            if (selectedCategoryId === 'comp-cat-09-power-management-ics') {
                              return (
                                <PowerSchematicsCard
                                  key={diag.id}
                                  diagram={diag}
                                  onOpenCalculator={(calcId) => {
                                    setActiveCalculatorId(calcId as ComponentCalculatorId);
                                    setActiveSubTab('calculators');
                                  }}
                                  onOpenWorkbench={onOpenWorkbenchPreset}
                                />
                              );
                            }
                            if (selectedCategoryId === 'comp-cat-07-op-amps') {
                              return (
                                <OpampsSchematicsCard
                                  key={diag.id}
                                  diagram={diag}
                                  onOpenCalculator={(calcId) => {
                                    setActiveCalculatorId(calcId as ComponentCalculatorId);
                                    setActiveSubTab('calculators');
                                  }}
                                  onOpenWorkbench={onOpenWorkbenchPreset}
                                />
                              );
                            }
                            if (selectedCategoryId === 'comp-cat-06-mosfets-jfets') {
                              return (
                                <MosfetsSchematicsCard
                                  key={diag.id}
                                  diagram={diag}
                                  onOpenCalculator={(calcId) => {
                                    setActiveCalculatorId(calcId as ComponentCalculatorId);
                                    setActiveSubTab('calculators');
                                  }}
                                  onOpenWorkbench={onOpenWorkbenchPreset}
                                />
                              );
                            }
                            if (selectedCategoryId === 'comp-cat-05-bjt-transistors') {
                              return (
                                <BjtSchematicsCard
                                  key={diag.id}
                                  diagram={diag}
                                  onOpenCalculator={(calcId) => {
                                    setActiveCalculatorId(calcId as ComponentCalculatorId);
                                    setActiveSubTab('calculators');
                                  }}
                                  onOpenWorkbench={onOpenWorkbenchPreset}
                                />
                              );
                            }
                            if (selectedCategoryId === 'comp-cat-04-diodes') {
                              return (
                                <DiodesSchematicsCard
                                  key={diag.id}
                                  diagram={diag}
                                  onOpenCalculator={(calcId) => {
                                    setActiveCalculatorId(calcId as ComponentCalculatorId);
                                    setActiveSubTab('calculators');
                                  }}
                                  onOpenWorkbench={onOpenWorkbenchPreset}
                                />
                              );
                            }
                            if (selectedCategoryId === 'comp-cat-03-inductors-transformers') {
                              return (
                                <InductorSchematicsCard
                                  key={diag.id}
                                  diagram={diag}
                                  onOpenCalculator={(calcId) => {
                                    setActiveCalculatorId(calcId as ComponentCalculatorId);
                                    setActiveSubTab('calculators');
                                  }}
                                  onOpenWorkbench={onOpenWorkbenchPreset}
                                />
                              );
                            }
                            return selectedCategoryId === 'comp-cat-02-capacitors' ? (
                              <CapacitorSchematicsCard
                                key={diag.id}
                                diagram={diag}
                                onOpenCalculator={(calcId) => {
                                  setActiveCalculatorId(calcId as ComponentCalculatorId);
                                  setActiveSubTab('calculators');
                                }}
                                onOpenWorkbench={onOpenWorkbenchPreset}
                              />
                            ) : (
                              <ResistorSchematicsCard
                                key={diag.id}
                                diagram={diag}
                                onOpenCalculator={(calcId) => {
                                  setActiveCalculatorId(calcId as ComponentCalculatorId);
                                  setActiveSubTab('calculators');
                                }}
                                onOpenWorkbench={onOpenWorkbenchPreset}
                              />
                            );
                          })}
                        </div>
                      )}

                      {/* Common Mistakes & Bench Measurement Tips */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-2">
                          <h4 className="text-xs font-mono uppercase tracking-wider text-rose-300 font-bold">
                            Common Engineering Mistakes
                          </h4>
                          <ul className="list-disc list-inside text-xs text-slate-300 space-y-1.5">
                            {activeLesson.commonMistakes.map((m, i) => (
                              <li key={i}>{m}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/30 space-y-2">
                          <h4 className="text-xs font-mono uppercase tracking-wider text-sky-300 font-bold">
                            Bench Measurement & Probing Tips
                          </h4>
                          <ul className="list-disc list-inside text-xs text-slate-300 space-y-1.5">
                            {activeLesson.benchMeasurementTips.map((t, i) => (
                              <li key={i}>{t}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* AI Mentor One-Click Prompts & Personal Lesson Note Adder */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
                            <Sparkles className="w-4 h-4" />
                            <span>Explore With AI Engineering Mentor</span>
                          </div>
                          {activeLesson.mentorPromptSuggestions.map((prompt, idx) => (
                            <div key={idx} className="space-y-2">
                              <p className="text-xs text-slate-300 italic">“{prompt}”</p>
                              {onOpenMentorWithPrompt && (
                                <button
                                  type="button"
                                  onClick={() => onOpenMentorWithPrompt(prompt)}
                                  className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono flex items-center gap-1.5"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  <span>Ask AI Mentor Now</span>
                                </button>
                              )}
                            </div>
                          ))}
                        </div>

                        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                          <div className="text-xs font-mono uppercase tracking-wider text-sky-400 font-bold">
                            Add Personal Engineering Note for Lesson {activeLesson.lessonNumber}
                          </div>
                          <input
                            type="text"
                            value={noteTitleDraft}
                            onChange={(e) => setNoteTitleDraft(e.target.value)}
                            aria-label="Note title (optional)"
                            placeholder="Optional note title..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                          />
                          <textarea
                            rows={2}
                            value={noteContentDraft}
                            onChange={(e) => setNoteContentDraft(e.target.value)}
                            aria-label="Calculation notes"
                            placeholder="Write calculation notes, part numbers, or bench observations..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddNote(activeLesson.id, activeLesson.title)}
                            className="px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-xs font-mono flex items-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Save Note to Component Library</span>
                          </button>
                        </div>
                      </div>

                      {/* Previous / Next Lesson Footer Navigation */}
                      <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                        {activeLesson.lessonNumber > 1 ? (
                          <button
                            type="button"
                            onClick={() => {
                              const prev =
                                activeChapter.lessons[activeLesson.lessonNumber - 2];
                              if (prev) setActiveLessonId(prev.id);
                            }}
                            className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs font-mono text-slate-200 flex items-center gap-2"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            <span>Previous Lesson ({activeLesson.lessonNumber - 1})</span>
                          </button>
                        ) : (
                          <div />
                        )}

                        {activeLesson.nextLessonId && (
                          <button
                            type="button"
                            onClick={() => setActiveLessonId(activeLesson.nextLessonId!)}
                            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono flex items-center gap-2"
                          >
                            <span>Next Lesson ({activeLesson.lessonNumber + 1})</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* SUB-TAB 2: APPLICATION ENGINEERING CATALOGUE                 */}
              {/* ============================================================ */}
              {activeSubTab === 'applications' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-100">
                        Complete {selectedCategoryMeta.shortTitle} Application Catalogue (
                        {activeChapter.applicationCatalogue.length} Circuit Roles)
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1">
                        Every application includes what the component does, circuit mechanism, governing formula,
                        typical values, selection rules, and what happens if the component is removed, oversized, or undersized.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={appSearchQuery}
                          onChange={(e) => setAppSearchQuery(e.target.value)}
                          aria-label="Search circuit applications"
                          placeholder={`Search ${activeChapter.applicationCatalogue.length} circuit applications...`}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100"
                        />
                      </div>
                      <select
                        value={appDomainFilter}
                        onChange={(e) => setAppDomainFilter(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-200"
                      >
                        <option value="ALL">
                          All Engineering Domains ({activeChapter.applicationCatalogue.length})
                        </option>
                        {applicationDomains.map((dom) => (
                          <option key={dom} value={dom}>
                            {dom}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredApplications.map((app) => (
                      <div
                        key={app.id}
                        className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 space-y-3 flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="text-amber-400 uppercase">{app.domain}</span>
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-sky-300">
                              {app.deviceClassification}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-slate-100">{app.title}</h3>
                          <p className="text-xs text-slate-300">{app.circuitRole}</p>

                          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 overflow-x-auto">
                            <MathRenderer latex={app.governingEquationLatex} />
                          </div>

                          <div className="text-xs font-mono text-emerald-300">
                            Typical Values: <span className="text-slate-200">{app.typicalValues}</span>
                          </div>

                          <ul className="list-disc list-inside text-xs text-slate-400 space-y-1">
                            {app.selectionCriteria.map((sc, idx) => (
                              <li key={idx}>{sc}</li>
                            ))}
                          </ul>

                          <div className="text-xs text-rose-300/90 bg-rose-500/10 border border-rose-500/20 p-2 rounded">
                            <span className="font-bold">Failure / Omission / Sizing Impact: </span>
                            {app.failureIfMisdesigned}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-800/80 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveLessonId(app.linkedLessonId);
                              setActiveSubTab('lessons');
                            }}
                            className="text-xs font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1"
                          >
                            <span>Study in Lesson</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* SUB-TAB 3: INTERACTIVE CALCULATORS                           */}
              {/* ============================================================ */}
              {activeSubTab === 'calculators' &&
                (selectedCategoryId === 'comp-cat-12-protection-components' ? (
                  <ProtectionInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ) : selectedCategoryId === 'comp-cat-11-electromechanical-frequency' ? (
                  <ElectromechanicalInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ) : selectedCategoryId === 'comp-cat-10-sensors-transducers' ? (
                  <SensorsInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ) : selectedCategoryId === 'comp-cat-08-logic-digital-ics' ? (
                  <LogicInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ) : selectedCategoryId === 'comp-cat-09-power-management-ics' ? (
                  <PowerInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ) : selectedCategoryId === 'comp-cat-07-op-amps' ? (
                  <OpampsInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ) : selectedCategoryId === 'comp-cat-06-mosfets-jfets' ? (
                  <MosfetsInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ) : selectedCategoryId === 'comp-cat-05-bjt-transistors' ? (
                  <BjtInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ) : selectedCategoryId === 'comp-cat-04-diodes' ? (
                  <DiodesInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ) : selectedCategoryId === 'comp-cat-03-inductors-transformers' ? (
                  <InductorInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ) : selectedCategoryId === 'comp-cat-02-capacitors' ? (
                  <CapacitorInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ) : (
                  <ResistorInteractiveCalculators
                    calculatorsMeta={activeChapter.calculators}
                    activeCalculatorId={activeCalculatorId}
                    onSelectCalculator={setActiveCalculatorId}
                  />
                ))}

              {/* ============================================================ */}
              {/* SUB-TAB 4: CIRCUIT DIAGRAMS                                  */}
              {/* ============================================================ */}
              {activeSubTab === 'diagrams' && (
                <div className="space-y-6">
                  {activeChapter.diagrams.map((diag) =>
                    selectedCategoryId === 'comp-cat-12-protection-components' ? (
                      <ProtectionSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ) : selectedCategoryId === 'comp-cat-11-electromechanical-frequency' ? (
                      <ElectromechanicalSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ) : selectedCategoryId === 'comp-cat-10-sensors-transducers' ? (
                      <SensorsSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ) : selectedCategoryId === 'comp-cat-08-logic-digital-ics' ? (
                      <LogicSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ) : selectedCategoryId === 'comp-cat-09-power-management-ics' ? (
                      <PowerSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ) : selectedCategoryId === 'comp-cat-07-op-amps' ? (
                      <OpampsSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ) : selectedCategoryId === 'comp-cat-06-mosfets-jfets' ? (
                      <MosfetsSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ) : selectedCategoryId === 'comp-cat-05-bjt-transistors' ? (
                      <BjtSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ) : selectedCategoryId === 'comp-cat-04-diodes' ? (
                      <DiodesSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ) : selectedCategoryId === 'comp-cat-03-inductors-transformers' ? (
                      <InductorSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ) : selectedCategoryId === 'comp-cat-02-capacitors' ? (
                      <CapacitorSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ) : (
                      <ResistorSchematicsCard
                        key={diag.id}
                        diagram={diag}
                        onOpenCalculator={(calcId) => {
                          setActiveCalculatorId(calcId as ComponentCalculatorId);
                          setActiveSubTab('calculators');
                        }}
                        onOpenWorkbench={onOpenWorkbenchPreset}
                      />
                    ),
                  )}
                </div>
              )}

              {/* ============================================================ */}
              {/* SUB-TAB 5: TECHNOLOGY COMPARISON MATRIX                      */}
              {/* ============================================================ */}
              {activeSubTab === 'technologies' && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 sm:p-6 space-y-4 overflow-x-auto">
                  <div>
                    <h2 className="text-xl font-bold text-slate-100">
                      {selectedCategoryMeta.shortTitle} Technology Comparison Matrix (
                      {activeChapter.technologyComparisonTable.length} Families)
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">
                      Side-by-side comparison of tolerance, temperature stability, voltage/power rating,
                      ESR/noise, pulse capability, parasitic inductance, and application boundaries.
                    </p>
                  </div>

                  <table className="w-full text-xs text-left border-collapse min-w-[960px]">
                    <thead>
                      <tr className="border-b border-slate-700 text-amber-300 font-mono uppercase bg-slate-950/80">
                        <th className="p-2.5">Technology</th>
                        <th className="p-2.5">Classification</th>
                        <th className="p-2.5">Tolerance</th>
                        <th className="p-2.5">Temp Stability</th>
                        <th className="p-2.5">Cap / Power Range</th>
                        <th className="p-2.5">ESR / Pulse</th>
                        <th className="p-2.5">Primary Applications & Limitations</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeChapter.technologyComparisonTable.map((row) => (
                        <tr
                          key={row.technologyName}
                          className="border-b border-slate-800/80 hover:bg-slate-950/40 text-slate-200 align-top"
                        >
                          <td className="p-2.5 font-bold text-slate-100">{row.technologyName}</td>
                          <td className="p-2.5 font-mono text-sky-300">{row.classification}</td>
                          <td className="p-2.5 font-mono">{row.typicalTolerance}</td>
                          <td className="p-2.5 font-mono text-emerald-300">{row.tcrRangePpm}</td>
                          <td className="p-2.5 font-mono">{row.powerRatingRange}</td>
                          <td className="p-2.5">
                            <div>ESR/Noise: {row.noisePerformance}</div>
                            <div className="text-slate-400">Pulse: {row.pulseHandling}</div>
                          </td>
                          <td className="p-2.5">
                            <div className="text-slate-200">{row.primaryApplications}</div>
                            <div className="text-rose-300/80 mt-0.5">Limit: {row.limitations}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* ============================================================ */}
              {/* SUB-TAB 6: DATASHEET PARAMETERS, FAILURE MODES & TROUBLESHOOT */}
              {/* ============================================================ */}
              {activeSubTab === 'datasheet-failure' && (
                <div className="space-y-6">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
                    <h2 className="text-xl font-bold text-slate-100">
                      Datasheet Parameters Explained ({activeChapter.datasheetParameters.length} Specs)
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeChapter.datasheetParameters.map((dp) => (
                        <div
                          key={dp.id}
                          className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-amber-300">{dp.parameterName}</h3>
                            <span className="text-xs font-mono text-sky-300">{dp.typicalUnits}</span>
                          </div>
                          <p className="text-xs text-slate-300">{dp.physicalMeaning}</p>
                          <p className="text-xs text-slate-400">
                            <strong className="text-slate-200">Design Impact:</strong> {dp.designImpact}
                          </p>
                          <p className="text-xs text-emerald-300/90 font-mono">
                            Bench Check: {dp.howToVerifyOnBench}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
                    <h2 className="text-xl font-bold text-slate-100">
                      Physical Failure Modes & Root-Cause Analysis
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeChapter.failureModes.map((fm) => (
                        <div
                          key={fm.id}
                          className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
                        >
                          <h3 className="text-sm font-bold text-rose-300">{fm.failureTitle}</h3>
                          <p className="text-xs text-slate-300">
                            <strong>Symptom:</strong> {fm.symptomOnBoard}
                          </p>
                          <p className="text-xs text-slate-400">
                            <strong>Physics:</strong> {fm.rootCausePhysics}
                          </p>
                          <div className="text-xs text-emerald-300 bg-emerald-500/10 p-2 rounded border border-emerald-500/20">
                            <strong>Prevention Rule:</strong> {fm.preventionDesignRule}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
                    <h2 className="text-xl font-bold text-slate-100">
                      Bench Troubleshooting & Instrument Diagnostic Procedures
                    </h2>
                    <div className="space-y-3">
                      {activeChapter.troubleshootingGuide.map((tr) => (
                        <div
                          key={tr.id}
                          className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
                        >
                          <div className="text-sm font-bold text-amber-300">{tr.scenario}</div>
                          <div className="text-xs font-mono text-sky-300">
                            Observed: {tr.observedMeasurement} | Suspected: {tr.suspectedFault}
                          </div>
                          <div className="text-xs text-emerald-300">
                            <strong>Corrective Action:</strong> {tr.correctiveAction}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* SUB-TAB 7: PRACTICAL HARDWARE PROJECTS                       */}
              {/* ============================================================ */}
              {activeSubTab === 'projects' && (
                <div className="space-y-6">
                  {activeChapter.practicalProjects.map((proj) => (
                    <div
                      key={proj.id}
                      className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                        <div>
                          <span className="text-xs font-mono text-amber-400 uppercase">
                            Hands-On Hardware Build #{proj.projectNumber} • {proj.difficulty} • {proj.estimatedMinutes} min
                          </span>
                          <h3 className="text-lg font-bold text-slate-100 mt-0.5">{proj.title}</h3>
                        </div>
                      </div>

                      <p className="text-sm text-slate-300">{proj.objective}</p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800">
                          <h4 className="text-xs font-mono uppercase text-sky-400 mb-2">
                            Bill of Materials (BOM)
                          </h4>
                          <ul className="text-xs text-slate-300 space-y-1">
                            {proj.billOfMaterials.map((bom, i) => (
                              <li key={i} className="flex justify-between gap-2 border-b border-slate-800/50 pb-1">
                                <span>{bom.item} ({bom.spec})</span>
                                <span className="font-mono text-amber-300 font-bold">×{bom.quantity}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800">
                          <h4 className="text-xs font-mono uppercase text-emerald-400 mb-2">
                            Design Calculations
                          </h4>
                          <ul className="list-disc list-inside text-xs font-mono text-slate-300 space-y-1">
                            {proj.designCalculations.map((dc, i) => (
                              <li key={i}>{dc}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800">
                        <h4 className="text-xs font-mono uppercase text-amber-400 mb-2">
                          Bench Verification Measurements
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {proj.testAndVerificationMeasurements.map((m, i) => (
                            <div key={i} className="p-2 rounded bg-slate-900 border border-slate-800 text-xs">
                              <div className="font-semibold text-slate-200">{m.measurement}</div>
                              <div className="font-mono text-emerald-300 mt-0.5">
                                Expected: {m.expectedRange} ({m.meterSetup})
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ============================================================ */}
              {/* SUB-TAB 8: 16-QUESTION SELF-CHECK QUIZ                       */}
              {/* ============================================================ */}
              {activeSubTab === 'quiz' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
                    <h2 className="text-xl font-bold text-slate-100">
                      {selectedCategoryMeta.shortTitle} Engineering Verification Quiz (
                      {activeChapter.quizBank.length} Questions)
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">
                      Test your mastery of governing equations, non-ideal parasitics, voltage/thermal derating,
                      application selection, and bench diagnostic methodology.
                    </p>
                  </div>

                  {activeChapter.quizBank.map((q, qIdx) => {
                    const selectedOpt = quizAnswers[q.id];
                    const isSubmitted = quizSubmitted[q.id];
                    const isCorrect = selectedOpt === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-slate-800 bg-slate-900/75 p-5 space-y-3"
                      >
                        <div className="text-xs font-mono text-amber-400">
                          Question {qIdx + 1} of {activeChapter.quizBank.length}
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-100">
                          {q.question}
                        </h3>

                        <div className="space-y-2">
                          {q.options.map((optText, oIdx) => {
                            const isPicked = selectedOpt === oIdx;
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => {
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                                  setQuizSubmitted((prev) => ({ ...prev, [q.id]: true }));
                                }}
                                className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm transition-all ${
                                  isSubmitted && oIdx === q.correctIndex
                                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-semibold'
                                    : isSubmitted && isPicked && oIdx !== q.correctIndex
                                    ? 'bg-rose-500/20 border-rose-500 text-rose-200'
                                    : isPicked
                                    ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                                    : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                                }`}
                              >
                                <span className="font-mono font-bold mr-2">
                                  {String.fromCharCode(65 + oIdx)}.
                                </span>
                                {optText}
                              </button>
                            );
                          })}
                        </div>

                        {isSubmitted && (
                          <div
                            className={`p-3.5 rounded-lg border text-xs sm:text-sm ${
                              isCorrect
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                                : 'bg-amber-500/10 border-amber-500/30 text-amber-100'
                            }`}
                          >
                            <div className="font-bold font-mono uppercase mb-1">
                              {isCorrect ? 'Correct!' : 'Engineering Explanation:'}
                            </div>
                            <p>{q.explanation}</p>
                            {q.formulaReferenceLatex && (
                              <div className="mt-2 pt-2 border-t border-slate-800/60 overflow-x-auto">
                                <MathRenderer latex={q.formulaReferenceLatex} />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ============================================================ */}
              {/* SUB-TAB 9: CANONICAL 19-SECTION ARCHITECTURAL MAP            */}
              {/* ============================================================ */}
              {activeSubTab === 'sections-19' && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-100">
                      Canonical 19-Section Component Chapter Map
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">
                      Every chapter in the Component Engineering Library follows this standardized 19-section syllabus.
                      Click any mapped lesson pill to jump directly to that lesson.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activeChapter.canonical19Sections.map((sec) => (
                      <div
                        key={sec.sectionNumber}
                        className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
                      >
                        <div className="text-sm font-bold text-amber-300">{sec.canonicalTitle}</div>
                        <p className="text-xs text-slate-300">{sec.summary}</p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {sec.coveredInLessonIds.map((lId) => {
                            const lMeta = COMPONENT_LIBRARY_LESSON_INDEX.find((m) => m.id === lId);
                            if (!lMeta) return null;
                            return (
                              <button
                                key={lId}
                                type="button"
                                onClick={() => jumpToLessonWithCategory(lId)}
                                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-mono text-sky-300 border border-slate-700"
                              >
                                L{lMeta.lessonNumber}: {lMeta.title.slice(0, 28)}...
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* SUB-TAB 10: BOOKMARKS & PERSONAL NOTES                       */}
              {/* ============================================================ */}
              {activeSubTab === 'bookmarks-notes' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Bookmarked Lessons */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
                    <h3 className="text-base font-bold text-amber-300 flex items-center gap-2">
                      <Bookmark className="w-4 h-4" />
                      <span>Bookmarked Component Lessons ({bookmarkedLessonIds.length})</span>
                    </h3>
                    {bookmarkedLessonIds.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        No component lessons bookmarked yet. Click “Bookmark” inside any lesson to save it here.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {bookmarkedLessonIds.map((bId) => {
                          const meta = COMPONENT_LIBRARY_LESSON_INDEX.find((l) => l.id === bId);
                          if (!meta) return null;
                          return (
                            <div
                              key={bId}
                              className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
                            >
                              <div>
                                <div className="text-xs font-mono text-amber-400">
                                  Lesson {meta.lessonNumber}
                                </div>
                                <div className="text-xs font-bold text-slate-100">{meta.title}</div>
                              </div>
                              <button
                                type="button"
                                onClick={() => jumpToLessonWithCategory(meta.id)}
                                className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 text-xs font-mono"
                              >
                                Open
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Personal Notes */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
                    <h3 className="text-base font-bold text-sky-300 flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      <span>Saved Component Engineering Notes ({personalNotes.length})</span>
                    </h3>
                    {personalNotes.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        No personal notes saved yet. Use the Note box at the bottom of any lesson to save formulas,
                        datasheet values, or bench results.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {personalNotes.map((note) => (
                          <div
                            key={note.id}
                            className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-100">{note.title}</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteNote(note.id)}
                                className="text-slate-500 hover:text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-xs text-slate-300 whitespace-pre-wrap">{note.content}</p>
                            <div className="flex items-center justify-between pt-1">
                              <button
                                type="button"
                                onClick={() => jumpToLessonWithCategory(note.lessonId)}
                                className="text-[11px] font-mono text-amber-400 hover:underline"
                              >
                                Go to Lesson
                              </button>
                              {onOpenMentorWithPrompt && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenMentorWithPrompt(
                                      `Review my component engineering note "${note.title}": ${note.content}`,
                                    )
                                  }
                                  className="text-[11px] font-mono text-sky-400 hover:underline flex items-center gap-1"
                                >
                                  <Zap className="w-3 h-3" /> Ask Mentor
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
export default ComponentLibrarySection;
