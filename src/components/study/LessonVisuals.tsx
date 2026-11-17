import React from 'react';
import { Camera, PenTool, Cog } from 'lucide-react';
import type { CurriculumLesson, LessonVisual, LessonVisualPlacement } from '../../lib/curriculum/types';
import { LESSON_DIAGRAM_COMPONENTS } from './diagrams';

/**
 * Visual-First reader blocks (docs/VISUAL-FIRST-TEACHING-STANDARD.md).
 * One shared renderer for every chapter: it reads `lesson.visuals` and shows
 * the visuals assigned to a placement. Photos always print their Commons
 * credit + license under the image; diagrams are original SVGs resolved
 * through the diagram registry.
 */
export function visualsFor(lesson: CurriculumLesson, placement: LessonVisualPlacement): LessonVisual[] {
  return (lesson.visuals ?? []).filter((v) => v.placement === placement);
}

export function primaryVisual(lesson: CurriculumLesson): LessonVisual | undefined {
  return (lesson.visuals ?? []).find((v) => v.primary);
}

const KIND_META = {
  PHOTO: { icon: Camera, label: 'Real photograph' },
  DIAGRAM: { icon: PenTool, label: 'Labelled diagram' },
  PROCESS: { icon: Cog, label: 'How it works — step by step' },
} as const;

export const VisualCard: React.FC<{ visual: LessonVisual }> = ({ visual }) => {
  const Meta = KIND_META[visual.kind];
  const Icon = Meta.icon;
  const Diagram = visual.diagramId ? LESSON_DIAGRAM_COMPONENTS[visual.diagramId] : undefined;
  return (
    <figure className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-5 h-5 text-sky-400 shrink-0" />
        <figcaption className="font-bold text-base sm:text-lg text-white">{visual.title}</figcaption>
        <span className="ml-auto text-[11px] font-semibold uppercase tracking-wider text-slate-500">{Meta.label}</span>
      </div>
      {visual.kind === 'PHOTO' && visual.photo ? (
        /* Photo matte: the photograph sits in a dark bench-panel frame so it
           reads as a deliberate inset on the paper reading surface. */
        <div className="bench-panel rounded-xl p-2 sm:p-2.5">
          <img
            src={visual.photo.src}
            alt={visual.photo.alt}
            loading="lazy"
            className="w-full h-auto rounded-lg"
          />
        </div>
      ) : Diagram ? (
        /* Diagrams were drawn with dark-panel hexes: they keep a deliberate
           deep-green "PCB on the desk" inset instead of being redrawn. */
        <div className="bench-panel rounded-xl p-2 sm:p-3">
          <Diagram />
        </div>
      ) : null}
      <p className="mt-3 text-sm leading-relaxed text-slate-300">{visual.caption}</p>
      {visual.kind === 'PHOTO' && visual.photo && (
        <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
          Photo: “{visual.photo.fileName}” by {visual.photo.credit} · {visual.photo.license}
          {visual.photo.licenseUrl ? (
            <>
              {' '}(
              <a href={visual.photo.licenseUrl} target="_blank" rel="noreferrer" className="underline hover:text-slate-300">
                license
              </a>
              )
            </>
          ) : null}
          {' · '}Source:{' '}
          <a href={visual.photo.sourceUrl} target="_blank" rel="noreferrer" className="underline hover:text-slate-300">
            Wikimedia Commons
          </a>
        </p>
      )}
    </figure>
  );
};

export const VisualsBlock: React.FC<{ lesson: CurriculumLesson; placement: LessonVisualPlacement; excludePrimary?: boolean }> = ({
  lesson,
  placement,
  excludePrimary,
}) => {
  const items = visualsFor(lesson, placement).filter((v) => !(excludePrimary && v.primary));
  if (items.length === 0) return null;
  return (
    <>
      {items.map((v) => (
        <VisualCard key={v.id} visual={v} />
      ))}
    </>
  );
};
