import React from 'react';
import {
  ChevronRight,
  Home,
  FolderTree,
  GraduationCap,
  Layers,
  Folder,
  BookOpen,
  FileText,
  Sparkles,
  Calculator,
  Cpu,
  Compass,
  FlaskConical,
  Rocket,
  CornerUpLeft
} from 'lucide-react';

export interface BreadcrumbSegment {
  id: string;
  label: string;
  badge?: string;
  iconType?:
    | 'home'
    | 'syllabus'
    | 'curriculum'
    | 'level'
    | 'folder'
    | 'module'
    | 'chapter'
    | 'topic'
    | 'lesson'
    | 'lab'
    | 'project'
    | 'book'
    | 'calculator'
    | 'workbench'
    | 'mentor'
    | 'research';
  onClick?: () => void;
  isCurrent?: boolean;
}

export interface BreadcrumbTrailProps {
  segments: BreadcrumbSegment[];
  contextSummary?: string;
  onStepUp?: () => void;
  stepUpLabel?: string;
}

const renderSegmentIcon = (iconType?: BreadcrumbSegment['iconType'], isCurrent?: boolean) => {
  const colorClass = isCurrent ? 'text-amber-400' : 'text-slate-400 group-hover:text-amber-300';
  switch (iconType) {
    case 'home':
      return <Home className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'syllabus':
      return <FolderTree className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'curriculum':
      return <GraduationCap className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'level':
      return <Layers className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'folder':
      return <Folder className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'module':
      return <Compass className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'chapter':
    case 'book':
      return <BookOpen className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'topic':
    case 'lesson':
      return <FileText className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'lab':
      return <FlaskConical className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'project':
      return <Rocket className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'calculator':
      return <Calculator className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'workbench':
      return <Cpu className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'mentor':
      return <Sparkles className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    case 'research':
      return <Compass className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} />;
    default:
      return null;
  }
};

export const BreadcrumbTrail: React.FC<BreadcrumbTrailProps> = ({
  segments,
  contextSummary,
  onStepUp,
  stepUpLabel
}) => {
  if (!segments || segments.length === 0) return null;

  return (
    <div className="bg-slate-950/90 border-b border-slate-800/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        <nav
          id="viewport-breadcrumb-trail"
          aria-label="Hierarchy Breadcrumb Navigation"
          className="flex items-center min-w-0 flex-1 overflow-x-auto no-scrollbar"
        >
          <ol className="flex items-center gap-1 sm:gap-1.5 text-xs whitespace-nowrap">
            {segments.map((segment, index) => {
              const isLast = index === segments.length - 1 || Boolean(segment.isCurrent);
              const isClickable = Boolean(segment.onClick) && !isLast;

              return (
                <li key={segment.id} className="flex items-center gap-1 sm:gap-1.5">
                  {index > 0 && (
                    <ChevronRight
                      className="w-3.5 h-3.5 text-slate-600 shrink-0"
                      aria-hidden="true"
                    />
                  )}

                  {isClickable ? (
                    <button
                      id={`breadcrumb-item-${segment.id}`}
                      type="button"
                      onClick={segment.onClick}
                      className="group inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-slate-300 hover:text-amber-300 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                      title={`Navigate to ${segment.label}`}
                    >
                      {renderSegmentIcon(segment.iconType, false)}
                      {segment.badge && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-slate-800 text-amber-300/90 border border-slate-700">
                          {segment.badge}
                        </span>
                      )}
                      <span className="max-w-[180px] sm:max-w-[240px] truncate">{segment.label}</span>
                    </button>
                  ) : (
                    <span
                      id={`breadcrumb-current-${segment.id}`}
                      aria-current={isLast ? 'page' : undefined}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold ${
                        isLast
                          ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30 shadow-sm'
                          : 'text-slate-400'
                      }`}
                      title={segment.label}
                    >
                      {renderSegmentIcon(segment.iconType, isLast)}
                      {segment.badge && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-200 border border-amber-500/30">
                          {segment.badge}
                        </span>
                      )}
                      <span className="max-w-[200px] sm:max-w-[300px] truncate">{segment.label}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {contextSummary && (
            <span
              id="breadcrumb-context-summary"
              className="text-[11px] font-mono text-slate-400 bg-slate-900/90 border border-slate-800 px-2.5 py-1 rounded-lg"
            >
              {contextSummary}
            </span>
          )}

          {onStepUp && segments.length > 2 && (
            <button
              id="breadcrumb-step-up-btn"
              type="button"
              onClick={onStepUp}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-[11px] font-semibold transition-colors"
              title={stepUpLabel || 'Navigate up one hierarchy level'}
            >
              <CornerUpLeft className="w-3 h-3 text-amber-400" />
              <span>{stepUpLabel || 'Up Level'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BreadcrumbTrail;
