import React from 'react';
import { Layers } from 'lucide-react';
import { MathFormula, renderSvgNotation } from './MathFormula';

interface BasicConfigSpec {
  id: 'cb' | 'ce' | 'cc';
  code: string;
  title: string;
  subtitle: string;
  commonTerminal: string;
  inputPort: string;
  outputPort: string;
  currentGainFormula: string;
  currentGainNote: string;
  riQualitative: string;
  roQualitative: string;
  avQualitative: string;
  phaseShift: string;
  typicalUse: string;
}

const BASIC_CONFIGS: BasicConfigSpec[] = [
  {
    id: 'cb',
    code: 'CB',
    title: 'Common-Base (CB)',
    subtitle: 'Base shared by input & output',
    commonTerminal: 'Base (B)',
    inputPort: 'Emitter – Base (E–B)',
    outputPort: 'Collector – Base (C–B)',
    currentGainFormula: 'α = IC / IE < 1',
    currentGainNote: 'Typically 0.98 – 0.995',
    riQualitative: 'Very Low',
    roQualitative: 'Very High',
    avQualitative: 'High',
    phaseShift: '0°',
    typicalUse: 'High-frequency / RF & Cascode upper stage',
  },
  {
    id: 'ce',
    code: 'CE',
    title: 'Common-Emitter (CE)',
    subtitle: 'Emitter shared by input & output',
    commonTerminal: 'Emitter (E)',
    inputPort: 'Base – Emitter (B–E)',
    outputPort: 'Collector – Emitter (C–E)',
    currentGainFormula: 'β = IC / IB',
    currentGainNote: 'Typically 50 – 300',
    riQualitative: 'Moderate',
    roQualitative: 'Moderate – High',
    avQualitative: 'High',
    phaseShift: '180°',
    typicalUse: 'General-purpose voltage & power amplification',
  },
  {
    id: 'cc',
    code: 'CC',
    title: 'Common-Collector (CC)',
    subtitle: 'Collector shared (Emitter Follower)',
    commonTerminal: 'Collector (C)',
    inputPort: 'Base – Collector (B–C)',
    outputPort: 'Emitter – Collector (E–C)',
    currentGainFormula: 'γ = IE / IB = β + 1',
    currentGainNote: 'Highest current gain',
    riQualitative: 'Very High',
    roQualitative: 'Very Low',
    avQualitative: '≈ 1 (Unity)',
    phaseShift: '0°',
    typicalUse: 'Impedance matching buffer & output driver',
  },
];

const GroundMark: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke="#334155" strokeWidth="1.8">
    <line x1={x} y1={y} x2={x} y2={y + 7} />
    <line x1={x - 10} y1={y + 7} x2={x + 10} y2={y + 7} />
    <line x1={x - 6} y1={y + 11.5} x2={x + 6} y2={y + 11.5} />
    <line x1={x - 2.5} y1={y + 16} x2={x + 2.5} y2={y + 16} />
  </g>
);

