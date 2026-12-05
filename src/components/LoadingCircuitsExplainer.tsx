import React from 'react';
import { AlertTriangle, CheckCircle2, Lightbulb, Zap } from 'lucide-react';
import { MathFormula, renderSvgNotation } from './MathFormula';

interface LoadingCircuitsExplainerProps {
  sourceName: string;
  loadName: string;
  vsVolts: number;
  rsOhm: number;
  ri1Ohm: number;
  vi1Volts: number;
  sourceTransfer: number;
  stageCount: 1 | 2 | 3;
  vOutOpenVolts: number;
  roLastOhm: number;
  rLoadOhm: number;
  vLoadVolts: number;
  loadTransfer: number;
  activePresetId: string;
  onSelectSingleMismatch: () => void;
  onSelectProper3Stage: () => void;
}

function fmtVolts(volts: number): string {
  const abs = Math.abs(volts);
  if (abs >= 1) return `${volts.toFixed(2)} V`;
  if (abs >= 1e-3) return `${(volts * 1e3).toFixed(2)} mV`;
  return `${(volts * 1e6).toFixed(1)} µV`;
}

function fmtOhms(ohms: number): string {
  if (ohms >= 1e6) return `${(ohms / 1e6).toFixed(2)} MΩ`;
  if (ohms >= 1e3) {
    const k = ohms / 1e3;
    return `${Number.isInteger(k) ? k.toFixed(0) : k.toFixed(1)} kΩ`;
  }
  return `${ohms.toFixed(0)} Ω`;
}

/** Standard IEEE horizontal zigzag resistor path of total width 56px starting at (x, y). */
function horizResistor(x: number, y: number): string {
  return `M ${x} ${y} l 6 0 l 4 -8 l 7 16 l 7 -16 l 7 16 l 7 -16 l 7 16 l 4 -8 l 7 0`;
}

/** Standard IEEE vertical zigzag resistor path of total height 56px starting at (x, y). */
function vertResistor(x: number, y: number): string {
  return `M ${x} ${y} l 0 6 l 8 4 l -16 7 l 16 7 l -16 7 l 16 7 l -16 7 l 8 4 l 0 7`;
}

