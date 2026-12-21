import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Cpu,
  Layers,
  SlidersHorizontal,
} from 'lucide-react';
import { MathFormula, RichMathText, formatProseNotation, renderSvgNotation } from './MathFormula';
import { DerivationBoard, Eq, EqBox, Frac } from './DerivationBoard';

interface Topic6CascadedRcBjtProps {
  onAskTutor: (prompt: string) => void;
}

/* ============================================================================
 * 2-STAGE CASCADED RC-COUPLED BJT SCHEMATIC SVG
 * ==========================================================================*/
const TwoStageRcCascadeSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 278"
    className="w-full h-auto block"
    role="img"
    aria-label="Two-stage cascaded RC-coupled Common-Emitter BJT amplifier schematic highlighting inter-stage coupling capacitor CC2 and Stage 2 input resistance Ri2 loading Stage 1"
  >
    {/* Top +VCC Rail */}
    <line x1="112" y1="22" x2="636" y2="22" stroke="#b91c1c" strokeWidth="2.4" />
    <text x="646" y="27" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +{renderSvgNotation('VCC', 12)}
    </text>

    {/* Bottom GND Rail */}
    <line x1="28" y1="252" x2="720" y2="252" stroke="#334155" strokeWidth="2.2" />
    <text x="726" y="256" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      GND
    </text>

    {/* Stage 1 & Stage 2 background regions */}
    <rect x="92" y="34" width="224" height="208" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
    <text x="204" y="50" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      STAGE 1 (GAIN {renderSvgNotation('Av1(loaded)', 10.5)})
    </text>

    <rect x="424" y="34" width="224" height="208" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
    <text x="536" y="50" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      STAGE 2 (GAIN {renderSvgNotation('Av2', 10.5)})
    </text>

    {/* Input vi + CC1 */}
    <circle cx="38" cy="144" r="14" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
    <path d="M 30 144 Q 34 137 38 144 T 46 144" fill="none" stroke="#4f46e5" strokeWidth="1.6" />
    <line x1="38" y1="158" x2="38" y2="252" stroke="#334155" strokeWidth="1.5" />
    <text x="38" y="122" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 11)}
    </text>
    <line x1="52" y1="144" x2="70" y2="144" stroke="#4f46e5" strokeWidth="2" />
    <line x1="70" y1="130" x2="70" y2="158" stroke="#0284c7" strokeWidth="2.8" />
    <line x1="80" y1="130" x2="80" y2="158" stroke="#0284c7" strokeWidth="2.8" />
    <line x1="80" y1="144" x2="128" y2="144" stroke="#4f46e5" strokeWidth="2" />
    <text x="75" y="121" textAnchor="middle" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC1', 10)}
    </text>

    {/* STAGE 1: R11, R12 */}
    <line x1="128" y1="22" x2="128" y2="66" stroke="#334155" strokeWidth="1.6" />
    <rect x="120" y="66" width="16" height="34" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
    <text x="114" y="87" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R11', 9.5)}
    </text>
    <line x1="128" y1="100" x2="128" y2="178" stroke="#334155" strokeWidth="1.6" />
    <circle cx="128" cy="144" r="3.5" fill="#0f172a" />
    <rect x="120" y="178" width="16" height="34" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
    <text x="114" y="199" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R12', 9.5)}
    </text>
    <line x1="128" y1="212" x2="128" y2="252" stroke="#334155" strokeWidth="1.6" />

    {/* STAGE 1: Q1 + RC1 + RE1 || CE1 */}
    <line x1="128" y1="144" x2="194" y2="144" stroke="#334155" strokeWidth="1.8" />
    <line x1="234" y1="22" x2="234" y2="62" stroke="#334155" strokeWidth="1.8" />
    <rect x="225" y="62" width="18" height="36" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
    <text x="251" y="84" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC1', 10.5)}
    </text>
    <line x1="234" y1="98" x2="234" y2="124" stroke="#334155" strokeWidth="1.8" />

    <circle cx="212" cy="144" r="22" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
    <line x1="202" y1="130" x2="202" y2="158" stroke="#0f172a" strokeWidth="2.8" />
    <line x1="190" y1="144" x2="202" y2="144" stroke="#334155" strokeWidth="1.8" />
    <line x1="202" y1="137" x2="234" y2="124" stroke="#334155" strokeWidth="1.8" />
    <line x1="202" y1="151" x2="234" y2="164" stroke="#334155" strokeWidth="1.8" />
    <polygon points="225,157 232,163 222,164" fill="#0f172a" />
    <text x="186" y="122" textAnchor="end" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Q1', 10.5)}
    </text>

    {/* RE1 || CE1 */}
    <line x1="234" y1="164" x2="234" y2="188" stroke="#334155" strokeWidth="1.6" />
    <rect x="226" y="188" width="16" height="32" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
    <text x="220" y="208" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE1', 9.5)}
    </text>
    <line x1="234" y1="220" x2="234" y2="252" stroke="#334155" strokeWidth="1.6" />
    <line x1="234" y1="176" x2="282" y2="176" stroke="#059669" strokeWidth="1.6" />
    <line x1="282" y1="176" x2="282" y2="200" stroke="#059669" strokeWidth="1.6" />
    <line x1="270" y1="200" x2="294" y2="200" stroke="#059669" strokeWidth="2.6" />
    <line x1="270" y1="209" x2="294" y2="209" stroke="#059669" strokeWidth="2.6" />
    <line x1="282" y1="209" x2="282" y2="252" stroke="#059669" strokeWidth="1.6" />
    <text x="298" y="208" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CE1', 9.5)}
    </text>

    {/* INTER-STAGE COUPLING ZONE (HIGHLIGHTED!) */}
    <rect x="326" y="76" width="88" height="106" rx="10" fill="#fff1f2" stroke="#fb7185" strokeWidth="1.6" strokeDasharray="5 3" />
    <text x="370" y="93" textAnchor="middle" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      LOADING ZONE
    </text>
    <circle cx="234" cy="116" r="3.8" fill="#e11d48" />
    <line x1="234" y1="116" x2="362" y2="116" stroke="#e11d48" strokeWidth="2.4" />
    {/* CC2 */}
    <line x1="362" y1="101" x2="362" y2="131" stroke="#e11d48" strokeWidth="3.2" />
    <line x1="374" y1="101" x2="374" y2="131" stroke="#e11d48" strokeWidth="3.2" />
    <line x1="374" y1="116" x2="404" y2="116" stroke="#e11d48" strokeWidth="2.4" />
    <line x1="404" y1="116" x2="404" y2="144" stroke="#e11d48" strokeWidth="2.4" />
    <line x1="404" y1="144" x2="460" y2="144" stroke="#e11d48" strokeWidth="2.4" />
    <text x="368" y="146" textAnchor="middle" fill="#9f1239" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC2', 10.5)}
    </text>
    <text x="370" y="164" textAnchor="middle" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Sees {renderSvgNotation('Ri2', 9.5)} →
    </text>
    <text x="370" y="177" textAnchor="middle" fill="#881337" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation("R'L1 = RC1 ∥ Ri2", 8.8)}
    </text>

    {/* STAGE 2: R21, R22 */}
    <line x1="460" y1="22" x2="460" y2="66" stroke="#334155" strokeWidth="1.6" />
    <rect x="452" y="66" width="16" height="34" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
    <text x="446" y="87" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R21', 9.5)}
    </text>
    <line x1="460" y1="100" x2="460" y2="178" stroke="#334155" strokeWidth="1.6" />
    <circle cx="460" cy="144" r="3.5" fill="#0f172a" />
    <rect x="452" y="178" width="16" height="34" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
    <text x="446" y="199" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R22', 9.5)}
    </text>
    <line x1="460" y1="212" x2="460" y2="252" stroke="#334155" strokeWidth="1.6" />

    {/* STAGE 2: Q2 + RC2 + RE2 || CE2 */}
    <line x1="460" y1="144" x2="526" y2="144" stroke="#334155" strokeWidth="1.8" />
    <line x1="566" y1="22" x2="566" y2="62" stroke="#334155" strokeWidth="1.8" />
    <rect x="557" y="62" width="18" height="36" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
    <text x="583" y="84" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC2', 10.5)}
    </text>
    <line x1="566" y1="98" x2="566" y2="124" stroke="#334155" strokeWidth="1.8" />

    <circle cx="544" cy="144" r="22" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
    <line x1="534" y1="130" x2="534" y2="158" stroke="#0f172a" strokeWidth="2.8" />
    <line x1="522" y1="144" x2="534" y2="144" stroke="#334155" strokeWidth="1.8" />
    <line x1="534" y1="137" x2="566" y2="124" stroke="#334155" strokeWidth="1.8" />
    <line x1="534" y1="151" x2="566" y2="164" stroke="#334155" strokeWidth="1.8" />
    <polygon points="557,157 564,163 554,164" fill="#0f172a" />
    <text x="518" y="122" textAnchor="end" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Q2', 10.5)}
    </text>

    {/* RE2 || CE2 */}
    <line x1="566" y1="164" x2="566" y2="188" stroke="#334155" strokeWidth="1.6" />
    <rect x="558" y="188" width="16" height="32" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
    <text x="552" y="208" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE2', 9.5)}
    </text>
    <line x1="566" y1="220" x2="566" y2="252" stroke="#334155" strokeWidth="1.6" />
    <line x1="566" y1="176" x2="614" y2="176" stroke="#059669" strokeWidth="1.6" />
    <line x1="614" y1="176" x2="614" y2="200" stroke="#059669" strokeWidth="1.6" />
    <line x1="602" y1="200" x2="626" y2="200" stroke="#059669" strokeWidth="2.6" />
    <line x1="602" y1="209" x2="626" y2="209" stroke="#059669" strokeWidth="2.6" />
    <line x1="614" y1="209" x2="614" y2="252" stroke="#059669" strokeWidth="1.6" />
    <text x="630" y="208" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CE2', 9.5)}
    </text>

    {/* Output CC3 -> RL -> vo */}
    <circle cx="566" cy="116" r="3.5" fill="#059669" />
    <line x1="566" y1="116" x2="660" y2="116" stroke="#059669" strokeWidth="2" />
    <line x1="660" y1="102" x2="660" y2="130" stroke="#0284c7" strokeWidth="2.8" />
    <line x1="670" y1="102" x2="670" y2="130" stroke="#0284c7" strokeWidth="2.8" />
    <line x1="670" y1="116" x2="728" y2="116" stroke="#059669" strokeWidth="2" />
    <polygon points="722,111 722,121 732,116" fill="#059669" />
    <text x="665" y="94" textAnchor="middle" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC3', 10)}
    </text>
    <text x="736" y="120" fill="#059669" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo', 11.5)}
    </text>
    <circle cx="702" cy="116" r="3.5" fill="#059669" />
    <line x1="702" y1="116" x2="702" y2="160" stroke="#334155" strokeWidth="1.6" />
    <rect x="694" y="160" width="16" height="38" rx="2.5" fill="#ecfdf5" stroke="#059669" strokeWidth="1.6" />
    <line x1="702" y1="198" x2="702" y2="252" stroke="#334155" strokeWidth="1.6" />
    <text x="716" y="183" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RL', 10.5)}
    </text>

    {/* Connection Junction Dots */}
    <circle cx="128" cy="22" r="3.4" fill="#b91c1c" />
    <circle cx="234" cy="22" r="3.4" fill="#b91c1c" />
    <circle cx="460" cy="22" r="3.4" fill="#b91c1c" />
    <circle cx="566" cy="22" r="3.4" fill="#b91c1c" />
    <circle cx="234" cy="176" r="3.4" fill="#059669" />
    <circle cx="566" cy="176" r="3.4" fill="#059669" />
    <circle cx="38" cy="252" r="3.4" fill="#0f172a" />
    <circle cx="128" cy="252" r="3.4" fill="#0f172a" />
    <circle cx="234" cy="252" r="3.4" fill="#0f172a" />
    <circle cx="282" cy="252" r="3.4" fill="#0f172a" />
    <circle cx="460" cy="252" r="3.4" fill="#0f172a" />
    <circle cx="566" cy="252" r="3.4" fill="#0f172a" />
    <circle cx="614" cy="252" r="3.4" fill="#0f172a" />
    <circle cx="702" cy="252" r="3.4" fill="#0f172a" />
  </svg>
);

