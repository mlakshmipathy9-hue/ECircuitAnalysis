import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  HelpCircle,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { MathFormula, formatProseNotation } from '../MathFormula';
import {
  GuidedLabQuestion,
  GuidedLabSimContext,
  StudentQuestionAttempt,
} from '../../types/guidedLab';

interface GuidedLabQuestionCardProps {
  index: number;
  question: GuidedLabQuestion;
  simContext: GuidedLabSimContext;
  attempt?: StudentQuestionAttempt;
  onSubmitAnswer: (question: GuidedLabQuestion, rawAnswer: string) => void;
  onRevealNextHint: (questionId: string) => void;
}

const HINT_LEVEL_META: Array<{
  level: 1 | 2 | 3 | 4;
  title: string;
  key: 'level1Conceptual' | 'level2Guided' | 'level3Detailed' | 'level4WorkedExample';
}> = [
  { level: 1, title: 'Level 1 — Conceptual Hint', key: 'level1Conceptual' },
  { level: 2, title: 'Level 2 — Relevant Slider, Graph & Reading', key: 'level2Guided' },
  { level: 3, title: 'Level 3 — Electrical Relationship', key: 'level3Detailed' },
  { level: 4, title: 'Level 4 — Worked Explanation (Actual Simulation Values)', key: 'level4WorkedExample' },
];