/** Pure textbook NPN Common-Base configuration (Base common at bottom) */
const CommonBaseDiagram: React.FC = () => (
  <svg
    viewBox="0 0 320 205"
    className="w-full h-auto"
    role="img"
    aria-label="Basic NPN Common-Base transistor configuration diagram"
  >
    <defs>
      <marker id="cb-in" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#4338ca" />
      </marker>
      <marker id="cb-out" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#059669" />
      </marker>
    </defs>

    {/* Input / Output labels */}
    <text x="40" y="24" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      INPUT
    </text>
    <text x="280" y="24" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OUTPUT
    </text>

    {/* Horizontal NPN Transistor: Base bar horizontal at y=112, centered at x=160 */}
    <circle cx="160" cy="96" r="26" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
    <line x1="145" y1="108" x2="175" y2="108" stroke="#0f172a" strokeWidth="3.2" />
    {/* Emitter leg up-left with outward NPN arrow */}
    <line x1="152" y1="108" x2="136" y2="80" stroke="#0f172a" strokeWidth="2.2" />
    <polygon points="138,83 147,87 141,94" fill="#0f172a" />
    {/* Collector leg up-right */}
    <line x1="168" y1="108" x2="184" y2="80" stroke="#0f172a" strokeWidth="2.2" />

    {/* Terminal Letters */}
    <text x="128" y="72" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">E</text>
    <text x="184" y="72" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C</text>
    <text x="172" y="138" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">B</text>

    {/* Left Input lead from Emitter */}
    <line x1="48" y1="80" x2="136" y2="80" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="44" cy="80" r="4.5" fill="#ffffff" stroke="#4338ca" strokeWidth="2.2" />
    {/* IE arrow (out of NPN emitter, to the left) */}
    <line x1="108" y1="67" x2="74" y2="67" stroke="#4338ca" strokeWidth="1.8" markerEnd="url(#cb-in)" />
    <text x="91" y="59" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IE', 11.5)}
    </text>

    {/* Right Output lead from Collector */}
    <line x1="184" y1="80" x2="272" y2="80" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="276" cy="80" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    {/* IC arrow (into NPN collector, to the left) */}
    <line x1="246" y1="67" x2="212" y2="67" stroke="#059669" strokeWidth="1.8" markerEnd="url(#cb-out)" />
    <text x="229" y="59" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IC', 11.5)}
    </text>

    {/* Base down to Common Rail */}
    <line x1="160" y1="108" x2="160" y2="162" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="160" cy="162" r="3.5" fill="#0f172a" />

    {/* Bottom Common Base Rail */}
    <line x1="48" y1="162" x2="272" y2="162" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="44" cy="162" r="4.5" fill="#ffffff" stroke="#4338ca" strokeWidth="2.2" />
    <circle cx="276" cy="162" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <GroundMark x={160} y={162} />

    {/* Port Voltage Labels */}
    <text x="44" y="125" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VEB', 11.5)}
    </text>
    <text x="276" y="125" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VCB', 11.5)}
    </text>

    <text x="160" y="196" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      Common Terminal: Base (B)
    </text>
  </svg>
);

/** Pure textbook NPN Common-Emitter configuration (Emitter common at bottom) */
const CommonEmitterDiagram: React.FC = () => (
  <svg
    viewBox="0 0 320 205"
    className="w-full h-auto"
    role="img"
    aria-label="Basic NPN Common-Emitter transistor configuration diagram"
  >
    <defs>
      <marker id="ce-in" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#4338ca" />
      </marker>
      <marker id="ce-out" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#059669" />
      </marker>
    </defs>

    <text x="40" y="24" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      INPUT
    </text>
    <text x="280" y="24" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OUTPUT
    </text>

    {/* Standard vertical NPN BJT centered around (166, 102) */}
    <circle cx="166" cy="102" r="26" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
    <line x1="154" y1="87" x2="154" y2="117" stroke="#0f172a" strokeWidth="3.2" />
    {/* Collector leg up-right */}
    <line x1="154" y1="95" x2="178" y2="76" stroke="#0f172a" strokeWidth="2.2" />
    {/* Emitter leg down-right with outward NPN arrow */}
    <line x1="154" y1="109" x2="178" y2="128" stroke="#0f172a" strokeWidth="2.2" />
    <polygon points="177,127 167,125 172,118" fill="#0f172a" />

    {/* Terminal Letters */}
    <text x="128" y="96" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">B</text>
    <text x="184" y="68" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C</text>
    <text x="190" y="144" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">E</text>

    {/* Base Input lead */}
    <line x1="48" y1="102" x2="154" y2="102" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="44" cy="102" r="4.5" fill="#ffffff" stroke="#4338ca" strokeWidth="2.2" />
    {/* IB arrow into Base */}
    <line x1="74" y1="88" x2="108" y2="88" stroke="#4338ca" strokeWidth="1.8" markerEnd="url(#ce-in)" />
    <text x="91" y="80" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IB', 11.5)}
    </text>

    {/* Collector Output lead */}
    <line x1="178" y1="76" x2="272" y2="76" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="276" cy="76" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    {/* IC arrow into Collector */}
    <line x1="246" y1="63" x2="212" y2="63" stroke="#059669" strokeWidth="1.8" markerEnd="url(#ce-out)" />
    <text x="229" y="55" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IC', 11.5)}
    </text>

    {/* Emitter down to Common Rail */}
    <line x1="178" y1="128" x2="178" y2="162" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="178" cy="162" r="3.5" fill="#0f172a" />

    {/* Bottom Common Emitter Rail */}
    <line x1="48" y1="162" x2="272" y2="162" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="44" cy="162" r="4.5" fill="#ffffff" stroke="#4338ca" strokeWidth="2.2" />
    <circle cx="276" cy="162" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <GroundMark x={178} y={162} />

    {/* Port Voltage Labels */}
    <text x="44" y="136" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VBE', 11.5)}
    </text>
    <text x="276" y="123" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VCE', 11.5)}
    </text>

    <text x="160" y="196" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      Common Terminal: Emitter (E)
    </text>
  </svg>
);

