import React, { useState } from 'react';
import { Activity, Cpu, Layers, Radio } from 'lucide-react';
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';

type SignalModelTab =
  | 'bjt-hybrid-pi'
  | 'bjt-t-hparam'
  | 'mosfet-hybrid-pi'
  | 'source-twoport';

interface ModelTabMeta {
  id: SignalModelTab;
  label: string;
  shortTag: string;
  icon: React.ReactNode;
}

const MODEL_TABS: ModelTabMeta[] = [
  {
    id: 'bjt-hybrid-pi',
    label: 'BJT Hybrid-π Model',
    shortTag: 'Primary Unit 1 Model',
    icon: <Cpu className="w-4 h-4" />,
  },
  {
    id: 'bjt-t-hparam',
    label: 'BJT T-Model & h-Parameters',
    shortTag: 'CB / CC & Classical',
    icon: <Layers className="w-4 h-4" />,
  },
  {
    id: 'mosfet-hybrid-pi',
    label: 'MOSFET Small-Signal Model',
    shortTag: 'Diff Pair & Analog IC',
    icon: <Activity className="w-4 h-4" />,
  },
  {
    id: 'source-twoport',
    label: 'Source & Two-Port Amplifier',
    shortTag: 'Thévenin / Norton / Loading',
    icon: <Radio className="w-4 h-4" />,
  },
];

function formatResistance(ohms: number): string {
  if (ohms >= 1_000_000) return `${(ohms / 1_000_000).toFixed(2)} MΩ`;
  if (ohms >= 1_000) return `${(ohms / 1_000).toFixed(2)} kΩ`;
  return `${ohms.toFixed(1)} Ω`;
}

/** Vertical IEEE zigzag resistor path centered at (cx, yTop..yBottom) */
function verticalResistorPath(cx: number, yTop: number, yBottom: number): string {
  const len = yBottom - yTop;
  const lead = len * 0.16;
  const start = yTop + lead;
  const body = len - 2 * lead;
  const step = body / 6;
  const amp = 8;
  return [
    `M ${cx} ${yTop}`,
    `L ${cx} ${start}`,
    `L ${cx + amp} ${start + step * 0.5}`,
    `L ${cx - amp} ${start + step * 1.5}`,
    `L ${cx + amp} ${start + step * 2.5}`,
    `L ${cx - amp} ${start + step * 3.5}`,
    `L ${cx + amp} ${start + step * 4.5}`,
    `L ${cx - amp} ${start + step * 5.5}`,
    `L ${cx} ${start + body}`,
    `L ${cx} ${yBottom}`,
  ].join(' ');
}

/** Horizontal IEEE zigzag resistor path centered at (xLeft..xRight, cy) */
function horizontalResistorPath(xLeft: number, xRight: number, cy: number): string {
  const len = xRight - xLeft;
  const lead = len * 0.16;
  const start = xLeft + lead;
  const body = len - 2 * lead;
  const step = body / 6;
  const amp = 7;
  return [
    `M ${xLeft} ${cy}`,
    `L ${start} ${cy}`,
    `L ${start + step * 0.5} ${cy - amp}`,
    `L ${start + step * 1.5} ${cy + amp}`,
    `L ${start + step * 2.5} ${cy - amp}`,
    `L ${start + step * 3.5} ${cy + amp}`,
    `L ${start + step * 4.5} ${cy - amp}`,
    `L ${start + step * 5.5} ${cy + amp}`,
    `L ${start + body} ${cy}`,
    `L ${xRight} ${cy}`,
  ].join(' ');
}

