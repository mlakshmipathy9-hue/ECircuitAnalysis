import React from 'react';
import { LabMetrics, LabParameters } from '../types/eca';
import { renderSvgNotation } from './MathFormula';

interface LiveTwoStageSchematicProps {
  params: LabParameters;
  metrics: LabMetrics;
}

/**
 * Interactive 2-Stage RC-Coupled Small-Signal Schematic that dynamically displays
 * live component values and inter-stage loading R'L1 = RC1 || Ri2.
 */
export const LiveTwoStageSchematic: React.FC<LiveTwoStageSchematicProps> = ({
  params,
  metrics,
}) => {
  const isSevereLoading = metrics.loadingFactor < 50;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 820 230"
        className="w-full min-w-[640px] h-auto select-none"
        role="img"
        aria-label="Small-signal AC equivalent schematic of a two-stage RC-coupled amplifier showing inter-stage loading"
      >
        <defs>
          <pattern id="schemGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>

        <rect x="0" y="0" width="820" height="230" rx="10" fill="#f8fafc" />
        <rect x="0" y="0" width="820" height="230" rx="10" fill="url(#schemGrid)" />

        {/* Stage 1 dashed boundary */}
        <rect
          x="18"
          y="18"
          width="330"
          height="194"
          rx="8"
          fill="#ffffff"
          fillOpacity="0.82"
          stroke="#cbd5e1"
          strokeWidth="1.2"
          strokeDasharray="5 4"
        />
        <text x="32" y="38" fill="#334155" fontSize="11.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
          Stage 1 (Common-Emitter)
        </text>

        {/* Inter-stage Loading Highlight Box */}
        <rect
          x="266"
          y="50"
          width="212"
          height="148"
          rx="8"
          fill={isSevereLoading ? '#fef2f2' : '#eef2ff'}
          fillOpacity="0.7"
          stroke={isSevereLoading ? '#fca5a5' : '#a5b4fc'}
          strokeWidth="1.2"
        />
        <text
          x="372"
          y="68"
          textAnchor="middle"
          fill={isSevereLoading ? '#b91c1c' : '#3730a3'}
          fontSize="11"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(`R'L1 = RC1 ∥ Ri2 = ${metrics.rL1Eff.toFixed(2)} kΩ`, 11)}
        </text>

        {/* Stage 2 dashed boundary */}
        <rect
          x="408"
          y="18"
          width="394"
          height="194"
          rx="8"
          fill="#ffffff"
          fillOpacity="0.82"
          stroke="#cbd5e1"
          strokeWidth="1.2"
          strokeDasharray="5 4"
        />
        <text x="492" y="38" fill="#334155" fontSize="11.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
          Stage 2 (Loaded by Stage 1 Output)
        </text>

        {/* Ground rail */}
        <line x1="48" y1="184" x2="774" y2="184" stroke="#475569" strokeWidth="1.8" />
        {/* Ground symbol */}
        <line x1="372" y1="184" x2="372" y2="196" stroke="#475569" strokeWidth="1.8" />
        <line x1="360" y1="196" x2="384" y2="196" stroke="#475569" strokeWidth="1.8" />
        <line x1="364" y1="201" x2="380" y2="201" stroke="#475569" strokeWidth="1.5" />
        <line x1="368" y1="206" x2="376" y2="206" stroke="#475569" strokeWidth="1.2" />

        {/* Input signal Vin */}
        <circle cx="54" cy="100" r="4" fill="#4f46e5" />
        <text x="34" y="92" fill="#0f172a" fontSize="12" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vin', 12)}
        </text>
        <line x1="58" y1="100" x2="112" y2="100" stroke="#0f172a" strokeWidth="1.8" />

        {/* r_pi1 resistor block */}
        <rect x="96" y="114" width="32" height="52" rx="4" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
        <line x1="112" y1="100" x2="112" y2="114" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="112" y1="166" x2="112" y2="184" stroke="#0f172a" strokeWidth="1.8" />
        <text x="112" y="144" textAnchor="middle" fill="#0f172a" fontSize="11" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('rπ1', 11)}
        </text>
        <text x="82" y="144" textAnchor="end" fill="#64748b" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vπ1', 10.5)}
        </text>

        {/* Dependent current source gm1 * vpi1 */}
        <polygon
          points="204,104 226,134 204,164 182,134"
          fill="#eef2ff"
          stroke="#4f46e5"
          strokeWidth="1.8"
        />
        {/* Downward current arrow */}
        <line x1="204" y1="118" x2="204" y2="147" stroke="#4f46e5" strokeWidth="1.8" />
        <polygon points="199,143 209,143 204,152" fill="#4f46e5" />
        <line x1="204" y1="104" x2="204" y2="92" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="204" y1="164" x2="204" y2="184" stroke="#0f172a" strokeWidth="1.8" />
        <text x="204" y="84" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation(`gm1 = ${params.gm1} mS`, 11)}
        </text>

        {/* Collector node top bus to RC1 and Coupling Cap */}
        <line x1="204" y1="92" x2="352" y2="92" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="296" cy="92" r="3.5" fill="#0f172a" />

        {/* RC1 resistor */}
        <line x1="296" y1="92" x2="296" y2="108" stroke="#0f172a" strokeWidth="1.8" />
        <rect x="280" y="108" width="32" height="54" rx="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="1.6" />
        <line x1="296" y1="162" x2="296" y2="184" stroke="#0f172a" strokeWidth="1.8" />
        <text x="296" y="131" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC1', 10.5)}
        </text>
        <text x="296" y="147" textAnchor="middle" fill="#4f46e5" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          {params.rc1} kΩ
        </text>

        {/* Coupling Capacitor CC */}
        <line x1="352" y1="80" x2="352" y2="104" stroke="#059669" strokeWidth="2.4" />
        <line x1="362" y1="80" x2="362" y2="104" stroke="#059669" strokeWidth="2.4" />
        <text x="357" y="118" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC', 10.5)}
        </text>
        <line x1="362" y1="92" x2="444" y2="92" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="444" cy="92" r="3.5" fill="#0f172a" />

        {/* Stage 2 Input Resistance Ri2 */}
        <line x1="444" y1="92" x2="444" y2="108" stroke="#0f172a" strokeWidth="1.8" />
        <rect x="428" y="108" width="32" height="54" rx="4" fill="#ffffff" stroke="#059669" strokeWidth="1.6" />
        <line x1="444" y1="162" x2="444" y2="184" stroke="#0f172a" strokeWidth="1.8" />
        <text x="444" y="131" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Ri2', 10.5)}
        </text>
        <text x="444" y="147" textAnchor="middle" fill="#059669" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          {params.ri2} kΩ
        </text>

        {/* Stage 1 output voltage label */}
        <text x="398" y="85" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo1', 11)}
        </text>

        {/* Stage 2 Gain Block */}
        <line x1="444" y1="92" x2="528" y2="92" stroke="#0f172a" strokeWidth="1.8" />
        <polygon
          points="528,64 646,118 528,172"
          fill="#ecfdf5"
          stroke="#059669"
          strokeWidth="2"
        />
        <text x="568" y="112" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('|Av2|', 12)}
        </text>
        <text x="568" y="130" textAnchor="middle" fill="#059669" fontSize="11.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          {params.av2} V/V
        </text>

        {/* Output node vout */}
        <line x1="646" y1="118" x2="732" y2="118" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="732" cy="118" r="4.5" fill="#059669" />
        <text x="742" y="114" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vout', 12)}
        </text>
        <text x="742" y="131" fill="#059669" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          {metrics.avTotalDb.toFixed(1)} dB
        </text>

        {/* Gain summary callouts under stages */}
        <text x="150" y="204" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation(`|Av1(loaded)| = ${metrics.av1Loaded.toFixed(1)} V/V`, 11)}
        </text>
        <text x="630" y="204" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation(`|Av(total)| = ${metrics.avTotalLinear.toFixed(0)} V/V`, 11)}
        </text>
      </svg>
    </div>
  );
};