type AcDerivStep = 1 | 2 | 3 | 4;
type Section2Tab = AcDerivStep | 'lab';

interface AcDerivStepInfo {
  step: AcDerivStep;
  shortTitle: string;
  heading: string;
  bullets: string[];
}

const AC_DERIVATION_STEPS: AcDerivStepInfo[] = [
  {
    step: 1,
    shortTitle: '1. Full Circuit',
    heading: 'Start With the Full 2-Stage RC-Coupled Circuit (From Step 01)',
    bullets: [
      'Includes AC source `vs` (`RS`), DC supply `+VCC`, bias dividers (`R11, R12` and `R21, R22`), collector resistors (`RC1, RC2`), and emitter resistors (`RE1, RE2`).',
      'Uses coupling capacitors (`CC1, CC2, CC3`) and emitter bypass capacitors (`CE1, CE2`).',
      'Goal: reduce this full schematic into a simple midband AC model.',
    ],
  },
  {
    step: 2,
    shortTitle: '2. Short Caps & +VCC',
    heading: 'Apply Midband AC Superposition: Short Capacitors & Ground +VCC',
    bullets: [
      '**Ground DC Supply:** Set `+VCC = 0 V` so the tops of `R11, RC1, R21, RC2` connect to AC ground.',
      '**Short Coupling Caps:** At midband, `CC1, CC2, CC3` act like plain wires (`XC ≈ 0 Ω`).',
      '**Short Bypass Caps:** `CE1` and `CE2` short `RE1` and `RE2`, grounding emitters `E1` and `E2`.',
    ],
  },
  {
    step: 3,
    shortTitle: '3. Hybrid-π (All R)',
    heading: 'Fold +VCC to AC Ground & Replace Q1, Q2 With Hybrid-π Models',
    bullets: [
      'Replace `Q1` and `Q2` with their Hybrid-π models (`rπ` and `gm · vπ`).',
      '**Stage 1 Input:** `R11`, `R12`, and `rπ1` sit in parallel to AC ground (`Ri1 = R11 ∥ R12 ∥ rπ1`).',
      '**Inter-Stage Node:** Shorted `CC2` connects Collector 1 to Base 2, placing `RC1` in parallel with `Ri2 = R21 ∥ R22 ∥ rπ2`.',
    ],
  },
  {
    step: 4,
    shortTitle: '4. Final AC Model & Gain',
    heading: 'Group Parallel Resistors Into Ri1 & Ri2 and Compute 2-Stage Gain',
    bullets: [
      '**Input Divider:** `RS` and `Ri1` divide `vs`, giving `vπ1 = vi = vs · [Ri1 / (RS + Ri1)]`.',
      '**Stage 1 Output:** Current `gm1 · vπ1` flows through `R\'L1 = RC1 ∥ Ri2`, producing `vπ2 = −gm1 · vπ1 · R\'L1`.',
      '**Stage 2 & Total Gain:** Stage 2 amplifies `vπ2` across `RC2 ∥ RL`, giving `Av(total) = Av1(loaded) × Av2` and `Avs = [Ri1 / (RS + Ri1)] · Av(total)`.',
    ],
  },
];

