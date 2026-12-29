import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Cpu,
  SlidersHorizontal,
} from 'lucide-react';
import { MathFormula, renderSvgNotation } from './MathFormula';
import { DerivationBoard, EqBox, KatexExpr } from './DerivationBoard';
import { MosDiffBaseSchematicSvg } from './Topic9MosDiffPair';
import { MosDiffModeExcitationSvg, MosCommonModeExcitationSvg } from './MosDiffModeDiagrams';

interface Topic10MosDiffSmallSignalProps {
  onAskTutor: (prompt: string) => void;
}

type OutputMode = 'differential' | 'singleEnded';
type ModelViewTab = 'dc' | 'mosfet' | 'full';
type AnalysisStep = 1 | 2 | 3 | 4 | 5;

const ANALYSIS_STEPS: { step: AnalysisStep; shortTitle: string }[] = [
  { step: 1, shortTitle: '1. Diff-Mode' },
  { step: 2, shortTitle: '2. Diff Gains' },
  { step: 3, shortTitle: '3. Common-Mode' },
  { step: 4, shortTitle: '4. CMRR' },
  { step: 5, shortTitle: '5. Configurations' },
];

/* ============================================================================
 * SVG CIRCUIT DIAGRAMS (CONSISTENT UNIT 1 STYLE & NOTATION)
 * ==========================================================================*/

/** Single MOSFET small-signal equivalent model (hybrid-π) */
const MosfetSmallSignalModelSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 220"
    className="w-full h-auto block"
    role="img"
    aria-label="Small-signal equivalent model of an NMOS transistor showing open gate terminal, gate-source voltage vgs, controlled current source gm vgs, and output resistance ro between drain and source"
  >
    <rect x="20" y="10" width="720" height="26" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.5" />
    <text x="380" y="27" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {'MOSFET SMALL-SIGNAL EQUIVALENT MODEL (HYBRID-π):  '}
      {renderSvgNotation('ig = 0  |  id = gm·vgs + vds/ro', 11.5)}
    </text>

    {/* Boundary box representing transistor */}
    <rect x="150" y="54" width="440" height="128" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="6 4" />

    {/* Gate terminal (G) — open circuit */}
    <circle cx="96" cy="84" r="5" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="82" y="88" textAnchor="end" fill="#3730a3" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      G
    </text>
    <line x1="101" y1="84" x2="218" y2="84" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="218" cy="84" r="3.6" fill="#4f46e5" />
    <text x="158" y="75" textAnchor="middle" fill="#4338ca" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ig = 0', 10.5)} (open)
    </text>

    {/* + vgs - vertical gap */}
    <line x1="218" y1="96" x2="218" y2="146" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 4" />
    <text x="200" y="106" textAnchor="end" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +
    </text>
    <text x="196" y="127" textAnchor="end" fill="#3730a3" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vgs', 12.5)}
    </text>
    <text x="200" y="148" textAnchor="end" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      −
    </text>

    {/* Dependent current source gm * vgs */}
    <line x1="354" y1="84" x2="354" y2="96" stroke="#059669" strokeWidth="2.2" />
    <polygon points="354,96 380,122 354,148 328,122" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
    <line x1="354" y1="108" x2="354" y2="132" stroke="#3730a3" strokeWidth="2.2" />
    <polygon points="354,138 349,129 359,129" fill="#3730a3" />
    <text x="354" y="74" textAnchor="middle" fill="#3730a3" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vgs', 12)}
    </text>
    <line x1="354" y1="148" x2="354" y2="162" stroke="#d97706" strokeWidth="2.2" />

    {/* Output resistance ro */}
    <line x1="354" y1="84" x2="500" y2="84" stroke="#059669" strokeWidth="2.4" />
    <circle cx="354" cy="84" r="3.6" fill="#059669" />
    <circle cx="500" cy="84" r="3.6" fill="#475569" />
    <line x1="500" y1="84" x2="500" y2="100" stroke="#475569" strokeWidth="2.2" />
    <rect x="490" y="100" width="20" height="44" rx="3" fill="#ffffff" stroke="#475569" strokeWidth="2" />
    <text x="518" y="126" fill="#334155" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ro', 12.5)}
    </text>
    <line x1="500" y1="144" x2="500" y2="162" stroke="#d97706" strokeWidth="2.2" />

    {/* Drain terminal (D) */}
    <line x1="500" y1="84" x2="640" y2="84" stroke="#059669" strokeWidth="2.4" />
    <circle cx="645" cy="84" r="5" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <text x="658" y="88" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      D
    </text>
    <text x="606" y="74" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ← {renderSvgNotation('id', 10.5)}
    </text>

    {/* Source terminal (S) common rail */}
    <line x1="218" y1="162" x2="500" y2="162" stroke="#d97706" strokeWidth="2.6" />
    <circle cx="218" cy="162" r="3.6" fill="#d97706" />
    <circle cx="354" cy="162" r="3.6" fill="#d97706" />
    <circle cx="500" cy="162" r="3.6" fill="#d97706" />
    <line x1="354" y1="162" x2="354" y2="192" stroke="#d97706" strokeWidth="2.4" />
    <circle cx="354" cy="196" r="5" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
    <text x="368" y="201" fill="#92400e" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      S (Source)
    </text>
  </svg>
);

/** Full differential-mode small-signal equivalent circuit */
const FullSmallSignalModelSvg: React.FC<{ highlightVirtualGround?: boolean }> = ({
  highlightVirtualGround = false,
}) => (
  <svg
    viewBox="0 0 820 278"
    className="w-full h-auto block"
    role="img"
    aria-label="Full AC small-signal equivalent circuit of the MOS differential pair with M1 and M2 replaced by gm vgs and ro, drain resistors RD1 and RD2, and tail resistance RSS"
  >
    <rect
      x="20"
      y="8"
      width="780"
      height="26"
      rx="6"
      fill={highlightVirtualGround ? '#fffbeb' : '#eef2ff'}
      stroke={highlightVirtualGround ? '#fcd34d' : '#a5b4fc'}
      strokeWidth="1.5"
    />
    <text
      x="410"
      y="25"
      textAnchor="middle"
      fill={highlightVirtualGround ? '#92400e' : '#312e81'}
      fontSize="11.5"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {highlightVirtualGround ? (
        <>
          {'VIRTUAL AC GROUND:  '}
          {renderSvgNotation('id1 + id2 = 0  ⇒  vs = 0 V', 11.5)}
          {'  (NOT A PHYSICAL WIRE)'}
        </>
      ) : (
        <>
          {'DIFFERENTIAL SMALL-SIGNAL EQUIVALENT:  '}
          {renderSvgNotation('M1, M2 → (gm·vgs ∥ ro)  |  ISS → RSS  |  VDD → AC GND', 11.5)}
        </>
      )}
    </text>

    {highlightVirtualGround && (
      <g>
        <line x1="410" y1="44" x2="410" y2="236" stroke="#d97706" strokeWidth="2" strokeDasharray="6 4" />
        <rect x="336" y="138" width="148" height="32" rx="7" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
        <text x="410" y="158" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          VIRTUAL AC GND
        </text>
      </g>
    )}

    {/* Dashed boxes grouping each transistor's small-signal model */}
    <rect x="104" y="48" width="196" height="140" rx="8" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="5 4" />
    <text x="114" y="181" fill="#3730a3" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('M1', 10.5)}
    </text>
    <rect x="520" y="48" width="196" height="140" rx="8" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="5 4" />
    <text x="706" y="181" textAnchor="end" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('M2', 10.5)}
    </text>

    {/* Bottom AC Ground Rail */}
    <line x1="40" y1="240" x2="780" y2="240" stroke="#0f172a" strokeWidth="2.6" />
    <text x="328" y="256" textAnchor="middle" fill="#64748b" fontSize="8.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      (was +{renderSvgNotation('VDD)', 8.5)}
    </text>
    <text x="410" y="256" textAnchor="middle" fill="#64748b" fontSize="8.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      (was −{renderSvgNotation('VSS)', 8.5)}
    </text>
    <text x="492" y="256" textAnchor="middle" fill="#64748b" fontSize="8.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      (was +{renderSvgNotation('VDD)', 8.5)}
    </text>
    <text x="776" y="260" textAnchor="end" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      AC GROUND (0 V)
    </text>

    {/* LEFT INPUT vg1 = +vid/2 */}
    <circle cx="64" cy="134" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="64" y="138" textAnchor="middle" fill="#4f46e5" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +{renderSvgNotation('vid/2', 9)}
    </text>
    <line x1="64" y1="150" x2="64" y2="240" stroke="#0f172a" strokeWidth="2" />
    <circle cx="64" cy="240" r="3.6" fill="#0f172a" />
    <line x1="64" y1="118" x2="64" y2="82" stroke="#4f46e5" strokeWidth="2.2" />
    <line x1="64" y1="82" x2="132" y2="82" stroke="#4f46e5" strokeWidth="2.2" />
    <circle cx="132" cy="82" r="3.8" fill="#4f46e5" />
    <text x="132" y="72" textAnchor="middle" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('G1', 11)}
    </text>
    <line x1="132" y1="86" x2="132" y2="110" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
    <text x="132" y="124" textAnchor="middle" fill="#4338ca" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('+ vgs1 −', 10.5)}
    </text>
    <line x1="132" y1="134" x2="132" y2="160" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />

    {/* M1 Dependent Source gm*vgs1 */}
    <line x1="208" y1="74" x2="208" y2="96" stroke="#4f46e5" strokeWidth="2.2" />
    <polygon points="208,96 228,122 208,148 188,122" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.1" />
    <line x1="208" y1="108" x2="208" y2="132" stroke="#4338ca" strokeWidth="2" />
    <polygon points="208,138 203,129 213,129" fill="#4338ca" />
    <text x="208" y="64" textAnchor="middle" fill="#4338ca" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vgs1', 10.5)}
    </text>
    <line x1="208" y1="148" x2="208" y2="174" stroke="#d97706" strokeWidth="2.2" />

    {/* M1 ro branch */}
    <line x1="208" y1="74" x2="270" y2="74" stroke="#4f46e5" strokeWidth="2.2" />
    <circle cx="208" cy="74" r="3.6" fill="#4f46e5" />
    <circle cx="270" cy="74" r="3.4" fill="#64748b" />
    <line x1="270" y1="74" x2="270" y2="104" stroke="#475569" strokeWidth="1.9" />
    <rect x="262" y="104" width="16" height="36" rx="2.5" fill="#ffffff" stroke="#475569" strokeWidth="1.8" />
    <text x="284" y="126" fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ro', 10)}
    </text>
    <line x1="270" y1="140" x2="270" y2="174" stroke="#d97706" strokeWidth="1.9" />
    <circle cx="270" cy="174" r="3.2" fill="#d97706" />

    {/* RD1 to AC GND */}
    <line x1="270" y1="74" x2="328" y2="74" stroke="#059669" strokeWidth="2.2" />
    <circle cx="328" cy="74" r="3.8" fill="#059669" />
    <text x="334" y="64" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('D1 (vo1)', 10.5)}
    </text>
    <line x1="328" y1="74" x2="328" y2="104" stroke="#0f172a" strokeWidth="2" />
    <rect x="319" y="104" width="18" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="342" y="126" textAnchor="start" fill="#0f172a" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RD', 9.8)}
    </text>
    <line x1="328" y1="140" x2="328" y2="240" stroke="#0f172a" strokeWidth="2" />
    <circle cx="328" cy="240" r="3.6" fill="#0f172a" />

    {/* Common-Source Node S Bus + RSS */}
    <line x1="132" y1="160" x2="208" y2="160" stroke="#d97706" strokeWidth="2" />
    <circle cx="208" cy="160" r="3.2" fill="#d97706" />
    <line x1="208" y1="174" x2="612" y2="174" stroke="#d97706" strokeWidth="2.6" />
    <circle cx="410" cy="174" r="4.5" fill="#d97706" />
    {!highlightVirtualGround && (
      <text x="410" y="164" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Node S ({renderSvgNotation('vs)', 11)}
      </text>
    )}
    <line x1="410" y1="174" x2="410" y2="190" stroke="#d97706" strokeWidth="2.2" />
    <rect x="400" y="190" width="20" height="32" rx="3" fill="#fffbeb" stroke="#d97706" strokeWidth="2" />
    <text x="428" y="211" fill="#b45309" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RSS', 11)}
    </text>
    <line x1="410" y1="222" x2="410" y2="240" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="410" cy="240" r="3.6" fill="#0f172a" />

    {/* RIGHT BRANCH: RD2 */}
    <circle cx="492" cy="74" r="3.8" fill="#059669" />
    <text x="486" y="64" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('D2 (vo2)', 10.5)}
    </text>
    <line x1="492" y1="74" x2="492" y2="104" stroke="#0f172a" strokeWidth="2" />
    <rect x="483" y="104" width="18" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="478" y="126" textAnchor="end" fill="#0f172a" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RD', 9.8)}
    </text>
    <line x1="492" y1="140" x2="492" y2="240" stroke="#0f172a" strokeWidth="2" />
    <circle cx="492" cy="240" r="3.6" fill="#0f172a" />

    {/* M2 ro branch */}
    <line x1="492" y1="74" x2="550" y2="74" stroke="#059669" strokeWidth="2.2" />
    <circle cx="550" cy="74" r="3.4" fill="#64748b" />
    <line x1="550" y1="74" x2="550" y2="104" stroke="#475569" strokeWidth="1.9" />
    <rect x="542" y="104" width="16" height="36" rx="2.5" fill="#ffffff" stroke="#475569" strokeWidth="1.8" />
    <text x="536" y="126" textAnchor="end" fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ro', 10)}
    </text>
    <line x1="550" y1="140" x2="550" y2="174" stroke="#d97706" strokeWidth="1.9" />
    <circle cx="550" cy="174" r="3.2" fill="#d97706" />

    {/* M2 Dependent Source gm*vgs2 */}
    <line x1="550" y1="74" x2="612" y2="74" stroke="#059669" strokeWidth="2.2" />
    <circle cx="612" cy="74" r="3.6" fill="#059669" />
    <line x1="612" y1="74" x2="612" y2="96" stroke="#059669" strokeWidth="2.2" />
    <polygon points="612,96 632,122 612,148 592,122" fill="#ecfdf5" stroke="#059669" strokeWidth="2.1" />
    <line x1="612" y1="108" x2="612" y2="132" stroke="#047857" strokeWidth="2" />
    <polygon points="612,138 607,129 617,129" fill="#047857" />
    <text x="612" y="64" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vgs2', 10.5)}
    </text>
    <line x1="612" y1="148" x2="612" y2="174" stroke="#d97706" strokeWidth="2.2" />

    {/* RIGHT INPUT vg2 = -vid/2 */}
    <line x1="612" y1="160" x2="688" y2="160" stroke="#d97706" strokeWidth="2" />
    <circle cx="612" cy="160" r="3.2" fill="#d97706" />
    <line x1="688" y1="134" x2="688" y2="160" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
    <line x1="688" y1="86" x2="688" y2="110" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
    <text x="688" y="124" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('+ vgs2 −', 10.5)}
    </text>
    <circle cx="688" cy="82" r="3.8" fill="#059669" />
    <text x="688" y="72" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('G2', 11)}
    </text>
    <line x1="688" y1="82" x2="756" y2="82" stroke="#059669" strokeWidth="2.2" />
    <line x1="756" y1="82" x2="756" y2="118" stroke="#059669" strokeWidth="2.2" />
    <circle cx="756" cy="134" r="16" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <text x="756" y="138" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      −{renderSvgNotation('vid/2', 9)}
    </text>
    <line x1="756" y1="150" x2="756" y2="240" stroke="#0f172a" strokeWidth="2" />
    <circle cx="756" cy="240" r="3.6" fill="#0f172a" />
  </svg>
);

