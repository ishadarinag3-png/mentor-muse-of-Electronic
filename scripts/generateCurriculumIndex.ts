/**
 * generateCurriculumIndex.ts
 *
 * Regenerates the canonical hierarchy literals inside
 * src/lib/curriculum/curriculumIndex.ts (the lightweight app-shell index)
 * from the single source of truth: CANONICAL_LEVELS / CANONICAL_MODULES /
 * CANONICAL_CHAPTERS / CANONICAL_TOPICS in curriculumRegistry.ts, plus the
 * per-lesson `level` / `moduleId` fields of CURRICULUM_LESSON_INDEX from
 * CurriculumRegistry.getLessonHierarchy().
 *
 * Why a generator instead of runtime derivation: curriculumIndex.ts is the
 * zero-heavy-payload shell index (it must not import curriculumData or the
 * registry, which pull in all 85 lesson bodies). The literals therefore have
 * to live in the file as data — this script keeps that data provably in sync
 * with the registry so the two can never drift apart again.
 *
 * Usage: npx tsx scripts/generateCurriculumIndex.ts
 * Safe to re-run: it is a no-op when the index is already in sync.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CANONICAL_LEVELS,
  CANONICAL_MODULES,
  CANONICAL_CHAPTERS,
  CANONICAL_TOPICS,
  CurriculumRegistry,
} from '../src/lib/curriculum/curriculumRegistry';

const INDEX_PATH = join(
  dirname(fileURLToPath(import.meta.url)),
  '../src/lib/curriculum/curriculumIndex.ts'
);

function replaceConstLine(source: string, name: string, json: string): string {
  const re = new RegExp(`^(export const ${name}\\b[^=]*= ).*$`, 'm');
  if (!re.test(source)) {
    throw new Error(`Could not find "export const ${name}" line in curriculumIndex.ts`);
  }
  return source.replace(re, `$1${json};`);
}

function extractConstJson(source: string, name: string): unknown {
  const re = new RegExp(`^export const ${name}\\b[^=]*= (.*);$`, 'm');
  const m = source.match(re);
  if (!m) throw new Error(`Could not extract ${name} from curriculumIndex.ts`);
  return JSON.parse(m[1]);
}

function main(): void {
  let source = readFileSync(INDEX_PATH, 'utf8');
  const changes: string[] = [];

  // 1. Canonical hierarchy constants — copied verbatim from the registry.
  const canonicalConsts: Array<[string, unknown]> = [
    ['CANONICAL_LEVELS_INDEX', CANONICAL_LEVELS],
    ['CANONICAL_MODULES_INDEX', CANONICAL_MODULES],
    ['CANONICAL_CHAPTERS_INDEX', CANONICAL_CHAPTERS],
    ['CANONICAL_TOPICS_INDEX', CANONICAL_TOPICS],
  ];
  for (const [name, value] of canonicalConsts) {
    const before = JSON.stringify(extractConstJson(source, name));
    const after = JSON.stringify(value);
    if (before !== after) {
      source = replaceConstLine(source, name, after);
      changes.push(`${name}: regenerated from curriculumRegistry canonical data`);
    }
  }

  // 2. CURRICULUM_LESSON_INDEX — align each item's level / moduleId with the
  //    registry hierarchy (all other fields are display metadata owned by
  //    the index and are preserved untouched, as is item order).
  const lessonIndex = extractConstJson(source, 'CURRICULUM_LESSON_INDEX') as Array<{
    id: string;
    level: string;
    moduleId?: string;
    [key: string]: unknown;
  }>;
  let patched = 0;
  for (const item of lessonIndex) {
    const h = CurriculumRegistry.getLessonHierarchy(item.id);
    if (!h.level || !h.module) {
      throw new Error(`Registry hierarchy incomplete for lesson ${item.id}`);
    }
    if (item.level !== h.level.id || item.moduleId !== h.module.id) {
      item.level = h.level.id;
      item.moduleId = h.module.id;
      patched++;
    }
  }
  if (patched > 0) {
    source = replaceConstLine(source, 'CURRICULUM_LESSON_INDEX', JSON.stringify(lessonIndex));
    changes.push(`CURRICULUM_LESSON_INDEX: level/moduleId aligned for ${patched} lessons`);
  }

  if (changes.length === 0) {
    console.log('curriculumIndex.ts is already in sync with the registry. No changes.');
    return;
  }
  writeFileSync(INDEX_PATH, source, 'utf8');
  console.log('curriculumIndex.ts regenerated:');
  changes.forEach(c => console.log(' -', c));
}

main();
