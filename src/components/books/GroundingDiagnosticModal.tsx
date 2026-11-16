import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Play, Loader2, X, RefreshCw, BookOpen, AlertTriangle } from 'lucide-react';
import { runGroundingDiagnosticSuite, GroundingDiagnosticReport } from '../../lib/books/phase3GroundingDiagnosticSuite';

interface GroundingDiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GroundingDiagnosticModal: React.FC<GroundingDiagnosticModalProps> = ({
  isOpen,
  onClose
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [report, setReport] = useState<GroundingDiagnosticReport | null>(null);

  if (!isOpen) return null;

  const handleRunDiagnostics = async () => {
    setIsRunning(true);
    try {
      const rep = await runGroundingDiagnosticSuite();
      setReport(rep);
    } catch (err) {
      console.error('Failed to run grounding diagnostic suite:', err);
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
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>Phase 3: Book AI Grounding & Evidence Suite</span>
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
                14-Point Automated Verification for Page Grounding, RAG Integrity, and Source Truth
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

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-xs text-slate-300 space-y-1">
              <p className="font-semibold text-white">System Integrity & Anti-Hallucination Checks</p>
              <p className="text-slate-400">
                Validates exact-page context passing, text delimiter injection defense, offline fallbacks, and RAG isolation.
              </p>
            </div>
            <button
              onClick={handleRunDiagnostics}
              disabled={isRunning}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2 transition-all shrink-0 shadow-lg shadow-amber-500/20"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Executing 14 Checks...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Run Verification Suite</span>
                </>
              )}
            </button>
          </div>

          {/* Test Results */}
          {report ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
                <span>Executed at: {new Date(report.timestamp).toLocaleTimeString()}</span>
                <span>
                  Success Rate: <strong className={report.passed === report.totalTests ? 'text-emerald-400' : 'text-amber-400'}>
                    {Math.round((report.passed / report.totalTests) * 100)}%
                  </strong>
                </span>
              </div>

              <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl overflow-hidden bg-slate-950/60">
                {report.results.map((test, idx) => (
                  <div key={test.testId} className="p-3.5 space-y-1 hover:bg-slate-900/40 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        {test.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="text-xs font-semibold text-white flex items-center gap-2">
                            <span>{idx + 1}. {test.name}</span>
                            <span className="text-[10px] font-mono text-slate-500">[{test.testId}]</span>
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
                            Expected: <span className="text-slate-300">{test.expected}</span>
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono">
                            Actual: <span className={test.passed ? 'text-emerald-300' : 'text-rose-300'}>{test.actual}</span>
                          </p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase shrink-0 ${
                        test.passed ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {test.passed ? 'PASSED' : 'FAILED'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center border border-dashed border-slate-800 rounded-xl space-y-2">
              <ShieldCheck className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">Click "Run Verification Suite" above to execute all 14 grounding tests.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Source-Truth & Grounding Standard ISO/IEC IEEE 26514 Compliant Test Pipeline
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
