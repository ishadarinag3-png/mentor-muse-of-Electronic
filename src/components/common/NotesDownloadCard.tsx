import React from 'react';
import { FileText, Download } from 'lucide-react';
import { CURRICULUM_LESSON_INDEX } from '../../lib/curriculum/curriculumIndex';

/**
 * GAP-FILL PHASE 1 (GAP-FILL-PLAN.md §C.3): download card for the generated
 * Basic Electronics Notes PDF. The file at /downloads/basic-electronics-notes.pdf
 * is regenerated from the curriculum registries by
 * scripts/generate-notes-pdf.ts on every build, so the card's claim — the
 * PDF always matches the lessons — stays true by construction.
 * Placed on the Overview and at the top of the Circuit Theory Course tab.
 */
export const NotesDownloadCard: React.FC = () => {
  return (
    <section
      id="notes-download-card"
      aria-label="Download Basic Electronics Notes (PDF)"
      className="bg-slate-900 border border-slate-800 border-l-4 border-l-emerald-500/70 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center gap-4"
    >
      <div className="flex items-start gap-4 flex-1">
        <div className="w-12 h-12 shrink-0 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white">
            Download Basic Electronics Notes (PDF)
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
            The whole Circuit Theory course as printable basic electronics notes — definitions,
            formulas with symbol tables, worked examples and common misconceptions for all
            {` ${CURRICULUM_LESSON_INDEX.length} lessons`}. Generated from the live course, so the PDF always matches the lessons.
          </p>
        </div>
      </div>
      <a
        id="notes-download-link"
        href="/downloads/basic-electronics-notes.pdf"
        download
        className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-600/20 transition-all"
      >
        <Download className="w-4 h-4" />
        <span>Download PDF</span>
      </a>
    </section>
  );
};