/** Differential half-circuits */
const TwoHalfCircuitsSvg: React.FC = () => (
  <svg
    viewBox="0 0 820 256"
    className="w-full h-auto block"
    role="img"
    aria-label="Two independent common-source differential half-circuits derived from the virtual AC ground symmetry cut: left M1 driven by +vid/2 and right M2 driven by -vid/2"
  >
    {/* Left Half-Circuit */}
    <rect x="18" y="12" width="380" height="232" rx="12" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
    <text x="208" y="34" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      LEFT CS HALF-CIRCUIT ({renderSvgNotation('M1)', 11.5)}
    </text>

    <line x1="168" y1="54" x2="220" y2="54" stroke="#0f172a" strokeWidth="2.4" />
    <line x1="194" y1="54" x2="194" y2="66" stroke="#0f172a" strokeWidth="2.2" />
    <rect x="184" y="66" width="20" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
    <text x="212" y="88" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RD ∥ ro', 11.5)}
    </text>
    <line x1="194" y1="102" x2="194" y2="132" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="194" cy="116" r="4" fill="#4f46e5" />
    <line x1="194" y1="116" x2="282" y2="116" stroke="#4f46e5" strokeWidth="2.2" />
    <circle cx="288" cy="116" r="4.5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="298" y="120" fill="#3730a3" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo1', 12)}
    </text>
    <text x="298" y="136" fill="#4338ca" fontSize="9.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      = −½{renderSvgNotation('gm(RD∥ro)vid', 9.3)}
    </text>

    {/* M1 */}
    <line x1="94" y1="148" x2="162" y2="148" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="88" cy="148" r="4.5" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="76" y="152" textAnchor="end" fill="#4f46e5" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +{renderSvgNotation('vid/2', 11)}
    </text>
    <line x1="162" y1="130" x2="162" y2="166" stroke="#0f172a" strokeWidth="3" />
    <line x1="170" y1="128" x2="170" y2="168" stroke="#0f172a" strokeWidth="2.4" />
    <line x1="170" y1="134" x2="194" y2="134" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="194" y1="132" x2="194" y2="134" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="170" y1="162" x2="194" y2="162" stroke="#0f172a" strokeWidth="2.2" />
    <polygon points="180,157 189,162 180,167" fill="#0f172a" />
    <text x="206" y="160" fill="#3730a3" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('M1', 12)}
    </text>

    {/* Virtual AC Ground at source */}
    <line x1="194" y1="162" x2="194" y2="192" stroke="#d97706" strokeWidth="2.4" />
    <line x1="176" y1="192" x2="212" y2="192" stroke="#d97706" strokeWidth="2.6" />
    <line x1="182" y1="198" x2="206" y2="198" stroke="#d97706" strokeWidth="2" />
    <line x1="188" y1="204" x2="200" y2="204" stroke="#d97706" strokeWidth="1.6" />
    <text x="194" y="224" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Virtual AC GND ({renderSvgNotation('vs = 0)', 10.5)}
    </text>

    {/* Right Half-Circuit */}
    <rect x="422" y="12" width="380" height="232" rx="12" fill="#ffffff" stroke="#059669" strokeWidth="2" />
    <text x="612" y="34" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      RIGHT CS HALF-CIRCUIT ({renderSvgNotation('M2)', 11.5)}
    </text>

    <line x1="572" y1="54" x2="624" y2="54" stroke="#0f172a" strokeWidth="2.4" />
    <line x1="598" y1="54" x2="598" y2="66" stroke="#0f172a" strokeWidth="2.2" />
    <rect x="588" y="66" width="20" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
    <text x="616" y="88" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RD ∥ ro', 11.5)}
    </text>
    <line x1="598" y1="102" x2="598" y2="132" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="598" cy="116" r="4" fill="#059669" />
    <line x1="598" y1="116" x2="686" y2="116" stroke="#059669" strokeWidth="2.2" />
    <circle cx="692" cy="116" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <text x="702" y="120" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo2', 12)}
    </text>
    <text x="702" y="136" fill="#059669" fontSize="9.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      = +½{renderSvgNotation('gm(RD∥ro)vid', 9.3)}
    </text>

    {/* M2 */}
    <line x1="498" y1="148" x2="566" y2="148" stroke="#059669" strokeWidth="2.4" />
    <circle cx="492" cy="148" r="4.5" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <text x="480" y="152" textAnchor="end" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      −{renderSvgNotation('vid/2', 11)}
    </text>
    <line x1="566" y1="130" x2="566" y2="166" stroke="#0f172a" strokeWidth="3" />
    <line x1="574" y1="128" x2="574" y2="168" stroke="#0f172a" strokeWidth="2.4" />
    <line x1="574" y1="134" x2="598" y2="134" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="598" y1="132" x2="598" y2="134" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="574" y1="162" x2="598" y2="162" stroke="#0f172a" strokeWidth="2.2" />
    <polygon points="584,157 593,162 584,167" fill="#0f172a" />
    <text x="610" y="160" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('M2', 12)}
    </text>

    {/* Virtual AC Ground at source */}
    <line x1="598" y1="162" x2="598" y2="192" stroke="#d97706" strokeWidth="2.4" />
    <line x1="580" y1="192" x2="616" y2="192" stroke="#d97706" strokeWidth="2.6" />
    <line x1="586" y1="198" x2="610" y2="198" stroke="#d97706" strokeWidth="2" />
    <line x1="592" y1="204" x2="604" y2="204" stroke="#d97706" strokeWidth="1.6" />
    <text x="598" y="224" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Virtual AC GND ({renderSvgNotation('vs = 0)', 10.5)}
    </text>
  </svg>
);

/** Full common-mode equivalent circuit */
const CommonModeFullEqSvg: React.FC = () => (
  <svg
    viewBox="0 0 820 264"
    className="w-full h-auto block"
    role="img"
    aria-label="Full common-mode small-signal equivalent circuit showing vcm applied to both gates, node S moving together at vs = 2 id RSS, and identical drain currents flowing through both transistors"
  >
    <rect x="20" y="8" width="780" height="26" rx="6" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1.5" />
    <text x="410" y="25" textAnchor="middle" fill="#991b1b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      COMMON-MODE EQUIVALENT:  {renderSvgNotation('vg1 = vg2 = vcm   |   ', 11.5)}NODE S MOVES ({renderSvgNotation('vs = 2·id·RSS ≠ 0)', 11.5)}
    </text>

    {/* AC ground bottom rail */}
    <line x1="60" y1="234" x2="760" y2="234" stroke="#0f172a" strokeWidth="2.6" />
    <text x="756" y="254" textAnchor="end" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      AC GROUND (0 V)
    </text>

    {/* Shared top AC GND for RD resistors */}
    <line x1="250" y1="54" x2="570" y2="54" stroke="#0f172a" strokeWidth="2.4" />
    <text x="410" y="47" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VDD → ', 10.5)}AC GROUND (0 V)
    </text>

    {/* Left branch: RD, M1, vcm */}
    <line x1="296" y1="54" x2="296" y2="66" stroke="#0f172a" strokeWidth="2" />
    <rect x="286" y="66" width="20" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
    <text x="278" y="87" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RD', 11.5)}
    </text>
    <line x1="296" y1="98" x2="296" y2="122" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="296" cy="110" r="4" fill="#b91c1c" />
    <line x1="220" y1="110" x2="296" y2="110" stroke="#b91c1c" strokeWidth="2" />
    <circle cx="214" cy="110" r="4.5" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2" />
    <text x="204" y="114" textAnchor="end" fill="#991b1b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo1', 11.5)}
    </text>
    {/* Downward id arrow */}
    <text x="314" y="92" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓ {renderSvgNotation('id', 10.5)}
    </text>

    {/* M1 */}
    <line x1="264" y1="122" x2="264" y2="156" stroke="#0f172a" strokeWidth="3" />
    <line x1="272" y1="120" x2="272" y2="158" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="272" y1="124" x2="296" y2="124" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="272" y1="154" x2="296" y2="154" stroke="#0f172a" strokeWidth="2.2" />
    <polygon points="282,149 291,154 282,159" fill="#0f172a" />
    <text x="308" y="144" fill="#1e293b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('M1', 11.5)}
    </text>
    {/* Left input vcm */}
    <line x1="120" y1="139" x2="264" y2="139" stroke="#b91c1c" strokeWidth="2.2" />
    <circle cx="104" cy="139" r="16" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2.2" />
    <text x="104" y="143" textAnchor="middle" fill="#991b1b" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vcm', 10)}
    </text>
    <line x1="104" y1="155" x2="104" y2="234" stroke="#0f172a" strokeWidth="2" />
    <circle cx="104" cy="234" r="3.5" fill="#0f172a" />

    {/* Right branch: RD, M2, vcm */}
    <line x1="524" y1="54" x2="524" y2="66" stroke="#0f172a" strokeWidth="2" />
    <rect x="514" y="66" width="20" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
    <text x="542" y="87" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RD', 11.5)}
    </text>
    <line x1="524" y1="98" x2="524" y2="122" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="524" cy="110" r="4" fill="#b91c1c" />
    <line x1="524" y1="110" x2="600" y2="110" stroke="#b91c1c" strokeWidth="2" />
    <circle cx="606" cy="110" r="4.5" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2" />
    <text x="616" y="114" fill="#991b1b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo2', 11.5)}
    </text>
    <text x="506" y="92" textAnchor="end" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('id', 10.5)} ↓
    </text>

    {/* M2 */}
    <line x1="556" y1="122" x2="556" y2="156" stroke="#0f172a" strokeWidth="3" />
    <line x1="548" y1="120" x2="548" y2="158" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="548" y1="124" x2="524" y2="124" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="548" y1="154" x2="524" y2="154" stroke="#0f172a" strokeWidth="2.2" />
    <polygon points="538,149 529,154 538,159" fill="#0f172a" />
    <text x="512" y="144" textAnchor="end" fill="#1e293b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('M2', 11.5)}
    </text>
    {/* Right input vcm */}
    <line x1="556" y1="139" x2="700" y2="139" stroke="#b91c1c" strokeWidth="2.2" />
    <circle cx="716" cy="139" r="16" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2.2" />
    <text x="716" y="143" textAnchor="middle" fill="#991b1b" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vcm', 10)}
    </text>
    <line x1="716" y1="155" x2="716" y2="234" stroke="#0f172a" strokeWidth="2" />
    <circle cx="716" cy="234" r="3.5" fill="#0f172a" />

    {/* Common-source bus & RSS */}
    <line x1="296" y1="154" x2="296" y2="170" stroke="#d97706" strokeWidth="2.4" />
    <line x1="524" y1="154" x2="524" y2="170" stroke="#d97706" strokeWidth="2.4" />
    <line x1="296" y1="170" x2="524" y2="170" stroke="#d97706" strokeWidth="2.8" />
    <circle cx="410" cy="170" r="4.5" fill="#d97706" />
    <text x="410" y="160" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Node S ({renderSvgNotation('vs ≠ 0', 11)})
    </text>
    <line x1="410" y1="170" x2="410" y2="184" stroke="#b91c1c" strokeWidth="2.4" />
    <rect x="400" y="184" width="20" height="34" rx="3" fill="#fffbeb" stroke="#b91c1c" strokeWidth="2" />
    <text x="428" y="205" fill="#991b1b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RSS  (carries 2·id)', 11.5)}
    </text>
    <line x1="410" y1="218" x2="410" y2="234" stroke="#0f172a" strokeWidth="2.4" />
    <circle cx="410" cy="234" r="3.5" fill="#0f172a" />
  </svg>
);

/** Common-mode tail split & degenerated half-circuit */
const CommonModeSplitSvg: React.FC = () => (
  <svg
    viewBox="0 0 820 246"
    className="w-full h-auto block"
    role="img"
    aria-label="Common-mode half-circuit showing finite tail resistance RSS split into two parallel 2 RSS branches yielding a source-degenerated common-source amplifier"
  >
    <rect x="20" y="8" width="780" height="26" rx="6" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1.5" />
    <text x="410" y="25" textAnchor="middle" fill="#991b1b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      COMMON-MODE HALF-CIRCUIT SPLIT:   {renderSvgNotation('RSS = (2·RSS) ∥ (2·RSS)', 11.5)}
    </text>

    {/* Left: Splitting RSS */}
    <rect x="24" y="48" width="276" height="184" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.6" />
    <text x="162" y="68" textAnchor="middle" fill="#1e293b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      SYMMETRIC TAIL SPLIT
    </text>
    <line x1="78" y1="86" x2="78" y2="106" stroke="#0f172a" strokeWidth="2.2" />
    <rect x="68" y="106" width="20" height="42" rx="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
    <text x="78" y="168" textAnchor="middle" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RSS', 12)}
    </text>
    <line x1="78" y1="148" x2="78" y2="188" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="64" y1="188" x2="92" y2="188" stroke="#0f172a" strokeWidth="2.2" />
    <text x="126" y="132" textAnchor="middle" fill="#475569" fontSize="18" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ≡
    </text>

    <line x1="178" y1="86" x2="248" y2="86" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="178" y1="86" x2="178" y2="106" stroke="#0f172a" strokeWidth="2.2" />
    <rect x="168" y="106" width="20" height="42" rx="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
    <line x1="178" y1="148" x2="178" y2="188" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="164" y1="188" x2="192" y2="188" stroke="#0f172a" strokeWidth="2.2" />
    <text x="178" y="208" textAnchor="middle" fill="#991b1b" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      2·{renderSvgNotation('RSS', 11)}
    </text>

    <line x1="213" y1="78" x2="213" y2="198" stroke="#4f46e5" strokeWidth="1.8" strokeDasharray="5 4" />
    <text x="213" y="222" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ZERO CROSS-CURRENT
    </text>

    <line x1="248" y1="86" x2="248" y2="106" stroke="#0f172a" strokeWidth="2.2" />
    <rect x="238" y="106" width="20" height="42" rx="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
    <line x1="248" y1="148" x2="248" y2="188" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="234" y1="188" x2="262" y2="188" stroke="#0f172a" strokeWidth="2.2" />
    <text x="248" y="208" textAnchor="middle" fill="#991b1b" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      2·{renderSvgNotation('RSS', 11)}
    </text>

    {/* Arrow */}
    <line x1="300" y1="140" x2="340" y2="140" stroke="#b91c1c" strokeWidth="2.8" />
    <polygon points="334,133 334,147 348,140" fill="#b91c1c" />

    {/* Right: Common-Mode Half-Circuit */}
    <rect x="348" y="48" width="448" height="184" rx="12" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
    <text x="572" y="68" textAnchor="middle" fill="#991b1b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      COMMON-MODE HALF-CIRCUIT (SOURCE DEGENERATED)
    </text>

    <line x1="472" y1="82" x2="528" y2="82" stroke="#0f172a" strokeWidth="2.4" />
    <line x1="500" y1="82" x2="500" y2="90" stroke="#0f172a" strokeWidth="2.2" />
    <rect x="490" y="90" width="20" height="30" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
    <text x="518" y="110" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RD', 12)}
    </text>

    <line x1="500" y1="120" x2="500" y2="140" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="500" cy="130" r="3.8" fill="#b91c1c" />
    <line x1="500" y1="130" x2="586" y2="130" stroke="#b91c1c" strokeWidth="2.2" />
    <circle cx="592" cy="130" r="4.5" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
    <text x="602" y="134" fill="#991b1b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo(cm)', 12)}
    </text>

    <line x1="422" y1="152" x2="478" y2="152" stroke="#b91c1c" strokeWidth="2.4" />
    <circle cx="416" cy="152" r="4.5" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2.2" />
    <text x="404" y="156" textAnchor="end" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vcm', 12)}
    </text>
    <line x1="478" y1="139" x2="478" y2="165" stroke="#0f172a" strokeWidth="3" />
    <line x1="485" y1="138" x2="485" y2="166" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="485" y1="142" x2="500" y2="142" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="500" y1="140" x2="500" y2="142" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="485" y1="162" x2="500" y2="162" stroke="#0f172a" strokeWidth="2.2" />
    <polygon points="498,162 491,158 491,166" fill="#0f172a" />

    <line x1="500" y1="162" x2="500" y2="174" stroke="#b91c1c" strokeWidth="2.2" />
    <rect x="490" y="174" width="20" height="30" rx="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
    <text x="518" y="194" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      2·{renderSvgNotation('RSS', 11.5)}
    </text>
    <line x1="500" y1="204" x2="500" y2="218" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="486" y1="218" x2="514" y2="218" stroke="#0f172a" strokeWidth="2.4" />
    <line x1="492" y1="223" x2="508" y2="223" stroke="#0f172a" strokeWidth="1.8" />

    <rect x="598" y="156" width="184" height="58" rx="8" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1.5" />
    <text x="690" y="178" textAnchor="middle" fill="#991b1b" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vs = id · (2·RSS)', 10.5)}
    </text>
    <text x="690" y="199" textAnchor="middle" fill="#7f1d1d" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Acm(SE) = −gm·RD/(1+2·gm·RSS)', 9.2)}
    </text>
  </svg>
);

/** Reusable compact MOS diff-pair diagram for SE-SE, DE-SE, and DE-DE */
const ConfigDiagramSvg: React.FC<{ variant: 'se-se' | 'de-se' | 'de-de' }> = ({ variant }) => {
  const isSeIn = variant === 'se-se';
  const isDiffOut = variant === 'de-de';
  return (
    <svg
      viewBox="0 0 320 198"
      className="w-full h-auto block"
      role="img"
      aria-label={
        variant === 'se-se'
          ? 'SE-SE configuration: single-ended input at M1, gate 2 grounded, output taken from drain 1'
          : variant === 'de-se'
            ? 'DE-SE configuration: differential input across M1 and M2, single-ended output taken from drain 1'
            : 'DE-DE configuration: differential input across M1 and M2, differential output taken between drain 1 and drain 2'
      }
    >
      {/* +VDD rail */}
      <line x1="88" y1="22" x2="232" y2="22" stroke="#b91c1c" strokeWidth="2.2" />
      <text x="160" y="15" textAnchor="middle" fill="#b91c1c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +{renderSvgNotation('VDD', 9.5)}
      </text>

      {/* Left RD */}
      <line x1="114" y1="22" x2="114" y2="34" stroke="#0f172a" strokeWidth="1.8" />
      <rect x="106" y="34" width="16" height="28" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.7" />
      <text x="100" y="51" textAnchor="end" fill="#334155" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RD', 9)}
      </text>
      <line x1="114" y1="62" x2="114" y2="86" stroke="#0f172a" strokeWidth="1.8" />

      {/* Right RD */}
      <line x1="206" y1="22" x2="206" y2="34" stroke="#0f172a" strokeWidth="1.8" />
      <rect x="198" y="34" width="16" height="28" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.7" />
      <text x="220" y="51" fill="#334155" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RD', 9)}
      </text>
      <line x1="206" y1="62" x2="206" y2="86" stroke="#0f172a" strokeWidth="1.8" />

      {/* Outputs */}
      <circle cx="114" cy="74" r="3" fill="#059669" />
      <line x1="114" y1="74" x2="54" y2="74" stroke="#059669" strokeWidth="1.8" />
      <circle cx="50" cy="74" r="3.5" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
      <text x="42" y="77" textAnchor="end" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(isDiffOut ? 'vo1 (+)' : 'vo1', 9.5)}
      </text>

      {isDiffOut && (
        <>
          <circle cx="206" cy="74" r="3" fill="#059669" />
          <line x1="206" y1="74" x2="266" y2="74" stroke="#059669" strokeWidth="1.8" />
          <circle cx="270" cy="74" r="3.5" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
          <text x="278" y="77" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('vo2 (−)', 9.5)}
          </text>
          <text x="160" y="70" textAnchor="middle" fill="#047857" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('vod = vo1 − vo2', 8.8)}
          </text>
        </>
      )}

      {/* M1 */}
      <line x1="88" y1="86" x2="88" y2="114" stroke="#0f172a" strokeWidth="2.5" />
      <line x1="94" y1="84" x2="94" y2="116" stroke="#0f172a" strokeWidth="1.9" />
      <line x1="94" y1="88" x2="114" y2="88" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="94" y1="112" x2="114" y2="112" stroke="#0f172a" strokeWidth="1.8" />
      <polygon points="103,108 111,112 103,116" fill="#0f172a" />
      <text x="122" y="104" fill="#1e293b" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M1', 9.5)}
      </text>

      {/* M2 */}
      <line x1="232" y1="86" x2="232" y2="114" stroke="#0f172a" strokeWidth="2.5" />
      <line x1="226" y1="84" x2="226" y2="116" stroke="#0f172a" strokeWidth="1.9" />
      <line x1="226" y1="88" x2="206" y2="88" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="226" y1="112" x2="206" y2="112" stroke="#0f172a" strokeWidth="1.8" />
      <polygon points="217,108 209,112 217,116" fill="#0f172a" />
      <text x="198" y="104" textAnchor="end" fill="#1e293b" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M2', 9.5)}
      </text>

      {/* Left input */}
      <line x1="50" y1="100" x2="88" y2="100" stroke="#4f46e5" strokeWidth="1.9" />
      <circle cx="46" cy="100" r="3.5" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.9" />
      <text x="38" y="103" textAnchor="end" fill="#3730a3" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(isSeIn ? 'vin' : '+vid/2', 9.5)}
      </text>

      {/* Right input (either AC GND or -vid/2) */}
      {isSeIn ? (
        <>
          <line x1="232" y1="100" x2="262" y2="100" stroke="#64748b" strokeWidth="1.9" />
          <line x1="262" y1="100" x2="262" y2="120" stroke="#64748b" strokeWidth="1.9" />
          <line x1="250" y1="120" x2="274" y2="120" stroke="#0f172a" strokeWidth="2" />
          <line x1="254" y1="125" x2="270" y2="125" stroke="#0f172a" strokeWidth="1.6" />
          <line x1="258" y1="130" x2="266" y2="130" stroke="#0f172a" strokeWidth="1.3" />
          <text x="262" y="143" textAnchor="middle" fill="#475569" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            GND (0)
          </text>
        </>
      ) : (
        <>
          <line x1="232" y1="100" x2="270" y2="100" stroke="#4f46e5" strokeWidth="1.9" />
          <circle cx="274" cy="100" r="3.5" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.9" />
          <text x="282" y="103" fill="#3730a3" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('−vid/2', 9.5)}
          </text>
        </>
      )}

      {/* Common-source node S + ISS */}
      <line x1="114" y1="112" x2="114" y2="128" stroke="#d97706" strokeWidth="2" />
      <line x1="206" y1="112" x2="206" y2="128" stroke="#d97706" strokeWidth="2" />
      <line x1="114" y1="128" x2="206" y2="128" stroke="#d97706" strokeWidth="2.4" />
      <circle cx="160" cy="128" r="3.2" fill="#d97706" />
      <line x1="160" y1="128" x2="160" y2="140" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="160" cy="152" r="12" fill="#fffbeb" stroke="#b91c1c" strokeWidth="1.8" />
      <line x1="160" y1="145" x2="160" y2="156" stroke="#b91c1c" strokeWidth="1.6" />
      <polygon points="160,160 156,154 164,154" fill="#b91c1c" />
      <text x="178" y="156" fill="#991b1b" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ISS', 9.5)}
      </text>
      <line x1="160" y1="164" x2="160" y2="178" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="132" y1="178" x2="188" y2="178" stroke="#0f172a" strokeWidth="2" />
      <text x="160" y="191" textAnchor="middle" fill="#334155" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        −{renderSvgNotation('VSS', 9)}
      </text>
    </svg>
  );
};

