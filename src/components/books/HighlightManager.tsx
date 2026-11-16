import React, { useState, useEffect, useRef } from 'react';
import { 
  Highlighter, 
  Trash2, 
  Copy, 
  Sparkles, 
  Check, 
  Palette,
  FileText
} from 'lucide-react';
import { BookHighlight, HighlightColor } from '../../lib/books/types';
import { 
  saveHighlight, 
  getHighlightsForPage, 
  deleteHighlight, 
  updateHighlightColor 
} from '../../lib/books/annotationsService';

interface HighlightManagerProps {
  bookId: string;
  currentPageNum: number;
  extractedPageText: string;
  onAskAIAboutHighlight?: (text: string) => void;
  onHighlightCreated?: (highlight: BookHighlight) => void;
}

const COLOR_OPTIONS: { id: HighlightColor; name: string; bgClass: string; borderClass: string; textClass: string; dotClass: string }[] = [
  { id: 'yellow', name: 'Yellow', bgClass: 'bg-amber-400/25', borderClass: 'border-amber-400/50', textClass: 'text-amber-300', dotClass: 'bg-amber-400' },
  { id: 'green', name: 'Green', bgClass: 'bg-emerald-400/25', borderClass: 'border-emerald-400/50', textClass: 'text-emerald-300', dotClass: 'bg-emerald-400' },
  { id: 'blue', name: 'Blue', bgClass: 'bg-sky-400/25', borderClass: 'border-sky-400/50', textClass: 'text-sky-300', dotClass: 'bg-sky-400' },
  { id: 'pink', name: 'Pink', bgClass: 'bg-pink-400/25', borderClass: 'border-pink-400/50', textClass: 'text-pink-300', dotClass: 'bg-pink-400' },
  { id: 'orange', name: 'Orange', bgClass: 'bg-orange-400/25', borderClass: 'border-orange-400/50', textClass: 'text-orange-300', dotClass: 'bg-orange-400' },
];