export const LoadingCircuitsExplainer: React.FC<LoadingCircuitsExplainerProps> = ({
  sourceName,
  loadName,
  vsVolts,
  rsOhm,
  ri1Ohm,
  vi1Volts,
  sourceTransfer,
  stageCount,
  vOutOpenVolts,
  roLastOhm,
  rLoadOhm,
  vLoadVolts,
  loadTransfer,
  activePresetId,
  onSelectSingleMismatch,
  onSelectProper3Stage,
}) => {
  const vRsDrop = Math.max(0, vsVolts - vi1Volts);
  const inputLostPct = Math.max(0, (1 - sourceTransfer) * 100);
  const inputKeptPct = Math.min(100, sourceTransfer * 100);
  const inputSevere = sourceTransfer < 0.5;

  const vRoDrop = Math.max(0, vOutOpenVolts - vLoadVolts);
  const outputLostPct = Math.max(0, (1 - loadTransfer) * 100);
  const outputKeptPct = Math.min(100, loadTransfer * 100);
  const outputSevere = loadTransfer < 0.5;

  const roSym = `Ro${stageCount}`;
  const voSym = `vo${stageCount}`;
  const vRoSym = `vRo${stageCount}`;

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-6">
      {/* Header + Quick Compare Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-indigo-600">
            <Zap className="w-3.5 h-3.5 shrink-0" />
            <span>Voltage-Divider Circuit Proof · Live Synced with Lab</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            03. Why a Single Stage Loses Signal: Input &amp; Output Loading Circuits
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-3xl">
            Every connection between two electronic blocks forms a simple <strong>2-resistor series voltage divider</strong>. In any series divider, <strong>the larger resistor always hogs the larger share of voltage</strong>. Toggle between the failing single stage and the buffered 3-stage cascade to watch both circuits react.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSelectSingleMismatch}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              activePresetId === 'single-mismatch'
                ? 'bg-rose-700 text-white border-rose-700'
                : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
            }`}
          >
            Inspect Failure (Single CE Stage)
          </button>
          <button
            type="button"
            onClick={onSelectProper3Stage}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              activePresetId === 'proper-3stage'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            Inspect Solution (3-Stage Cascade)
          </button>
        </div>
      </div>

      {/* Two Side-by-Side Equivalent Circuits + Step-by-Step Explanations */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* ================= CIRCUIT A: INPUT LOSS (SOURCE LOADING) ================= */}
        <article className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono font-semibold text-indigo-600">
                  Circuit A · Input Interface ({sourceName} → Stage 1)
                </div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900">
                  Input Loss (Source Loading Divider)
                </h4>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  inputSevere ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                {inputSevere ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {inputLostPct.toFixed(1)}% Lost Internally
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {inputKeptPct.toFixed(1)}% Captured
                  </>
                )}
              </span>
            </div>

            {/* Proper Textbook SVG Schematic: Input Voltage Divider */}
            <div className="rounded-lg border border-slate-200 bg-white p-2.5 overflow-x-auto">
              <svg
                viewBox="0 0 470 218"
                className="w-full min-w-[380px] h-auto select-none"
                role="img"
                aria-label="Thévenin equivalent input circuit showing source voltage vs in series with internal resistance Rs feeding amplifier input resistance Ri1"
              >
                {/* Left shaded region: Signal Source */}
                <rect
                  x="10"
                  y="12"
                  width="244"
                  height="194"
                  rx="8"
                  fill="#f8fafc"
                  stroke="#cbd5e1"
                  strokeWidth="1.2"
                  strokeDasharray="5 4"
                />
                <text
                  x="22"
                  y="30"
                  fill="#475569"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  Signal Source (Thévenin Model)
                </text>

                {/* Right shaded region: Stage 1 Input */}
                <rect
                  x="270"
                  y="12"
                  width="190"
                  height="194"
                  rx="8"
                  fill={inputSevere ? '#fef2f2' : '#ecfdf5'}
                  fillOpacity="0.55"
                  stroke={inputSevere ? '#fca5a5' : '#6ee7b7'}
                  strokeWidth="1.2"
                  strokeDasharray="5 4"
                />
                <text
                  x="282"
                  y="30"
                  fill={inputSevere ? '#991b1b' : '#065f46'}
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  Stage 1 Amplifier Input
                </text>

                {/* Ground rail */}
                <line x1="72" y1="172" x2="342" y2="172" stroke="#334155" strokeWidth="1.8" />
                {/* Ground symbol */}
                <line x1="208" y1="172" x2="208" y2="184" stroke="#334155" strokeWidth="1.8" />
                <line x1="196" y1="184" x2="220" y2="184" stroke="#334155" strokeWidth="1.8" />
                <line x1="200" y1="189" x2="216" y2="189" stroke="#334155" strokeWidth="1.4" />
                <line x1="204" y1="194" x2="212" y2="194" stroke="#334155" strokeWidth="1.2" />

                {/* AC Voltage Source vs */}
                <line x1="72" y1="74" x2="72" y2="100" stroke="#0f172a" strokeWidth="1.8" />
                <circle cx="72" cy="122" r="22" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
                {/* + and - polarity */}
                <text x="72" y="112" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700">
                  +
                </text>
                {/* Small sine wave inside source */}
                <path
                  d="M 62 123 q 5 -7 10 0 t 10 0"
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="1.6"
                />
                <text x="72" y="139" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700">
                  −
                </text>
                <line x1="72" y1="144" x2="72" y2="172" stroke="#0f172a" strokeWidth="1.8" />

                {/* Source label */}
                <text
                  x="43"
                  y="118"
                  textAnchor="end"
                  fill="#0f172a"
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('vs', 11.5)}
                </text>
                <text
                  x="43"
                  y="134"
                  textAnchor="end"
                  fill="#4f46e5"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {fmtVolts(vsVolts)}
                </text>

                {/* Top wire from source to Rs */}
                <line x1="72" y1="74" x2="140" y2="74" stroke="#0f172a" strokeWidth="1.8" />

                {/* Voltage drop callout across Rs (wasted drop!) */}
                <text
                  x="168"
                  y="52"
                  textAnchor="middle"
                  fill={inputSevere ? '#b91c1c' : '#64748b'}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation(`+ vRs = ${fmtVolts(vRsDrop)} −`, 10)}
                </text>

                {/* Horizontal IEEE Zigzag Resistor Rs */}
                <path
                  d={horizResistor(140, 74)}
                  fill="none"
                  stroke={inputSevere ? '#dc2626' : '#475569'}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <text
                  x="168"
                  y="101"
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation(`Rs = ${fmtOhms(rsOhm)}`, 11)}
                </text>
                <text
                  x="168"
                  y="116"
                  textAnchor="middle"
                  fill={inputSevere ? '#b91c1c' : '#64748b'}
                  fontSize="9.5"
                  fontFamily="DM Sans, sans-serif"
                >
                  {inputSevere ? '(Wastes voltage!)' : '(Small drop)'}
                </text>

                {/* Wire from Rs across port terminal to Ri1 */}
                <line x1="196" y1="74" x2="342" y2="74" stroke="#0f172a" strokeWidth="1.8" />
                {/* Input port terminal dots */}
                <circle cx="262" cy="74" r="3.8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
                <circle cx="262" cy="172" r="3.8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />

                {/* Vertical IEEE Zigzag Resistor Ri1 */}
                <line x1="342" y1="74" x2="342" y2="95" stroke="#0f172a" strokeWidth="1.8" />
                <path
                  d={vertResistor(342, 95)}
                  fill="none"
                  stroke={inputSevere ? '#d97706' : '#059669'}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <line x1="342" y1="151" x2="342" y2="172" stroke="#0f172a" strokeWidth="1.8" />

                {/* Ri1 resistance label on left of Ri1 */}
                <text
                  x="325"
                  y="119"
                  textAnchor="end"
                  fill="#0f172a"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('Ri1', 11)}
                </text>
                <text
                  x="325"
                  y="134"
                  textAnchor="end"
                  fill="#475569"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {fmtOhms(ri1Ohm)}
                </text>

                {/* Voltage vi1 across Ri1 on right side */}
                <text
                  x="398"
                  y="84"
                  textAnchor="middle"
                  fill={inputSevere ? '#b91c1c' : '#047857'}
                  fontSize="11"
                  fontWeight="700"
                >
                  +
                </text>
                <text
                  x="402"
                  y="118"
                  textAnchor="middle"
                  fill={inputSevere ? '#b91c1c' : '#047857'}
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('vi1', 11.5)}
                </text>
                <text
                  x="402"
                  y="134"
                  textAnchor="middle"
                  fill={inputSevere ? '#b91c1c' : '#047857'}
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {fmtVolts(vi1Volts)}
                </text>
                <text
                  x="402"
                  y="149"
                  textAnchor="middle"
                  fill={inputSevere ? '#991b1b' : '#065f46'}
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  ({inputKeptPct.toFixed(1)}%)
                </text>
                <text
                  x="398"
                  y="168"
                  textAnchor="middle"
                  fill={inputSevere ? '#b91c1c' : '#047857'}
                  fontSize="11"
                  fontWeight="700"
                >
                  −
                </text>
              </svg>
            </div>

            {/* Live Voltage-Share Split Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-rose-700 font-semibold">
                  Dropped inside <MathFormula formula="Rs" className="text-rose-700" />: {fmtVolts(vRsDrop)} ({inputLostPct.toFixed(1)}%)
                </span>
                <span className="text-emerald-700 font-semibold">
                  Reaches <MathFormula formula="Ri1" className="text-emerald-700" />: {fmtVolts(vi1Volts)} ({inputKeptPct.toFixed(1)}%)
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden flex">
                <div
                  className="bg-rose-500 transition-all duration-300"
                  style={{ width: `${Math.max(0, Math.min(100, inputLostPct))}%` }}
                  title={`Lost across Rs: ${inputLostPct.toFixed(1)}%`}
                />
                <div
                  className="bg-emerald-500 transition-all duration-300"
                  style={{ width: `${Math.max(0, Math.min(100, inputKeptPct))}%` }}
                  title={`Delivered to Ri1: ${inputKeptPct.toFixed(1)}%`}
                />
              </div>
            </div>

            {/* Live 2-Line Voltage Divider Math */}
            <div className="space-y-1">
              <MathFormula
                formula={`vi1 = vs · [ Ri1 / (Rs + Ri1) ] = ${fmtVolts(vsVolts)} × [ ${fmtOhms(ri1Ohm)} / (${fmtOhms(rsOhm)} + ${fmtOhms(ri1Ohm)}) ] = ${fmtVolts(vi1Volts)}`}
                display={true}
                className="text-xs"
              />
            </div>

            {/* Plain-English Intuition + Everyday Analogy */}
            <div className="text-xs sm:text-sm text-slate-700 space-y-2 leading-relaxed">
              <p>
                <strong className="text-slate-900">Why this happens:</strong> The source resistance <MathFormula formula="Rs" /> and Stage 1’s input resistance <MathFormula formula="Ri1" /> are in <strong>series</strong>, so they split <MathFormula formula="vs" />. When <MathFormula formula="Ri1" /> is smaller than <MathFormula formula="Rs" />, the source’s own internal resistance hogs most of the voltage before the transistor even sees it.
              </p>
              <p className="text-slate-600">
                <strong className="text-slate-800">Everyday analogy:</strong> Measuring a weak coin battery with a cheap low-resistance meter pulls too much current, collapsing the voltage right at the terminals.
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 px-3.5 py-2.5 text-xs text-indigo-950 font-medium">
            <strong>Input Design Rule:</strong> Make <MathFormula formula="Ri1 ≫ Rs" className="text-indigo-950 font-semibold" /> (e.g., a Common-Collector buffer or MOSFET gate) so almost 100% of <MathFormula formula="vs" className="text-indigo-950" /> appears across the input.
          </div>
        </article>

        {/* ================= CIRCUIT B: OUTPUT LOSS (LOAD ATTENUATION) ================= */}
        <article className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono font-semibold text-emerald-700">
                  Circuit B · Output Interface (Stage {stageCount} → {loadName})
                </div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900">
                  Output Loss (Load Attenuation Divider)
                </h4>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  outputSevere ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                {outputSevere ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {outputLostPct.toFixed(2)}% Wasted in Amp
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {outputKeptPct.toFixed(1)}% Delivered
                  </>
                )}
              </span>
            </div>

            {/* Proper Textbook SVG Schematic: Output Voltage Divider */}
            <div className="rounded-lg border border-slate-200 bg-white p-2.5 overflow-x-auto">
              <svg
                viewBox="0 0 470 218"
                className="w-full min-w-[380px] h-auto select-none"
                role="img"
                aria-label="Thévenin equivalent output circuit showing amplifier open-circuit voltage in series with output resistance Ro driving load resistance RL"
              >
                {/* Left shaded region: Final Stage Output */}
                <rect
                  x="10"
                  y="12"
                  width="244"
                  height="194"
                  rx="8"
                  fill="#f8fafc"
                  stroke="#cbd5e1"
                  strokeWidth="1.2"
                  strokeDasharray="5 4"
                />
                <text
                  x="22"
                  y="30"
                  fill="#475569"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  Stage {stageCount} Output (Thévenin Model)
                </text>

                {/* Right shaded region: Output Load */}
                <rect
                  x="270"
                  y="12"
                  width="190"
                  height="194"
                  rx="8"
                  fill={outputSevere ? '#fef2f2' : '#ecfdf5'}
                  fillOpacity="0.55"
                  stroke={outputSevere ? '#fca5a5' : '#6ee7b7'}
                  strokeWidth="1.2"
                  strokeDasharray="5 4"
                />
                <text
                  x="282"
                  y="30"
                  fill={outputSevere ? '#991b1b' : '#065f46'}
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  External Load ({loadName})
                </text>

                {/* Ground rail */}
                <line x1="78" y1="172" x2="342" y2="172" stroke="#334155" strokeWidth="1.8" />
                {/* Ground symbol */}
                <line x1="210" y1="172" x2="210" y2="184" stroke="#334155" strokeWidth="1.8" />
                <line x1="198" y1="184" x2="222" y2="184" stroke="#334155" strokeWidth="1.8" />
                <line x1="202" y1="189" x2="218" y2="189" stroke="#334155" strokeWidth="1.4" />
                <line x1="206" y1="194" x2="214" y2="194" stroke="#334155" strokeWidth="1.2" />

                {/* Dependent Voltage Source Diamond (Amplifier open-circuit output) */}
                <line x1="78" y1="74" x2="78" y2="96" stroke="#0f172a" strokeWidth="1.8" />
                <polygon
                  points="78,96 102,122 78,148 54,122"
                  fill="#eef2ff"
                  stroke="#4f46e5"
                  strokeWidth="2"
                />
                <text x="78" y="116" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700">
                  +
                </text>
                <text x="78" y="137" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700">
                  −
                </text>
                <line x1="78" y1="148" x2="78" y2="172" stroke="#0f172a" strokeWidth="1.8" />

                {/* Dependent source label */}
                <text
                  x="48"
                  y="117"
                  textAnchor="end"
                  fill="#0f172a"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation(voSym, 11)}
                </text>
                <text
                  x="48"
                  y="133"
                  textAnchor="end"
                  fill="#4f46e5"
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {fmtVolts(vOutOpenVolts)}
                </text>

                {/* Top wire from source to Ro */}
                <line x1="78" y1="74" x2="140" y2="74" stroke="#0f172a" strokeWidth="1.8" />

                {/* Voltage drop callout across Ro (wasted drop!) */}
                <text
                  x="168"
                  y="52"
                  textAnchor="middle"
                  fill={outputSevere ? '#b91c1c' : '#64748b'}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation(`+ ${vRoSym} = ${fmtVolts(vRoDrop)} −`, 10)}
                </text>

                {/* Horizontal IEEE Zigzag Resistor Ro */}
                <path
                  d={horizResistor(140, 74)}
                  fill="none"
                  stroke={outputSevere ? '#dc2626' : '#475569'}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <text
                  x="168"
                  y="101"
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation(`${roSym} = ${fmtOhms(roLastOhm)}`, 11)}
                </text>
                <text
                  x="168"
                  y="116"
                  textAnchor="middle"
                  fill={outputSevere ? '#b91c1c' : '#64748b'}
                  fontSize="9.5"
                  fontFamily="DM Sans, sans-serif"
                >
                  {outputSevere ? '(Hogs ~99%+ voltage!)' : '(Tiny drop)'}
                </text>

                {/* Wire from Ro across output port terminal to RL */}
                <line x1="196" y1="74" x2="342" y2="74" stroke="#0f172a" strokeWidth="1.8" />
                {/* Output port terminal dots */}
                <circle cx="262" cy="74" r="3.8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
                <circle cx="262" cy="172" r="3.8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />

                {/* Vertical IEEE Zigzag Resistor RL */}
                <line x1="342" y1="74" x2="342" y2="95" stroke="#0f172a" strokeWidth="1.8" />
                <path
                  d={vertResistor(342, 95)}
                  fill="none"
                  stroke={outputSevere ? '#d97706' : '#059669'}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <line x1="342" y1="151" x2="342" y2="172" stroke="#0f172a" strokeWidth="1.8" />

                {/* RL label */}
                <text
                  x="325"
                  y="119"
                  textAnchor="end"
                  fill="#0f172a"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('RL', 11)}
                </text>
                <text
                  x="325"
                  y="134"
                  textAnchor="end"
                  fill="#475569"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {fmtOhms(rLoadOhm)}
                </text>

                {/* Voltage vL across RL on right side */}
                <text
                  x="398"
                  y="84"
                  textAnchor="middle"
                  fill={outputSevere ? '#b91c1c' : '#047857'}
                  fontSize="11"
                  fontWeight="700"
                >
                  +
                </text>
                <text
                  x="402"
                  y="118"
                  textAnchor="middle"
                  fill={outputSevere ? '#b91c1c' : '#047857'}
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {renderSvgNotation('vL', 11.5)}
                </text>
                <text
                  x="402"
                  y="134"
                  textAnchor="middle"
                  fill={outputSevere ? '#b91c1c' : '#047857'}
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {fmtVolts(vLoadVolts)}
                </text>
                <text
                  x="402"
                  y="149"
                  textAnchor="middle"
                  fill={outputSevere ? '#991b1b' : '#065f46'}
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  ({outputKeptPct < 1 ? outputKeptPct.toFixed(2) : outputKeptPct.toFixed(1)}%)
                </text>
                <text
                  x="398"
                  y="168"
                  textAnchor="middle"
                  fill={outputSevere ? '#b91c1c' : '#047857'}
                  fontSize="11"
                  fontWeight="700"
                >
                  −
                </text>
              </svg>
            </div>

            {/* Live Voltage-Share Split Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-rose-700 font-semibold">
                  Wasted inside <MathFormula formula={roSym} className="text-rose-700" />: {fmtVolts(vRoDrop)} ({outputLostPct > 99 ? outputLostPct.toFixed(2) : outputLostPct.toFixed(1)}%)
                </span>
                <span className="text-emerald-700 font-semibold">
                  Reaches <MathFormula formula="RL" className="text-emerald-700" />: {fmtVolts(vLoadVolts)} ({outputKeptPct < 1 ? outputKeptPct.toFixed(2) : outputKeptPct.toFixed(1)}%)
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden flex">
                <div
                  className="bg-rose-500 transition-all duration-300"
                  style={{ width: `${Math.max(0, Math.min(100, outputLostPct))}%` }}
                  title={`Wasted across ${roSym}: ${outputLostPct.toFixed(2)}%`}
                />
                <div
                  className="bg-emerald-500 transition-all duration-300"
                  style={{ width: `${Math.max(0, Math.min(100, outputKeptPct))}%` }}
                  title={`Delivered to RL: ${outputKeptPct.toFixed(2)}%`}
                />
              </div>
            </div>

            {/* Live 2-Line Voltage Divider Math */}
            <div className="space-y-1">
              <MathFormula
                formula={`vL = ${voSym} · [ RL / (${roSym} + RL) ] = ${fmtVolts(vOutOpenVolts)} × [ ${fmtOhms(rLoadOhm)} / (${fmtOhms(roLastOhm)} + ${fmtOhms(rLoadOhm)}) ] = ${fmtVolts(vLoadVolts)}`}
                display={true}
                className="text-xs"
              />
            </div>

            {/* Plain-English Intuition + Everyday Analogy */}
            <div className="text-xs sm:text-sm text-slate-700 space-y-2 leading-relaxed">
              <p>
                <strong className="text-slate-900">Why this happens:</strong> It is the <strong>exact same voltage divider—just flipped!</strong> Now the amplifier’s own output resistance <MathFormula formula={roSym} /> sits in series with the load <MathFormula formula="RL" />. When <MathFormula formula={roSym} /> is huge compared to an 8 Ω speaker, the amplifier traps almost all the amplified voltage inside itself.
              </p>
              <p className="text-slate-600">
                <strong className="text-slate-800">Everyday analogy:</strong> Connecting a tiny AA battery (high internal resistance) to a car starter motor (very low resistance)—almost all the voltage drops inside the battery and the motor barely moves.
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-950 font-medium">
            <strong>Output Design Rule:</strong> Make <MathFormula formula={`${roSym} ≪ RL`} className="text-emerald-950 font-semibold" /> (e.g., an Emitter-Follower or Class AB driver) so almost 100% of the amplified swing reaches the load.
          </div>
        </article>
      </div>

      {/* Unified Takeaway Banner */}
      <div className="rounded-xl bg-slate-900 text-slate-100 border border-slate-800 p-4 sm:p-5 flex items-start gap-3.5">
        <Lightbulb className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm leading-relaxed space-y-1">
          <div className="font-bold text-white">
            The Golden Takeaway — Why Multistage Cascading Is Mandatory
          </div>
          <p className="text-slate-200">
            In a series voltage divider, <strong className="text-white">the larger resistor always gets the voltage</strong>. At the <strong className="text-white">input</strong>, we need the amplifier to be the larger resistor (<MathFormula formula="Ri1 ≫ Rs" className="text-emerald-300" />). At the <strong className="text-white">output</strong>, we need the load to be the larger resistor (<MathFormula formula="RL ≫ Ron" className="text-emerald-300" />). Because a single Common-Emitter transistor cannot simultaneously provide huge <MathFormula formula="Ri" className="text-white" />, high voltage gain <MathFormula formula="Av" className="text-white" />, and ultra-low <MathFormula formula="Ro" className="text-white" />, we cascade specialized stages.
          </p>
        </div>
      </div>
    </section>
  );
};
