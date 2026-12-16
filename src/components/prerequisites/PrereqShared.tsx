import React, { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { MathFormula, formatProseNotation, renderSvgNotation } from '../MathFormula';

/**
 * Textbook-grade Figure wrapper with optional lightbox enlarge for detailed inspection.
 */
interface FigureBoxProps {
  figureNumber: string;
  title: string;
  caption: string;
  badge?: string;
  children: React.ReactNode;
}

export const FigureBox: React.FC<FigureBoxProps> = ({
  figureNumber,
  title,
  caption,
  badge,
  children,
}) => {
  const [enlarged, setEnlarged] = useState(false);

  return (
    <>
      <figure className="rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col">
        <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-mono font-bold text-[#1b3f73] shrink-0">
              {figureNumber}
            </span>
            <span className="text-xs font-semibold text-slate-900 truncate">
              {formatProseNotation(title, 'fig-t')}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {badge && (
              <span className="text-[10px] font-mono font-semibold text-slate-600 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                {formatProseNotation(badge, 'fig-b')}
              </span>
            )}
            <button
              type="button"
              onClick={() => setEnlarged(true)}
              title="Enlarge diagram"
              aria-label={`Enlarge ${title}`}
              className="p-1 rounded text-slate-500 hover:text-[#102a4c] hover:bg-slate-200/70 transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-3 bg-white flex items-center justify-center flex-1">
          {children}
        </div>

        <figcaption className="px-3.5 py-2.5 bg-slate-50/70 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
          {formatProseNotation(caption, 'fig-c')}
        </figcaption>
      </figure>

      {enlarged && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setEnlarged(false)}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <div
            className="bg-white rounded-xl border border-slate-300 shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-mono font-bold text-[#1b3f73] mr-2">
                  {figureNumber}
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {formatProseNotation(title, 'fig-mt')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEnlarged(false)}
                className="p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors"
                aria-label="Close enlarged diagram"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-auto flex items-center justify-center bg-white">
              <div className="w-full max-w-3xl">{children}</div>
            </div>
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-700 leading-relaxed">
              {formatProseNotation(caption, 'fig-mc')}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

/**
 * Compact equation row block used in every prerequisite topic card.
 */
interface EquationGridProps {
  equations: { label: string; formula: string }[];
}

export const EquationGrid: React.FC<EquationGridProps> = ({ equations }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
    {equations.map((eq, idx) => (
      <div
        key={idx}
        className="rounded border border-slate-200 bg-slate-50/80 px-3 py-2 flex flex-col justify-between gap-1"
      >
        <span className="text-[11px] font-semibold text-slate-600">
          {formatProseNotation(eq.label, `eqg-${idx}`)}
        </span>
        <div className="text-xs sm:text-sm text-[#102a4c] font-semibold overflow-x-auto">
          <MathFormula formula={eq.formula} />
        </div>
      </div>
    ))}
  </div>
);

/**
 * Worked Numerical Example Box.
 */
interface SolvedExampleBoxProps {
  title: string;
  given: string;
  steps: { label: string; expr: string; note?: string }[];
  result: string;
}

export const SolvedExampleBox: React.FC<SolvedExampleBoxProps> = ({
  title,
  given,
  steps,
  result,
}) => (
  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
      <span className="text-xs font-mono font-bold text-[#102a4c] uppercase">
        Solved Numerical Example · {formatProseNotation(title, 'se-t')}
      </span>
      <span className="text-xs text-slate-600">{formatProseNotation(given, 'se-g')}</span>
    </div>
    <ol className="space-y-1.5 text-xs text-slate-700">
      {steps.map((s, i) => (
        <li key={i} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
          <span className="font-semibold text-slate-900 shrink-0">
            {i + 1}. {formatProseNotation(s.label, `se-l-${i}`)}:
          </span>
          <span className="text-[#102a4c]">
            <MathFormula formula={s.expr} />
          </span>
          {s.note && (
            <span className="text-slate-500">({formatProseNotation(s.note, `se-n-${i}`)})</span>
          )}
        </li>
      ))}
    </ol>
    <div className="rounded bg-white border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-900">
      Result: <MathFormula formula={result} />
    </div>
  </div>
);

/**
 * Section container card for a subtopic inside a prerequisite module.
 */
interface SubtopicCardProps {
  code: string;
  title: string;
  summary: string;
  children: React.ReactNode;
}

export const SubtopicCard: React.FC<SubtopicCardProps> = ({
  code,
  title,
  summary,
  children,
}) => (
  <article
    id={`prereq-${code.replace('.', '-')}`}
    className="rounded-xl border border-slate-200 bg-white overflow-hidden scroll-mt-24"
  >
    <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#1e3a5f] text-white shrink-0">
          {code}
        </span>
        <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
          {formatProseNotation(title, 'sc-t')}
        </h4>
      </div>
      <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
        {formatProseNotation(summary, 'sc-s')}
      </p>
    </div>
    <div className="p-4 sm:p-5 space-y-4">{children}</div>
  </article>
);

/**
 * Observations & ECA Applications footer strip.
 */
interface ObservationsBoxProps {
  items: string[];
}

export const ObservationsBox: React.FC<ObservationsBoxProps> = ({ items }) => (
  <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 space-y-1.5">
    <div className="text-[11px] font-mono font-bold uppercase text-[#1b3f73]">
      Key Observations &amp; Applications in ECA
    </div>
    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 leading-relaxed">
      {items.map((item, idx) => (
        <li key={idx}>{formatProseNotation(item, `obs-${idx}`)}</li>
      ))}
    </ul>
  </div>
);

/* ============================================================================
 * STANDARD IEEE / SEDRA-SMITH SVG CIRCUIT PRIMITIVES
 * Consistent stroke colors:
 *   Wire / passive: #1e293b (slate-800)
 *   Signal / input: #0369a1 (sky-700)
 *   Current / active: #b91c1c (red-700) or #047857 (emerald-700)
 *   DC supply: #102a4c (academic navy)
 * ============================================================================ */

export const SvgGround: React.FC<{ x: number; y: number; color?: string }> = ({
  x,
  y,
  color = '#1e293b',
}) => (
  <g stroke={color} strokeWidth="2" strokeLinecap="round">
    <line x1={x} y1={y} x2={x} y2={y + 8} />
    <line x1={x - 11} y1={y + 8} x2={x + 11} y2={y + 8} />
    <line x1={x - 7} y1={y + 13} x2={x + 7} y2={y + 13} />
    <line x1={x - 3} y1={y + 18} x2={x + 3} y2={y + 18} />
  </g>
);

/** Horizontal IEEE zigzag resistor centered at (cx, y), total lead-to-lead length = 48px */
export const SvgResistorH: React.FC<{
  cx: number;
  y: number;
  label?: string;
  sublabel?: string;
  labelPos?: 'top' | 'bottom';
  color?: string;
}> = ({ cx, y, label, sublabel, labelPos = 'top', color = '#1e293b' }) => {
  const x0 = cx - 24;
  const pts = [
    `${x0},${y}`,
    `${x0 + 6},${y}`,
    `${x0 + 9},${y - 7}`,
    `${x0 + 15},${y + 7}`,
    `${x0 + 21},${y - 7}`,
    `${x0 + 27},${y + 7}`,
    `${x0 + 33},${y - 7}`,
    `${x0 + 39},${y + 7}`,
    `${x0 + 42},${y}`,
    `${x0 + 48},${y}`,
  ].join(' ');
  const ly = labelPos === 'top' ? y - 13 : y + 20;
  return (
    <g>
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {label && (
        <text
          x={cx}
          y={ly}
          textAnchor="middle"
          fill="#0f172a"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(label, 11.5)}
        </text>
      )}
      {sublabel && (
        <text
          x={cx}
          y={labelPos === 'top' ? ly - 12 : ly + 12}
          textAnchor="middle"
          fill="#475569"
          fontSize="10"
          fontFamily="IBM Plex Mono, monospace"
        >
          {sublabel}
        </text>
      )}
    </g>
  );
};

/** Vertical IEEE zigzag resistor centered at (x, cy), total lead-to-lead length = 48px */
export const SvgResistorV: React.FC<{
  x: number;
  cy: number;
  label?: string;
  sublabel?: string;
  labelSide?: 'left' | 'right';
  color?: string;
}> = ({ x, cy, label, sublabel, labelSide = 'right', color = '#1e293b' }) => {
  const y0 = cy - 24;
  const pts = [
    `${x},${y0}`,
    `${x},${y0 + 6}`,
    `${x + 7},${y0 + 9}`,
    `${x - 7},${y0 + 15}`,
    `${x + 7},${y0 + 21}`,
    `${x - 7},${y0 + 27}`,
    `${x + 7},${y0 + 33}`,
    `${x - 7},${y0 + 39}`,
    `${x},${y0 + 42}`,
    `${x},${y0 + 48}`,
  ].join(' ');
  const lx = labelSide === 'right' ? x + 13 : x - 13;
  const anchor = labelSide === 'right' ? 'start' : 'end';
  return (
    <g>
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {label && (
        <text
          x={lx}
          y={sublabel ? cy - 2 : cy + 4}
          textAnchor={anchor}
          fill="#0f172a"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(label, 11.5)}
        </text>
      )}
      {sublabel && (
        <text
          x={lx}
          y={cy + 11}
          textAnchor={anchor}
          fill="#475569"
          fontSize="10"
          fontFamily="IBM Plex Mono, monospace"
        >
          {sublabel}
        </text>
      )}
    </g>
  );
};

/** Horizontal capacitor centered at (cx, y), lead-to-lead 32px */
export const SvgCapacitorH: React.FC<{
  cx: number;
  y: number;
  label?: string;
  color?: string;
}> = ({ cx, y, label, color = '#0369a1' }) => (
  <g>
    <line x1={cx - 16} y1={y} x2={cx - 4} y2={y} stroke={color} strokeWidth="2" />
    <line x1={cx - 4} y1={y - 11} x2={cx - 4} y2={y + 11} stroke={color} strokeWidth="2.6" />
    <line x1={cx + 4} y1={y - 11} x2={cx + 4} y2={y + 11} stroke={color} strokeWidth="2.6" />
    <line x1={cx + 4} y1={y} x2={cx + 16} y2={y} stroke={color} strokeWidth="2" />
    {label && (
      <text
        x={cx}
        y={y - 15}
        textAnchor="middle"
        fill={color}
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(label, 11)}
      </text>
    )}
  </g>
);

/** Vertical capacitor centered at (x, cy), lead-to-lead 32px */
export const SvgCapacitorV: React.FC<{
  x: number;
  cy: number;
  label?: string;
  labelSide?: 'left' | 'right';
  color?: string;
}> = ({ x, cy, label, labelSide = 'right', color = '#0369a1' }) => (
  <g>
    <line x1={x} y1={cy - 16} x2={x} y2={cy - 4} stroke={color} strokeWidth="2" />
    <line x1={x - 11} y1={cy - 4} x2={x + 11} y2={cy - 4} stroke={color} strokeWidth="2.6" />
    <line x1={x - 11} y1={cy + 4} x2={x + 11} y2={cy + 4} stroke={color} strokeWidth="2.6" />
    <line x1={x} y1={cy + 4} x2={x} y2={cy + 16} stroke={color} strokeWidth="2" />
    {label && (
      <text
        x={labelSide === 'right' ? x + 15 : x - 15}
        y={cy + 4}
        textAnchor={labelSide === 'right' ? 'start' : 'end'}
        fill={color}
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(label, 11)}
      </text>
    )}
  </g>
);

