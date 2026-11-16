import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  BookOpen, 
  Zap, 
  Wrench, 
  Calculator as CalcIcon, 
  Globe, 
  Loader2, 
  Copy, 
  CheckCircle2,
  BookmarkCheck
} from 'lucide-react';
import { CurriculumLesson } from '../../lib/curriculum/types';
import { queryMentorAI } from '../../lib/ai/aiClient';
import { MathTextRenderer } from '../common/MathRenderer';

interface TeachMeAgainModalProps {
  lesson: CurriculumLesson;
  isOpen: boolean;
  onClose: () => void;
  onOpenWorkbenchPreset?: (presetId: string) => void;
  onOpenCalculatorFormula?: (formulaId: string) => void;
}

type ExplainMode = 'SIMPLER' | 'NORMAL' | 'DEEPER' | 'PRACTICAL' | 'MATHEMATICAL' | 'PUNJABI';

export const TeachMeAgainModal: React.FC<TeachMeAgainModalProps> = ({
  lesson,
  isOpen,
  onClose,
  onOpenWorkbenchPreset,
  onOpenCalculatorFormula
}) => {
  const [selectedMode, setSelectedMode] = useState<ExplainMode>('SIMPLER');
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const modes: { id: ExplainMode; title: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'SIMPLER', title: 'Simpler (Intuitive)', desc: 'Plain English, analogies, zero confusing jargon', icon: Sparkles },
    { id: 'NORMAL', title: 'Textbook Balanced', desc: 'Standard clear engineering explanation', icon: BookOpen },
    { id: 'DEEPER', title: 'Deep Physics', desc: 'Semiconductor device physics & microscopic drift', icon: Zap },
    { id: 'PRACTICAL', title: 'Hands-On Bench', desc: 'Oscilloscope, soldering, breadboarding & faults', icon: Wrench },
    { id: 'MATHEMATICAL', title: 'Rigorous Math', desc: 'Step-by-step mathematical proof & derivations', icon: CalcIcon },
    { id: 'PUNJABI', title: 'ਪੰਜਾਬੀ (Punjabi)', desc: 'ਸਰਲ ਪੰਜਾਬੀ ਵਿੱਚ ਇੰਜੀਨੀਅਰਿੰਗ ਵਿਆਖਿਆ', icon: Globe }
  ];

  const handleGenerate = async (mode: ExplainMode) => {
    setSelectedMode(mode);
    setLoading(true);
    setExplanation(null);

    const prompt = `Please teach me the concept of "${lesson.title}" using the "${mode}" explanation style.
Lesson context:
- Module: ${lesson.moduleTitle}
- Core Theory: ${lesson.coreTheory}
- Key Equations: ${lesson.mathematicalModel.map(m => m.plain).join(', ')}
- Physical Interpretation: ${lesson.practicalInterpretation.join(' ')}`;

    try {
      const res = await queryMentorAI({
        prompt,
        mode: mode as any
      });
      setExplanation(res.text);
    } catch (err) {
      setExplanation("Unable to generate dynamic explanation at this moment. Please check your network connection.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!explanation) return;
    navigator.clipboard.writeText(explanation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div 
        id="teach-me-again-modal"
        className="w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Teach Me Again</h2>
              <p className="text-xs text-slate-400 truncate max-w-md">{lesson.title}</p>
            </div>
          </div>
          <button
            id="close-teach-modal-btn"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Buttons */}
        <div className="p-4 sm:p-6 border-b border-slate-800 bg-slate-900/50">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Choose your preferred learning style:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {modes.map((m) => {
              const Icon = m.icon;
              const isSelected = selectedMode === m.id;
              return (
                <button
                  key={m.id}
                  id={`mode-select-${m.id.toLowerCase()}`}
                  onClick={() => handleGenerate(m.id)}
                  className={`flex flex-col text-left p-3 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500 text-white shadow-md shadow-amber-500/10'
                      : 'bg-slate-800/60 border-slate-700/80 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-amber-400' : 'text-slate-400'}`} />
                    <span className="text-sm font-semibold">{m.title}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 leading-tight line-clamp-2">{m.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Explanation Viewport */}
        <div className="p-6 flex-1 overflow-y-auto space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Loader2 className="w-8 h-8 text-amber-400 animate-spin mb-3" />
              <p className="text-sm font-medium text-slate-200">Synthesizing {selectedMode.toLowerCase()} explanation...</p>
              <p className="text-xs text-slate-400 mt-1">Grounding formulas and physical intuition</p>
            </div>
          ) : explanation ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  {selectedMode} Mode Active
                </span>
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition-colors"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="prose prose-invert max-w-none text-slate-200 text-base leading-relaxed bg-slate-950/60 p-5 rounded-xl border border-slate-800 whitespace-pre-line font-sans">
                <MathTextRenderer text={explanation} />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
              <Sparkles className="w-10 h-10 text-slate-600 mb-3" />
              <p className="text-sm">Click any explanation style above to re-explain this lesson immediately.</p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            {lesson.circuitDiagram?.workbenchPresetId && onOpenWorkbenchPreset && (
              <button
                onClick={() => {
                  onClose();
                  onOpenWorkbenchPreset(lesson.circuitDiagram.workbenchPresetId!);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-400 border border-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <Zap className="w-3.5 h-3.5" />
                Analyze in Workbench
              </button>
            )}
            {lesson.workedExample.calculatorId && onOpenCalculatorFormula && (
              <button
                onClick={() => {
                  onClose();
                  onOpenCalculatorFormula(lesson.workedExample.calculatorId!);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-blue-400 border border-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <CalcIcon className="w-3.5 h-3.5" />
                Open in Calculator
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-semibold text-slate-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
