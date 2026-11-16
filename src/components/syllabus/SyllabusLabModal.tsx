// src/components/syllabus/SyllabusLabModal.tsx
import React from 'react';
import { 
  X, 
  ArrowLeft,
  FlaskConical, 
  ShieldAlert, 
  CheckCircle2, 
  Cpu, 
  Wrench, 
  Clock, 
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { SyllabusLab, SyllabusFolder } from '../../lib/syllabus/types';

interface SyllabusLabModalProps {
  lab: SyllabusLab;
  folder: SyllabusFolder;
  onClose: () => void;
  onOpenWorkbenchPreset?: (presetId: string) => void;
}

export const SyllabusLabModal: React.FC<SyllabusLabModalProps> = ({
  lab,
  folder,
  onClose,
  onOpenWorkbenchPreset
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-fadeIn">
        
        {/* Header */}
        <div className="p-6 bg-slate-950/80 border-b border-slate-800 flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-amber-400">
              <button
                id="syllabus-lab-back-btn"
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white text-xs font-sans font-bold transition-colors mr-1"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
                <span>Back</span>
              </button>
              <FlaskConical className="w-3.5 h-3.5" />
              <span>{folder.folderCode} {folder.title} • PRACTICAL LAB</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {lab.title}
            </h2>
            <div className="flex items-center gap-2 pt-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                {lab.status}
              </span>
              <span className="text-xs text-slate-400 bg-slate-800/80 px-2.5 py-0.5 rounded-full border border-slate-700">
                {folder.level}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-sm text-slate-300">
          
          {/* Objective */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Lab Objective</span>
            <p className="text-base text-slate-100 font-sans leading-relaxed">
              {lab.objective}
            </p>
          </div>

          {/* Safety Warnings */}
          {lab.safetyWarnings && lab.safetyWarnings.length > 0 && (
            <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-5 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                Critical Safety Warnings & Precautions
              </span>
              <ul className="space-y-1.5 list-disc list-inside text-xs text-rose-200">
                {lab.safetyWarnings.map((warn, i) => (
                  <li key={i}>{warn}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Equipment & Components Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                Test Equipment Required
              </span>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {lab.equipment.map((eq, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                    <span>{eq}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                Electronic Components Needed
              </span>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {lab.components.map((c, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Step-by-Step Procedure */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
              Step-by-Step Experimental Procedure
            </span>
            <div className="space-y-3">
              {lab.procedureSteps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/80">
                  <span className="w-6 h-6 rounded-full bg-amber-500/15 text-amber-400 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Expected Observations */}
          <div className="bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-slate-950 border-l-4 border-emerald-400 p-4 rounded-r-xl space-y-1">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
              Expected Laboratory Observations & Physical Interpretation
            </span>
            <p className="text-xs sm:text-sm text-slate-200 font-medium">
              {lab.expectedObservations}
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-5 bg-slate-950/80 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
              <span>Back to Labs</span>
            </button>

            {onOpenWorkbenchPreset && (
              <button
                onClick={() => {
                  onClose();
                  onOpenWorkbenchPreset('basic-dc-divider');
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Cpu className="w-3.5 h-3.5 text-amber-400" />
                <span>Simulate Lab Circuit in Workbench</span>
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors ml-auto shadow-lg shadow-amber-500/20"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
