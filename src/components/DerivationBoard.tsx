import React from 'react';
import katex from 'katex';
import { formatEngineeringNotation, formatProseNotation } from './MathFormula';

/**
 * Shared academic mathematical equation rendering & two-column continuous
 * derivation board — follows the established Topic 1.5 AC Analysis design:
 *   - Left column: Continuous derivation sequence with (a), (b), (c)... markers
 *   - Right column: Aligned supporting concept, circuit law, or equation only
 */

export const KatexExpr: React.FC<{ latex: string; className?: string }> = ({
  latex,
  className = '',
}) => {
  const containerRef = React.useRef<HTMLSpanElement>(null);

  React.useLayoutEffect(() => {
    if (containerRef.current) {
      katex.render(latex, containerRef.current, {
        throwOnError: false,
        displayMode: false,
      });
    }
  }, [latex]);

  const hasCustomTextSize =
    /(?:^|\s)(?:[a-z0-9-]+:)*text-(?:xs|sm|base|lg|xl|[2-9]xl|\[[\d.]+(?:px|rem|em|%)\])(?:\s|$)/.test(
      className
    );

  return (
    <span
      ref={containerRef}
      className={`inline-block align-middle text-slate-900 leading-snug [&_.katex-display]:my-0 ${
        hasCustomTextSize
          ? '[&_.katex]:text-[1.04em]'
          : 'text-[15px] sm:text-[17px] [&_.katex]:text-[1.08em]'
      } ${className}`}
    />
  );
};

export const Eq: React.FC<{ expr: string; className?: string }> = ({ expr, className = '' }) => (
  <span
    className={`font-serif text-[16.5px] sm:text-[18px] text-slate-900 tracking-[0.01em] leading-snug ${className}`}
  >
    {formatEngineeringNotation(expr, 'eq')}
  </span>
);

export const Frac: React.FC<{
  num: React.ReactNode;
  den: React.ReactNode;
  compact?: boolean;
}> = ({ num, den, compact = false }) => (
  <span
    className={`inline-flex flex-col items-center align-middle mx-1.5 leading-snug ${
      compact ? 'text-[0.94em]' : ''
    }`}
  >
    <span className="px-2 pb-[3px] border-b-[1.5px] border-slate-800 text-center whitespace-nowrap">
      {num}
    </span>
    <span className="px-2 pt-[3px] text-center whitespace-nowrap">{den}</span>
  </span>
);

export const EqBox: React.FC<{ children: React.ReactNode; variant?: 'default' | 'final' }> = ({
  children,
  variant = 'default',
}) => (
  <div
    className={
      variant === 'final'
        ? 'inline-flex items-center justify-center border-2 border-[#1e3a5f] bg-emerald-50/50 px-4 py-2 rounded-md shadow-xs'
        : 'inline-flex items-center justify-center border-[1.5px] border-slate-800 bg-white px-3.5 py-1.5 rounded-[4px] shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
    }
  >
    {children}
  </div>
);

export interface DerivationStep {
  label: React.ReactNode;
  equation: React.ReactNode;
  supportTitle?: string;
  supportEquations?: React.ReactNode[];
  supportNote?: React.ReactNode;
}

export interface DerivationBoardProps {
  heading: React.ReactNode;
  subtitle: React.ReactNode;
  diagram?: React.ReactNode;
  steps: DerivationStep[];
  finalLabel?: string;
  finalExpression: React.ReactNode;
  physicalInterpretation?: React.ReactNode;
}

const renderMaybeNotation = (content: React.ReactNode, keyPrefix: string): React.ReactNode =>
  typeof content === 'string' ? formatProseNotation(content, keyPrefix) : content;

