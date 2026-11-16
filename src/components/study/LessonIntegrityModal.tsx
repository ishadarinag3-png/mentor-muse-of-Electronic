import React from 'react';
import { ShieldCheck, X, CheckCircle2, AlertTriangle, XCircle, Sparkles, BookOpen, Layers } from 'lucide-react';
import { LessonValidationReport, getLessonIntegrityStatusLabel } from '../../lib/curriculum/validationEngine';

interface LessonIntegrityModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: LessonValidationReport;
  onRegenerate?: () => void;
}

export const LessonIntegrityModal: React.FC<LessonIntegrityModalProps> = ({
  isOpen,
  onClose,
  report,
  onRegenerate
}) => {
  if (!isOpen) return null;

  const checksList = Object.values(report.checks);
  const passedCount = checksList.filter(c => c.passed).length;

  const getStatusBadge = () => {
    switch (report.status) {
      case 'VERIFIED_READY':
        return <span className="px-3 py-1 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs rounded-full">VERIFIED READY (100% Quality)</span>;
      case 'GENERATED_VALIDATED':
        return <span className="px-3 py-1 bg-sky-500/20 border border-sky-500/40 text-sky-300 font-bold text-xs rounded-full">GENERATED & VALIDATED</span>;
      case 'PARTIAL':
        return <span className="px-3 py-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs rounded-full">PARTIAL CONTENT</span>;
      case 'NEEDS_REVIEW':
        return <span className="px-3 py-1 bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold text-xs rounded-full">NEEDS REVIEW</span>;
      default:
        return <span className="px-3 py-1 bg-slate-700 text-slate-300 font-bold text-xs rounded-full">{getLessonIntegrityStatusLabel(report.status)}</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">Lesson Content Integrity Audit</h3>
              <p className="text-xs text-slate-400">10-Point Technical Rigor & Relevance Verification</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Overview banner */}
        <div className="px-6 py-4 bg-slate-950/40 border-b border-slate-800/80 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Audit Score</div>
            <div className="text-2xl font-black text-emerald-400 font-mono">
              {report.overallScore}<span className="text-sm font-normal text-slate-500"> / 100</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            {getStatusBadge()}
            <span className="text-xs text-slate-400">{passedCount} of 10 checks passed</span>
          </div>
        </div>

        {/* Checks List */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {checksList.map((check) => (
            <div 
              key={check.id}
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-3 transition-all ${
                check.passed 
                  ? 'bg-slate-950/50 border-emerald-500/20 text-slate-200'
                  : 'bg-red-950/20 border-red-500/30 text-red-200'
              }`}
            >
              {check.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-bold text-white">{check.name}</span>
                  <span className="font-mono text-[11px] font-bold text-slate-400">{check.score}/10 pts</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  {check.details}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Authoritative curriculum standard v2.0
          </span>
          <div className="flex items-center gap-2">
            {onRegenerate && (
              <button
                onClick={() => {
                  onClose();
                  onRegenerate();
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Regenerate Module</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