export const SignalModelsExplorer: React.FC = () => {
  const [activeModel, setActiveModel] = useState<SignalModelTab>('bjt-hybrid-pi');

  // BJT interactive Q-point parameters (VT = 26 mV at 300 K)
  const [icqMa, setIcqMa] = useState<number>(2.0);
  const [beta, setBeta] = useState<number>(100);
  const [earlyV, setEarlyV] = useState<number>(100);
  const [showBjtHfCaps, setShowBjtHfCaps] = useState<boolean>(false);

  // MOSFET interactive bias parameters
  const [idqMa, setIdqMa] = useState<number>(1.0);
  const [vovV, setVovV] = useState<number>(0.25);
  const [lambdaPerV, setLambdaPerV] = useState<number>(0.02);
  const [showMosHfCaps, setShowMosHfCaps] = useState<boolean>(false);

  // Source representation toggle (Thévenin vs Norton)
  const [sourceType, setSourceType] = useState<'thevenin' | 'norton'>('thevenin');

  // Derived BJT small-signal parameters
  const vtMv = 26;
  const gmBjtMaV = icqMa / (vtMv / 1000); // mA/V
  const gmBjtAV = gmBjtMaV / 1000;
  const rPiOhms = beta / gmBjtAV;
  const alpha = beta / (beta + 1);
  const reOhms = alpha / gmBjtAV;
  const roBjtOhms = earlyV / (icqMa / 1000);
  const hoeMicroS = (1 / roBjtOhms) * 1e6;

  // Derived MOSFET small-signal parameters
  const gmMosMaV = (2 * idqMa) / vovV;
  const roMosOhms = 1 / (lambdaPerV * (idqMa / 1000));

  return (
    <section
      id="prereq-step-3"
      className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
    >
      {/* Header */}
      <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
              03. DEVICE-LEVEL SMALL-SIGNAL MODELS
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Essential Signal Models for Electronic Circuit Analysis
            </h3>
            <p className="mt-1 text-sm text-slate-600 max-w-3xl">
              To analyze AC gain, input/output resistance, and frequency response, nonlinear transistors and real-world inputs are replaced by linear small-signal equivalent circuits around their DC Q-point.
            </p>
          </div>
        </div>

        {/* 4-Model Selector Strip */}
        <div
          className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5"
          role="tablist"
          aria-label="Signal equivalent models"
        >
          {MODEL_TABS.map((tab) => {
            const isActive = activeModel === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveModel(tab.id)}
                className={`text-left rounded-lg border px-3.5 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                  isActive
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className={isActive ? 'text-indigo-100' : 'text-indigo-600'}>
                    {tab.icon}
                  </span>
                  <span className="truncate">{tab.label}</span>
                </div>
                <div
                  className={`mt-0.5 text-[11px] truncate ${
                    isActive ? 'text-indigo-100' : 'text-slate-500'
                  }`}
                >
                  {tab.shortTag}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Model Panel Body */}
      <div className="p-5 sm:p-6">
        {/* ==================== MODEL 1: BJT HYBRID-PI ==================== */}
        {activeModel === 'bjt-hybrid-pi' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  BJT Hybrid-π Small-Signal Equivalent Circuit
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  The standard textbook model (Sedra &amp; Smith) for Common-Emitter, Cascode, Darlington, and Differential Pair AC analysis.
                </p>
              </div>
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/80 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowBjtHfCaps(false)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    !showBjtHfCaps
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Midband (Low Freq)
                </button>
                <button
                  type="button"
                  onClick={() => setShowBjtHfCaps(true)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    showBjtHfCaps
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  High-Frequency (+ <MathFormula formula="Cπ, Cµ" className={showBjtHfCaps ? 'text-white' : 'text-slate-700'} />)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* SVG Schematic */}
              <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <svg
                  viewBox="0 0 640 275"
                  className="w-full h-auto"
                  role="img"
                  aria-label="BJT Hybrid-pi small-signal equivalent circuit diagram"
                >
                  <defs>
                    <marker
                      id="bjt-arrow"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#4f46e5" />
                    </marker>
                  </defs>

                  {/* Title badge */}
                  <text
                    x="16"
                    y="22"
                    fill="#475569"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {showBjtHfCaps
                      ? 'HIGH-FREQUENCY HYBRID-π MODEL'
                      : 'MIDBAND HYBRID-π MODEL'}
                  </text>

                  {/* High-Frequency Cµ bridging Base (x=150) to Collector (x=490) */}
                  {showBjtHfCaps && (
                    <g>
                      <path
                        d="M 150 96 L 150 48 L 308 48 M 322 48 L 490 48 L 490 96"
                        fill="none"
                        stroke="#dc2626"
                        strokeWidth="2"
                      />
                      <line x1="308" y1="36" x2="308" y2="60" stroke="#dc2626" strokeWidth="2.5" />
                      <line x1="322" y1="36" x2="322" y2="60" stroke="#dc2626" strokeWidth="2.5" />
                      <circle cx="150" cy="96" r="3.5" fill="#dc2626" />
                      <circle cx="490" cy="96" r="3.5" fill="#dc2626" />
                      <text
                        x="315"
                        y="30"
                        textAnchor="middle"
                        fill="#b91c1c"
                        fontSize="12"
                        fontWeight="600"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {renderSvgNotation('Cµ (Miller feedback)', 12)}
                      </text>
                    </g>
                  )}

                  {/* Base terminal & input wire */}
                  <circle cx="54" cy="96" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="36"
                    y="100"
                    textAnchor="end"
                    fill="#0f172a"
                    fontSize="14"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    B
                  </text>
                  <line x1="59" y1="96" x2="210" y2="96" stroke="#0f172a" strokeWidth="2.2" />

                  {/* Base current ib arrow */}
                  <line
                    x1="78"
                    y1="82"
                    x2="118"
                    y2="82"
                    stroke="#4f46e5"
                    strokeWidth="2"
                    markerEnd="url(#bjt-arrow)"
                  />
                  <text
                    x="98"
                    y="74"
                    textAnchor="middle"
                    fill="#4338ca"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('ib', 12)}
                  </text>

                  {/* rπ vertical resistor at x=210 (y=96..220) */}
                  <path
                    d={verticalResistorPath(210, 96, 220)}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <circle cx="210" cy="96" r="3.5" fill="#0f172a" />
                  <circle cx="210" cy="220" r="3.5" fill="#0f172a" />

                  {/* rπ label & live value */}
                  <text
                    x="228"
                    y="152"
                    fill="#0f172a"
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('rπ', 13)}
                  </text>
                  <text
                    x="228"
                    y="170"
                    fill="#4338ca"
                    fontSize="11.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {formatResistance(rPiOhms)}
                  </text>

                  {/* vπ polarity indicators across rπ */}
                  <text
                    x="184"
                    y="118"
                    textAnchor="middle"
                    fill="#0284c7"
                    fontSize="14"
                    fontWeight="700"
                  >
                    +
                  </text>
                  <text
                    x="184"
                    y="162"
                    textAnchor="middle"
                    fill="#0284c7"
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('vπ', 13)}
                  </text>
                  <text
                    x="184"
                    y="206"
                    textAnchor="middle"
                    fill="#0284c7"
                    fontSize="14"
                    fontWeight="700"
                  >
                    −
                  </text>

                  {/* Optional Cπ in parallel with rπ at x=128 */}
                  {showBjtHfCaps && (
                    <g>
                      <line x1="128" y1="96" x2="128" y2="151" stroke="#0284c7" strokeWidth="2" />
                      <line x1="115" y1="151" x2="141" y2="151" stroke="#0284c7" strokeWidth="2.5" />
                      <line x1="115" y1="163" x2="141" y2="163" stroke="#0284c7" strokeWidth="2.5" />
                      <line x1="128" y1="163" x2="128" y2="220" stroke="#0284c7" strokeWidth="2" />
                      <circle cx="128" cy="96" r="3.5" fill="#0284c7" />
                      <circle cx="128" cy="220" r="3.5" fill="#0284c7" />
                      <text
                        x="108"
                        y="162"
                        textAnchor="end"
                        fill="#0369a1"
                        fontSize="12.5"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {renderSvgNotation('Cπ', 12.5)}
                      </text>
                    </g>
                  )}

                  {/* Dependent Current Source Diamond at x=365, cy=158 */}
                  <line x1="365" y1="96" x2="365" y2="126" stroke="#0f172a" strokeWidth="2.2" />
                  <polygon
                    points="365,126 397,158 365,190 333,158"
                    fill="#eef2ff"
                    stroke="#4338ca"
                    strokeWidth="2.2"
                  />
                  <line
                    x1="365"
                    y1="141"
                    x2="365"
                    y2="173"
                    stroke="#4338ca"
                    strokeWidth="2.2"
                    markerEnd="url(#bjt-arrow)"
                  />
                  <line x1="365" y1="190" x2="365" y2="220" stroke="#0f172a" strokeWidth="2.2" />
                  <circle cx="365" cy="96" r="3.5" fill="#0f172a" />
                  <circle cx="365" cy="220" r="3.5" fill="#0f172a" />

                  {/* gm·vπ label */}
                  <text
                    x="408"
                    y="150"
                    fill="#312e81"
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('gm·vπ', 13)}
                  </text>
                  <text
                    x="408"
                    y="168"
                    fill="#64748b"
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('(= β·ib)', 11)}
                  </text>

                  {/* Top collector rail from dependent source to C terminal */}
                  <line x1="365" y1="96" x2="584" y2="96" stroke="#0f172a" strokeWidth="2.2" />

                  {/* ro vertical resistor at x=512 (y=96..220) */}
                  <path
                    d={verticalResistorPath(512, 96, 220)}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <circle cx="512" cy="96" r="3.5" fill="#0f172a" />
                  <circle cx="512" cy="220" r="3.5" fill="#0f172a" />
                  <text
                    x="530"
                    y="152"
                    fill="#0f172a"
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('ro', 13)}
                  </text>
                  <text
                    x="530"
                    y="170"
                    fill="#059669"
                    fontSize="11.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {formatResistance(roBjtOhms)}
                  </text>

                  {/* Collector current ic arrow & C terminal */}
                  <line
                    x1="572"
                    y1="82"
                    x2="532"
                    y2="82"
                    stroke="#4f46e5"
                    strokeWidth="2"
                    markerEnd="url(#bjt-arrow)"
                  />
                  <text
                    x="552"
                    y="74"
                    textAnchor="middle"
                    fill="#4338ca"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('ic', 12)}
                  </text>
                  <circle cx="589" cy="96" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="606"
                    y="100"
                    fill="#0f172a"
                    fontSize="14"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    C
                  </text>

                  {/* Common Emitter Rail + Emitter Terminal */}
                  <line x1="128" y1="220" x2="512" y2="220" stroke="#0f172a" strokeWidth="2.2" />
                  <line x1="315" y1="220" x2="315" y2="248" stroke="#0f172a" strokeWidth="2.2" />
                  <circle cx="315" cy="220" r="3.5" fill="#0f172a" />
                  <circle cx="315" cy="252" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="332"
                    y="257"
                    fill="#0f172a"
                    fontSize="14"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    E (Common Emitter Node)
                  </text>
                </svg>
              </div>

              {/* Live Q-Point Calculator & Equations */}
              <div className="xl:col-span-5 space-y-4">
                <div className="rounded-xl border border-slate-200 p-4 space-y-3.5 bg-white">
                  <div className="text-xs font-semibold text-slate-800">
                    Interactive DC Q-Point → Small-Signal Parameters
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600">
                          DC Collector Current (<MathFormula formula="ICQ" />)
                        </span>
                        <span className="font-mono font-semibold text-indigo-700">
                          {icqMa.toFixed(1)} mA
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.2}
                        max={10}
                        step={0.2}
                        value={icqMa}
                        onChange={(e) => setIcqMa(parseFloat(e.target.value))}
                        className="w-full accent-indigo-600"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600">
                          AC Current Gain (<MathFormula formula="β" />)
                        </span>
                        <span className="font-mono font-semibold text-indigo-700">
                          {beta}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={50}
                        max={300}
                        step={10}
                        value={beta}
                        onChange={(e) => setBeta(parseInt(e.target.value, 10))}
                        className="w-full accent-indigo-600"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600">
                          Early Voltage (<MathFormula formula="VA" />)
                        </span>
                        <span className="font-mono font-semibold text-emerald-700">
                          {earlyV} V
                        </span>
                      </div>
                      <input
                        type="range"
                        min={50}
                        max={200}
                        step={10}
                        value={earlyV}
                        onChange={(e) => setEarlyV(parseInt(e.target.value, 10))}
                        className="w-full accent-emerald-600"
                      />
                    </div>
                  </div>

                  {/* Computed Readout Grid */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                    <div className="rounded-lg bg-indigo-50/70 border border-indigo-200/70 p-2.5">
                      <div className="text-[11px] text-slate-600">
                        <MathFormula formula="gm = ICQ / VT" />
                      </div>
                      <div className="mt-0.5 text-sm font-bold font-mono text-indigo-900">
                        {gmBjtMaV.toFixed(1)} mA/V
                      </div>
                    </div>
                    <div className="rounded-lg bg-sky-50/70 border border-sky-200/70 p-2.5">
                      <div className="text-[11px] text-slate-600">
                        <MathFormula formula="rπ = β / gm" />
                      </div>
                      <div className="mt-0.5 text-sm font-bold font-mono text-sky-900">
                        {formatResistance(rPiOhms)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/70 p-2.5">
                      <div className="text-[11px] text-slate-600">
                        <MathFormula formula="ro = VA / ICQ" />
                      </div>
                      <div className="mt-0.5 text-sm font-bold font-mono text-emerald-900">
                        {formatResistance(roBjtOhms)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-amber-50/70 border border-amber-200/80 p-3.5 text-xs text-amber-950 leading-relaxed">
                  <span className="font-bold">Key Exam Insight: </span>
                  <RichMathText
                    inline
                    text="Increasing `ICQ` raises `gm` (more gain) but lowers `rπ` (lower input resistance and heavier loading on the previous stage). At high frequencies, `Cµ` is multiplied by `(1 − Av)` via Miller’s Theorem."
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== MODEL 2: BJT T-MODEL & H-PARAMETERS ==================== */}
        {activeModel === 'bjt-t-hparam' && (
          <div className="space-y-6">
            <div>
              <h4 className="text-base font-bold text-slate-900">
                BJT T-Model (<MathFormula formula="re" /> Model) &amp; Common-Emitter{' '}
                <MathFormula formula="h" />-Parameter Model
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Use the T-Model whenever an unbypassed emitter resistor is present (Common-Base, Emitter Follower, Differential Pair), and the <MathFormula formula="h" />-parameter model when reading datasheet specifications.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Left: T-Model Schematic */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-slate-800">
                    BJT T-MODEL (<MathFormula formula="re" /> EQUIVALENT)
                  </span>
                  <span className="font-mono text-indigo-700 font-semibold">
                    <MathFormula formula="re" /> = {reOhms.toFixed(1)} Ω
                  </span>
                </div>
                <svg
                  viewBox="0 0 420 250"
                  className="w-full h-auto"
                  role="img"
                  aria-label="BJT T-Model small-signal equivalent circuit"
                >
                  <defs>
                    <marker
                      id="t-arrow"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#4f46e5" />
                    </marker>
                  </defs>

                  {/* Collector terminal at top (x=230, y=28) */}
                  <circle cx="230" cy="28" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="246"
                    y="33"
                    fill="#0f172a"
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    C
                  </text>
                  <line x1="230" y1="33" x2="230" y2="56" stroke="#0f172a" strokeWidth="2.2" />

                  {/* Dependent current source α·ie (y=56..114) */}
                  <polygon
                    points="230,56 260,85 230,114 200,85"
                    fill="#eef2ff"
                    stroke="#4338ca"
                    strokeWidth="2.2"
                  />
                  <line
                    x1="230"
                    y1="70"
                    x2="230"
                    y2="98"
                    stroke="#4338ca"
                    strokeWidth="2"
                    markerEnd="url(#t-arrow)"
                  />
                  <text
                    x="272"
                    y="83"
                    fill="#312e81"
                    fontSize="12.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('α·ie', 12.5)}
                  </text>
                  <text
                    x="272"
                    y="99"
                    fill="#64748b"
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('(= gm·vπ)', 11)}
                  </text>

                  {/* Center junction node (x=230, y=132) */}
                  <line x1="230" y1="114" x2="230" y2="142" stroke="#0f172a" strokeWidth="2.2" />
                  <circle cx="230" cy="132" r="3.5" fill="#0f172a" />

                  {/* Base branch left (x=72..230, y=132) */}
                  <line x1="72" y1="132" x2="230" y2="132" stroke="#0f172a" strokeWidth="2.2" />
                  <circle cx="67" cy="132" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="48"
                    y="137"
                    textAnchor="end"
                    fill="#0f172a"
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    B
                  </text>
                  <line
                    x1="96"
                    y1="118"
                    x2="136"
                    y2="118"
                    stroke="#4f46e5"
                    strokeWidth="2"
                    markerEnd="url(#t-arrow)"
                  />
                  <text
                    x="116"
                    y="110"
                    textAnchor="middle"
                    fill="#4338ca"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('ib', 12)}
                  </text>

                  {/* Emitter resistor re vertical (x=230, y=142..216) */}
                  <path
                    d={verticalResistorPath(230, 142, 216)}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <text
                    x="248"
                    y="176"
                    fill="#0f172a"
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('re', 13)}
                  </text>
                  <text
                    x="248"
                    y="194"
                    fill="#4338ca"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('= α / gm', 11)}
                  </text>

                  {/* ie arrow */}
                  <line
                    x1="210"
                    y1="194"
                    x2="210"
                    y2="220"
                    stroke="#4f46e5"
                    strokeWidth="2"
                    markerEnd="url(#t-arrow)"
                  />
                  <text
                    x="196"
                    y="212"
                    textAnchor="end"
                    fill="#4338ca"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('ie', 12)}
                  </text>

                  {/* Emitter terminal at bottom */}
                  <circle cx="230" cy="221" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="246"
                    y="226"
                    fill="#0f172a"
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    E
                  </text>
                </svg>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Best for <strong>Common-Base</strong> (<MathFormula formula="Ri ≈ re" />) and <strong>Emitter-Follower / Differential Pairs</strong> where signal enters or exits the emitter node.
                </p>
              </div>

              {/* Right: CE h-Parameter Schematic */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-slate-800">
                    COMMON-EMITTER <MathFormula formula="h" />-PARAMETER MODEL
                  </span>
                  <span className="font-mono text-emerald-700 font-semibold">
                    <MathFormula formula="hfe" /> = {beta}
                  </span>
                </div>
                <svg
                  viewBox="0 0 460 250"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Common-Emitter h-parameter small-signal equivalent circuit"
                >
                  <defs>
                    <marker
                      id="h-arrow"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#059669" />
                    </marker>
                  </defs>

                  {/* Base input terminal & horizontal hie resistor */}
                  <circle cx="38" cy="78" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="22"
                    y="83"
                    textAnchor="end"
                    fill="#0f172a"
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    B
                  </text>
                  <path
                    d={horizontalResistorPath(43, 155, 78)}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <text
                    x="99"
                    y="60"
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="12.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('hie ≈ rπ', 12.5)}
                  </text>

                  {/* Vertical reverse voltage source hre·vce */}
                  <line x1="155" y1="78" x2="155" y2="112" stroke="#0f172a" strokeWidth="2.2" />
                  <polygon
                    points="155,112 181,138 155,164 129,138"
                    fill="#f8fafc"
                    stroke="#64748b"
                    strokeWidth="2"
                  />
                  <text x="155" y="132" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700">
                    +
                  </text>
                  <text x="155" y="152" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700">
                    −
                  </text>
                  <line x1="155" y1="164" x2="155" y2="200" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="118"
                    y="138"
                    textAnchor="end"
                    fill="#64748b"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('hre·vce', 11)}
                  </text>
                  <text
                    x="118"
                    y="153"
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    (≈ 0)
                  </text>

                  {/* Output dependent current source hfe·ib */}
                  <line x1="268" y1="78" x2="268" y2="108" stroke="#0f172a" strokeWidth="2.2" />
                  <polygon
                    points="268,108 296,138 268,168 240,138"
                    fill="#ecfdf5"
                    stroke="#059669"
                    strokeWidth="2.2"
                  />
                  <line
                    x1="268"
                    y1="122"
                    x2="268"
                    y2="152"
                    stroke="#059669"
                    strokeWidth="2"
                    markerEnd="url(#h-arrow)"
                  />
                  <line x1="268" y1="168" x2="268" y2="200" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="268"
                    y="62"
                    textAnchor="middle"
                    fill="#047857"
                    fontSize="12.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('hfe·ib', 12.5)}
                  </text>

                  {/* Collector top rail + 1/hoe resistor */}
                  <line x1="268" y1="78" x2="418" y2="78" stroke="#0f172a" strokeWidth="2.2" />
                  <path
                    d={verticalResistorPath(366, 78, 200)}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <circle cx="366" cy="78" r="3.5" fill="#0f172a" />
                  <circle cx="366" cy="200" r="3.5" fill="#0f172a" />
                  <text
                    x="384"
                    y="136"
                    fill="#0f172a"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('1 / hoe', 12)}
                  </text>
                  <text
                    x="384"
                    y="153"
                    fill="#059669"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('(= ro)', 11)}
                  </text>

                  {/* Collector terminal */}
                  <circle cx="423" cy="78" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="440"
                    y="83"
                    fill="#0f172a"
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    C
                  </text>

                  {/* Common Emitter Rail */}
                  <line x1="43" y1="200" x2="418" y2="200" stroke="#0f172a" strokeWidth="2.2" />
                  <line x1="230" y1="200" x2="230" y2="224" stroke="#0f172a" strokeWidth="2.2" />
                  <circle cx="230" cy="200" r="3.5" fill="#0f172a" />
                  <circle cx="230" cy="228" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="246"
                    y="233"
                    fill="#0f172a"
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    E
                  </text>
                </svg>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Exact black-box two-port matrix for CE stages; in simplified exam analysis, <MathFormula formula="hre ≈ 0" /> and <MathFormula formula="1 / hoe = ro" />.
                </p>
              </div>
            </div>

            {/* Conversion Reference Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="px-4 py-2.5">Physical Quantity</th>
                    <th className="px-4 py-2.5">Hybrid-π Symbol</th>
                    <th className="px-4 py-2.5">T-Model Symbol</th>
                    <th className="px-4 py-2.5">CE <MathFormula formula="h" />-Parameter</th>
                    <th className="px-4 py-2.5">Current Value (from Q-Point)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-800">Base Input Resistance</td>
                    <td className="px-4 py-2.5"><MathFormula formula="rπ = β / gm" /></td>
                    <td className="px-4 py-2.5"><MathFormula formula="(β + 1) · re" /></td>
                    <td className="px-4 py-2.5"><MathFormula formula="hie" /></td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-indigo-700">{formatResistance(rPiOhms)}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-800">Emitter Input Resistance</td>
                    <td className="px-4 py-2.5"><MathFormula formula="rπ / (β + 1)" /></td>
                    <td className="px-4 py-2.5"><MathFormula formula="re = VT / IEQ" /></td>
                    <td className="px-4 py-2.5"><MathFormula formula="hie / (1 + hfe)" /></td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-indigo-700">{reOhms.toFixed(1)} Ω</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-800">Forward Current Gain</td>
                    <td className="px-4 py-2.5"><MathFormula formula="β = gm · rπ" /></td>
                    <td className="px-4 py-2.5"><MathFormula formula="α / (1 − α)" /></td>
                    <td className="px-4 py-2.5"><MathFormula formula="hfe" /></td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-indigo-700">{beta}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-800">Output Resistance / Conductance</td>
                    <td className="px-4 py-2.5"><MathFormula formula="ro = VA / ICQ" /></td>
                    <td className="px-4 py-2.5"><MathFormula formula="ro" /> (C to E)</td>
                    <td className="px-4 py-2.5"><MathFormula formula="hoe = 1 / ro" /></td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-emerald-700">
                      {formatResistance(roBjtOhms)} ({hoeMicroS.toFixed(1)} µS)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== MODEL 3: MOSFET SMALL-SIGNAL MODEL ==================== */}
        {activeModel === 'mosfet-hybrid-pi' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  MOSFET Small-Signal Hybrid-π Equivalent Circuit
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Essential prerequisite for Unit 1’s MOS Differential Pair: insulated oxide gate draws zero low-frequency current (<MathFormula formula="ig = 0" />).
                </p>
              </div>
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/80 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowMosHfCaps(false)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    !showMosHfCaps
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Midband (Open Gate)
                </button>
                <button
                  type="button"
                  onClick={() => setShowMosHfCaps(true)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    showMosHfCaps
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  High-Frequency (+ <MathFormula formula="Cgs, Cgd" className={showMosHfCaps ? 'text-white' : 'text-slate-700'} />)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* MOSFET SVG Schematic */}
              <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <svg
                  viewBox="0 0 640 275"
                  className="w-full h-auto"
                  role="img"
                  aria-label="MOSFET small-signal hybrid-pi equivalent circuit"
                >
                  <defs>
                    <marker
                      id="mos-arrow"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0284c7" />
                    </marker>
                  </defs>

                  <text
                    x="16"
                    y="22"
                    fill="#475569"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {showMosHfCaps ? (
                      'HIGH-FREQUENCY MOSFET HYBRID-π MODEL'
                    ) : (
                      <>
                        MIDBAND MOSFET HYBRID-π MODEL ({renderSvgNotation('Ri → ∞', 11)})
                      </>
                    )}
                  </text>

                  {/* Optional Cgd bridging Gate to Drain */}
                  {showMosHfCaps && (
                    <g>
                      <path
                        d="M 176 96 L 176 48 L 308 48 M 322 48 L 490 48 L 490 96"
                        fill="none"
                        stroke="#dc2626"
                        strokeWidth="2"
                      />
                      <line x1="308" y1="36" x2="308" y2="60" stroke="#dc2626" strokeWidth="2.5" />
                      <line x1="322" y1="36" x2="322" y2="60" stroke="#dc2626" strokeWidth="2.5" />
                      <circle cx="176" cy="96" r="3.5" fill="#dc2626" />
                      <circle cx="490" cy="96" r="3.5" fill="#dc2626" />
                      <text
                        x="315"
                        y="30"
                        textAnchor="middle"
                        fill="#b91c1c"
                        fontSize="12"
                        fontWeight="600"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {renderSvgNotation('Cgd (Gate–Drain overlap)', 12)}
                      </text>
                    </g>
                  )}

                  {/* Gate Terminal & Open-Circuit Input */}
                  <circle cx="58" cy="96" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="40"
                    y="101"
                    textAnchor="end"
                    fill="#0f172a"
                    fontSize="14"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    G
                  </text>
                  <line x1="63" y1="96" x2="210" y2="96" stroke="#0f172a" strokeWidth="2.2" />
                  <circle cx="210" cy="96" r="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />

                  <text
                    x="118"
                    y="80"
                    textAnchor="middle"
                    fill="#0369a1"
                    fontSize="11.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('ig = 0', 11.5)}
                  </text>

                  {/* Open circuit gap + vgs labels */}
                  {showMosHfCaps ? (
                    <g>
                      <line x1="176" y1="96" x2="176" y2="151" stroke="#0284c7" strokeWidth="2" />
                      <line x1="163" y1="151" x2="189" y2="151" stroke="#0284c7" strokeWidth="2.5" />
                      <line x1="163" y1="163" x2="189" y2="163" stroke="#0284c7" strokeWidth="2.5" />
                      <line x1="176" y1="163" x2="176" y2="220" stroke="#0284c7" strokeWidth="2" />
                      <circle cx="176" cy="220" r="3.5" fill="#0284c7" />
                      <text
                        x="154"
                        y="162"
                        textAnchor="end"
                        fill="#0369a1"
                        fontSize="12.5"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {renderSvgNotation('Cgs', 12.5)}
                      </text>
                    </g>
                  ) : (
                    <text
                      x="130"
                      y="162"
                      textAnchor="middle"
                      fill="#64748b"
                      fontSize="11.5"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      Open Circuit (SiO₂)
                    </text>
                  )}

                  <text x="210" y="122" textAnchor="middle" fill="#0284c7" fontSize="14" fontWeight="700">
                    +
                  </text>
                  <text
                    x="210"
                    y="162"
                    textAnchor="middle"
                    fill="#0284c7"
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('vgs', 13.5)}
                  </text>
                  <text x="210" y="204" textAnchor="middle" fill="#0284c7" fontSize="14" fontWeight="700">
                    −
                  </text>

                  {/* Dependent Current Source gm·vgs at x=365 */}
                  <line x1="365" y1="96" x2="365" y2="126" stroke="#0f172a" strokeWidth="2.2" />
                  <polygon
                    points="365,126 397,158 365,190 333,158"
                    fill="#f0f9ff"
                    stroke="#0284c7"
                    strokeWidth="2.2"
                  />
                  <line
                    x1="365"
                    y1="141"
                    x2="365"
                    y2="173"
                    stroke="#0284c7"
                    strokeWidth="2.2"
                    markerEnd="url(#mos-arrow)"
                  />
                  <line x1="365" y1="190" x2="365" y2="220" stroke="#0f172a" strokeWidth="2.2" />
                  <circle cx="365" cy="96" r="3.5" fill="#0f172a" />
                  <circle cx="365" cy="220" r="3.5" fill="#0f172a" />

                  <text
                    x="408"
                    y="153"
                    fill="#0c4a6e"
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('gm·vgs', 13)}
                  </text>
                  <text
                    x="408"
                    y="170"
                    fill="#0369a1"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {gmMosMaV.toFixed(1)} mA/V
                  </text>

                  {/* Drain rail & ro */}
                  <line x1="365" y1="96" x2="584" y2="96" stroke="#0f172a" strokeWidth="2.2" />
                  <path
                    d={verticalResistorPath(512, 96, 220)}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <circle cx="512" cy="96" r="3.5" fill="#0f172a" />
                  <circle cx="512" cy="220" r="3.5" fill="#0f172a" />
                  <text
                    x="530"
                    y="152"
                    fill="#0f172a"
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation('ro', 13)}
                  </text>
                  <text
                    x="530"
                    y="170"
                    fill="#059669"
                    fontSize="11.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {formatResistance(roMosOhms)}
                  </text>

                  {/* Drain terminal */}
                  <circle cx="589" cy="96" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="606"
                    y="101"
                    fill="#0f172a"
                    fontSize="14"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    D
                  </text>

                  {/* Source rail */}
                  <line x1="176" y1="220" x2="512" y2="220" stroke="#0f172a" strokeWidth="2.2" />
                  <line x1="315" y1="220" x2="315" y2="248" stroke="#0f172a" strokeWidth="2.2" />
                  <circle cx="315" cy="220" r="3.5" fill="#0f172a" />
                  <circle cx="315" cy="252" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                  <text
                    x="332"
                    y="257"
                    fill="#0f172a"
                    fontSize="14"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    S (Common Source Node)
                  </text>
                </svg>
              </div>

              {/* MOSFET Interactive Controls */}
              <div className="xl:col-span-5 space-y-4">
                <div className="rounded-xl border border-slate-200 p-4 space-y-3.5 bg-white">
                  <div className="text-xs font-semibold text-slate-800">
                    MOSFET Saturation Bias → Small-Signal Values
                  </div>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600">
                          DC Drain Current (<MathFormula formula="IDQ" />)
                        </span>
                        <span className="font-mono font-semibold text-sky-700">
                          {idqMa.toFixed(1)} mA
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.2}
                        max={5}
                        step={0.2}
                        value={idqMa}
                        onChange={(e) => setIdqMa(parseFloat(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600">
                          Overdrive Voltage (<MathFormula formula="VOV = VGS − Vth" />)
                        </span>
                        <span className="font-mono font-semibold text-sky-700">
                          {vovV.toFixed(2)} V
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.1}
                        max={0.6}
                        step={0.05}
                        value={vovV}
                        onChange={(e) => setVovV(parseFloat(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600">
                          Channel-Length Modulation (λ)
                        </span>
                        <span className="font-mono font-semibold text-emerald-700">
                          {lambdaPerV.toFixed(3)} V⁻¹
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.005}
                        max={0.05}
                        step={0.005}
                        value={lambdaPerV}
                        onChange={(e) => setLambdaPerV(parseFloat(e.target.value))}
                        className="w-full accent-emerald-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                    <div className="rounded-lg bg-sky-50/70 border border-sky-200/70 p-2.5">
                      <div className="text-[11px] text-slate-600">
                        <MathFormula formula="gm = 2·IDQ / VOV" />
                      </div>
                      <div className="mt-0.5 text-sm font-bold font-mono text-sky-900">
                        {gmMosMaV.toFixed(1)} mA/V
                      </div>
                    </div>
                    <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/70 p-2.5">
                      <div className="text-[11px] text-slate-600">
                        <MathFormula formula="ro = 1 / (λ·IDQ)" />
                      </div>
                      <div className="mt-0.5 text-sm font-bold font-mono text-emerald-900">
                        {formatResistance(roMosOhms)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-sky-50/70 border border-sky-200/80 p-3.5 text-xs text-sky-950 leading-relaxed">
                  <span className="font-bold">BJT vs. MOSFET Comparison: </span>
                  <RichMathText
                    inline
                    text="At the same DC bias current, a BJT gives ~5–10× larger `gm` than a MOSFET, while a MOSFET draws zero gate current (`Ri → ∞`), eliminating DC input loading."
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== MODEL 4: SOURCE & TWO-PORT AMPLIFIER ==================== */}
        {activeModel === 'source-twoport' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Real-World Signal Source &amp; Two-Port Voltage Amplifier Model
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  The bridge from Circuit Theory to Unit 1: every sensor/antenna plus every amplifier stage reduces to this exact loading chain.
                </p>
              </div>
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/80 shrink-0">
                <button
                  type="button"
                  onClick={() => setSourceType('thevenin')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    sourceType === 'thevenin'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Thévenin Source (<MathFormula formula="vs, Rs" />)
                </button>
                <button
                  type="button"
                  onClick={() => setSourceType('norton')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    sourceType === 'norton'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Norton Source (<MathFormula formula="isig, Rs" className={sourceType === 'norton' ? 'text-white' : 'text-slate-700'} />)
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <svg
                viewBox="0 0 820 245"
                className="w-full h-auto"
                role="img"
                aria-label="Signal source connected to two-port voltage amplifier model and load resistor"
              >
                {/* Dashed enclosures for 3 subsystems */}
                <rect
                  x="16"
                  y="32"
                  width="214"
                  height="194"
                  rx="10"
                  fill="#ffffff"
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />
                <text
                  x="123"
                  y="24"
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {sourceType === 'thevenin'
                    ? 'SIGNAL SOURCE (THÉVENIN)'
                    : 'SIGNAL SOURCE (NORTON)'}
                </text>

                <rect
                  x="252"
                  y="32"
                  width="396"
                  height="194"
                  rx="10"
                  fill="#eef2ff"
                  fillOpacity="0.45"
                  stroke="#6366f1"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
                <text
                  x="450"
                  y="24"
                  textAnchor="middle"
                  fill="#4338ca"
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  TWO-PORT VOLTAGE AMPLIFIER MODEL
                </text>

                <rect
                  x="670"
                  y="32"
                  width="134"
                  height="194"
                  rx="10"
                  fill="#ecfdf5"
                  fillOpacity="0.5"
                  stroke="#10b981"
                  strokeWidth="1.6"
                  strokeDasharray="6 4"
                />
                <text
                  x="737"
                  y="24"
                  textAnchor="middle"
                  fill="#047857"
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  OUTPUT LOAD
                </text>

                {/* Signal Source internals */}
                {sourceType === 'thevenin' ? (
                  <g>
                    {/* Voltage source circle at (72, 134) */}
                    <line x1="72" y1="80" x2="72" y2="110" stroke="#0f172a" strokeWidth="2.2" />
                    <circle cx="72" cy="134" r="24" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                    <text x="72" y="127" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">
                      +
                    </text>
                    <text x="72" y="150" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="700">
                      −
                    </text>
                    <line x1="72" y1="158" x2="72" y2="196" stroke="#0f172a" strokeWidth="2.2" />
                    <text
                      x="38"
                      y="139"
                      textAnchor="middle"
                      fill="#0f172a"
                      fontSize="13"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {renderSvgNotation('vs', 13)}
                    </text>
                    {/* Series Rs resistor */}
                    <path
                      d={horizontalResistorPath(72, 208, 80)}
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    <text
                      x="140"
                      y="64"
                      textAnchor="middle"
                      fill="#0f172a"
                      fontSize="13"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {renderSvgNotation('Rs', 13)}
                    </text>
                    <line x1="208" y1="80" x2="318" y2="80" stroke="#0f172a" strokeWidth="2.2" />
                    <line x1="72" y1="196" x2="318" y2="196" stroke="#0f172a" strokeWidth="2.2" />
                  </g>
                ) : (
                  <g>
                    {/* Norton current source circle at (72, 138) */}
                    <line x1="72" y1="80" x2="72" y2="114" stroke="#0f172a" strokeWidth="2.2" />
                    <circle cx="72" cy="138" r="24" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                    <line x1="72" y1="152" x2="72" y2="124" stroke="#4338ca" strokeWidth="2.2" />
                    <path d="M 67 130 L 72 121 L 77 130 z" fill="#4338ca" />
                    <line x1="72" y1="162" x2="72" y2="196" stroke="#0f172a" strokeWidth="2.2" />
                    <text
                      x="36"
                      y="142"
                      textAnchor="middle"
                      fill="#4338ca"
                      fontSize="12.5"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {renderSvgNotation('isig', 12.5)}
                    </text>
                    {/* Parallel Rs resistor at x=166 */}
                    <line x1="72" y1="80" x2="318" y2="80" stroke="#0f172a" strokeWidth="2.2" />
                    <path
                      d={verticalResistorPath(166, 80, 196)}
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    <circle cx="166" cy="80" r="3.5" fill="#0f172a" />
                    <circle cx="166" cy="196" r="3.5" fill="#0f172a" />
                    <text
                      x="184"
                      y="142"
                      fill="#0f172a"
                      fontSize="13"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {renderSvgNotation('Rs', 13)}
                    </text>
                    <line x1="72" y1="196" x2="318" y2="196" stroke="#0f172a" strokeWidth="2.2" />
                  </g>
                )}

                {/* Amplifier Input Port Ri at x=318 */}
                <circle cx="252" cy="80" r="4" fill="#ffffff" stroke="#4338ca" strokeWidth="2" />
                <circle cx="252" cy="196" r="4" fill="#ffffff" stroke="#4338ca" strokeWidth="2" />
                <path
                  d={verticalResistorPath(318, 80, 196)}
                  fill="none"
                  stroke="#4338ca"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <text x="286" y="108" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700">
                  +
                </text>
                <text
                  x="286"
                  y="142"
                  textAnchor="middle"
                  fill="#4338ca"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('vi', 13)}
                </text>
                <text x="286" y="178" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700">
                  −
                </text>
                <text
                  x="336"
                  y="142"
                  fill="#312e81"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('Ri', 13)}
                </text>

                {/* Dependent Voltage Source Avo·vi at x=456 */}
                <line x1="456" y1="80" x2="456" y2="108" stroke="#0f172a" strokeWidth="2.2" />
                <polygon
                  points="456,108 486,138 456,168 426,138"
                  fill="#ffffff"
                  stroke="#4338ca"
                  strokeWidth="2.2"
                />
                <text x="456" y="131" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700">
                  +
                </text>
                <text x="456" y="154" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700">
                  −
                </text>
                <line x1="456" y1="168" x2="456" y2="196" stroke="#0f172a" strokeWidth="2.2" />
                <text
                  x="416"
                  y="142"
                  textAnchor="end"
                  fill="#312e81"
                  fontSize="12.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('Avo·vi', 12.5)}
                </text>

                {/* Output series resistance Ro */}
                <path
                  d={horizontalResistorPath(456, 616, 80)}
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <text
                  x="536"
                  y="64"
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('Ro', 13)}
                </text>

                {/* Output port rails to Load RL */}
                <line x1="616" y1="80" x2="736" y2="80" stroke="#0f172a" strokeWidth="2.2" />
                <line x1="456" y1="196" x2="736" y2="196" stroke="#0f172a" strokeWidth="2.2" />
                <circle cx="648" cy="80" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2" />
                <circle cx="648" cy="196" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2" />

                {/* Load RL resistor at x=736 */}
                <path
                  d={verticalResistorPath(736, 80, 196)}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <text x="706" y="108" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="700">
                  +
                </text>
                <text
                  x="706"
                  y="142"
                  textAnchor="middle"
                  fill="#047857"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('vL', 13)}
                </text>
                <text x="706" y="178" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="700">
                  −
                </text>
                <text
                  x="756"
                  y="142"
                  fill="#065f46"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('RL', 13)}
                </text>
              </svg>
            </div>

            {/* 3 Governing Equations Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3.5">
                <div className="text-[11px] font-semibold text-slate-500 mb-1">
                  1. Source Conversion &amp; Input Divider
                </div>
                <div className="text-xs font-medium">
                  <MathFormula formula="vi = vs · Ri / (Rs + Ri)" />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-600">
                  Need <MathFormula formula="Ri ≫ Rs" /> to capture almost all of <MathFormula formula="vs" />. (Norton equivalence: <MathFormula formula="isig = vs / Rs" />.)
                </p>
              </div>

              <div className="rounded-lg bg-indigo-50/70 border border-indigo-200/70 p-3.5">
                <div className="text-[11px] font-semibold text-indigo-700 mb-1">
                  2. Output Divider Into Load
                </div>
                <div className="text-xs font-medium">
                  <MathFormula formula="vL = (Avo·vi) · RL / (Ro + RL)" />
                </div>
                <p className="mt-1.5 text-[11px] text-indigo-900/80">
                  Need <MathFormula formula="Ro ≪ RL" /> so amplified voltage reaches <MathFormula formula="RL" /> instead of dropping across <MathFormula formula="Ro" />.
                </p>
              </div>

              <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/70 p-3.5">
                <div className="text-[11px] font-semibold text-emerald-700 mb-1">
                  3. Overall Loaded Voltage Gain
                </div>
                <div className="text-xs font-medium">
                  <MathFormula formula="vL / vs = [Ri/(Rs+Ri)] · Avo · [RL/(Ro+RL)]" />
                </div>
                <p className="mt-1.5 text-[11px] text-emerald-900/80">
                  This exact equation is why Unit 1 introduces multistage cascades with dedicated input/output buffers.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
