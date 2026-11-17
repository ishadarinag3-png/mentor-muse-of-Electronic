import React, { useState, useEffect } from 'react';
import { 
  Highlighter, 
  Trash2, 
  ExternalLink, 
  Copy, 
  Check, 
  Search, 
  X,
  BookOpen
} from 'lucide-react';
import { BookHighlight, HighlightColor } from '../../lib/books/types';
import { getHighlightsForBook, deleteHighlight, updateHighlightColor } from '../../lib/books/annotationsService';

interface BookHighlightsModalProps {
  bookId: string;
  bookTitle: string;
  isOpen: boolean;
  onClose: () => void;
  onNavigateToPage: (pageNumber: number) => void;
  onAskAIAboutHighlight?: (text: string) => void;
}

const COLOR_MAP: Record<HighlightColor, { label: string; border: string; bg: string; dot: string }> = {
  yellow: { label: 'Yellow', border: 'border-amber-400/50', bg: 'bg-amber-400/15', dot: 'bg-amber-400' },
  green: { label: 'Green', border: 'border-emerald-400/50', bg: 'bg-emerald-400/15', dot: 'bg-emerald-400' },
  blue: { label: 'Blue', border: 'border-sky-400/50', bg: 'bg-sky-400/15', dot: 'bg-sky-400' },
  pink: { label: 'Pink', border: 'border-pink-400/50', bg: 'bg-pink-400/15', dot: 'bg-pink-400' },
  orange: { label: 'Orange', border: 'border-orange-400/50', bg: 'bg-orange-400/15', dot: 'bg-orange-400' },
};

export const BookHighlightsModal: React.FC<BookHighlightsModalProps> = ({
  bookId,
  bookTitle,
  isOpen,
  onClose,
  onNavigateToPage,
  onAskAIAboutHighlight
}) => {
  const [highlights, setHighlights] = useState<BookHighlight[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterColor, setFilterColor] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    async function loadAllHighlights() {
      setLoading(true);
      const data = await getHighlightsForBook(bookId);
      setHighlights(data);
      setLoading(false);
    }
    loadAllHighlights();
  }, [bookId, isOpen]);

  if (!isOpen) return null;

  const filteredHighlights = highlights.filter(hl => {
    const matchesColor = filterColor === 'all' || hl.color === filterColor;
    const matchesQuery = !searchQuery.trim() || hl.selectedText.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesColor && matchesQuery;
  });

  const handleDelete = async (id: string) => {
    await deleteHighlight(id);
    setHighlights(prev => prev.filter(h => h.id !== id));
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Highlighter className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">My Highlights</h3>
              <p className="text-xs text-slate-400 truncate max-w-sm">{bookTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="py-4 space-y-3 shrink-0 border-b border-slate-800">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search your highlighted passages"
              placeholder="Search your highlighted passages..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <span className="text-slate-400 text-[11px] mr-1">Filter:</span>
            <button
              onClick={() => setFilterColor('all')}
              className={`px-3 py-1 rounded-xl font-medium transition-all ${
                filterColor === 'all' 
                  ? 'bg-amber-500 text-slate-950 font-bold' 
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              All ({highlights.length})
            </button>
            {(Object.keys(COLOR_MAP) as HighlightColor[]).map((c) => {
              const count = highlights.filter(h => h.color === c).length;
              if (count === 0) return null;
              const cfg = COLOR_MAP[c];
              return (
                <button
                  key={c}
                  onClick={() => setFilterColor(c)}
                  className={`px-3 py-1 rounded-xl font-medium flex items-center gap-1.5 transition-all ${
                    filterColor === c 
                      ? 'bg-slate-700 text-white border border-slate-500 font-bold' 
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                  <span>{cfg.label} ({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Highlights List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {loading ? (
            <div className="text-center py-10 text-xs text-slate-400">Loading highlights from database...</div>
          ) : filteredHighlights.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <Highlighter className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">No highlights found</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Select text in the PDF reader or extracted text view to create permanent highlights.
              </p>
            </div>
          ) : (
            filteredHighlights.map((hl) => {
              const cfg = COLOR_MAP[hl.color] || COLOR_MAP.yellow;
              return (
                <div
                  key={hl.id}
                  className={`p-4 rounded-2xl border ${cfg.border} ${cfg.bg} transition-all space-y-2.5`}
                >
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => {
                        onNavigateToPage(hl.pageNumber);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 hover:underline"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Page {hl.pageNumber}</span>
                    </button>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {new Date(hl.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-100 leading-relaxed select-text font-sans">
                    "{hl.selectedText}"
                  </p>

                  <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-700/40 text-xs">
                    {onAskAIAboutHighlight && (
                      <button
                        onClick={() => {
                          onAskAIAboutHighlight(hl.selectedText);
                          onClose();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 flex items-center gap-1 transition-colors text-[11px]"
                      >
                        Ask AI
                      </button>
                    )}
                    <button
                      onClick={() => handleCopy(hl.selectedText, hl.id)}
                      className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                      title="Copy quote"
                    >
                      {copiedId === hl.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => handleDelete(hl.id)}
                      className="p-1.5 text-red-400 hover:text-red-300 rounded-lg hover:bg-slate-800 transition-colors"
                      title="Delete highlight"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400 shrink-0">
          <span>{filteredHighlights.length} highlights</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
