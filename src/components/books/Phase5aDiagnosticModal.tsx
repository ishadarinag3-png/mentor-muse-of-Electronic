import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Play, 
  Loader2, 
  X, 
  RefreshCw, 
  BookOpen, 
  AlertTriangle,
  Layers,
  FileCheck,
  ShieldCheck
} from 'lucide-react';
import { 
  runPhase5aBookSyncTestSuite, 
  Phase5aDiagnosticReport 
} from '../../lib/books/phase5aBookSyncTestSuite';

interface Phase5aDiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshCatalog?: () => void;
}

export const Phase5aDiagnosticModal: React.FC<Phase5aDiagnosticModalProps> = ({
  isOpen,
  onClose,
  onRefreshCatalog
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [report, setReport] = useState<Phase5aDiagnosticReport | null>(null);

  if (!isOpen) return null;

  const handleRunDiagnostics = async () => {
    setIsRunning(true);
    try {
      const rep = await runPhase5aBookSyncTestSuite();
      setReport(rep);
      if (onRefreshCatalog) {
        onRefreshCatalog();
      }
    } catch (err) {
      console.error('Failed to run Phase 5A diagnostic suite:', err);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>Phase 5A: Book Sync & Recovery Suite</span>
                {report && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-mono font-bold ${
                    report.status === 'ALL_PASSED' 
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    {report.passed}/{report.totalTests} Passed
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                15-Point Deterministic Verification for Catalog Sync, PDF Integrity, & Recovery
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Diagnostic overview box */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-2">
            <div className="font-semibold text-cyan-400 flex items-center gap-1.5">
              <Layers className="w-4 h-4" />
              <span>Diagnostic Scope & Objective:</span>
            </div>
            <p className="leading-relaxed">
              Verifies separate but synchronized states across <strong>CATALOG → DISCOVERY → REGISTRY RECONCILIATION → LOCAL PDF → SERVER PDF → GEMINI FILE SEARCH → RETRIEVAL → READER</strong>. Validates SHA-256 calculation, header magic bytes (%PDF-), 100 MB file limit enforcement, strict reader resolution, and the interactive PDF attachment recovery workflow.
            </p>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between gap-4 py-1">
            <div className="text-xs font-mono text-slate-400">
              {report ? `Last run: ${new Date(report.timestamp).toLocaleTimeString()}` : 'Not run yet in this session'}
            </div>
            <button
              onClick={handleRunDiagnostics}
              disabled={isRunning}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-on-accent text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-cyan-600/20"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Executing 15 Verification Tests...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Run Phase 5A Verification Suite</span>
                </>
              )}
            </button>
          </div>

          {/* Report Results */}
          {report && (
            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
                Verification Test Results ({report.passed}/{report.totalTests})
              </div>
              <div className="space-y-2">
                {report.results.map((res) => (
                  <div
                    key={res.testId}
                    className={`p-3 rounded-xl border text-xs flex flex-col gap-1.5 transition-colors ${
                      res.passed
                        ? 'bg-emerald-950/20 border-emerald-500/20 text-slate-300'
                        : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-semibold">
                        {res.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                        <span className="text-white font-mono text-[11px]">{res.testId}</span>
                        <span>{res.name}</span>
                      </div>
                      <span
                        className={`text-[11px] font-mono px-2 py-0.5 rounded-full font-bold ${
                          res.passed
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {res.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>

                    <div className="pl-6 space-y-0.5 text-[11px] font-mono text-slate-400">
                      <div>
                        <span className="text-slate-500">Expected: </span>
                        <span className="text-slate-300">{res.expected}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Actual: </span>
                        <span className={res.passed ? 'text-emerald-400' : 'text-rose-400'}>
                          {res.actual}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-500">
          <div>Strict anti-hallucination & source-truth enforcement enabled.</div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
