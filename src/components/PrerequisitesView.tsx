import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CircuitBoard,
  Cpu,
  SlidersHorizontal,
  Waves,
} from 'lucide-react';
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';
import { SignalModelsExplorer } from './SignalModelsExplorer';
import { TransistorConfigurationsExplorer } from './TransistorConfigurationsExplorer';

interface PrerequisitesViewProps {
  onOpenUnit1: () => void;
}

interface PrerequisiteFormula {
  prefix?: string;
  expr: string;
}

interface PrerequisitePillar {
  number: string;
  title: string;
  courseTag: string;
  icon: React.ReactNode;
  summary: string;
  keyTopics: string[];
  formulas: PrerequisiteFormula[];
  whyItMatters: string;
}

const LEARNING_STEPS = [
  {
    step: '01',
    id: 'prereq-step-1',
    title: 'CB, CE & CC Configurations',
    subtitle: 'Basic BJT terminal connections',
  },
  {
    step: '02',
    id: 'prereq-step-2',
    title: 'Large vs. Small Signal',
    subtitle: 'Q-point curve → linear tangent',
  },
  {
    step: '03',
    id: 'prereq-step-3',
    title: 'Device Signal Models',
    subtitle: 'Hybrid-π, T, h & MOSFET',
  },
  {
    step: '04',
    id: 'prereq-step-4',
    title: 'Core Foundations',
    subtitle: 'Circuit laws, DC bias & dB',
  },
];

const PREREQUISITE_PILLARS: PrerequisitePillar[] = [
  {
    number: '01',
    title: 'Network Theory & Circuit Laws',
    courseTag: 'Network Analysis',
    icon: <CircuitBoard className="w-4 h-4 text-sky-600" />,
    summary:
      'Every multistage amplifier reduces to cascaded Thévenin equivalents and voltage dividers at midband and high/low frequencies.',
    keyTopics: [
      'KVL, KCL, Nodal & Mesh analysis',
      'Thévenin & Norton equivalent reduction for input/output loading',
      'Superposition (separating DC bias from AC small-signal analysis)',
      'Capacitive & inductive reactance plus 1st-order RC time constants',
    ],
    formulas: [
      { expr: 'vi1 = vs · Ri1 / (Rs + Ri1)' },
      { expr: 'XC = 1 / (2πf·C)' },
      { expr: 'fL = 1 / (2πR·C)' },
    ],
    whyItMatters:
      'Directly governs input/output loading loss, coupling-capacitor low-frequency cutoff `fL`, and stray-capacitance upper cutoff `fH`.',
  },
  {
    number: '02',
    title: 'BJT & MOSFET DC Biasing & Q-Point',
    courseTag: 'Electronic Devices & Circuits (EDC)',
    icon: <Cpu className="w-4 h-4 text-indigo-600" />,
    summary:
      'Before computing AC voltage gain, every transistor must be biased in the active (BJT) or saturation (MOSFET) region to set its operating current.',
    keyTopics: [
      'BJT active region operation (`VBE ≈ 0.7 V`, `IC = β·IB`)',
      'Voltage-divider biasing and Q-point (`ICQ`, `VCEQ`) thermal stability',
      'Setting DC sources (`VCC`) to AC ground via superposition',
      'MOSFET saturation biasing (`IDQ`, `VOV`) for differential pairs',
    ],
    formulas: [
      { expr: 'gm = ICQ / VT' },
      { expr: 'rπ = β / gm' },
      { expr: 'VT ≈ 26 mV (at 300 K)' },
    ],
    whyItMatters:
      'DC Q-point sets the exact small-signal parameters used across all of Units 1–4.',
  },
  {
    number: '03',
    title: 'Coupling & Bypass Capacitor Behavior',
    courseTag: 'EDC · Analog Foundations',
    icon: <SlidersHorizontal className="w-4 h-4 text-emerald-600" />,
    summary:
      'Capacitors act as open circuits to DC bias (blocking bias shift between stages) and short circuits to midband AC signals.',
    keyTopics: [
      'Coupling capacitors (`CC`) isolate DC bias between cascaded stages',
      'Emitter bypass capacitor (`CE`) shorts `RE` at AC to boost CE gain',
      'At low frequencies, `XC` rises and causes low-frequency roll-off (`fL`)',
      'Internal junction capacitances (`Cπ, Cµ`) cause high-frequency roll-off (`fH`)',
    ],
    formulas: [
      { prefix: 'DC:', expr: 'XC → ∞ (Open)' },
      { prefix: 'Midband:', expr: 'XC ≈ 0 Ω (Short)' },
    ],
    whyItMatters:
      'Lets you draw midband AC circuits cleanly and analyze frequency bandwidth in Unit 1.',
  },
  {
    number: '04',
    title: 'Decibels, Bode Plots & Miller Effect',
    courseTag: 'Signals & Analog Analysis',
    icon: <Waves className="w-4 h-4 text-amber-600" />,
    summary:
      'Logarithmic decibel notation turns cascaded gain multiplication into simple addition, while Bode plots track bandwidth limits.',
    keyTopics: [
      'Voltage gain in decibels (`20·log10`) versus power gain (`10·log10`)',
      'Half-power (`−3 dB`) cutoff points where magnitude drops to `0.707`',
      'Roll-off slopes (`±20 dB/decade` per reactive pole)',
      'Miller’s Theorem magnifying collector-base capacitance `Cµ` at the input',
    ],
    formulas: [
      { expr: 'Av(dB) = 20 · log10|Av|' },
      { expr: 'Ap(dB) = 10 · log10(Ap)' },
      { expr: 'CM,in = Cµ · (1 − Av)' },
    ],
    whyItMatters:
      'Essential for cascaded gain addition (`Av(total, dB)`), bandwidth shrinkage, Cascode Miller cancellation, and feedback stability.',
  },
];

