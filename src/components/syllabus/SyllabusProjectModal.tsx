// src/components/syllabus/SyllabusProjectModal.tsx
import React from 'react';
import { 
  X, 
  ArrowLeft,
  Rocket, 
  Clock, 
  Cpu, 
  FileText, 
  CheckCircle2, 
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { SyllabusProject, SyllabusFolder } from '../../lib/syllabus/types';

interface SyllabusProjectModalProps {
  project: SyllabusProject;
  folder: SyllabusFolder;
  onClose: () => void;
  onOpenWorkbenchPreset?: (presetId: string) => void;
}

export const SyllabusProjectModal: React.FC<SyllabusProjectModalProps> = ({
  project,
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
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-purple-400">
              <button
                id="syllabus-project-back-btn"
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white text-xs font-sans font-bold transition-colors mr-1"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-purple-400" />
                <span>Back</span>
              </button>
              <Rocket className="w-3.5 h-3.5" />
              <span>{folder.folderCode} {folder.title} • ENGINEERING CAPSTONE PROJECT</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {project.title}
            </h2>
            <div className="flex items-center gap-2 pt-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30">
                Level: {project.level}
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-400 bg-slate-800/80 px-2.5 py-0.5 rounded-full border border-slate-700">
                <Clock className="w-3 h-3 text-amber-400" />
                <span>Est. {project.estimatedHours} hours</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                {project.status}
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
          
          {/* Description */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Engineering Brief & Scope</span>
            <p className="text-base text-slate-100 font-sans leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Technical Specifications */}
          <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
              Rigorous Engineering Specifications
            </span>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
              {project.specifications.map((spec, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Schematic Concept */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Architecture & Schematic Flow
            </span>
            <div className="p-4 bg-slate-900 rounded-xl font-mono text-xs sm:text-sm text-amber-300/90 border border-slate-800">
              {project.schematicConcept}
            </div>
          </div>

          {/* Bill of Materials */}
          <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Recommended Bill of Materials (BOM)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {project.billOfMaterials.map((bom, i) => (
                <div key={i} className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 text-slate-200 font-mono">
                  • {bom}
                </div>
              ))}
            </div>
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
              <ArrowLeft className="w-3.5 h-3.5 text-purple-400" />
              <span>Back to Projects</span>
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
                <span>Simulate Architecture in Workbench</span>
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold text-xs transition-colors ml-auto shadow-lg shadow-purple-500/20"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