/* ============================================================================
 * MAIN TOPIC 1.10 COMPONENT: SMALL-SIGNAL OPERATION OF THE MOS DIFF PAIR
 * ==========================================================================*/
export const Topic10MosDiffSmallSignal: React.FC<Topic10MosDiffSmallSignalProps> = ({
  onAskTutor,
}) => {
  const [modelTab, setModelTab] = useState<ModelViewTab>('dc');
  const [analysisTab, setAnalysisTab] = useState<AnalysisStep | 'lab'>(1);
  const [cmCase, setCmCase] = useState<'finite' | 'ideal'>('finite');

  // Interactive Gain & CMRR Lab state
  const [outputMode, setOutputMode] = useState<OutputMode>('differential');
  const [gmMs, setGmMs] = useState<number>(2.0);
  const [rdKohm, setRdKohm] = useState<number>(5.0);
  const [rssKohm, setRssKohm] = useState<number>(50.0);
  const [mismatchPct, setMismatchPct] = useState<number>(2.0);

  const lab = useMemo(() => {
    const roKohm = 100;
    const rdEffKohm = (rdKohm * roKohm) / (rdKohm + roKohm);

    const adDiff = gmMs * rdEffKohm;
    const adSE = 0.5 * adDiff;
    const adMag = outputMode === 'differential' ? adDiff : adSE;

    const denom = 1 + 2 * gmMs * rssKohm;
    const acmSE = (gmMs * rdKohm) / denom;
    const deltaRdKohm = (mismatchPct / 100) * rdKohm;
    const acmDiff = (gmMs * deltaRdKohm) / denom;
    const acmMag = outputMode === 'differential' ? acmDiff : acmSE;

    const isIdealZeroAcm = outputMode === 'differential' && mismatchPct === 0;
    const cmrrLinear = isIdealZeroAcm ? Infinity : adMag / Math.max(1e-9, acmMag);

    const adDb = 20 * Math.log10(Math.max(1e-6, adMag));
    const cmrrDb = isIdealZeroAcm ? Infinity : 20 * Math.log10(Math.max(1, cmrrLinear));

    const vidAmpMv = 10;
    const vcmAmpMv = 200;
    const sigOutAmpMv = adMag * vidAmpMv;
    const noiseOutAmpMv = acmMag * vcmAmpMv;

    const plotLeft = 46;
    const plotW = 396;
    const plotMidY = 112;
    const maxScaleMv = Math.max(120, sigOutAmpMv + noiseOutAmpMv, 1.15 * sigOutAmpMv);
    const scalePxPerMv = 74 / maxScaleMv;

    const ptsClean: string[] = [];
    const ptsTotal: string[] = [];
    const ptsNoise: string[] = [];
    const samples = 140;

    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const x = plotLeft + t * plotW;
      const sigVal = sigOutAmpMv * Math.sin(2 * Math.PI * 2 * t);
      const noiseVal = noiseOutAmpMv * Math.sin(2 * Math.PI * 7 * t);
      const totalVal = sigVal + noiseVal;

      ptsClean.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(plotMidY - sigVal * scalePxPerMv).toFixed(1)}`);
      ptsTotal.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(plotMidY - totalVal * scalePxPerMv).toFixed(1)}`);
      ptsNoise.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(plotMidY - noiseVal * scalePxPerMv).toFixed(1)}`);
    }

    const adBarPct = Math.min(100, Math.max(4, (adDb / 50) * 100));
    const cmrrBarPct = isIdealZeroAcm ? 100 : Math.min(100, Math.max(6, (cmrrDb / 110) * 100));

    let qualityLabel = 'High Rejection — Clean Output';
    let qualityTone: 'good' | 'warn' | 'bad' = 'good';
    let observeNote = '';

    if (isIdealZeroAcm) {
      qualityLabel = 'Ideal Symmetry (CMRR = ∞ dB)';
      qualityTone = 'good';
      observeNote =
        'With ΔRD = 0% in DE–DE mode, both drains see the exact same common-mode shift, so vo1 − vo2 cancels the 200 mV hum completely.';
    } else if (outputMode === 'singleEnded' && cmrrDb < 38) {
      qualityLabel = 'Heavy Common-Mode Leakage (SE)';
      qualityTone = 'bad';
      observeNote = `In single-ended output mode, common-mode hum is reduced by only ${cmrrDb.toFixed(1)} dB. Increase RSS or switch to Differential Output.`;
    } else if (cmrrDb < 50) {
      qualityLabel = 'Moderate CMRR — Visible Hum';
      qualityTone = 'warn';
      observeNote = `At CMRR = ${cmrrDb.toFixed(1)} dB, the 200 mV hum adds ${noiseOutAmpMv.toFixed(1)} mV to the output. Raise RSS or reduce ΔRD/RD.`;
    } else {
      qualityLabel = 'Strong Rejection (CMRR ≥ 50 dB)';
      qualityTone = 'good';
      observeNote = `Differential subtraction with RSS = ${rssKohm.toFixed(0)} kΩ reduces the 200 mV hum to ${noiseOutAmpMv.toFixed(2)} mV (${cmrrDb.toFixed(1)} dB CMRR).`;
    }

    return {
      adMag,
      acmMag,
      adDb,
      cmrrLinear,
      cmrrDb,
      isIdealZeroAcm,
      sigOutAmpMv,
      noiseOutAmpMv,
      pathClean: ptsClean.join(' '),
      pathTotal: ptsTotal.join(' '),
      pathNoise: ptsNoise.join(' '),
      adBarPct,
      cmrrBarPct,
      qualityLabel,
      qualityTone,
      observeNote,
    };
  }, [outputMode, gmMs, rdKohm, rssKohm, mismatchPct]);

  const applyPreset = (preset: 'ideal' | 'realIc' | 'weakTail' | 'singleEndedLeak') => {
    if (preset === 'ideal') {
      setOutputMode('differential');
      setGmMs(2.0);
      setRdKohm(5.0);
      setRssKohm(50);
      setMismatchPct(0);
    } else if (preset === 'realIc') {
      setOutputMode('differential');
      setGmMs(2.5);
      setRdKohm(5.0);
      setRssKohm(100);
      setMismatchPct(1.5);
    } else if (preset === 'weakTail') {
      setOutputMode('differential');
      setGmMs(1.5);
      setRdKohm(5.0);
      setRssKohm(10);
      setMismatchPct(6.0);
    } else {
      setOutputMode('singleEnded');
      setGmMs(1.5);
      setRdKohm(5.0);
      setRssKohm(15);
      setMismatchPct(2.0);
    }
  };

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102a4c] tracking-tight">
            1.10 Small-Signal Operation of the MOS Differential Pair
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            A step-by-step study from the balanced DC operating point and small-signal model to virtual AC ground, differential and common-mode gains, CMRR, and input-output configurations.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Walk me through Topic 1.10 step by step: from the balanced DC operating point and gm, to virtual AC ground, differential gain Ad = −gm RD, common-mode gain Acm(SE), and CMRR.'
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] hover:bg-[#e1ebf7] rounded transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
        >
          ECA Help
        </button>
      </div>

      {/* ==================== SECTION 1: INTRODUCTION ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            1. Introduction to Small-Signal Operation
          </h3>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-sm text-slate-700 leading-relaxed">
              In Topic 1.9, we studied how the drain currents change when the input voltage difference is large.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              In this topic, we apply a very small input voltage around the normal DC operating condition.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              The drain currents then change only slightly. This allows us to use a simple small-signal model to calculate the voltage gain and input-output behaviour.
            </p>
            <div className="pt-1 space-y-2">
              <div className="text-xs font-bold text-[#102a4c] uppercase tracking-wide">
                Simple comparison
              </div>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                      <th className="px-4 py-2">Large-Signal Operation</th>
                      <th className="px-4 py-2">Small-Signal Operation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700">
                    <tr>
                      <td className="px-4 py-2">Large input voltage changes</td>
                      <td className="px-4 py-2">Very small input voltage changes</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">Drain currents change significantly</td>
                      <td className="px-4 py-2">Drain currents change slightly</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">Uses the nonlinear MOSFET equation</td>
                      <td className="px-4 py-2">Uses the small-signal model</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">Studies current steering</td>
                      <td className="px-4 py-2">Studies voltage gain</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3.5 space-y-1">
              <div className="text-xs font-bold text-indigo-950 uppercase tracking-wide">
                Important idea
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                Small-signal analysis studies how a small change in input voltage produces a small change in output voltage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: BALANCED DC & SMALL-SIGNAL MODELS ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Balanced DC Point &amp; Small-Signal Model
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Switch tabs below to step from the balanced DC differential pair to the single MOSFET model and the full AC equivalent circuit.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div
              className="flex flex-wrap border-b border-slate-200 bg-slate-50/70 px-2"
              role="tablist"
              aria-label="Inspect balanced DC circuit and small-signal equivalent models"
            >
              {(
                [
                  { id: 'dc', label: '1. Balanced DC Pair' },
                  { id: 'mosfet', label: '2. MOSFET Small-Signal Model' },
                  { id: 'full', label: '3. Full AC Equivalent Circuit' },
                ] as { id: ModelViewTab; label: string }[]
              ).map((tab) => {
                const active = modelTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setModelTab(tab.id)}
                    className={`px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#1e3a5f] text-[#102a4c] font-semibold'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {modelTab === 'dc' && (
              <div className="p-4 sm:p-5 space-y-4">
                <p className="text-sm text-slate-700 leading-relaxed">
                  Small-signal analysis starts with the circuit biased symmetrically (<KatexExpr latex="V_{G1} = V_{G2}" className="text-[13.5px]" />) so both matched MOSFETs (<KatexExpr latex="M_1 = M_2" className="text-[13.5px]" />) operate in saturation and share the fixed tail current <KatexExpr latex="I_{SS}" className="text-[13.5px]" /> equally.
                </p>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <MosDiffBaseSchematicSvg mode="smallSignalStart" showRss={true} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5 text-center">
                    <div className="text-xs font-semibold text-slate-700">Equal Drain Currents at Balance</div>
                    <KatexExpr latex="I_{D1} = I_{D2} = \frac{I_{SS}}{2}" className="text-[16px] font-bold text-[#102a4c]" />
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <KatexExpr latex="I_{D1}, I_{D2}" className="text-[12px]" /> are the DC drain currents; <KatexExpr latex="I_{SS}" className="text-[12px]" /> is the tail current.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5 text-center">
                    <div className="text-xs font-semibold text-slate-700">Overdrive Voltage Definition</div>
                    <KatexExpr latex="V_{OV} = V_{GS} - V_{TH}" className="text-[16px] font-bold text-[#102a4c]" />
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <KatexExpr latex="V_{GS}" className="text-[12px]" /> is the gate-to-source voltage and <KatexExpr latex="V_{TH}" className="text-[12px]" /> is the turn-on threshold voltage.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {modelTab === 'mosfet' && (
              <div className="p-4 sm:p-5 space-y-4">
                <p className="text-sm text-slate-700 leading-relaxed">
                  To analyze small AC signals without solving nonlinear equations, we replace each MOSFET with its simple linear small-signal model. Constant DC supply rails (<KatexExpr latex="+V_{DD}" className="text-[13.5px]" />, <KatexExpr latex="-V_{SS}" className="text-[13.5px]" />) are set to AC ground because DC voltages do not change with time.
                </p>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
                  <div className="max-w-4xl mx-auto">
                    <MosfetSmallSignalModelSvg />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 space-y-1">
                    <div className="text-xs font-bold text-[#102a4c]">Open Gate Input</div>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      Gate current is zero (<KatexExpr latex="i_g = 0" className="text-[12px]" />) because the oxide layer insulates the gate from the channel.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 space-y-1">
                    <div className="text-xs font-bold text-[#102a4c]">Controlled Source <KatexExpr latex="g_m v_{gs}" className="text-[12.5px]" /></div>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      Models the drain current change produced by the small gate-to-source input voltage <KatexExpr latex="v_{gs}" className="text-[12px]" />.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 space-y-1">
                    <div className="text-xs font-bold text-[#102a4c]">Output Resistance <KatexExpr latex="r_o" className="text-[12.5px]" /></div>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      Models how drain current slightly increases with drain-to-source voltage (<KatexExpr latex="v_{ds}" className="text-[12px]" />). It sits in parallel with <KatexExpr latex="R_D" className="text-[12px]" /> at AC.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {modelTab === 'full' && (
              <div className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs text-slate-700">
                  <div className="rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2">
                    <div className="font-semibold text-[#102a4c]">1. Replace <KatexExpr latex="M_1, M_2" className="text-[12px]" /></div>
                    <p className="mt-0.5 leading-snug">Substitute each MOSFET with <KatexExpr latex="g_m v_{gs} \parallel r_o" className="text-[11.5px]" /> (arrow drain → source).</p>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2">
                    <div className="font-semibold text-[#102a4c]">2. Short DC supplies</div>
                    <p className="mt-0.5 leading-snug"><KatexExpr latex="+V_{DD}" className="text-[11.5px]" /> and <KatexExpr latex="-V_{SS}" className="text-[11.5px]" /> become <strong>AC ground (0 V)</strong>. Both <KatexExpr latex="R_D" className="text-[11.5px]" /> tie to ground.</p>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2">
                    <div className="font-semibold text-[#102a4c]">3. Replace <KatexExpr latex="I_{SS}" className="text-[12px]" /></div>
                    <p className="mt-0.5 leading-snug">The tail current source becomes its AC resistance <KatexExpr latex="R_{SS}" className="text-[11.5px]" /> to ground.</p>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2">
                    <div className="font-semibold text-[#102a4c]">4. Apply AC inputs</div>
                    <p className="mt-0.5 leading-snug">Connect <KatexExpr latex="+v_{id}/2" className="text-[11.5px]" /> to <KatexExpr latex="G_1" className="text-[11.5px]" /> and <KatexExpr latex="-v_{id}/2" className="text-[11.5px]" /> to <KatexExpr latex="G_2" className="text-[11.5px]" />.</p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <FullSmallSignalModelSvg highlightVirtualGround={false} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== SECTION 3: MOSFET TRANSCONDUCTANCE (gm) ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            3. MOSFET Transconductance (<KatexExpr latex="g_m" className="text-[18px]" />)
          </h3>
        </div>
        <div className="p-5 sm:p-6">
          <DerivationBoard
            heading="Derivation of Small-Signal Transconductance"
            subtitle="Transconductance relates a small change in gate-source voltage to the resulting change in drain current."
            steps={[
              {
                label: 'Start from the definition of transconductance.',
                equation: <KatexExpr latex="g_m = \frac{dI_D}{dV_{GS}}" className="text-[16px] font-semibold" />,
                supportNote: (
                  <>
                    Slope of the <KatexExpr latex="I_D" className="text-[12px]" />–<KatexExpr latex="V_{GS}" className="text-[12px]" /> curve at the DC operating point.
                  </>
                ),
              },
              {
                label: 'Write the MOSFET saturation drain current equation.',
                equation: (
                  <KatexExpr
                    latex="I_D = \frac{1}{2}k_n'\!\left(\frac{W}{L}\right)(V_{GS} - V_{TH})^2"
                    className="text-[15px] font-semibold"
                  />
                ),
                supportNote: (
                  <>
                    <KatexExpr latex="k_n'" className="text-[12px]" /> is the process transconductance parameter, <KatexExpr latex="W/L" className="text-[12px]" /> is the aspect ratio, and <KatexExpr latex="V_{TH}" className="text-[12px]" /> is the threshold voltage.
                  </>
                ),
              },
              {
                label: (
                  <>
                    Differentiate <KatexExpr latex="I_D" className="text-[13px]" /> with respect to <KatexExpr latex="V_{GS}" className="text-[13px]" />.
                  </>
                ),
                equation: (
                  <KatexExpr
                    latex="g_m = \frac{1}{2}k_n'\!\left(\frac{W}{L}\right)\!\cdot 2(V_{GS} - V_{TH}) = k_n'\!\left(\frac{W}{L}\right)(V_{GS} - V_{TH})"
                    className="text-[13.5px] sm:text-[14.5px] font-semibold"
                  />
                ),
                supportEquations: [
                  <KatexExpr key="gm-rule" latex="\frac{d}{dV_{GS}}(V_{GS}-V_{TH})^2 = 2(V_{GS}-V_{TH})" className="text-[12px]" />,
                ],
                supportNote: (
                  <>
                    By the power rule, the factor <KatexExpr latex="2" className="text-[12px]" /> cancels with <KatexExpr latex="\frac{1}{2}" className="text-[12px]" />.
                  </>
                ),
              },
              {
                label: (
                  <>
                    Substitute the overdrive voltage <KatexExpr latex="V_{OV} = V_{GS} - V_{TH}" className="text-[13px]" />.
                  </>
                ),
                equation: (
                  <KatexExpr
                    latex="g_m = k_n'\!\left(\frac{W}{L}\right)V_{OV}"
                    className="text-[15.5px] font-semibold"
                  />
                ),
                supportNote: (
                  <>
                    This substitution expresses the derivative in terms of the DC bias parameter <KatexExpr latex="V_{OV}" className="text-[12px]" />.
                  </>
                ),
              },
              {
                label: (
                  <>
                    Eliminate <KatexExpr latex="k_n'(W/L)" className="text-[13px]" /> using the saturation current equation.
                  </>
                ),
                equation: (
                  <KatexExpr
                    latex="g_m = \left(\frac{2I_D}{V_{OV}^2}\right)V_{OV} = \frac{2I_D}{V_{OV}}"
                    className="text-[15.5px] font-semibold"
                  />
                ),
                supportEquations: [
                  <KatexExpr key="gm-rearr" latex="I_D = \frac{1}{2}k_n'\!\left(\frac{W}{L}\right)V_{OV}^2 \;\Rightarrow\; k_n'\!\left(\frac{W}{L}\right) = \frac{2I_D}{V_{OV}^2}" className="text-[12px]" />,
                ],
                supportNote: (
                  <>
                    Isolating <KatexExpr latex="k_n'(W/L)" className="text-[12px]" /> and substituting lets one factor of <KatexExpr latex="V_{OV}" className="text-[12px]" /> cancel.
                  </>
                ),
              },
              {
                label: (
                  <>
                    Substitute the balanced drain current <KatexExpr latex="I_D = \frac{I_{SS}}{2}" className="text-[13px]" />.
                  </>
                ),
                equation: <KatexExpr latex="g_m = \frac{2\left(\frac{I_{SS}}{2}\right)}{V_{OV}} = \frac{I_{SS}}{V_{OV}}" className="text-[15.5px] font-semibold" />,
                supportEquations: [
                  <KatexExpr key="gm-bal" latex="I_{D1} = I_{D2} = \frac{I_{SS}}{2}" className="text-[13px]" />,
                ],
                supportNote: (
                  <>
                    Both matched transistors carry half of <KatexExpr latex="I_{SS}" className="text-[12px]" />, so <KatexExpr latex="2" className="text-[12px]" /> cancels with <KatexExpr latex="\frac{1}{2}" className="text-[12px]" />.
                  </>
                ),
              },
            ]}
            finalLabel="Final Result"
            finalExpression={
              <EqBox variant="final">
                <KatexExpr latex="g_m = \frac{2I_D}{V_{OV}} = \frac{I_{SS}}{V_{OV}}" className="text-[16px] font-bold text-[#102a4c]" />
              </EqBox>
            }
            physicalInterpretation={
              <p>
                From <KatexExpr latex="g_m = \frac{I_{SS}}{V_{OV}}" className="text-[13px]" />, transconductance increases when the bias tail current <KatexExpr latex="I_{SS}" className="text-[13px]" /> is increased or the overdrive voltage <KatexExpr latex="V_{OV}" className="text-[13px]" /> is reduced.
              </p>
            }
          />
        </div>
      </section>

      {/* ==================== SECTIONS 4–8: SMALL-SIGNAL ANALYSIS & LAB STUDIO ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            4–8. Differential Mode, Common Mode, CMRR, Configurations &amp; Lab
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Examine one small-signal topic at a time using the step tabs below, or open the{' '}
            <strong className="font-semibold text-slate-800">Laboratory Exercise</strong> tab.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            {/* Step Progress Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                {analysisTab === 'lab' ? (
                  <>
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    LABORATORY EXERCISE · GAIN &amp; CMRR
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {analysisTab} OF 5 · {ANALYSIS_STEPS[analysisTab - 1].shortTitle.toUpperCase()}
                  </>
                )}
              </div>
              {analysisTab !== 'lab' && (
                <button
                  type="button"
                  onClick={() =>
                    setAnalysisTab((prev) =>
                      prev === 'lab' || prev === 5 ? 1 : ((prev + 1) as AnalysisStep)
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {analysisTab === 5 ? 'Replay 1 → 5' : `Next Step (${analysisTab + 1}/5)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 6-Tab Switcher */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
              role="tablist"
              aria-label="Inspect small-signal analysis steps or open Laboratory Exercise"
            >
              {ANALYSIS_STEPS.map((item) => {
                const isActive = analysisTab === item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setAnalysisTab(item.step)}
                    className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center ${
                      isActive
                        ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                    }`}
                  >
                    {item.shortTitle}
                  </button>
                );
              })}

              <button
                type="button"
                role="tab"
                aria-selected={analysisTab === 'lab'}
                onClick={() => setAnalysisTab('lab')}
                className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center inline-flex items-center justify-center gap-1.5 ${
                  analysisTab === 'lab'
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                Laboratory Exercise
              </button>
            </div>

            {/* ---------- TAB 1: DIFFERENTIAL-MODE, VIRTUAL AC GROUND & HALF-CIRCUITS ---------- */}
            {analysisTab === 1 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
                  <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
                    Differential Excitation &amp; Virtual AC Ground
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-center">
                    <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 space-y-1">
                      <div className="text-xs font-semibold text-slate-700">Differential Input</div>
                      <KatexExpr latex="v_{id} = v_{g1} - v_{g2}" className="text-[15px] font-bold text-[#102a4c]" />
                      <p className="text-xs text-slate-600">Difference between Gate 1 and Gate 2.</p>
                    </div>
                    <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-3.5 space-y-1">
                      <div className="text-xs font-semibold text-indigo-900">Gate 1 (<KatexExpr latex="M_1" className="text-[12px]" />)</div>
                      <KatexExpr latex="v_{g1} = +\frac{v_{id}}{2}" className="text-[15px] font-bold text-indigo-950" />
                      <p className="text-xs text-slate-600">Current rises by <KatexExpr latex="i_{d1} = +\frac{g_m}{2}v_{id}" className="text-[12px]" />.</p>
                    </div>
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3.5 space-y-1">
                      <div className="text-xs font-semibold text-emerald-900">Gate 2 (<KatexExpr latex="M_2" className="text-[12px]" />)</div>
                      <KatexExpr latex="v_{g2} = -\frac{v_{id}}{2}" className="text-[15px] font-bold text-emerald-950" />
                      <p className="text-xs text-slate-600">Current drops by <KatexExpr latex="i_{d2} = -\frac{g_m}{2}v_{id}" className="text-[12px]" />.</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4 space-y-2">
                    <div className="max-w-3xl mx-auto">
                      <MosDiffModeExcitationSvg outputPolarity="v1-v2" />
                    </div>
                    <p className="text-xs text-slate-600 text-center max-w-2xl mx-auto leading-relaxed">
                      A center-tap transformer feeds equal, <KatexExpr latex="180^\circ" className="text-[11.5px]" /> out-of-phase sine waves (<KatexExpr latex="+v_{id}/2" className="text-[11.5px]" /> and <KatexExpr latex="-v_{id}/2" className="text-[11.5px]" />) to <KatexExpr latex="M_1" className="text-[11.5px]" /> and <KatexExpr latex="M_2" className="text-[11.5px]" />. Their amplified opposite-phase drain waves add across the output terminals to give a large differential signal <KatexExpr latex="v_{od} = v_{o1} - v_{o2}" className="text-[11.5px]" />.
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                    <div className="text-xs font-bold text-[#102a4c]">
                      How this circuit is built from the MOS differential pair (Section 2):
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs text-slate-700">
                      <div className="rounded-md border border-slate-200 bg-white px-3 py-2">
                        <div className="font-semibold text-[#102a4c]">1. Replace <KatexExpr latex="M_1, M_2" className="text-[12px]" /></div>
                        <p className="mt-0.5 leading-snug">Substitute each MOSFET with its Section 2 model (<KatexExpr latex="g_m v_{gs} \parallel r_o" className="text-[11.5px]" />, arrow drain → source).</p>
                      </div>
                      <div className="rounded-md border border-slate-200 bg-white px-3 py-2">
                        <div className="font-semibold text-[#102a4c]">2. Short DC supplies</div>
                        <p className="mt-0.5 leading-snug"><KatexExpr latex="+V_{DD}" className="text-[11.5px]" /> and <KatexExpr latex="-V_{SS}" className="text-[11.5px]" /> are constant, so both become <strong>AC ground (0 V)</strong>. Both <KatexExpr latex="R_D" className="text-[11.5px]" /> connect to ground.</p>
                      </div>
                      <div className="rounded-md border border-slate-200 bg-white px-3 py-2">
                        <div className="font-semibold text-[#102a4c]">3. Replace <KatexExpr latex="I_{SS}" className="text-[12px]" /></div>
                        <p className="mt-0.5 leading-snug">The constant tail current source becomes its AC resistance <KatexExpr latex="R_{SS}" className="text-[11.5px]" /> from node S to ground.</p>
                      </div>
                      <div className="rounded-md border border-slate-200 bg-white px-3 py-2">
                        <div className="font-semibold text-[#102a4c]">4. Apply AC inputs</div>
                        <p className="mt-0.5 leading-snug">Connect <KatexExpr latex="+v_{id}/2" className="text-[11.5px]" /> to <KatexExpr latex="G_1" className="text-[11.5px]" /> and <KatexExpr latex="-v_{id}/2" className="text-[11.5px]" /> to <KatexExpr latex="G_2" className="text-[11.5px]" /> (both relative to AC ground).</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
                    <div className="max-w-5xl mx-auto">
                      <FullSmallSignalModelSvg highlightVirtualGround={true} />
                    </div>
                  </div>

                  <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                    <li>
                      <strong>Equal and opposite inputs:</strong> <KatexExpr latex="M_1" className="text-[13px]" /> receives <KatexExpr latex="+v_{id}/2" className="text-[13px]" /> while <KatexExpr latex="M_2" className="text-[13px]" /> receives <KatexExpr latex="-v_{id}/2" className="text-[13px]" />.
                    </li>
                    <li>
                      <strong>Currents cancel at node S:</strong> Summing AC currents entering <KatexExpr latex="R_{SS}" className="text-[13px]" /> gives <KatexExpr latex="i_{d1} + i_{d2} = +(g_m/2)v_{id} - (g_m/2)v_{id} = 0" className="text-[13px] font-semibold" />.
                    </li>
                    <li>
                      <strong>Zero AC voltage change:</strong> Because no AC current flows through <KatexExpr latex="R_{SS}" className="text-[13px]" />, node S remains at <KatexExpr latex="v_s = 0\text{ V}" className="text-[13px] font-semibold" />.
                    </li>
                  </ol>

                  <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-950 leading-relaxed flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>
                      <strong>Key point:</strong> A <strong>virtual AC ground</strong> is <em>not</em> a physical wire to ground. It stays at <KatexExpr latex="v_s = 0\text{ V}" className="text-[12.5px] font-semibold" /> only because the matched circuit receives equal and opposite differential signals.
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
                  <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
                    Resulting Differential Half-Circuits
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    Because node S stays at <KatexExpr latex="v_s = 0\text{ V}" className="text-[13.5px]" />, the tail resistance <KatexExpr latex="R_{SS}" className="text-[13.5px]" /> carries zero AC current. We can cut the symmetric circuit down the center and analyze each half as a single <strong>Common-Source (CS) amplifier</strong>.
                  </p>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
                    <div className="max-w-5xl mx-auto">
                      <TwoHalfCircuitsSvg />
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong>Why a single transistor is enough:</strong> Both halves are identical except for the input sign. Solving the left CS half-circuit with <KatexExpr latex="v_{g1} = +v_{id}/2" className="text-[13px]" /> and load <KatexExpr latex="R_D \parallel r_o" className="text-[13px]" /> (or <KatexExpr latex="R_D" className="text-[13px]" /> when <KatexExpr latex="r_o \gg R_D" className="text-[13px]" />) immediately gives the right half-circuit output with the opposite sign.
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5">
                  <DerivationBoard
                    heading="Differential Input Resistance (Rid)"
                    subtitle="Ratio of the applied differential input voltage to the resulting small-signal input current."
                    steps={[
                      {
                        label: 'Write the definition of differential input resistance.',
                        equation: <KatexExpr latex="R_{id} = \frac{v_{id}}{i_{in}}" className="text-[15.5px] font-semibold" />,
                        supportNote: (
                          <>
                            Here <KatexExpr latex="v_{id} = v_{g1} - v_{g2}" className="text-[12px]" /> is applied between gates <KatexExpr latex="G_1" className="text-[12px]" /> and <KatexExpr latex="G_2" className="text-[12px]" />, and <KatexExpr latex="i_{in}" className="text-[12px]" /> is the current entering the input terminal.
                          </>
                        ),
                      },
                      {
                        label: 'Apply the insulated-gate condition of each MOSFET.',
                        equation: <KatexExpr latex="i_{in} = i_{g1} = -i_{g2} \approx 0" className="text-[15.5px] font-semibold" />,
                        supportNote: (
                          <>
                            The gate oxide layer insulates the gate from the channel, so each MOSFET draws negligible low-frequency gate current.
                          </>
                        ),
                      },
                      {
                        label: 'Substitute the input current into the resistance equation.',
                        equation: <KatexExpr latex="R_{id} = \frac{v_{id}}{i_{g1}} \to \frac{v_{id}}{0} = \infty" className="text-[15.5px] font-semibold" />,
                        supportNote: (
                          <>
                            Because the denominator approaches zero for any finite <KatexExpr latex="v_{id}" className="text-[12px]" />, the ideal low-frequency differential input resistance is infinite.
                          </>
                        ),
                      },
                    ]}
                    finalLabel="Differential Input Resistance"
                    finalExpression={
                      <EqBox variant="final">
                        <KatexExpr latex="R_{id} \to \infty" className="text-[16px] font-bold text-[#102a4c]" />
                      </EqBox>
                    }
                  />
                </div>
              </div>
            )}

            {/* ---------- TAB 2: SINGLE-ENDED & DIFFERENTIAL GAINS ---------- */}
            {analysisTab === 2 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5">
                  <DerivationBoard
                    heading="Single-Ended Outputs from Each Differential Half-Circuit"
                    subtitle="Single-ended output voltage measured from one drain (vo1 or vo2) to ground for a differential input vid."
                    steps={[
                      {
                        label: (
                          <>
                            Express <KatexExpr latex="v_{gs1}" className="text-[13px]" /> and <KatexExpr latex="v_{gs2}" className="text-[13px]" /> using virtual AC ground (<KatexExpr latex="v_s = 0" className="text-[13px]" />).
                          </>
                        ),
                        equation: <KatexExpr latex="v_{gs1} = +\frac{v_{id}}{2}, \qquad v_{gs2} = -\frac{v_{id}}{2}" className="text-[15px] font-semibold" />,
                        supportEquations: [
                          <KatexExpr key="se-1a" latex="v_{gs} = v_g - v_s" className="text-[13px]" />,
                        ],
                        supportNote: (
                          <>
                            With <KatexExpr latex="v_s = 0" className="text-[12px]" />, each gate input equals its gate-source small-signal voltage directly.
                          </>
                        ),
                      },
                      {
                        label: 'Calculate the resulting small-signal drain currents.',
                        equation: <KatexExpr latex="i_{d1} = +g_m\frac{v_{id}}{2}, \qquad i_{d2} = -g_m\frac{v_{id}}{2}" className="text-[15px] font-semibold" />,
                        supportEquations: [
                          <KatexExpr key="se-2a" latex="i_d = g_m v_{gs}" className="text-[13px]" />,
                        ],
                        supportNote: (
                          <>
                            Multiplying each <KatexExpr latex="v_{gs}" className="text-[12px]" /> by <KatexExpr latex="g_m" className="text-[12px]" /> gives equal and opposite drain current changes.
                          </>
                        ),
                      },
                      {
                        label: (
                          <>
                            Find the drain voltages across <KatexExpr latex="R_D" className="text-[13px]" /> (ideal case, <KatexExpr latex="r_o \to \infty" className="text-[13px]" />).
                          </>
                        ),
                        equation: (
                          <KatexExpr
                            latex="v_{o1} = -i_{d1}R_D = -\frac{g_m R_D}{2}\,v_{id}, \qquad v_{o2} = -i_{d2}R_D = +\frac{g_m R_D}{2}\,v_{id}"
                            className="text-[13.5px] sm:text-[14.5px] font-semibold"
                          />
                        ),
                        supportNote: (
                          <>
                            By Ohm&apos;s law across <KatexExpr latex="R_D" className="text-[12px]" /> connected to AC ground, increasing drain current lowers the drain voltage (minus sign).
                          </>
                        ),
                      },
                      {
                        label: (
                          <>
                            Divide by <KatexExpr latex="v_{id}" className="text-[13px]" /> to obtain the ideal single-ended gain.
                          </>
                        ),
                        equation: (
                          <KatexExpr
                            latex="A_{d(\mathrm{SE})} = \frac{v_{o1}}{v_{id}} = -\frac{g_m R_D}{2}"
                            className="text-[15px] font-semibold"
                          />
                        ),
                        supportEquations: [
                          <KatexExpr key="se-4-opp" latex="\frac{v_{o2}}{v_{id}} = +\frac{g_m R_D}{2}" className="text-[13px]" />,
                        ],
                        supportNote: 'Measuring from drain 2 instead of drain 1 reverses the sign while keeping the same magnitude.',
                      },
                      {
                        label: (
                          <>
                            Include transistor output resistance <KatexExpr latex="r_o" className="text-[13px]" /> in parallel with <KatexExpr latex="R_D" className="text-[13px]" />.
                          </>
                        ),
                        equation: (
                          <KatexExpr
                            latex="A_{d(\mathrm{SE})} = -\frac{g_m(R_D \parallel r_o)}{2}"
                            className="text-[15px] font-semibold"
                          />
                        ),
                        supportNote: (
                          <>
                            Because the source is at AC ground, <KatexExpr latex="r_o" className="text-[12px]" /> appears from drain to AC ground and replaces <KatexExpr latex="R_D" className="text-[12px]" /> with <KatexExpr latex="R_D \parallel r_o" className="text-[12px]" />.
                          </>
                        ),
                      },
                    ]}
                    finalLabel="Single-Ended Gain"
                    finalExpression={
                      <EqBox variant="final">
                        <KatexExpr latex="A_{d(\mathrm{SE})} = -\frac{g_m(R_D \parallel r_o)}{2}" className="text-[15.5px] font-bold text-[#102a4c]" />
                      </EqBox>
                    }
                  />
                </div>

                <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5">
                  <DerivationBoard
                    heading="Balanced Differential Voltage Gain (Ad = vod / vid)"
                    subtitle="Differential output voltage measured between both drains, vod = vo1 − vo2."
                    steps={[
                      {
                        label: 'Start from the basic differential gain definition.',
                        equation: <KatexExpr latex="A_d = \frac{v_{od}}{v_{id}} = \frac{v_{o1} - v_{o2}}{v_{id}}" className="text-[15.5px] font-semibold" />,
                        supportNote: (
                          <>
                            Using the difference <KatexExpr latex="v_{od} = v_{o1} - v_{o2}" className="text-[12px]" /> combines the outputs of both half-circuits.
                          </>
                        ),
                      },
                      {
                        label: (
                          <>
                            Substitute <KatexExpr latex="v_{o1}" className="text-[13px]" /> and <KatexExpr latex="v_{o2}" className="text-[13px]" /> (ideal case, <KatexExpr latex="r_o \to \infty" className="text-[13px]" />).
                          </>
                        ),
                        equation: (
                          <KatexExpr
                            latex="v_{od} = \left(-\frac{g_m R_D}{2}\,v_{id}\right) - \left(+\frac{g_m R_D}{2}\,v_{id}\right)"
                            className="text-[14px] sm:text-[15px] font-semibold"
                          />
                        ),
                        supportEquations: [
                          <KatexExpr key="dg-2a" latex="v_{o1} = -\frac{g_m R_D}{2}\,v_{id}, \;\; v_{o2} = +\frac{g_m R_D}{2}\,v_{id}" className="text-[12.5px]" />,
                        ],
                        supportNote: (
                          <>
                            Both terms have the same negative sign after subtraction, so their magnitudes add.
                          </>
                        ),
                      },
                      {
                        label: 'Combine the two equal negative terms.',
                        equation: (
                          <KatexExpr
                            latex="v_{od} = -g_m R_D\,v_{id}"
                            className="text-[15.5px] font-semibold"
                          />
                        ),
                        supportNote: (
                          <>
                            Adding <KatexExpr latex="-\frac{1}{2}" className="text-[12px]" /> and <KatexExpr latex="-\frac{1}{2}" className="text-[12px]" /> gives <KatexExpr latex="-1" className="text-[12px]" />, doubling the output swing.
                          </>
                        ),
                      },
                      {
                        label: (
                          <>
                            Divide both sides by <KatexExpr latex="v_{id}" className="text-[13px]" /> (ideal case, <KatexExpr latex="r_o \to \infty" className="text-[13px]" />).
                          </>
                        ),
                        equation: (
                          <KatexExpr
                            latex="A_d = \frac{v_{od}}{v_{id}} = -g_m R_D"
                            className="text-[15.5px] font-semibold"
                          />
                        ),
                        supportNote: 'The magnitude is twice the single-ended gain.',
                      },
                      {
                        label: (
                          <>
                            Include transistor output resistance <KatexExpr latex="r_o" className="text-[13px]" />.
                          </>
                        ),
                        equation: <KatexExpr latex="A_d = -g_m(R_D \parallel r_o)" className="text-[16px] font-semibold" />,
                        supportNote: (
                          <>
                            When <KatexExpr latex="r_o" className="text-[12px]" /> is finite, the effective AC load resistance at each drain is <KatexExpr latex="R_D \parallel r_o" className="text-[12px]" />.
                          </>
                        ),
                      },
                    ]}
                    finalLabel="Differential Gain"
                    finalExpression={
                      <EqBox variant="final">
                        <KatexExpr latex="A_d = -g_m(R_D \parallel r_o)" className="text-[16px] font-bold text-[#102a4c]" />
                      </EqBox>
                    }
                    physicalInterpretation={
                      <p>
                        <strong>Single-ended vs. differential output:</strong> Taking one drain to ground yields half the gain of taking the difference <KatexExpr latex="v_{od} = v_{o1} - v_{o2}" className="text-[13px]" /> across both drains. When <KatexExpr latex="r_o \gg R_D" className="text-[13px]" />, <KatexExpr latex="R_D \parallel r_o \approx R_D" className="text-[13px]" />.
                      </p>
                    }
                  />
                </div>
              </div>
            )}

            {/* ---------- TAB 3: COMMON-MODE OPERATION & GAIN ---------- */}
            {analysisTab === 3 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    Apply the exact same small AC signal to both gates simultaneously (<KatexExpr latex="v_{g1} = v_{g2} = v_{cm}" className="text-[13.5px] font-semibold" />). This represents unwanted shared signals such as power-line hum or pickup noise.
                  </p>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4 space-y-2">
                    <div className="max-w-3xl mx-auto">
                      <MosCommonModeExcitationSvg />
                    </div>
                    <p className="text-xs text-slate-600 text-center max-w-2xl mx-auto leading-relaxed">
                      Both gates receive the exact same in-phase sine wave (<KatexExpr latex="v_{g1} = v_{g2} = v_{cm}" className="text-[11.5px]" />). Matched transistors produce equal, in-phase signals at both drains, so the differential output cancels to <KatexExpr latex="v_o = 0" className="text-[11.5px]" />.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
                    <div className="max-w-5xl mx-auto">
                      <CommonModeFullEqSvg />
                    </div>
                  </div>

                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                    <li>
                      <strong>Node S is NOT a virtual AC ground:</strong> Both MOSFETs change current in the <em>same</em> direction, so their AC currents add (<KatexExpr latex="i_{d1} + i_{d2} = 2i_d" className="text-[13px]" />) instead of canceling.
                    </li>
                    <li>
                      <strong>Movement of node S:</strong> The combined current <KatexExpr latex="2i_d" className="text-[13px]" /> flows through <KatexExpr latex="R_{SS}" className="text-[13px]" />, moving node S with <KatexExpr latex="v_s = 2i_d R_{SS}" className="text-[13px]" />.
                    </li>
                    <li>
                      <strong>Effect of tail current source:</strong> A larger <KatexExpr latex="R_{SS}" className="text-[13px]" /> makes node S follow <KatexExpr latex="v_{cm}" className="text-[13px]" /> more closely, keeping <KatexExpr latex="v_{gs} = v_{cm} - v_s" className="text-[13px]" /> very small.
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
                      Common-Mode Gain Derivation
                    </h4>
                    <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setCmCase('finite')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                          cmCase === 'finite' ? 'bg-[#1e3a5f] text-white' : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        Finite <MathFormula formula="RSS" className={cmCase === 'finite' ? 'text-white' : 'text-slate-700'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCmCase('ideal')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                          cmCase === 'ideal' ? 'bg-[#1e3a5f] text-white' : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        Ideal (<MathFormula formula="RSS → ∞" className={cmCase === 'ideal' ? 'text-white' : 'text-slate-700'} />)
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
                    <div className="max-w-5xl mx-auto">
                      <CommonModeSplitSvg />
                    </div>
                  </div>

                  {cmCase === 'finite' ? (
                    <DerivationBoard
                      heading="Practical Tail Source — Finite Small-Signal Resistance RSS"
                      subtitle="Matched transistors (M1 = M2) and loads (RD1 = RD2 = RD) with finite tail resistance RSS; ro and body effect neglected."
                      steps={[
                        {
                          label: (
                            <>
                              Split the tail resistance <KatexExpr latex="R_{SS}" className="text-[13px]" /> equally between the two symmetric half-circuits.
                            </>
                          ),
                          equation: <KatexExpr latex="R_{SS} = (2R_{SS}) \parallel (2R_{SS})" className="text-[15px] font-semibold" />,
                          supportNote: (
                            <>
                              Because both halves carry equal in-phase current <KatexExpr latex="i_d" className="text-[12px]" />, no current crosses between them; each half sees <KatexExpr latex="2R_{SS}" className="text-[12px]" /> at its source.
                            </>
                          ),
                        },
                        {
                          label: 'Apply KVL from the gate to AC ground in one half-circuit.',
                          equation: <KatexExpr latex="v_{cm} = v_{gs} + v_s" className="text-[15.5px] font-semibold" />,
                          supportEquations: [
                            <KatexExpr key="cm-2a" latex="v_s = i_d(2R_{SS})" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              The input <KatexExpr latex="v_{cm}" className="text-[12px]" /> divides between <KatexExpr latex="v_{gs}" className="text-[12px]" /> and the drop <KatexExpr latex="v_s" className="text-[12px]" /> across <KatexExpr latex="2R_{SS}" className="text-[12px]" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Substitute <KatexExpr latex="v_s = i_d(2R_{SS})" className="text-[13px]" /> and <KatexExpr latex="i_d = g_m v_{gs}" className="text-[13px]" />.
                            </>
                          ),
                          equation: <KatexExpr latex="v_{cm} = v_{gs} + 2g_m R_{SS}\,v_{gs}" className="text-[15px] font-semibold" />,
                          supportNote: (
                            <>
                              Replacing <KatexExpr latex="i_d" className="text-[12px]" /> puts the entire equation in terms of <KatexExpr latex="v_{gs}" className="text-[12px]" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Factor out <KatexExpr latex="v_{gs}" className="text-[13px]" /> and solve for <KatexExpr latex="v_{gs}" className="text-[13px]" />.
                            </>
                          ),
                          equation: <KatexExpr latex="v_{gs} = \frac{v_{cm}}{1 + 2g_m R_{SS}}" className="text-[15.5px] font-semibold" />,
                          supportEquations: [
                            <KatexExpr key="cm-4a" latex="v_{cm} = v_{gs}(1 + 2g_m R_{SS})" className="text-[12.5px]" />,
                          ],
                          supportNote: (
                            <>
                              Dividing by <KatexExpr latex="(1 + 2g_m R_{SS})" className="text-[12px]" /> shows how <KatexExpr latex="R_{SS}" className="text-[12px]" /> attenuates <KatexExpr latex="v_{gs}" className="text-[12px]" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Find the small-signal drain current using <KatexExpr latex="i_d = g_m v_{gs}" className="text-[13px]" />.
                            </>
                          ),
                          equation: <KatexExpr latex="i_d = \frac{g_m v_{cm}}{1 + 2g_m R_{SS}}" className="text-[15.5px] font-semibold" />,
                          supportNote: (
                            <>
                              Multiplying <KatexExpr latex="v_{gs}" className="text-[12px]" /> by <KatexExpr latex="g_m" className="text-[12px]" /> yields the common-mode drain current in each branch.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Find the drain voltage across <KatexExpr latex="R_D" className="text-[13px]" /> using <KatexExpr latex="v_{o1} = -i_d R_D" className="text-[13px]" />.
                            </>
                          ),
                          equation: <KatexExpr latex="v_{o1} = v_{o2} = -\frac{g_m R_D}{1 + 2g_m R_{SS}}\,v_{cm}" className="text-[14.5px] sm:text-[15px] font-semibold" />,
                          supportNote: (
                            <>
                              Both matched drains move equally in phase, so <KatexExpr latex="v_{od} = v_{o1} - v_{o2} = 0" className="text-[12px]" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Divide by <KatexExpr latex="v_{cm}" className="text-[13px]" /> to obtain the single-ended common-mode gain.
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="A_{cm(\mathrm{SE})} = \frac{v_{o1}}{v_{cm}} \approx -\frac{g_m R_D}{1 + 2g_m R_{SS}}"
                              className="text-[15px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="cm-5b" latex="\text{If } 2g_m R_{SS} \gg 1:\;\; A_{cm(\mathrm{SE})} \approx -\frac{R_D}{2R_{SS}}" className="text-[12.5px]" />,
                          ],
                          supportNote: (
                            <>
                              Approximate because <KatexExpr latex="r_o" className="text-[12px]" /> and body effect are neglected.
                            </>
                          ),
                        },
                      ]}
                      finalLabel="Single-Ended Common-Mode Gain"
                      finalExpression={
                        <EqBox variant="final">
                          <KatexExpr latex="A_{cm(\mathrm{SE})} \approx -\frac{g_m R_D}{1 + 2g_m R_{SS}}" className="text-[15.5px] font-bold text-[#102a4c]" />
                        </EqBox>
                      }
                    />
                  ) : (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 sm:p-5 space-y-2.5 text-sm text-slate-700 leading-relaxed">
                      <div className="font-bold text-emerald-950">
                        Ideal Tail Current Source (<KatexExpr latex="R_{SS} \to \infty" className="text-[14px]" />)
                      </div>
                      <p>
                        An ideal tail current source presents an open circuit to AC signals, so <KatexExpr latex="i_d = 0" className="text-[13px]" />. Consequently <KatexExpr latex="v_s = v_{cm}" className="text-[13px]" /> and <KatexExpr latex="v_{gs} = v_{cm} - v_s = 0" className="text-[13px]" />, producing zero change in either drain voltage (<KatexExpr latex="v_{o1} = v_{o2} = 0" className="text-[13px]" />).
                      </p>
                      <div className="pt-1 flex justify-center">
                        <EqBox variant="final">
                          <KatexExpr latex="A_{cm(\mathrm{SE})} = 0, \qquad A_{cm(\mathrm{diff})} = 0" className="text-[15px] font-bold text-emerald-950" />
                        </EqBox>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------- TAB 4: COMMON-MODE REJECTION RATIO (CMRR) ---------- */}
            {analysisTab === 4 && (
              <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
                <DerivationBoard
                  heading="Common-Mode Rejection Ratio (CMRR)"
                  subtitle="Ratio of the magnitude of differential gain to the magnitude of common-mode gain."
                  steps={[
                    {
                      label: 'Start from the definition of CMRR.',
                      equation: <KatexExpr latex="\mathrm{CMRR} = \left|\frac{A_d}{A_{cm}}\right|" className="text-[16px] font-semibold" />,
                      supportNote: 'A larger ratio indicates stronger suppression of signals common to both inputs relative to differential signals.',
                    },
                    {
                      label: (
                        <>
                          Substitute the derived single-ended gains (finite <KatexExpr latex="R_{SS}" className="text-[13px]" />, <KatexExpr latex="r_o" className="text-[13px]" /> neglected).
                        </>
                      ),
                      equation: (
                        <KatexExpr
                          latex="\mathrm{CMRR}_{(\mathrm{SE})} = \left|\frac{-\dfrac{g_m R_D}{2}}{-\dfrac{g_m R_D}{1 + 2g_m R_{SS}}}\right|"
                          className="text-[14px] sm:text-[15px] font-semibold"
                        />
                      ),
                      supportEquations: [
                        <KatexExpr key="cmrr-2a" latex="A_{d(\mathrm{SE})} = -\frac{g_m R_D}{2}" className="text-[12.5px]" />,
                        <KatexExpr key="cmrr-2b" latex="A_{cm(\mathrm{SE})} \approx -\frac{g_m R_D}{1 + 2g_m R_{SS}}" className="text-[12.5px]" />,
                      ],
                      supportNote: 'Both expressions share the same negative sign and numerator factor.',
                    },
                    {
                      label: 'Remove the negative signs and multiply by the reciprocal.',
                      equation: (
                        <KatexExpr
                          latex="\mathrm{CMRR}_{(\mathrm{SE})} = \frac{g_m R_D}{2} \cdot \frac{1 + 2g_m R_{SS}}{g_m R_D}"
                          className="text-[14px] sm:text-[15px] font-semibold"
                        />
                      ),
                      supportNote: 'The absolute value removes both negative signs; dividing by a fraction multiplies by its reciprocal.',
                    },
                    {
                      label: (
                        <>
                          Cancel the common factor <KatexExpr latex="g_m R_D" className="text-[13px]" />.
                        </>
                      ),
                      equation: (
                        <KatexExpr
                          latex="\mathrm{CMRR}_{(\mathrm{SE})} = \frac{1 + 2g_m R_{SS}}{2}"
                          className="text-[15.5px] font-semibold"
                        />
                      ),
                      supportNote: (
                        <>
                          <KatexExpr latex="g_m R_D" className="text-[12px]" /> appears in both numerator and denominator and cancels directly.
                        </>
                      ),
                    },
                    {
                      label: 'Split the fraction by dividing each numerator term by 2.',
                      equation: (
                        <KatexExpr
                          latex="\mathrm{CMRR}_{(\mathrm{SE})} = \frac{1}{2} + g_m R_{SS}"
                          className="text-[15.5px] font-semibold"
                        />
                      ),
                      supportEquations: [
                        <KatexExpr key="cmrr-4a" latex="\text{If } g_m R_{SS} \gg \frac{1}{2}:\;\; \mathrm{CMRR}_{(\mathrm{SE})} \approx g_m R_{SS}" className="text-[12px]" />,
                        <KatexExpr key="cmrr-db" latex="\mathrm{CMRR}_{\mathrm{dB}} = 20\log_{10}(\mathrm{CMRR})" className="text-[12px]" />,
                      ],
                      supportNote: (
                        <>
                          Increasing <KatexExpr latex="R_{SS}" className="text-[12px]" /> raises single-ended CMRR. For a matched DE–DE pair, <KatexExpr latex="A_{cm(\mathrm{diff})} = 0" className="text-[12px]" />, so ideal <KatexExpr latex="\mathrm{CMRR} \to \infty" className="text-[12px]" />.
                        </>
                      ),
                    },
                  ]}
                  finalLabel="Simplified Single-Ended CMRR"
                  finalExpression={
                    <EqBox variant="final">
                      <KatexExpr latex="\mathrm{CMRR}_{(\mathrm{SE})} = \frac{1}{2} + g_m R_{SS}" className="text-[16px] font-bold text-[#102a4c]" />
                    </EqBox>
                  }
                />
              </div>
            )}

            {/* ---------- TAB 5: SE–SE, DE–SE AND DE–DE CONFIGURATIONS ---------- */}
            {analysisTab === 5 && (
              <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* SE-SE */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-2.5 flex flex-col">
                    <div className="text-sm font-bold text-[#102a4c]">1. SE–SE (Single-Ended In, Single-Ended Out)</div>
                    <div className="rounded-lg border border-slate-200 bg-white p-2">
                      <ConfigDiagramSvg variant="se-se" />
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      Input <KatexExpr latex="v_{in}" className="text-[12px]" /> enters Gate 1 while Gate 2 is grounded. Equivalent to <KatexExpr latex="v_{id} = v_{in}" className="text-[12px]" /> and <KatexExpr latex="v_{cm} = v_{in}/2" className="text-[12px]" />. Output is taken from one drain.
                    </p>
                    <div className="mt-auto rounded-md border border-slate-200 bg-white px-3 py-2 text-center">
                      <KatexExpr latex="A_v \approx -\frac{g_m R_D}{2}" className="text-[13.5px] font-bold text-[#102a4c]" />
                    </div>
                  </div>

                  {/* DE-SE */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-2.5 flex flex-col">
                    <div className="text-sm font-bold text-[#102a4c]">2. DE–SE (Differential In, Single-Ended Out)</div>
                    <div className="rounded-lg border border-slate-200 bg-white p-2">
                      <ConfigDiagramSvg variant="de-se" />
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      Balanced differential signal drives both gates (<KatexExpr latex="\pm v_{id}/2" className="text-[12px]" />), and output is taken from only one drain (<KatexExpr latex="v_{o1}" className="text-[12px]" /> or <KatexExpr latex="v_{o2}" className="text-[12px]" />).
                    </p>
                    <div className="mt-auto rounded-md border border-slate-200 bg-white px-3 py-2 text-center">
                      <KatexExpr latex="A_{d(\mathrm{SE})} = \frac{v_{o1}}{v_{id}} = -\frac{g_m R_D}{2}" className="text-[13.5px] font-bold text-[#102a4c]" />
                    </div>
                  </div>

                  {/* DE-DE */}
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-3.5 space-y-2.5 flex flex-col">
                    <div className="text-sm font-bold text-[#102a4c]">3. DE–DE (Differential In, Differential Out)</div>
                    <div className="rounded-lg border border-indigo-100 bg-white p-2">
                      <ConfigDiagramSvg variant="de-de" />
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      Balanced differential signal drives both gates, and output is taken across both drains (<KatexExpr latex="v_{od} = v_{o1} - v_{o2}" className="text-[12px]" />).
                    </p>
                    <div className="mt-auto rounded-md border border-indigo-200 bg-white px-3 py-2 text-center">
                      <KatexExpr latex="A_d = \frac{v_{od}}{v_{id}} = -g_m R_D" className="text-[13.5px] font-bold text-[#102a4c]" />
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                        <th className="px-4 py-2">Configuration</th>
                        <th className="px-4 py-2">Ideal Gain (<KatexExpr latex="r_o \to \infty" className="text-[12px]" />)</th>
                        <th className="px-4 py-2">With <KatexExpr latex="r_o" className="text-[12px]" /> Included</th>
                        <th className="px-4 py-2">Common-Mode Rejection</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-700">
                      <tr>
                        <td className="px-4 py-2 font-semibold text-slate-900">SE–SE</td>
                        <td className="px-4 py-2"><KatexExpr latex="\approx -g_m R_D / 2" className="text-[12.5px]" /></td>
                        <td className="px-4 py-2"><KatexExpr latex="\approx -g_m(R_D \parallel r_o)/2" className="text-[12.5px]" /></td>
                        <td className="px-4 py-2">Limited (input itself adds <KatexExpr latex="v_{cm} = v_{in}/2" className="text-[12px]" />)</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2 font-semibold text-slate-900">DE–SE</td>
                        <td className="px-4 py-2"><KatexExpr latex="-g_m R_D / 2" className="text-[12.5px]" /> (magnitude <KatexExpr latex="g_m R_D / 2" className="text-[12px]" />)</td>
                        <td className="px-4 py-2"><KatexExpr latex="-g_m(R_D \parallel r_o)/2" className="text-[12.5px]" /></td>
                        <td className="px-4 py-2">Moderate (<KatexExpr latex="\mathrm{CMRR} \approx g_m R_{SS}" className="text-[12px]" />)</td>
                      </tr>
                      <tr className="bg-indigo-50/40">
                        <td className="px-4 py-2 font-semibold text-[#102a4c]">DE–DE</td>
                        <td className="px-4 py-2 font-semibold text-[#102a4c]"><KatexExpr latex="-g_m R_D" className="text-[12.5px]" /> (double gain)</td>
                        <td className="px-4 py-2 font-semibold text-[#102a4c]"><KatexExpr latex="-g_m(R_D \parallel r_o)" className="text-[12.5px]" /></td>
                        <td className="px-4 py-2 font-semibold text-[#102a4c]">Highest (ideal <KatexExpr latex="\infty" className="text-[12px]" /> when matched)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ---------- TAB 6: LABORATORY EXERCISE ---------- */}
            {analysisTab === 'lab' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-indigo-200 bg-white p-3">
                    <div className="text-[11px] font-mono font-semibold text-indigo-700">DIFF GAIN |<MathFormula formula="Ad" />|</div>
                    <div className="mt-1 text-lg font-bold font-mono text-indigo-900 tabular-nums">{lab.adMag.toFixed(2)} V/V</div>
                    <div className="text-xs font-mono text-indigo-700/90 tabular-nums">{lab.adDb.toFixed(1)} dB · {outputMode === 'differential' ? 'DE–DE' : 'DE–SE'}</div>
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-white p-3">
                    <div className="text-[11px] font-mono font-semibold text-rose-700">CM GAIN |<MathFormula formula="Acm" />|</div>
                    <div className="mt-1 text-lg font-bold font-mono text-rose-900 tabular-nums">{lab.isIdealZeroAcm ? '0.0000' : lab.acmMag.toFixed(4)} V/V</div>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-white p-3">
                    <div className="text-[11px] font-mono font-semibold text-emerald-700">REJECTION <MathFormula formula="CMRR" /></div>
                    <div className="mt-1 text-lg font-bold font-mono text-emerald-900 tabular-nums">{lab.isIdealZeroAcm ? '∞ dB' : `${lab.cmrrDb.toFixed(1)} dB`}</div>
                    <div className="text-xs font-mono text-emerald-700/90 tabular-nums">{lab.isIdealZeroAcm ? 'Ideal Matched' : `${lab.cmrrLinear >= 1000 ? `${(lab.cmrrLinear / 1000).toFixed(1)}k` : lab.cmrrLinear.toFixed(0)} V/V`}</div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="text-[11px] font-mono font-semibold text-slate-600">HUM LEAK</div>
                    <div className="mt-1 text-lg font-bold font-mono text-slate-900 tabular-nums">{lab.noiseOutAmpMv.toFixed(2)} mV</div>
                    <div className="text-xs font-mono text-slate-600 tabular-nums">vs {lab.sigOutAmpMv.toFixed(1)} mV signal</div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-indigo-600" />
                      OUTPUT: <MathFormula formula="vo(t) = Ad·vid + Acm·vcm" className="text-xs font-bold text-slate-800" />
                    </span>
                    <span className={`font-mono font-semibold text-xs ${lab.qualityTone === 'good' ? 'text-emerald-700' : lab.qualityTone === 'bad' ? 'text-rose-700' : 'text-amber-700'}`}>
                      {lab.qualityLabel}
                    </span>
                  </div>

                  <svg viewBox="0 0 680 226" className="w-full max-h-[245px] h-auto block mx-auto" role="img" aria-label="Interactive oscilloscope plot showing differential output with common-mode hum leakage and CMRR bar meter">
                    <rect x="46" y="24" width="396" height="176" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" />
                    <line x1="46" y1="68" x2="442" y2="68" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 3" />
                    <line x1="46" y1="112" x2="442" y2="112" stroke="#64748b" strokeWidth="1.4" />
                    <line x1="46" y1="156" x2="442" y2="156" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 3" />
                    <text x="54" y="39" fill="#4f46e5" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Dashed: Clean {renderSvgNotation('Ad·vid', 10)}</text>
                    <text x="206" y="39" fill="#059669" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Solid: Actual {renderSvgNotation('vo(t)', 10)}</text>
                    <text x="348" y="39" fill="#e11d48" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Red: Hum Leak</text>
                    <path d={lab.pathNoise} fill="none" stroke="#f43f5e" strokeWidth="1.6" opacity="0.65" />
                    <path d={lab.pathClean} fill="none" stroke="#4f46e5" strokeWidth="2.2" strokeDasharray="6 4" />
                    <path d={lab.pathTotal} fill="none" stroke="#059669" strokeWidth="2.8" strokeLinejoin="round" />
                    <line x1="468" y1="18" x2="468" y2="208" stroke="#cbd5e1" strokeWidth="1.4" strokeDasharray="4 4" />
                    <text x="574" y="24" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">GAIN &amp; CMRR</text>
                    <rect x="498" y="44" width="60" height="124" rx="6" fill="#e2e8f0" />
                    <rect x="498" y={44 + (1 - lab.adBarPct / 100) * 124} width="60" height={Math.max(4, (lab.adBarPct / 100) * 124)} rx="6" fill="#4f46e5" />
                    <text x="528" y="186" textAnchor="middle" fill="#3730a3" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('|Ad|', 11.5)}</text>
                    <text x="528" y="203" textAnchor="middle" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{lab.adDb.toFixed(1)} dB</text>
                    <rect x="588" y="44" width="60" height="124" rx="6" fill="#e2e8f0" />
                    <rect x="588" y={44 + (1 - lab.cmrrBarPct / 100) * 124} width="60" height={Math.max(4, (lab.cmrrBarPct / 100) * 124)} rx="6" fill={lab.qualityTone === 'good' ? '#059669' : lab.qualityTone === 'warn' ? '#d97706' : '#e11d48'} />
                    <text x="618" y="186" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">CMRR</text>
                    <text x="618" y="203" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{lab.isIdealZeroAcm ? '∞ dB' : `${lab.cmrrDb.toFixed(1)} dB`}</text>
                  </svg>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <div className="inline-flex items-center gap-1 p-0.5 bg-slate-50 border border-slate-200 rounded-lg">
                      <button type="button" onClick={() => setOutputMode('differential')} className={`px-2.5 py-1 rounded-md text-xs font-semibold ${outputMode === 'differential' ? 'bg-[#1e3a5f] text-white' : 'text-slate-700 hover:bg-slate-100'}`}>DE–DE</button>
                      <button type="button" onClick={() => setOutputMode('singleEnded')} className={`px-2.5 py-1 rounded-md text-xs font-semibold ${outputMode === 'singleEnded' ? 'bg-[#1e3a5f] text-white' : 'text-slate-700 hover:bg-slate-100'}`}>DE–SE</button>
                    </div>
                    <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-slate-50 border border-slate-200 rounded-lg">
                      <button type="button" onClick={() => applyPreset('ideal')} className="px-2 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-200/70">Ideal</button>
                      <button type="button" onClick={() => applyPreset('realIc')} className="px-2 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-200/70">Real IC</button>
                      <button type="button" onClick={() => applyPreset('weakTail')} className="px-2 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-200/70">Weak RSS</button>
                      <button type="button" onClick={() => applyPreset('singleEndedLeak')} className="px-2 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-200/70">SE Leak</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <div>
                      <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                        <label htmlFor="t110-gm"><MathFormula formula="gm" /></label>
                        <span className="font-mono font-bold text-indigo-700">{gmMs.toFixed(1)} mA/V</span>
                      </div>
                      <input id="t110-gm" type="range" min={0.5} max={5.0} step={0.1} value={gmMs} onChange={(e) => setGmMs(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                        <label htmlFor="t110-rd"><MathFormula formula="RD" /></label>
                        <span className="font-mono font-bold text-emerald-700">{rdKohm.toFixed(1)} kΩ</span>
                      </div>
                      <input id="t110-rd" type="range" min={1.0} max={10.0} step={0.5} value={rdKohm} onChange={(e) => setRdKohm(parseFloat(e.target.value))} className="w-full accent-emerald-600" />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                        <label htmlFor="t110-rss"><MathFormula formula="RSS" /></label>
                        <span className="font-mono font-bold text-rose-700">{rssKohm.toFixed(0)} kΩ</span>
                      </div>
                      <input id="t110-rss" type="range" min={5} max={200} step={5} value={rssKohm} onChange={(e) => setRssKohm(parseFloat(e.target.value))} className="w-full accent-rose-600" />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                        <label htmlFor="t110-mismatch"><MathFormula formula="ΔRD/RD" /></label>
                        <span className="font-mono font-bold text-amber-700">{mismatchPct.toFixed(1)}%</span>
                      </div>
                      <input id="t110-mismatch" type="range" min={0} max={10} step={0.5} value={mismatchPct} onChange={(e) => setMismatchPct(parseFloat(e.target.value))} className="w-full accent-amber-600" />
                    </div>
                  </div>

                  <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong className="text-[#102a4c] mr-1">Observe:</strong>
                    {lab.observeNote}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== SECTION 9: IMPORTANT EQUATIONS SUMMARY ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            9. Important Equations Summary
          </h3>
        </div>

        <div className="p-5 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-slate-600">Balanced DC Current</div>
              <KatexExpr latex="I_{D1} = I_{D2} = \frac{I_{SS}}{2}" className="text-[14px] font-bold text-[#102a4c]" />
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-slate-600">Transconductance</div>
              <KatexExpr latex="g_m = \frac{2I_D}{V_{OV}} = \frac{I_{SS}}{V_{OV}}" className="text-[14px] font-bold text-[#102a4c]" />
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-slate-600">Single-Ended Gain</div>
              <KatexExpr latex="A_{d(\mathrm{SE})} = -\frac{g_m(R_D \parallel r_o)}{2}" className="text-[14px] font-bold text-[#102a4c]" />
            </div>
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-indigo-900">Differential Gain (<KatexExpr latex="v_{od} = v_{o1} - v_{o2}" className="text-[10.5px]" />)</div>
              <KatexExpr latex="A_d = -g_m(R_D \parallel r_o)" className="text-[14px] font-bold text-indigo-950" />
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-rose-900">Common-Mode Gain</div>
              <KatexExpr latex="A_{cm(\mathrm{SE})} \approx -\frac{g_m R_D}{1 + 2g_m R_{SS}}" className="text-[13.5px] font-bold text-rose-950" />
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-emerald-900">CMRR</div>
              <KatexExpr latex="\mathrm{CMRR}_{\mathrm{dB}} = 20\log_{10}\!\left|\frac{A_d}{A_{cm}}\right|" className="text-[13.5px] font-bold text-emerald-950" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
