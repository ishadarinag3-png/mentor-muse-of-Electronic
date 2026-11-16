import React, { useState, useEffect, useCallback } from 'react';
import { 
  Settings as SettingsIcon, 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles, 
  RefreshCw,
  Cpu,
  Layers,
  CircleDashed,
  AlertTriangle,
  DownloadCloud,
  Wifi,
  WifiOff,
  Moon,
  Sun,
  Shield
} from 'lucide-react';
import {
  fetchProviderHealth,
  ProviderHealthResponse,
  fetchSystemHealth,
  SystemHealthResponse
} from '../../lib/ai/aiClient';
import { ProviderHealthInfo, AIProviderStatus } from '../../types';
import { getAllConceptMastery } from '../../lib/curriculum/masteryStore';
import { getAllHighlights, getAllBookmarks as getBookBookmarks } from '../../lib/books/annotationsService';
import { getAllNotes, getAllBookmarks as getOfflineBookmarks, getAllProgressEvents } from '../../lib/offline/offlineUserData';
import { MathRenderer, MathEngineMode, getPreferredMathEngine, setPreferredMathEngine } from '../common/MathRenderer';
import { useNetwork } from '../common/NetworkProvider';
import { SystemHealthDashboard, DEFAULT_SYSTEM_HEALTH } from './SystemHealthDashboard';
import {
  DisplayPreferences,
  getDisplayPreferences,
  setThemeMode,
  setScreenScaleMode,
  setTouchLockEnabled,
  THEME_OPTIONS,
  SCREEN_SCALE_OPTIONS
} from '../../lib/themeService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_PROVIDERS: ProviderHealthInfo[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    category: 'primary',
    status: 'READY',
    diagnostic: 'Gemini — Primary Intelligence Engine (Server-side)',
    model: 'gemini-3-flash-preview',
    isDefault: true
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude 3.5 Sonnet',
    category: 'optional',
    status: 'NOT_CONFIGURED',
    diagnostic: 'Anthropic — Not configured',
    model: 'claude-3-5-sonnet-20241022'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek Chat / R1',
    category: 'optional',
    status: 'NOT_CONFIGURED',
    diagnostic: 'DeepSeek — Not configured',
    model: 'deepseek-chat'
  },
  {
    id: 'openrouter',
    name: 'OpenRouter / NVIDIA Nemotron',
    category: 'optional',
    status: 'NOT_CONFIGURED',
    diagnostic: 'OpenRouter / NVIDIA — Not configured',
    model: 'nvidia/llama-3.1-nemotron-70b-instruct'
  },
  {
    id: 'glm',
    name: 'Z.AI / GLM-4',
    category: 'optional',
    status: 'NOT_CONFIGURED',
    diagnostic: 'Z.AI / GLM — Not configured',
    model: 'glm-4'
  },
  {
    id: 'huggingface',
    name: 'Hugging Face Inference',
    category: 'optional',
    status: 'NOT_CONFIGURED',
    diagnostic: 'Hugging Face — Not configured',
    model: 'mistralai/Mistral-7B-Instruct-v0.3'
  },
  {
    id: 'openai',
    name: 'OpenAI GPT-4o mini',
    category: 'optional',
    status: 'NOT_CONFIGURED',
    diagnostic: 'OpenAI — Not configured',
    model: 'gpt-4o-mini'
  },
  {
    id: 'local',
    name: 'Deterministic Local Physics Engine',
    category: 'builtin',
    status: 'READY',
    diagnostic: 'Deterministic Engine — Always Active (Offline)',
    model: 'deterministic-rule-v2',
    isDefault: false
  }
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose
}) => {
  const { status: networkStatus, refreshNetworkStatus } = useNetwork();
  const [providers, setProviders] = useState<ProviderHealthInfo[]>(DEFAULT_PROVIDERS);
  const [activeProvider, setActiveProvider] = useState<string>('gemini');
  const [systemHealth, setSystemHealth] = useState<SystemHealthResponse>(DEFAULT_SYSTEM_HEALTH);
  const [loading, setLoading] = useState(false);
  const [backupStatus, setBackupStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [mathEngine, setMathEngine] = useState<MathEngineMode>(() => getPreferredMathEngine());
  const [displayPrefs, setDisplayPrefs] = useState<DisplayPreferences>(() => getDisplayPreferences());
  const [previewLatex, setPreviewLatex] = useState<string>('H(j\\omega) = \\frac{V_{\\text{out}}}{V_{\\text{in}}} = \\frac{1}{1 + j\\omega R C}, \\quad f_c = \\frac{1}{2\\pi R C}');

  const handleSelectMathEngine = (mode: MathEngineMode) => {
    setMathEngine(mode);
    setPreferredMathEngine(mode);
  };

  const loadHealth = useCallback(async () => {
    setLoading(true);
    try {
      const [providerData, sysHealthData]: [ProviderHealthResponse | null, SystemHealthResponse | null] =
        await Promise.all([fetchProviderHealth(), fetchSystemHealth()]);

      if (providerData && providerData.providers && Array.isArray(providerData.providers)) {
        setProviders(providerData.providers);
        if (providerData.activeProvider) {
          setActiveProvider(providerData.activeProvider);
        }
      }

      if (sysHealthData && sysHealthData.services) {
        setSystemHealth(sysHealthData);
      }
    } catch {
      // Keep robust defaults
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefreshStatus = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([refreshNetworkStatus(), loadHealth()]);
    } finally {
      setLoading(false);
    }
  }, [refreshNetworkStatus, loadHealth]);

  useEffect(() => {
    if (isOpen) {
      handleRefreshStatus();
      setBackupStatus('idle');
      setMathEngine(getPreferredMathEngine());
      setDisplayPrefs(getDisplayPreferences());
    }
  }, [isOpen, handleRefreshStatus]);

  useEffect(() => {
    const handlePrefsSync = (e: Event) => {
      const custom = e as CustomEvent<DisplayPreferences>;
      if (custom.detail) {
        setDisplayPrefs(custom.detail);
      } else {
        setDisplayPrefs(getDisplayPreferences());
      }
    };
    window.addEventListener('ee-display-prefs-change', handlePrefsSync);
    window.addEventListener('storage', handlePrefsSync);
    return () => {
      window.removeEventListener('ee-display-prefs-change', handlePrefsSync);
      window.removeEventListener('storage', handlePrefsSync);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleBackupData = async () => {
    setBackupStatus('loading');
    try {
      const curriculumMastery = getAllConceptMastery();
      const bookHighlights = await getAllHighlights();
      const bookBookmarks = await getBookBookmarks();
      const offlineNotes = await getAllNotes();
      const offlineBookmarks = await getOfflineBookmarks();
      const offlineProgress = await getAllProgressEvents();

      const backupPayload = {
        timestamp: new Date().toISOString(),
        version: 1,
        data: {
          curriculumMastery,
          bookHighlights,
          bookBookmarks,
          offlineNotes,
          offlineBookmarks,
          offlineProgress
        }
      };

      const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ee-mentor-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setBackupStatus('success');
      setTimeout(() => setBackupStatus('idle'), 3000);
    } catch (err) {
      console.error("Backup failed:", err);
      setBackupStatus('error');
      setTimeout(() => setBackupStatus('idle'), 3000);
    }
  };

  if (!isOpen) return null;

  const renderNetworkStatusBadge = () => {
    switch (networkStatus) {
      case 'ONLINE':
        return (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
            <Wifi className="w-3.5 h-3.5" />
            Online
          </span>
        );
      case 'CONNECTING':
        return (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            Connecting...
          </span>
        );
      case 'LIMITED_CONNECTIVITY':
        return (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
            <AlertTriangle className="w-3.5 h-3.5" />
            Limited Connectivity
          </span>
        );
      case 'OFFLINE':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-lg border border-rose-500/20">
            <WifiOff className="w-3.5 h-3.5" />
            Offline
          </span>
        );
    }
  };

  const renderStatusBadge = (status: AIProviderStatus) => {
    switch (status) {
      case 'READY':
      case 'CONFIGURED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 shrink-0">
            <CheckCircle2 className="w-3 h-3" />
            Configured
          </span>
        );
      case 'CONNECTION_FAILED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 shrink-0">
            <AlertTriangle className="w-3 h-3" />
            Connection Error
          </span>
        );
      case 'DISABLED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-800/40 px-2 py-0.5 rounded border border-slate-700/30 shrink-0">
            Disabled
          </span>
        );
      case 'NOT_CONFIGURED':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400 bg-slate-800/60 px-2 py-0.5 rounded border border-slate-700/50 shrink-0">
            <CircleDashed className="w-3 h-3 text-slate-500" />
            Not configured
          </span>
        );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
    >
      <div className="w-full max-w-2xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <SettingsIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 id="settings-modal-title" className="text-lg font-bold text-white">
                System Settings & Health Dashboard
              </h2>
              <p className="text-xs text-slate-400">Electronics Engineering Mentor • Cloud & Provider Diagnostics</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              id="settings-ping-health-btn"
              onClick={handleRefreshStatus}
              disabled={loading}
              title="Refresh Network & Service Connectivity Status"
              className="px-3 py-1.5 text-xs font-bold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-xl transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
              <span>{loading ? 'Refreshing...' : 'Refresh Status'}</span>
            </button>
            <button 
              onClick={onClose} 
              aria-label="Close Settings"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto text-xs sm:text-sm">

          {/* 0. Theme Mode ('dark' | 'knight' | 'light') & Screen Adjustment Section */}
          <section
            id="settings-theme-screen-section"
            aria-labelledby="settings-theme-heading"
            className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div>
                <h3
                  id="settings-theme-heading"
                  className="text-xs font-bold text-amber-400 uppercase tracking-wider"
                >
                  Appearance & Theme Mode Selector
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Toggle between Dark, Knight (warm amber-obsidian night shield), and Light modes. Updates <code className="font-mono text-amber-300">html[data-theme]</code> and persists in <code className="font-mono text-amber-300">localStorage</code>.
                </p>
              </div>
              <span
                id="settings-active-theme-badge"
                className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-[10px] font-bold self-start sm:self-center"
              >
                data-theme="{displayPrefs.theme}"
              </span>
            </div>

            {/* Theme Mode Selector Cards ('dark' | 'knight' | 'light') */}
            <div
              id="settings-theme-selector"
              role="radiogroup"
              aria-label="Application Theme Mode"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
            >
              {THEME_OPTIONS.map((opt) => {
                const isSelected = displayPrefs.theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    id={`settings-theme-btn-${opt.id}`}
                    data-theme-option={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setDisplayPrefs(setThemeMode(opt.id))}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-2.5 ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500 text-white shadow-md ring-1 ring-amber-500/40'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                          {opt.id === 'dark' && <Moon className="w-3.5 h-3.5 text-sky-400" />}
                          {opt.id === 'knight' && <Shield className="w-3.5 h-3.5 text-amber-400" />}
                          {opt.id === 'light' && <Sun className="w-3.5 h-3.5 text-amber-400" />}
                          <span>{opt.label}</span>
                        </span>
                        {isSelected ? (
                          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                        ) : (
                          <span className="text-[10px] font-mono text-slate-500 uppercase">
                            {opt.id}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 leading-relaxed">
                        {opt.description}
                      </p>
                    </div>

                    {/* Visual Palette Preview Swatch Bar */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/70">
                      <span className="text-[10px] font-mono text-slate-400">
                        {opt.badge}
                      </span>
                      <div className="flex items-center gap-1">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-slate-600"
                          style={{ backgroundColor: opt.swatches.canvas }}
                          title={`Canvas: ${opt.swatches.canvas}`}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-slate-600"
                          style={{ backgroundColor: opt.swatches.surface }}
                          title={`Surface: ${opt.swatches.surface}`}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-slate-600"
                          style={{ backgroundColor: opt.swatches.accent }}
                          title={`Accent: ${opt.swatches.accent}`}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Screen Scale & Touch-Lock Controls */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {SCREEN_SCALE_OPTIONS.map((scaleOpt) => {
                const isSelected = displayPrefs.screenScale === scaleOpt.id;
                return (
                  <button
                    key={scaleOpt.id}
                    type="button"
                    onClick={() => setDisplayPrefs(setScreenScaleMode(scaleOpt.id))}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-sky-500/15 border-sky-400 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-sky-300">
                      <span>{scaleOpt.label}</span>
                      <span className="font-mono text-[10px]">{scaleOpt.zoomPercent}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{scaleOpt.description}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
              <div>
                <span className="text-xs font-bold text-white block">
                  Smooth Touch-Locked Viewport (Prevent Finger Screen Shift)
                </span>
                <span className="text-[11px] text-slate-400">
                  Locks horizontal panning and rubber-band movement so sliders and schematics respond smoothly without moving the screen
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDisplayPrefs(setTouchLockEnabled(!displayPrefs.touchLock))}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors shrink-0 ${
                  displayPrefs.touchLock
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                {displayPrefs.touchLock ? 'Touch Lock Active' : 'Unlocked'}
              </button>
            </div>
          </section>

          {/* 1. Network Status Section with SystemHealthDashboard & Manual Refresh Status Button */}
          <section
            id="settings-network-status-section"
            aria-labelledby="network-status-heading"
            className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <Wifi className="w-4 h-4 text-sky-400" />
                  <h3
                    id="network-status-heading"
                    className="text-xs font-bold text-white uppercase tracking-wider"
                  >
                    Network Status
                  </h3>
                  {renderNetworkStatusBadge()}
                </div>
                <p className="text-[11px] text-slate-400">
                  Real-time connectivity diagnostics and millisecond ping latency across Firestore, Gemini API, and Google Cloud Storage.
                </p>
              </div>

              <button
                id="refresh-network-status-btn"
                type="button"
                onClick={handleRefreshStatus}
                disabled={loading}
                className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold transition-colors flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : 'text-amber-400'}`} />
                <span>{loading ? 'Checking Connectivity...' : 'Refresh Status'}</span>
              </button>
            </div>

            <SystemHealthDashboard
              systemHealth={systemHealth}
              loading={loading}
              onRefresh={handleRefreshStatus}
            />
          </section>

          {/* 2. AI Provider Health Registry */}
          <div className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Provider Health & Modular Registry
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Active: <strong className="text-amber-300 capitalize">{activeProvider}</strong>
              </span>
            </div>

            <div className="space-y-2">
              {providers.map((p) => {
                const isConfigured = p.status === 'CONFIGURED' || p.status === 'READY';
                return (
                  <div 
                    key={p.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl border transition-colors gap-2 ${
                      isConfigured 
                        ? 'bg-slate-900/90 border-slate-700/80 shadow-sm' 
                        : 'bg-slate-900/40 border-slate-800/60 opacity-80'
                    }`}
                  >
                    <div className="flex items-start sm:items-center gap-2.5">
                      <div className="mt-0.5 sm:mt-0">
                        {p.category === 'builtin' ? (
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        ) : p.category === 'primary' ? (
                          <Sparkles className="w-4 h-4 text-amber-400" />
                        ) : (
                          <Cpu className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-xs sm:text-sm">{p.name}</span>
                          {p.category === 'primary' && (
                            <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.2 rounded font-semibold">
                              Primary
                            </span>
                          )}
                          {p.category === 'optional' && (
                            <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded">
                              Optional
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {p.diagnostic}
                        </span>
                      </div>
                    </div>
                    
                    <div className="self-end sm:self-center">
                      {renderStatusBadge(p.status)}
                    </div>
                  </div>
                );
              })}
            </div>
            
            <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
              Anthropic, DeepSeek, OpenRouter, Z.AI/GLM, Hugging Face, and OpenAI are completely optional modular adapters. If optional credentials are not present, the system defaults smoothly to Google Gemini or the Deterministic Local Engineering Engine without failing.
            </p>
          </div>

          {/* Mathematical Typesetting Engine: LaTeX, KaTeX & MathJax */}
          <div className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                  Math Typesetting Engine (LaTeX • KaTeX • MathJax)
                </span>
                <span className="text-[11px] text-slate-400">
                  Render engineering derivations, phasor algebra, and differential equations across lessons, calculators, and AI chats
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-[10px] font-bold self-start sm:self-center">
                KaTeX v0.16 + MathJax v3 Ready
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {([
                { id: 'auto', label: 'Auto (KaTeX + MathJax)', desc: 'Fast KaTeX with MathJax fallback' },
                { id: 'katex', label: 'KaTeX Engine', desc: 'Synchronous HTML & MathML' },
                { id: 'mathjax', label: 'MathJax 3 SVG', desc: 'Full TeX/AMS SVG typesetting' },
                { id: 'latex', label: 'Raw LaTeX Source', desc: 'Inspect copyable TeX syntax' }
              ] as { id: MathEngineMode; label: string; desc: string }[]).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectMathEngine(opt.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    mathEngine === opt.id
                      ? 'bg-amber-500/15 border-amber-500 text-white shadow-sm'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold text-amber-300">{opt.label}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-1">
              <label className="text-[11px] font-semibold text-slate-400 block">
                Live LaTeX / KaTeX / MathJax Equation Sandbox:
              </label>
              <input
                type="text"
                value={previewLatex}
                onChange={(e) => setPreviewLatex(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-amber-300 focus:outline-none focus:border-amber-500"
                placeholder="Enter LaTeX formula..."
              />
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex items-center justify-center min-h-[64px]">
                <MathRenderer latex={previewLatex} block={true} engine={mathEngine} />
              </div>
            </div>
          </div>

          {/* Languages & Locales */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Supported Languages & Explanations:
            </span>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1 bg-slate-900 text-slate-200 rounded-lg border border-slate-800">
                🇺🇸 English (Technical, Rigorous & Plain English)
              </span>
              <span className="px-3 py-1 bg-slate-900 text-amber-300 rounded-lg border border-amber-500/30">
                🇮🇳 ਪੰਜਾਬੀ (Punjabi Technical Summaries & Translations)
              </span>
            </div>
          </div>

          {/* Anti-Hallucination Guardrails */}
          <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-1.5 text-xs text-slate-300">
            <span className="font-bold text-amber-400 uppercase tracking-wider block">
              Factual & Mathematical Integrity Mandate:
            </span>
            <p className="leading-relaxed">
              This application strictly forbids fabricated component values, made-up equation forms, or fake page citations. All calculations adhere to deterministic local execution, Maxwell/Kirchhoff physics, and authoritative textbook reference data.
            </p>
          </div>

        </div>

        {/* Footer & Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row items-center justify-between shrink-0 gap-4">
          <div className="flex items-center">
            <button
              onClick={handleBackupData}
              disabled={backupStatus === 'loading'}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <DownloadCloud className={`w-4 h-4 ${backupStatus === 'success' ? 'text-emerald-400' : backupStatus === 'error' ? 'text-rose-400' : 'text-sky-400'}`} />
              {backupStatus === 'loading' ? 'Exporting...' : backupStatus === 'success' ? 'Exported!' : backupStatus === 'error' ? 'Export Failed' : 'Backup Data'}
            </button>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 w-full sm:w-auto rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors"
          >
            Close Settings
          </button>
        </div>

      </div>
    </div>
  );
};

export default SettingsModal;
