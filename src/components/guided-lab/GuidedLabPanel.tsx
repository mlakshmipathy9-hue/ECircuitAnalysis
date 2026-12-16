import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {
  GUIDED_LAB_STAGES,
  GuidedLabExperimentConfig,
  GuidedLabParamsMap,
  GuidedLabQuestion,
  GuidedLabReadingsMap,
  GuidedLabSimContext,
  GuidedLabStageId,
  StudentObservationEntry,
  StudentQuestionAttempt,
} from '../../types/guidedLab';
import { asNumber, formatReadingValue } from '../../utils/guidedLabEvaluator';
import { MathFormula, formatProseNotation } from '../MathFormula';
import { GuidedLabQuestionCard } from './GuidedLabQuestionCard';
import { GuidedLabRecordView } from './GuidedLabRecordView';

interface GuidedLabPanelProps {
  config: GuidedLabExperimentConfig;
  liveReadings: GuidedLabReadingsMap;
  liveParams: GuidedLabParamsMap;
  circuitDiagramNode?: React.ReactNode;
  onResetToInitial?: () => void;
}

function renderLiveParamBadge(key: string, val: GuidedLabParamsMap[string]): React.ReactNode {
  if (key === 'ceBypassed') {
    return (
      <>
        <MathFormula formula="CE" className="text-slate-800" />: {val ? 'CONNECTED' : 'REMOVED'}
      </>
    );
  }
  if (key === 'icqMa') {
    return (
      <>
        <MathFormula formula="IC" className="text-slate-800" />: {asNumber(val).toFixed(1)} mA
      </>
    );
  }
  if (key === 'rcKohm') {
    return (
      <>
        <MathFormula formula="RC" className="text-slate-800" />: {asNumber(val).toFixed(1)} kΩ
      </>
    );
  }
  if (key === 'rlKohm') {
    return (
      <>
        <MathFormula formula="RL" className="text-slate-800" />: {asNumber(val).toFixed(1)} kΩ
      </>
    );
  }
  if (key === 'cc1Uf') {
    return (
      <>
        <MathFormula formula="CC1" className="text-slate-800" />: {asNumber(val).toFixed(1)} µF
      </>
    );
  }
  return `${key}: ${String(val)}`;
}