/** Independent Voltage Source circle centered at (cx, cy), radius 16 */
export const SvgVoltageSource: React.FC<{
  cx: number;
  cy: number;
  label?: string;
  sublabel?: string;
  ac?: boolean;
  labelSide?: 'left' | 'right';
}> = ({ cx, cy, label, sublabel, ac = false, labelSide = 'left' }) => {
  const lx = labelSide === 'left' ? cx - 22 : cx + 22;
  const anchor = labelSide === 'left' ? 'end' : 'start';
  return (
    <g>
      <circle cx={cx} cy={cy} r="16" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
      {ac ? (
        <path
          d={`M ${cx - 8} ${cy} Q ${cx - 4} ${cy - 7}, ${cx} ${cy} T ${cx + 8} ${cy}`}
          fill="none"
          stroke="#0369a1"
          strokeWidth="2"
        />
      ) : (
        <>
          <text x={cx} y={cy - 4} textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700">
            +
          </text>
          <text x={cx} y={cy + 11} textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700">
            −
          </text>
        </>
      )}
      {label && (
        <text
          x={lx}
          y={sublabel ? cy - 2 : cy + 4}
          textAnchor={anchor}
          fill="#0f172a"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(label, 11.5)}
        </text>
      )}
      {sublabel && (
        <text
          x={lx}
          y={cy + 11}
          textAnchor={anchor}
          fill="#475569"
          fontSize="10"
          fontFamily="IBM Plex Mono, monospace"
        >
          {sublabel}
        </text>
      )}
    </g>
  );
};

