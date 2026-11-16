import React, { useState, useEffect } from 'react';
import { 
  Download, 
  FileText, 
  BookmarkCheck, 
  Highlighter, 
  GraduationCap, 
  X, 
  Check, 
  Copy, 
  ExternalLink,
  BookOpen,
  Calendar,
  Sparkles,
  Layers,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { 
  CompiledLearningFootprint, 
  compileLearningFootprint, 
  downloadFootprintAsJSON, 
  downloadFootprintAsMarkdown 
} from '../../lib/study/learningFootprintService';

interface LearningFootprintModalProps {
  isOpen: boolean;
  onClose: () => void;
  localNotes: Record<string, { id: string; page: number; text: string; date: string; quote?: string }[]>;
  localBookmarks: Record<string, number[]>;
  completedLessonIds?: string[];
  activeLesson?: {
    id: string;
    title: string;
    moduleTitle: string;
  };
  onOpenBookAtPage?: (bookId: string, pageNumber: number) => void;
}

export const LearningFootprintModal: React.FC<LearningFootprintModalProps> = ({
  isOpen,
  onClose,
  localNotes,
  localBookmarks,
  completedLessonIds = [],
  activeLesson,
  onOpenBookAtPage
}) => {
  const [footprint, setFootprint] = useState<CompiledLearningFootprint | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'notes' | 'bookmarks' | 'highlights' | 'raw_json'>('overview');

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    async function loadFootprint() {
      setLoading(true);
      try {
        const compiled = await compileLearningFootprint({
          localNotes,
          localBookmarks,
          completedLessonIds,
          activeLesson
        });
        if (isMounted) {
          setFootprint(compiled);
        }
      } catch (err) {
        console.error('Failed to compile learning footprint:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadFootprint();

    return () => {
      isMounted = false;
    };
  }, [isOpen, localNotes, localBookmarks, completedLessonIds, activeLesson]);

  if (!isOpen) return null;

  const handleCopyJSON = () => {
    if (!footprint) return;
    navigator.clipboard.writeText(JSON.stringify(footprint, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    if (!footprint) return;
    downloadFootprintAsJSON(footprint);
  };

  const handleDownloadMarkdown = () => {
    if (!footprint) return;
    downloadFootprintAsMarkdown(footprint);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-fadeIn">
        
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/70 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 p-0.5 shadow-md shadow-amber-500/20 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-white truncate flex items-center gap-2">
                <span>Personal Learning Footprint</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Review & Export
                </span>
              </h3>
              <p className="text-xs text-slate-400 truncate">
                Comprehensive audit of your notes, bookmarked pages, and study annotations
              </p>
            </div>
          </div>
          <button
            id="close-footprint-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors shrink-0 ml-2"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 sm:px-6 pt-3 border-b border-slate-800 bg-slate-950/30 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          <button
            id="footprint-tab-overview"
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-2 border-b-2 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Overview</span>
          </button>

          <button
            id="footprint-tab-notes"
            onClick={() => setActiveTab('notes')}
            className={`px-3 py-2 border-b-2 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'notes'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-blue-400" />
            <span>Saved Notes</span>
            {footprint && (
              <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px] text-slate-300">
                {footprint.metadata.totalNotes}
              </span>
            )}
          </button>

          <button
            id="footprint-tab-bookmarks"
            onClick={() => setActiveTab('bookmarks')}
            className={`px-3 py-2 border-b-2 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'bookmarks'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Bookmarks</span>
            {footprint && (
              <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px] text-slate-300">
                {footprint.metadata.totalBookmarks}
              </span>
            )}
          </button>

          <button
            id="footprint-tab-highlights"
            onClick={() => setActiveTab('highlights')}
            className={`px-3 py-2 border-b-2 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'highlights'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Highlighter className="w-3.5 h-3.5 text-emerald-400" />
            <span>Highlights</span>
            {footprint && (
              <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px] text-slate-300">
                {footprint.metadata.totalHighlights}
              </span>
            )}
          </button>

          <button
            id="footprint-tab-json"
            onClick={() => setActiveTab('raw_json')}
            className={`px-3 py-2 border-b-2 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'raw_json'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="font-mono text-xs text-sky-400">&#123; &#125;</span>
            <span>Raw Object</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
              <p className="text-xs text-slate-400 font-medium">Compiling study data & storage records...</p>
            </div>
          ) : !footprint ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              Unable to compile learning footprint.
            </div>
          ) : (
            <>
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Current Lesson Badge */}
                  {activeLesson && (
                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                      <GraduationCap className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                          Active Study Session
                        </span>
                        <h4 className="text-sm font-bold text-white">{activeLesson.title}</h4>
                        <p className="text-xs text-slate-400">{activeLesson.moduleTitle}</p>
                      </div>
                    </div>
                  )}

                  {/* High-level metrics grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Saved Notes</span>
                        <FileText className="w-4 h-4 text-blue-400" />
                      </div>
                      <div className="text-2xl font-bold text-white font-mono">{footprint.metadata.totalNotes}</div>
                      <p className="text-[10px] text-slate-500">Across all textbooks</p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Bookmarks</span>
                        <BookmarkCheck className="w-4 h-4 text-amber-400" />
                      </div>
                      <div className="text-2xl font-bold text-white font-mono">{footprint.metadata.totalBookmarks}</div>
                      <p className="text-[10px] text-slate-500">Bookmarked pages</p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Highlights</span>
                        <Highlighter className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div className="text-2xl font-bold text-white font-mono">{footprint.metadata.totalHighlights}</div>
                      <p className="text-[10px] text-slate-500">Color-coded excerpts</p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Completed</span>
                        <Check className="w-4 h-4 text-sky-400" />
                      </div>
                      <div className="text-2xl font-bold text-white font-mono">{footprint.metadata.completedLessonsCount}</div>
                      <p className="text-[10px] text-slate-500">Curriculum lessons</p>
                    </div>
                  </div>

                  {/* Active textbooks footprint list */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Textbooks with Activity ({footprint.learningSummary.totalBooksReferenced})
                    </h4>
                    {footprint.learningSummary.booksWithActivity.length === 0 ? (
                      <div className="p-6 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-500">
                        No textbook annotations or notes recorded yet. Bookmark pages or create notes while studying to build your footprint!
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {footprint.learningSummary.booksWithActivity.map((bKey) => {
                          const noteData = footprint.notesByBook[bKey];
                          const bmData = footprint.bookmarksByBook[bKey];
                          const hlData = footprint.highlightsByBook[bKey];
                          const title = noteData?.bookTitle || bmData?.bookTitle || hlData?.bookTitle || bKey;
                          const author = noteData?.author || bmData?.author || hlData?.author || '';

                          return (
                            <div 
                              key={bKey}
                              className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4"
                            >
                              <div className="min-w-0">
                                <h5 className="text-xs font-bold text-white truncate flex items-center gap-2">
                                  <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                  <span>{title}</span>
                                </h5>
                                {author && <p className="text-[11px] text-slate-400 truncate">{author}</p>}
                              </div>

                              <div className="flex items-center gap-2 shrink-0 text-xs">
                                {noteData && noteData.notes.length > 0 && (
                                  <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 text-[10px] font-mono">
                                    {noteData.notes.length} notes
                                  </span>
                                )}
                                {bmData && bmData.bookmarkedPages.length > 0 && (
                                  <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 text-[10px] font-mono">
                                    {bmData.bookmarkedPages.length} bookmarks
                                  </span>
                                )}
                                {hlData && hlData.highlights.length > 0 && (
                                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-mono">
                                    {hlData.highlights.length} highlights
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: SAVED NOTES */}
              {activeTab === 'notes' && (
                <div className="space-y-4">
                  {Object.keys(footprint.notesByBook).length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 bg-slate-950/60 rounded-xl border border-slate-800">
                      No saved notes found. Take notes on any textbook page in the Reader to see them compiled here.
                    </div>
                  ) : (
                    Object.entries(footprint.notesByBook).map(([bKey, bData]) => (
                      <div key={bKey} className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                          <div>
                            <h4 className="text-sm font-bold text-white flex items-center gap-2">
                              <BookOpen className="w-4 h-4 text-blue-400" />
                              <span>{bData.bookTitle}</span>
                            </h4>
                            <p className="text-[11px] text-slate-400">{bData.author}</p>
                          </div>
                          <span className="text-xs font-mono text-blue-400 font-semibold">
                            {bData.notes.length} {bData.notes.length === 1 ? 'note' : 'notes'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5">
                          {bData.notes.map((n) => (
                            <div 
                              key={n.id}
                              className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs"
                            >
                              <div className="flex items-center justify-between text-[11px] text-slate-400">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-amber-400 font-mono">Page {n.page}</span>
                                  <span>•</span>
                                  <span>{new Date(n.date).toLocaleDateString()}</span>
                                </div>
                                {onOpenBookAtPage && (
                                  <button
                                    onClick={() => {
                                      onOpenBookAtPage(bKey, n.page);
                                      onClose();
                                    }}
                                    className="text-[10px] text-sky-400 hover:text-sky-300 flex items-center gap-1 font-semibold"
                                  >
                                    <span>Jump to Page</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </button>
                                )}
                              </div>

                              {n.quote && (
                                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-amber-300/90 italic">
                                  "{n.quote}"
                                </div>
                              )}

                              <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{n.text}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: BOOKMARKS */}
              {activeTab === 'bookmarks' && (
                <div className="space-y-4">
                  {Object.keys(footprint.bookmarksByBook).length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 bg-slate-950/60 rounded-xl border border-slate-800">
                      No bookmarks saved yet. Click the bookmark icon in the textbook reader toolbar to bookmark key pages.
                    </div>
                  ) : (
                    Object.entries(footprint.bookmarksByBook).map(([bKey, bData]) => (
                      <div key={bKey} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                              <BookOpen className="w-4 h-4 text-amber-400" />
                              <span>{bData.bookTitle}</span>
                            </h4>
                            <p className="text-[11px] text-slate-400">{bData.author}</p>
                          </div>
                          <span className="text-xs font-mono text-amber-400 font-semibold">
                            {bData.bookmarkedPages.length} {bData.bookmarkedPages.length === 1 ? 'page' : 'pages'}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          {bData.bookmarkedPages.map((pg) => (
                            <button
                              key={pg}
                              onClick={() => {
                                if (onOpenBookAtPage) {
                                  onOpenBookAtPage(bKey, pg);
                                  onClose();
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-mono text-slate-200 hover:text-amber-300 transition-colors flex items-center gap-1.5"
                              title={`Jump to Page ${pg}`}
                            >
                              <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" />
                              <span>Page {pg}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 4: HIGHLIGHTS */}
              {activeTab === 'highlights' && (
                <div className="space-y-4">
                  {Object.keys(footprint.highlightsByBook).length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 bg-slate-950/60 rounded-xl border border-slate-800">
                      No text highlights stored yet. Select text in the PDF reader to highlight key formulas and principles.
                    </div>
                  ) : (
                    Object.entries(footprint.highlightsByBook).map(([bKey, bData]) => (
                      <div key={bKey} className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                          <h4 className="text-sm font-bold text-white flex items-center gap-2">
                            <Highlighter className="w-4 h-4 text-emerald-400" />
                            <span>{bData.bookTitle}</span>
                          </h4>
                          <span className="text-xs font-mono text-emerald-400">
                            {bData.highlights.length} highlights
                          </span>
                        </div>

                        <div className="space-y-2">
                          {bData.highlights.map((hl) => (
                            <div 
                              key={hl.id} 
                              className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs"
                            >
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-amber-400 font-mono">Page {hl.pageNumber}</span>
                                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-slate-900 border border-slate-800 text-slate-400">
                                  {hl.color}
                                </span>
                              </div>
                              <p className="text-slate-200 italic">"{hl.text}"</p>
                              {hl.note && (
                                <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-900">
                                  Note: {hl.note}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 5: RAW JSON OBJECT */}
              {activeTab === 'raw_json' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      Standard JSON structure with all verified identifiers, dates, and page citations
                    </span>
                    <button
                      id="copy-footprint-json-btn"
                      onClick={handleCopyJSON}
                      className="flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                    </button>
                  </div>
                  <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-emerald-400 overflow-x-auto max-h-[50vh] leading-relaxed">
                    {JSON.stringify(footprint, null, 2)}
                  </pre>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer with Download Actions */}
        <div className="p-4 sm:px-6 border-t border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Compiled locally from verified records (no network transmission required)</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              id="download-footprint-md-btn"
              onClick={handleDownloadMarkdown}
              disabled={!footprint}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors disabled:opacity-40"
              title="Download as readable Markdown document"
            >
              <FileText className="w-3.5 h-3.5 text-blue-400" />
              <span>Download Markdown</span>
            </button>

            <button
              id="download-footprint-json-btn"
              onClick={handleDownloadJSON}
              disabled={!footprint}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-bold shadow-md shadow-amber-500/20 transition-all disabled:opacity-40"
              title="Download structured JSON summary object"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Footprint (.JSON)</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
