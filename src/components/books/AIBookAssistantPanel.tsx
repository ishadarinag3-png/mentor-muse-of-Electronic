import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  BookOpen, 
  Zap, 
  Calculator as CalcIcon, 
  GraduationCap, 
  HelpCircle, 
  Globe, 
  Layers, 
  Loader2, 
  FileText, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  Copy, 
  Wifi, 
  WifiOff,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Bookmark
} from 'lucide-react';
import { BookMetadata, BookAIContext, ReaderAIContext } from '../../lib/books/types';
import { queryMentorAI, AskAIMessage, fetchProviderHealth } from '../../lib/ai/aiClient';
import { getBookTruthReport } from '../../lib/books/sourceTruthLayer';
import { useNetwork } from '../common/NetworkProvider';
import { MathTextRenderer } from '../common/MathRenderer';

interface AIBookAssistantPanelProps {
  book: BookMetadata;
  currentPageNum: number;
  pageText?: string;
  selectedText?: string;
  currentLessonId?: string;
  currentLessonTitle?: string;
  onClearSelectedText?: () => void;
  onOpenCurriculumTopic?: (topicId: string) => void;
  onOpenCalculatorFormula?: (formulaId: string) => void;
  onOpenWorkbenchPreset?: (presetId: string) => void;
}

