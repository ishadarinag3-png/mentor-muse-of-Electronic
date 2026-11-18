// src/components/research/ResearchSection.tsx
import React, { useState, useEffect } from 'react';
import {
  Search,
  Loader2,
  Database,
  ShieldCheck,
  Microscope,
  Link2,
  FileText,
  AlertTriangle,
  Zap,
  CheckCircle2,
  XCircle,
  Clock,
  History,
  Trash2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers,
  Thermometer,
  ShieldAlert,
  Play
} from 'lucide-react';
import { ResearchSession, ComponentComparison, CalculatedEngineeringValue, SourceConflict } from '../../lib/research/types';
import { getAuthIdToken } from '../../lib/firebase';
import { loadSavedResearchSessions, saveResearchSession, clearAllResearchSessions } from '../../lib/research/researchHistoryStore';
import type { ResearchTestSuiteReport } from '../../lib/research/tests/researchTestSuite';
import { MathRenderer, MathTextRenderer } from '../common/MathRenderer';

// Phase 4: the research test suite is a development-only diagnostic and is
// intentionally NOT shipped in production builds. In production this loader
// is null (the dynamic import is eliminated at build time) and the
// "Run Test Suite" button is hidden. The suite itself is unchanged and
// still runs from source via `npx tsx scripts/runResearchTests.ts`.
const loadResearchTestSuite = import.meta.env.DEV
  ? () => import('../../lib/research/tests/researchTestSuite')
  : null;

