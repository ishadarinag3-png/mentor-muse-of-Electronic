// src/lib/syllabus/syllabusRegistry.ts
// Central Registry and Query Engine for the Complete 26-Folder Electronics Syllabus

import { 
  SyllabusFolder, 
  SyllabusLessonNode, 
  SyllabusSearchResult, 
  SyllabusLevel,
  SyllabusTopic,
  SyllabusChapter,
  SyllabusModule,
  SyllabusTopicNavigationItem,
  SyllabusLessonContext
} from './types';

export type { SyllabusSearchResult, SyllabusTopicNavigationItem, SyllabusLessonContext };
import { FOLDERS_01_TO_05 } from './data/folders01to05';
import { FOLDERS_06_TO_10 } from './data/folders06to10';
import { FOLDERS_11_TO_16 } from './data/folders11to16';
import { FOLDERS_17_TO_21 } from './data/folders17to21';
import { FOLDERS_22_TO_26 } from './data/folders22to26';
import {
  getFolder01Stage0Modules,
  getFolder02Stage0Modules,
  getFolder03Stage0Modules,
  getFolder17Stage0Modules,
  getFolder26Stage0Modules
} from './stage0SyllabusAdapter';

const RAW_SYLLABUS_FOLDERS: SyllabusFolder[] = [
  ...FOLDERS_01_TO_05,
  ...FOLDERS_06_TO_10,
  ...FOLDERS_11_TO_16,
  ...FOLDERS_17_TO_21,
  ...FOLDERS_22_TO_26
];

export const ALL_SYLLABUS_FOLDERS: SyllabusFolder[] = RAW_SYLLABUS_FOLDERS.map(folder => {
  if (folder.id === 'folder-01-foundations') {
    return { ...folder, modules: [...folder.modules, ...getFolder01Stage0Modules()] };
  }
  if (folder.id === 'folder-02-basic-components') {
    return { ...folder, modules: [...folder.modules, ...getFolder02Stage0Modules()] };
  }
  if (folder.id === 'folder-03-circuit-analysis') {
    return { ...folder, modules: [...folder.modules, ...getFolder03Stage0Modules()] };
  }
  if (folder.id === 'folder-17-instrumentation-measurement') {
    return { ...folder, modules: [...folder.modules, ...getFolder17Stage0Modules()] };
  }
  if (folder.id === 'folder-26-lab-manuals-workbenches') {
    return { ...folder, modules: [...folder.modules, ...getFolder26Stage0Modules()] };
  }
  return folder;
});


/**
 * Total folder count verification
 */
export function getSyllabusFoldersCount(): number {
  return ALL_SYLLABUS_FOLDERS.length;
}

/**
 * Retrieve a single folder by ID
 */
export function getSyllabusFolderById(folderId: string): SyllabusFolder | undefined {
  return ALL_SYLLABUS_FOLDERS.find(f => f.id === folderId || f.folderCode === folderId);
}

/**
 * Retrieve all lessons across all 26 folders in chronological sequence
 */
export function getAllSyllabusLessons(): SyllabusLessonNode[] {
  const lessons: SyllabusLessonNode[] = [];
  for (const folder of ALL_SYLLABUS_FOLDERS) {
    for (const mod of folder.modules) {
      for (const chap of mod.chapters) {
        for (const topic of chap.topics) {
          lessons.push(...topic.lessons);
        }
      }
    }
  }
  return lessons;
}

/**
 * Retrieve a specific lesson by unique ID
 */
export function getSyllabusLessonById(lessonId: string): SyllabusLessonNode | undefined {
  for (const folder of ALL_SYLLABUS_FOLDERS) {
    for (const mod of folder.modules) {
      for (const chap of mod.chapters) {
        for (const topic of chap.topics) {
          const match = topic.lessons.find(l => l.id === lessonId);
          if (match) return match;
        }
      }
    }
  }
  return undefined;
}

/**
 * Global fast search across titles, descriptions, components, formulas, Punjabi terms, and lessons
 */