export const AIBookAssistantPanel: React.FC<AIBookAssistantPanelProps> = ({
  book,
  currentPageNum,
  pageText,
  selectedText,
  currentLessonId,
  currentLessonTitle,
  onClearSelectedText,
  onOpenCurriculumTopic,
  onOpenCalculatorFormula,
  onOpenWorkbenchPreset
}) => {
  const { status: networkStatus } = useNetwork();
  
  const [messages, setMessages] = useState<AskAIMessage[]>([
    {
      role: 'assistant',
      content: `Hello! I am your AI Reading Assistant for **${book.title}** (${book.edition}). 

Ask me anything about Page ${currentPageNum}, click a prompt shortcut below, or highlight text in the PDF to explain!`
    }
  ]);

  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [activeProviderName, setActiveProviderName] = useState<string>('Checking AI status...');
  const [isOnlineLLM, setIsOnlineLLM] = useState<boolean>(true);
  const [expandedEvidence, setExpandedEvidence] = useState<Record<number, boolean>>({});

  // Fetch active provider health
  useEffect(() => {
    if (networkStatus === 'OFFLINE') {
      setActiveProviderName('OFFLINE MODE');
      setIsOnlineLLM(false);
      return;
    }
    async function checkHealth() {
      const health = await fetchProviderHealth();
      if (health) {
        const active = health.providers.find(p => p.id === health.activeProvider);
        if (active) {
          setActiveProviderName(active.name);
          setIsOnlineLLM(active.category !== 'builtin' && (active.status === 'CONFIGURED' || active.status === 'READY'));
        } else {
          setActiveProviderName('Deterministic Engine (Offline)');
          setIsOnlineLLM(false);
        }
      } else {
        setActiveProviderName('Local Physics Engine');
        setIsOnlineLLM(false);
      }
    }
    checkHealth();
  }, [networkStatus]);

  const quickPills = [
    { label: 'Explain this page', prompt: 'Please explain the core concepts on this page in clear detail.', mode: 'EXPLAIN_PAGE' },
    { label: 'Explain simply (ELI5)', prompt: 'Explain this page simply using an intuitive analogy.', mode: 'SIMPLIFY' },
    { label: 'ਪੰਜਾਬੀ ਵਿੱਚ ਵਿਆਖਿਆ', prompt: 'ਇਸ ਪੰਨੇ ਦੇ ਮੁੱਖ ਇੰਜੀਨੀਅਰਿੰਗ ਨੁਕਤੇ ਸਰਲ ਪੰਜਾਬੀ ਵਿੱਚ ਸਮਝਾਓ।', mode: 'PUNJABI' },
    { label: 'Deep physics dive', prompt: 'What are the microscopic semiconductor/physical laws governing this page?', mode: 'DEEP_DIVE' },
    { label: 'Mathematical model', prompt: 'Show the step-by-step mathematical model and equation derivations for this topic.', mode: 'MATHEMATICAL' },
    { label: 'Practical circuit interpretation', prompt: 'How is this concept wired and measured on a real breadboard or PCB?', mode: 'CIRCUIT_CONNECT' },
    { label: 'Connect to my lesson', prompt: `How does this page relate directly to my current lesson: "${currentLessonTitle || 'Current Lesson'}"?`, mode: 'LESSON_CONNECT' },
    { label: 'Quiz me on this page', prompt: 'Generate 2 practice quiz questions with answer explanations based strictly on this page.', mode: 'PRACTICE_QUESTIONS' }
  ];

  // Track active page and book for request cancellation/stale request prevention
  const pageRef = React.useRef(currentPageNum);
  const bookRef = React.useRef(book.bookId || book.id || '');
  useEffect(() => {
    pageRef.current = currentPageNum;
    bookRef.current = book.bookId || book.id || '';
  }, [currentPageNum, book]);

  const handleSend = async (customPrompt?: string, mode: string = 'GENERAL') => {
    const textToSend = customPrompt || inputValue;
    if (!textToSend.trim()) return;

    if (networkStatus === 'OFFLINE') {
      setMessages(prev => [
        ...prev,
        { role: 'user', content: textToSend },
        { 
          role: 'assistant', 
          content: 'Cloud AI is unavailable while offline. Please connect to the internet to query remote AI providers.',
          provider: 'OFFLINE MODE',
          sourceType: 'DETERMINISTIC_ENGINE'
        }
      ]);
      setInputValue('');
      return;
    }

    // Capture exact context snapshot at time of user action
    const capturedPageNum = currentPageNum;
    const capturedBookId = book.bookId || book.id || '';

    const newMessages: AskAIMessage[] = [
      ...messages,
      { role: 'user', content: textToSend }
    ];

    setMessages(newMessages);
    setInputValue('');
    setLoading(true);

    const cleanPageText = pageText && pageText.trim().length > 0 && pageText !== 'PAGE_TEXT_UNAVAILABLE' 
      ? pageText.trim() 
      : undefined;

    const readerContext: Partial<ReaderAIContext> = {
      bookId: capturedBookId,
      documentId: book.storageIdentifier || book.documentId || `doc_${capturedBookId}`,
      title: book.title,
      author: book.author,
      edition: book.edition,
      currentPage: capturedPageNum,
      totalPages: book.totalPages || 1,
      pageText: cleanPageText,
      selectedText: selectedText || null,
      selectionPage: selectedText ? capturedPageNum : null,
      currentLessonId,
      currentLessonTitle
    };

    try {
      const res = await queryMentorAI({
        prompt: textToSend,
        context: newMessages.slice(-6),
        bookContext: readerContext,
        mode
      });

      // Stale Request Prevention: Ignore response if user navigated away to another page
      if (pageRef.current !== capturedPageNum || bookRef.current !== capturedBookId) {
        console.warn(`[STALE_REQUEST_PREVENTED] Discarded response for Page ${capturedPageNum} because user navigated to Page ${pageRef.current}.`);
        setLoading(false);
        return;
      }

      // Synchronize provider status with actual response source
      if (res.sourceType === 'DETERMINISTIC_ENGINE' || res.isFallback) {
        setActiveProviderName('Deterministic Local Physics Engine');
        setIsOnlineLLM(false);
      } else {
        setActiveProviderName(res.provider || 'Google Gemini');
        setIsOnlineLLM(true);
      }

      setMessages([
        ...newMessages,
        { 
          role: 'assistant', 
          content: res.text,
          provider: res.sourceType === 'DETERMINISTIC_ENGINE' ? 'Deterministic Local Physics Engine' : (res.provider || 'Google Gemini'),
          model: res.model,
          sourceType: res.sourceType,
          pageNumber: capturedPageNum,
          groundedAnswer: res.groundedAnswer
        }
      ]);
    } catch (err) {
      if (pageRef.current !== capturedPageNum || bookRef.current !== capturedBookId) {
        setLoading(false);
        return;
      }

      setActiveProviderName('Deterministic Local Physics Engine');
      setIsOnlineLLM(false);

      setMessages([
        ...newMessages,
        { 
          role: 'assistant', 
          content: `I cannot reliably read the current page text, so I cannot claim that the explanation is based on this page. Switching to local offline engine.`,
          provider: 'Deterministic Local Physics Engine',
          sourceType: 'DETERMINISTIC_ENGINE',
          pageNumber: capturedPageNum
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyMessage = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const toggleEvidence = (idx: number) => {
    setExpandedEvidence(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800 text-slate-100 select-text">
      
      {/* Header */}
      <div className="p-3.5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <span>Book AI Assistant</span>
              <span className="px-1.5 py-0.2 text-[11px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded">
                p.{currentPageNum}
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 truncate max-w-xs">{book.title}</p>
          </div>
        </div>

        {/* Status Badges */}
        {(() => {
          const truthReport = getBookTruthReport(book.bookId || book.id || '');
          return (
            <div className="flex items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                truthReport.ragStatus === 'VERIFIED'
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}>
                {truthReport.ragStatus === 'VERIFIED' ? 'RAG INDEXED' : 'RAG UNAVAILABLE'}
              </span>

              <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono">
                {isOnlineLLM ? (
                  <Wifi className="w-3 h-3 text-emerald-400" />
                ) : (
                  <WifiOff className="w-3 h-3 text-amber-400" />
                )}
                <span className={isOnlineLLM ? 'text-emerald-300' : 'text-amber-300'}>
                  {isOnlineLLM ? activeProviderName : 'Local Mode'}
                </span>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Current Page Context Indicator */}
      <div className="px-3.5 py-1.5 bg-slate-950/90 border-b border-slate-800/80 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-1.5 text-slate-300">
          <span className="text-slate-400">Page Context:</span>
          <span className="font-bold text-amber-400">p.{currentPageNum}</span>
        </div>
        <div className="flex items-center gap-1.5 font-mono">
          <span className={`w-1.5 h-1.5 rounded-full ${pageText && pageText !== 'PAGE_TEXT_UNAVAILABLE' ? 'bg-emerald-400' : 'bg-slate-500'}`} />
          <span className={pageText && pageText !== 'PAGE_TEXT_UNAVAILABLE' ? 'text-emerald-300' : 'text-slate-400'}>
            {pageText && pageText !== 'PAGE_TEXT_UNAVAILABLE' ? 'Real Text Grounded' : 'Text Unavailable'}
          </span>
        </div>
      </div>

      {/* Selected Text Popover Banner */}
      {selectedText && (
        <div className="p-3 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-amber-300 truncate mr-2">
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Selected: "{selectedText}"</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => handleSend(`Explain this selected passage from page ${currentPageNum}: "${selectedText}"`, 'SIMPLIFY')}
              className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-colors text-[11px]"
            >
              Explain Excerpt
            </button>
            {onClearSelectedText && (
              <button onClick={onClearSelectedText} className="text-slate-400 hover:text-white px-1">
                ✕
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quick Action Pills */}
      <div className="p-2.5 bg-slate-950/40 border-b border-slate-800/80 overflow-x-auto no-scrollbar flex items-center gap-1.5">
        {quickPills.map((pill, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(pill.prompt, pill.mode)}
            disabled={loading}
            className="whitespace-nowrap px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-all"
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          const ga = msg.groundedAnswer;
          const isExpanded = !!expandedEvidence[idx];

          return (
            <div
              key={idx}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-1 px-1">
                <span>{isUser ? 'You' : 'AI Assistant'}</span>
                {!isUser && (
                  <span className="text-emerald-400 bg-emerald-500/10 px-1 rounded border border-emerald-500/20">
                    [{book.title}, p.{msg.pageNumber || currentPageNum}]
                  </span>
                )}
              </div>

              <div
                className={`max-w-[92%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  isUser
                    ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none'
                    : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none shadow-sm'
                }`}
              >
                {isUser ? msg.content : <MathTextRenderer text={msg.content} />}

                {/* Grounding & Evidence Layer */}
                {!isUser && ga && (
                  <div className="mt-3 pt-2.5 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className={`w-3.5 h-3.5 ${ga.sourceStatus === 'VERIFIED' ? 'text-emerald-400' : (ga.sourceStatus === 'CONFLICTING' ? 'text-amber-400' : 'text-blue-400')}`} />
                        <span className="font-semibold text-slate-300">
                          {ga.sourceStatus === 'VERIFIED' ? 'Verified Textbook Grounding' : 
                           ga.sourceStatus === 'SOURCE_SUPPORTED' ? 'Page-Grounded Analysis' :
                           ga.sourceStatus === 'CONFLICTING' ? 'Contradicting Sources Detected' : 'General Engineering Baseline'}
                        </span>
                      </div>

                      <button
                        onClick={() => toggleEvidence(idx)}
                        className="text-[11px] text-amber-400 hover:text-amber-300 font-mono flex items-center gap-0.5"
                      >
                        <span>{isExpanded ? 'Hide Evidence' : 'Show Evidence'}</span>
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    </div>

                    {/* Conflict Banner if detected */}
                    {ga.sourceStatus === 'CONFLICTING' && ga.conflictDetails && (
                      <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 mb-2">
                        <div className="font-bold flex items-center gap-1 mb-1 text-amber-300">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Discrepancy / Non-Ideal Component Notice</span>
                        </div>
                        <p className="text-[11px] text-amber-200/90">{ga.conflictDetails.explanation}</p>
                      </div>
                    )}

                    {/* Expandable Evidence Details */}
                    {isExpanded && (
                      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-2 mt-2 text-[11px]">
                        {ga.citations.map((cit, cIdx) => (
                          <div key={cIdx} className="p-2 rounded bg-slate-950 border border-slate-800/80">
                            <div className="flex items-center justify-between font-bold text-amber-300 text-[11px] mb-1">
                              <span>{cit.bookTitle} (Page {cit.pageNumber})</span>
                              <span className="text-[11px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                                {cit.confidence} CONFIDENCE
                              </span>
                            </div>
                            {cit.exactQuote && (
                              <blockquote className="text-[11px] text-slate-400 italic border-l-2 border-amber-500/40 pl-2 my-1">
                                "{cit.exactQuote}"
                              </blockquote>
                            )}
                          </div>
                        ))}

                        {ga.warnings.length > 0 && (
                          <div className="text-[11px] text-slate-400">
                            {ga.warnings.map((w, wIdx) => (
                              <p key={wIdx} className="text-amber-400/80">• {w}</p>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Footer Provider Details */}
                {!isUser && (
                  <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                      {msg.sourceType === 'DETERMINISTIC_ENGINE' || msg.provider?.includes('Deterministic') ? (
                        <>
                          <WifiOff className="w-2.5 h-2.5 text-amber-400 shrink-0" />
                          <span className="text-amber-300">Local Physics Engine (Offline)</span>
                        </>
                      ) : (
                        <>
                          <Wifi className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                          <span className="text-emerald-300">{msg.provider || activeProviderName}</span>
                        </>
                      )}
                    </span>

                    <button
                      onClick={() => copyMessage(msg.content, idx)}
                      className="text-slate-500 hover:text-slate-300 text-[11px] flex items-center gap-1"
                    >
                      {copiedIndex === idx ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedIndex === idx ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs text-amber-300">
            <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
            <span>Analyzing Page {currentPageNum} & querying {activeProviderName}...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/90">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            id="book-ai-input"
            aria-label="Ask the AI assistant about this book page"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Ask AI about Page ${currentPageNum}...`}
            className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
          <button
            type="submit"
            aria-label="Send message"
            disabled={loading || !inputValue.trim()}
            className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
};