/** Diamond Dependent Current Source centered at (cx, cy), vertical leads at cy-18 and cy+18 */
export const SvgDepCurrentSource: React.FC<{
  cx: number;
  cy: number;
  dir?: 'down' | 'up';
  label?: string;
  labelSide?: 'left' | 'right';
  color?: string;
}> = ({ cx, cy, dir = 'down', label, labelSide = 'right', color = '#4338ca' }) => (
  <g>
    <polygon
      points={`${cx},${cy - 18} ${cx + 16},${cy} ${cx},${cy + 18} ${cx - 16},${cy}`}
      fill="#eef2ff"
      stroke={color}
      strokeWidth="2"
    />
    <line x1={cx} y1={cy - 9} x2={cx} y2={cy + 9} stroke={color} strokeWidth="2" />
    {dir === 'down' ? (
      <polygon points={`${cx - 4},${cy + 4} ${cx + 4},${cy + 4} ${cx},${cy + 11}`} fill={color} />
    ) : (
      <polygon points={`${cx - 4},${cy - 4} ${cx + 4},${cy - 4} ${cx},${cy - 11}`} fill={color} />
    )}
    {label && (
      <text
        x={labelSide === 'right' ? cx + 21 : cx - 21}
        y={cy + 4}
        textAnchor={labelSide === 'right' ? 'start' : 'end'}
        fill={color}
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(label, 11.5)}
      </text>
    )}
  </g>
);