export const DerivationBoard: React.FC<DerivationBoardProps> = ({
  heading,
  subtitle,
  diagram,
  steps,
  finalLabel = 'Final Derived Expression',
  finalExpression,
  physicalInterpretation,
}) => (
  <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-6 sm:py-4 shadow-xs space-y-3">
    {/* Board Title Header */}
    <div className="space-y-0.5 pb-2.5 border-b border-slate-200/80">
      <h5 className="text-sm sm:text-base font-bold text-[#102a4c] leading-snug">
        {renderMaybeNotation(heading, 'db-h')}
      </h5>
      <p className="text-xs sm:text-[13px] text-slate-600 leading-snug">
        {renderMaybeNotation(subtitle, 'db-s')}
      </p>
    </div>

    {/* Optional Embedded Circuit / Reference Diagram */}
    {diagram && <div className="pt-0.5">{diagram}</div>}

    {/* Two-Column Header Labels (Desktop) */}
    <div className="hidden md:grid md:grid-cols-2 md:gap-6 pb-1.5 border-b border-slate-200/70 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
      <div>Main Mathematical Derivation</div>
      <div className="md:pl-6">Supporting Explanation</div>
    </div>

    {/* Row-by-Row Synchronized Derivation Steps & Supporting Explanations */}
    <div className="divide-y divide-slate-200/80">
      {steps.map((step, idx) => (
        <div
          key={idx}
          className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-6 py-3.5 first:pt-1.5 items-start"
        >
          {/* Left Cell: Sub-Step Heading + Centered Equation */}
          <div className="min-w-0 space-y-2.5">
            <div className="text-xs sm:text-sm font-bold text-[#102a4c]">
              <span className="font-mono text-slate-500 mr-1.5">
                ({String.fromCharCode(97 + idx)})
              </span>
              {renderMaybeNotation(step.label, `db-l-${idx}`)}
            </div>
            <div className="w-full overflow-x-auto py-1">
              <div className="w-fit mx-auto flex items-center justify-center whitespace-nowrap px-1">
                {step.equation}
              </div>
            </div>
          </div>

          {/* Right Cell: Matched Support Concept + Equations + Note */}
          {(step.supportTitle ||
            (step.supportEquations && step.supportEquations.length > 0) ||
            step.supportNote) && (
            <div className="min-w-0 space-y-1.5 border-l-2 border-emerald-200/80 pl-3 md:border-l md:border-slate-200/70 md:pl-6">
              {step.supportTitle && (
                <div className="text-xs sm:text-sm font-bold text-[#102a4c]">
                  {formatProseNotation(step.supportTitle, `db-st-${idx}`)}
                </div>
              )}

              {step.supportEquations && step.supportEquations.length > 0 && (
                <div className="w-full overflow-x-auto py-0.5">
                  <div className="flex flex-col space-y-1.5 min-w-fit px-1">
                    {step.supportEquations.map((eq, eIdx) => (
                      <div
                        key={eIdx}
                        className="mx-auto flex items-center justify-center whitespace-nowrap"
                      >
                        {eq}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step.supportNote && (
                <div className="text-xs sm:text-[13px] text-slate-600 leading-snug">
                  {renderMaybeNotation(step.supportNote, `db-sn-${idx}`)}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>

    {/* Final Derived Expression */}
    <div className="rounded-lg border border-emerald-200/90 bg-emerald-50/35 px-3.5 py-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="inline-block rounded bg-[#102a4c] px-2.5 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wide text-white">
          {formatProseNotation(finalLabel, 'db-fl')}
        </span>
      </div>
      <div className="w-full overflow-x-auto py-0.5">
        <div className="flex flex-wrap items-center justify-center gap-3 min-w-fit mx-auto px-1">
          {finalExpression}
        </div>
      </div>
    </div>

    {/* Bottom Footer: Physical Interpretation */}
    {physicalInterpretation && (
      <div className="border-t border-slate-200/80 pt-3 space-y-1.5">
        <h6 className="text-xs sm:text-sm font-bold text-[#102a4c]">Physical interpretation</h6>
        <div className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-2">
          {physicalInterpretation}
        </div>
      </div>
    )}
  </div>
);