const CascadeAcDerivationDiagram: React.FC<{ step: AcDerivStep }> = ({ step }) => {
  /* Full-width, high-contrast 820x265 SVG designed for back-row classroom projector legibility */
  if (step === 1 || step === 2) {
    const isShorted = step === 2;
    return (
      <svg
        viewBox="-95 0 915 265"
        className="w-full h-auto block"
        role="img"
        aria-label={
          step === 1
            ? 'Full 2-stage RC-coupled BJT circuit with AC source vs, source resistance RS, DC supply VCC, and five capacitors'
            : 'Midband AC step showing AC source vs, source resistance RS, all capacitors replaced by short wires, emitter resistors bypassed, and VCC connected to AC ground'
        }
      >
        {/* Top +VCC Rail */}
        <line
          x1="138"
          y1="34"
          x2="554"
          y2="34"
          stroke={isShorted ? '#4338ca' : '#b91c1c'}
          strokeWidth="3"
          strokeDasharray={isShorted ? '8 5' : undefined}
        />
        <text
          x="346"
          y="21"
          textAnchor="middle"
          fill={isShorted ? '#312e81' : '#991b1b'}
          fontSize="13"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {isShorted ? '+VCC → AC GROUND (0 V AC)' : '+VCC (DC SUPPLY RAIL)'}
        </text>

        {/* Bottom Ground Rail */}
        <line x1="-80" y1="232" x2="800" y2="232" stroke="#1e293b" strokeWidth="3" />
        <text
          x="360"
          y="252"
          textAnchor="middle"
          fill="#1e293b"
          fontSize="12.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {isShorted ? 'COMMON AC GROUND (E1 = E2 = +VCC)' : 'GROUND (0 V)'}
        </text>

        {/* AC Source Voltage vs & Source Resistance RS -> vi */}
        <line x1="-54" y1="134" x2="-54" y2="158" stroke="#4338ca" strokeWidth="2.4" />
        <circle cx="-54" cy="174" r="16" fill="#eef2ff" stroke="#4338ca" strokeWidth="2.4" />
        <path d="M -63 174 Q -58.5 166 -54 174 T -45 174" fill="none" stroke="#4338ca" strokeWidth="2" />
        <line x1="-54" y1="190" x2="-54" y2="232" stroke="#1e293b" strokeWidth="2.4" />
        <circle cx="-54" cy="232" r="3.4" fill="#1e293b" />
        <text x="-66" y="150" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
        <text x="-74" y="178" textAnchor="end" fill="#312e81" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vs', 13.5)}
        </text>
        <text x="-66" y="204" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

        <line x1="-54" y1="134" x2="-26" y2="134" stroke="#4338ca" strokeWidth="2.4" />
        <rect x="-26" y="125" width="36" height="18" rx="3" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
        <text x="-8" y="117" textAnchor="middle" fill="#b45309" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RS', 12.5)}
        </text>
        <line x1="10" y1="134" x2="34" y2="134" stroke="#4338ca" strokeWidth="2.6" />

        {/* Input vi -> CC1 -> Base 1 */}
        <circle cx="34" cy="134" r="4.8" fill="#4338ca" />
        <text x="34" y="117" textAnchor="middle" fill="#312e81" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 14)}
        </text>
        {isShorted ? (
          <>
            <line x1="34" y1="134" x2="144" y2="134" stroke="#047857" strokeWidth="3.4" />
            <rect x="48" y="106" width="80" height="19" rx="4" fill="#d1fae5" stroke="#047857" strokeWidth="1.5" />
            <text x="88" y="119" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              CC1 = SHORT
            </text>
          </>
        ) : (
          <>
            <line x1="34" y1="134" x2="76" y2="134" stroke="#4338ca" strokeWidth="2.6" />
            <line x1="76" y1="119" x2="76" y2="149" stroke="#0369a1" strokeWidth="3.2" />
            <line x1="86" y1="119" x2="86" y2="149" stroke="#0369a1" strokeWidth="3.2" />
            <line x1="86" y1="134" x2="144" y2="134" stroke="#4338ca" strokeWidth="2.6" />
            <text x="81" y="110" textAnchor="middle" fill="#0369a1" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('CC1', 13)}
            </text>
          </>
        )}

        {/* Stage 1 Bias Divider R11, R12 */}
        <line x1="144" y1="34" x2="144" y2="54" stroke="#1e293b" strokeWidth="2.4" />
        <rect x="134" y="54" width="20" height="46" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="144" y1="100" x2="144" y2="162" stroke="#1e293b" strokeWidth="2.4" />
        <rect x="134" y="162" width="20" height="46" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="144" y1="208" x2="144" y2="232" stroke="#1e293b" strokeWidth="2.4" />
        <text x="125" y="82" textAnchor="end" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R11', 12.5)}
        </text>
        <text x="125" y="190" textAnchor="end" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R12', 12.5)}
        </text>

        {/* Stage 1 BJT Q1 */}
        <line x1="144" y1="134" x2="206" y2="134" stroke="#1e293b" strokeWidth="2.4" />
        <circle cx="230" cy="134" r="24" fill="#eef2ff" stroke="#4338ca" strokeWidth="2.4" />
        <line x1="220" y1="120" x2="220" y2="148" stroke="#1e1b4b" strokeWidth="3.2" />
        <line x1="220" y1="127" x2="248" y2="110" stroke="#1e1b4b" strokeWidth="2.4" />
        <line x1="220" y1="141" x2="248" y2="158" stroke="#1e1b4b" strokeWidth="2.4" />
        <polygon points="240,149 248,158 236,157" fill="#1e1b4b" />
        <text x="202" y="108" textAnchor="end" fill="#312e81" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 13.5)}
        </text>

        {/* Stage 1 Collector RC1 */}
        <line x1="248" y1="34" x2="248" y2="52" stroke="#1e293b" strokeWidth="2.4" />
        <rect x="238" y="52" width="20" height="42" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="248" y1="94" x2="248" y2="110" stroke="#1e293b" strokeWidth="2.4" />
        <text x="265" y="78" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC1', 12.5)}
        </text>

        {/* Stage 1 Emitter RE1 + Bypass CE1 */}
        <line
          x1="248"
          y1="158"
          x2="248"
          y2="170"
          stroke={isShorted ? '#94a3b8' : '#1e293b'}
          strokeWidth="2.2"
        />
        <rect
          x="238"
          y="170"
          width="20"
          height="40"
          rx="3"
          fill={isShorted ? '#f8fafc' : '#ffffff'}
          stroke={isShorted ? '#94a3b8' : '#1e293b'}
          strokeWidth="2"
          strokeDasharray={isShorted ? '4 3' : undefined}
        />
        <line
          x1="248"
          y1="210"
          x2="248"
          y2="232"
          stroke={isShorted ? '#94a3b8' : '#1e293b'}
          strokeWidth="2.2"
        />
        <text
          x="232"
          y="195"
          textAnchor="end"
          fill={isShorted ? '#64748b' : '#0f172a'}
          fontSize="12"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation('RE1', 12)}
        </text>
        {isShorted && (
          <>
            <line x1="236" y1="172" x2="260" y2="208" stroke="#dc2626" strokeWidth="2.4" />
            <line x1="260" y1="172" x2="236" y2="208" stroke="#dc2626" strokeWidth="2.4" />
          </>
        )}
        {isShorted ? (
          <>
            <polyline
              points="248,162 296,162 296,232"
              fill="none"
              stroke="#047857"
              strokeWidth="3.2"
            />
            <text x="304" y="191" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              CE1=SHORT
            </text>
            <text x="304" y="206" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              (E1→GND)
            </text>
          </>
        ) : (
          <>
            <polyline points="248,162 296,162 296,188" fill="none" stroke="#0369a1" strokeWidth="2.2" />
            <line x1="285" y1="188" x2="307" y2="188" stroke="#0369a1" strokeWidth="3" />
            <line x1="285" y1="196" x2="307" y2="196" stroke="#0369a1" strokeWidth="3" />
            <line x1="296" y1="196" x2="296" y2="232" stroke="#0369a1" strokeWidth="2.2" />
            <text x="313" y="197" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('CE1', 12)}
            </text>
          </>
        )}

        {/* Inter-Stage Coupling CC2 (Collector 1 -> Base 2) */}
        {isShorted ? (
          <>
            <polyline
              points="248,102 400,102 400,134 428,134"
              fill="none"
              stroke="#047857"
              strokeWidth="3.4"
            />
            <rect x="308" y="75" width="84" height="19" rx="4" fill="#d1fae5" stroke="#047857" strokeWidth="1.5" />
            <text x="350" y="88" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              CC2 = SHORT
            </text>
          </>
        ) : (
          <>
            <line x1="248" y1="102" x2="342" y2="102" stroke="#be123c" strokeWidth="2.6" />
            <line x1="342" y1="88" x2="342" y2="116" stroke="#be123c" strokeWidth="3.2" />
            <line x1="352" y1="88" x2="352" y2="116" stroke="#be123c" strokeWidth="3.2" />
            <polyline points="352,102 400,102 400,134 428,134" fill="none" stroke="#be123c" strokeWidth="2.6" />
            <text x="347" y="80" textAnchor="middle" fill="#9f1239" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('CC2', 13)}
            </text>
          </>
        )}

        {/* Stage 2 Bias Divider R21, R22 */}
        <line x1="428" y1="34" x2="428" y2="54" stroke="#1e293b" strokeWidth="2.4" />
        <rect x="418" y="54" width="20" height="46" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="428" y1="100" x2="428" y2="162" stroke="#1e293b" strokeWidth="2.4" />
        <rect x="418" y="162" width="20" height="46" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="428" y1="208" x2="428" y2="232" stroke="#1e293b" strokeWidth="2.4" />
        <text x="410" y="82" textAnchor="end" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R21', 12.5)}
        </text>
        <text x="410" y="190" textAnchor="end" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R22', 12.5)}
        </text>

        {/* Stage 2 BJT Q2 */}
        <line x1="428" y1="134" x2="490" y2="134" stroke="#1e293b" strokeWidth="2.4" />
        <circle cx="514" cy="134" r="24" fill="#ecfdf5" stroke="#047857" strokeWidth="2.4" />
        <line x1="504" y1="120" x2="504" y2="148" stroke="#064e3b" strokeWidth="3.2" />
        <line x1="504" y1="127" x2="532" y2="110" stroke="#064e3b" strokeWidth="2.4" />
        <line x1="504" y1="141" x2="532" y2="158" stroke="#064e3b" strokeWidth="2.4" />
        <polygon points="524,149 532,158 520,157" fill="#064e3b" />
        <text x="486" y="108" textAnchor="end" fill="#065f46" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 13.5)}
        </text>

        {/* Stage 2 Collector RC2 */}
        <line x1="532" y1="34" x2="532" y2="52" stroke="#1e293b" strokeWidth="2.4" />
        <rect x="522" y="52" width="20" height="42" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="532" y1="94" x2="532" y2="110" stroke="#1e293b" strokeWidth="2.4" />
        <text x="549" y="78" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC2', 12.5)}
        </text>

        {/* Stage 2 Emitter RE2 + Bypass CE2 */}
        <line
          x1="532"
          y1="158"
          x2="532"
          y2="170"
          stroke={isShorted ? '#94a3b8' : '#1e293b'}
          strokeWidth="2.2"
        />
        <rect
          x="522"
          y="170"
          width="20"
          height="40"
          rx="3"
          fill={isShorted ? '#f8fafc' : '#ffffff'}
          stroke={isShorted ? '#94a3b8' : '#1e293b'}
          strokeWidth="2"
          strokeDasharray={isShorted ? '4 3' : undefined}
        />
        <line
          x1="532"
          y1="210"
          x2="532"
          y2="232"
          stroke={isShorted ? '#94a3b8' : '#1e293b'}
          strokeWidth="2.2"
        />
        <text
          x="516"
          y="195"
          textAnchor="end"
          fill={isShorted ? '#64748b' : '#0f172a'}
          fontSize="12"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation('RE2', 12)}
        </text>
        {isShorted && (
          <>
            <line x1="520" y1="172" x2="544" y2="208" stroke="#dc2626" strokeWidth="2.4" />
            <line x1="544" y1="172" x2="520" y2="208" stroke="#dc2626" strokeWidth="2.4" />
          </>
        )}
        {isShorted ? (
          <>
            <polyline
              points="532,162 580,162 580,232"
              fill="none"
              stroke="#047857"
              strokeWidth="3.2"
            />
            <text x="588" y="191" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              CE2=SHORT
            </text>
            <text x="588" y="206" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              (E2→GND)
            </text>
          </>
        ) : (
          <>
            <polyline points="532,162 580,162 580,188" fill="none" stroke="#0369a1" strokeWidth="2.2" />
            <line x1="569" y1="188" x2="591" y2="188" stroke="#0369a1" strokeWidth="3" />
            <line x1="569" y1="196" x2="591" y2="196" stroke="#0369a1" strokeWidth="3" />
            <line x1="580" y1="196" x2="580" y2="232" stroke="#0369a1" strokeWidth="2.2" />
            <text x="597" y="197" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('CE2', 12)}
            </text>
          </>
        )}

        {/* Output CC3 -> RL -> vo */}
        {isShorted ? (
          <>
            <line x1="532" y1="102" x2="780" y2="102" stroke="#047857" strokeWidth="3.4" />
            <rect x="602" y="75" width="84" height="19" rx="4" fill="#d1fae5" stroke="#047857" strokeWidth="1.5" />
            <text x="644" y="88" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              CC3 = SHORT
            </text>
          </>
        ) : (
          <>
            <line x1="532" y1="102" x2="632" y2="102" stroke="#047857" strokeWidth="2.6" />
            <line x1="632" y1="88" x2="632" y2="116" stroke="#0369a1" strokeWidth="3.2" />
            <line x1="642" y1="88" x2="642" y2="116" stroke="#0369a1" strokeWidth="3.2" />
            <line x1="642" y1="102" x2="780" y2="102" stroke="#047857" strokeWidth="2.6" />
            <text x="637" y="80" textAnchor="middle" fill="#0369a1" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('CC3', 13)}
            </text>
          </>
        )}

        {/* RL and vo */}
        <line x1="722" y1="102" x2="722" y2="144" stroke="#1e293b" strokeWidth="2.4" />
        <rect x="712" y="144" width="20" height="54" rx="3" fill="#ecfdf5" stroke="#047857" strokeWidth="2.4" />
        <line x1="722" y1="198" x2="722" y2="232" stroke="#1e293b" strokeWidth="2.4" />
        <text x="740" y="176" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 13)}
        </text>
        <circle cx="780" cy="102" r="4.8" fill="#047857" />
        <text x="780" y="84" textAnchor="middle" fill="#065f46" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 14)}
        </text>

        {/* Connection Junction Dots */}
        <circle cx="144" cy="34" r="3.6" fill={isShorted ? '#4338ca' : '#b91c1c'} />
        <circle cx="248" cy="34" r="3.6" fill={isShorted ? '#4338ca' : '#b91c1c'} />
        <circle cx="428" cy="34" r="3.6" fill={isShorted ? '#4338ca' : '#b91c1c'} />
        <circle cx="532" cy="34" r="3.6" fill={isShorted ? '#4338ca' : '#b91c1c'} />
        <circle cx="144" cy="134" r="3.8" fill="#1e293b" />
        <circle cx="248" cy="102" r="3.8" fill={isShorted ? '#047857' : '#be123c'} />
        <circle cx="248" cy="162" r="3.6" fill="#047857" />
        <circle cx="428" cy="134" r="3.8" fill={isShorted ? '#047857' : '#be123c'} />
        <circle cx="532" cy="102" r="3.8" fill="#047857" />
        <circle cx="532" cy="162" r="3.6" fill="#047857" />
        <circle cx="722" cy="102" r="3.8" fill="#047857" />
        <circle cx="144" cy="232" r="3.6" fill="#1e293b" />
        <circle cx="248" cy="232" r="3.6" fill={isShorted ? '#94a3b8' : '#1e293b'} />
        <circle cx="296" cy="232" r="3.6" fill="#1e293b" />
        <circle cx="428" cy="232" r="3.6" fill="#1e293b" />
        <circle cx="532" cy="232" r="3.6" fill={isShorted ? '#94a3b8' : '#1e293b'} />
        <circle cx="580" cy="232" r="3.6" fill="#1e293b" />
        <circle cx="722" cy="232" r="3.6" fill="#1e293b" />
      </svg>
    );
  }

  /* Step 3: Expanded Hybrid-π AC Circuit with EVERY parallel resistor clearly legible */
  if (step === 3) {
    return (
      <svg
        viewBox="-95 0 915 265"
        className="w-full h-auto block"
        role="img"
        aria-label="Expanded 2-stage Hybrid-pi AC equivalent circuit with AC source vs, source resistance RS, R11, R12, rpi1 in parallel at Stage 1 input and RC1, R21, R22, rpi2 in parallel between Stage 1 and Stage 2"
      >
        {/* Common AC Ground */}
        <line x1="-80" y1="222" x2="800" y2="222" stroke="#1e293b" strokeWidth="3" />
        <text x="360" y="246" textAnchor="middle" fill="#1e293b" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          COMMON AC GROUND (E1 = E2 = +VCC FOLDED DOWN)
        </text>

        {/* Stage 1 Input Group Box: R11 || R12 || rpi1 */}
        <rect x="56" y="34" width="154" height="176" rx="10" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.8" strokeDasharray="6 4" />
        <text x="133" y="54" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Ri1 = R11 ∥ R12 ∥ rπ1', 11.5)}
        </text>

        {/* AC Source Voltage vs & Source Resistance RS -> vi */}
        <line x1="-54" y1="96" x2="-54" y2="144" stroke="#4338ca" strokeWidth="2.6" />
        <circle cx="-54" cy="160" r="16" fill="#eef2ff" stroke="#4338ca" strokeWidth="2.4" />
        <path d="M -63 160 Q -58.5 152 -54 160 T -45 160" fill="none" stroke="#4338ca" strokeWidth="2" />
        <line x1="-54" y1="176" x2="-54" y2="222" stroke="#1e293b" strokeWidth="2.4" />
        <circle cx="-54" cy="222" r="3.4" fill="#1e293b" />
        <text x="-66" y="136" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
        <text x="-74" y="164" textAnchor="end" fill="#312e81" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vs', 13.5)}
        </text>
        <text x="-66" y="190" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

        <line x1="-54" y1="96" x2="-28" y2="96" stroke="#4338ca" strokeWidth="2.6" />
        <rect x="-28" y="87" width="34" height="18" rx="3" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
        <text x="-11" y="78" textAnchor="middle" fill="#b45309" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RS', 12.5)}
        </text>
        <line x1="6" y1="96" x2="28" y2="96" stroke="#4338ca" strokeWidth="2.8" />

        {/* vi -> bus */}
        <circle cx="28" cy="96" r="4.8" fill="#4338ca" />
        <text x="28" y="78" textAnchor="middle" fill="#312e81" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 14)}
        </text>
        <line x1="28" y1="96" x2="184" y2="96" stroke="#4338ca" strokeWidth="2.8" />

        {/* R11, R12, rpi1 */}
        {[
          { x: 82, label: 'R11', fill: '#ffffff', stroke: '#1e293b' },
          { x: 133, label: 'R12', fill: '#ffffff', stroke: '#1e293b' },
          { x: 184, label: 'rπ1', fill: '#e0e7ff', stroke: '#4338ca' },
        ].map((r) => (
          <g key={r.label}>
            <line x1={r.x} y1="96" x2={r.x} y2="124" stroke={r.stroke} strokeWidth="2.2" />
            <rect x={r.x - 10} y="124" width="20" height="52" rx="3" fill={r.fill} stroke={r.stroke} strokeWidth="2.2" />
            <line x1={r.x} y1="176" x2={r.x} y2="222" stroke={r.stroke} strokeWidth="2.2" />
            <text x={r.x} y="200" textAnchor="middle" fill={r.stroke} fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation(r.label, 12)}
            </text>
          </g>
        ))}
        <text x="224" y="119" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
        <text x="224" y="155" textAnchor="middle" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vπ1', 12.5)}
        </text>
        <text x="224" y="201" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

        {/* Stage 1 Dependent Source gm1·vπ1 */}
        <line x1="274" y1="96" x2="274" y2="122" stroke="#be123c" strokeWidth="2.6" />
        <polygon points="274,122 298,150 274,178 250,150" fill="#fff1f2" stroke="#be123c" strokeWidth="2.4" />
        <line x1="274" y1="135" x2="274" y2="162" stroke="#be123c" strokeWidth="2.6" />
        <polygon points="268,157 280,157 274,167" fill="#be123c" />
        <line x1="274" y1="178" x2="274" y2="222" stroke="#be123c" strokeWidth="2.6" />
        <text x="274" y="72" textAnchor="middle" fill="#9f1239" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm1·vπ1', 13)}
        </text>

        {/* Inter-Stage Node Box: RC1 || R21 || R22 || rpi2 */}
        <rect x="320" y="34" width="228" height="176" rx="10" fill="#fff1f2" stroke="#fb7185" strokeWidth="1.8" strokeDasharray="6 4" />
        <text x="434" y="54" textAnchor="middle" fill="#881337" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC1 ∥ (R21 ∥ R22 ∥ rπ2 = Ri2)', 11.5)}
        </text>

        <line x1="274" y1="96" x2="520" y2="96" stroke="#be123c" strokeWidth="2.8" />

        {/* Sub-bracket highlighting Ri2 = R21 || R22 || rpi2 */}
        <path d="M 392 86 L 392 79 L 536 79 L 536 86" fill="none" stroke="#be123c" strokeWidth="1.8" />
        <text x="464" y="74" textAnchor="middle" fill="#9f1239" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Ri2', 11)}
        </text>

        {[
          { x: 350, label: 'RC1', fill: '#ffffff', stroke: '#1e293b' },
          { x: 408, label: 'R21', fill: '#ffe4e6', stroke: '#9f1239' },
          { x: 464, label: 'R22', fill: '#ffe4e6', stroke: '#9f1239' },
          { x: 520, label: 'rπ2', fill: '#fecdd3', stroke: '#be123c' },
        ].map((r) => (
          <g key={r.label}>
            <line x1={r.x} y1="96" x2={r.x} y2="124" stroke={r.stroke} strokeWidth="2.2" />
            <rect x={r.x - 10} y="124" width="20" height="52" rx="3" fill={r.fill} stroke={r.stroke} strokeWidth="2.2" />
            <line x1={r.x} y1="176" x2={r.x} y2="222" stroke={r.stroke} strokeWidth="2.2" />
            <text x={r.x} y="200" textAnchor="middle" fill={r.stroke} fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation(r.label, 12)}
            </text>
          </g>
        ))}
        <line x1="520" y1="96" x2="564" y2="96" stroke="#be123c" strokeWidth="2.6" />
        <circle cx="564" cy="96" r="4.2" fill="#be123c" />
        <text x="564" y="119" textAnchor="middle" fill="#9f1239" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
        <text x="564" y="155" textAnchor="middle" fill="#9f1239" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vπ2', 12.5)}
        </text>
        <text x="564" y="201" textAnchor="middle" fill="#9f1239" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
        <circle cx="564" cy="222" r="3" fill="#1e293b" />

        {/* Stage 2 Dependent Source gm2·vπ2 */}
        <line x1="612" y1="96" x2="612" y2="122" stroke="#047857" strokeWidth="2.6" />
        <polygon points="612,122 636,150 612,178 588,150" fill="#ecfdf5" stroke="#047857" strokeWidth="2.4" />
        <line x1="612" y1="135" x2="612" y2="162" stroke="#047857" strokeWidth="2.6" />
        <polygon points="606,157 618,157 612,167" fill="#047857" />
        <line x1="612" y1="178" x2="612" y2="222" stroke="#047857" strokeWidth="2.6" />
        <text x="612" y="72" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm2·vπ2', 13)}
        </text>

        {/* Output RC2 || RL -> vo */}
        <line x1="612" y1="96" x2="786" y2="96" stroke="#047857" strokeWidth="2.8" />
        {[
          { x: 686, label: 'RC2', fill: '#ffffff', stroke: '#1e293b' },
          { x: 742, label: 'RL', fill: '#ecfdf5', stroke: '#047857' },
        ].map((r) => (
          <g key={r.label}>
            <line x1={r.x} y1="96" x2={r.x} y2="124" stroke={r.stroke} strokeWidth="2.2" />
            <rect x={r.x - 10} y="124" width="20" height="52" rx="3" fill={r.fill} stroke={r.stroke} strokeWidth="2.2" />
            <line x1={r.x} y1="176" x2={r.x} y2="222" stroke={r.stroke} strokeWidth="2.2" />
            <text x={r.x} y="200" textAnchor="middle" fill={r.stroke} fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation(r.label, 12)}
            </text>
          </g>
        ))}
        <circle cx="786" cy="96" r="4.8" fill="#047857" />
        <text x="786" y="78" textAnchor="middle" fill="#065f46" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 14)}
        </text>

        {/* Connection Junction Dots */}
        <circle cx="82" cy="96" r="3.6" fill="#1e293b" />
        <circle cx="133" cy="96" r="3.6" fill="#1e293b" />
        <circle cx="350" cy="96" r="3.6" fill="#1e293b" />
        <circle cx="408" cy="96" r="3.6" fill="#9f1239" />
        <circle cx="464" cy="96" r="3.6" fill="#9f1239" />
        <circle cx="520" cy="96" r="3.6" fill="#be123c" />
        <circle cx="686" cy="96" r="3.6" fill="#1e293b" />
        <circle cx="742" cy="96" r="3.6" fill="#047857" />
        <circle cx="82" cy="222" r="3.6" fill="#1e293b" />
        <circle cx="133" cy="222" r="3.6" fill="#1e293b" />
        <circle cx="184" cy="222" r="3.6" fill="#4338ca" />
        <circle cx="274" cy="222" r="3.6" fill="#be123c" />
        <circle cx="350" cy="222" r="3.6" fill="#1e293b" />
        <circle cx="408" cy="222" r="3.6" fill="#9f1239" />
        <circle cx="464" cy="222" r="3.6" fill="#9f1239" />
        <circle cx="520" cy="222" r="3.6" fill="#be123c" />
        <circle cx="612" cy="222" r="3.6" fill="#047857" />
        <circle cx="686" cy="222" r="3.6" fill="#1e293b" />
        <circle cx="742" cy="222" r="3.6" fill="#047857" />
      </svg>
    );
  }

  /* Step 4: Final Clean Grouped 2-Stage AC Equivalent Circuit (Ri1 & Ri2) */
  return (
    <svg
      viewBox="-95 0 915 265"
      className="w-full h-auto block"
      role="img"
      aria-label="Final grouped 2-stage midband AC equivalent circuit showing AC source vs, source resistance RS, Stage 1 input resistance Ri1, and RC1 in parallel with Ri2 between Stage 1 and Stage 2"
    >
      {/* Common AC Ground */}
      <line x1="-80" y1="222" x2="796" y2="222" stroke="#1e293b" strokeWidth="3" />
      <text x="360" y="246" textAnchor="middle" fill="#1e293b" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        COMMON AC GROUND (E1 = E2 = {renderSvgNotation('VCC', 12.5)})
      </text>

      {/* AC Source Voltage vs & Source Resistance RS -> vi */}
      <line x1="-54" y1="96" x2="-54" y2="144" stroke="#4338ca" strokeWidth="2.6" />
      <circle cx="-54" cy="160" r="16" fill="#eef2ff" stroke="#4338ca" strokeWidth="2.4" />
      <path d="M -63 160 Q -58.5 152 -54 160 T -45 160" fill="none" stroke="#4338ca" strokeWidth="2" />
      <line x1="-54" y1="176" x2="-54" y2="222" stroke="#1e293b" strokeWidth="2.4" />
      <circle cx="-54" cy="222" r="3.4" fill="#1e293b" />
      <text x="-66" y="136" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
      <text x="-74" y="164" textAnchor="end" fill="#312e81" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vs', 13.5)}
      </text>
      <text x="-66" y="190" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

      <line x1="-54" y1="96" x2="-24" y2="96" stroke="#4338ca" strokeWidth="2.6" />
      <rect x="-24" y="87" width="38" height="18" rx="3" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
      <text x="-5" y="76" textAnchor="middle" fill="#b45309" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RS', 13)}
      </text>
      <line x1="14" y1="96" x2="42" y2="96" stroke="#4338ca" strokeWidth="2.8" />

      {/* Stage 1 Input: vi -> Ri1 */}
      <circle cx="42" cy="96" r="5" fill="#4338ca" />
      <text x="42" y="76" textAnchor="middle" fill="#312e81" fontSize="14.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vi', 14.5)}
      </text>
      <line x1="42" y1="96" x2="136" y2="96" stroke="#4338ca" strokeWidth="2.8" />
      <line x1="136" y1="96" x2="136" y2="122" stroke="#4338ca" strokeWidth="2.4" />
      <rect x="124" y="122" width="24" height="58" rx="4" fill="#eef2ff" stroke="#4338ca" strokeWidth="2.4" />
      <line x1="136" y1="180" x2="136" y2="222" stroke="#4338ca" strokeWidth="2.4" />
      <text x="136" y="72" textAnchor="middle" fill="#312e81" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ri1', 13.5)}
      </text>
      <text x="176" y="120" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
      <text x="176" y="156" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vπ1', 13)}
      </text>
      <text x="176" y="200" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

      {/* Stage 1 Dependent Source gm1·vπ1 */}
      <line x1="260" y1="96" x2="260" y2="120" stroke="#be123c" strokeWidth="2.6" />
      <polygon points="260,120 286,150 260,180 234,150" fill="#fff1f2" stroke="#be123c" strokeWidth="2.4" />
      <line x1="260" y1="134" x2="260" y2="162" stroke="#be123c" strokeWidth="2.6" />
      <polygon points="254,157 266,157 260,168" fill="#be123c" />
      <line x1="260" y1="180" x2="260" y2="222" stroke="#be123c" strokeWidth="2.6" />
      <text x="260" y="72" textAnchor="middle" fill="#9f1239" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('gm1·vπ1', 13.5)}
      </text>

      {/* Inter-stage node: RC1 || Ri2 highlight */}
      <rect x="318" y="42" width="188" height="168" rx="10" fill="#fff1f2" stroke="#fb7185" strokeWidth="2" strokeDasharray="6 4" />
      <text x="412" y="64" textAnchor="middle" fill="#881337" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("R'L1 = RC1 ∥ Ri2", 12.5)}
      </text>

      <line x1="260" y1="96" x2="462" y2="96" stroke="#be123c" strokeWidth="3" />
      {/* RC1 */}
      <line x1="358" y1="96" x2="358" y2="122" stroke="#1e293b" strokeWidth="2.4" />
      <rect x="346" y="122" width="24" height="58" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.4" />
      <line x1="358" y1="180" x2="358" y2="222" stroke="#1e293b" strokeWidth="2.4" />
      <text x="358" y="201" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RC1', 12.5)}
      </text>

      {/* Ri2 */}
      <line x1="462" y1="96" x2="462" y2="122" stroke="#be123c" strokeWidth="2.6" />
      <rect x="450" y="122" width="24" height="58" rx="4" fill="#ffe4e6" stroke="#be123c" strokeWidth="2.4" />
      <line x1="462" y1="180" x2="462" y2="222" stroke="#be123c" strokeWidth="2.6" />
      <text x="462" y="201" textAnchor="middle" fill="#881337" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ri2', 12.5)}
      </text>
      {/* Inter-stage node voltage vπ2 across Ri2 */}
      <line x1="462" y1="96" x2="524" y2="96" stroke="#be123c" strokeWidth="2.8" />
      <circle cx="524" cy="96" r="4.8" fill="#be123c" />
      <text x="524" y="120" textAnchor="middle" fill="#9f1239" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
      <text x="524" y="156" textAnchor="middle" fill="#9f1239" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vπ2', 13.5)}
      </text>
      <text x="524" y="200" textAnchor="middle" fill="#9f1239" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
      <circle cx="524" cy="222" r="3.2" fill="#1e293b" />

      {/* Stage 2 Dependent Source gm2·vπ2 */}
      <line x1="586" y1="96" x2="586" y2="120" stroke="#047857" strokeWidth="2.6" />
      <polygon points="586,120 612,150 586,180 560,150" fill="#ecfdf5" stroke="#047857" strokeWidth="2.4" />
      <line x1="586" y1="134" x2="586" y2="162" stroke="#047857" strokeWidth="2.6" />
      <polygon points="580,157 592,157 586,168" fill="#047857" />
      <line x1="586" y1="180" x2="586" y2="222" stroke="#047857" strokeWidth="2.6" />
      <text x="586" y="72" textAnchor="middle" fill="#065f46" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('gm2·vπ2', 13.5)}
      </text>

      {/* Output RC2 || RL -> vo */}
      <line x1="586" y1="96" x2="780" y2="96" stroke="#047857" strokeWidth="3" />
      <line x1="670" y1="96" x2="670" y2="122" stroke="#1e293b" strokeWidth="2.4" />
      <rect x="658" y="122" width="24" height="58" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.4" />
      <line x1="670" y1="180" x2="670" y2="222" stroke="#1e293b" strokeWidth="2.4" />
      <text x="670" y="74" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RC2', 13)}
      </text>

      <line x1="734" y1="96" x2="734" y2="122" stroke="#047857" strokeWidth="2.4" />
      <rect x="722" y="122" width="24" height="58" rx="4" fill="#ecfdf5" stroke="#047857" strokeWidth="2.4" />
      <line x1="734" y1="180" x2="734" y2="222" stroke="#047857" strokeWidth="2.4" />
      <text x="734" y="74" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RL', 13)}
      </text>

      <circle cx="780" cy="96" r="5" fill="#047857" />
      <text x="780" y="76" textAnchor="middle" fill="#065f46" fontSize="14.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 14.5)}
      </text>

      {/* Connection Junction Dots */}
      <circle cx="358" cy="96" r="3.6" fill="#1e293b" />
      <circle cx="462" cy="96" r="3.6" fill="#be123c" />
      <circle cx="670" cy="96" r="3.6" fill="#1e293b" />
      <circle cx="734" cy="96" r="3.6" fill="#047857" />
      <circle cx="136" cy="222" r="3.6" fill="#4338ca" />
      <circle cx="260" cy="222" r="3.6" fill="#be123c" />
      <circle cx="358" cy="222" r="3.6" fill="#1e293b" />
      <circle cx="462" cy="222" r="3.6" fill="#be123c" />
      <circle cx="586" cy="222" r="3.6" fill="#047857" />
      <circle cx="670" cy="222" r="3.6" fill="#1e293b" />
      <circle cx="734" cy="222" r="3.6" fill="#047857" />
    </svg>
  );
};