/** Standard IEEE NPN BJT symbol centered at (cx, cy).
 * Terminals: Base at (cx - 24, cy), Collector at (cx + 12, cy - 24), Emitter at (cx + 12, cy + 24)
 */
export const SvgBjtNpn: React.FC<{
  cx: number;
  cy: number;
  label?: string;
  showTerminals?: boolean;
}> = ({ cx, cy, label, showTerminals = true }) => (
  <g>
    <circle cx={cx + 2} cy={cy} r="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
    {/* Base bar and lead */}
    <line x1={cx - 24} y1={cy} x2={cx - 6} y2={cy} stroke="#1e293b" strokeWidth="2" />
    <line x1={cx - 6} y1={cy - 13} x2={cx - 6} y2={cy + 13} stroke="#102a4c" strokeWidth="3.2" />
    {/* Collector lead */}
    <line x1={cx - 6} y1={cy - 6} x2={cx + 12} y2={cy - 18} stroke="#1e293b" strokeWidth="2" />
    <line x1={cx + 12} y1={cy - 18} x2={cx + 12} y2={cy - 24} stroke="#1e293b" strokeWidth="2" />
    {/* Emitter lead with outward arrow */}
    <line x1={cx - 6} y1={cy + 6} x2={cx + 12} y2={cy + 18} stroke="#1e293b" strokeWidth="2" />
    <line x1={cx + 12} y1={cy + 18} x2={cx + 12} y2={cy + 24} stroke="#1e293b" strokeWidth="2" />
    <polygon
      points={`${cx + 10},${cy + 17} ${cx + 2},${cy + 16} ${cx + 6},${cy + 10}`}
      fill="#102a4c"
    />
    {showTerminals && (
      <>
        <text x={cx - 18} y={cy - 6} fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          B
        </text>
        <text x={cx + 18} y={cy - 14} fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          C
        </text>
        <text x={cx + 18} y={cy + 22} fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          E
        </text>
      </>
    )}
    {label && (
      <text
        x={cx + 28}
        y={cy + 4}
        fill="#102a4c"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(label, 11)}
      </text>
    )}
  </g>
);

/** Standard IEEE PNP BJT symbol centered at (cx, cy).
 * Emitter at top (cx + 12, cy - 24) with arrow pointing IN toward base; Collector at bottom (cx + 12, cy + 24).
 */
export const SvgBjtPnp: React.FC<{
  cx: number;
  cy: number;
  label?: string;
  showTerminals?: boolean;
}> = ({ cx, cy, label, showTerminals = true }) => (
  <g>
    <circle cx={cx + 2} cy={cy} r="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
    {/* Base bar and lead */}
    <line x1={cx - 24} y1={cy} x2={cx - 6} y2={cy} stroke="#1e293b" strokeWidth="2" />
    <line x1={cx - 6} y1={cy - 13} x2={cx - 6} y2={cy + 13} stroke="#102a4c" strokeWidth="3.2" />
    {/* Emitter lead (top) with inward arrow */}
    <line x1={cx - 6} y1={cy - 6} x2={cx + 12} y2={cy - 18} stroke="#1e293b" strokeWidth="2" />
    <line x1={cx + 12} y1={cy - 18} x2={cx + 12} y2={cy - 24} stroke="#1e293b" strokeWidth="2" />
    <polygon
      points={`${cx - 3},${cy - 8} ${cx + 5},${cy - 9} ${cx + 1},${cy - 15}`}
      fill="#102a4c"
    />
    {/* Collector lead (bottom) */}
    <line x1={cx - 6} y1={cy + 6} x2={cx + 12} y2={cy + 18} stroke="#1e293b" strokeWidth="2" />
    <line x1={cx + 12} y1={cy + 18} x2={cx + 12} y2={cy + 24} stroke="#1e293b" strokeWidth="2" />
    {showTerminals && (
      <>
        <text x={cx - 18} y={cy - 6} fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          B
        </text>
        <text x={cx + 18} y={cy - 14} fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          E
        </text>
        <text x={cx + 18} y={cy + 22} fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          C
        </text>
      </>
    )}
    {label && (
      <text
        x={cx + 28}
        y={cy + 4}
        fill="#102a4c"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(label, 11)}
      </text>
    )}
  </g>
);

export const SvgNodeDot: React.FC<{ x: number; y: number; color?: string }> = ({
  x,
  y,
  color = '#1e293b',
}) => <circle cx={x} cy={y} r="3.2" fill={color} />;
