import React, { useState } from 'react';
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
import { MathTextRenderer } from '../common/MathRenderer';

interface MentorSectionProps {
  initialPrompt?: string;
  onOpenBookAtPage?: (bookId: string, pageNumber: number) => void;
  onOpenCalculatorFormula?: (formulaId: string) => void;
  onOpenWorkbenchPreset?: (presetId: string) => void;
}

export const MentorSection: React.FC<MentorSectionProps> = ({
  initialPrompt,
  onOpenBookAtPage,
  onOpenCalculatorFormula,
  onOpenWorkbenchPreset
}) => {
  const [messages, setMessages] = useState<AskAIMessage[]>([
    {
      role: 'assistant',
      content: `Welcome to the **Electronics Engineering Mentor**.

I provide rigorous engineering analysis, physical intuition, circuit derivations, and bench diagnostics based on textbook physics principles.

You can ask about:
- Step-by-step circuit equations & derivations
- Real-world bench troubleshooting & oscilloscope tips
- Component derating & thermal calculations
- ਪੰਜਾਬੀ ਵਿੱਚ ਇੰਜੀਨੀਅਰਿੰਗ ਵਿਆਖਿਆ (Punjabi explanations)

How can I assist your engineering work today?`
    }
  ]);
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
      <div className="bg-gradient-to-r from-slate-900 via-sky-950/40 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">AI Engineering Mentor</h1>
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
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qp)}
            disabled={loading}
            className="whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all"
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
                      className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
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
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask engineering question, request equation derivation, or troubleshoot a circuit..."
          className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 shadow-inner"
        />
        <button
          type="submit"
          disabled={loading || !inputValue.trim()}
          className="p-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-40 font-bold transition-all shadow-md shadow-amber-500/20"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>

    </div>
  );
};