export const GuidedLabPanel: React.FC<GuidedLabPanelProps> = ({
  config,
  liveReadings,
  liveParams,
  circuitDiagramNode,
  onResetToInitial,
}) => {
  const [activeStage, setActiveStage] = useState<GuidedLabStageId>('introduction');
  const [initialReadings, setInitialReadings] = useState<GuidedLabReadingsMap | null>(null);
  const [initialParams, setInitialParams] = useState<GuidedLabParamsMap | null>(null);
  const [modifiedReadings, setModifiedReadings] = useState<GuidedLabReadingsMap | null>(null);
  const [modifiedParams, setModifiedParams] = useState<GuidedLabParamsMap | null>(null);

  const [observations, setObservations] = useState<Record<string, StudentObservationEntry>>({});
  const [questionAttempts, setQuestionAttempts] = useState<Record<string, StudentQuestionAttempt>>({});
  const [knowledgeAttempts, setKnowledgeAttempts] = useState<Record<string, StudentQuestionAttempt>>({});

  const simContext: GuidedLabSimContext = useMemo(
    () => ({
      initialReadings,
      modifiedReadings,
      currentReadings: liveReadings,
      initialParams,
      modifiedParams,
      currentParams: liveParams,
    }),
    [initialReadings, modifiedReadings, liveReadings, initialParams, modifiedParams, liveParams]
  );

  const currentStageIndex = GUIDED_LAB_STAGES.findIndex((s) => s.id === activeStage);
  const currentStageMeta = GUIDED_LAB_STAGES[currentStageIndex] ?? GUIDED_LAB_STAGES[0];

  const completedCount = useMemo(() => {
    let count = 2; // Intro & Objectives
    if (initialReadings) count += 1; // Initial Readings
    if (modifiedReadings) count += 2; // Guided Adjustment + Observe
    const obsFilled = config.observationTableRows.some(
      (r) => observations[r.id]?.initialEntered?.trim() || observations[r.id]?.modifiedEntered?.trim()
    );
    if (obsFilled) count += 1; // Enter Student Observations
    const obsAnswered = config.observationQuestions.every((q) => Boolean(questionAttempts[q.id]));
    if (obsAnswered) count += 2; // Answer Questions + Corrective Feedback
    const kcVerified = config.knowledgeCheckQuestions.every(
      (q) => knowledgeAttempts[q.id]?.latestVerdict === 'correct'
    );
    if (kcVerified) count += 2; // Knowledge Check + Conclusion
    return Math.min(GUIDED_LAB_STAGES.length, count);
  }, [
    initialReadings,
    modifiedReadings,
    observations,
    questionAttempts,
    knowledgeAttempts,
    config,
  ]);

  const progressPct = Math.round((completedCount / GUIDED_LAB_STAGES.length) * 100);

  const handleCaptureInitial = () => {
    setInitialReadings({ ...liveReadings });
    setInitialParams({ ...liveParams });
  };

  const handleCaptureModified = () => {
    setModifiedReadings({ ...liveReadings });
    setModifiedParams({ ...liveParams });
  };

  const handleObservationChange = (
    rowId: string,
    field: 'initialEntered' | 'modifiedEntered' | 'studentNote',
    value: string
  ) => {
    setObservations((prev) => ({
      ...prev,
      [rowId]: {
        rowId,
        initialEntered: prev[rowId]?.initialEntered ?? '',
        modifiedEntered: prev[rowId]?.modifiedEntered ?? '',
        studentNote: prev[rowId]?.studentNote ?? '',
        [field]: value,
      },
    }));
  };

  const makeSubmitHandler =
    (
      setter: React.Dispatch<React.SetStateAction<Record<string, StudentQuestionAttempt>>>
    ) =>
    (question: GuidedLabQuestion, rawAnswer: string) => {
      const evaluation = question.evaluate(rawAnswer, simContext);
      setter((prev) => {
        const existing = prev[question.id];
        return {
          ...prev,
          [question.id]: {
            questionId: question.id,
            attemptsCount: (existing?.attemptsCount ?? 0) + 1,
            originalResponse: existing ? existing.originalResponse : rawAnswer,
            originalVerdict: existing ? existing.originalVerdict : evaluation.verdict,
            latestResponse: rawAnswer,
            latestVerdict: evaluation.verdict,
            latestEvaluation: evaluation,
            hintLevelRevealed: existing?.hintLevelRevealed ?? 0,
          },
        };
      });
    };

  const makeHintHandler =
    (
      setter: React.Dispatch<React.SetStateAction<Record<string, StudentQuestionAttempt>>>
    ) =>
    (questionId: string) => {
      setter((prev) => {
        const existing = prev[questionId];
        if (!existing) return prev;
        const nextLevel = Math.min(4, existing.hintLevelRevealed + 1) as 0 | 1 | 2 | 3 | 4;
        return {
          ...prev,
          [questionId]: {
            ...existing,
            hintLevelRevealed: nextLevel,
          },
        };
      });
    };

  const initialConditionCheck = config.initialConditions.verifyInitialState?.(simContext);

  const goPrev = () => {
    if (currentStageIndex > 0) {
      setActiveStage(GUIDED_LAB_STAGES[currentStageIndex - 1].id);
    }
  };

  const goNext = () => {
    if (currentStageIndex < GUIDED_LAB_STAGES.length - 1) {
      setActiveStage(GUIDED_LAB_STAGES[currentStageIndex + 1].id);
    }
  };

  return (
    <aside
      aria-label="Interactive Guided Learning Laboratory Panel"
      className="rounded-xl border border-slate-300 bg-slate-50/75 overflow-hidden flex flex-col shadow-xs"
    >
      {/* Top Guided Lab Header & Progress Bar */}
      <div className="bg-[#102a4c] text-white px-4 py-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-blue-200">
            <BookOpen className="w-3.5 h-3.5" />
            Guided Learning · Topic {config.topicId}
          </div>
          <span className="text-[11px] font-mono text-blue-100 tabular-nums">
            Step {currentStageMeta.order} / {GUIDED_LAB_STAGES.length} · {progressPct}%
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-emerald-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Clickable 10-Stage Stepper */}
        <div className="flex flex-wrap gap-1 pt-0.5" role="tablist" aria-label="Guided lab stages">
          {GUIDED_LAB_STAGES.map((stage) => {
            const isActive = stage.id === activeStage;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveStage(stage.id)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                  isActive
                    ? 'bg-white text-[#102a4c]'
                    : 'bg-[#1a3a66] text-blue-100 hover:bg-[#254d80]'
                }`}
              >
                {stage.order}. {stage.shortTitle}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Stage Content */}
      <div className="p-4 space-y-3.5 flex-1">
        <div className="border-b border-slate-200 pb-2">
          <div className="text-[11px] font-mono font-bold uppercase text-slate-500">
            Stage {currentStageMeta.order} of {GUIDED_LAB_STAGES.length}
          </div>
          <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
            {currentStageMeta.title}
          </h4>
        </div>

        {/* Stage 1: Experiment Introduction */}
        {activeStage === 'introduction' && (
          <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-1.5">
              <div className="font-bold text-[#102a4c]">
                {formatProseNotation(config.title, 'gl-title')}
              </div>
              <p>{formatProseNotation(config.introduction, 'gl-intro')}</p>
            </div>
            <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1.5 text-xs">
              <div className="font-mono font-bold uppercase text-[#102a4c] text-[11px]">
                Simulator Controls Used
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-700">
                {config.circuitAndEquipment.componentsAndInstruments.map((item, i) => (
                  <li key={item}>{formatProseNotation(item, `gl-eq-${i}`)}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Stage 2: Learning Objectives */}
        {activeStage === 'objectives' && (
          <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-2">
            <p className="text-xs text-slate-600">
              By completing this guided laboratory using the live circuit simulator, you will be able to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
              {config.learningObjectives.map((obj, i) => (
                <li key={obj}>{formatProseNotation(obj, `gl-obj-${i}`)}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Stage 3: Initial Readings */}
        {activeStage === 'initial-readings' && (
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-2">
              <p className="text-slate-700 leading-relaxed">
                {formatProseNotation(config.initialConditions.instructions, 'gl-init-inst')}
              </p>

              {/* Live Current Circuit Parameters */}
              <div className="pt-1 space-y-1">
                <div className="text-[10px] font-mono font-bold uppercase text-slate-500">
                  Live Simulator Parameters
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(liveParams).map(([k, v]) => (
                    <span
                      key={k}
                      className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[11px] font-semibold text-slate-800"
                    >
                      {renderLiveParamBadge(k, v)}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {initialConditionCheck && (
              <div
                className={`rounded-md border px-3 py-2 text-xs ${
                  initialConditionCheck.satisfied
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {formatProseNotation(initialConditionCheck.message, 'gl-init-chk')}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCaptureInitial}
                disabled={initialConditionCheck ? !initialConditionCheck.satisfied : false}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#102a4c] hover:bg-[#1b3f73] disabled:opacity-45 text-white text-xs font-semibold transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
                {initialReadings ? 'Re-Capture Initial Readings' : 'Capture Initial Readings'}
              </button>

              {onResetToInitial && (
                <button
                  type="button"
                  onClick={onResetToInitial}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Defaults
                </button>
              )}
            </div>

            {initialReadings && (
              <div className="rounded-lg bg-emerald-50/50 border border-emerald-200 p-3 space-y-1.5">
                <div className="text-[11px] font-mono font-bold text-emerald-900 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  INITIAL READINGS CAPTURED
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {config.readingSpecs.map((spec) => (
                    <div
                      key={spec.key}
                      className="rounded bg-white border border-emerald-100 px-2.5 py-1.5"
                    >
                      <div className="text-[10px] text-slate-500">
                        {formatProseNotation(spec.label, `gl-rs-${spec.key}`)}
                      </div>
                      <div className="font-mono font-bold text-slate-900 tabular-nums">
                        {formatReadingValue(initialReadings[spec.key], spec)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Stage 4: Guided Parameter Adjustment */}
        {activeStage === 'adjust-parameter' && (
          <div className="space-y-3 text-xs sm:text-sm">
            {!initialReadings && (
              <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                Please capture your <strong>Initial Readings</strong> in Stage 3 first so initial and modified readings can be compared accurately.
              </div>
            )}

            {config.operatingSteps.map((step, sIdx) => {
              const check = step.verifyLiveState?.(simContext);
              return (
                <div
                  key={step.id}
                  className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-2 text-xs leading-relaxed"
                >
                  <div className="flex items-center gap-1.5 font-bold text-[#102a4c] text-sm">
                    <Sliders className="w-3.5 h-3.5" />
                    {formatProseNotation(step.title, `gl-st-t-${sIdx}`)}
                  </div>
                  <div className="space-y-1 text-slate-700">
                    <div>
                      <strong>Control to use:</strong>{' '}
                      {formatProseNotation(step.controlToUse, `gl-st-c-${sIdx}`)}
                    </div>
                    <div>
                      <strong>Change parameter:</strong>{' '}
                      {formatProseNotation(step.parameterToChange, `gl-st-p-${sIdx}`)} →{' '}
                      <span className="font-mono font-semibold text-indigo-800">
                        {formatProseNotation(step.targetValueOrRange, `gl-st-v-${sIdx}`)}
                      </span>
                    </div>
                    <div>
                      <strong>Keep constant:</strong>{' '}
                      {formatProseNotation(step.keepConstant.join(', '), `gl-st-k-${sIdx}`)}
                    </div>
                    <div>
                      <strong>Watch closely:</strong>
                      <ul className="list-disc pl-5 mt-0.5 space-y-0.5">
                        {step.whatToObserve.map((obs, oIdx) => (
                          <li key={obs}>
                            {formatProseNotation(obs, `gl-st-o-${sIdx}-${oIdx}`)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {check && (
                    <div
                      className={`rounded border px-2.5 py-1.5 text-xs ${
                        check.satisfied
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-900'
                      }`}
                    >
                      {formatProseNotation(check.message, `gl-st-m-${sIdx}`)}
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleCaptureModified}
              disabled={!initialReadings}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#102a4c] hover:bg-[#1b3f73] disabled:opacity-45 text-white text-xs font-semibold transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              {modifiedReadings ? 'Re-Capture Modified Readings' : 'Capture Modified Readings'}
            </button>

            {modifiedReadings && (
              <div className="rounded-lg bg-indigo-50/60 border border-indigo-200 p-3 text-xs text-indigo-950 font-medium inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                Modified readings captured from the live simulator. Proceed to Stage 5 to compare.
              </div>
            )}
          </div>
        )}

        {/* Stage 5: Observe Updated Simulation */}
        {activeStage === 'observe' && (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-600 leading-relaxed">
              Compare your actual captured Initial Readings against your Modified Readings directly from the simulator:
            </p>
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-800 border-b border-slate-200">
                    <th className="py-2 px-2.5 font-semibold">Parameter</th>
                    <th className="py-2 px-2.5 font-semibold">Initial</th>
                    <th className="py-2 px-2.5 font-semibold">Modified</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {config.readingSpecs.map((spec) => (
                    <tr key={spec.key}>
                      <td className="py-1.5 px-2.5 font-medium text-slate-800">
                        {formatProseNotation(spec.label, `gl-ob-${spec.key}`)}
                      </td>
                      <td className="py-1.5 px-2.5 font-mono text-slate-700 tabular-nums">
                        {formatReadingValue(initialReadings?.[spec.key], spec)}
                      </td>
                      <td className="py-1.5 px-2.5 font-mono font-semibold text-indigo-900 tabular-nums">
                        {formatReadingValue(modifiedReadings?.[spec.key], spec)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Stage 6: Enter Student Observations (Never Pre-Filled) */}
        {activeStage === 'record' && (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter your own observed initial and modified values and brief notes below. Your entries are saved in your final Experiment Record.
            </p>
            <div className="space-y-2">
              {config.observationTableRows.map((row) => {
                const entry = observations[row.id];
                return (
                  <div
                    key={row.id}
                    className="rounded-lg border border-slate-200 bg-white p-3 space-y-2 text-xs"
                  >
                    <div className="font-semibold text-[#102a4c]">
                      {formatProseNotation(row.quantityLabel, `gl-row-${row.id}`)}
                      {row.unit ? ` (${row.unit})` : ''}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={entry?.initialEntered ?? ''}
                        onChange={(e) =>
                          handleObservationChange(row.id, 'initialEntered', e.target.value)
                        }
                        placeholder="Initial reading"
                        className="rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:outline-none focus:border-[#102a4c]"
                      />
                      <input
                        type="text"
                        value={entry?.modifiedEntered ?? ''}
                        onChange={(e) =>
                          handleObservationChange(row.id, 'modifiedEntered', e.target.value)
                        }
                        placeholder="Modified reading"
                        className="rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:outline-none focus:border-[#102a4c]"
                      />
                    </div>
                    <input
                      type="text"
                      value={entry?.studentNote ?? ''}
                      onChange={(e) =>
                        handleObservationChange(row.id, 'studentNote', e.target.value)
                      }
                      placeholder="Brief observation (e.g., dropped sharply, shifted right...)"
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#102a4c]"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Stage 7: Answer Conceptual Questions */}
        {activeStage === 'questions' && (
          <div className="space-y-3">
            {(!initialReadings || !modifiedReadings) && (
              <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                Capture both Initial Readings (Stage 3) and Modified Readings (Stage 4) so evaluation and Level-4 worked examples use your actual simulator measurements.
              </div>
            )}
            {config.observationQuestions.map((q, idx) => (
              <GuidedLabQuestionCard
                key={q.id}
                index={idx}
                question={q}
                simContext={simContext}
                attempt={questionAttempts[q.id]}
                onSubmitAnswer={makeSubmitHandler(setQuestionAttempts)}
                onRevealNextHint={makeHintHandler(setQuestionAttempts)}
              />
            ))}
          </div>
        )}

        {/* Stage 8: Receive Corrective Feedback */}
        {activeStage === 'feedback' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              Review your feedback for each question and revisit Stage 7 to revise any answer without penalty.
            </p>
            {config.observationQuestions.map((q, idx) => {
              const att = questionAttempts[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-lg border border-slate-200 bg-white p-3 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#102a4c]">Question {idx + 1}</span>
                    <span className="font-mono text-[11px] font-semibold uppercase text-slate-600">
                      {att
                        ? `${att.latestVerdict} (${att.attemptsCount} attempt${att.attemptsCount > 1 ? 's' : ''})`
                        : 'Not submitted yet'}
                    </span>
                  </div>
                  <p className="text-slate-700">
                    {att
                      ? formatProseNotation(att.latestEvaluation.feedback, `gl-fb-${q.id}`)
                      : 'Return to Stage 7 to submit your response.'}
                  </p>
                  {att && att.latestVerdict !== 'correct' && (
                    <button
                      type="button"
                      onClick={() => setActiveStage('questions')}
                      className="text-xs font-semibold text-[#102a4c] underline hover:text-[#1b3f73]"
                    >
                      Revise answer in Stage 7 →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Stage 9: Knowledge Check */}
        {activeStage === 'knowledge-check' && (
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-600">
              <ClipboardCheck className="w-4 h-4 text-[#102a4c]" />
              Verify conceptual understanding, equations, and observations from your completed experiment.
            </div>
            {config.knowledgeCheckQuestions.map((q, idx) => (
              <GuidedLabQuestionCard
                key={q.id}
                index={idx}
                question={q}
                simContext={simContext}
                attempt={knowledgeAttempts[q.id]}
                onSubmitAnswer={makeSubmitHandler(setKnowledgeAttempts)}
                onRevealNextHint={makeHintHandler(setKnowledgeAttempts)}
              />
            ))}
          </div>
        )}

        {/* Stage 10: Experiment Conclusion & Printable Record */}
        {activeStage === 'conclusion' && (
          <GuidedLabRecordView
            config={config}
            simContext={simContext}
            circuitDiagramNode={circuitDiagramNode}
            observations={observations}
            questionAttempts={questionAttempts}
            knowledgeAttempts={knowledgeAttempts}
          />
        )}
      </div>

      {/* Stage Navigation Footer */}
      <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={goPrev}
          disabled={currentStageIndex <= 0}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Previous
        </button>

        <span className="text-[11px] font-mono text-slate-500">
          {currentStageMeta.order} / {GUIDED_LAB_STAGES.length}
        </span>

        <button
          type="button"
          onClick={goNext}
          disabled={currentStageIndex >= GUIDED_LAB_STAGES.length - 1}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#102a4c] hover:bg-[#1b3f73] disabled:opacity-40 text-xs font-semibold text-white transition-colors"
        >
          Next Stage
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};
