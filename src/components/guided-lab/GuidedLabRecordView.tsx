import React from 'react';
import { Printer } from 'lucide-react';
import { MathFormula, formatProseNotation } from '../MathFormula';
import {
  GuidedLabExperimentConfig,
  GuidedLabSimContext,
  StudentObservationEntry,
  StudentQuestionAttempt,
} from '../../types/guidedLab';
import { formatReadingValue } from '../../utils/guidedLabEvaluator';

interface GuidedLabRecordViewProps {
  config: GuidedLabExperimentConfig;
  simContext: GuidedLabSimContext;
  circuitDiagramNode?: React.ReactNode;
  observations: Record<string, StudentObservationEntry>;
  questionAttempts: Record<string, StudentQuestionAttempt>;
  knowledgeAttempts: Record<string, StudentQuestionAttempt>;
}

/**
 * Structured 12-Part Experiment Record (Part C7) with direct Print / Save PDF support.
 * Includes:
 *   1. Experiment title       7. Observation table
 *   2. Aim                    8. Original student responses
 *   3. Learning objectives    9. Revised student responses
 *   4. Circuit diagram       10. Relevant equations
 *   5. Initial readings      11. Result
 *   6. Modified readings     12. Conclusion
 */
export const GuidedLabRecordView: React.FC<GuidedLabRecordViewProps> = ({
  config,
  simContext,
  circuitDiagramNode,
  observations,
  questionAttempts,
  knowledgeAttempts,
}) => {
  const handlePrint = () => {
    document.body.classList.add('guided-lab-print-active');
    const cleanup = () => {
      document.body.classList.remove('guided-lab-print-active');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    // Fallback cleanup in case afterprint does not fire in embedded iframes
    window.setTimeout(cleanup, 1500);
  };

  const allQuestions = [...config.observationQuestions, ...config.knowledgeCheckQuestions];
  const getAttempt = (id: string) => questionAttempts[id] ?? knowledgeAttempts[id];
  const formatChoiceLabel = (qId: string, rawVal: string) => {
    const q = allQuestions.find((item) => item.id === qId);
    if (!q?.options) return rawVal || '—';
    return q.options.find((o) => o.value === rawVal)?.label ?? (rawVal || '—');
  };

  const resultSummary =
    simContext.initialReadings && simContext.modifiedReadings
      ? config.generateResultSummary(simContext)
      : 'Capture both Initial Readings (Stage 3) and Modified Readings (Stage 4) to populate the computed experimental result.';

  return (
    <div className="guided-lab-printable-record rounded-xl border border-slate-300 bg-white p-4 sm:p-5 space-y-5 shadow-xs">
      {/* Header + Print Action */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
            Structured Laboratory Experiment Record · Topic {config.topicId}
          </div>
          <h4 className="text-base sm:text-lg font-bold text-[#102a4c] mt-0.5">
            1. {formatProseNotation(config.title, 'rec-title')}
          </h4>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#102a4c] hover:bg-[#1b3f73] text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <Printer className="w-3.5 h-3.5" />
          Print / Save PDF
        </button>
      </div>

      {/* 2. Aim */}
      <div className="space-y-1">
        <h5 className="text-xs font-mono font-bold uppercase text-[#102a4c]">2. Aim</h5>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          {formatProseNotation(config.aim, 'rec-aim')}
        </p>
      </div>

      {/* 3. Learning Objectives */}
      <div className="space-y-1">
        <h5 className="text-xs font-mono font-bold uppercase text-[#102a4c]">
          3. Learning Objectives
        </h5>
        <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {config.learningObjectives.map((obj, i) => (
            <li key={obj}>{formatProseNotation(obj, `rec-obj-${i}`)}</li>
          ))}
        </ul>
      </div>

      {/* 4. Circuit Diagram */}
      <div className="space-y-1.5">
        <h5 className="text-xs font-mono font-bold uppercase text-[#102a4c]">
          4. Circuit Diagram — {formatProseNotation(config.circuitAndEquipment.circuitDiagramTitle, 'rec-cd')}
        </h5>
        {circuitDiagramNode ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50/40 p-3">
            {circuitDiagramNode}
          </div>
        ) : (
          <p className="text-xs text-slate-600">
            {formatProseNotation(config.circuitAndEquipment.summary, 'rec-cs')}
          </p>
        )}
      </div>

      {/* 5 & 6. Initial & Modified Readings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-1.5">
          <h5 className="text-xs font-mono font-bold uppercase text-[#102a4c]">
            5. Initial Readings
          </h5>
          {simContext.initialReadings ? (
            <dl className="space-y-1 text-xs">
              {config.readingSpecs.map((spec) => (
                <div key={spec.key} className="flex justify-between gap-2 border-b border-slate-200/60 pb-1 last:border-b-0">
                  <dt className="text-slate-600">
                    {formatProseNotation(spec.label, `rec-i-${spec.key}`)}
                  </dt>
                  <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                    {formatReadingValue(simContext.initialReadings?.[spec.key], spec)}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-xs text-slate-500">Not captured yet.</p>
          )}
        </div>

        <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-3 space-y-1.5">
          <h5 className="text-xs font-mono font-bold uppercase text-[#102a4c]">
            6. Modified Readings
          </h5>
          {simContext.modifiedReadings ? (
            <dl className="space-y-1 text-xs">
              {config.readingSpecs.map((spec) => (
                <div key={spec.key} className="flex justify-between gap-2 border-b border-indigo-200/60 pb-1 last:border-b-0">
                  <dt className="text-slate-600">
                    {formatProseNotation(spec.label, `rec-m-${spec.key}`)}
                  </dt>
                  <dd className="font-mono font-semibold text-indigo-950 tabular-nums">
                    {formatReadingValue(simContext.modifiedReadings?.[spec.key], spec)}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-xs text-slate-500">Not captured yet.</p>
          )}
        </div>
      </div>

      {/* 7. Observation Table */}
      <div className="space-y-1.5">
        <h5 className="text-xs font-mono font-bold uppercase text-[#102a4c]">
          7. Observation Table
        </h5>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 border-b border-slate-200">
                <th className="py-1.5 px-2.5 font-semibold">Quantity</th>
                <th className="py-1.5 px-2.5 font-semibold">Student Initial</th>
                <th className="py-1.5 px-2.5 font-semibold">Student Modified</th>
                <th className="py-1.5 px-2.5 font-semibold">Observation Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {config.observationTableRows.map((row) => {
                const entry = observations[row.id];
                return (
                  <tr key={row.id}>
                    <td className="py-1.5 px-2.5 font-medium text-slate-900">
                      {formatProseNotation(row.quantityLabel, `rec-r-${row.id}`)}
                      {row.unit ? ` (${row.unit})` : ''}
                    </td>
                    <td className="py-1.5 px-2.5 font-mono text-slate-700">
                      {entry?.initialEntered || '—'}
                    </td>
                    <td className="py-1.5 px-2.5 font-mono text-slate-700">
                      {entry?.modifiedEntered || '—'}
                    </td>
                    <td className="py-1.5 px-2.5 text-slate-600">
                      {entry?.studentNote || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 8. Original Student Responses & 9. Revised Student Responses */}
      <div className="space-y-2">
        <h5 className="text-xs font-mono font-bold uppercase text-[#102a4c]">
          8. Original Student Responses &amp; 9. Revised Student Responses
        </h5>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 border-b border-slate-200">
                <th className="py-1.5 px-2.5 font-semibold">Question</th>
                <th className="py-1.5 px-2.5 font-semibold">Original Response</th>
                <th className="py-1.5 px-2.5 font-semibold">Revised Response</th>
                <th className="py-1.5 px-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {allQuestions.map((q, idx) => {
                const att = getAttempt(q.id);
                const revised =
                  att && att.attemptsCount > 1
                    ? formatChoiceLabel(q.id, att.latestResponse)
                    : '— (No revision needed)';
                return (
                  <tr key={q.id}>
                    <td className="py-1.5 px-2.5 text-slate-800">
                      Q{idx + 1}. {formatProseNotation(q.prompt, `rec-q-${q.id}`)}
                    </td>
                    <td className="py-1.5 px-2.5 text-slate-700">
                      {att
                        ? formatProseNotation(formatChoiceLabel(q.id, att.originalResponse), `rec-o-${q.id}`)
                        : 'Not answered'}
                    </td>
                    <td className="py-1.5 px-2.5 text-slate-800 font-medium">
                      {att ? formatProseNotation(revised, `rec-rev-${q.id}`) : '—'}
                    </td>
                    <td className="py-1.5 px-2.5 font-mono">
                      {att ? att.latestVerdict.toUpperCase() : 'PENDING'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 10. Relevant Equations */}
      <div className="space-y-1.5">
        <h5 className="text-xs font-mono font-bold uppercase text-[#102a4c]">
          10. Relevant Equations
        </h5>
        <div className="grid grid-cols-1 gap-1.5">
          {config.relevantEquations.map((eq, i) => (
            <div
              key={eq.label}
              className="rounded border border-slate-200 bg-slate-50/70 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <span className="font-semibold text-slate-700">
                {formatProseNotation(eq.label, `rec-eql-${i}`)}:
              </span>
              <MathFormula formula={eq.formula} className="font-bold text-[#102a4c]" />
            </div>
          ))}
        </div>
      </div>

      {/* 11. Result */}
      <div className="space-y-1">
        <h5 className="text-xs font-mono font-bold uppercase text-[#102a4c]">11. Result</h5>
        <p className="text-xs sm:text-sm text-slate-800 leading-relaxed rounded border border-emerald-200 bg-emerald-50/50 px-3 py-2">
          {formatProseNotation(resultSummary, 'rec-res')}
        </p>
      </div>

      {/* 12. Conclusion */}
      <div className="space-y-1">
        <h5 className="text-xs font-mono font-bold uppercase text-[#102a4c]">12. Conclusion</h5>
        <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {config.conclusionPoints.map((pt, i) => (
            <li key={pt}>{formatProseNotation(pt, `rec-c-${i}`)}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