/**
 * Clean Cascode (CE-CB) schematic illustrating why Miller effect is suppressed.
 */
export const CascodeDiagram: React.FC = () => (
  <div className="w-full overflow-x-auto">
    <svg
      viewBox="0 0 560 220"
      className="w-full max-w-[540px] h-auto mx-auto select-none"
      role="img"
      aria-label="Cascode CE-CB amplifier topology diagram showing Q1 common-emitter driving Q2 common-base"
    >
      <rect x="0" y="0" width="560" height="220" rx="8" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1" />

      {/* VCC rail */}
      <line x1="160" y1="24" x2="360" y2="24" stroke="#0f172a" strokeWidth="2" />
      <text x="260" y="17" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('+VCC (AC Ground)', 11.5)}
      </text>

      {/* RC resistor */}
      <line x1="260" y1="24" x2="260" y2="40" stroke="#0f172a" strokeWidth="1.8" />
      <rect x="246" y="40" width="28" height="36" rx="3" fill="#ffffff" stroke="#4f46e5" strokeWidth="1.6" />
      <text x="284" y="62" fill="#4338ca" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RC', 11)}
      </text>
      <line x1="260" y1="76" x2="260" y2="92" stroke="#0f172a" strokeWidth="1.8" />

      {/* Output node */}
      <circle cx="260" cy="84" r="3.5" fill="#059669" />
      <line x1="260" y1="84" x2="360" y2="84" stroke="#059669" strokeWidth="1.8" />
      <text x="368" y="88" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vout (Av ≈ −gm1·RC)', 11.5)}
      </text>

      {/* Q2 (CB Stage) */}
      <circle cx="260" cy="108" r="16" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
      <text x="260" y="112" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Q2', 11)}
      </text>
      <text x="286" y="112" fill="#047857" fontSize="10.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
        CB Stage (AC Base Grounded)
      </text>
      {/* Q2 base to AC ground */}
      <line x1="244" y1="108" x2="180" y2="108" stroke="#0f172a" strokeWidth="1.6" />
      <line x1="180" y1="108" x2="180" y2="124" stroke="#0f172a" strokeWidth="1.6" />
      <line x1="170" y1="124" x2="190" y2="124" stroke="#0f172a" strokeWidth="1.6" />
      <line x1="174" y1="129" x2="186" y2="129" stroke="#0f172a" strokeWidth="1.3" />
      <text x="166" y="112" textAnchor="end" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('VBIAS (AC GND)', 10)}
      </text>

      {/* Inter-stage node between Q1 collector and Q2 emitter */}
      <line x1="260" y1="124" x2="260" y2="148" stroke="#4f46e5" strokeWidth="2" />
      <circle cx="260" cy="136" r="3.5" fill="#4f46e5" />
      <text x="276" y="140" fill="#4338ca" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ri2 ≈ re2 = 1/gm2 → Av1 ≈ −1', 10.5)}
      </text>

      {/* Q1 (CE Stage) */}
      <circle cx="260" cy="164" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
      <text x="260" y="168" textAnchor="middle" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Q1', 11)}
      </text>
      <text x="286" y="168" fill="#3730a3" fontSize="10.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
        CE Stage ({renderSvgNotation('CM,in ≈ 2·Cµ', 10.5)})
      </text>

      {/* Input to Q1 base */}
      <line x1="150" y1="164" x2="244" y2="164" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="150" cy="164" r="3.5" fill="#4f46e5" />
      <text x="140" y="168" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vin', 11.5)}
      </text>

      {/* Q1 emitter to ground */}
      <line x1="260" y1="180" x2="260" y2="198" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="248" y1="198" x2="272" y2="198" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="252" y1="203" x2="268" y2="203" stroke="#0f172a" strokeWidth="1.5" />
      <line x1="256" y1="208" x2="264" y2="208" stroke="#0f172a" strokeWidth="1.2" />
    </svg>
  </div>
);