/** Pure textbook NPN Common-Collector configuration (Collector common at bottom) */
const CommonCollectorDiagram: React.FC = () => (
  <svg
    viewBox="0 0 320 205"
    className="w-full h-auto"
    role="img"
    aria-label="Basic NPN Common-Collector transistor configuration diagram"
  >
    <defs>
      <marker id="cc-in" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#4338ca" />
      </marker>
      <marker id="cc-out" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#059669" />
      </marker>
    </defs>

    <text x="40" y="24" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      INPUT
    </text>
    <text x="280" y="24" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OUTPUT
    </text>

    {/* NPN BJT flipped vertically so Emitter is top-right and Collector is bottom-right */}
    <circle cx="166" cy="102" r="26" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
    <line x1="154" y1="87" x2="154" y2="117" stroke="#0f172a" strokeWidth="3.2" />
    {/* Emitter leg up-right with outward NPN arrow */}
    <line x1="154" y1="95" x2="178" y2="76" stroke="#0f172a" strokeWidth="2.2" />
    <polygon points="177,77 167,79 172,86" fill="#0f172a" />
    {/* Collector leg down-right */}
    <line x1="154" y1="109" x2="178" y2="128" stroke="#0f172a" strokeWidth="2.2" />

    {/* Terminal Letters */}
    <text x="128" y="96" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">B</text>
    <text x="184" y="68" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">E</text>
    <text x="190" y="144" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C</text>

    {/* Base Input lead */}
    <line x1="48" y1="102" x2="154" y2="102" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="44" cy="102" r="4.5" fill="#ffffff" stroke="#4338ca" strokeWidth="2.2" />
    {/* IB arrow into Base */}
    <line x1="74" y1="88" x2="108" y2="88" stroke="#4338ca" strokeWidth="1.8" markerEnd="url(#cc-in)" />
    <text x="91" y="80" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IB', 11.5)}
    </text>

    {/* Emitter Output lead */}
    <line x1="178" y1="76" x2="272" y2="76" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="276" cy="76" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    {/* IE arrow out of Emitter (pointing right) */}
    <line x1="212" y1="63" x2="246" y2="63" stroke="#059669" strokeWidth="1.8" markerEnd="url(#cc-out)" />
    <text x="229" y="55" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IE', 11.5)}
    </text>

    {/* Collector down to Common Rail */}
    <line x1="178" y1="128" x2="178" y2="162" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="178" cy="162" r="3.5" fill="#0f172a" />

    {/* Bottom Common Collector Rail */}
    <line x1="48" y1="162" x2="272" y2="162" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="44" cy="162" r="4.5" fill="#ffffff" stroke="#4338ca" strokeWidth="2.2" />
    <circle cx="276" cy="162" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <GroundMark x={178} y={162} />

    {/* Port Voltage Labels */}
    <text x="44" y="136" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VBC', 11.5)}
    </text>
    <text x="276" y="123" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VEC', 11.5)}
    </text>

    <text x="160" y="196" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      Common Terminal: Collector (C)
    </text>
  </svg>
);