export function searchSyllabus(query: string): SyllabusSearchResult[] {
  if (!query || query.trim().length === 0) return [];
  const q = query.toLowerCase().trim();
  const results: SyllabusSearchResult[] = [];

  for (const folder of ALL_SYLLABUS_FOLDERS) {
    // 1. Match Folder
    if (
      folder.title.toLowerCase().includes(q) || 
      folder.description.toLowerCase().includes(q) ||
      folder.folderCode.includes(q)
    ) {
      results.push({
        type: 'folder',
        id: folder.id,
        folderId: folder.id,
        folderCode: folder.folderCode,
        title: `${folder.folderCode} ${folder.title}`,
        subtitle: `${folder.level} • ${folder.estimatedHours}h`,
        snippet: folder.description
      });
    }

    // 2. Match Related Components
    for (const comp of folder.relatedComponents) {
      if (comp.toLowerCase().includes(q)) {
        results.push({
          type: 'component',
          id: `${folder.id}-comp-${comp}`,
          folderId: folder.id,
          folderCode: folder.folderCode,
          title: `Component: ${comp}`,
          subtitle: `Folder ${folder.folderCode}: ${folder.title}`,
          snippet: `Part of ${folder.title} component bill of materials`
        });
      }
    }

    // 3. Match Projects & Labs
    for (const proj of folder.projects) {
      if (proj.title.toLowerCase().includes(q) || proj.description.toLowerCase().includes(q)) {
        results.push({
          type: 'project',
          id: proj.id,
          folderId: folder.id,
          folderCode: folder.folderCode,
          title: `Project: ${proj.title}`,
          subtitle: `Folder ${folder.folderCode} • ${proj.level}`,
          snippet: proj.description
        });
      }
    }

    for (const lab of folder.labs) {
      if (lab.title.toLowerCase().includes(q) || lab.objective.toLowerCase().includes(q)) {
        results.push({
          type: 'lab',
          id: lab.id,
          folderId: folder.id,
          folderCode: folder.folderCode,
          title: `Lab: ${lab.title}`,
          subtitle: `Folder ${folder.folderCode}`,
          snippet: lab.objective
        });
      }
    }

    // 4. Match Modules, Chapters, Topics, Lessons
    for (const mod of folder.modules) {
      for (const chap of mod.chapters) {
        for (const topic of chap.topics) {
          for (const lesson of topic.lessons) {
            const matchesTitle = lesson.title.toLowerCase().includes(q);
            const matchesDesc = lesson.shortDescription.toLowerCase().includes(q);
            const matchesPunjabi = lesson.punjabiGuide ? (
              lesson.punjabiGuide.punjabiText.toLowerCase().includes(q) || 
              lesson.punjabiGuide.technicalTerm.toLowerCase().includes(q)
            ) : false;
            const matchesIntuition = lesson.physicalIntuition ? lesson.physicalIntuition.toLowerCase().includes(q) : false;

            if (matchesTitle || matchesDesc || matchesPunjabi || matchesIntuition) {
              results.push({
                type: 'lesson',
                id: lesson.id,
                folderId: folder.id,
                folderCode: folder.folderCode,
                targetLessonId: lesson.id,
                title: lesson.title,
                subtitle: `Folder ${folder.folderCode} • ${topic.title}`,
                snippet: matchesTitle ? lesson.shortDescription : (matchesPunjabi && lesson.punjabiGuide ? lesson.punjabiGuide.technicalTerm : (lesson.physicalIntuition ? lesson.physicalIntuition.slice(0, 120) + '...' : lesson.shortDescription)),
                status: lesson.status
              });
            }
          }
        }
      }
    }
  }

  return results.slice(0, 30);
}

/**
 * Filter folders by Level (1 to 6)
 */
export function getFoldersByLevel(levelNumber: number): SyllabusFolder[] {
  return ALL_SYLLABUS_FOLDERS.filter(f => f.levelNumber === levelNumber);
}

/**
 * Aggregate summary statistics
 */
export interface SyllabusSummaryStats {
  totalFolders: number;
  totalModules: number;
  totalChapters: number;
  totalTopics: number;
  totalLessons: number;
  totalLabs: number;
  totalProjects: number;
  totalEstimatedHours: number;
  verifiedBooksReferenced: number;
}

export function getSyllabusSummaryStats(): SyllabusSummaryStats {
  let totalModules = 0;
  let totalChapters = 0;
  let totalTopics = 0;
  let totalLessons = 0;
  let totalLabs = 0;
  let totalProjects = 0;
  let totalEstimatedHours = 0;
  const bookSet = new Set<string>();

  for (const folder of ALL_SYLLABUS_FOLDERS) {
    totalEstimatedHours += folder.estimatedHours;
    totalLabs += folder.labs.length;
    totalProjects += folder.projects.length;

    for (const b of folder.relatedBooks) {
      bookSet.add(b.bookId);
    }

    for (const mod of folder.modules) {
      totalModules++;
      for (const chap of mod.chapters) {
        totalChapters++;
        for (const top of chap.topics) {
          totalTopics++;
          totalLessons += top.lessons.length;
        }
      }
    }
  }

  return {
    totalFolders: ALL_SYLLABUS_FOLDERS.length,
    totalModules,
    totalChapters,
    totalTopics,
    totalLessons,
    totalLabs,
    totalProjects,
    totalEstimatedHours,
    verifiedBooksReferenced: bookSet.size
  };
}

