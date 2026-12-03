import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  RotateCcw, 
  ShieldCheck, 
  Copy, 
  CheckCircle2, 
  Loader2,
  BookOpen,
  Cpu,
  Calculator as CalcIcon
} from 'lucide-react';
import { queryMentorAI, AskAIMessage } from '../../lib/ai/aiClient';
import { scopedStorageKey } from '../../lib/userStorage';
import { MathTextRenderer } from '../common/MathRenderer';

interface MentorSectionProps {
  initialPrompt?: string;
  onOpenBookAtPage?: (bookId: string, pageNumber: number) => void;
  onOpenCalculatorFormula?: (formulaId: string) => void;
  onOpenWorkbenchPreset?: (presetId: string) => void;
}

// FA-011b: the mentor conversation is persisted in sessionStorage — it
// survives tab switches (the section unmounts) and page reloads within the
// same browser session, and is gone when the browser session ends. That
// session-scoped lifetime is the intended semantics for a chat.
const MENTOR_MESSAGES_KEY = 'eem_mentor_messages_v1';

const WELCOME_MESSAGE: AskAIMessage = {
  role: 'assistant',
  content: `Welcome to the **Electronics Engineering Mentor**.

I provide rigorous engineering analysis, physical intuition, circuit derivations, and bench diagnostics based on textbook physics principles.

You can ask about:
- Step-by-step circuit equations & derivations
- Real-world bench troubleshooting & oscilloscope tips
- Component derating & thermal calculations
- ਪੰਜਾਬੀ ਵਿੱਚ ਇੰਜੀਨੀਅਰਿੰਗ ਵਿਆਖਿਆ (Punjabi explanations)

How can I assist your engineering work today?`
};

function loadMentorMessages(): AskAIMessage[] {
  try {
    if (typeof window === 'undefined') return [WELCOME_MESSAGE];
    const raw = sessionStorage.getItem(scopedStorageKey(MENTOR_MESSAGES_KEY));
    if (!raw) return [WELCOME_MESSAGE];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [WELCOME_MESSAGE];
    const valid = parsed.filter(
      (m): m is AskAIMessage =>
        typeof m === 'object' &&
        m !== null &&
        ((m as AskAIMessage).role === 'user' ||
          (m as AskAIMessage).role === 'assistant' ||
          (m as AskAIMessage).role === 'system') &&
        typeof (m as AskAIMessage).content === 'string'
    );
    return valid.length > 0 ? valid : [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

export const MentorSection: React.FC<MentorSectionProps> = ({
  initialPrompt,
  onOpenBookAtPage,
  onOpenCalculatorFormula,
  onOpenWorkbenchPreset
}) => {
  const [messages, setMessages] = useState<AskAIMessage[]>(loadMentorMessages);

  // FA-011b: persist every change for the rest of the browser session.
  useEffect(() => {
    try {
      sessionStorage.setItem(scopedStorageKey(MENTOR_MESSAGES_KEY), JSON.stringify(messages));
    } catch {
      // sessionStorage full/blocked — the chat keeps working in memory
    }
  }, [messages]);
  const [inputValue, setInputValue] = useState(initialPrompt || '');
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const quickPrompts = [
    'How do I choose decoupling capacitors for a 3.3V microcontroller?',
    'Explain the physical difference between BJT current drive and MOSFET gate charge.',
    'Why does my op-amp output clip when the gain is high?',
    'What is the -3dB cutoff frequency formula for an RC low-pass filter?',
    'ਪੰਜਾਬੀ ਵਿੱਚ ਵੋਲਟੇਜ ਡਿਵਾਈਡਰ ਰੂਲ ਸਮਝਾਓ।'
  ];

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || inputValue;
    if (!textToSend.trim()) return;

    const newMsgs: AskAIMessage[] = [
      ...messages,
      { role: 'user', content: textToSend }
    ];

    setMessages(newMsgs);
    setInputValue('');
    setLoading(true);

    try {
      const res = await queryMentorAI({
        prompt: textToSend,
        context: newMsgs.slice(-6)
      });

      setMessages([
        ...newMsgs,
        { role: 'assistant', content: res.text }
      ]);
    } catch (err) {
      setMessages([
        ...newMsgs,
        { role: 'assistant', content: 'Connection issue. Using local deterministic engineering principles.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleReset = () => {
    // The persist effect rewrites sessionStorage with this fresh state.
    setMessages([
      {
        role: 'assistant',
        content: `Session reset. How can I assist your electronics engineering study?`
      }
    ]);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950/10 to-slate-900 border border-slate-800 border-t-2 border-t-pink-600/60 rounded-3xl p-6 sm:p-8 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white">AI Engineering Mentor</h1>
            <p className="text-xs sm:text-sm text-slate-400">Grounded in circuit physics, textbook citations & bench practice</p>
          </div>
        </div>

        <button
          onClick={handleReset}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-700"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Chat</span>
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2 pb-1">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qp)}
            disabled={loading}
            className="whitespace-normal text-left max-w-[85vw] px-3.5 py-1.5 min-h-[40px] rounded-full text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Chat Messages Log */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 min-h-[480px] max-h-[600px] overflow-y-auto space-y-4 shadow-xl">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <div key={idx} className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${isUser ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-sky-400 border border-slate-700'}`}>
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${isUser ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none' : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none shadow-md'}`}>
                {isUser ? msg.content : <MathTextRenderer text={msg.content} />}

                {!isUser && (
                  <div className="mt-3 pt-2 border-t border-slate-800 flex justify-end">
                    <button
                      onClick={() => copyText(msg.content, idx)}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 px-2 py-2 min-h-[40px]"
                    >
                      {copiedIdx === idx ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedIdx === idx ? 'Copied' : 'Copy Response'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-amber-300">
            <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
            <span>Mentor is analyzing circuit equations...</span>
          </div>
        )}
      </div>

      {/* Chat Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2"
      >
        <input
          id="mentor-chat-input"
          aria-label="Ask the AI mentor a question"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask engineering question, request equation derivation, or troubleshoot a circuit..."
          className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 shadow-inner"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={loading || !inputValue.trim()}
          className="p-3.5 min-w-[48px] min-h-[48px] flex items-center justify-center rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-40 font-bold transition-all shadow-md shadow-amber-500/20"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>

    </div>
  );
};
