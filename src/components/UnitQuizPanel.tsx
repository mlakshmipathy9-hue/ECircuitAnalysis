import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { UnitId } from '../data/units';
import { UNIT_QUIZZES } from '../data/unitQuizzes';
import { RichMathText } from './MathFormula';

interface UnitQuizPanelProps {
  unitId: UnitId;
  unitCode: string;
  unitTitle: string;
  onAskTutor?: (prompt: string) => void;
}

export const UnitQuizPanel: React.FC<UnitQuizPanelProps> = ({
  unitId,
  unitCode,
  unitTitle,
  onAskTutor,
}) => {
  const questions = UNIT_QUIZZES[unitId] ?? [];
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealAll, setRevealAll] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctId).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;
  const scorePct =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  return (
    <section
      id={`${unitId}-end-quiz`}
      className="bg-white rounded-xl border border-slate-300 overflow-hidden scroll-mt-20"
    >
      {/* Quiz Header & Controls */}
      <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#1b3f73]">
              <ClipboardCheck className="w-3.5 h-3.5" />
              End-of-Unit Assessment
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#102a4c]">
              {unitCode} Assessment Quiz — {unitTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              Assess your overall understanding of {unitCode} across all concepts, derivations, and numerical applications ({questions.length} MCQs).
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
              <span className="tabular-nums">{questions.length} Questions</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-semibold text-[#102a4c]">
                Score: {correctCount} / {questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{answeredCount} Answered</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRevealAll((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded transition-colors whitespace-nowrap"
            >
              {revealAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {revealAll ? 'Hide Answer Key' : 'Reveal Answer Key'}
            </button>

            {(answeredCount > 0 || revealAll) && (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setRevealAll(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Quiz
              </button>
            )}

            {onAskTutor && (
              <button
                type="button"
                onClick={() =>
                  onAskTutor(
                    `Create 3 additional conceptual and numerical practice questions with full solutions covering ${unitCode}: ${unitTitle}.`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] hover:bg-[#e1ebf7] rounded transition-colors whitespace-nowrap"
              >
                More Questions (ECA Help)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="p-5 sm:p-6 space-y-4">
        {questions.map((q, idx) => {
          const chosen = answers[q.id];
          const isCorrect = chosen === q.correctId;
          const showSolution = Boolean(chosen) || revealAll;

          return (
            <article
              key={q.id}
              className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500">
                <span className="font-bold text-[#1b3f73]">
                  Question {idx + 1} of {questions.length}
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                    {q.topicCovered}
                  </span>
                  <span>{q.tag}</span>
                </div>
              </div>

              <div className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                <RichMathText text={q.prompt} inline />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const selected = chosen === opt.id;
                  const showRight = showSolution && opt.id === q.correctId;
                  const showWrong = selected && opt.id !== q.correctId;

                  let btnStyle =
                    'border-slate-300 bg-slate-50/60 text-slate-800 hover:border-[#1b3f73] hover:bg-[#eef3f9]/60';
                  if (showRight) {
                    btnStyle =
                      'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                  } else if (showWrong) {
                    btnStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                      }
                      className={`text-left px-3.5 py-2.5 rounded border text-xs sm:text-sm transition-colors flex items-start gap-2 ${btnStyle}`}
                    >
                      <span className="font-mono font-bold uppercase text-[11px] mt-0.5 shrink-0">
                        {opt.id})
                      </span>
                      <span className="leading-snug">
                        <RichMathText text={opt.label} inline />
                      </span>
                    </button>
                  );
                })}
              </div>

              {showSolution && (
                <div
                  className={`rounded-lg px-4 py-3 text-xs sm:text-sm leading-relaxed flex items-start gap-2.5 ${
                    !chosen || isCorrect
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border border-rose-200 text-rose-950'
                  }`}
                >
                  {!chosen || isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <strong>
                      {!chosen
                        ? `Answer (${q.correctId.toUpperCase()}): `
                        : isCorrect
                        ? 'Correct! '
                        : `Check again (Answer: ${q.correctId.toUpperCase()}): `}
                    </strong>
                    <RichMathText text={q.explanation} inline />
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {/* Final Unit Score Summary Card (once all 15 questions are answered) */}
        {allAnswered && (
          <div className="rounded-xl border border-[#c5d4e8] bg-[#eef3f9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Award className="w-6 h-6 text-[#102a4c] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="text-base font-bold text-[#102a4c]">
                  {unitCode} Assessment Complete — {correctCount} / {questions.length} ({scorePct}%)
                </div>
                <p className="text-xs sm:text-sm text-slate-700">
                  {scorePct >= 80
                    ? `Strong mastery of ${unitTitle}. You are well-prepared for university exams on this unit.`
                    : scorePct >= 55
                    ? `Good foundation in ${unitTitle}. Review the explanations above for any missed concepts.`
                    : `Review the derivations and worked notes in ${unitCode}, then reset and retake this quiz.`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setRevealAll(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#102a4c] hover:bg-[#1b3f73] rounded transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retake {unitCode} Quiz
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
