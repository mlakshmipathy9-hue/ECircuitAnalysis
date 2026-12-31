import React, { useState } from 'react';
import { renderSvgNotation } from './MathFormula';
import { EqBox, KatexExpr } from './DerivationBoard';

/* ============================================================================
 * SECTION 1 CONCEPT DIAGRAM: GENERAL DIFFERENTIAL AMPLIFIER BLOCK
 * ==========================================================================*/
export const DiffAmpConceptSvg: React.FC = () => (
  <svg
    viewBox="0 0 668 218"
    className="w-full h-auto block"
    role="img"
    aria-label="Block diagram of a differential amplifier with two inputs VG1 and VG2, differential input Vid = VG1 - VG2, shared common-mode component VCM, and differential output Vod = VD2 - VD1"
  >
    <defs>
      <marker id="t19-da-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0,1 L7,4 L0,7 z" fill="#1e3a5f" />
      </marker>
    </defs>

    {/* Input VG1 */}
    <text x="20" y="70" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VG1', 13)}
    </text>
    <line x1="64" y1="66" x2="214" y2="66" stroke="#4f46e5" strokeWidth="2.4" markerEnd="url(#t19-da-arr)" />
    <circle cx="60" cy="66" r="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="138" y="56" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VCM + Vid/2', 10.5)}
    </text>

    {/* Input VG2 */}
    <text x="20" y="142" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VG2', 13)}
    </text>
    <line x1="64" y1="138" x2="214" y2="138" stroke="#059669" strokeWidth="2.4" markerEnd="url(#t19-da-arr)" />
    <circle cx="60" cy="138" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <text x="138" y="156" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VCM − Vid/2', 10.5)}
    </text>

    {/* Vertical bracket indicating Vid = VG1 - VG2 */}
    <path d="M188,73 L196,73 L196,131 L188,131" fill="none" stroke="#4338ca" strokeWidth="1.5" />
    <text x="180" y="106" textAnchor="end" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Vid', 11.5)}
    </text>

    {/* Amplifier triangle body */}
    <polygon
      points="220,24 220,180 412,102"
      fill="#eef2ff"
      stroke="#1e3a5f"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Polarity signs */}
    <text x="236" y="72" fill="#4f46e5" fontSize="19" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +
    </text>
    <text x="236" y="145" fill="#059669" fontSize="20" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      −
    </text>
    <text x="304" y="96" textAnchor="middle" fill="#102a4c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Differential
    </text>
    <text x="304" y="113" textAnchor="middle" fill="#102a4c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Amplifier
    </text>

    {/* Balanced output wires */}
    <line x1="364" y1="82" x2="492" y2="82" stroke="#059669" strokeWidth="2.4" markerEnd="url(#t19-da-arr)" />
    <line x1="364" y1="122" x2="492" y2="122" stroke="#4f46e5" strokeWidth="2.4" markerEnd="url(#t19-da-arr)" />
    <circle cx="502" cy="82" r="4.2" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <circle cx="502" cy="122" r="4.2" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="514" y="86" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VD2 (+)', 12.5)}
    </text>
    <text x="514" y="126" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VD1 (−)', 12.5)}
    </text>

    {/* Output label */}
    <path d="M582,82 L590,82 L590,122 L582,122" fill="none" stroke="#0f766e" strokeWidth="1.6" />
    <text x="598" y="99" fill="#0f766e" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Vod =', 11.5)}
    </text>
    <text x="598" y="114" fill="#0f766e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VD2−VD1', 11)}
    </text>

    {/* Bottom legend bar */}
    <rect x="70" y="188" width="500" height="24" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
    <text x="320" y="204" textAnchor="middle" fill="#334155" fontSize="10.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Amplifies  Vid = VG1 − VG2   |   Rejects  VCM = (VG1 + VG2) / 2', 10.8)}
    </text>
  </svg>
);

/* ============================================================================
 * SECTION 2: FOUR DIFFERENTIAL AMPLIFIER CONFIGURATIONS (NMOS SCHEMATICS)
 * ==========================================================================*/
