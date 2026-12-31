import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  Layers,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import { RichTopicLesson } from '../types/lessonTopic';
import { DerivationBoard, EqBox, KatexExpr } from './DerivationBoard';
import { Unit345Diagram } from './Unit345Diagrams';
import { Unit345Lab } from './Unit345Labs';

/**
 * Renders plain prose with inline `$...$` KaTeX math, `**bold**`, and `*italic*` cleanly.
 */
export const InlineLatexText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const parts = text.split(/(\$[^$]+\$|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          return (
            <KatexExpr
              key={idx}
              latex={part.slice(1, -1)}
              className="text-[13px] sm:text-[13.5px] mx-[1px]"
            />
          );
        }
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={idx} className="font-semibold text-slate-900">
              <InlineLatexText text={part.slice(2, -2)} />
            </strong>
          );
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return (
            <em key={idx} className="italic">
              <InlineLatexText text={part.slice(1, -1)} />
            </em>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};

interface TopicLessonViewProps {
  lesson: RichTopicLesson;
}

export const TopicLessonView: React.FC<TopicLessonViewProps> = ({ lesson }) => {
  const [activeTab, setActiveTab] = useState<0 | 1 | 2 | 3 | 'lab'>(0);

  const isLab = activeTab === 'lab';
  const currentDerivation = !isLab ? lesson.derivations[activeTab] : null;

  return (
    <div className="space-y-6">
      {/* ==================== HERO HEADER ==================== */}
      <header className="bg-white rounded-xl border border-slate-200 px-5 sm:px-7 py-5 sm:py-6">
        <div className="space-y-2">
          <div className="text-xs font-mono font-semibold text-[#1b3f73]">
            Unit {lesson.unitNumber} · {lesson.groupTitle} · Topic {lesson.id}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
            {lesson.id} {lesson.title}
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-600 max-w-4xl leading-relaxed">
            <InlineLatexText text={lesson.summary} />
          </p>
        </div>
      </header>

      {/* ==================== PHYSICAL PRINCIPLE & SYMBOLS ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-2.5">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-[#1b3f73]">
              {lesson.analogyHeading}
            </h3>
            {lesson.analogyParagraphs.map((p, idx) => (
              <p key={idx} className="text-sm text-slate-700 leading-relaxed">
                <InlineLatexText text={p} />
              </p>
            ))}
          </div>

          <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-slate-50/80 p-4 space-y-2.5">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#102a4c]">
              Key Symbols &amp; Notation
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-700">
              {lesson.symbols.map((sym, idx) => (
                <div key={idx} className="leading-snug">
                  <KatexExpr latex={sym.latex} className="text-[12.5px] font-semibold" /> — {sym.desc}
                </div>
              ))}
            </div>
            {lesson.symbolNote && (
              <p className="text-[11px] text-slate-500 pt-1.5 border-t border-slate-200/80 leading-relaxed">
                <InlineLatexText text={lesson.symbolNote} />
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ==================== SECTION 1: DIAGRAM + 3-COLUMN INSIGHTS ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            1. {lesson.section1Heading}
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            <InlineLatexText text={lesson.section1Subtitle} />
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <Unit345Diagram diagramId={lesson.diagramId} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
            {lesson.insights.map((ins, idx) => {
              const Icon = idx === 0 ? Layers : idx === 1 ? Scale : AlertTriangle;
              const iconColor =
                idx === 0
                  ? 'text-indigo-600'
                  : idx === 1
                  ? 'text-emerald-600'
                  : 'text-amber-600';
              const padClass =
                idx === 0 ? 'lg:pr-5' : idx === 1 ? 'lg:px-5' : 'lg:pl-5';
              return (
                <div key={idx} className={`space-y-1.5 ${padClass}`}>
                  <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${iconColor}`} />
                    <span>{ins.label}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <InlineLatexText text={ins.body} />
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: 4 DERIVATIONS + LAB EXERCISE ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. {lesson.section2Heading}
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            <InlineLatexText text={lesson.section2Subtitle} />
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                {isLab ? (
                  <>
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    LABORATORY EXERCISE · {lesson.labHeading.toUpperCase()}
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {activeTab + 1} OF 4 · {currentDerivation?.stepBanner.toUpperCase()}
                  </>
                )}
              </div>

              {!isLab && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveTab(((activeTab + 1) % 4) as 0 | 1 | 2 | 3)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {activeTab === 3
                    ? 'Replay 1 → 4'
                    : `Next Step (${activeTab + 2}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 5-Tab Switcher matching Unit 2 & Topic 3.1 navy theme */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label={`Topic ${lesson.id} derivations and laboratory exercise`}
            >
              {lesson.derivations.map((d, idx) => {
                const active = activeTab === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(idx as 0 | 1 | 2 | 3)}
                    className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center ${
                      active
                        ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                    }`}
                  >
                    {d.tabLabel}
                  </button>
                );
              })}

              <button
                type="button"
                role="tab"
                aria-selected={isLab}
                onClick={() => setActiveTab('lab')}
                className={`col-span-2 sm:col-span-1 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center inline-flex items-center justify-center gap-1.5 ${
                  isLab
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                Laboratory Exercise
              </button>
            </div>

            {!isLab && currentDerivation && (
              <div className="space-y-4">
                {currentDerivation.cards && currentDerivation.cards.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {currentDerivation.cards.map((card, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-1"
                      >
                        <div className="text-xs font-bold text-[#102a4c]">
                          {card.title}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          <InlineLatexText text={card.body} />
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <DerivationBoard
                  heading={currentDerivation.heading}
                  subtitle={
                    <InlineLatexText text={currentDerivation.subtitle} />
                  }
                  steps={currentDerivation.steps.map((s) => ({
                    label: s.label,
                    equation: <KatexExpr latex={s.latex} />,
                    supportTitle: s.supportTitle,
                    supportNote: <InlineLatexText text={s.supportNote} />,
                  }))}
                  finalLabel={currentDerivation.finalLabel}
                  finalExpression={
                    <EqBox variant="final">
                      <KatexExpr latex={currentDerivation.finalLatex} />
                    </EqBox>
                  }
                  physicalInterpretation={
                    <InlineLatexText
                      text={currentDerivation.physicalInterpretation}
                    />
                  }
                />
              </div>
            )}

            {isLab && (
              <Unit345Lab config={lesson.lab} heading={lesson.labHeading} />
            )}
          </div>
        </div>
      </section>

      {/* ==================== SECTION 3: SUMMARY TABLE ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            3. {lesson.tableHeading}
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            <InlineLatexText text={lesson.tableSubtitle} />
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-indigo-50/50 text-indigo-900 border-b border-slate-200">
                {lesson.tableHeaders.map((h, idx) => (
                  <th key={idx} className="py-3 px-4 font-bold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {lesson.tableRows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50/50' : ''}>
                  {row.cells.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`py-3 px-4 leading-snug ${
                        cIdx === 0 ? 'font-semibold text-[#102a4c]' : ''
                      }`}
                    >
                      <InlineLatexText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ==================== OPTIONAL SECTION 4: KEY TAKEAWAYS ==================== */}
      {lesson.takeaways && lesson.takeaways.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3">
          <h3 className="text-base sm:text-lg font-bold text-[#102a4c]">
            4. Exam &amp; Design Takeaways
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-slate-700">
            {lesson.takeaways.map((tk, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1"
              >
                <div className="font-mono font-bold text-[#1b3f73]">{tk.tag}</div>
                <div className="font-bold text-[#102a4c]">{tk.title}</div>
                <p className="leading-relaxed">
                  <InlineLatexText text={tk.body} />
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