export const HighlightManager: React.FC<HighlightManagerProps> = ({
  bookId,
  currentPageNum,
  extractedPageText,
  onAskAIAboutHighlight,
  onHighlightCreated
}) => {
  const [highlights, setHighlights] = useState<BookHighlight[]>([]);
  const [selectedHighlightId, setSelectedHighlightId] = useState<string | null>(null);
  const [activeColor, setActiveColor] = useState<HighlightColor>('yellow');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Floating selection action toolbar state
  const [selectionRange, setSelectionRange] = useState<{ text: string; x: number; y: number } | null>(null);

  // Load highlights for this specific page
  useEffect(() => {
    let isCurrent = true;
    async function loadPageHighlights() {
      const pageHighlights = await getHighlightsForPage(bookId, currentPageNum);
      if (isCurrent) {
        setHighlights(pageHighlights);
        setSelectedHighlightId(null);
        setSelectionRange(null);
      }
    }
    loadPageHighlights();
    return () => {
      isCurrent = false;
    };
  }, [bookId, currentPageNum]);

  // Listen to document selection changes on mouseup or touchend
  useEffect(() => {
    const handleMouseUp = () => {
      setTimeout(handleSelection, 50);
    };

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchend', handleMouseUp);

    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchend', handleMouseUp);
    };
  }, []);

  // Handle global text selection within the viewer
  const handleSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      setSelectionRange(null);
      return;
    }

    const text = sel.toString().trim();
    if (text.length < 3) {
      setSelectionRange(null);
      return;
    }

    // Capture coordinate for floating toolbar
    try {
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSelectionRange({
          text,
          x: Math.min(window.innerWidth - 240, Math.max(16, rect.left + rect.width / 2 - 100)),
          y: Math.max(10, rect.top - 50)
        });
        return;
      }
    } catch {
      // ignore
    }

    setSelectionRange({
      text,
      x: window.innerWidth / 2 - 100,
      y: 80
    });
  };

  const handleCreateHighlight = async (color: HighlightColor) => {
    if (!selectionRange || !selectionRange.text) return;

    const newHighlight: BookHighlight = {
      id: `hl_${bookId}_${currentPageNum}_${Date.now()}`,
      bookId,
      pageNumber: currentPageNum,
      selectedText: selectionRange.text,
      color,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await saveHighlight(newHighlight);
    setHighlights(prev => [newHighlight, ...prev]);
    setSelectionRange(null);

    // Clear browser selection
    const sel = window.getSelection();
    if (sel) sel.removeAllRanges();

    if (onHighlightCreated) {
      onHighlightCreated(newHighlight);
    }
  };

  const handleDeleteHighlight = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    await deleteHighlight(id);
    setHighlights(prev => prev.filter(h => h.id !== id));
    if (selectedHighlightId === id) setSelectedHighlightId(null);
  };

  const handleChangeColor = async (id: string, newColor: HighlightColor, e?: React.MouseEvent) => {
    e?.stopPropagation();
    await updateHighlightColor(id, newColor);
    setHighlights(prev => prev.map(h => h.id === id ? { ...h, color: newColor } : h));
  };

  const handleCopyText = (text: string, id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <>
      {/* Floating Highlight Toolbar on Selection */}
      {selectionRange && (
        <div 
          style={{ position: 'fixed', top: `${selectionRange.y}px`, left: `${selectionRange.x}px`, zIndex: 60 }}
          className="bg-slate-900 border border-slate-700 shadow-2xl rounded-2xl p-1.5 flex items-center gap-1.5 animate-fadeIn backdrop-blur-md"
        >
          <div className="flex items-center gap-1 px-1 border-r border-slate-700">
            {COLOR_OPTIONS.map(c => (
              <button
                key={c.id}
                onClick={() => handleCreateHighlight(c.id)}
                className={`w-6 h-6 rounded-full ${c.dotClass} hover:scale-110 active:scale-95 transition-transform flex items-center justify-center shadow-sm`}
                title={`Highlight with ${c.name}`}
              >
                <Highlighter className="w-3 h-3 text-slate-950 opacity-80" />
              </button>
            ))}
          </div>

          {onAskAIAboutHighlight && (
            <button
              onClick={() => {
                onAskAIAboutHighlight(selectionRange.text);
                setSelectionRange(null);
              }}
              className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold text-xs flex items-center gap-1 transition-colors border border-amber-500/40"
              title="Explain selected text with AI"
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Ask AI</span>
            </button>
          )}

          <button
            onClick={() => {
              navigator.clipboard.writeText(selectionRange.text);
              setSelectionRange(null);
            }}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            title="Copy selected text"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Page Highlights Display List (Under the PDF Canvas) */}
      {highlights.length > 0 && (
        <div className="w-full max-w-2xl mt-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 text-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2 font-bold text-slate-300">
              <Highlighter className="w-4 h-4 text-amber-400" />
              <span>Page {currentPageNum} Highlights ({highlights.length})</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Survives page turns & restarts</span>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {highlights.map((hl) => {
              const colorConfig = COLOR_OPTIONS.find(c => c.id === hl.color) || COLOR_OPTIONS[0];
              return (
                <div 
                  key={hl.id} 
                  className={`p-3 rounded-xl border ${colorConfig.borderClass} ${colorConfig.bgClass} transition-all space-y-2`}
                >
                  <div className="text-slate-100 font-sans leading-relaxed select-text">
                    "{hl.selectedText}"
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-700/40 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400 text-[10px] mr-1">Color:</span>
                      {COLOR_OPTIONS.map(c => (
                        <button
                          key={c.id}
                          onClick={(e) => handleChangeColor(hl.id, c.id, e)}
                          className={`w-4 h-4 rounded-full ${c.dotClass} ${hl.color === c.id ? 'ring-2 ring-white ring-offset-1 ring-offset-slate-900' : 'opacity-60 hover:opacity-100'} transition-all`}
                          title={`Switch to ${c.name}`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-1">
                      {onAskAIAboutHighlight && (
                        <button
                          onClick={() => onAskAIAboutHighlight(hl.selectedText)}
                          className="px-2 py-0.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-amber-300 flex items-center gap-1 transition-colors"
                          title="Ask AI to explain this highlight"
                        >
                          <Sparkles className="w-3 h-3 text-amber-400" />
                          <span>Explain</span>
                        </button>
                      )}

                      <button
                        onClick={(e) => handleCopyText(hl.selectedText, hl.id, e)}
                        className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                        title="Copy to clipboard"
                      >
                        {copiedId === hl.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={(e) => handleDeleteHighlight(hl.id, e)}
                        className="p-1 text-red-400 hover:text-red-300 rounded hover:bg-slate-800 transition-colors"
                        title="Delete highlight"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};
