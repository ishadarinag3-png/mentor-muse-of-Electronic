import React from 'react';
import { Loader2 } from 'lucide-react';

interface LazySectionFallbackProps {
  section?: 'curriculum' | 'syllabus' | 'books' | 'calculator' | 'workbench' | 'mentor' | 'research' | 'modal' | string;
  label?: string;
}

export const LazySectionFallback: React.FC<LazySectionFallbackProps> = ({
  section = 'curriculum',
  label
}) => {
  if (section === 'modal') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-fadeIn"
        role="status"
        aria-label={label || 'Loading dialog...'}
      >
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-md w-full shadow-2xl flex flex-col items-center text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{label || 'Loading Experience...'}</h3>
            <p className="text-xs text-slate-400 mt-1">Preparing verified engineering tools & assets</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-pulse"
      role="status"
      aria-label={label || `Loading ${section} section...`}
    >
      {/* 1. Header Banner Skeleton */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-4">
        <div className="h-6 w-48 bg-slate-800 rounded-full" />
        <div className="h-10 w-3/4 max-w-xl bg-slate-800 rounded-2xl" />
        <div className="h-4 w-full max-w-2xl bg-slate-800/60 rounded-lg" />
        <div className="flex gap-3 pt-2">
          <div className="h-10 w-36 bg-slate-800 rounded-xl" />
          <div className="h-10 w-44 bg-slate-800/50 rounded-xl" />
        </div>
      </div>

      {/* 2. Top Filter / Metrics Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-2">
            <div className="h-3 w-20 bg-slate-800 rounded" />
            <div className="h-8 w-16 bg-slate-800/80 rounded" />
            <div className="h-2.5 w-24 bg-slate-800/40 rounded" />
          </div>
        ))}
      </div>

      {/* 3. Card Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-800" />
            <div className="h-5 w-40 bg-slate-800 rounded" />
            <div className="space-y-2">
              <div className="h-3.5 w-full bg-slate-800/60 rounded" />
              <div className="h-3.5 w-5/6 bg-slate-800/60 rounded" />
            </div>
            <div className="h-8 w-28 bg-slate-800/40 rounded-lg pt-2" />
          </div>
        ))}
      </div>
    </div>
  );
};
