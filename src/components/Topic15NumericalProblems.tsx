import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircuitBoard,
  Eye,
  EyeOff,
  FileText,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Sigma,
  XCircle,
} from 'lucide-react';
import { MathFormula, RichMathText } from './MathFormula';
import { Topic15DiagramCard } from './Topic15Diagrams';
import {
  DiagramKind,
  ProblemLevel,
  evaluateNumericAnswer,
  solveAcSmallSignal,
  solveDcExact,
} from '../data/topic15Engine';
import { TOPIC15_LEVELS, getTopic15Problem } from '../data/topic15ProblemsL3L4';

interface Topic15NumericalProblemsProps {
  onAskTutor: (question: string) => void;
}

const STORAGE_KEY = 'eca_topic15_numerical_completed_v1';

function loadCompletedMap(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const Topic15NumericalProblems: React.FC<Topic15NumericalProblemsProps> = ({
  onAskTutor,
}) => {
  const [activeLevel, setActiveLevel] = useState<ProblemLevel>(1);
  const [problemIndexByLevel, setProblemIndexByLevel] = useState<Record<ProblemLevel, number>>({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
  });
  const [variantSeedBySlot, setVariantSeedBySlot] = useState<Record<string, number>>({});
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(() =>
    typeof window !== 'undefined' ? loadCompletedMap() : {}
  );

  // Per-problem panel visibility toggles (reset cleanly when switching problem or generating a variant)
  const [showCircuit, setShowCircuit] = useState<boolean>(false);
  const [activeCircuitTab, setActiveCircuitTab] = useState<DiagramKind | null>(null);
  const [showGivenData, setShowGivenData] = useState<boolean>(false);
  const [showFormulas, setShowFormulas] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showFinalAnswer, setShowFinalAnswer] = useState<boolean>(false);
  const [revealedSteps, setRevealedSteps] = useState<number>(0);

  // Student answer input & feedback state
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checkResults, setCheckResults] = useState<
    Record<
      string,
      { status: 'empty' | 'invalid' | 'correct' | 'close' | 'incorrect'; message: string }
    >
  >({});

  const activeIndex = problemIndexByLevel[activeLevel];
  const slotKey = `L${activeLevel}-P${activeIndex + 1}`;
  const currentSeed = variantSeedBySlot[slotKey] ?? 0;

  const problem = useMemo(
    () => getTopic15Problem(activeLevel, activeIndex, currentSeed),
    [activeLevel, activeIndex, currentSeed]
  );

  const levelMeta = TOPIC15_LEVELS.find((l) => l.level === activeLevel) ?? TOPIC15_LEVELS[0];

  // Compute exact DC & AC parameters for dynamic diagram overlays (Thevenin & Hybrid-π)
  const derivedCircuitMetrics = useMemo(() => {
    const c = problem.circuit;
    if (
      c.r1 !== undefined &&
      c.r2 !== undefined &&
      c.rc !== undefined &&
      c.re !== undefined &&
      c.beta !== undefined
    ) {
      const dc = solveDcExact({
        vcc: c.vcc,
        r1: c.r1,
        r2: c.r2,
        rc: c.rc,
        re: c.re,
        beta: c.beta,
        vbe: c.vbe ?? 0.7,
      });
      const reUnbypassed =
        c.re1 !== undefined ? c.re1 : c.hasCeBypass === false ? c.re : 0;
      const ac =
        dc.ic > 0
          ? solveAcSmallSignal({
              dc,
              r1: c.r1,
              r2: c.r2,
              rc: c.rc,
              reTotal: c.re,
              reUnbypassed,
              beta: c.beta,
              rl: c.rl,
              rsig: c.rsig,
              va: c.va,
              vt: c.vt ?? 0.025,
            })
          : undefined;
      return { dc, ac };
    }
    return { dc: undefined, ac: undefined };
  }, [problem]);

  // Reset interactive view state whenever user moves to a different problem or variant
  useEffect(() => {
    setShowCircuit(false);
    setActiveCircuitTab(problem.primaryDiagram);
    setShowGivenData(false);
    setShowFormulas(false);
    setShowHint(false);
    setShowFinalAnswer(false);
    setRevealedSteps(0);
    setInputs({});
    setCheckResults({});
  }, [problem.id, problem.primaryDiagram]);

  // Persist completion map to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedMap]);

  const selectProblem = (lvl: ProblemLevel, idx: number) => {
    setActiveLevel(lvl);
    setProblemIndexByLevel((prev) => ({ ...prev, [lvl]: idx }));
  };

  const handlePracticeSimilar = () => {
    setVariantSeedBySlot((prev) => ({
      ...prev,
      [slotKey]: (prev[slotKey] ?? 0) + 1,
    }));
  };

  const handleResetVariant = () => {
    setVariantSeedBySlot((prev) => ({
      ...prev,
      [slotKey]: 0,
    }));
  };

  const handleCheckAnswers = (e: React.FormEvent) => {
    e.preventDefault();
    const nextResults: typeof checkResults = {};
    let allCorrect = problem.answerChecks.length > 0;

    for (const item of problem.answerChecks) {
      const res = evaluateNumericAnswer(inputs[item.id] ?? '', item);
      nextResults[item.id] = { status: res.status, message: res.message };
      if (res.status !== 'correct') {
        allCorrect = false;
      }
    }

    setCheckResults(nextResults);
    if (allCorrect) {
      setCompletedMap((prev) => ({ ...prev, [slotKey]: true }));
    }
  };

  const levelCompletedCount = (lvl: ProblemLevel) => {
    let count = 0;
    for (let i = 1; i <= 10; i++) {
      if (completedMap[`L${lvl}-P${i}`]) count++;
    }
    return count;
  };

  const totalCompleted =
    levelCompletedCount(1) +
    levelCompletedCount(2) +
    levelCompletedCount(3) +
    levelCompletedCount(4);

  const circuitTabs: { kind: DiagramKind; title: string }[] = [
    { kind: problem.primaryDiagram, title: problem.primaryDiagramTitle },
    ...(problem.secondaryDiagrams ?? []),
  ];

  const selectedCircuitTab =
    circuitTabs.find((t) => t.kind === activeCircuitTab) ?? circuitTabs[0];

  const allStepsShown = revealedSteps >= problem.steps.length;

  return (
    <div className="space-y-5">
      {/* Section Header */}
      <section className="bg-white rounded border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#102a4c]">
              Topic 1.5: RC-Coupled Amplifier using BJT — Numerical Problems
            </h2>
            <p className="text-sm text-slate-600 max-w-3xl">
              Structured four-level progression from direct DC bias calculations to full single-stage voltage-divider biased common-emitter RC-coupled BJT amplifier design and verification.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0 self-start">
            <div className="px-3 py-1.5 rounded bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700">
              Completed: <strong className="text-[#102a4c]">{totalCompleted} / 40</strong>
            </div>
          </div>
        </div>

        {/* 4-Level Selector Tabs */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
          role="tablist"
          aria-label="Numerical problem difficulty levels"
        >
          {TOPIC15_LEVELS.map((lvl) => {
            const isActive = lvl.level === activeLevel;
            const doneCount = levelCompletedCount(lvl.level);
            return (
              <button
                key={lvl.level}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveLevel(lvl.level)}
                className={`text-left p-3.5 rounded border transition-colors ${
                  isActive
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-mono font-semibold uppercase ${
                      isActive ? 'text-slate-200' : 'text-[#1e3a5f]'
                    }`}
                  >
                    {lvl.title}
                  </span>
                  <span
                    className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {doneCount}/{lvl.count}
                  </span>
                </div>
                <div
                  className={`text-xs mt-1 leading-snug ${
                    isActive ? 'text-slate-100' : 'text-slate-600'
                  }`}
                >
                  {lvl.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Level Learning Objective */}
        <div className="rounded bg-slate-50 border border-slate-200 px-4 py-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <span className="font-semibold text-[#102a4c]">Learning Objective ({levelMeta.title}): </span>
          {levelMeta.objective}
        </div>
      </section>

      {/* Problem Navigator (1–10) */}
      <section className="bg-white rounded border border-slate-200 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono font-semibold uppercase text-slate-600">
            Select Problem in {levelMeta.title} ({activeIndex + 1} of 10)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => selectProblem(activeLevel, Math.max(0, activeIndex - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Previous
            </button>
            <button
              type="button"
              disabled={activeIndex === 9}
              onClick={() => selectProblem(activeLevel, Math.min(9, activeIndex + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {Array.from({ length: 10 }, (_, idx) => {
            const isSelected = idx === activeIndex;
            const isDone = Boolean(completedMap[`L${activeLevel}-P${idx + 1}`]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => selectProblem(activeLevel, idx)}
                className={`relative py-2 px-1 rounded border text-xs font-mono font-semibold transition-colors flex items-center justify-center gap-1 ${
                  isSelected
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                    : isDone
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
                aria-label={`Problem ${idx + 1}${isDone ? ' (completed)' : ''}`}
              >
                <span>P{idx + 1}</span>
                {isDone && (
                  <Check
                    className={`w-3 h-3 ${isSelected ? 'text-emerald-200' : 'text-emerald-700'}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Problem Card */}
      <section className="bg-white rounded border border-slate-200 overflow-hidden">
        {/* Problem Header */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-600">
              <span className="font-semibold text-[#102a4c]">
                LEVEL {problem.level} · PROBLEM {problem.numberInLevel} OF 10
              </span>
              <span className="text-slate-300">|</span>
              <span>{problem.conceptTag}</span>
              {currentSeed > 0 && (
                <>
                  <span className="text-slate-300">|</span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 text-[11px]">
                    Practice Variant #{currentSeed}
                  </span>
                </>
              )}
              {completedMap[slotKey] && (
                <>
                  <span className="text-slate-300">|</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified
                  </span>
                </>
              )}
            </div>
            <h3 className="text-lg font-bold text-[#102a4c]">{problem.title}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {currentSeed > 0 && (
              <button
                type="button"
                onClick={handleResetVariant}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Original Problem
              </button>
            )}
            <button
              type="button"
              onClick={handlePracticeSimilar}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold text-[#102a4c] bg-white border border-slate-300 hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Practice a Similar Problem
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Problem Statement */}
          <div className="text-sm sm:text-base text-slate-800 leading-relaxed">
            <RichMathText text={problem.statement} inline />
          </div>

          {/* Interactive Study Controls Toolbar */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowCircuit((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors whitespace-nowrap ${
                showCircuit
                  ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                  : 'bg-white text-[#102a4c] border-slate-300 hover:bg-slate-50'
              }`}
            >
              <CircuitBoard className="w-3.5 h-3.5" />
              {showCircuit ? 'Hide Circuit' : 'View Circuit'}
            </button>

            <button
              type="button"
              onClick={() => setShowGivenData((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors whitespace-nowrap ${
                showGivenData
                  ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                  : 'bg-white text-[#102a4c] border-slate-300 hover:bg-slate-50'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              {showGivenData ? 'Hide Given Data' : 'Show Given Data'}
            </button>

            <button
              type="button"
              onClick={() => setShowFormulas((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors whitespace-nowrap ${
                showFormulas
                  ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                  : 'bg-white text-[#102a4c] border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Sigma className="w-3.5 h-3.5" />
              {showFormulas ? 'Hide Formula' : 'Show Formula'}
            </button>

            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors whitespace-nowrap ${
                showHint
                  ? 'bg-amber-800 text-white border-amber-800'
                  : 'bg-amber-50 text-amber-950 border-amber-300 hover:bg-amber-100'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {showHint ? 'Hide Hint' : 'Hint'}
            </button>

            <button
              type="button"
              onClick={() => setShowFinalAnswer((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors whitespace-nowrap ${
                showFinalAnswer
                  ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {showFinalAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showFinalAnswer ? 'Hide Final Answer' : 'Show Final Answer'}
            </button>
          </div>

          {/* Expandable Circuit Diagram Viewer */}
          {showCircuit && (
            <div className="space-y-2.5">
              {circuitTabs.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {circuitTabs.map((tab) => {
                    const active = selectedCircuitTab.kind === tab.kind;
                    return (
                      <button
                        key={tab.kind}
                        type="button"
                        onClick={() => setActiveCircuitTab(tab.kind)}
                        className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                            : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {tab.title}
                      </button>
                    );
                  })}
                </div>
              )}

              <Topic15DiagramCard
                kind={selectedCircuitTab.kind}
                title={selectedCircuitTab.title}
                circuit={problem.circuit}
                dc={derivedCircuitMetrics.dc}
                rPiOhm={derivedCircuitMetrics.ac?.rPi}
                gmSiemens={derivedCircuitMetrics.ac?.gm}
                roOhm={derivedCircuitMetrics.ac?.ro}
                loadLine={problem.loadLineData}
                acWave={problem.acWaveData}
              />
            </div>
          )}

          {/* Expandable Given Data, Required Quantities & Assumptions */}
          {showGivenData && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 rounded border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                <div className="text-[11px] font-mono font-bold text-[#102a4c] uppercase">
                  Given Data
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {problem.givenData.map((g) => (
                    <div
                      key={g.label}
                      className="rounded bg-white border border-slate-200 px-3 py-2"
                    >
                      <div className="text-[11px] font-mono text-slate-500">{g.label}</div>
                      <div className="text-xs sm:text-sm font-mono font-semibold text-slate-900 mt-0.5">
                        <RichMathText text={g.value} inline />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 rounded border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-[#102a4c] uppercase">
                    Required Quantities
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-800">
                    {problem.requiredQuantities.map((req) => (
                      <li key={req}>
                        <RichMathText text={req} inline />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-slate-200 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-slate-600 uppercase">
                    Assumptions
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 leading-snug">
                    {problem.assumptions.map((a) => (
                      <li key={a}>
                        <RichMathText text={a} inline />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Expandable Key Formulas */}
          {showFormulas && (
            <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-[#102a4c] uppercase">
                Relevant Equations
              </div>
              <div className="space-y-2">
                {problem.keyFormulas.map((f) => (
                  <MathFormula key={f} formula={f} display />
                ))}
              </div>
            </div>
          )}

          {/* Expandable Hint */}
          {showHint && (
            <div className="rounded bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Hint: </span>
                <RichMathText text={problem.hint} inline />
              </div>
            </div>
          )}

          {/* Expandable Final Answer Summary */}
          {showFinalAnswer && (
            <div className="rounded border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
              <div className="text-xs font-mono font-bold text-emerald-950 uppercase">
                Final Answer
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {problem.finalAnswers.map((fa) => (
                  <div
                    key={fa.label}
                    className="rounded bg-white border border-emerald-200 px-3 py-2"
                  >
                    <div className="text-[11px] font-mono text-slate-500">{fa.label}</div>
                    <div className="text-sm font-mono font-bold text-[#102a4c] mt-0.5">
                      {fa.value}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                <span className="font-semibold">Engineering Interpretation: </span>
                <RichMathText text={problem.interpretation} inline />
              </div>
            </div>
          )}

          {/* Interactive Numerical Answer Verification */}
          <form
            onSubmit={handleCheckAnswers}
            className="rounded border border-slate-200 bg-slate-50/60 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono font-bold text-[#102a4c] uppercase">
                  Check Your Numerical Answers
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Enter your calculated values (numbers only; standard textbook rounding tolerance is accepted).
                </p>
              </div>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
              >
                Check Answers
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {problem.answerChecks.map((item) => {
                const res = checkResults[item.id];
                const borderClass =
                  res?.status === 'correct'
                    ? 'border-emerald-400 bg-emerald-50/40'
                    : res?.status === 'close'
                      ? 'border-amber-400 bg-amber-50/40'
                      : res?.status === 'incorrect' || res?.status === 'invalid'
                        ? 'border-rose-400 bg-rose-50/40'
                        : 'border-slate-300 bg-white';

                return (
                  <div
                    key={item.id}
                    className="rounded bg-white border border-slate-200 p-3 space-y-1.5"
                  >
                    <label
                      htmlFor={`ans-${problem.id}-${item.id}`}
                      className="block text-xs font-medium text-slate-800"
                    >
                      {item.label}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id={`ans-${problem.id}-${item.id}`}
                        type="text"
                        inputMode="decimal"
                        value={inputs[item.id] ?? ''}
                        onChange={(e) =>
                          setInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder={item.checkSign && item.expected < 0 ? 'e.g. -85.4' : 'Enter value'}
                        className={`w-full px-2.5 py-1.5 text-sm font-mono rounded border focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] ${borderClass}`}
                      />
                      <span className="text-xs font-mono font-semibold text-slate-600 shrink-0 min-w-[2.5rem]">
                        {item.unit}
                      </span>
                    </div>
                    {res && res.status !== 'empty' && (
                      <div
                        className={`flex items-start gap-1.5 text-[11px] leading-snug pt-0.5 ${
                          res.status === 'correct'
                            ? 'text-emerald-800'
                            : res.status === 'close'
                              ? 'text-amber-900'
                              : 'text-rose-800'
                        }`}
                      >
                        {res.status === 'correct' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        )}
                        <span>{res.message}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </form>

          {/* Step-by-Step Solution Section (Hidden Initially) */}
          <div className="pt-3 border-t border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#1e3a5f]" />
                <span className="text-xs font-mono font-bold text-[#102a4c] uppercase">
                  Step-by-Step Solution ({revealedSteps} / {problem.steps.length} Revealed)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {revealedSteps > 0 && (
                  <button
                    type="button"
                    onClick={() => setRevealedSteps(0)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium text-slate-700 bg-slate-100 border border-slate-300 hover:bg-slate-200 transition-colors"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    Hide Solution
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setRevealedSteps(allStepsShown ? 0 : problem.steps.length)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 transition-colors"
                >
                  {allStepsShown ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      Collapse All Steps
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Show Full Solution
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Revealed Steps */}
            {revealedSteps > 0 && (
              <div className="space-y-3">
                {problem.steps.slice(0, revealedSteps).map((st) => (
                  <div
                    key={`${problem.id}-step-${st.stepNumber}`}
                    className="rounded border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
                  >
                    <div className="text-xs sm:text-sm font-bold text-[#102a4c]">
                      Step {st.stepNumber}. {st.heading}
                    </div>

                    {st.formula && <MathFormula formula={st.formula} display />}
                    {st.calculation && <MathFormula formula={st.calculation} display />}

                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <RichMathText text={st.explanation} inline />
                    </p>

                    {st.bullets && st.bullets.length > 0 && (
                      <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                        {st.bullets.map((b) => (
                          <li key={b}>
                            <RichMathText text={b} inline />
                          </li>
                        ))}
                      </ul>
                    )}

                    {st.diagram && (
                      <div className="pt-1">
                        <Topic15DiagramCard
                          kind={st.diagram}
                          title={st.heading}
                          circuit={problem.circuit}
                          dc={derivedCircuitMetrics.dc}
                          rPiOhm={derivedCircuitMetrics.ac?.rPi}
                          gmSiemens={derivedCircuitMetrics.ac?.gm}
                          roOhm={derivedCircuitMetrics.ac?.ro}
                          loadLine={st.loadLine ?? problem.loadLineData}
                          acWave={st.acWave ?? problem.acWaveData}
                          caption={st.diagramCaption}
                        />
                      </div>
                    )}

                    {st.loadLine && (
                      <div className="pt-1">
                        <Topic15DiagramCard
                          kind="dc-load-line"
                          title={st.loadLine.title ?? 'DC Load-Line Graph'}
                          circuit={problem.circuit}
                          loadLine={st.loadLine}
                        />
                      </div>
                    )}

                    {st.acWave && (
                      <div className="pt-1">
                        <Topic15DiagramCard
                          kind="ac-gain-wave"
                          title={st.acWave.title ?? 'Small-Signal Voltage Gain Waveform'}
                          circuit={problem.circuit}
                          acWave={st.acWave}
                        />
                      </div>
                    )}

                    {st.summaryTable && st.summaryTable.length > 0 && (
                      <div className="overflow-x-auto pt-1">
                        <table className="w-full text-xs sm:text-sm border-collapse bg-white border border-slate-200">
                          <thead>
                            <tr className="bg-slate-100 text-left text-[#102a4c]">
                              <th className="px-3 py-2 border border-slate-200 font-semibold">
                                Parameter
                              </th>
                              <th className="px-3 py-2 border border-slate-200 font-semibold">
                                Design Target
                              </th>
                              <th className="px-3 py-2 border border-slate-200 font-semibold">
                                Verified (E24 Standard)
                              </th>
                              <th className="px-3 py-2 border border-slate-200 font-semibold">
                                Verification
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {st.summaryTable.map((row) => (
                              <tr key={row.parameter} className="border-t border-slate-200">
                                <td className="px-3 py-2 border border-slate-200 font-medium text-slate-800">
                                  {row.parameter}
                                </td>
                                <td className="px-3 py-2 border border-slate-200 font-mono text-slate-700">
                                  {row.target}
                                </td>
                                <td className="px-3 py-2 border border-slate-200 font-mono font-semibold text-[#102a4c]">
                                  {row.verified}
                                </td>
                                <td className="px-3 py-2 border border-slate-200 text-slate-700">
                                  {row.status}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Bottom Step Reveal & Navigation Controls (avoids scrolling up for next step) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs font-mono text-slate-500">
                {allStepsShown
                  ? `All ${problem.steps.length} solution steps revealed.`
                  : revealedSteps === 0
                    ? 'Solution is hidden. Attempt the calculation above or reveal step by step.'
                    : `Showing ${revealedSteps} of ${problem.steps.length} steps.`}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(
                      `Explain Level ${problem.level}, Problem ${problem.numberInLevel} (${problem.title}) for Topic 1.5 RC-Coupled Amplifier using BJT: ${problem.statement}`
                    )
                  }
                  className="px-3 py-1.5 rounded text-xs font-medium text-[#102a4c] bg-slate-100 border border-slate-300 hover:bg-slate-200 transition-colors whitespace-nowrap"
                >
                  Ask ECA Help
                </button>

                {!allStepsShown && (
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedSteps((prev) => Math.min(problem.steps.length, prev + 1))
                    }
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                  >
                    Reveal Step {revealedSteps + 1}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {activeIndex < 9 && (
                  <button
                    type="button"
                    onClick={() => selectProblem(activeLevel, activeIndex + 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold text-[#102a4c] bg-white border border-slate-300 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    Next Problem
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
