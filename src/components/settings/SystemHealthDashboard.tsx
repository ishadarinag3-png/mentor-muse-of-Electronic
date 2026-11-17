import React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { SystemHealthResponse, SystemServiceHealth } from '../../lib/ai/aiClient';

export const DEFAULT_SYSTEM_HEALTH: SystemHealthResponse = {
  status: 'checking',
  timestamp: new Date().toISOString(),
  gatewayPingMs: 0,
  services: {
    // FA-074: no `target` values — the server no longer returns them (they
    // broadcast the GCP project ID / storage bucket), and the placeholder
    // defaults must not hardcode them either.
    firestore: {
      service: 'Firestore',
      status: 'CONNECTED',
      latencyMs: 0,
      detail: 'Probing Firestore connection...'
    },
    gemini: {
      service: 'Gemini API',
      status: 'CONNECTED',
      latencyMs: 0,
      detail: 'Probing Gemini API gateway...'
    },
    gcs: {
      service: 'Google Cloud Storage (GCS)',
      status: 'CONNECTED',
      latencyMs: 0,
      detail: 'Probing GCS storage bucket...'
    }
  }
};

export interface SystemHealthDashboardProps {
  systemHealth: SystemHealthResponse;
  loading?: boolean;
  onRefresh?: () => void;
}

export const SystemHealthDashboard: React.FC<SystemHealthDashboardProps> = ({
  systemHealth,
  loading = false,
  onRefresh
}) => {
  const renderServiceStatusBadge = (status: SystemServiceHealth['status']) => {
    switch (status) {
      case 'CONNECTED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3" />
            CONNECTED
          </span>
        );
      case 'FALLBACK':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
            <ShieldCheck className="w-3 h-3" />
            FALLBACK READY
          </span>
        );
      case 'DEGRADED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
            <AlertTriangle className="w-3 h-3" />
            DEGRADED
          </span>
        );
      case 'OFFLINE':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
            <AlertTriangle className="w-3 h-3" />
            OFFLINE
          </span>
        );
    }
  };

  const getLatencyColorClass = (ms: number) => {
    if (ms <= 0) return 'text-slate-400 border-slate-700 bg-slate-900';
    if (ms < 150) return 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10';
    if (ms < 400) return 'text-amber-300 border-amber-500/30 bg-amber-500/10';
    return 'text-rose-300 border-rose-500/30 bg-rose-500/10';
  };

  const healthCards: {
    key: 'firestore' | 'gemini' | 'gcs';
    icon: React.ReactNode;
    data: SystemServiceHealth;
  }[] = [
    {
      key: 'firestore',
      icon: <Database className="w-4 h-4 text-amber-400" />,
      data: systemHealth.services.firestore
    },
    {
      key: 'gemini',
      icon: <Sparkles className="w-4 h-4 text-sky-400" />,
      data: systemHealth.services.gemini
    },
    {
      key: 'gcs',
      icon: <HardDrive className="w-4 h-4 text-emerald-400" />,
      data: systemHealth.services.gcs
    }
  ];

  return (
    <div id="system-health-dashboard" className="space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Cloud Service Probes (Firestore • Gemini API • GCS)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3 text-sky-400" />
            Gateway RTT:{' '}
            <strong className="text-sky-300">
              {systemHealth.gatewayPingMs > 0 ? `${systemHealth.gatewayPingMs} ms` : '—'}
            </strong>
          </span>
          <span>
            Last Checked:{' '}
            <strong className="text-slate-300">
              {new Date(systemHealth.timestamp).toLocaleTimeString()}
            </strong>
          </span>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-sans font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin text-amber-400' : 'text-amber-400'}`} />
              <span>{loading ? 'Checking...' : 'Re-probe'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {healthCards.map(({ key, icon, data }) => (
          <div
            key={key}
            id={`health-card-${key}`}
            className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {icon}
                  <span className="font-bold text-white text-xs truncate">{data.service}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                {renderServiceStatusBadge(data.status)}
                <span
                  id={`health-latency-${key}`}
                  className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${getLatencyColorClass(
                    data.latencyMs
                  )}`}
                >
                  {data.latencyMs > 0 ? `${data.latencyMs} ms` : '— ms'}
                </span>
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-slate-800/80">
              {/* FA-074: target is no longer returned by the server; render
                  the row only if a payload still carries one. */}
              {data.target && (
                <div className="text-[11px] font-mono text-slate-400 truncate" title={data.target}>
                  Target: <span className="text-slate-300">{data.target}</span>
                </div>
              )}
              <p className="text-[11px] text-slate-400 leading-snug">{data.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SystemHealthDashboard;