type ConfigId = 'dibo' | 'diuo' | 'sibo' | 'siuo';

interface DiffConfigSpec {
  id: ConfigId;
  number: number;
  title: string;
  inputType: 'Dual Input' | 'Single Input';
  outputType: 'Balanced Output' | 'Unbalanced Output';
  inputDesc: string;
  outputTerminals: string;
  measurementDesc: string;
  equationLatex: string;
  explanation: string;
  applicationNote: string;
}

const DIFF_CONFIGS: DiffConfigSpec[] = [
  {
    id: 'dibo',
    number: 1,
    title: 'Dual-Input Balanced-Output Configuration',
    inputType: 'Dual Input',
    outputType: 'Balanced Output',
    inputDesc:
      'Two separate input signals, VG1 and VG2, are applied to the gate terminals of M1 and M2 respectively.',
    outputTerminals: 'Between drain terminals VD2 and VD1 (neither terminal is grounded).',
    measurementDesc:
      'Measured differentially across the two drains: the difference between the voltage at VD2 and the voltage at VD1.',
    equationLatex: 'V_{od} = V_{D2} - V_{D1} = A_d\\,(V_{G1} - V_{G2})',
    explanation:
      'Because both inputs are active and the output is taken between both drains, common-mode noise cancels symmetrically. This configuration provides the highest differential gain and best common-mode rejection.',
    applicationNote: 'Commonly used as the input stage of operational amplifiers and instrumentation amplifiers.',
  },
  {
    id: 'diuo',
    number: 2,
    title: 'Dual-Input Unbalanced-Output Configuration',
    inputType: 'Dual Input',
    outputType: 'Unbalanced Output',
    inputDesc:
      'Two separate input signals, VG1 and VG2, are applied to the gate terminals of M1 and M2 respectively.',
    outputTerminals: 'Drain terminal VD2 and circuit ground (GND).',
    measurementDesc:
      'Measured as a single-ended voltage at one drain (VD2) with respect to ground. Drain VD1 is not connected to the output.',
    equationLatex: 'V_o = V_{D2} - 0 = V_{D2} \\quad (v_o = +\\tfrac{1}{2}A_d\\,v_{id})',
    explanation:
      'This configuration converts a differential input into a ground-referenced output suitable for driving a single-ended stage. Compared to the balanced output, the output voltage swing and gain are halved.',
    applicationNote: 'Widely used before single-ended gain stages and output drivers.',
  },
  {
    id: 'sibo',
    number: 3,
    title: 'Single-Input Balanced-Output Configuration',
    inputType: 'Single Input',
    outputType: 'Balanced Output',
    inputDesc:
      'An input signal VG1 is applied only to the gate of M1. The gate of M2 is grounded (VG2 = 0 V) for AC analysis.',
    outputTerminals: 'Between drain terminals VD2 and VD1.',
    measurementDesc:
      'Measured differentially between the two drain terminals, exactly as in the dual-input balanced-output circuit.',
    equationLatex: 'V_{od} = V_{D2} - V_{D1} = A_d\\,V_{G1} \\quad (\\text{since } V_{G2} = 0)',
    explanation:
      'Even with only one gate driven, the common-source node S couples the signal from M1 into M2. Thus, equal and opposite drain currents still develop in both branches, producing a balanced (differential) output.',
    applicationNote: 'Acts as a phase splitter converting a single-ended signal into two complementary outputs.',
  },
  {
    id: 'siuo',
    number: 4,
    title: 'Single-Input Unbalanced-Output Configuration',
    inputType: 'Single Input',
    outputType: 'Unbalanced Output',
    inputDesc:
      'An input signal VG1 is applied to the gate of M1, while the gate of M2 is grounded (VG2 = 0 V) for AC analysis.',
    outputTerminals: 'Drain terminal VD2 and circuit ground (GND).',
    measurementDesc:
      'Measured as a single-ended voltage at drain VD2 with respect to ground. (Taking the output at VD1 instead gives an inverted signal.)',
    equationLatex: 'V_o = V_{D2} \\quad (v_o = +\\tfrac{1}{2}A_d\\,v_{g1})',
    explanation:
      'This is the simplest differential pair connection: one input is driven, the other is grounded, and a single ground-referenced output is taken. Because VD2 moves in phase with VG1, it provides non-inverting amplification.',
    applicationNote: 'Used in basic single-ended non-inverting amplifier blocks.',
  },
];

