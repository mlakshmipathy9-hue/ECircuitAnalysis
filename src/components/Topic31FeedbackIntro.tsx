import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Cpu,
  Layers,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import { renderSvgNotation } from './MathFormula';
import { DerivationBoard, EqBox, KatexExpr } from './DerivationBoard';

interface Topic31FeedbackIntroProps {
  onAskTutor?: (prompt: string) => void;
}

type FeedbackPolarity = 'negative' | 'positive';
type IntroTab = 'openloop' | 'polarity' | 'law' | 'tradeoff' | 'lab';

const INTRO_STEPS: Exclude<IntroTab, 'lab'>[] = [
  'openloop',
  'polarity',
  'law',
  'tradeoff',
];

/* ============================================================================
 * 1. CONCEPTUAL FEEDBACK SIGNAL-FLOW BLOCK DIAGRAM (SVG)
 * ==========================================================================*/
const FeedbackBlockDiagramSvg: React.FC<{ polarity: FeedbackPolarity }> = ({
  polarity,
}) => {
  const isNeg = polarity === 'negative';
  const accent = isNeg ? '#059669' : '#d97706';
  const accentBg = isNeg ? '#ecfdf5' : '#fffbeb';
  const accentText = isNeg ? '#065f46' : '#92400e';
  const signChar = isNeg ? '−' : '+';
  const eqText = isNeg ? 'xi = xs − xf' : 'xi = xs + xf';

  return (
    <svg
      viewBox="0 0 820 265"
      className="w-full h-auto block"
      role="img"
      aria-label={`Block diagram of a ${isNeg ? 'negative' : 'positive'} feedback amplifier showing source xs, summing junction, forward amplifier A, output xo, and feedback network beta`}
    >
      <defs>
        <marker
          id="fb31-arrow-navy"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#102a4c" />
        </marker>
        <marker
          id="fb31-arrow-accent"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={accent} />
        </marker>
      </defs>

      {/* Title Strip inside diagram */}
      <rect
        x="16"
        y="10"
        width="788"
        height="30"
        rx="6"
        fill={accentBg}
        stroke={accent}
        strokeWidth="1.2"
        strokeOpacity="0.45"
      />
      <text
        x="410"
        y="29"
        textAnchor="middle"
        fill={accentText}
        fontSize="12.5"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        {isNeg
          ? 'NEGATIVE (DEGENERATIVE) FEEDBACK — Feedback Signal Subtracts from Input'
          : 'POSITIVE (REGENERATIVE) FEEDBACK — Feedback Signal Adds to Input'}
      </text>

      {/* Source Input Arrow: xs */}
      <circle cx="52" cy="96" r="16" fill="#eef2ff" stroke="#1e3a5f" strokeWidth="2" />
      <path
        d="M 42 96 Q 47 88 52 96 T 62 96"
        fill="none"
        stroke="#1e3a5f"
        strokeWidth="1.8"
      />
      <text
        x="52"
        y="71"
        textAnchor="middle"
        fill="#102a4c"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('xs', 12.5)}
      </text>
      <text
        x="52"
        y="128"
        textAnchor="middle"
        fill="#475569"
        fontSize="10.5"
        fontFamily="Inter, sans-serif"
      >
        Source
      </text>

      <line
        x1="68"
        y1="96"
        x2="162"
        y2="96"
        stroke="#102a4c"
        strokeWidth="2.4"
        markerEnd="url(#fb31-arrow-navy)"
      />
      <text
        x="114"
        y="86"
        textAnchor="middle"
        fill="#1e293b"
        fontSize="11.5"
        fontWeight="600"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('xs', 11.5)}
      </text>
      <text
        x="154"
        y="86"
        textAnchor="middle"
        fill="#065f46"
        fontSize="14"
        fontWeight="800"
        fontFamily="IBM Plex Mono, monospace"
      >
        +
      </text>

      {/* Summing / Mixing Junction */}
      <circle
        cx="190"
        cy="96"
        r="24"
        fill="#ffffff"
        stroke="#102a4c"
        strokeWidth="2.4"
      />
      <line x1="176" y1="82" x2="204" y2="110" stroke="#94a3b8" strokeWidth="1.4" />
      <line x1="204" y1="82" x2="176" y2="110" stroke="#94a3b8" strokeWidth="1.4" />
      <text
        x="190"
        y="64"
        textAnchor="middle"
        fill="#102a4c"
        fontSize="11"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        Mixing Node
      </text>

      {/* Error Signal xi */}
      <line
        x1="214"
        y1="96"
        x2="322"
        y2="96"
        stroke="#102a4c"
        strokeWidth="2.4"
        markerEnd="url(#fb31-arrow-navy)"
      />
      <text
        x="268"
        y="84"
        textAnchor="middle"
        fill="#1e3a5f"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('xi', 12)}
      </text>
      <text
        x="268"
        y="113"
        textAnchor="middle"
        fill="#475569"
        fontSize="10.5"
        fontWeight="600"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(eqText, 10.5)}
      </text>

      {/* Forward Open-Loop Amplifier Block A */}
      <rect
        x="326"
        y="60"
        width="176"
        height="72"
        rx="10"
        fill="#eef3f9"
        stroke="#1e3a5f"
        strokeWidth="2.4"
      />
      <text
        x="414"
        y="91"
        textAnchor="middle"
        fill="#102a4c"
        fontSize="13.5"
        fontWeight="800"
        fontFamily="Inter, sans-serif"
      >
        Basic Amplifier
      </text>
      <text
        x="414"
        y="114"
        textAnchor="middle"
        fill="#1e3a5f"
        fontSize="14.5"
        fontWeight="800"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Gain = A', 14.5)}
      </text>

      {/* Output Line xo */}
      <line
        x1="502"
        y1="96"
        x2="740"
        y2="96"
        stroke="#102a4c"
        strokeWidth="2.4"
        markerEnd="url(#fb31-arrow-navy)"
      />
      <text
        x="686"
        y="84"
        textAnchor="middle"
        fill="#102a4c"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('xo = A·xi', 12.5)}
      </text>
      <text
        x="764"
        y="100"
        textAnchor="middle"
        fill="#102a4c"
        fontSize="13"
        fontWeight="800"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('xo', 13)}
      </text>
      <text
        x="764"
        y="118"
        textAnchor="middle"
        fill="#475569"
        fontSize="10.5"
        fontFamily="Inter, sans-serif"
      >
        Output
      </text>

      {/* Sampling Node */}
      <circle cx="604" cy="96" r="5" fill={accent} />
      <text
        x="604"
        y="78"
        textAnchor="middle"
        fill={accentText}
        fontSize="11"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        Sampling
      </text>

      {/* Feedback Path: Output -> Beta -> Summing Node */}
      <polyline
        points="604,101 604,196 507,196"
        fill="none"
        stroke={accent}
        strokeWidth="2.4"
        markerEnd="url(#fb31-arrow-accent)"
      />

      {/* Feedback Network Block Beta */}
      <rect
        x="326"
        y="160"
        width="176"
        height="72"
        rx="10"
        fill={accentBg}
        stroke={accent}
        strokeWidth="2.4"
      />
      <text
        x="414"
        y="191"
        textAnchor="middle"
        fill={accentText}
        fontSize="13.5"
        fontWeight="800"
        fontFamily="Inter, sans-serif"
      >
        Feedback Network
      </text>
      <text
        x="414"
        y="214"
        textAnchor="middle"
        fill={accentText}
        fontSize="14.5"
        fontWeight="800"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Factor = β', 14.5)}
      </text>

      {/* Return line from Beta back to summing node */}
      <polyline
        points="326,196 190,196 190,124"
        fill="none"
        stroke={accent}
        strokeWidth="2.4"
        markerEnd="url(#fb31-arrow-accent)"
      />
      <text
        x="258"
        y="186"
        textAnchor="middle"
        fill={accentText}
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('xf = β·xo', 12)}
      </text>
      <text
        x="170"
        y="142"
        textAnchor="middle"
        fill={accentText}
        fontSize="18"
        fontWeight="900"
        fontFamily="IBM Plex Mono, monospace"
      >
        {signChar}
      </text>

      {/* Closed-Loop Equation Badge */}
      <rect
        x="634"
        y="168"
        width="168"
        height="56"
        rx="8"
        fill="#f8fafc"
        stroke="#cbd5e1"
        strokeWidth="1.5"
      />
      <text
        x="718"
        y="189"
        textAnchor="middle"
        fill="#475569"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        Closed-Loop Gain
      </text>
      <text
        x="718"
        y="210"
        textAnchor="middle"
        fill="#102a4c"
        fontSize="13.5"
        fontWeight="800"
        fontFamily="IBM Plex Mono, monospace"
      >
        {isNeg ? 'Af = A / (1 + Aβ)' : 'Af = A / (1 − Aβ)'}
      </text>
    </svg>
  );
};

