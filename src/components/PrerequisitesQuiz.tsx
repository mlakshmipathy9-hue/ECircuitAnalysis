import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { MathFormula, RichMathText } from './MathFormula';
import { TabId } from '../types/eca';

interface QuizQuestion {
  id: string;
  number: number;
  topic: string;
  prompt: string;
  formula?: string;
  options: {
    id: string;
    label: string;
  }[];
  correctOptionId: string;
  steps: string[];
  relatedModuleLabel: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-ac-ground',
    number: 1,
    topic: 'AC Equivalent Behavior of DC Supplies & Capacitors',
    prompt:
      'In midband AC small-signal analysis of a BJT amplifier, how are the DC power supply `VCC` and a large emitter bypass capacitor `CE` modeled?',
    options: [
      {
        id: 'a',
        label: '`VCC` is treated as an open circuit, and `CE` acts as an open circuit.',
      },
      {
        id: 'b',
        label: '`VCC` is connected to AC ground, and `CE` acts as a short circuit across `RE`.',
      },
      {
        id: 'c',
        label: '`VCC` supplies AC signal current, while `CE` doubles the effective emitter resistance.',
      },
      {
        id: 'd',
        label: '`VCC` is connected to AC ground, while `CE` blocks midband AC signals.',
      },
    ],
    correctOptionId: 'b',
    steps: [
      'An ideal DC voltage source `VCC` maintains a constant voltage (`ΔVCC = 0 V`). By superposition, setting independent DC sources to zero replaces `VCC` with a direct connection to **AC ground**.',
      'Capacitive reactance is `XC = 1 / (2πf·C)`. At midband frequencies, coupling and bypass capacitors (`CC, CE`) are chosen large enough that `XC ≈ 0 Ω`, acting as **AC short circuits**.',
      'Therefore, `CE` shorts out the emitter resistor `RE` for AC signals, maximizing Common-Emitter voltage gain without disturbing the DC Q-point.',
    ],
    relatedModuleLabel: 'Module 3: 2-Stage RC Small-Signal Analysis',
  },
  {
    id: 'q2-gm-rpi',
    number: 2,
    topic: 'Hybrid-π Small-Signal Parameters',
    prompt:
      'A silicon BJT is biased in the active region with `ICQ = 2.6 mA` and `β = 100`. Assuming thermal voltage `VT = 26 mV` at room temperature, what are `gm` and `rπ`?',
    formula: 'ICQ = 2.6 mA   |   β = 100   |   VT = 26 mV',
    options: [
      {
        id: 'a',
        label: '`gm = 10 mA/V` and `rπ = 10 kΩ`',
      },
      {
        id: 'b',
        label: '`gm = 50 mA/V` and `rπ = 2 kΩ`',
      },
      {
        id: 'c',
        label: '`gm = 100 mA/V` and `rπ = 1 kΩ`',
      },
      {
        id: 'd',
        label: '`gm = 260 mA/V` and `rπ = 385 Ω`',
      },
    ],
    correctOptionId: 'c',
    steps: [
      'Step 1 — Compute transconductance `gm` from the DC collector current:\n`gm = ICQ / VT = 2.6 mA / 26 mV = 0.1 A/V = 100 mA/V`',
      'Step 2 — Compute small-signal base-emitter input resistance `rπ`:\n`rπ = β / gm = 100 / 0.1 A/V = 1000 Ω = 1 kΩ`',
      'Check via `rπ = (β × VT) / ICQ = (100 × 26 mV) / 2.6 mA = 1 kΩ`. Both methods confirm `gm = 100 mA/V` and `rπ = 1 kΩ`.',
    ],
    relatedModuleLabel: 'Golden Rules: DC Bias First',
  },
  {
    id: 'q3-ce-cc-cb',
    number: 3,
    topic: 'BJT Single-Stage Impedance Characteristics',
    prompt:
      'Which statement accurately compares the input resistance (`Ri`) and output resistance (`Ro`) of Common-Emitter (CE), Common-Collector (CC), and Common-Base (CB) configurations?',
    options: [
      {
        id: 'a',
        label: 'CB has the highest `Ri` and lowest `Ro`, making it ideal as an input buffer.',
      },
      {
        id: 'b',
        label: 'CC (Emitter Follower) has high `Ri` and low `Ro`; CB has very low `Ri` and high `Ro`; CE has moderate `Ri` and moderate-to-high `Ro`.',
      },
      {
        id: 'c',
        label: 'CE has the lowest `Ri` and lowest `Ro`, providing unity voltage gain with `0°` phase shift.',
      },
      {
        id: 'd',
        label: 'All three topologies share identical `Ri = rπ` and differ only in phase inversion.',
      },
    ],
    correctOptionId: 'b',
    steps: [
      '**Common-Collector (CC / Emitter Follower):** Reflects emitter resistance by `(β + 1)` into the base (`Ri ≈ (β + 1)·RE`, **very high**) and divides source resistance down at the emitter (**very low `Ro`**). Ideal for impedance buffering and Darlington pairs.',
      '**Common-Base (CB):** Signal enters the emitter, seeing `Ri ≈ re = 1/gm` (**very low**, typically tens of ohms), while the collector looks into `RC ∥ ro` (**high `Ro`**). Used as the upper transistor in a Cascode stage.',
      '**Common-Emitter (CE):** Provides high voltage and current gain with `180°` phase inversion, **moderate `Ri`** (`RB ∥ rπ`), and **moderate-to-high `Ro`** (`RC ∥ ro`).',
    ],
    relatedModuleLabel: 'Module 6: Darlington & Cascode Topologies',
  },
  {
    id: 'q4-db-conversion',
    number: 4,
    topic: 'Voltage Gain in Decibels (dB)',
    prompt:
      'A multistage amplifier produces an overall midband voltage gain magnitude of `|Av| = 100 V/V` (assuming equal input and output reference resistances). What is this gain expressed in decibels?',
    formula: '|Av| = 100 V/V   ⇒   Av(dB) = ?',
    options: [
      { id: 'a', label: '`20 dB`' },
      { id: 'b', label: '`40 dB`' },
      { id: 'c', label: '`60 dB`' },
      { id: 'd', label: '`100 dB`' },
    ],
    correctOptionId: 'b',
    steps: [
      'Power is proportional to voltage squared (`P = V² / R`), so **voltage gain** uses a factor of **20** (not 10):\n`Av(dB) = 20 · log10|Av|`',
      'Substitute `|Av| = 100 = 10²`:\n`Av(dB) = 20 · log10(10²) = 20 × 2 = 40 dB`',
      'Watch out for the classic exam trap: `10 · log10(100) = 20 dB` applies only to **power gain** `Ap`, whereas voltage gain `Av = 100` equals **`40 dB`**.',
    ],
    relatedModuleLabel: 'Module 4: Bode Magnitude & Gain in dB',
  },
  {
    id: 'q5-miller',
    number: 5,
    topic: 'Miller Input Capacitance Effect',
    prompt:
      'An inverting Common-Emitter stage has a collector-base junction capacitance `Cµ = 2 pF` and a midband voltage gain `Av = −50`. What is the effective Miller input capacitance `CM,in` seen at the base?',
    formula: 'Cµ = 2 pF   |   Av = −50',
    options: [
      { id: 'a', label: '`2.04 pF`' },
      { id: 'b', label: '`98 pF`' },
      { id: 'c', label: '`100 pF`' },
      { id: 'd', label: '`102 pF`' },
    ],
    correctOptionId: 'd',
    steps: [
      'By Miller’s Theorem, a bridging impedance between input and output of an amplifier with gain `Av` reflects an equivalent input capacitance:\n`CM,in = Cµ · (1 − Av)`',
      'Since the CE stage is **inverting**, `Av = −50`. Substituting carefully with the negative sign:\n`CM,in = 2 pF × (1 − (−50)) = 2 pF × 51 = 102 pF`',
      'A tiny `2 pF` feedback capacitance balloons into `102 pF` at the input node, sharply lowering the upper cutoff frequency `fH`—the exact problem solved by a **Cascode** stage.',
    ],
    relatedModuleLabel: 'Module 6: Beating the Miller Effect',
  },
];