/**
 * Build a flat chronological sequence of all Topics across all 26 folders.
 * Provides deterministic continuous learning navigation (previousTopic / nextTopic).
 */
export function getAllSyllabusTopicsChronological(): SyllabusTopicNavigationItem[] {
  const list: SyllabusTopicNavigationItem[] = [];
  
  for (const folder of ALL_SYLLABUS_FOLDERS) {
    for (const mod of folder.modules) {
      for (const chap of mod.chapters) {
        for (const topic of chap.topics) {
          list.push({
            topic,
            chapter: chap,
            module: mod,
            folder,
            firstLesson: topic.lessons.length > 0 ? topic.lessons[0] : undefined,
            globalIndex: list.length,
            totalTopics: 0 // Will populate after complete collection
          });
        }
      }
    }
  }

  const total = list.length;
  for (let i = 0; i < total; i++) {
    list[i].totalTopics = total;
    if (i > 0) {
      list[i].topic.previousTopicId = list[i - 1].topic.id;
    }
    if (i < total - 1) {
      list[i].topic.nextTopicId = list[i + 1].topic.id;
    }
  }

  return list;
}

/**
 * Retrieve topic navigation item by Topic ID or global 0-based page index.
 */
export function getTopicNavigationByIndex(index: number): SyllabusTopicNavigationItem | undefined {
  const all = getAllSyllabusTopicsChronological();
  if (index < 0 || index >= all.length) return undefined;
  return all[index];
}

export function getTopicNavigationByTopicId(topicId: string): SyllabusTopicNavigationItem | undefined {
  const all = getAllSyllabusTopicsChronological();
  return all.find(item => item.topic.id === topicId);
}

// Cached flat context list and O(1) ID lookup map to prevent re-building and re-mutating on every lookup
let _cachedContexts: SyllabusLessonContext[] | null = null;
let _cachedContextMap: Map<string, SyllabusLessonContext> | null = null;

export function invalidateSyllabusContextCache(): void {
  _cachedContexts = null;
  _cachedContextMap = null;
}

/**
 * Build a flat chronological sequence of all published lessons across all 26 folders.
 * Computes deterministic parent context, previousLesson, nextLesson, and global index.
 * Cached in memory for high-performance retrieval.
 */
export function getAllSyllabusLessonContexts(): SyllabusLessonContext[] {
  if (_cachedContexts) {
    return _cachedContexts;
  }

  const contexts: SyllabusLessonContext[] = [];
  const map = new Map<string, SyllabusLessonContext>();

  for (const folder of ALL_SYLLABUS_FOLDERS) {
    for (const mod of folder.modules) {
      for (const chap of mod.chapters) {
        for (const topic of chap.topics) {
          for (const lesson of topic.lessons) {
            contexts.push({
              lesson,
              topic,
              chapter: chap,
              module: mod,
              folder,
              globalIndex: contexts.length,
              totalLessons: 0
            });
          }
        }
      }
    }
  }

  const total = contexts.length;
  for (let i = 0; i < total; i++) {
    contexts[i].totalLessons = total;
    if (i > 0) {
      contexts[i].previousLesson = contexts[i - 1].lesson;
      contexts[i].lesson.previousLessonId = contexts[i - 1].lesson.id;
    }
    if (i < total - 1) {
      contexts[i].nextLesson = contexts[i + 1].lesson;
      contexts[i].lesson.nextLessonId = contexts[i + 1].lesson.id;
    }
    contexts[i].lesson.parentTopicId = contexts[i].topic.id;
    map.set(contexts[i].lesson.id, contexts[i]);
  }

  _cachedContexts = contexts;
  _cachedContextMap = map;
  return contexts;
}

/**
 * Find full Lesson Context by Lesson ID with deterministic sequential navigation.
 * Uses cached O(1) Map lookup.
 */
export function getLessonContextById(lessonId: string): SyllabusLessonContext | undefined {
  if (!_cachedContextMap) {
    getAllSyllabusLessonContexts();
  }
  return _cachedContextMap?.get(lessonId);
}