const GroundSymbol: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <line x1={x - 10} y1={y} x2={x + 10} y2={y} stroke="#0f172a" strokeWidth="2.1" />
    <line x1={x - 6.5} y1={y + 4.5} x2={x + 6.5} y2={y + 4.5} stroke="#0f172a" strokeWidth="1.7" />
    <line x1={x - 3} y1={y + 9} x2={x + 3} y2={y + 9} stroke="#0f172a" strokeWidth="1.4" />
  </g>
);

const DiffConfigSvg: React.FC<{ id: ConfigId }> = ({ id }) => {
  const isDual = id === 'dibo' || id === 'diuo';
  const isBalanced = id === 'dibo' || id === 'sibo';

  return (
    <svg
      viewBox="0 0 482 282"
      className="w-full h-auto block"
      role="img"
      aria-label={`${isDual ? 'Dual-input' : 'Single-input'} ${isBalanced ? 'balanced-output' : 'unbalanced-output'} MOS differential amplifier schematic`}
    >
      {/* +VDD top rail */}
      <line x1="126" y1="22" x2="334" y2="22" stroke="#b91c1c" strokeWidth="2.6" />
      <text
        x="344"
        y="26"
        fill="#b91c1c"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        +{renderSvgNotation('VDD', 11.5)}
      </text>

      {/* Left load RD1 (x=160) */}
      <line x1="160" y1="22" x2="160" y2="42" stroke="#0f172a" strokeWidth="2" />
      <circle cx="160" cy="22" r="3" fill="#b91c1c" />
      <rect x="151" y="42" width="18" height="34" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
      <text x="144" y="63" textAnchor="end" fill="#0f172a" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RD1', 10.8)}
      </text>
      <line x1="160" y1="76" x2="160" y2="128" stroke="#0f172a" strokeWidth="2" />

      {/* Right load RD2 (x=300) */}
      <line x1="300" y1="22" x2="300" y2="42" stroke="#0f172a" strokeWidth="2" />
      <circle cx="300" cy="22" r="3" fill="#b91c1c" />
      <rect x="291" y="42" width="18" height="34" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
      <text x="316" y="63" fill="#0f172a" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RD2', 10.8)}
      </text>
      <line x1="300" y1="76" x2="300" y2="128" stroke="#0f172a" strokeWidth="2" />

      {/* Drain nodes D1 & D2 */}
      <circle cx="160" cy="96" r="3.6" fill={isBalanced ? '#059669' : '#64748b'} />
      <circle cx="300" cy="96" r="3.6" fill="#059669" />

      {/* Output measurement styling */}
      {isBalanced ? (
        <g aria-label="Balanced output measured between VD2 and VD1">
          <line x1="160" y1="96" x2="196" y2="96" stroke="#059669" strokeWidth="2.2" />
          <line x1="300" y1="96" x2="264" y2="96" stroke="#059669" strokeWidth="2.2" />
          <circle cx="200" cy="96" r="3.8" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
          <circle cx="260" cy="96" r="3.8" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
          <text x="150" y="99" textAnchor="end" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('VD1', 10.5)}
          </text>
          <text x="310" y="99" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('VD2', 10.5)}
          </text>
          <text x="200" y="112" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            −
          </text>
          <text x="260" y="112" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            +
          </text>
          <rect x="206" y="83" width="48" height="24" rx="5" fill="#ecfdf5" stroke="#059669" strokeWidth="1.4" />
          <text x="230" y="99" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('Vod', 11)}
          </text>
        </g>
      ) : (
        <g aria-label="Unbalanced output measured at VD2 with respect to ground">
          <text x="150" y="99" textAnchor="end" fill="#64748b" fontSize="10.2" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('VD1', 10.2)}
          </text>
          <line x1="300" y1="96" x2="386" y2="96" stroke="#059669" strokeWidth="2.2" />
          <circle cx="390" cy="96" r="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
          <text x="401" y="94" fill="#065f46" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('Vo = VD2', 11.2)}
          </text>
          <text x="401" y="108" fill="#0f766e" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
            (+)
          </text>
          {/* Ground reference terminal below Vo */}
          <line x1="390" y1="126" x2="390" y2="140" stroke="#0f172a" strokeWidth="1.9" />
          <circle cx="390" cy="122" r="3.6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
          <text x="401" y="126" fill="#334155" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
            (−) GND
          </text>
          <GroundSymbol x={390} y={140} />
          <line x1="390" y1="101" x2="390" y2="117" stroke="#059669" strokeWidth="1.2" strokeDasharray="2.5 2.5" />
        </g>
      )}

      {/* NMOS M1 (left) */}
      <line x1="134" y1="128" x2="134" y2="160" stroke="#0f172a" strokeWidth="2.6" />
      <line x1="141" y1="125" x2="141" y2="163" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="141" y1="128" x2="160" y2="128" stroke="#0f172a" strokeWidth="2" />
      <line x1="141" y1="158" x2="160" y2="158" stroke="#0f172a" strokeWidth="2" />
      <polygon points="150,154 158,158 150,162" fill="#0f172a" />
      <text x="172" y="148" fill="#3730a3" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M1', 11.5)}
      </text>

      {/* Gate 1 input VG1 (always active in all 4 configs) */}
      <line x1="78" y1="144" x2="134" y2="144" stroke="#4f46e5" strokeWidth="2.2" />
      <circle cx="74" cy="144" r="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <text x="64" y="148" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('VG1', 11.5)}
      </text>
      <text x="48" y="162" textAnchor="middle" fill="#64748b" fontSize="9.2" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
        Input
      </text>

      {/* NMOS M2 (right) */}
      <line x1="326" y1="128" x2="326" y2="160" stroke="#0f172a" strokeWidth="2.6" />
      <line x1="319" y1="125" x2="319" y2="163" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="300" y1="128" x2="319" y2="128" stroke="#0f172a" strokeWidth="2" />
      <line x1="300" y1="158" x2="319" y2="158" stroke="#0f172a" strokeWidth="2" />
      <polygon points="310,154 302,158 310,162" fill="#0f172a" />
      <text x="288" y="148" textAnchor="end" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M2', 11.5)}
      </text>

      {/* Gate 2 input: either VG2 (dual input) or AC ground (single input) */}
      {isDual ? (
        <g aria-label="Gate 2 driven by second input VG2">
          <line x1="326" y1="144" x2="372" y2="144" stroke="#4f46e5" strokeWidth="2.2" />
          <circle cx="376" cy="144" r="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
          <text x="386" y="148" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('VG2', 11.5)}
          </text>
          <text x="401" y="162" textAnchor="middle" fill="#64748b" fontSize="9.2" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
            Input
          </text>
        </g>
      ) : (
        <g aria-label="Gate 2 grounded for AC analysis">
          <line x1="326" y1="144" x2="352" y2="144" stroke="#0f172a" strokeWidth="2" />
          <line x1="352" y1="144" x2="352" y2="168" stroke="#0f172a" strokeWidth="2" />
          <GroundSymbol x={352} y={168} />
          <text x="352" y="191" textAnchor="middle" fill="#334155" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('VG2 = 0', 9.4)}
          </text>
          <text x="352" y="203" textAnchor="middle" fill="#64748b" fontSize="8.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
            (AC GND)
          </text>
        </g>
      )}

      {/* Common-source node S */}
      <line x1="160" y1="158" x2="160" y2="188" stroke="#0f172a" strokeWidth="2.1" />
      <line x1="300" y1="158" x2="300" y2="188" stroke="#0f172a" strokeWidth="2.1" />
      <line x1="160" y1="188" x2="300" y2="188" stroke="#d97706" strokeWidth="2.6" />
      <circle cx="230" cy="188" r="3.8" fill="#d97706" />
      <text x="230" y="180" textAnchor="middle" fill="#92400e" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Node S ({renderSvgNotation('VS', 10)})
      </text>

      {/* Tail current source ISS */}
      <line x1="230" y1="188" x2="230" y2="203" stroke="#e11d48" strokeWidth="2.1" />
      <circle cx="230" cy="220" r="17" fill="#ffffff" stroke="#e11d48" strokeWidth="2.2" />
      <line x1="230" y1="209" x2="230" y2="229" stroke="#e11d48" strokeWidth="2.2" />
      <polygon points="225,224 235,224 230,233" fill="#e11d48" />
      <text x="256" y="224" fill="#be123c" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ISS', 11.2)}
      </text>
      <line x1="230" y1="237" x2="230" y2="258" stroke="#e11d48" strokeWidth="2.1" />

      {/* Bottom -VSS rail */}
      <line x1="176" y1="258" x2="284" y2="258" stroke="#0f172a" strokeWidth="2.6" />
      <text x="294" y="262" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        −{renderSvgNotation('VSS', 11.5)}
      </text>
    </svg>
  );
};

