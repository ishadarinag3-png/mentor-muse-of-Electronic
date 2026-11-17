import React, { useState } from 'react';
import { Camera, PenTool, Cog, ImageOff } from 'lucide-react';
import type { CurriculumLesson, LessonVisual, LessonVisualPlacement } from '../../lib/curriculum/types';
import { LESSON_DIAGRAM_COMPONENTS } from './diagrams';
import { PHOTO_MANIFEST } from '../../lib/photoManifest';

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
  // FA-057: a failed photo load swaps the frame to a labelled placeholder
  // (caption + credit below stay visible) instead of the browser's
  // broken-image glyph.
  const [photoFailed, setPhotoFailed] = useState(false);
  return (
    <figure className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-5 h-5 text-sky-400 shrink-0" />
        <figcaption className="font-bold text-base sm:text-lg text-white">{visual.title}</figcaption>
        <span className="ml-auto text-[11px] font-semibold uppercase tracking-wider text-slate-500">{Meta.label}</span>
      </div>
      {visual.kind === 'PHOTO' && visual.photo ? (
        /* Photo matte: the photograph sits in a dark bench-panel frame so it
           reads as a deliberate inset on the paper reading surface.
           FA-049: <picture> serves the build-time WebP variant (JPG stays as
           the fallback), decoding is async, and the manifest dimensions give
           the figure a reserved aspect-ratio so lesson text no longer shifts
           when the photo arrives on a slow connection. */
        <div className="bench-panel rounded-xl p-2 sm:p-2.5">
          {(() => {
            const meta = PHOTO_MANIFEST[visual.photo.src];
            if (photoFailed) {
              return (
                <div
                  data-photo-placeholder=""
                  role="img"
                  aria-label={visual.photo.alt}
                  style={meta ? { aspectRatio: `${meta.width} / ${meta.height}` } : undefined}
                  className="w-full rounded-lg bg-slate-800/60 border border-dashed border-slate-600 flex flex-col items-center justify-center gap-2 text-center px-4 py-10"
                >
                  <ImageOff className="w-8 h-8 text-slate-500" />
                  <p className="text-sm font-semibold text-slate-300">
                    Photo unavailable — check your connection
                  </p>
                  <p className="text-xs text-slate-500">
                    The caption and source credit below still describe this photograph.
                  </p>
                </div>
              );
            }
            return (
              <picture>
                {meta ? <source srcSet={meta.webp} type="image/webp" /> : null}
                <img
                  src={visual.photo.src}
                  alt={visual.photo.alt}
                  loading="lazy"
                  decoding="async"
                  width={meta?.width}
                  height={meta?.height}
                  style={meta ? { aspectRatio: `${meta.width} / ${meta.height}` } : undefined}
                  className="w-full h-auto rounded-lg"
                  onError={() => setPhotoFailed(true)}
                />
              </picture>
            );
          })()}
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
