import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, WifiOff } from 'lucide-react';
import { isChunkLoadError, attemptChunkSelfHeal } from '../../lib/chunkReloadGuard';

interface Props {
  children: ReactNode;
  sectionName?: string;
  onGoToOverview?: () => void;
  onCloseModal?: () => void;
  isModal?: boolean;
}

interface State {
  hasError: boolean;
  error: Error | null;
  retryCount: number;
}

export class SectionErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      retryCount: 0
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[SectionErrorBoundary] Failed loading section "${this.props.sectionName || 'unknown'}":`, error, errorInfo);
    // Self-heal (2026-11-22): a chunk-load failure almost always means
    // this browser is running the PREVIOUS deploy's shell, whose chunk
    // files no longer exist (the server's SPA fallback returns
    // index.html, hence the "not a valid JavaScript MIME type" error
    // Knight hit on the paid-course tab). One full-page reload fetches
    // the fresh shell and cures it. attemptChunkSelfHeal is guarded —
    // it stamps the attempt in sessionStorage and refuses a second
    // automatic reload inside the window, so a genuinely broken build
    // lands on the error screen below instead of looping. Offline
    // devices are excluded: a reload cannot fix a missing connection.
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    if (attemptChunkSelfHeal(error)) {
      window.location.reload();
    }
  }

  handleRetry = () => {
    if (this.state.retryCount >= 3) {
      // Force page reload if multiple retry attempts fail to resolve chunk
      window.location.reload();
      return;
    }
    this.setState((prev) => ({
      hasError: false,
      error: null,
      retryCount: prev.retryCount + 1
    }));
  };

  render() {
    if (this.state.hasError) {
      // Classification shared with the self-heal guard: the MIME-type
      // stale-shell failure ("'text/html' is not a valid JavaScript
      // MIME type") is a chunk error too — before this it fell through
      // and the raw browser message was shown to the learner.
      const isChunkError = isChunkLoadError(this.state.error) || !navigator.onLine;

      if (this.props.isModal) {
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-fadeIn">
            <div className="bg-slate-900 border border-red-500/30 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mx-auto">
                {isChunkError ? <WifiOff className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  Failed to Load {this.props.sectionName || 'Modal'}
                </h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  {isChunkError
                    ? 'A temporary network interruption prevented loading this component.'
                    : this.state.error?.message || 'An unexpected error occurred while rendering this view.'}
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={this.handleRetry}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry ({3 - this.state.retryCount} left)</span>
                </button>
                {this.props.onCloseModal && (
                  <button
                    type="button"
                    onClick={this.props.onCloseModal}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-all"
                  >
                    Close Dialog
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      }

      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto">
            {isChunkError ? <WifiOff className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">
              Unable to load {this.props.sectionName || 'section'}
            </h2>
            <p className="text-sm text-slate-400 max-w-lg mx-auto">
              {isChunkError
                ? 'The required application code could not be downloaded. Check your internet connection or retry.'
                : this.state.error?.message || 'An unexpected rendering error occurred in this view.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleRetry}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Loading</span>
            </button>
            {this.props.onGoToOverview && (
              <button
                type="button"
                onClick={this.props.onGoToOverview}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700 flex items-center gap-2 transition-all"
              >
                <Home className="w-4 h-4 text-slate-400" />
                <span>Return to Overview</span>
              </button>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