type TerminologyFilter = 'Dual Input' | 'Single Input' | 'Balanced Output' | 'Unbalanced Output';

export const DiffAmpFourConfigsSection: React.FC<{ onNext?: () => void }> = ({ onNext }) => {
  const [selectedTerm, setSelectedTerm] = useState<TerminologyFilter | null>(null);

  const toggleTerm = (term: TerminologyFilter) => {
    setSelectedTerm((prev) => (prev === term ? null : term));
  };

  const visibleConfigs = selectedTerm
    ? DIFF_CONFIGS.filter(
        (cfg) => cfg.inputType === selectedTerm || cfg.outputType === selectedTerm
      )
    : DIFF_CONFIGS;

  return (
  <section
    id="t19-configs"
    className="bg-white rounded-xl border border-slate-200 overflow-hidden"
  >
    <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
      <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
        Differential Amplifier Configurations
      </h3>
      <p className="mt-1 text-sm text-slate-600">
        Depending on how input signals are applied and how the output voltage is measured, a differential amplifier can be operated in four standard configurations.
      </p>
    </div>

    <div className="p-5 sm:p-6 space-y-6">
      {/* Core Terminology */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#102a4c] uppercase tracking-wide">
            Key Terminology
          </h4>
          {selectedTerm ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600">
                Showing: <strong className="text-[#102a4c]">{selectedTerm}</strong> ({visibleConfigs.length})
              </span>
              <button
                type="button"
                onClick={() => setSelectedTerm(null)}
                className="px-2.5 py-1 rounded-md border border-slate-300 bg-white font-semibold text-[#1e3a5f] hover:bg-slate-100 transition-colors"
              >
                Show All (4)
              </button>
            </div>
          ) : (
            <span className="text-[11px] font-medium text-slate-500">
              Select a card to view its matching configurations
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
          <button
            type="button"
            aria-pressed={selectedTerm === 'Dual Input'}
            onClick={() => toggleTerm('Dual Input')}
            className={`text-left rounded-lg border p-3 space-y-1 transition-all cursor-pointer ${
              selectedTerm === 'Dual Input'
                ? 'border-indigo-500 bg-indigo-50/80 ring-2 ring-indigo-500/25 shadow-xs'
                : 'border-indigo-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/30'
            }`}
          >
            <div className="font-bold text-indigo-950">Dual Input</div>
            <p>Input signals are applied to both input terminals (<KatexExpr latex="V_{G1}" className="text-[12.5px]" /> and <KatexExpr latex="V_{G2}" className="text-[12.5px]" />).</p>
          </button>
          <button
            type="button"
            aria-pressed={selectedTerm === 'Single Input'}
            onClick={() => toggleTerm('Single Input')}
            className={`text-left rounded-lg border p-3 space-y-1 transition-all cursor-pointer ${
              selectedTerm === 'Single Input'
                ? 'border-indigo-500 bg-indigo-50/80 ring-2 ring-indigo-500/25 shadow-xs'
                : 'border-indigo-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/30'
            }`}
          >
            <div className="font-bold text-indigo-950">Single Input</div>
            <p>A signal is applied to one input terminal (<KatexExpr latex="V_{G1}" className="text-[12.5px]" />) while the other (<KatexExpr latex="V_{G2}" className="text-[12.5px]" />) is grounded for AC analysis.</p>
          </button>
          <button
            type="button"
            aria-pressed={selectedTerm === 'Balanced Output'}
            onClick={() => toggleTerm('Balanced Output')}
            className={`text-left rounded-lg border p-3 space-y-1 transition-all cursor-pointer ${
              selectedTerm === 'Balanced Output'
                ? 'border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-500/25 shadow-xs'
                : 'border-emerald-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/30'
            }`}
          >
            <div className="font-bold text-emerald-950">Balanced Output</div>
            <p>Output is measured between the two output terminals (<KatexExpr latex="V_{D2}" className="text-[12.5px]" /> and <KatexExpr latex="V_{D1}" className="text-[12.5px]" />).</p>
          </button>
          <button
            type="button"
            aria-pressed={selectedTerm === 'Unbalanced Output'}
            onClick={() => toggleTerm('Unbalanced Output')}
            className={`text-left rounded-lg border p-3 space-y-1 transition-all cursor-pointer ${
              selectedTerm === 'Unbalanced Output'
                ? 'border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-500/25 shadow-xs'
                : 'border-emerald-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/30'
            }`}
          >
            <div className="font-bold text-emerald-950">Unbalanced Output</div>
            <p>Output is measured at one output terminal (<KatexExpr latex="V_{D2}" className="text-[12.5px]" />) with respect to ground.</p>
          </button>
        </div>
      </div>

      {/* Four Configuration Cards */}
      <div className="space-y-4">
        {visibleConfigs.map((cfg) => (
          <div
            key={cfg.id}
            className="rounded-xl border border-slate-200 bg-white overflow-hidden"
          >
            <div className="px-4 sm:px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
                {cfg.number}. {cfg.title}
              </h4>
              <span className="text-[11px] font-mono font-semibold text-[#1e3a5f] bg-[#eef3f9] border border-[#c5d4e8] px-2.5 py-0.5 rounded">
                {cfg.inputType} · {cfg.outputType}
              </span>
            </div>

            <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-6 rounded-lg border border-slate-200 bg-slate-50/50 p-2.5 sm:p-3">
                <DiffConfigSvg id={cfg.id} />
              </div>

              <div className="lg:col-span-6 space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <div className="space-y-1.5">
                  <p>
                    <strong className="text-[#102a4c]">Input signal application:</strong> {cfg.inputDesc}
                  </p>
                  <p>
                    <strong className="text-[#102a4c]">Output terminals:</strong> {cfg.outputTerminals}
                  </p>
                  <p>
                    <strong className="text-[#102a4c]">Output measurement:</strong> {cfg.measurementDesc}
                  </p>
                </div>

                <div className="w-full overflow-x-auto flex justify-center py-0.5">
                  <EqBox variant="final">
                    <KatexExpr latex={cfg.equationLatex} className="text-[13.5px] sm:text-[14.5px] font-semibold text-[#102a4c]" />
                  </EqBox>
                </div>

                <p className="text-xs sm:text-[13.5px] text-slate-700 leading-relaxed">
                  {cfg.explanation}
                </p>

                <p className="text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <strong className="text-slate-800">Typical use:</strong> {cfg.applicationNote}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Comparison Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
              <th className="px-4 py-2.5">Configuration</th>
              <th className="px-4 py-2.5">Input Terminals</th>
              <th className="px-4 py-2.5">Output Reference</th>
              <th className="px-4 py-2.5">Output Expression</th>
              <th className="px-4 py-2.5">Relative Gain</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-slate-700">
            <tr className={selectedTerm === 'Dual Input' || selectedTerm === 'Balanced Output' ? 'bg-indigo-50/50' : ''}>
              <td className="px-4 py-2.5 font-semibold text-[#102a4c]">Dual-Input Balanced-Output</td>
              <td className="px-4 py-2.5"><KatexExpr latex="V_{G1}, V_{G2}" className="text-[12.5px]" /></td>
              <td className="px-4 py-2.5">Between <KatexExpr latex="V_{D2}" className="text-[12.5px]" /> and <KatexExpr latex="V_{D1}" className="text-[12.5px]" /></td>
              <td className="px-4 py-2.5"><KatexExpr latex="V_{od} = V_{D2} - V_{D1}" className="text-[12.5px]" /></td>
              <td className="px-4 py-2.5"><KatexExpr latex="A_d" className="text-[12.5px]" /> (full)</td>
            </tr>
            <tr className={selectedTerm === 'Dual Input' || selectedTerm === 'Unbalanced Output' ? 'bg-indigo-50/50' : ''}>
              <td className="px-4 py-2.5 font-semibold text-[#102a4c]">Dual-Input Unbalanced-Output</td>
              <td className="px-4 py-2.5"><KatexExpr latex="V_{G1}, V_{G2}" className="text-[12.5px]" /></td>
              <td className="px-4 py-2.5"><KatexExpr latex="V_{D2}" className="text-[12.5px]" /> to ground</td>
              <td className="px-4 py-2.5"><KatexExpr latex="V_o = V_{D2}" className="text-[12.5px]" /></td>
              <td className="px-4 py-2.5"><KatexExpr latex="A_d / 2" className="text-[12.5px]" /></td>
            </tr>
            <tr className={selectedTerm === 'Single Input' || selectedTerm === 'Balanced Output' ? 'bg-indigo-50/50' : ''}>
              <td className="px-4 py-2.5 font-semibold text-[#102a4c]">Single-Input Balanced-Output</td>
              <td className="px-4 py-2.5"><KatexExpr latex="V_{G1}" className="text-[12.5px]" />, <KatexExpr latex="V_{G2} = 0" className="text-[12.5px]" /></td>
              <td className="px-4 py-2.5">Between <KatexExpr latex="V_{D2}" className="text-[12.5px]" /> and <KatexExpr latex="V_{D1}" className="text-[12.5px]" /></td>
              <td className="px-4 py-2.5"><KatexExpr latex="V_{od} = V_{D2} - V_{D1}" className="text-[12.5px]" /></td>
              <td className="px-4 py-2.5"><KatexExpr latex="A_d" className="text-[12.5px]" /> (full)</td>
            </tr>
            <tr className={selectedTerm === 'Single Input' || selectedTerm === 'Unbalanced Output' ? 'bg-indigo-50/50' : ''}>
              <td className="px-4 py-2.5 font-semibold text-[#102a4c]">Single-Input Unbalanced-Output</td>
              <td className="px-4 py-2.5"><KatexExpr latex="V_{G1}" className="text-[12.5px]" />, <KatexExpr latex="V_{G2} = 0" className="text-[12.5px]" /></td>
              <td className="px-4 py-2.5"><KatexExpr latex="V_{D2}" className="text-[12.5px]" /> to ground</td>
              <td className="px-4 py-2.5"><KatexExpr latex="V_o = V_{D2}" className="text-[12.5px]" /></td>
              <td className="px-4 py-2.5"><KatexExpr latex="A_d / 2" className="text-[12.5px]" /></td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
        In the remainder of this chapter, we examine the MOSFET implementation of the differential amplifier—focusing on the <strong className="text-slate-800">dual-input balanced-output</strong> configuration while noting how single-ended outputs relate directly to it.
        {onNext && (
          <>
            {' '}Next, open the{' '}
            <button
              type="button"
              onClick={onNext}
              className="font-semibold text-[#1e3a5f] hover:underline"
            >
              Circuit Operation
            </button>{' '}
            tab to trace balanced, differential-mode, current-steering, and common-mode behavior.
          </>
        )}
      </p>
    </div>
  </section>
  );
};