export const TransistorConfigurationsExplorer: React.FC = () => {
  return (
    <section
      id="prereq-step-1"
      className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
    >
      {/* Header */}
      <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70">
        <p className="text-xs font-mono font-semibold text-emerald-700 mb-1">
          01. BJT TRANSISTOR CONFIGURATIONS (CB, CE, CC)
        </p>
        <h3 className="text-lg sm:text-xl font-bold text-slate-900">
          Three Basic Transistor Configurations — Common-Base, Common-Emitter &amp; Common-Collector
        </h3>
        <p className="mt-1 text-sm text-slate-600 max-w-3xl">
          Because a BJT has three terminals (Emitter, Base, Collector) while a two-port circuit needs two input and two output terminals, one terminal is always made{' '}
          <strong className="font-semibold text-slate-900">common</strong> to both input and output.
        </p>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* 3 Pure Transistor Configuration Cards Side by Side (CB -> CE -> CC) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {BASIC_CONFIGS.map((cfg) => (
            <article
              key={cfg.id}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-emerald-700">
                    {cfg.code} CONFIGURATION
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {cfg.commonTerminal} Common
                  </span>
                </div>
                <h4 className="text-base font-bold text-slate-900">
                  {cfg.title}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">{cfg.subtitle}</p>
              </div>

              {/* Clean Basic Transistor Diagram */}
              <div className="rounded-lg bg-white border border-slate-200/80 p-2.5">
                {cfg.id === 'cb' && <CommonBaseDiagram />}
                {cfg.id === 'ce' && <CommonEmitterDiagram />}
                {cfg.id === 'cc' && <CommonCollectorDiagram />}
              </div>

              {/* Port & Current Gain Details */}
              <div className="space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-md bg-white border border-slate-200/80 px-2.5 py-1.5">
                    <div className="text-[10px] font-medium text-slate-500">
                      Input Port
                    </div>
                    <div className="font-semibold text-indigo-800">
                      {cfg.inputPort}
                    </div>
                  </div>
                  <div className="rounded-md bg-white border border-slate-200/80 px-2.5 py-1.5">
                    <div className="text-[10px] font-medium text-slate-500">
                      Output Port
                    </div>
                    <div className="font-semibold text-emerald-800">
                      {cfg.outputPort}
                    </div>
                  </div>
                </div>

                <div className="rounded-md bg-white border border-slate-200/80 px-2.5 py-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-medium text-slate-500">
                      Current Gain
                    </div>
                    <div className="font-semibold text-slate-900">
                      <MathFormula formula={cfg.currentGainFormula} />
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-500 text-right">
                    {cfg.currentGainNote}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Comparison Summary Table (CB vs. CE vs. CC) */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-slate-600" />
            <h4 className="text-sm font-bold text-slate-900">
              Comparison of CB, CE &amp; CC Transistor Configurations
            </h4>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-2.5">Property</th>
                  <th className="px-4 py-2.5 text-slate-900">Common-Base (CB)</th>
                  <th className="px-4 py-2.5 text-slate-900">Common-Emitter (CE)</th>
                  <th className="px-4 py-2.5 text-slate-900">Common-Collector (CC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-800">Common Terminal</td>
                  <td className="px-4 py-2.5">Base (B)</td>
                  <td className="px-4 py-2.5">Emitter (E)</td>
                  <td className="px-4 py-2.5">Collector (C)</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-800">Input / Output</td>
                  <td className="px-4 py-2.5">Emitter → Collector</td>
                  <td className="px-4 py-2.5">Base → Collector</td>
                  <td className="px-4 py-2.5">Base → Emitter</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-800">Current Gain</td>
                  <td className="px-4 py-2.5"><MathFormula formula="α = IC / IE < 1" /></td>
                  <td className="px-4 py-2.5"><MathFormula formula="β = IC / IB" /> (High)</td>
                  <td className="px-4 py-2.5"><MathFormula formula="γ = β + 1" /> (Highest)</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-800">
                    Input Resistance (<MathFormula formula="Ri" />)
                  </td>
                  <td className="px-4 py-2.5">Very Low</td>
                  <td className="px-4 py-2.5">Moderate</td>
                  <td className="px-4 py-2.5">Very High</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-800">
                    Output Resistance (<MathFormula formula="Ro" />)
                  </td>
                  <td className="px-4 py-2.5">Very High</td>
                  <td className="px-4 py-2.5">Moderate – High</td>
                  <td className="px-4 py-2.5">Very Low</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-800">
                    Voltage Gain (<MathFormula formula="Av" />)
                  </td>
                  <td className="px-4 py-2.5">High</td>
                  <td className="px-4 py-2.5">High</td>
                  <td className="px-4 py-2.5">≈ 1 (Unity)</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-800">Phase Shift</td>
                  <td className="px-4 py-2.5 font-mono text-xs font-semibold">0°</td>
                  <td className="px-4 py-2.5 font-mono text-xs font-semibold">180° (Inverted)</td>
                  <td className="px-4 py-2.5 font-mono text-xs font-semibold">0°</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-800">Primary Application</td>
                  <td className="px-4 py-2.5">High-frequency / Cascode</td>
                  <td className="px-4 py-2.5">Core voltage amplification</td>
                  <td className="px-4 py-2.5">Impedance buffer / Driver</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