export const Topic6CascadedRcBjt: React.FC<Topic6CascadedRcBjtProps> = ({
  onAskTutor,
}) => {
  // Interactive 4-Step AC Equivalent Circuit Derivation + Laboratory Exercise Tab (Step 02)
  const [section2Tab, setSection2Tab] = useState<Section2Tab>(4);

  // Interactive Cascade & Bandwidth Lab Controls
  const [stageCount, setStageCount] = useState<number>(2);
  const [rc1Kohm, setRc1Kohm] = useState<number>(4.7);
  const [ri2Kohm, setRi2Kohm] = useState<number>(2.2);
  const [gm1MaPerV, setGm1MaPerV] = useState<number>(50);
  const [fL1Hz, setFL1Hz] = useState<number>(50);
  const [fH1Khz, setFH1Khz] = useState<number>(200);

  // Live Cascade Calculations
  const calc = useMemo(() => {
    const rlEff1Kohm = (rc1Kohm * ri2Kohm) / (rc1Kohm + ri2Kohm); // R'L1 = RC1 || Ri2
    const av1Open = gm1MaPerV * rc1Kohm; // |Av1(open)|
    const av1Loaded = gm1MaPerV * rlEff1Kohm; // |Av1(loaded)|
    const loadingRatio = rlEff1Kohm / rc1Kohm; // Ri2 / (RC1 + Ri2)
    const loadingLossDb = 20 * Math.log10(Math.max(av1Open / Math.max(av1Loaded, 1e-6), 1));

    // Stage 2 assumed identical transistor gm2 = gm1 with RC2 || RL = 2.35 kΩ (4.7k || 4.7k)
    const rc2EffKohm = 2.35;
    const av2Mag = gm1MaPerV * rc2EffKohm;

    // Overall 2-stage gain & dB
    const av1Db = 20 * Math.log10(Math.max(av1Loaded, 1e-6));
    const av2Db = 20 * Math.log10(Math.max(av2Mag, 1e-6));
    const av2StageTotal = av1Loaded * av2Mag;
    const av2StageDb = av1Db + av2Db;

    // Identical n-stage bandwidth shrinkage factors
    const shrinkFactor = Math.sqrt(Math.pow(2, 1 / stageCount) - 1);
    const fLnHz = fL1Hz / shrinkFactor;
    const fHnKhz = fH1Khz * shrinkFactor;
    const bw1Khz = Math.max(0.01, fH1Khz - fL1Hz / 1000);
    const bwnKhz = Math.max(0.01, fHnKhz - fLnHz / 1000);
    const netPhaseDeg = (stageCount * 180) % 360;

    // Normalized Bode comparison paths (10 Hz [1] to 1 MHz [6], 0 dB down to -24 dB)
    const x0 = 54;
    const w = 524;
    const yTop = 28; // 0 dB
    const yBot = 176; // -24 dB
    const steps = 160;

    const dbToY = (db: number) => {
      const clamped = Math.max(-24, Math.min(0, db));
      return yTop + (-clamped / 24) * (yBot - yTop);
    };

    const singlePts: string[] = [];
    const cascadePts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const logF = 1 + frac * 5; // 10 Hz .. 1 MHz
      const f = Math.pow(10, logF);
      const x = x0 + frac * w;
      const low1 = 1 / Math.sqrt(1 + Math.pow(fL1Hz / f, 2));
      const high1 = 1 / Math.sqrt(1 + Math.pow(f / (fH1Khz * 1000), 2));
      const db1 = 20 * Math.log10(Math.max(low1 * high1, 1e-4));
      const dbN = db1 * stageCount;
      singlePts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${dbToY(db1).toFixed(1)}`);
      cascadePts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${dbToY(dbN).toFixed(1)}`);
    }

    const freqToX = (hz: number) =>
      Math.max(x0 + 4, Math.min(x0 + w - 4, x0 + ((Math.log10(Math.max(10, hz)) - 1) / 5) * w));

    return {
      rlEff1Kohm,
      av1Open,
      av1Loaded,
      loadingRatio,
      loadingLossDb,
      rc2EffKohm,
      av2Mag,
      av1Db,
      av2Db,
      av2StageTotal,
      av2StageDb,
      shrinkFactor,
      fLnHz,
      fHnKhz,
      bw1Khz,
      bwnKhz,
      netPhaseDeg,
      singlePath: singlePts.join(' '),
      cascadePath: cascadePts.join(' '),
      minus3Y: dbToY(-3),
      fL1X: freqToX(fL1Hz),
      fLnX: freqToX(fLnHz),
      fH1X: freqToX(fH1Khz * 1000),
      fHnX: freqToX(fHnKhz * 1000),
    };
  }, [stageCount, rc1Kohm, ri2Kohm, gm1MaPerV, fL1Hz, fH1Khz]);

  return (
    <div className="space-y-8">
      {/* ==================== PAGE HERO HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
            1.6 Cascaded RC Coupled BJT Amplifiers
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            How connecting multiple Common-Emitter RC-coupled stages in cascade multiplies gain, flips phase, introduces inter-stage loading (<MathFormula formula="R'L1 = RC1 ∥ Ri2" />), and shrinks overall bandwidth across <MathFormula formula="n" /> stages.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Explain inter-stage loading (R\'L1 = RC1 ∥ Ri2) in a 2-stage cascaded RC-coupled BJT amplifier and derive the n-stage bandwidth shrinkage formulas for fL(n) and fH(n).'
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] rounded hover:bg-[#e1ebf7] transition-colors whitespace-nowrap shrink-0"
        >
          ECA Help
        </button>
      </div>

      {/* ==================== WHAT IS CASCADING? (BRIDGE FROM TOPIC 1.5) ==================== */}
      <section className="bg-white rounded border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            Overview: Cascaded Amplifier Stages
          </h3>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Simple Definition & Purpose */}
          <div className="lg:col-span-7 space-y-3">
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-snug">
              <li>
                <strong>Cascading</strong> means connecting <strong>two or more amplifier stages in series</strong>, so the <strong>output of one stage feeds the input of the next stage</strong>.
              </li>
              <li>
                Used when a single stage (<strong>RC Coupled Amplifier using BJT</strong>) cannot deliver enough overall voltage gain or impedance matching on its own.
              </li>
              <li>
                In an <strong>RC-coupled cascade</strong>, capacitor <MathFormula formula="CC2" /> links Stage 1’s output to Stage 2’s input—passing the AC signal while keeping each stage’s DC Q-point independent.
              </li>
            </ul>

            {/* Simple Cascade Flow Strip */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                Input <MathFormula formula="vi" />
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-900">
                Stage 1 (RC Coupled BJT)
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-mono text-xs">
                <MathFormula formula="CC2" />
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900">
                Stage 2 (RC Coupled BJT)
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                Output <MathFormula formula="vo" />
              </span>
            </div>
          </div>

          {/* Right: Bridge from RC Coupled Amplifier using BJT -> Cascaded RC Coupled BJT Amplifiers */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-700 uppercase">
              RC Coupled Amplifier using BJT → Cascaded RC Coupled BJT Amplifiers
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-snug">
              <li>
                <strong>Load:</strong> Stage 1’s external <MathFormula formula="RL" /> is replaced by Stage 2’s <MathFormula formula="Ri2" />.
              </li>
              <li>
                <strong>Gain:</strong> Single gain <MathFormula formula="Av1" /> multiplies to <MathFormula formula="Av1 · Av2" />.
              </li>
              <li>
                <strong>Phase:</strong> One inversion (<MathFormula formula="180°" />) becomes two (<MathFormula formula="0°" /> in-phase).
              </li>
              <li>
                <strong>Bandwidth:</strong> Single-stage passband narrows as stages increase.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 01: 2-STAGE CASCADED SCHEMATIC & 3 CORE CASCADE LAWS
       * ==================================================================*/}
      <section id="t16-step1" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            1. Circuit Diagram: Two-Stage RC-Coupled Cascade
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Inter-stage loading, cascaded gain, and bandwidth principles.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <TwoStageRcCascadeSvg />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-2.5">
            <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              KEY CASCADE PRINCIPLES
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <li>
                <strong>Inter-stage loading:</strong> Stage 2’s input (<MathFormula formula="Ri2" />) loads Stage 1, reducing its load to <MathFormula formula="R'L1 = RC1 ∥ Ri2" />.
              </li>
              <li>
                <strong>Gain &amp; phase:</strong> Linear gains multiply (<MathFormula formula="Av = Av1 · Av2" />), dB gains add, and two inversions give an in-phase (<MathFormula formula="0°" />) output.
              </li>
              <li>
                <strong>Bandwidth shrinkage:</strong> Cascading stages narrows the bandwidth (<MathFormula formula="fL" /> rises and <MathFormula formula="fH" /> drops).
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: 2-STAGE MIDBAND HYBRID-π EQUIVALENT, GAIN DERIVATION & LAB TAB
       * ==================================================================*/}
      <section id="t16-step2" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Small-Signal AC Equivalent Circuit and Gain Derivation
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Replace each transistor with its small-signal Hybrid-π AC model, find Stage 1’s effective load <MathFormula formula="R'L1" />, derive the two-stage midband voltage gain step by step, and explore inter-stage loading and bandwidth shrinkage in the <strong>Laboratory Exercise</strong> tab.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Full-Width Projector-Clear Interactive Viewer + Lab Tab */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                {section2Tab === 'lab' ? (
                  <>
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    LABORATORY EXERCISE · INTER-STAGE LOADING &amp; BANDWIDTH SHRINKAGE
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {section2Tab} OF 4 · {AC_DERIVATION_STEPS[section2Tab - 1].shortTitle.toUpperCase()}
                  </>
                )}
              </div>
              {section2Tab !== 'lab' && (
                <button
                  type="button"
                  onClick={() =>
                    setSection2Tab((prev) =>
                      prev === 'lab' || prev === 4 ? 1 : ((prev + 1) as AcDerivStep)
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {section2Tab === 4 ? 'Replay 1 → 4' : `Next Step (${section2Tab + 1}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 5-Tab Interactive Switcher (4 AC Model Steps + Laboratory Exercise) */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="Derive 2-stage AC equivalent circuit step by step or open Laboratory Exercise"
            >
              {AC_DERIVATION_STEPS.map((item) => {
                const isActive = section2Tab === item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSection2Tab(item.step)}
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
                aria-selected={section2Tab === 'lab'}
                onClick={() => setSection2Tab('lab')}
                className={`col-span-2 sm:col-span-1 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center inline-flex items-center justify-center gap-1.5 ${
                  section2Tab === 'lab'
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                Laboratory Exercise
              </button>
            </div>

            {section2Tab !== 'lab' ? (
              <>
                {/* Full-Width Large Circuit Canvas for Projector Legibility */}
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <CascadeAcDerivationDiagram step={section2Tab} />
                  </div>
                </div>

                {/* Relevant Derivation Paired Directly Together With the Selected Circuit */}
                {AC_DERIVATION_STEPS.filter((item) => item.step === section2Tab).map((item) => (
                  <div
                    key={item.step}
                    className="rounded-xl bg-white border border-indigo-200 p-4 space-y-3"
                  >
                    <div className="text-sm sm:text-base font-bold text-slate-900">
                      Step {item.step} Derivation — {formatProseNotation(item.heading, `t6-h-${item.step}`)}
                    </div>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800 leading-snug">
                      {item.bullets.map((pt) => (
                        <li key={pt}>
                          <RichMathText text={pt} inline />
                        </li>
                      ))}
                    </ul>

                    {/* When Final AC Model (Step 4) Is Shown, Display the Gain Equations Including RS */}
                    {section2Tab === 4 && (
                      <div className="pt-3 border-t border-slate-200 space-y-2.5">
                        <div className="text-sm font-bold text-slate-900">
                          2-Stage Midband Gain Equations (From This Final AC Circuit, Including <MathFormula formula="RS" />)
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs sm:text-sm">
                          <div className="lg:col-span-2 rounded-lg bg-amber-50/70 border border-amber-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-amber-950">0. Input Source Attenuation (<MathFormula formula="RS" /> Divider):</span>
                            <MathFormula formula="vi / vs = Ri1 / (RS + Ri1)" className="font-bold text-amber-950" />
                          </div>

                          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-slate-800">1. Effective Stage 1 Load:</span>
                            <MathFormula formula="R'L1 = RC1 ∥ Ri2" className="font-bold text-rose-700" />
                          </div>

                          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-slate-800">2. Unloaded Stage 1 Gain:</span>
                            <MathFormula formula="Av1(open) = −gm1 · RC1" className="font-bold text-slate-900" />
                          </div>

                          <div className="rounded-lg bg-rose-50/70 border border-rose-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-rose-900">3. Loaded Stage 1 Gain:</span>
                            <MathFormula formula="Av1(loaded) = −gm1 · R'L1" className="font-bold text-rose-950" />
                          </div>

                          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-slate-800">4. Stage 2 Gain:</span>
                            <MathFormula formula="Av2 = −gm2 · (RC2 ∥ RL)" className="font-bold text-slate-900" />
                          </div>

                          <div className="lg:col-span-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 space-y-1.5">
                            <div className="font-bold text-emerald-950">5. Overall 2-Stage Gain (With &amp; Without <MathFormula formula="RS" />):</div>
                            <div className="space-y-1.5 text-xs sm:text-sm text-emerald-950">
                              <div>
                                <span className="font-semibold">Stage Gain (<MathFormula formula="vo / vi" />): </span>
                                <MathFormula
                                  formula="Av(total) = Av1(loaded) · Av2 = +gm1 · gm2 · (RC1 ∥ Ri2) · (RC2 ∥ RL)"
                                  className="font-bold text-emerald-950"
                                />{' '}
                                <span className="text-xs text-emerald-800">(− × − = + → 0° in-phase)</span>
                              </div>
                              <div>
                                <span className="font-semibold">Overall Source Gain (<MathFormula formula="vo / vs" />): </span>
                                <MathFormula
                                  formula="Avs = [ Ri1 / (RS + Ri1) ] · Av(total) = +[ Ri1 / (RS + Ri1) ] · gm1 · gm2 · (RC1 ∥ Ri2) · (RC2 ∥ RL)"
                                  className="font-bold text-emerald-950"
                                />
                              </div>
                              <div>
                                <span className="font-semibold">In dB: </span>
                                <MathFormula
                                  formula="Av(total, dB) = Av1(dB) + Av2(dB)   |   Avs(dB) = 20·log10[Ri1/(RS + Ri1)] + Av1(dB) + Av2(dB)"
                                  className="font-bold text-emerald-950"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <DerivationBoard
                          heading="Derivation — Two-Stage Midband Voltage Gain (Including RS)"
                          subtitle="Deriving terminal gain Av(total) = vo / vi and overall source gain Avs = vo / vs with source resistance RS"
                          steps={[
                            {
                              label: 'Definition of overall source gain',
                              equation: (
                                <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                  <Eq expr="Avs = " />
                                  <Frac num={<Eq expr="vo" />} den={<Eq expr="vs" />} />
                                </span>
                              ),
                              supportTitle: 'Overall source-to-load ratio',
                              supportNote: 'Includes input voltage divider loss across RS and Ri1.',
                            },
                            {
                              label: 'Apply chain rule across input vi and interstage node vπ2',
                              equation: (
                                <span className="inline-flex items-center flex-wrap gap-y-1 font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                  <Eq expr="Avs = (" />
                                  <Frac num={<Eq expr="vi" />} den={<Eq expr="vs" />} />
                                  <Eq expr=") · (" />
                                  <Frac num={<Eq expr="vπ2" />} den={<Eq expr="vi" />} />
                                  <Eq expr=") · (" />
                                  <Frac num={<Eq expr="vo" />} den={<Eq expr="vπ2" />} />
                                  <Eq expr=") = (" />
                                  <Frac num={<Eq expr="vi" />} den={<Eq expr="vs" />} />
                                  <Eq expr=") · Av1(loaded) · Av2" />
                                </span>
                              ),
                              supportTitle: 'Three-part cascaded chain',
                              supportEquations: [
                                <span key="s" className="inline-flex items-center">
                                  <Eq expr="vi / vs = " />
                                  <Frac compact num={<Eq expr="Ri1" />} den={<Eq expr="RS + Ri1" />} />
                                </span>,
                                <span key="a" className="inline-flex items-center">
                                  <Eq expr="Av1(loaded) = " />
                                  <Frac compact num={<Eq expr="vπ2" />} den={<Eq expr="vi" />} />
                                </span>,
                                <span key="b" className="inline-flex items-center">
                                  <Eq expr="Av2 = " />
                                  <Frac compact num={<Eq expr="vo" />} den={<Eq expr="vπ2" />} />
                                </span>,
                              ],
                              supportNote: 'Here vπ1 = vi across Ri1, and vπ2 is the inter-stage AC voltage across Ri2 (Base 2 to ground).',
                            },
                            {
                              label: 'Substitute input divider and loaded Stage 1 gain',
                              equation: (
                                <span className="inline-flex items-center flex-wrap gap-y-1 font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                  <Eq expr="Avs = (" />
                                  <Frac num={<Eq expr="Ri1" />} den={<Eq expr="RS + Ri1" />} />
                                  <Eq expr=") · [ −gm1 · (RC1 ∥ Ri2) ] · Av2" />
                                </span>
                              ),
                              supportTitle: 'Input divider & interstage loading',
                              supportEquations: [
                                <Eq key="r" expr="Ri1 = R11 ∥ R12 ∥ rπ1" />,
                                <Eq key="a" expr="R'L1 = RC1 ∥ Ri2" />,
                                <Eq key="b" expr="Ri2 = R21 ∥ R22 ∥ rπ2" />,
                              ],
                              supportNote: 'RS divides vs with Ri1; Stage 2 input resistance loads Collector 1.',
                            },
                            {
                              label: 'Substitute Stage 2 gain',
                              equation: (
                                <span className="inline-flex items-center flex-wrap gap-y-1 font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                  <Eq expr="Avs = (" />
                                  <Frac num={<Eq expr="Ri1" />} den={<Eq expr="RS + Ri1" />} />
                                  <Eq expr=") · [ −gm1 · (RC1 ∥ Ri2) ] · [ −gm2 · (RC2 ∥ RL) ]" />
                                </span>
                              ),
                              supportTitle: 'Stage 2 CE midband gain',
                              supportEquations: [<Eq key="a" expr="Av2 = −gm2 · (RC2 ∥ RL)" />],
                            },
                            {
                              label: 'Multiply negative signs for net phase',
                              equation: (
                                <span className="inline-flex items-center flex-wrap gap-y-1 font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                  <Eq expr="Avs = +(" />
                                  <Frac num={<Eq expr="Ri1" />} den={<Eq expr="RS + Ri1" />} />
                                  <Eq expr=") · gm1 · gm2 · (RC1 ∥ Ri2) · (RC2 ∥ RL)" />
                                </span>
                              ),
                              supportTitle: 'Double 180° phase inversion',
                              supportNote: 'Two inverting stages yield a 0° in-phase output; if RS = 0, Avs = Av(total).',
                            },
                          ]}
                          finalLabel="Final Derived Expressions"
                          finalExpression={
                            <>
                              <EqBox variant="final">
                                <Eq expr="Av(total) = vo/vi = +gm1·gm2·(RC1 ∥ Ri2)·(RC2 ∥ RL)" />
                              </EqBox>
                              <EqBox variant="final">
                                <Eq expr="Avs = vo/vs = [Ri1/(RS + Ri1)] · Av(total)" />
                              </EqBox>
                            </>
                          }
                        />
                      </div>
                    )}
                  </div>
                ))}
              </>
            ) : (
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: Inter-Stage Loading and Bandwidth Shrinkage
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Use the stage buttons and parameter controls below the frequency response plot to observe Stage 1 loading loss and passband narrowing.
                  </p>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  {/* Compact KPI Strip */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <div className="rounded-xl bg-rose-50/60 border border-rose-200 px-3 py-2.5">
                      <div className="text-[10px] font-mono font-bold text-rose-800 uppercase">
                        Stage 1 Loading Loss
                      </div>
                      <div className="mt-0.5 text-lg font-bold font-mono text-rose-700 tabular-nums">
                        −{calc.loadingLossDb.toFixed(1)} dB
                      </div>
                      <div className="text-[11px] font-mono text-rose-800">
                        Retains {(calc.loadingRatio * 100).toFixed(0)}% of <MathFormula formula="Av1(open)" className="text-rose-800" />
                      </div>
                    </div>

                    <div className="rounded-xl bg-sky-50/60 border border-sky-200 px-3 py-2.5">
                      <div className="text-[10px] font-mono font-bold text-sky-800 uppercase">
                        Cascaded <MathFormula formula="fL(n)" className="normal-case text-sky-800" />
                      </div>
                      <div className="mt-0.5 text-lg font-bold font-mono text-sky-950 tabular-nums">
                        {calc.fLnHz.toFixed(1)} Hz
                      </div>
                      <div className="text-[11px] font-mono text-sky-700">
                        Up from <MathFormula formula="fL1" className="text-sky-700" /> = {fL1Hz} Hz
                      </div>
                    </div>

                    <div className="rounded-xl bg-amber-50/60 border border-amber-200 px-3 py-2.5">
                      <div className="text-[10px] font-mono font-bold text-amber-800 uppercase">
                        Cascaded <MathFormula formula="fH(n)" className="normal-case text-amber-800" />
                      </div>
                      <div className="mt-0.5 text-lg font-bold font-mono text-amber-950 tabular-nums">
                        {calc.fHnKhz.toFixed(1)} kHz
                      </div>
                      <div className="text-[11px] font-mono text-amber-800">
                        {(calc.shrinkFactor * 100).toFixed(1)}% of <MathFormula formula="fH1" className="text-amber-800" /> ({fH1Khz} kHz)
                      </div>
                    </div>

                    <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 px-3 py-2.5">
                      <div className="text-[10px] font-mono font-bold text-indigo-800 uppercase">
                        Net Midband Phase ({stageCount} Stg)
                      </div>
                      <div className="mt-0.5 text-lg font-bold font-mono text-indigo-950 tabular-nums">
                        {calc.netPhaseDeg}° ({calc.netPhaseDeg === 0 ? 'In-Phase' : 'Inverted'})
                      </div>
                      <div className="text-[11px] font-mono text-indigo-700">
                        {stageCount} × 180° = {stageCount * 180}°
                      </div>
                    </div>
                  </div>

                  {/* Normalized Bode Shrinkage Comparison SVG (Full Width Above Controls) */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-indigo-600" />
                        NORMALIZED RESPONSE: 1 STAGE (DASHED) VS. {stageCount} {stageCount === 1 ? 'STAGE' : 'STAGES'} (SOLID)
                      </span>
                      <span className="font-mono text-indigo-700 font-semibold">
                        <MathFormula formula="BWn" className="text-indigo-700" /> = {calc.bwnKhz.toFixed(1)} kHz
                      </span>
                    </div>

                    <svg
                      viewBox="0 0 600 218"
                      className="w-full max-h-[250px] h-auto block mx-auto"
                      role="img"
                      aria-label="Normalized Bode magnitude plot showing bandwidth narrowing as identical RC-coupled BJT stages are cascaded"
                    >
                      {/* Cascaded passband highlight */}
                      <rect
                        x={calc.fLnX}
                        y="28"
                        width={Math.max(4, calc.fHnX - calc.fLnX)}
                        height="148"
                        fill="#eef2ff"
                        opacity="0.7"
                      />

                      {/* dB gridlines */}
                      {[0, -6, -12, -18, -24].map((db) => {
                        const y = 28 + (-db / 24) * (176 - 28);
                        return (
                          <g key={db}>
                            <line x1="54" y1={y} x2="578" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                            <text x="46" y={y + 3.5} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                              {db} dB
                            </text>
                          </g>
                        );
                      })}

                      {/* -3 dB cutoff line */}
                      <line x1="54" y1={calc.minus3Y} x2="578" y2={calc.minus3Y} stroke="#dc2626" strokeWidth="1.2" strokeDasharray="4 3" />
                      <text x="574" y={calc.minus3Y - 4} textAnchor="end" fill="#dc2626" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        −3 dB Cutoff
                      </text>

                      {/* Log frequency ticks */}
                      {[
                        { log: 1, label: '10 Hz' },
                        { log: 2, label: '100 Hz' },
                        { log: 3, label: '1 kHz' },
                        { log: 4, label: '10 kHz' },
                        { log: 5, label: '100 kHz' },
                        { log: 6, label: '1 MHz' },
                      ].map((t) => {
                        const x = 54 + ((t.log - 1) / 5) * 524;
                        return (
                          <g key={t.label}>
                            <line x1={x} y1="26" x2={x} y2="176" stroke="#f1f5f9" strokeWidth="1" />
                            <text x={x} y="193" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                              {t.label}
                            </text>
                          </g>
                        );
                      })}

                      {/* Axes */}
                      <line x1="54" y1="176" x2="578" y2="176" stroke="#334155" strokeWidth="1.8" />
                      <line x1="54" y1="24" x2="54" y2="176" stroke="#334155" strokeWidth="1.8" />

                      {/* 1-stage reference curve */}
                      <path
                        d={calc.singlePath}
                        fill="none"
                        stroke="#94a3b8"
                        strokeWidth="2"
                        strokeDasharray="6 4"
                      />

                      {/* n-stage cascaded curve */}
                      <path
                        d={calc.cascadePath}
                        fill="none"
                        stroke="#4f46e5"
                        strokeWidth="3.2"
                        strokeLinejoin="round"
                      />

                      {/* Cutoff markers */}
                      <line x1={calc.fLnX} y1={calc.minus3Y} x2={calc.fLnX} y2="176" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="3 3" />
                      <line x1={calc.fHnX} y1={calc.minus3Y} x2={calc.fHnX} y2="176" stroke="#d97706" strokeWidth="1.4" strokeDasharray="3 3" />
                      <circle cx={calc.fLnX} cy={calc.minus3Y} r="4.5" fill="#0284c7" />
                      <circle cx={calc.fHnX} cy={calc.minus3Y} r="4.5" fill="#d97706" />

                      <text x={calc.fLnX + 6} y="168" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        {renderSvgNotation('fL(n)', 9.5)}
                      </text>
                      <text x={calc.fHnX - 6} y="168" textAnchor="end" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        {renderSvgNotation('fH(n)', 9.5)}
                      </text>

                      <text x="578" y="210" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                        Frequency f (Logarithmic Scale) →
                      </text>
                    </svg>
                  </div>

                  {/* Unified Interactive Stage Selector + Sliders — Directly Below Frequency Response */}
                  <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-200/60">
                      <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                        LOADING &amp; CUTOFF CONTROLS
                      </div>

                      <div className="inline-flex items-center gap-1 p-0.5 bg-white border border-indigo-200 rounded-lg">
                        {[1, 2, 3, 4].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setStageCount(n)}
                            className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold transition-colors whitespace-nowrap ${
                              stageCount === n
                                ? 'bg-[#1e3a5f] text-white'
                                : 'text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {n === 1 ? 'n = 1' : `n = ${n} Stages`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                      <div>
                        <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                          <label htmlFor="t16-rc1">Stage 1 <MathFormula formula="RC1" /></label>
                          <span className="font-mono font-bold text-slate-900 tabular-nums">{rc1Kohm.toFixed(1)} kΩ</span>
                        </div>
                        <input
                          id="t16-rc1"
                          type="range"
                          min={1.0}
                          max={10.0}
                          step={0.1}
                          value={rc1Kohm}
                          onChange={(e) => setRc1Kohm(parseFloat(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                          <label htmlFor="t16-ri2">Stage 2 <MathFormula formula="Ri2" /></label>
                          <span className="font-mono font-bold text-rose-700 tabular-nums">{ri2Kohm.toFixed(1)} kΩ</span>
                        </div>
                        <input
                          id="t16-ri2"
                          type="range"
                          min={0.5}
                          max={20.0}
                          step={0.1}
                          value={ri2Kohm}
                          onChange={(e) => setRi2Kohm(parseFloat(e.target.value))}
                          className="w-full accent-rose-600"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                          <label htmlFor="t16-gm1">Gain <MathFormula formula="gm1" /></label>
                          <span className="font-mono font-bold text-indigo-700 tabular-nums">{gm1MaPerV} mA/V</span>
                        </div>
                        <input
                          id="t16-gm1"
                          type="range"
                          min={20}
                          max={100}
                          step={5}
                          value={gm1MaPerV}
                          onChange={(e) => setGm1MaPerV(parseInt(e.target.value, 10))}
                          className="w-full accent-indigo-600"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                          <label htmlFor="t16-fl1">Single <MathFormula formula="fL1" /></label>
                          <span className="font-mono font-bold text-sky-700 tabular-nums">{fL1Hz} Hz</span>
                        </div>
                        <input
                          id="t16-fl1"
                          type="range"
                          min={20}
                          max={200}
                          step={10}
                          value={fL1Hz}
                          onChange={(e) => setFL1Hz(parseInt(e.target.value, 10))}
                          className="w-full accent-sky-600"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                          <label htmlFor="t16-fh1">Single <MathFormula formula="fH1" /></label>
                          <span className="font-mono font-bold text-amber-700 tabular-nums">{fH1Khz} kHz</span>
                        </div>
                        <input
                          id="t16-fh1"
                          type="range"
                          min={50}
                          max={500}
                          step={10}
                          value={fH1Khz}
                          onChange={(e) => setFH1Khz(parseInt(e.target.value, 10))}
                          className="w-full accent-amber-600"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Shrinkage Reference Table + Key Formulas Banner Below Controls */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
                    <div className="lg:col-span-5 rounded-lg bg-white border border-slate-200 p-3 space-y-1.5">
                      <div className="text-[10px] font-mono font-bold text-slate-600 uppercase">
                        Bandwidth Shrinkage Factor <MathFormula formula="√(2^(1/n) − 1)" className="normal-case text-slate-700" />
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 text-center font-mono text-[11px]">
                        {[
                          { n: 1, factor: '100%' },
                          { n: 2, factor: '64.4%' },
                          { n: 3, factor: '51.0%' },
                          { n: 4, factor: '43.5%' },
                        ].map((item) => (
                          <button
                            key={item.n}
                            type="button"
                            onClick={() => setStageCount(item.n)}
                            className={`rounded border px-1.5 py-1 transition-colors ${
                              stageCount === item.n
                                ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] font-bold'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1e3a5f]/40'
                            }`}
                          >
                            <div>n={item.n}</div>
                            <div>{item.factor}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-7 rounded-lg bg-slate-900 text-slate-100 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-mono text-amber-300 font-semibold">
                        <ArrowRight className="w-3.5 h-3.5" />
                        Identical <MathFormula formula="n" className="text-amber-300" />-Stage Laws:
                      </span>
                      <MathFormula
                        formula="fL(n) = fL1 / √(2^(1/n) − 1)   |   fH(n) = fH1 · √(2^(1/n) − 1)"
                        className="text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
