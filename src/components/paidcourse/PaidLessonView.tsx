import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  FlaskConical,
  ListChecks,
  Loader2,
  Target,
  Wrench,
} from 'lucide-react';
import type { PaidLessonFull, PaidPracticeQuestion } from './paidApi';
import { PaidDiagram } from './PaidDiagram';

const PracticeQuestionCard: React.FC<{ question: PaidPracticeQuestion; index: number }> = ({
  question,
  index,
}) => {
  const [showAnswer, setShowAnswer] = useState(false);
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3 shadow-sm">
      <p className="text-base sm:text-lg font-medium text-white">
        <span className="text-amber-400 font-bold mr-2">Q{index + 1}.</span>
        {question.question}
      </p>
      <button
        type="button"
        onClick={() => setShowAnswer((v) => !v)}
        aria-expanded={showAnswer}
        className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
      >
        <Eye className="w-4 h-4" />
        <span>{showAnswer ? 'Hide answer' : 'Show answer'}</span>
      </button>
      {showAnswer && (
        <div className="p-4 rounded-xl bg-slate-950/70 border border-amber-500/30 text-sm sm:text-base text-slate-200 leading-relaxed">
          {question.answer}
        </div>
      )}
    </div>
  );
};

export const PaidLessonView: React.FC<{
  lesson: PaidLessonFull;
  access: 'preview' | 'entitled';
  isComplete?: boolean;
  onMarkComplete?: () => Promise<void>;
}> = ({ lesson, access, isComplete, onMarkComplete }) => {
  const body = lesson.body;
  const circuitTests = body.circuitTests || [];
  const passCount = circuitTests.filter((t) => t.verdict === 'PASS').length;
  const [markBusy, setMarkBusy] = useState(false);
  const [markError, setMarkError] = useState<string | null>(null);

  const handleMarkComplete = async () => {
    if (!onMarkComplete) return;
    setMarkError(null);
    setMarkBusy(true);
    try {
      await onMarkComplete();
    } catch (err) {
      setMarkError(
        err instanceof Error ? err.message : 'Failed to record the lesson completion.'
      );
    } finally {
      setMarkBusy(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* HEADER */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide border ${
              access === 'preview'
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
            }`}
          >
            {access === 'preview' ? 'Free preview' : 'Enrolled'}
          </span>
          {typeof lesson.estimatedMinutes === 'number' && (
            <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-bold inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {lesson.estimatedMinutes} min
            </span>
          )}
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
          {lesson.title}
        </h2>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{lesson.description}</p>
      </div>

      {/* OBJECTIVES */}
      {body.objectives && body.objectives.length > 0 && (
        <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <h3 className="text-lg sm:text-xl font-bold font-serif text-white inline-flex items-center gap-2">
            <Target className="w-5 h-5 text-amber-400" />
            What you will be able to do
          </h3>
          <ul className="space-y-2.5">
            {body.objectives.map((objective, idx) => (
              <li key={idx} className="flex gap-2.5 text-sm sm:text-base text-slate-200 leading-relaxed">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{objective}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* SECTIONS */}
      {body.sections.map((section, idx) => (
        <section
          key={idx}
          className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm"
        >
          <h3 className="text-lg sm:text-xl font-bold font-serif text-white">{section.heading}</h3>
          <div className="prose-study">
            {section.paragraphs.map((paragraph, pIdx) => (
              <p key={pIdx}>{paragraph}</p>
            ))}
          </div>
          {section.code && (
            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-slate-200 overflow-x-auto">
              <code>{section.code}</code>
            </pre>
          )}
        </section>
      ))}

      {/* DIAGRAMS */}
      {body.diagrams && body.diagrams.length > 0 && (
        <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          <h3 className="text-lg sm:text-xl font-bold font-serif text-white">Diagrams</h3>
          {body.diagrams.map((spec) => (
            <PaidDiagram key={spec.id} spec={spec} />
          ))}
        </section>
      )}

      {/* WORKED EXAMPLES */}
      {body.workedExamples && body.workedExamples.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-lg sm:text-xl font-bold font-serif text-white px-1">Worked examples</h3>
          {body.workedExamples.map((example, idx) => (
            <div
              key={idx}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm"
            >
              <h4 className="text-base sm:text-lg font-bold text-white">{example.title}</h4>
              {example.given.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Given</p>
                  <ul className="list-disc pl-5 space-y-1 text-sm sm:text-base text-slate-200">
                    {example.given.map((item, gIdx) => (
                      <li key={gIdx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {example.steps.length > 0 && (
                <ol className="list-decimal pl-5 space-y-1.5 text-sm sm:text-base text-slate-200 leading-relaxed">
                  {example.steps.map((step, sIdx) => (
                    <li key={sIdx}>{step}</li>
                  ))}
                </ol>
              )}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-sm sm:text-base text-amber-200">
                <span className="font-bold">Answer: </span>
                {example.answer}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* TROUBLESHOOTING */}
      {body.troubleshooting && body.troubleshooting.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-lg sm:text-xl font-bold font-serif text-white px-1 inline-flex items-center gap-2">
            <Wrench className="w-5 h-5 text-amber-400" />
            Troubleshooting
          </h3>
          <div className="grid gap-3">
            {body.troubleshooting.map((row, idx) => (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-2.5 shadow-sm"
              >
                <p className="text-sm sm:text-base text-slate-200">
                  <span className="font-bold text-white">Symptom: </span>
                  {row.symptom}
                </p>
                <p className="text-sm sm:text-base text-slate-300">
                  <span className="font-bold text-slate-100">Likely cause: </span>
                  {row.likelyCause}
                </p>
                <p className="text-sm sm:text-base text-slate-300">
                  <span className="font-bold text-slate-100">Fix: </span>
                  {row.fix}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PRACTICE QUESTIONS */}
      {body.practiceQuestions && body.practiceQuestions.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-lg sm:text-xl font-bold font-serif text-white px-1 inline-flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-amber-400" />
            Practice questions
          </h3>
          {body.practiceQuestions.map((question, idx) => (
            <PracticeQuestionCard key={idx} question={question} index={idx} />
          ))}
        </section>
      )}

      {/* CIRCUIT TESTS */}
      {circuitTests.length > 0 && (
        <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <h3 className="text-lg sm:text-xl font-bold font-serif text-white inline-flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-amber-400" />
            Circuit tests
          </h3>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            Circuit tests: {passCount}/{circuitTests.length} PASS — every circuit below was tested
            in simulation/computation before publication; nothing here is bench-verified.
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-950 text-slate-300">
                  <th className="p-3 font-bold">Circuit</th>
                  <th className="p-3 font-bold">Method</th>
                  <th className="p-3 font-bold">Expected</th>
                  <th className="p-3 font-bold">Simulated</th>
                  <th className="p-3 font-bold">Verdict</th>
                </tr>
              </thead>
              <tbody>
                {circuitTests.map((test, idx) => (
                  <tr key={idx} className="border-t border-slate-800 text-slate-300 align-top">
                    <td className="p-3 text-slate-100 font-medium">{test.circuit}</td>
                    <td className="p-3">{test.method}</td>
                    <td className="p-3">{test.expected}</td>
                    <td className="p-3">{test.simulated}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold">
                        {test.verdict}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* COMPLETION (certificate progress) */}
      {access === 'entitled' && onMarkComplete && (
        isComplete ? (
          <section
            data-testid="paid-lesson-completed"
            className="bg-emerald-500/10 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 shadow-sm"
          >
            <p className="text-sm sm:text-base text-emerald-300 inline-flex items-start gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <span>Lesson completed — recorded for your certificate.</span>
            </p>
          </section>
        ) : (
          <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-3 shadow-sm">
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Finished this lesson? Record it toward your certificate.
            </p>
            <button
              type="button"
              data-testid="paid-lesson-mark-complete"
              onClick={handleMarkComplete}
              disabled={markBusy}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              {markBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>{markBusy ? 'Recording…' : 'Mark lesson complete'}</span>
            </button>
            {markError && (
              <p className="text-sm text-red-300 inline-flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{markError}</span>
              </p>
            )}
          </section>
        )
      )}
    </div>
  );
};

export default PaidLessonView;