interface PrerequisitesQuizProps {
  onNavigateTab: (tab: TabId) => void;
  onOpenUnit1?: () => void;
}

export const PrerequisitesQuiz: React.FC<PrerequisitesQuizProps> = ({
  onNavigateTab,
  onOpenUnit1,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [expandedExplanations, setExpandedExplanations] = useState<Record<string, boolean>>({});

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = QUIZ_QUESTIONS.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctOptionId ? 1 : 0);
  }, 0);
  const scorePct = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);

  const handleSelectOption = (questionId: string, optionId: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
    setExpandedExplanations((prev) => ({
      ...prev,
      [questionId]: true,
    }));
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setExpandedExplanations({});
  };

  const toggleExplanation = (questionId: string) => {
    setExpandedExplanations((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const getReadinessSummary = () => {
    if (answeredCount === 0) {
      return {
        label: 'Diagnostic Not Started',
        tone: 'neutral' as const,
        message:
          'Answer all 5 foundational questions below to evaluate your readiness for multistage small-signal analysis and frequency response.',
      };
    }
    if (answeredCount < QUIZ_QUESTIONS.length) {
      return {
        label: `In Progress — ${answeredCount} of ${QUIZ_QUESTIONS.length} Answered`,
        tone: 'indigo' as const,
        message: `You have ${correctCount} correct so far. Complete the remaining ${
          QUIZ_QUESTIONS.length - answeredCount
        } question(s) for your full readiness assessment.`,
      };
    }
    if (correctCount >= 4) {
      return {
        label: 'Ready for Multistage Analysis',
        tone: 'emerald' as const,
        message:
          'Strong grasp of AC small-signal models, decibels, and Miller capacitance. Proceed directly to the Lecture Notes or test inter-stage loading in the Gain & Bandwidth Lab.',
      };
    }
    if (correctCount === 3) {
      return {
        label: 'Almost Ready — Review Highlighted Concepts',
        tone: 'amber' as const,
        message:
          'Solid baseline understanding. Review the step-by-step explanations for any missed items before tackling multi-stage numerical derivations.',
      };
    }
    return {
      label: 'Foundation Review Recommended',
      tone: 'rose' as const,
      message:
        'Spend a few minutes studying the explanations below and consult the Socratic AI Tutor to strengthen BJT hybrid-π fundamentals before solving cascaded stages.',
    };
  };

  const readiness = getReadinessSummary();

  const bannerClasses = {
    neutral: 'bg-white border-slate-200 text-slate-800',
    indigo: 'bg-indigo-50/70 border-indigo-200 text-indigo-950',
    emerald: 'bg-emerald-50/80 border-emerald-200 text-emerald-950',
    amber: 'bg-amber-50/80 border-amber-200 text-amber-950',
    rose: 'bg-rose-50/80 border-rose-200 text-rose-950',
  }[readiness.tone];

  return (
    <div className="space-y-8">
      {/* Page Intro + Readiness Score Banner */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-600 mb-1">
            Unit 1 Diagnostic · Single-Stage BJT Foundations
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Prerequisites Self-Assessment
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            Verify the five small-signal essentials needed before cascading amplifier stages: AC grounding, hybrid-π parameters, topology impedances, dB conversion, and the Miller effect.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            disabled={answeredCount === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Quiz
          </button>
          <button
            type="button"
            onClick={() => (onOpenUnit1 ? onOpenUnit1() : onNavigateTab('tutor'))}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
          >
            Continue to Unit 1
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Readiness Score Banner */}
      <section
        aria-live="polite"
        className={`rounded-xl border p-5 sm:p-6 transition-colors ${bannerClasses}`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-sm font-semibold">
              {readiness.tone === 'emerald' && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              <span>{readiness.label}</span>
            </div>
            <p className="text-sm opacity-90 leading-relaxed">{readiness.message}</p>
          </div>

          <div className="flex items-center gap-6 shrink-0 border-t md:border-t-0 md:border-l border-current/10 pt-4 md:pt-0 md:pl-6">
            <div>
              <div className="text-xs opacity-70">Score</div>
              <div className="text-2xl font-bold font-mono tabular-nums">
                {correctCount} / {QUIZ_QUESTIONS.length}
              </div>
            </div>
            <div>
              <div className="text-xs opacity-70">Readiness</div>
              <div className="text-2xl font-bold font-mono tabular-nums">
                {answeredCount === 0 ? '—' : `${scorePct}%`}
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-2 w-full rounded-full bg-slate-900/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              readiness.tone === 'emerald'
                ? 'bg-emerald-600'
                : readiness.tone === 'rose'
                ? 'bg-rose-600'
                : readiness.tone === 'amber'
                ? 'bg-amber-500'
                : 'bg-indigo-600'
            }`}
            style={{ width: `${(answeredCount / QUIZ_QUESTIONS.length) * 100}%` }}
          />
        </div>
      </section>

      {/* Questions List */}
      <div className="space-y-5">
        {QUIZ_QUESTIONS.map((q) => {
          const chosen = selectedAnswers[q.id];
          const isAnswered = Boolean(chosen);
          const isCorrect = chosen === q.correctOptionId;
          const isExpOpen = Boolean(expandedExplanations[q.id]);

          return (
            <article
              key={q.id}
              className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 transition-colors"
            >
              {/* Question Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-slate-700">
                    Question 0{q.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{q.topic}</span>
                </div>

                {isAnswered && (
                  <div
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Incorrect — Review Solution</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Prompt */}
              <div className="text-base font-medium text-slate-900 mb-4">
                <RichMathText text={q.prompt} />
              </div>

              {q.formula && (
                <div className="mb-4 px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200/80 inline-block">
                  <MathFormula formula={q.formula} display={false} />
                </div>
              )}

              {/* Options Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {q.options.map((opt) => {
                  const isSelected = chosen === opt.id;
                  const isRightOption = opt.id === q.correctOptionId;

                  let optionStyle =
                    'bg-white border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 text-slate-800';
                  if (isAnswered) {
                    if (isRightOption) {
                      optionStyle =
                        'bg-emerald-50/70 border-emerald-500 text-emerald-950 ring-1 ring-emerald-500/30';
                    } else if (isSelected && !isRightOption) {
                      optionStyle =
                        'bg-rose-50/70 border-rose-400 text-rose-950 ring-1 ring-rose-400/30';
                    } else {
                      optionStyle =
                        'bg-slate-50/60 border-slate-200 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt.id)}
                      className={`text-left rounded-lg border p-3.5 transition-all flex items-start gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${optionStyle}`}
                    >
                      <span
                        className={`mt-0.5 w-6 h-6 rounded-md text-xs font-mono font-semibold flex items-center justify-center shrink-0 border ${
                          isAnswered && isRightOption
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : isAnswered && isSelected && !isRightOption
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {opt.id.toUpperCase()}
                      </span>
                      <span className="text-sm leading-relaxed flex-1">
                        <RichMathText text={opt.label} inline />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Step-by-Step Solution Panel */}
              {isAnswered && (
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleExplanation(q.id)}
                    className="flex items-center justify-between w-full text-left text-sm font-semibold text-indigo-700 hover:text-indigo-800"
                  >
                    <span>Step-by-Step Engineering Explanation</span>
                    {isExpOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {isExpOpen && (
                    <div className="mt-3 rounded-lg bg-slate-50 border border-slate-200/80 p-4 space-y-2.5 text-sm text-slate-700">
                      {q.steps.map((step, idx) => (
                        <div key={idx} className="flex items-start gap-2.5">
                          <span className="font-mono text-xs font-semibold text-indigo-600 mt-1 shrink-0">
                            0{idx + 1}.
                          </span>
                          <div className="flex-1">
                            <RichMathText text={step} />
                          </div>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs text-slate-500">
                        <span>Connected Topic: {q.relatedModuleLabel}</span>
                        <button
                          type="button"
                          onClick={() => onNavigateTab('tutor')}
                          className="font-medium text-indigo-600 hover:underline whitespace-nowrap"
                        >
                          Ask AI Tutor
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