export const GuidedLabQuestionCard: React.FC<GuidedLabQuestionCardProps> = ({
  index,
  question,
  simContext,
  attempt,
  onSubmitAnswer,
  onRevealNextHint,
}) => {
  // Never pre-fill student answers — initialize empty unless student already typed/submitted
  const [draft, setDraft] = useState<string>(attempt?.latestResponse ?? '');

  const hints = question.getHints(simContext);
  const revealedLevel = attempt?.hintLevelRevealed ?? 0;
  const evaluation = attempt?.latestEvaluation;
  const isCorrect = attempt?.latestVerdict === 'correct';
  const isPartial = attempt?.latestVerdict === 'partial';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitAnswer(question, draft);
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3.5 sm:p-4 space-y-3 shadow-xs">
      {/* Question Header */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wide text-[#102a4c]">
            Question {index + 1}
          </span>
          {attempt && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-semibold ${
                isCorrect
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : isPartial
                    ? 'bg-amber-50 text-amber-900 border border-amber-200'
                    : 'bg-sky-50 text-sky-900 border border-sky-200'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <AlertCircle className="w-3 h-3" />
              )}
              {isCorrect
                ? 'Verified'
                : isPartial
                  ? 'Partially Correct — Revise'
                  : `Attempt ${attempt.attemptsCount} — Review & Retry`}
            </span>
          )}
        </div>

        <p className="text-xs sm:text-sm font-medium text-slate-900 leading-relaxed">
          {formatProseNotation(question.prompt, `gq-p-${question.id}`)}
        </p>

        {question.relatedFormula && (
          <div className="inline-flex items-center gap-1.5 rounded bg-slate-50 border border-slate-200 px-2.5 py-1 text-xs text-slate-700">
            <span className="font-mono text-[10px] uppercase text-slate-500">Relation:</span>
            <MathFormula formula={question.relatedFormula} className="font-semibold text-[#102a4c]" />
          </div>
        )}
      </div>

      {/* Student Input Form */}
      <form onSubmit={handleSubmit} className="space-y-2.5">
        {question.type === 'mcq' && question.options && (
          <div className="space-y-1.5" role="radiogroup" aria-label={question.prompt}>
            {question.options.map((opt) => {
              const selected = draft === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex items-start gap-2.5 rounded-md border px-3 py-2 text-xs sm:text-sm cursor-pointer transition-colors ${
                    selected
                      ? 'border-[#102a4c] bg-[#eef3f9]/70 text-slate-900 font-medium'
                      : 'border-slate-200 bg-slate-50/40 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name={`guided-q-${question.id}`}
                    value={opt.value}
                    checked={selected}
                    onChange={() => setDraft(opt.value)}
                    className="mt-0.5 accent-[#102a4c]"
                  />
                  <span>{formatProseNotation(opt.label, `gq-o-${opt.value}`)}</span>
                </label>
              );
            })}
          </div>
        )}

        {question.type === 'numeric' && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={question.placeholder ?? 'Enter your calculated value'}
              aria-label={question.prompt}
              className="flex-1 min-w-[160px] rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-slate-900 focus:outline-none focus:border-[#102a4c]"
            />
            {question.unit && (
              <span className="text-xs font-mono font-semibold text-slate-600 px-2 py-1 rounded bg-slate-100 border border-slate-200">
                {question.unit}
              </span>
            )}
          </div>
        )}

        {question.type === 'short-answer' && (
          <textarea
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={question.placeholder ?? 'Write your observation and circuit explanation...'}
            aria-label={question.prompt}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-[#102a4c]"
          />
        )}

        {/* Submit & Progressive Hint Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <button
            type="submit"
            disabled={!draft.trim()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#102a4c] hover:bg-[#1b3f73] disabled:opacity-45 text-white text-xs font-semibold transition-colors"
          >
            {attempt ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                Submit Revised Answer
              </>
            ) : (
              'Check Answer'
            )}
          </button>

          {!isCorrect && attempt && revealedLevel < 4 && (
            <button
              type="button"
              onClick={() => onRevealNextHint(question.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-semibold transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-700" />
              {revealedLevel === 0
                ? 'Need a Hint? (Level 1)'
                : `Show Level ${revealedLevel + 1} Support`}
            </button>
          )}
        </div>
      </form>

      {/* Deterministic Supportive Feedback Card */}
      {evaluation && (
        <div
          className={`rounded-md border p-3 text-xs sm:text-[13px] space-y-1.5 leading-relaxed ${
            isCorrect
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              : isPartial
                ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                : 'bg-sky-50/70 border-sky-200 text-slate-800'
          }`}
        >
          <div className="font-bold flex items-center gap-1.5">
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <HelpCircle className="w-4 h-4 text-amber-700 shrink-0" />
            )}
            <span>{formatProseNotation(evaluation.headline, 'gq-ev-h')}</span>
          </div>

          <p>{formatProseNotation(evaluation.feedback, 'gq-ev-f')}</p>

          {evaluation.correctPart && (
            <p className="text-emerald-900">
              <strong>What you got right:</strong>{' '}
              {formatProseNotation(evaluation.correctPart, 'gq-ev-c')}
            </p>
          )}

          {evaluation.missingOrIncorrectPart && (
            <p className="text-amber-950">
              <strong>What to refine:</strong>{' '}
              {formatProseNotation(evaluation.missingOrIncorrectPart, 'gq-ev-m')}
            </p>
          )}

          {evaluation.principleExplanation && (
            <p className="pt-1 border-t border-emerald-200/80 text-slate-800">
              <strong>Electrical Principle:</strong>{' '}
              {formatProseNotation(evaluation.principleExplanation, 'gq-ev-p')}
            </p>
          )}

          {evaluation.directedReference && !isCorrect && (
            <p className="flex items-start gap-1.5 pt-1 border-t border-slate-200/80 text-slate-700">
              <Compass className="w-3.5 h-3.5 text-[#102a4c] mt-0.5 shrink-0" />
              <span>
                <strong>Where to look:</strong>{' '}
                {formatProseNotation(evaluation.directedReference, 'gq-ev-d')}
              </span>
            </p>
          )}
        </div>
      )}

      {/* 4-Level Progressive Support Ladder */}
      {revealedLevel > 0 && (
        <div className="rounded-md border border-slate-200 bg-slate-50/80 p-3 space-y-2">
          <div className="text-[11px] font-mono font-bold uppercase text-slate-600">
            Progressive Guidance (Levels 1–{revealedLevel} of 4)
          </div>
          <div className="space-y-2">
            {HINT_LEVEL_META.filter((m) => m.level <= revealedLevel).map((meta) => (
              <div
                key={meta.level}
                className="rounded bg-white border border-slate-200 px-3 py-2 text-xs text-slate-700 leading-relaxed"
              >
                <div className="font-semibold text-[#102a4c] mb-0.5">{meta.title}</div>
                <p>{formatProseNotation(hints[meta.key], `gq-h-${meta.level}`)}</p>
              </div>
            ))}
          </div>
          {!isCorrect && (
            <p className="text-[11px] font-medium text-indigo-900 pt-0.5">
              Now revise your response above and click <strong>Submit Revised Answer</strong> to verify your understanding.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