const MODEL_COMPARISON_ROWS = [
  {
    feature: 'Signal Size',
    smallSignal: 'Tiny AC ripples around Q-point (e.g., vbe < 5–10 mV)',
    largeSignal: 'Full DC bias levels & large AC swings (volts)',
  },
  {
    feature: 'Mathematical Behavior',
    smallSignal: 'Linear straight-line approximation (tangent at Q-point)',
    largeSignal: 'Nonlinear (exponential BJT, square-law MOSFET, switching)',
  },
  {
    feature: 'Operating Region',
    smallSignal: 'Stays strictly inside one linear region (Active)',
    largeSignal: 'Crosses Cutoff (OFF), Active, and Saturation (ON)',
  },
  {
    feature: 'Where Used in ECA',
    smallSignal: 'Midband gain (Av), Ri, Ro, bandwidth (Units 1–3)',
    largeSignal:
      'DC Q-point biasing, Diff-Pair steering (Unit 1), Power Amps (Unit 4), Multivibrators (Unit 5)',
  },
];

export const PrerequisitesView: React.FC<PrerequisitesViewProps> = ({
  onOpenUnit1,
}) => {
  const scrollToStep = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-700 mb-1">
            Electronic Circuit Analysis (ECA) · Chronological Prerequisites Roadmap
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Course Prerequisites — Transistor Configurations &amp; Signal Models
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            Start with the three basic BJT transistor configurations (CB, CE, and CC), then learn large-signal vs. small-signal modeling, device-level signal models, and supporting circuit foundations before entering Unit 1.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenUnit1}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
          >
            Start Unit 1 · Topic 1.1
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chronological 4-Step Quick-Jump Roadmap */}
      <nav
        aria-label="Prerequisites chronological steps"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3"
      >
        {LEARNING_STEPS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => scrollToStep(item.id)}
            className="group text-left rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-indigo-600">
                STEP {item.step}
              </span>
              {idx < LEARNING_STEPS.length - 1 ? (
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 transition-colors" />
              ) : (
                <span className="text-[10px] font-mono font-semibold text-emerald-700">
                  → Unit 1
                </span>
              )}
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {item.title}
            </div>
            <div className="mt-0.5 text-xs text-slate-500">{item.subtitle}</div>
          </button>
        ))}
      </nav>

      {/* ==================== STEP 01: TRANSISTOR CONFIGURATIONS (CB, CE, CC) ==================== */}
      <TransistorConfigurationsExplorer />

      {/* ==================== STEP 02: LARGE-SIGNAL vs SMALL-SIGNAL MODELS ==================== */}
      <section
        id="prereq-step-2"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70">
          <p className="text-xs font-mono font-semibold text-sky-700 mb-1">
            02. SIGNAL MODELING CONCEPT
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            Why We Split Analysis into Large-Signal &amp; Small-Signal Models
          </h3>
          <p className="mt-1 text-sm text-slate-600 max-w-3xl">
            Because transistors are nonlinear, every amplifier problem follows a 2-step workflow: first use the{' '}
            <strong className="font-semibold text-slate-900">large-signal model</strong>{' '}
            to set the DC Q-point, then zoom into a tiny straight-line segment around that Q-point with a{' '}
            <strong className="font-semibold text-slate-900">small-signal model</strong>{' '}
            to compute AC gain and impedances.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Visual Curve + 2-Step Model Cards */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            {/* SVG Illustration: Nonlinear Large-Signal Curve vs Linear Small-Signal Tangent */}
            <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-mono font-bold text-slate-800">
                  CURVE vs. TANGENT AT Q-POINT
                </span>
                <span className="font-mono text-indigo-700 font-semibold">
                  Slope = <MathFormula formula="gm" />
                </span>
              </div>

              <svg
                viewBox="0 0 380 265"
                className="w-full h-auto"
                role="img"
                aria-label="Nonlinear transistor transfer curve illustrating large-signal curve versus linear small-signal tangent around the Q-point"
              >
                {/* Axes */}
                <line x1="48" y1="224" x2="352" y2="224" stroke="#334155" strokeWidth="2" />
                <line x1="48" y1="224" x2="48" y2="22" stroke="#334155" strokeWidth="2" />
                <path d="M 348 219 L 358 224 L 348 229 z" fill="#334155" />
                <path d="M 43 26 L 48 16 L 53 26 z" fill="#334155" />

                <text
                  x="350"
                  y="246"
                  textAnchor="end"
                  fill="#0f172a"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('vBE (Input)', 12)}
                </text>
                <text
                  x="58"
                  y="32"
                  fill="#0f172a"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('iC (Output)', 12)}
                </text>

                {/* Cutoff shaded zone */}
                <rect x="50" y="196" width="88" height="26" fill="#f1f5f9" />
                <text
                  x="94"
                  y="213"
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Cutoff (OFF)
                </text>

                {/* Full nonlinear exponential Large-Signal curve */}
                <path
                  d="M 52 222 C 130 222, 185 215, 226 164 C 262 118, 286 74, 304 32"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="3"
                />

                {/* Zoomed linear Small-Signal window circle around Q-point (246, 134) */}
                <circle
                  cx="246"
                  cy="134"
                  r="34"
                  fill="#eef2ff"
                  fillOpacity="0.65"
                  stroke="#6366f1"
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                />

                {/* Linear tangent line through Q-point */}
                <line
                  x1="210"
                  y1="186"
                  x2="282"
                  y2="82"
                  stroke="#4f46e5"
                  strokeWidth="2.5"
                />

                {/* Dashed projection lines from Q-point to axes */}
                <line
                  x1="246"
                  y1="134"
                  x2="246"
                  y2="224"
                  stroke="#94a3b8"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />
                <line
                  x1="48"
                  y1="134"
                  x2="246"
                  y2="134"
                  stroke="#94a3b8"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />

                {/* Q-point dot */}
                <circle cx="246" cy="134" r="5.5" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />

                <text
                  x="246"
                  y="240"
                  textAnchor="middle"
                  fill="#4338ca"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('VBEQ', 11)}
                </text>
                <text
                  x="42"
                  y="138"
                  textAnchor="end"
                  fill="#4338ca"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('ICQ', 11)}
                </text>

                <text
                  x="130"
                  y="74"
                  fill="#0369a1"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Large-Signal Curve
                </text>
                <text
                  x="130"
                  y="89"
                  fill="#475569"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Full nonlinear range
                </text>
                <line x1="232" y1="80" x2="274" y2="76" stroke="#0284c7" strokeWidth="1.2" />

                <text
                  x="288"
                  y="130"
                  fill="#312e81"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Q-Point
                </text>
                <text
                  x="288"
                  y="146"
                  fill="#4338ca"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Small-signal
                </text>
                <text
                  x="288"
                  y="159"
                  fill="#4338ca"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  linear zone
                </text>
              </svg>

              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                <strong>Everyday Analogy:</strong> The full curved Earth is the{' '}
                <strong>large-signal model</strong>; a flat 1-meter street map around your exact location is the{' '}
                <strong>small-signal model</strong>.
              </p>
            </div>

            {/* Right: 2 Complementary Cards */}
            <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Stage A: Large-Signal Model */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-sky-800">
                      STAGE A · LARGE-SIGNAL MODEL
                    </span>
                    <span className="text-[11px] font-medium text-sky-700">
                      DC &amp; Full Swings
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900">
                    Set the Stage (DC Bias &amp; Nonlinear Regions)
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    Captures the device’s true nonlinear behavior across{' '}
                    <strong>Cutoff</strong>, <strong>Active</strong>, and{' '}
                    <strong>Saturation</strong>—used whenever voltages swing by volts or transistors switch ON/OFF.
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 mt-0.5 shrink-0" />
                      <span>
                        <strong>BJT Active:</strong>{' '}
                        <MathFormula formula="VBE ≈ 0.7 V" />,{' '}
                        <MathFormula formula="IC = β·IB" />; Cutoff:{' '}
                        <MathFormula formula="IC = 0" />; Sat:{' '}
                        <MathFormula formula="VCE(sat) ≈ 0.2 V" />
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 mt-0.5 shrink-0" />
                      <span>
                        <strong>MOSFET Saturation:</strong>{' '}
                        <MathFormula formula="ID = (1/2)·kn·(VGS − Vth)^2" />
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 mt-0.5 shrink-0" />
                      <span>
                        <strong>Used for:</strong> DC Q-point (
                        <MathFormula formula="ICQ, VCEQ" />), Diff-Pair current steering, Power Amplifiers (Unit 4), and Multivibrators (Unit 5).
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="rounded-lg bg-white border border-sky-200/80 px-3 py-2 text-xs text-sky-950 font-medium">
                  Output: Stable DC Q-point <MathFormula formula="(ICQ, VCEQ)" /> safely in the Active region.
                </div>
              </div>

              {/* Stage B: Small-Signal Model */}
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-indigo-800">
                      STAGE B · SMALL-SIGNAL MODEL
                    </span>
                    <span className="text-[11px] font-medium text-indigo-700">
                      Linear AC Analysis
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900">
                    Zoom In Around Q-Point for AC Gain
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    Replaces the nonlinear transistor with a simple{' '}
                    <strong>linear circuit</strong> of resistors, dependent sources, and capacitors—valid for tiny AC signals (
                    <MathFormula formula="vbe" /> &lt; 5–10 mV).
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                      <span>
                        <strong>Plug Q-Point In:</strong>{' '}
                        <MathFormula formula="gm = ICQ / VT" /> and{' '}
                        <MathFormula formula="rπ = β / gm" />
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                      <span>
                        <strong>Model Types:</strong> Hybrid-π, T-Model (
                        <MathFormula formula="re" />),{' '}
                        <MathFormula formula="h" />-Parameters, MOSFET Hybrid-π, and Two-Port Amplifier block.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                      <span>
                        <strong>Used for:</strong> Voltage gain (
                        <MathFormula formula="Av" />), loading impedances (
                        <MathFormula formula="Ri, Ro" />), and frequency response (Units 1–3).
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="rounded-lg bg-white border border-indigo-200/80 px-3 py-2 text-xs text-indigo-950 font-medium">
                  Output: Exact linear <MathFormula formula="Av, Ri, Ro" /> &amp; bandwidth using Ohm’s Law.
                </div>
              </div>
            </div>
          </div>

          {/* Compact Comparison Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="px-4 py-2.5 w-44">Comparison Aspect</th>
                  <th className="px-4 py-2.5 text-indigo-800">Small-Signal Model</th>
                  <th className="px-4 py-2.5 text-sky-800">Large-Signal Model</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MODEL_COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-slate-50/60">
                    <td className="px-4 py-2.5 font-semibold text-slate-800">
                      {row.feature}
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {row.feature === 'Signal Size' ? (
                        <>
                          Tiny AC ripples around Q-point (e.g.,{' '}
                          <MathFormula formula="vbe" /> &lt; 5–10 mV)
                        </>
                      ) : row.feature === 'Where Used in ECA' ? (
                        <>
                          Midband gain (<MathFormula formula="Av" />),{' '}
                          <MathFormula formula="Ri, Ro" />, bandwidth (Units 1–3)
                        </>
                      ) : (
                        row.smallSignal
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {row.largeSignal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* One-Line Takeaway Banner */}
          <div className="rounded-lg bg-slate-900 text-slate-100 px-4 py-3.5 text-xs sm:text-sm leading-relaxed">
            <span className="font-mono font-bold text-emerald-400 mr-2">
              2-STEP RULE:
            </span>
            <strong>Large-signal</strong> analysis places the transistor at its DC{' '}
            <strong>Q-point</strong> (and defines full-swing/switching limits);{' '}
            <strong>small-signal</strong> analysis zooms into that Q-point to calculate linear{' '}
            <strong>AC gain, input/output resistances, and bandwidth</strong>.
          </div>
        </div>
      </section>

      {/* ==================== STEP 03: DEVICE-LEVEL SMALL-SIGNAL MODELS ==================== */}
      <SignalModelsExplorer />

      {/* ==================== STEP 04: FOUR FOUNDATIONAL PILLARS ==================== */}
      <section id="prereq-step-4" className="space-y-4 scroll-mt-20">
        <div>
          <p className="text-xs font-mono font-semibold text-sky-700 mb-1">
            04. SUPPORTING CIRCUIT &amp; DECIBEL FOUNDATIONS
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            Four Foundational Pillars Required for ECA
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            Quick formula and concept refresher carried forward from Network Analysis and EDC.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {PREREQUISITE_PILLARS.map((pillar) => (
            <article
              key={pillar.number}
              className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-2 font-mono font-semibold text-slate-700">
                    {pillar.icon}
                    <span>Pillar {pillar.number}</span>
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {pillar.courseTag}
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    {pillar.title}
                  </h4>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {pillar.summary}
                  </p>
                </div>

                <ul className="space-y-1.5 text-sm text-slate-700">
                  {pillar.keyTopics.map((topic, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      <span className="leading-snug">
                        <RichMathText text={topic} inline />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap gap-2">
                  {pillar.formulas.map((formula, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs"
                    >
                      {formula.prefix && (
                        <span className="font-mono font-semibold text-slate-600">
                          {formula.prefix}
                        </span>
                      )}
                      <MathFormula formula={formula.expr} />
                    </div>
                  ))}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed bg-sky-50/60 border border-sky-200/70 rounded-lg px-3 py-2">
                  <span className="font-semibold text-sky-900">
                    Why it matters in ECA:{' '}
                  </span>
                  <RichMathText text={pillar.whyItMatters} inline />
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ==================== BRIDGE TO UNIT 1 ==================== */}
      <section className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-mono font-bold text-indigo-700">
            NEXT STEP IN THE COURSE
          </div>
          <div className="text-base font-bold text-indigo-950">
            Ready to Cascade Stages? Continue to Unit 1 · Topic 1.1
          </div>
          <p className="text-sm text-indigo-900/80 max-w-2xl">
            Now that you understand CB, CE, and CC configurations and their small-signal models, see why a single CE stage loses over 99% of its signal into an 8 Ω speaker and how cascading CC + CE + CC solves it.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenUnit1}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
        >
          Open Topic 1.1 Introduction
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
};