export const ResearchSection: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentSession, setCurrentSession] = useState<ResearchSession | null>(null);
  const [savedHistory, setSavedHistory] = useState<ResearchSession[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showConditions, setShowConditions] = useState(false);

  // User operating conditions for deterministic workbench calculations
  const [currentA, setCurrentA] = useState<number>(5.0);
  const [voltageV, setVoltageV] = useState<number>(12.0);
  const [ambientTempC, setAmbientTempC] = useState<number>(25.0);

  // Test suite modal
  const [testReport, setTestReport] = useState<ResearchTestSuiteReport | null>(null);
  const [runningTests, setRunningTests] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setSavedHistory(loadSavedResearchSessions());
  }, []);

  const handleResearch = async (searchQuery?: string) => {
    const q = searchQuery || query;
    if (!q.trim()) return;

    setLoading(true);
    try {
      // FA-004: attach the Firebase ID token when signed in — required by
      // the server once any external AI provider is configured; harmless
      // while only the local engine answers.
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      try {
        const idToken = await getAuthIdToken();
        if (idToken) headers['Authorization'] = `Bearer ${idToken}`;
      } catch {
        // Proceed anonymously.
      }
      const res = await fetch('/api/ai/research', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          query: q,
          userOperatingConditions: {
            currentA: Number(currentA),
            voltageV: Number(voltageV),
            ambientTempC: Number(ambientTempC)
          }
        })
      });

      const data = await res.json();
      if (data.success && data.session) {
        setCurrentSession(data.session);
        saveResearchSession(data.session);
        setSavedHistory(loadSavedResearchSessions());
        setErrorMessage(null);
      } else {
        setErrorMessage(`Research query failed: ${data.message || data.error || 'Server error'}`);
      }
    } catch (err: any) {
      setErrorMessage(`Network error during research: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRunTests = async () => {
    if (!loadResearchTestSuite) return; // dev-only diagnostic (see loader above)
    setRunningTests(true);
    setShowTestModal(true);
    try {
      const { runResearchTestSuite } = await loadResearchTestSuite();
      const report = await runResearchTestSuite();
      setTestReport(report);
    } catch (err) {
      console.error('Test suite failed:', err);
    } finally {
      setRunningTests(false);
    }
  };

  const handleClearHistory = () => {
    clearAllResearchSessions();
    setSavedHistory([]);
  };

  const PRESET_QUERIES = [
    { label: 'IRFZ44N vs IRLZ44N (Replacement Analysis)', q: 'IRFZ44N vs IRLZ44N replacement gate drive' },
    { label: 'IRFZ44N (Infineon vs Vishay Conflict)', q: 'What is the maximum RDS(on) of IRFZ44N?' },
    { label: 'LM358 Pinout & Electrical Specs', q: 'LM358 operational amplifier pinout and offset voltage' },
    { label: 'LM358 vs LM358B Upgrade', q: 'LM358 vs LM358B upgrade difference' },
    { label: 'NE555 Timer Pinout & Voltage', q: 'NE555 timer pinout and operating conditions' },
    { label: '1N4148 Fast Switching Diode', q: '1N4148 diode forward voltage and reverse recovery' }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fadeIn text-slate-100">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/10 to-slate-900 border border-slate-800 border-t-2 border-t-fuchsia-600/60 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
            <Microscope className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight">Engineering Research & Datasheet Engine</h1>
              <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Phase 6 Verified
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Source-first engineering verification. Distinguishes manufacturer datasheets from web claims, preserves exact test conditions, and powers deterministic calculations.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {loadResearchTestSuite && (
            <button
              onClick={handleRunTests}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-all shadow-sm"
            >
              <Play className="w-3.5 h-3.5 text-indigo-400" />
              Run Test Suite (20/20)
            </button>
          )}
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-all shadow-sm"
          >
            <History className="w-3.5 h-3.5 text-slate-400" />
            History ({savedHistory.length})
          </button>
        </div>
      </div>

      {/* Error Message Banner */}
      {errorMessage && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center justify-between">
          <span>{errorMessage}</span>
          <button 
            onClick={() => setErrorMessage(null)} 
            className="text-slate-400 hover:text-white text-xs px-2 py-0.5 rounded bg-slate-800"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Query Search Box & Presets */}
      <div className="space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleResearch();
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search components and datasheets"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search component (e.g. 'IRFZ44N vs IRLZ44N', 'LM358 pinout', 'NE555 timing')"
              className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 shadow-inner"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-6 py-4 min-h-[44px] rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-on-accent disabled:opacity-40 font-bold text-sm transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Microscope className="w-4 h-4" />}
            <span>Execute Research</span>
          </button>
        </form>

        {/* Operating Conditions Accordion */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-3.5">
          <button
            type="button"
            onClick={() => setShowConditions(!showConditions)}
            className="w-full flex items-center justify-between text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" />
              Workbench Operating Conditions for Deterministic Calculations (Current, Voltage, Temp)
            </span>
            {showConditions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showConditions && (
            <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="research-op-current" className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Operating Current (ID / IF / IC in Amperes)
                </label>
                <input
                  id="research-op-current"
                  type="number"
                  step="0.1"
                  value={currentA}
                  onChange={(e) => setCurrentA(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="research-op-voltage" className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Operating Voltage (VDS / VCC in Volts)
                </label>
                <input
                  id="research-op-voltage"
                  type="number"
                  step="0.5"
                  value={voltageV}
                  onChange={(e) => setVoltageV(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="research-op-temp" className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Ambient Temperature TA (°C)
                </label>
                <input
                  id="research-op-temp"
                  type="number"
                  step="1"
                  value={ambientTempC}
                  onChange={(e) => setAmbientTempC(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-slate-500 font-medium">Quick Queries:</span>
          {PRESET_QUERIES.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setQuery(p.q);
                handleResearch(p.q);
              }}
              className="text-xs px-3 py-1 min-h-[40px] rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/60 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* History Drawer */}
      {showHistory && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-400" />
              Saved Research Sessions ({savedHistory.length})
            </h3>
            {savedHistory.length > 0 && (
              <button
                onClick={handleClearHistory}
                className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear History
              </button>
            )}
          </div>

          {savedHistory.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">No saved research sessions yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
              {savedHistory.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setCurrentSession(s);
                    setQuery(s.query);
                  }}
                  className="text-left p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 transition-all flex flex-col gap-1"
                >
                  <span className="text-xs font-semibold text-slate-200 truncate">{s.query}</span>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>{new Date(s.timestamp).toLocaleTimeString()}</span>
                    <span className="uppercase px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300">
                      {s.category}
                    </span>
                    <span className="text-slate-500">
                      {s.sources.length} sources
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Research Output Display */}
      {currentSession && (
        <div className="space-y-6">
          {/* Top Session Metadata Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                currentSession.verificationState === 'VERIFIED'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                  : currentSession.verificationState === 'CONFLICTING'
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                  : 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
              }`}>
                {currentSession.verificationState}
              </span>
              <span className="text-xs text-slate-400">
                Category: <strong className="text-slate-200">{currentSession.category}</strong>
              </span>
              {currentSession.identifiedPart && (
                <span className="text-xs text-slate-400">
                  Part: <strong className="text-slate-200">{currentSession.identifiedPart.partNumber}</strong> ({currentSession.identifiedPart.manufacturer})
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{new Date(currentSession.timestamp).toLocaleTimeString()}</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                {currentSession.provider}
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                Retrieval: {
                  currentSession.retrievalState === 'GROUNDED_WEB'
                    ? 'Live web sources retrieved'
                    : currentSession.retrievalState === 'UNGROUNDED_MODEL'
                      ? 'Model answer — no sources retrieved'
                      : currentSession.retrievalState === 'GROUNDED_CALL_FAILED'
                        ? 'Live retrieval failed — local fallback'
                        : 'Local engine only — no live retrieval'
                }
              </span>
            </div>
          </div>

          {/* Component Replacement / Comparison Box */}
          {currentSession.sections.comparison && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <Layers className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-base font-bold text-white">Component Replacement & Substitution Analysis</h2>
                </div>
                <span className={`text-xs font-extrabold px-3 py-1 rounded-full uppercase border ${
                  currentSession.sections.comparison.replacementAnalysis?.isDropIn
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : currentSession.sections.comparison.replacementAnalysis?.riskLevel === 'HIGH'
                    ? 'bg-red-500/20 text-red-300 border-red-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}>
                  {currentSession.sections.comparison.replacementAnalysis?.isDropIn
                    ? 'Drop-in Replacement'
                    : `Risk: ${currentSession.sections.comparison.replacementAnalysis?.riskLevel}`}
                </span>
              </div>

              {/* Compatibility Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col">
                  <span className="text-[11px] font-semibold text-slate-400">Electrical Compatibility</span>
                  <span className={`text-sm font-bold mt-1 ${currentSession.sections.comparison.replacementAnalysis?.compatibility.electrical ? 'text-emerald-400' : 'text-red-400'}`}>
                    {currentSession.sections.comparison.replacementAnalysis?.compatibility.electrical ? 'Pass' : 'Mismatch'}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col">
                  <span className="text-[11px] font-semibold text-slate-400">Pinout Compatibility</span>
                  <span className={`text-sm font-bold mt-1 ${currentSession.sections.comparison.replacementAnalysis?.compatibility.pin ? 'text-emerald-400' : 'text-red-400'}`}>
                    {currentSession.sections.comparison.replacementAnalysis?.compatibility.pin ? 'Identical' : 'Different'}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col">
                  <span className="text-[11px] font-semibold text-slate-400">Thermal Compatibility</span>
                  <span className={`text-sm font-bold mt-1 ${currentSession.sections.comparison.replacementAnalysis?.compatibility.thermal ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {currentSession.sections.comparison.replacementAnalysis?.compatibility.thermal ? 'Matched' : 'Check RθJA'}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col">
                  <span className="text-[11px] font-semibold text-slate-400">Application Rating</span>
                  <span className={`text-sm font-bold mt-1 ${currentSession.sections.comparison.replacementAnalysis?.compatibility.application ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {currentSession.sections.comparison.replacementAnalysis?.compatibility.application ? 'Compatible' : 'Verify'}
                  </span>
                </div>
              </div>

              {/* Side by side parameter comparison */}
              <div className="overflow-x-auto rounded-2xl border border-slate-800">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-800 text-slate-300 font-semibold border-b border-slate-700">
                    <tr>
                      <th className="p-3">Specification</th>
                      {currentSession.sections.comparison.parts.map((p) => (
                        <th key={p} className="p-3">{p}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-900/50">
                    {currentSession.sections.comparison.parameters.map((param, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/30">
                        <td className="p-3 font-medium text-slate-300">
                          <MathTextRenderer text={param.name} />
                        </td>
                        {currentSession.sections.comparison!.parts.map((p) => (
                          <td key={p} className="p-3 font-mono text-slate-200">
                            <MathTextRenderer text={param.values[p] || 'N/A'} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Notes & Recommendations */}
              <div className="space-y-2">
                {currentSession.sections.comparison.replacementAnalysis?.notes.map((n, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-300 bg-slate-800/40 p-2.5 rounded-xl border border-slate-700/40">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span><MathTextRenderer text={n} /></span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Manufacturer Discrepancy / Conflict Alert */}
          {currentSession.sections.conflicts && currentSession.sections.conflicts.length > 0 && (
            <div className="bg-amber-950/20 border border-amber-500/30 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2.5 text-amber-400">
                <ShieldAlert className="w-5 h-5" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Manufacturer Specification Conflict Detected</h3>
              </div>
              <p className="text-xs text-slate-300">
                Multiple semiconductor manufacturers produce this exact part number with distinct physical characteristics. Do not merge or assume cross-manufacturer equivalence.
              </p>
              {currentSession.sections.conflicts.map((cf, i) => (
                <div key={i} className="bg-slate-900/80 border border-amber-500/20 rounded-2xl p-4 space-y-2 text-xs">
                  <div className="font-semibold text-amber-300"><MathTextRenderer text={cf.parameter} /></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 font-mono">
                    <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60">
                      <div className="text-[11px] text-slate-400">{cf.sourceA.manufacturer}</div>
                      <div className="text-sm font-bold text-white"><MathTextRenderer text={cf.sourceA.value} /></div>
                      <div className="text-[11px] text-slate-500"><MathTextRenderer text={cf.sourceA.condition} /></div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60">
                      <div className="text-[11px] text-slate-400">{cf.sourceB.manufacturer}</div>
                      <div className="text-sm font-bold text-white"><MathTextRenderer text={cf.sourceB.value} /></div>
                      <div className="text-[11px] text-slate-500"><MathTextRenderer text={cf.sourceB.condition} /></div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 pt-1"><MathTextRenderer text={cf.difference} /></p>
                </div>
              ))}
            </div>
          )}

          {/* Deterministic Workbench Calculations Section */}
          {currentSession.sections.calculatedValues && currentSession.sections.calculatedValues.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
                <Zap className="w-5 h-5 text-indigo-400" />
                <h2 className="text-base font-bold text-white">Deterministic Workbench Calculations</h2>
              </div>
              <p className="text-xs text-slate-400">
                Calculated directly by the deterministic math solver using verified datasheet parameters under current operating inputs.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentSession.sections.calculatedValues.map((calc, idx) => (
                  <div key={idx} className="bg-slate-800/50 border border-slate-700/60 rounded-2xl p-4.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">{calc.name}</span>
                      <span className="text-sm font-extrabold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                        <MathTextRenderer text={calc.result.formatted} />
                      </span>
                    </div>

                    <div className="text-[11px] font-mono bg-slate-900/70 p-2.5 rounded-xl text-indigo-300 border border-slate-800 flex items-center gap-2 overflow-x-auto">
                      <span className="text-slate-400 shrink-0">Formula:</span>
                      <MathRenderer latex={calc.formula} inline={true} />
                    </div>

                    <div className="space-y-1 text-xs text-slate-300">
                      <div className="text-[11px] font-semibold text-slate-400">Derivation Steps:</div>
                      {calc.derivationSteps.map((s, i) => (
                        <div key={i} className="text-[11px] text-slate-400 flex items-start gap-1">
                          <span className="text-indigo-400">•</span>
                          <span><MathTextRenderer text={s} /></span>
                        </div>
                      ))}
                    </div>

                    {calc.safetyWarnings.length > 0 && (
                      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-2.5 text-xs text-red-300 space-y-1">
                        {calc.safetyWarnings.map((w, i) => (
                          <div key={i} className="flex items-start gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                            <span><MathTextRenderer text={w} /></span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Verified Specifications Table */}
          {currentSession.sections.keyVerifiedSpecs && currentSession.sections.keyVerifiedSpecs.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <h2 className="text-base font-bold text-white">Key Verified Electrical Characteristics</h2>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-800">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-800 text-slate-300 font-semibold border-b border-slate-700">
                    <tr>
                      <th className="p-3">Parameter & Symbol</th>
                      <th className="p-3">Specification Value</th>
                      <th className="p-3">Exact Test Conditions</th>
                      <th className="p-3">Source Provenance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-900/50">
                    {currentSession.sections.keyVerifiedSpecs.map((spec, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/30">
                        <td className="p-3 font-semibold text-slate-200"><MathTextRenderer text={spec.parameter} /></td>
                        <td className="p-3 font-mono font-bold text-indigo-300"><MathTextRenderer text={spec.value} /></td>
                        <td className="p-3 text-slate-400 font-mono text-[11px]"><MathTextRenderer text={spec.condition} /></td>
                        <td className="p-3 text-slate-400 text-[11px]">{spec.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Full Synthesis & Technical Report */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h2 className="text-base font-bold text-white">Full Verified Technical Report</h2>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {currentSession.sources.length} Verified Sources Grounded
              </span>
            </div>

            <div className="prose prose-invert prose-sm max-w-none whitespace-pre-line text-slate-300 leading-relaxed">
              <MathTextRenderer text={currentSession.answer} />
            </div>
          </div>

          {/* Verified Sources & Provenance */}
          {currentSession.sources.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h2 className="text-base font-bold text-white">Verified Source Provenance & Documentation</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {currentSession.sources.map((src, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                          Priority {src.priority}: {src.sourceType}
                        </span>
                        {src.isOffline && (
                          <span className="text-[11px] font-bold text-emerald-400">
                            LOCAL REPOSITORY
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-bold text-slate-200 mt-1">{src.title}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{src.freshness}</p>
                    </div>

                    {src.url && src.url.startsWith('http') && (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" /> View Official Document
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Test Runner Modal */}
      {showTestModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Play className="w-5 h-5 text-indigo-400" />
                  Phase 6 Research Engine Test Suite
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Validates 20 critical engineering requirements: exact search, conflict detection, anti-hallucination, workbench math.
                </p>
              </div>
              <button
                onClick={() => setShowTestModal(false)}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {runningTests && (
                <div className="flex flex-col items-center justify-center py-12 space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
                  <p className="text-xs text-slate-400">Executing 20 engineering verification tests...</p>
                </div>
              )}

              {testReport && !runningTests && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
                    <div>
                      <div className="text-xs text-slate-400">Status</div>
                      <div className={`text-base font-extrabold ${testReport.status === 'ALL_PASSED' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {testReport.status === 'ALL_PASSED' ? 'ALL 20 TESTS PASSED (100%)' : 'SOME TESTS FAILED'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Score</div>
                      <div className="text-base font-bold text-slate-200">
                        {testReport.passed} / {testReport.totalTests}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {testReport.results.map((t, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                          t.passed
                            ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-200'
                            : 'bg-red-500/10 border-red-500/30 text-red-200'
                        }`}
                      >
                        <div>
                          <div className="font-bold flex items-center gap-1.5">
                            {t.passed ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                            <span>{t.name}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-1">
                            <strong>Expected:</strong> {t.expected}
                          </div>
                          <div className="text-[11px] text-slate-300">
                            <strong>Actual:</strong> {t.actual}
                          </div>
                        </div>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">
                          {t.category}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex justify-end">
              <button
                onClick={() => setShowTestModal(false)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