/* ============================================================================
 * 2. STEP-RESPONSE / POLARITY COMPARISON SVG (NEGATIVE VS POSITIVE)
 * ==========================================================================*/
const PolarityComparisonSvg: React.FC = () => (
  <svg
    viewBox="0 0 780 210"
    className="w-full h-auto block"
    role="img"
    aria-label="Comparison of step response for negative feedback (stable settling) and positive feedback (growing runaway oscillation)"
  >
    {/* Left Panel: Negative Feedback */}
    <rect x="16" y="14" width="360" height="182" rx="8" fill="#ecfdf5" fillOpacity="0.55" stroke="#a7f3d0" strokeWidth="1.4" />
    <text x="196" y="36" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="Inter, sans-serif">
      Negative Feedback: Error Shrinks &amp; Stabilizes
    </text>
    <line x1="48" y1="164" x2="348" y2="164" stroke="#64748b" strokeWidth="1.5" />
    <line x1="48" y1="54" x2="48" y2="164" stroke="#64748b" strokeWidth="1.5" />
    {/* Target dashed line */}
    <line x1="48" y1="90" x2="348" y2="90" stroke="#059669" strokeWidth="1.4" strokeDasharray="5 4" />
    <text x="342" y="83" textAnchor="end" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Target xo ≈ xs / β
    </text>
    {/* Settling exponential curve */}
    <path
      d="M 48 164 C 76 112, 108 93, 165 91 C 225 90, 285 90, 344 90"
      fill="none"
      stroke="#059669"
      strokeWidth="3"
    />
    <text x="196" y="183" textAnchor="middle" fill="#334155" fontSize="10.5" fontFamily="Inter, sans-serif">
      Time t → Output tracks input smoothly (Amplifier)
    </text>

    {/* Right Panel: Positive Feedback */}
    <rect x="404" y="14" width="360" height="182" rx="8" fill="#fffbeb" fillOpacity="0.65" stroke="#fcd34d" strokeWidth="1.4" />
    <text x="584" y="36" textAnchor="middle" fill="#92400e" fontSize="12.5" fontWeight="700" fontFamily="Inter, sans-serif">
      Positive Feedback (Aβ ≥ 1): Self-Reinforcing Growth
    </text>
    <line x1="436" y1="164" x2="736" y2="164" stroke="#64748b" strokeWidth="1.5" />
    <line x1="436" y1="54" x2="436" y2="164" stroke="#64748b" strokeWidth="1.5" />
    {/* Supply rail saturation line */}
    <line x1="436" y1="68" x2="736" y2="68" stroke="#b45309" strokeWidth="1.4" strokeDasharray="5 4" />
    <text x="730" y="62" textAnchor="end" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Supply Limit (+Vsat)
    </text>
    {/* Growing exponential hitting saturation */}
    <path
      d="M 436 164 C 488 158, 526 142, 558 106 C 578 82, 594 70, 622 68 L 732 68"
      fill="none"
      stroke="#d97706"
      strokeWidth="3"
    />
    <text x="584" y="183" textAnchor="middle" fill="#334155" fontSize="10.5" fontFamily="Inter, sans-serif">
      Time t → Runs away or oscillates (Oscillator / Schmitt)
    </text>
  </svg>
);

/* ============================================================================
 * 3. MAIN COMPONENT: TOPIC 3.1 – INTRODUCTION TO FEEDBACK AMPLIFIERS
 * ==========================================================================*/
export const Topic31FeedbackIntro: React.FC<Topic31FeedbackIntroProps> = () => {
  const [polarity, setPolarity] = useState<FeedbackPolarity>('negative');
  const [activeTab, setActiveTab] = useState<IntroTab>('openloop');

  // Interactive Lab State
  const [labPolarity, setLabPolarity] = useState<FeedbackPolarity>('negative');
  const [labA, setLabA] = useState(500);
  const [labBetaPct, setLabBetaPct] = useState(2.0); // % -> beta = 0.020
  const [labXsMv, setLabXsMv] = useState(20);
  const [labDriftPct, setLabDriftPct] = useState(25); // +/- % variation in open-loop A

  const labBeta = labBetaPct / 100;

  const labMetrics = useMemo(() => {
    const loopGain = labA * labBeta;
    const denomNom = labPolarity === 'negative' ? 1 + loopGain : 1 - loopGain;
    const unstable = labPolarity === 'positive' && denomNom <= 0.02;

    const aHigh = labA * (1 + labDriftPct / 100);
    const aLow = labA * Math.max(0.05, 1 - labDriftPct / 100);

    const afNom = unstable ? Infinity : labA / denomNom;
    const denomHigh = labPolarity === 'negative' ? 1 + aHigh * labBeta : 1 - aHigh * labBeta;
    const denomLow = labPolarity === 'negative' ? 1 + aLow * labBeta : 1 - aLow * labBeta;

    const afHigh = unstable || denomHigh <= 0.02 ? Infinity : aHigh / denomHigh;
    const afLow = unstable || denomLow <= 0.02 ? Infinity : aLow / denomLow;

    const afDriftPct =
      unstable || !Number.isFinite(afHigh) || !Number.isFinite(afLow)
        ? Infinity
        : ((afHigh - afLow) / (2 * afNom)) * 100;

    const xiMv = unstable ? 0 : labXsMv / denomNom;
    const xoMv = unstable ? Infinity : afNom * labXsMv;
    const xfMv = unstable ? Infinity : labBeta * xoMv;
    const idealAf = labBeta > 0 ? 1 / labBeta : Infinity;

    // Curve data: sweep open-loop gain from 0.7A to 1.3A (normalized % change)
    const sweepPoints = [-30, -20, -10, 0, 10, 20, 30].map((pct) => {
      const aVar = labA * (1 + pct / 100);
      const dVar = labPolarity === 'negative' ? 1 + aVar * labBeta : 1 - aVar * labBeta;
      const openChange = pct;
      const closedChange =
        unstable || dVar <= 0.02 || !Number.isFinite(afNom)
          ? 0
          : ((aVar / dVar - afNom) / afNom) * 100;
      return { pct, openChange, closedChange };
    });

    return {
      loopGain,
      denomNom,
      unstable,
      afNom,
      afHigh,
      afLow,
      afDriftPct,
      xiMv,
      xoMv,
      xfMv,
      idealAf,
      sweepPoints,
    };
  }, [labA, labBeta, labDriftPct, labPolarity, labXsMv]);

  return (
    <div className="space-y-6">
      {/* ==================== HERO HEADER ==================== */}
      <header className="bg-white rounded-xl border border-slate-200 px-5 sm:px-7 py-5 sm:py-6">
        <div className="space-y-2">
          <div className="text-xs font-mono font-semibold text-[#1b3f73]">
            Unit 3 · Feedback Amplifiers &amp; Oscillators · Topic 3.1
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
            3.1 Introduction to Feedback Amplifiers
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-600 max-w-4xl leading-relaxed">
            A standalone (open-loop) transistor amplifier can have very high voltage gain, yet its gain drifts wildly with temperature, device replacement, and aging. By feeding a controlled fraction of the output back to the input, we turn raw, unpredictable gain into a stable, linear, and wide-bandwidth amplifier—or, with reversed polarity, into an oscillator.
          </p>
        </div>
      </header>

      {/* ==================== PHYSICAL PRINCIPLE & SYMBOL REFERENCE ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-2">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-[#1b3f73]">
              Physical Principle — Think of a Thermostat or Cruise Control
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Without feedback, an amplifier works like a room heater with no thermometer: you set a fixed power level and hope the room stays comfortable even when a window opens. In electronics, changing temperature, supply voltage, or transistor{' '}
              <KatexExpr latex="\beta" className="text-[13.5px]" /> acts like that open window—shifting the amplifier’s gain unpredictably.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              A <strong>feedback amplifier</strong> continuously measures a fraction of its output, sends it back to the input, and compares it against the desired input signal. When the comparison <em>subtracts</em> (negative feedback), the amplifier automatically corrects for gain drift and distortion. When the comparison <em>adds</em> (positive feedback), small signals grow rapidly—creating oscillators and switching circuits.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-slate-50/80 p-4 space-y-2.5">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#102a4c]">
              Key Symbols (Used Throughout Unit 3)
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-700">
              <div>
                <KatexExpr latex="x_s" className="text-[13px] font-semibold" /> — Source input signal
              </div>
              <div>
                <KatexExpr latex="x_o" className="text-[13px] font-semibold" /> — Amplifier output signal
              </div>
              <div>
                <KatexExpr latex="x_f" className="text-[13px] font-semibold" /> — Feedback signal (<KatexExpr latex="\beta x_o" className="text-[12px]" />)
              </div>
              <div>
                <KatexExpr latex="x_i" className="text-[13px] font-semibold" /> — Error (mixing) signal
              </div>
              <div>
                <KatexExpr latex="A" className="text-[13px] font-semibold" /> — Open-loop forward gain
              </div>
              <div>
                <KatexExpr latex="\beta" className="text-[13px] font-semibold" /> — Feedback factor
              </div>
              <div>
                <KatexExpr latex="A\beta" className="text-[13px] font-semibold" /> — Loop gain
              </div>
              <div>
                <KatexExpr latex="A_f" className="text-[13px] font-semibold" /> — Closed-loop gain (<KatexExpr latex="x_o/x_s" className="text-[12px]" />)
              </div>
            </div>
            <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/80">
              Here <KatexExpr latex="x" className="text-[11.5px]" /> represents a general signal—either a voltage (<KatexExpr latex="v" className="text-[11.5px]" />) or a current (<KatexExpr latex="i" className="text-[11.5px]" />)—so the same equations apply to all four feedback topologies covered in Topics 3.4–3.8.
            </p>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 1: INTERACTIVE BLOCK DIAGRAM ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              1. The Feedback Loop: Signal Flow &amp; Polarity
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Toggle between negative and positive feedback to see how reversing a single sign at the summing junction transforms the circuit behavior.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-white border border-slate-300 rounded-lg"
            role="tablist"
            aria-label="Select feedback polarity"
          >
            <button
              type="button"
              role="tab"
              aria-selected={polarity === 'negative'}
              onClick={() => setPolarity('negative')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                polarity === 'negative'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Negative Feedback (−)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={polarity === 'positive'}
              onClick={() => setPolarity('positive')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                polarity === 'positive'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Positive Feedback (+)
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <FeedbackBlockDiagramSvg polarity={polarity} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
            <div className="space-y-1.5 lg:pr-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                SAMPLING &amp; FEEDBACK (<KatexExpr latex="\beta" className="text-[12px]" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                A passive resistor or capacitor network samples a fraction <KatexExpr latex="\beta" className="text-[12.5px]" /> of the output <KatexExpr latex="x_o" className="text-[12.5px]" /> and returns <KatexExpr latex="x_f = \beta x_o" className="text-[12.5px]" /> back to the input side.
              </p>
            </div>

            <div className="space-y-1.5 lg:px-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-emerald-600" />
                MIXING / ERROR SIGNAL (<KatexExpr latex="x_i" className="text-[12px]" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {polarity === 'negative' ? (
                  <>
                    With negative feedback, <KatexExpr latex="x_i = x_s - x_f" className="text-[12.5px]" />. The amplifier only amplifies the small <em>difference</em>, which keeps the input stage linear and prevents drift.
                  </>
                ) : (
                  <>
                    With positive feedback, <KatexExpr latex="x_i = x_s + x_f" className="text-[12.5px]" />. The returned signal reinforces the input, driving the output toward saturation or oscillation.
                  </>
                )}
              </p>
            </div>

            <div className="space-y-1.5 lg:pl-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                LOOP GAIN (<KatexExpr latex="A\beta" className="text-[12px]" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {polarity === 'negative' ? (
                  <>
                    The factor <KatexExpr latex="1 + A\beta" className="text-[12.5px]" /> is called the <strong>amount of feedback</strong> (desensitivity factor). Larger <KatexExpr latex="A\beta" className="text-[12.5px]" /> produces tighter accuracy and wider bandwidth.
                  </>
                ) : (
                  <>
                    When <KatexExpr latex="A\beta" className="text-[12.5px]" /> reaches <KatexExpr latex="1" className="text-[12.5px]" />, the denominator <KatexExpr latex="1 - A\beta" className="text-[12.5px]" /> drops to zero—giving sustained self-oscillation (Barkhausen criterion, Topic 3.9).
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: DERIVATIONS & LABORATORY EXERCISE ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Core Concepts, Basic Derivation &amp; Stability Lab
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step through why open-loop amplifiers need feedback, compare both polarities, derive the fundamental closed-loop gain law, or explore live gain stability in the{' '}
            <strong className="font-semibold text-slate-800">Laboratory Exercise</strong> tab.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                {activeTab === 'lab' ? (
                  <>
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    LABORATORY EXERCISE · OPEN-LOOP VS. FEEDBACK STABILITY
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {INTRO_STEPS.indexOf(activeTab) + 1} OF 4 ·{' '}
                    {activeTab === 'openloop'
                      ? 'WHY OPEN-LOOP AMPLIFIERS FALL SHORT'
                      : activeTab === 'polarity'
                      ? 'NEGATIVE VS. POSITIVE FEEDBACK'
                      : activeTab === 'law'
                      ? 'BASIC CLOSED-LOOP GAIN DERIVATION'
                      : 'GAIN SENSITIVITY & THE TRADEOFF'}
                  </>
                )}
              </div>

              {activeTab !== 'lab' && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = INTRO_STEPS.indexOf(activeTab);
                    setActiveTab(INTRO_STEPS[(idx + 1) % INTRO_STEPS.length]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {activeTab === 'tradeoff'
                    ? 'Replay 1 → 4'
                    : `Next Step (${INTRO_STEPS.indexOf(activeTab) + 2}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 5-Tab Switcher matching Unit 2 navy theme */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="Topic 3.1 concept tabs or Laboratory Exercise"
            >
              {[
                { id: 'openloop' as Exclude<IntroTab, 'lab'>, label: '1. Open-Loop Limits' },
                { id: 'polarity' as Exclude<IntroTab, 'lab'>, label: '2. Negative vs Positive' },
                { id: 'law' as Exclude<IntroTab, 'lab'>, label: '3. Basic Feedback Law' },
                { id: 'tradeoff' as Exclude<IntroTab, 'lab'>, label: '4. Why Trade Gain?' },
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center ${
                      active
                        ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'lab'}
                onClick={() => setActiveTab('lab')}
                className={`col-span-2 sm:col-span-1 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center inline-flex items-center justify-center gap-1.5 ${
                  activeTab === 'lab'
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                Laboratory Exercise
              </button>
            </div>

            {/* ---- TAB 1: OPEN-LOOP LIMITATIONS ---- */}
            {activeTab === 'openloop' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    {
                      title: 'Gain Variation',
                      body: 'Transistor parameters such as β, gm, and rπ vary widely across manufacturing lots, temperature, and aging.',
                    },
                    {
                      title: 'Nonlinear Distortion',
                      body: 'Large output swings push BJTs and MOSFETs into curved regions of their characteristics, generating harmonics.',
                    },
                    {
                      title: 'Limited Bandwidth',
                      body: 'High-gain stages suffer Miller capacitance multiplication (Unit 2), restricting the usable frequency range.',
                    },
                    {
                      title: 'Unideal Impedances',
                      body: 'Real input and output resistances load the source and load unless actively shaped by a feedback network.',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-1"
                    >
                      <div className="text-xs font-bold text-[#102a4c]">{item.title}</div>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.body}</p>
                    </div>
                  ))}
                </div>

                <DerivationBoard
                  heading="Open-Loop Sensitivity: Why Raw Transistor Gain Cannot Be Trusted"
                  subtitle="Evaluate how a small drift ΔA in the amplifier propagates directly to the output when no feedback is connected (β = 0)."
                  steps={[
                    {
                      label: 'State the objective and open-loop relation',
                      equation: <KatexExpr latex="x_o = A \cdot x_s" />,
                      supportTitle: 'No feedback path (β = 0)',
                      supportNote: 'The source drives the amplifier directly, so the error signal equals the full input: xi = xs.',
                    },
                    {
                      label: 'Apply a small drift ΔA (temperature or aging)',
                      equation: <KatexExpr latex="x_o + \Delta x_o = (A + \Delta A)\,x_s" />,
                      supportTitle: 'Linearized device change',
                      supportNote: 'For example, replacing a BJT with β = 100 by one with β = 140 changes open-loop gain by roughly +40%.',
                    },
                    {
                      label: 'Subtract the nominal output and divide by xo',
                      equation: (
                        <KatexExpr latex="\frac{\Delta x_o}{x_o} = \frac{\Delta A \cdot x_s}{A \cdot x_s} = \frac{\Delta A}{A}" />
                      ),
                      supportTitle: 'Sensitivity = 100%',
                      supportNote: 'Every 1% change in transistor gain causes a full 1% change in output amplitude.',
                    },
                  ]}
                  finalLabel="Open-Loop Fractional Gain Error"
                  finalExpression={
                    <EqBox variant="final">
                      <KatexExpr latex="\frac{\Delta A_f}{A_f}\bigg|_{\beta=0} = \frac{\Delta A}{A} \quad (\text{1-to-1 drift})" />
                    </EqBox>
                  }
                  physicalInterpretation="Because an open-loop amplifier has no mechanism to inspect its own output, it cannot tell when its gain has drifted, distorted, or clipped. Adding a feedback loop gives the circuit self-correction."
                />
              </div>
            )}

            {/* ---- TAB 2: NEGATIVE VS POSITIVE FEEDBACK ---- */}
            {activeTab === 'polarity' && (
              <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-4xl mx-auto">
                    <PolarityComparisonSvg />
                  </div>
                </div>

                <DerivationBoard
                  heading="Effect of Summing Polarity on the Feedback Denominator"
                  subtitle="Compare negative (subtractive) and positive (additive) return signals using the same basic amplifier A and feedback factor β."
                  steps={[
                    {
                      label: 'Write the mixing equation for both polarities',
                      equation: <KatexExpr latex="x_i = x_s \mp x_f = x_s \mp \beta x_o" />,
                      supportTitle: 'Sign convention',
                      supportNote: 'Top sign (−) denotes negative feedback; bottom sign (+) denotes positive feedback.',
                    },
                    {
                      label: 'Substitute xo = A·xi and collect xo terms',
                      equation: <KatexExpr latex="x_o(1 \pm A\beta) = A\,x_s" />,
                      supportTitle: 'Denominator controls behavior',
                      supportNote: 'With Aβ > 0, negative feedback produces (1 + Aβ) > 1, whereas positive feedback produces (1 − Aβ) < 1.',
                    },
                    {
                      label: 'Evaluate the closed-loop gain for each sign',
                      equation: (
                        <KatexExpr latex="A_{f,\text{neg}} = \frac{A}{1 + A\beta} < A \qquad\text{vs.}\qquad A_{f,\text{pos}} = \frac{A}{1 - A\beta} > A" />
                      ),
                      supportTitle: 'Two completely different uses',
                      supportNote: 'Negative feedback lowers gain deliberately to build reliable amplifiers; positive feedback raises effective gain and can cause instability.',
                    },
                  ]}
                  finalLabel="Critical Singularity Condition (Positive Feedback)"
                  finalExpression={
                    <EqBox variant="final">
                      <KatexExpr latex="1 - A\beta = 0 \;\Longrightarrow\; A\beta = +1 \;\; (\text{Self-Sustaining Oscillation})" />
                    </EqBox>
                  }
                  physicalInterpretation="Negative feedback acts like a brake that stabilizes the amplifier whenever the output tries to drift too high or too low. Positive feedback acts like an accelerator: once Aβ reaches +1, the circuit no longer needs an external input signal and generates its own waveform—the exact principle behind oscillators (Topics 3.9–3.15)."
                />
              </div>
            )}

            {/* ---- TAB 3: BASIC CLOSED-LOOP GAIN DERIVATION ---- */}
            {activeTab === 'law' && (
              <DerivationBoard
                heading="Step-by-Step Derivation of the Negative Feedback Gain Equation"
                subtitle="Assumes an ideal unilateral forward amplifier A (no reverse transmission), an ideal unilateral feedback network β (no forward feedthrough), and zero loading between blocks."
                steps={[
                  {
                    label: 'State the objective',
                    equation: <KatexExpr latex="\text{Find } A_f = \frac{x_o}{x_s} \text{ in terms of } A \text{ and } \beta" />,
                    supportTitle: 'Three ideal block assumptions',
                    supportNote: 'Forward path only through A, reverse path only through β, and pure subtraction at the input summing junction.',
                  },
                  {
                    label: 'Write the three governing loop equations',
                    equation: (
                      <KatexExpr latex="x_i = x_s - x_f, \qquad x_f = \beta x_o, \qquad x_o = A x_i" />
                    ),
                    supportTitle: 'Direct from the block diagram',
                    supportNote: 'These equations hold whether x denotes voltage (V) or current (A).',
                  },
                  {
                    label: 'Eliminate xf and xi by substitution',
                    equation: <KatexExpr latex="x_o = A\,(x_s - \beta x_o) = A x_s - A\beta x_o" />,
                    supportTitle: 'Algebraic combination',
                    supportNote: 'Substitute xf = βxo into xi = xs − xf, then multiply by open-loop gain A.',
                  },
                  {
                    label: 'Collect xo terms on the left-hand side',
                    equation: <KatexExpr latex="x_o\,(1 + A\beta) = A x_s" />,
                    supportTitle: 'Return difference (desensitivity)',
                    supportNote: 'Define D = 1 + Aβ as the desensitivity factor (also called the amount of feedback).',
                  },
                  {
                    label: 'Solve for closed-loop gain and the error signal',
                    equation: (
                      <KatexExpr latex="A_f = \frac{x_o}{x_s} = \frac{A}{1 + A\beta}, \qquad x_i = \frac{x_s}{1 + A\beta}" />
                    ),
                    supportTitle: 'Virtual-short insight',
                    supportNote: 'As Aβ grows large, the error signal xi shrinks toward zero, meaning xf ≈ xs.',
                  },
                  {
                    label: 'Apply the high loop-gain approximation (Aβ ≫ 1)',
                    equation: (
                      <KatexExpr latex="A_f = \frac{A}{1 + A\beta} \approx \frac{A}{A\beta} = \frac{1}{\beta}" />
                    ),
                    supportTitle: 'Device-independent gain',
                    supportNote: 'Passive precision resistors (used inside β) replace unpredictable transistor parameters in setting the gain.',
                  },
                ]}
                finalLabel="Fundamental Negative Feedback Law & High-Gain Limit"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr latex="A_f = \frac{A}{1 + A\beta} \;\xrightarrow{\;A\beta \gg 1\;}\; \frac{1}{\beta}" />
                  </EqBox>
                }
                physicalInterpretation="When Aβ is large (say 100 or more), the closed-loop gain depends almost solely on the feedback network β—typically a ratio of stable metal-film resistors—making the amplifier accurate, repeatable, and largely immune to transistor replacement or temperature changes."
              />
            )}

            {/* ---- TAB 4: WHY TRADE GAIN? (SENSITIVITY + SUMMARY) ---- */}
            {activeTab === 'tradeoff' && (
              <div className="space-y-4">
                <DerivationBoard
                  heading="Gain Desensitivity: Proving How Negative Feedback Suppresses Drift"
                  subtitle="Differentiate the closed-loop gain Af = A / (1 + Aβ) with respect to open-loop gain A, holding the passive feedback factor β constant."
                  steps={[
                    {
                      label: 'Start from the closed-loop gain equation',
                      equation: <KatexExpr latex="A_f = \frac{A}{1 + A\beta}" />,
                      supportTitle: 'Objective',
                      supportNote: 'Relate the fractional change dAf / Af to the fractional change dA / A.',
                    },
                    {
                      label: 'Differentiate Af with respect to A (quotient rule)',
                      equation: (
                        <KatexExpr latex="\frac{dA_f}{dA} = \frac{(1 + A\beta)(1) - A(\beta)}{(1 + A\beta)^2} = \frac{1}{(1 + A\beta)^2}" />
                      ),
                      supportTitle: 'β is constant',
                      supportNote: 'Because β is built from stable passive resistors, dβ ≈ 0.',
                    },
                    {
                      label: 'Divide by Af = A / (1 + Aβ) to obtain fractional change',
                      equation: (
                        <KatexExpr latex="\frac{dA_f}{A_f} = \frac{dA}{(1 + A\beta)^2} \cdot \frac{1 + A\beta}{A} = \frac{1}{1 + A\beta}\,\frac{dA}{A}" />
                      ),
                      supportTitle: 'Exact desensitivity result',
                      supportNote: 'The factor D = 1 + Aβ divides the open-loop percentage gain drift.',
                    },
                  ]}
                  finalLabel="Gain Sensitivity Factor"
                  finalExpression={
                    <EqBox variant="final">
                      <KatexExpr latex="\frac{dA_f / A_f}{dA / A} = \frac{1}{1 + A\beta} = \frac{1}{D}" />
                    </EqBox>
                  }
                  physicalInterpretation="If you have an amplifier with A = 1000 and β = 0.099 (so D = 1 + Aβ = 100), your gain drops from 1000 to 10—a 100× sacrifice. In exchange, a massive ±20% swing in transistor gain produces only a ±0.2% change in closed-loop gain, while bandwidth expands by the same factor of 100 (detailed in Topic 3.3)."
                />

                <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2.5">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#102a4c]">
                    Preview: What You Get in Return for Trading Gain (Covered in Topics 3.2–3.8)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-slate-700">
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                      <div className="font-bold text-[#102a4c] mb-1">1. Gain Stability</div>
                      Drift shrinks by <KatexExpr latex="1 + A\beta" className="text-[12px]" /> so <KatexExpr latex="A_f \approx 1/\beta" className="text-[12px]" />.
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                      <div className="font-bold text-[#102a4c] mb-1">2. Wider Bandwidth</div>
                      Upper cutoff rises to <KatexExpr latex="f_{Hf} = f_H(1 + A\beta)" className="text-[12px]" />.
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                      <div className="font-bold text-[#102a4c] mb-1">3. Lower Distortion</div>
                      Harmonic distortion &amp; internal noise fall by <KatexExpr latex="1 + A\beta" className="text-[12px]" />.
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                      <div className="font-bold text-[#102a4c] mb-1">4. Shaped Impedances</div>
                      Input/output <KatexExpr latex="R" className="text-[12px]" /> scale up or down based on topology.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---- TAB 5: LABORATORY EXERCISE ---- */}
            {activeTab === 'lab' && (
              <div className="space-y-5 bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
                      Interactive Feedback Stability &amp; Polarity Lab
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Vary open-loop gain <KatexExpr latex="A" className="text-[12px]" />, feedback factor <KatexExpr latex="\beta" className="text-[12px]" />, and simulated temperature/device drift to see how closed-loop gain responds.
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setLabPolarity('negative')}
                      className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                        labPolarity === 'negative'
                          ? 'bg-[#1e3a5f] text-white'
                          : 'text-slate-700 hover:bg-white'
                      }`}
                    >
                      Negative (−)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLabPolarity('positive')}
                      className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                        labPolarity === 'positive'
                          ? 'bg-amber-600 text-white'
                          : 'text-slate-700 hover:bg-white'
                      }`}
                    >
                      Positive (+)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Controls */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <label htmlFor="t31-A">
                          Open-Loop Gain <KatexExpr latex="A" className="text-[12px]" />
                        </label>
                        <span className="font-mono font-semibold">{labA} V/V</span>
                      </div>
                      <input
                        id="t31-A"
                        type="range"
                        min={10}
                        max={2000}
                        step={10}
                        value={labA}
                        onChange={(e) => setLabA(Number(e.target.value))}
                        className="w-full eca-slider"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <label htmlFor="t31-beta">
                          Feedback Factor <KatexExpr latex="\beta" className="text-[12px]" />
                        </label>
                        <span className="font-mono font-semibold">
                          {labBeta.toFixed(3)} ({labBetaPct.toFixed(1)}%)
                        </span>
                      </div>
                      <input
                        id="t31-beta"
                        type="range"
                        min={0.1}
                        max={12}
                        step={0.1}
                        value={labBetaPct}
                        onChange={(e) => setLabBetaPct(Number(e.target.value))}
                        className="w-full eca-slider eca-slider-emerald"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <label htmlFor="t31-xs">
                          Source Input <KatexExpr latex="x_s" className="text-[12px]" />
                        </label>
                        <span className="font-mono font-semibold">{labXsMv} mV</span>
                      </div>
                      <input
                        id="t31-xs"
                        type="range"
                        min={1}
                        max={100}
                        step={1}
                        value={labXsMv}
                        onChange={(e) => setLabXsMv(Number(e.target.value))}
                        className="w-full eca-slider"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <label htmlFor="t31-drift">
                          Simulated Device Drift <KatexExpr latex="\pm \Delta A / A" className="text-[12px]" />
                        </label>
                        <span className="font-mono font-semibold">±{labDriftPct}%</span>
                      </div>
                      <input
                        id="t31-drift"
                        type="range"
                        min={5}
                        max={50}
                        step={5}
                        value={labDriftPct}
                        onChange={(e) => setLabDriftPct(Number(e.target.value))}
                        className="w-full eca-slider"
                      />
                    </div>

                    {/* Quick Guided Presets */}
                    <div className="pt-2 border-t border-slate-200 space-y-2">
                      <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                        Quick Experiments
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setLabPolarity('negative');
                            setLabA(1000);
                            setLabBetaPct(5.0);
                            setLabDriftPct(30);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800"
                        >
                          High Aβ = 50 (Stable)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLabPolarity('negative');
                            setLabA(50);
                            setLabBetaPct(1.0);
                            setLabDriftPct(30);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800"
                        >
                          Low Aβ = 0.5 (Weak)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLabPolarity('positive');
                            setLabA(50);
                            setLabBetaPct(2.0);
                            setLabDriftPct(20);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900"
                        >
                          Positive Aβ = 1 (Oscillates)
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Readouts & Comparison Chart */}
                  <div className="lg:col-span-7 space-y-4">
                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono tabular-nums">
                      <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 p-3">
                        <dt className="text-[11px] font-sans text-indigo-900">
                          Loop Gain <KatexExpr latex="A\beta" className="text-[11.5px]" />
                        </dt>
                        <dd className="mt-1 text-lg font-bold text-indigo-950">
                          {labMetrics.loopGain.toFixed(2)}
                        </dd>
                      </div>

                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                        <dt className="text-[11px] font-sans text-slate-600">
                          Denominator <KatexExpr latex={labPolarity === 'negative' ? '1+A\\beta' : '1-A\\beta'} className="text-[11.5px]" />
                        </dt>
                        <dd className="mt-1 text-lg font-bold text-slate-900">
                          {labMetrics.denomNom.toFixed(2)}
                        </dd>
                      </div>

                      <div
                        className={`rounded-lg border p-3 ${
                          labMetrics.unstable
                            ? 'bg-amber-50 border-amber-300'
                            : 'bg-emerald-50/70 border-emerald-200'
                        }`}
                      >
                        <dt className="text-[11px] font-sans text-slate-700">
                          Closed-Loop <KatexExpr latex="A_f" className="text-[11.5px]" />
                        </dt>
                        <dd
                          className={`mt-1 text-lg font-bold ${
                            labMetrics.unstable ? 'text-amber-800' : 'text-emerald-900'
                          }`}
                        >
                          {labMetrics.unstable ? 'Unstable!' : `${labMetrics.afNom.toFixed(2)}`}
                        </dd>
                      </div>

                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                        <dt className="text-[11px] font-sans text-slate-600">
                          Ideal Limit <KatexExpr latex="1/\beta" className="text-[11.5px]" />
                        </dt>
                        <dd className="mt-1 text-base font-bold text-slate-900">
                          {labMetrics.idealAf.toFixed(2)}
                        </dd>
                      </div>

                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                        <dt className="text-[11px] font-sans text-slate-600">
                          Error Signal <KatexExpr latex="x_i" className="text-[11.5px]" />
                        </dt>
                        <dd className="mt-1 text-base font-bold text-slate-900">
                          {labMetrics.unstable ? 'Clipped' : `${labMetrics.xiMv.toFixed(2)} mV`}
                        </dd>
                      </div>

                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                        <dt className="text-[11px] font-sans text-slate-600">
                          Gain Drift (±{labDriftPct}% <KatexExpr latex="A" className="text-[11px]" />)
                        </dt>
                        <dd className="mt-1 text-base font-bold text-slate-900">
                          {labMetrics.unstable || !Number.isFinite(labMetrics.afDriftPct)
                            ? 'Runaway'
                            : `±${labMetrics.afDriftPct.toFixed(2)}%`}
                        </dd>
                      </div>
                    </dl>

                    {/* Sensitivity Chart */}
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-indigo-600" />
                          Output Gain Error (%) as Open-Loop Gain Drifts ±30%
                        </span>
                        <div className="flex items-center gap-3 text-[11px] font-medium">
                          <span className="inline-flex items-center gap-1 text-rose-700">
                            <span className="w-3 h-0.5 bg-rose-500 inline-block" /> Open-Loop
                          </span>
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <span className="w-3 h-0.5 bg-emerald-600 inline-block" /> Closed-Loop
                          </span>
                        </div>
                      </div>

                      {labMetrics.unstable ? (
                        <div className="rounded border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 leading-relaxed">
                          With <strong>positive feedback</strong> and <KatexExpr latex="A\beta \ge 1" className="text-[12px]" />, the denominator <KatexExpr latex="1 - A\beta" className="text-[12px]" /> is zero or negative. Instead of amplifying linearly, the circuit becomes regenerative and drives toward saturation or sustained oscillation. Lower <KatexExpr latex="A" className="text-[12px]" /> or <KatexExpr latex="\beta" className="text-[12px]" />, or switch back to <strong>Negative (−)</strong> feedback.
                        </div>
                      ) : (
                        <svg viewBox="0 0 540 165" className="w-full h-auto block" role="img" aria-label="Comparison chart showing open-loop gain drift versus closed-loop gain stability">
                          {/* Grid lines */}
                          <line x1="56" y1="22" x2="516" y2="22" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
                          <line x1="56" y1="78" x2="516" y2="78" stroke="#64748b" strokeWidth="1.2" />
                          <line x1="56" y1="134" x2="516" y2="134" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
                          <line x1="286" y1="16" x2="286" y2="140" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />

                          {/* Y labels */}
                          <text x="48" y="26" textAnchor="end" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">+30%</text>
                          <text x="48" y="82" textAnchor="end" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">0%</text>
                          <text x="48" y="138" textAnchor="end" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">−30%</text>

                          {/* X labels */}
                          {[-30, -20, -10, 0, 10, 20, 30].map((pct) => {
                            const x = 56 + ((pct + 30) / 60) * 460;
                            return (
                              <text
                                key={pct}
                                x={x}
                                y="153"
                                textAnchor="middle"
                                fill="#475569"
                                fontSize="9.5"
                                fontFamily="IBM Plex Mono, monospace"
                              >
                                {pct > 0 ? `+${pct}%` : `${pct}%`}
                              </text>
                            );
                          })}

                          {/* Open-loop diagonal line */}
                          <polyline
                            points={labMetrics.sweepPoints
                              .map((p) => {
                                const x = 56 + ((p.pct + 30) / 60) * 460;
                                const y = 78 - (Math.max(-35, Math.min(35, p.openChange)) / 30) * 56;
                                return `${x.toFixed(1)},${y.toFixed(1)}`;
                              })
                              .join(' ')}
                            fill="none"
                            stroke="#e11d48"
                            strokeWidth="2.4"
                            strokeDasharray="6 4"
                          />

                          {/* Closed-loop curve */}
                          <polyline
                            points={labMetrics.sweepPoints
                              .map((p) => {
                                const x = 56 + ((p.pct + 30) / 60) * 460;
                                const y = 78 - (Math.max(-35, Math.min(35, p.closedChange)) / 30) * 56;
                                return `${x.toFixed(1)},${y.toFixed(1)}`;
                              })
                              .join(' ')}
                            fill="none"
                            stroke="#059669"
                            strokeWidth="3"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== SECTION 3: COMPARISON TABLE ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            3. Open-Loop vs. Negative Feedback vs. Positive Feedback
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            Quick exam comparison summarizing how the summing sign reshapes every major amplifier metric.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-indigo-50/50 text-indigo-900 border-b border-slate-200">
                <th className="py-3 px-4 font-bold">Characteristic</th>
                <th className="py-3 px-4 font-bold">Open-Loop (No Feedback)</th>
                <th className="py-3 px-4 font-bold">Negative Feedback (Degenerative)</th>
                <th className="py-3 px-4 font-bold">Positive Feedback (Regenerative)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="py-3 px-4 font-semibold text-[#102a4c]">Feedback Signal &amp; Sign</td>
                <td className="py-3 px-4">None (<KatexExpr latex="\beta = 0" className="text-[12.5px]" />)</td>
                <td className="py-3 px-4">180° out of phase (<KatexExpr latex="x_i = x_s - x_f" className="text-[12.5px]" />)</td>
                <td className="py-3 px-4">In phase (<KatexExpr latex="x_i = x_s + x_f" className="text-[12.5px]" />)</td>
              </tr>
              <tr className="bg-slate-50/50">
                <td className="py-3 px-4 font-semibold text-[#102a4c]">Gain Expression</td>
                <td className="py-3 px-4"><KatexExpr latex="A" className="text-[13px]" /></td>
                <td className="py-3 px-4"><KatexExpr latex="\frac{A}{1 + A\beta}" className="text-[13px]" /> (decreases)</td>
                <td className="py-3 px-4"><KatexExpr latex="\frac{A}{1 - A\beta}" className="text-[13px]" /> (increases)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#102a4c]">Gain Stability</td>
                <td className="py-3 px-4">Poor (drifts with <KatexExpr latex="T, \beta" className="text-[12.5px]" />)</td>
                <td className="py-3 px-4">Excellent (reduced by <KatexExpr latex="1+A\beta" className="text-[12.5px]" />)</td>
                <td className="py-3 px-4">Poor (can saturate or oscillate)</td>
              </tr>
              <tr className="bg-slate-50/50">
                <td className="py-3 px-4 font-semibold text-[#102a4c]">Bandwidth</td>
                <td className="py-3 px-4">Baseline (<KatexExpr latex="f_H" className="text-[12.5px]" />)</td>
                <td className="py-3 px-4">Extended (<KatexExpr latex="f_H(1 + A\beta)" className="text-[12.5px]" />)</td>
                <td className="py-3 px-4">Narrowed (peaks at <KatexExpr latex="f_o" className="text-[12.5px]" />)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#102a4c]">Distortion &amp; Noise</td>
                <td className="py-3 px-4">Baseline (high on large swing)</td>
                <td className="py-3 px-4">Reduced by <KatexExpr latex="1 + A\beta" className="text-[12.5px]" /></td>
                <td className="py-3 px-4">Increased (non-sinusoidal if clipped)</td>
              </tr>
              <tr className="bg-slate-50/50">
                <td className="py-3 px-4 font-semibold text-[#102a4c]">Typical Applications</td>
                <td className="py-3 px-4">Comparators, raw gain blocks</td>
                <td className="py-3 px-4">Precision amplifiers, op-amp circuits, audio/sensor stages</td>
                <td className="py-3 px-4">Oscillators (RC, LC, crystal), Schmitt triggers, multivibrators</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ==================== SECTION 4: UNIT 3 LEARNING ROADMAP ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3">
        <h3 className="text-base sm:text-lg font-bold text-[#102a4c]">
          4. Where This Leads in Unit 3
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-slate-700">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1">
            <div className="font-mono font-bold text-[#1b3f73]">Topic 3.2</div>
            <div className="font-bold text-[#102a4c]">General Feedback Structure</div>
            <p className="leading-relaxed">Source/load loading, loop gain <KatexExpr latex="T = A\beta" className="text-[11.5px]" />, and two-port network models.</p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1">
            <div className="font-mono font-bold text-[#1b3f73]">Topic 3.3</div>
            <div className="font-bold text-[#102a4c]">Properties of Negative Feedback</div>
            <p className="leading-relaxed">Exact derivations for bandwidth extension, distortion reduction, and noise suppression.</p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1">
            <div className="font-mono font-bold text-[#1b3f73]">Topics 3.4 – 3.8</div>
            <div className="font-bold text-[#102a4c]">Four Feedback Topologies</div>
            <p className="leading-relaxed">Series-Shunt, Series-Series, Shunt-Shunt, and Shunt-Series transistor circuits.</p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1">
            <div className="font-mono font-bold text-[#1b3f73]">Topics 3.9 – 3.15</div>
            <div className="font-bold text-[#102a4c]">Oscillators</div>
            <p className="leading-relaxed">Applying positive feedback and Barkhausen’s criterion to RC, LC, relaxation &amp; crystal oscillators.</p>
          </div>
        </div>
      </section>
    </div>
  );
};
