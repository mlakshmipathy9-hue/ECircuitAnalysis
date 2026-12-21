import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Cpu,
  Layers,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { MathFormula, RichMathText, formatProseNotation, renderSvgNotation } from './MathFormula';
import { DerivationBoard, Eq, EqBox, Frac } from './DerivationBoard';

interface Topic8DarlingtonPairProps {
  onAskTutor: (prompt: string) => void;
}

type DarlingtonBlockId = 'q1' | 'q2' | 'link' | 're';
type DarlingtonDerivStep = 1 | 2 | 3 | 4;

interface BlockSpec {
  id: DarlingtonBlockId;
  tabLabel: string;
  title: string;
  dcRole: string[];
  acRole: string[];
  keyEquation: string;
}

const DARLINGTON_BLOCKS: BlockSpec[] = [
  {
    id: 'q1',
    tabLabel: 'Q1 · Input Driver',
    title: 'Input Driver Transistor Q1 (First Emitter Follower)',
    dcRole: [
      'Carries a tiny emitter current (`IE1 = IB2 = IE2 / (β2 + 1)`), roughly `100×` smaller than `Q2`’s load current.',
      'Requires an ultra-small base bias current (`IB1 = IE2 / [(β1+1)(β2+1)]`), often in the microamp range.',
    ],
    acRole: [
      'Multiplies input base current `ib1` by `(β1 + 1)` and feeds it straight into `Q2`’s base.',
      'Because `Q1` runs at very low current, its `rπ1` is large—helping deliver ultra-high input resistance `Ri(Darlington)`.',
    ],
    keyEquation: 'ie1 = (β1 + 1) · ib1 = ib2',
  },
  {
    id: 'q2',
    tabLabel: 'Q2 · Power Output',
    title: 'Output Transistor Q2 (Second Emitter Follower)',
    dcRole: [
      'Carries almost the entire DC emitter load current (`IE2 ≈ (β2 + 1) · IE1`) and handles output power dissipation.',
      'Both collectors (`C1` and `C2`) tie directly together to `+VCC` (forming a single composite Collector terminal).',
    ],
    acRole: [
      'Multiplies `Q1`’s emitter current `ib2` by `(β2 + 1)` to drive low-resistance loads (`RE ∥ RL`) cleanly.',
      'Provides very low output resistance `Ro(Darlington)` so output voltage tracks `vi` (`Av ≈ +1`, `0°` phase).',
    ],
    keyEquation: 'io = (β1 + 1)(β2 + 1) · ib1   |   β(Darlington) ≈ β1 · β2',
  },
  {
    id: 'link',
    tabLabel: 'E1 → B2 · Direct Link',
    title: 'Direct Emitter-to-Base Connection (Super-BJT Junction)',
    dcRole: [
      'Connects `Q1`’s emitter directly to `Q2`’s base with zero coupling capacitor—stacking two base-emitter drops in series.',
      'Requires **`VBE(total) = VBE1 + VBE2 ≈ 1.4 V`** (Silicon) to turn ON the Darlington pair.',
    ],
    acRole: [
      'Forces `ie1 = ib2`, locking the two transistors into a single 3-terminal composite **Super-BJT** (`B = B1`, `C = C1+C2`, `E = E2`).',
      'Trade-off: `Q1`’s leakage current `ICBO1` gets amplified by `β2`, and `Q1` turns OFF slowly unless a small bleeder resistor is added across `B2–E2`.',
    ],
    keyEquation: 'VBE(total) = VBE1 + VBE2 ≈ 1.4 V   |   VCE(sat) ≈ 0.9 V',
  },
  {
    id: 're',
    tabLabel: 'RE & Bias · Load',
    title: 'Emitter Load Resistor RE, Output RL & Bias Resistor RB',
    dcRole: [
      'Sets the DC emitter current `IE2 = (VB1 − 1.4 V) / RE` (using the double `1.4 V` drop!).',
      'Because `IB1` is tiny, `RB` can be very large (`100 kΩ – 1 MΩ`) or bootstrapped to preserve ultra-high `Ri`.',
    ],
    acRole: [
      'Effective AC emitter load `R\'E = RE ∥ RL` reflects to `Q1`’s base multiplied by **`(β1 + 1)(β2 + 1)`**.',
      'Output is taken from `Q2`’s emitter (`E2`) through `CC2`, giving non-inverting unity voltage gain (`Av ≈ +1`).',
    ],
    keyEquation: "Ri(Darlington) ≈ RB ∥ [(β1 + 1)(β2 + 1) · (RE ∥ RL)]",
  },
];

interface DerivStepInfo {
  step: DarlingtonDerivStep;
  shortTitle: string;
  heading: string;
  bullets: string[];
}

const DARLINGTON_DERIV_STEPS: DerivStepInfo[] = [
  {
    step: 1,
    shortTitle: '1. Full Circuit',
    heading: 'Start With the CC–CC Darlington Emitter Follower',
    bullets: [
      'Both collectors (`C1, C2`) connect to `+VCC`; `Q1`’s emitter connects directly to `Q2`’s base (`E1 = B2`).',
      'The input signal `vi` enters `Q1`’s base through `CC1`; the output `vo` leaves `Q2`’s emitter through `CC2` to load `RL`.',
      'DC turn-on requires two diode drops in series: `VBE(total) = VBE1 + VBE2 ≈ 1.4 V`.',
    ],
  },
  {
    step: 2,
    shortTitle: '2. Short Caps & +VCC',
    heading: 'Apply Midband AC Rules (Short CC1, CC2 & Ground +VCC)',
    bullets: [
      'At midband AC, `CC1` and `CC2` become short circuits and `+VCC` becomes AC ground.',
      'Both collectors (`C1` and `C2`) tie straight to AC ground—confirming both `Q1` and `Q2` operate as **Common-Collector (CC)** stages.',
      'Emitter resistor `RE` and load `RL` combine in parallel into `R\'E = RE ∥ RL`.',
    ],
  },
  {
    step: 3,
    shortTitle: '3. Resistance Reflection',
    heading: 'Reflect R\'E Across Q2, Then Across Q1',
    bullets: [
      'Looking into `Q2`’s base (`B2`), load `R\'E` is multiplied by `(β2 + 1)`: `Rib2 = (β2 + 1)(re2 + R\'E)`.',
      'Now `Rib2` acts as the emitter load of `Q1`! Looking into `Q1`’s base (`B1`), it multiplies **again** by `(β1 + 1)`.',
      'Result: `Rib1 = (β1 + 1)[re1 + (β2 + 1)(re2 + R\'E)] ≈ β1 · β2 · R\'E`—a massive input resistance!',
    ],
  },
  {
    step: 4,
    shortTitle: '4. Super-BJT Equations',
    heading: 'Final Composite Super-BJT Model & Key Symbolic Equations',
    bullets: [
      'The pair reduces to one 3-terminal Super-BJT with effective current gain **`β(Darlington) = β1·β2 + β1 + β2 ≈ β1·β2`**.',
      'Voltage gain stays just below `+1` (`0°` in-phase), while output resistance drops by `β1·β2` for effortless load driving.',
      'All symbolic Darlington equations derived from this model are summarized below.',
    ],
  },
];

/* ============================================================================
 * STEP 01: FULL-WIDTH PROJECTOR-CLEAR DARLINGTON PAIR SCHEMATIC SVG
 * ==========================================================================*/
const DarlingtonSchematicSvg: React.FC<{ activeBlock: DarlingtonBlockId }> = ({
  activeBlock,
}) => {
  const isQ1 = activeBlock === 'q1';
  const isQ2 = activeBlock === 'q2';
  const isLink = activeBlock === 'link';
  const isRe = activeBlock === 're';

  return (
    <svg
      viewBox="0 0 820 326"
      className="w-full h-auto block"
      role="img"
      aria-label="Darlington pair emitter-follower schematic showing input transistor Q1 feeding output transistor Q2 inside a composite Super-BJT outline with shared collector at +VCC and emitter load RE parallel RL"
    >
      {/* Composite Super-BJT Outer Frame */}
      <rect
        x="298"
        y="50"
        width="250"
        height="182"
        rx="14"
        fill="#f8fafc"
        stroke="#94a3b8"
        strokeWidth="1.8"
        strokeDasharray="6 4"
      />
      <text
        x="423"
        y="68"
        textAnchor="middle"
        fill="#475569"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        COMPOSITE SUPER-BJT ({renderSvgNotation('β(Darlington) ≈ β1·β2', 11.5)})
      </text>

      {/* Interactive Highlight Zones */}
      {isQ1 && (
        <rect
          x="308"
          y="80"
          width="112"
          height="112"
          rx="10"
          fill="#eef2ff"
          stroke="#4f46e5"
          strokeWidth="2.6"
        />
      )}
      {isQ2 && (
        <rect
          x="434"
          y="108"
          width="106"
          height="114"
          rx="10"
          fill="#ecfdf5"
          stroke="#059669"
          strokeWidth="2.6"
        />
      )}
      {isLink && (
        <rect
          x="364"
          y="150"
          width="100"
          height="64"
          rx="10"
          fill="#fffbeb"
          stroke="#d97706"
          strokeWidth="2.6"
        />
      )}
      {isRe && (
        <rect
          x="170"
          y="58"
          width="96"
          height="236"
          rx="10"
          fill="#fef2f2"
          fillOpacity="0.4"
          stroke="#e11d48"
          strokeWidth="2.2"
          strokeDasharray="5 4"
        />
      )}
      {isRe && (
        <rect
          x="466"
          y="222"
          width="274"
          height="80"
          rx="10"
          fill="#fef2f2"
          fillOpacity="0.4"
          stroke="#e11d48"
          strokeWidth="2.2"
          strokeDasharray="5 4"
        />
      )}

      {/* Top +VCC Rail */}
      <line x1="186" y1="24" x2="620" y2="24" stroke="#b91c1c" strokeWidth="3" />
      <text
        x="632"
        y="29"
        fill="#b91c1c"
        fontSize="14"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        +{renderSvgNotation('VCC', 14)}
      </text>

      {/* Bottom GND Rail */}
      <line x1="40" y1="304" x2="770" y2="304" stroke="#0f172a" strokeWidth="2.8" />
      <text
        x="778"
        y="309"
        fill="#334155"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        GND
      </text>

      {/* Input vi + CC1 */}
      <circle cx="66" cy="144" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
      <path
        d="M 56 144 Q 61 135 66 144 T 76 144"
        fill="none"
        stroke="#4f46e5"
        strokeWidth="2.2"
      />
      <line x1="66" y1="162" x2="66" y2="304" stroke="#334155" strokeWidth="2.2" />
      <text
        x="66"
        y="118"
        textAnchor="middle"
        fill="#4f46e5"
        fontSize="13.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('vi', 13.5)}
      </text>
      <line x1="84" y1="144" x2="128" y2="144" stroke="#4f46e5" strokeWidth="2.4" />
      <line x1="128" y1="128" x2="128" y2="160" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="140" y1="128" x2="140" y2="160" stroke="#0284c7" strokeWidth="3.2" />
      <text
        x="134"
        y="120"
        textAnchor="middle"
        fill="#0369a1"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('CC1', 12.5)}
      </text>
      <line x1="140" y1="144" x2="342" y2="144" stroke="#4f46e5" strokeWidth="2.6" />
      <text
        x="272"
        y="135"
        textAnchor="middle"
        fill="#4338ca"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('ib1', 12)} →
      </text>

      {/* High-Value Bias Divider R1, R2 at x=218 */}
      <line x1="218" y1="24" x2="218" y2="66" stroke="#0f172a" strokeWidth="2.2" />
      <rect x="208" y="66" width="20" height="48" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
      <text x="200" y="95" textAnchor="end" fill="#0f172a" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('R1', 13)}
      </text>
      <line x1="218" y1="114" x2="218" y2="190" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="218" cy="144" r="4.5" fill="#4f46e5" />
      <rect x="208" y="190" width="20" height="48" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
      <text x="200" y="219" textAnchor="end" fill="#0f172a" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('R2', 13)}
      </text>
      <line x1="218" y1="238" x2="218" y2="304" stroke="#0f172a" strokeWidth="2.2" />

      {/* Shared Collector Tie C1 = C2 -> +VCC */}
      <line x1="392" y1="24" x2="392" y2="122" stroke="#b91c1c" strokeWidth="2.4" />
      <line x1="508" y1="24" x2="508" y2="152" stroke="#b91c1c" strokeWidth="2.4" />
      <circle cx="392" cy="24" r="4" fill="#b91c1c" />
      <circle cx="508" cy="24" r="4" fill="#b91c1c" />
      <text x="450" y="42" textAnchor="middle" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Shared Collector ({renderSvgNotation('C1 = C2', 11.5)})
      </text>

      {/* TRANSISTOR Q1 (Input Driver) */}
      <circle
        cx="368"
        cy="144"
        r="24"
        fill="#ffffff"
        stroke={isQ1 ? '#4f46e5' : '#0f172a'}
        strokeWidth={isQ1 ? '2.8' : '2.2'}
      />
      <line x1="356" y1="130" x2="356" y2="158" stroke="#0f172a" strokeWidth="3.2" />
      <line x1="342" y1="144" x2="356" y2="144" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="356" y1="137" x2="392" y2="122" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="356" y1="151" x2="392" y2="166" stroke="#0f172a" strokeWidth="2.2" />
      {/* NPN Emitter Arrow Q1 */}
      <polygon points="382,159 390,165 379,166" fill="#0f172a" />
      <text x="336" y="114" textAnchor="middle" fill="#4338ca" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Q1', 13.5)} ({renderSvgNotation('β1', 13.5)})
      </text>

      {/* DIRECT LINK E1 -> B2 */}
      <line x1="392" y1="166" x2="392" y2="174" stroke="#d97706" strokeWidth="3" />
      <line x1="392" y1="174" x2="458" y2="174" stroke="#d97706" strokeWidth="3" />
      <polygon points="446,168 446,180 458,174" fill="#d97706" />
      <text x="415" y="198" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ie1 = ib2', 11.5)}
      </text>

      {/* TRANSISTOR Q2 (Output Power BJT) */}
      <circle
        cx="484"
        cy="174"
        r="24"
        fill="#ffffff"
        stroke={isQ2 ? '#059669' : '#0f172a'}
        strokeWidth={isQ2 ? '2.8' : '2.2'}
      />
      <line x1="472" y1="160" x2="472" y2="188" stroke="#0f172a" strokeWidth="3.2" />
      <line x1="458" y1="174" x2="472" y2="174" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="472" y1="167" x2="508" y2="152" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="472" y1="181" x2="508" y2="196" stroke="#0f172a" strokeWidth="2.2" />
      {/* NPN Emitter Arrow Q2 */}
      <polygon points="498,189 506,195 495,196" fill="#0f172a" />
      <text x="536" y="128" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Q2', 13.5)} ({renderSvgNotation('β2', 13.5)})
      </text>

      {/* Q2 Emitter -> RE & Output CC2 -> RL */}
      <line x1="508" y1="196" x2="508" y2="242" stroke="#059669" strokeWidth="2.6" />
      <circle cx="508" cy="236" r="4.5" fill="#059669" />
      <rect x="498" y="242" width="20" height="40" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
      <text x="490" y="267" textAnchor="end" fill="#0f172a" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RE', 13)}
      </text>
      <line x1="508" y1="282" x2="508" y2="304" stroke="#0f172a" strokeWidth="2.2" />

      {/* Output Wire E2 -> CC2 -> RL -> vo */}
      <line x1="508" y1="236" x2="610" y2="236" stroke="#059669" strokeWidth="2.6" />
      <line x1="610" y1="220" x2="610" y2="252" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="622" y1="220" x2="622" y2="252" stroke="#0284c7" strokeWidth="3.2" />
      <text x="616" y="212" textAnchor="middle" fill="#0369a1" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('CC2', 12.5)}
      </text>
      <line x1="622" y1="236" x2="732" y2="236" stroke="#059669" strokeWidth="2.6" />
      <circle cx="696" cy="236" r="4.5" fill="#059669" />
      <line x1="696" y1="236" x2="696" y2="246" stroke="#0f172a" strokeWidth="2.2" />
      <rect x="686" y="246" width="20" height="38" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
      <text x="714" y="270" fill="#0f172a" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RL', 13)}
      </text>
      <line x1="696" y1="284" x2="696" y2="304" stroke="#0f172a" strokeWidth="2.2" />

      <circle cx="738" cy="236" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.6" />
      <text x="752" y="241" fill="#047857" fontSize="14.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 14.5)}
      </text>

      {/* Double VBE Callout */}
      <text x="580" y="96" fill="#92400e" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Two Diode Drops in Series:
      </text>
      <text x="580" y="114" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('VBE(total) = VBE1 + VBE2 ≈ 1.4 V', 12.5)}
      </text>
    </svg>
  );
};

/* ============================================================================
 * STEP 02: 4-STEP VISUAL AC DERIVATION DIAGRAM (PROJECTOR-CLEAR)
 * ==========================================================================*/
const DarlingtonAcDerivationDiagram: React.FC<{ step: DarlingtonDerivStep }> = ({
  step,
}) => {
  if (step === 1) {
    return (
      <svg
        viewBox="0 0 820 265"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 1: Full Darlington pair emitter follower with Q1 driving Q2, shared collector at +VCC, and output at Q2 emitter"
      >
        {/* +VCC Supply Rail & Ground Bus */}
        <line x1="184" y1="22" x2="548" y2="22" stroke="#b91c1c" strokeWidth="3" />
        <text x="560" y="27" fill="#b91c1c" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('VCC', 13.5)} (DC)
        </text>
        <line x1="44" y1="244" x2="754" y2="244" stroke="#0f172a" strokeWidth="2.8" />
        <text x="762" y="248" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          GND
        </text>

        {/* Input Source vi -> CC1 -> Q1 Base (B1) */}
        <circle cx="72" cy="126" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="72" y="131" textAnchor="middle" fill="#4f46e5" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 13)}
        </text>
        <line x1="72" y1="142" x2="72" y2="244" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="72" cy="244" r="3.8" fill="#0f172a" />

        <line x1="88" y1="126" x2="132" y2="126" stroke="#4f46e5" strokeWidth="2.4" />
        <line x1="132" y1="112" x2="132" y2="140" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="143" y1="112" x2="143" y2="140" stroke="#0284c7" strokeWidth="3.2" />
        <text x="137.5" y="104" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1', 12)}
        </text>
        <line x1="143" y1="126" x2="348" y2="126" stroke="#4f46e5" strokeWidth="2.4" />

        {/* R1 / R2 Bias Divider */}
        <line x1="214" y1="22" x2="214" y2="52" stroke="#0f172a" strokeWidth="2" />
        <circle cx="214" cy="22" r="3.8" fill="#b91c1c" />
        <rect x="205" y="52" width="18" height="42" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="197" y="78" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R1', 12)}
        </text>
        <line x1="214" y1="94" x2="214" y2="158" stroke="#0f172a" strokeWidth="2" />
        <circle cx="214" cy="126" r="4.2" fill="#4f46e5" />
        <rect x="205" y="158" width="18" height="42" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="197" y="184" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2', 12)}
        </text>
        <line x1="214" y1="200" x2="214" y2="244" stroke="#0f172a" strokeWidth="2" />
        <circle cx="214" cy="244" r="3.8" fill="#0f172a" />

        {/* Shared Collector Wires (+VCC -> C1 and +VCC -> C2) */}
        <line x1="376" y1="22" x2="376" y2="111" stroke="#b91c1c" strokeWidth="2.4" />
        <circle cx="376" cy="22" r="3.8" fill="#b91c1c" />
        <line x1="496" y1="22" x2="496" y2="143" stroke="#b91c1c" strokeWidth="2.4" />
        <circle cx="496" cy="22" r="3.8" fill="#b91c1c" />
        <text x="436" y="40" textAnchor="middle" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C1 = C2', 11.5)}
        </text>
        <text x="384" y="74" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C1', 11.5)}
        </text>
        <text x="505" y="74" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C2', 11.5)}
        </text>

        {/* Direct Coupling Wire: Q1 Emitter (E1) -> Q2 Base (B2) */}
        <path
          d="M 376 141 L 376 158 L 468 158"
          fill="none"
          stroke="#d97706"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <text x="414" y="175" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E1 = B2', 11.5)}
        </text>

        {/* Q1 NPN BJT Symbol (center 360, 126, r=22) */}
        <circle cx="360" cy="126" r="22" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
        <line x1="338" y1="126" x2="348" y2="126" stroke="#4f46e5" strokeWidth="2.4" />
        <line x1="348" y1="114" x2="348" y2="138" stroke="#312e81" strokeWidth="3.4" />
        <line x1="348" y1="120" x2="376" y2="111" stroke="#312e81" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="348" y1="132" x2="376" y2="141" stroke="#312e81" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points="373,140 365,142 368,134" fill="#312e81" />
        <text x="332" y="99" textAnchor="middle" fill="#3730a3" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 13)}
        </text>
        <text x="316" y="118" textAnchor="middle" fill="#4f46e5" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('B1', 11.5)}
        </text>

        {/* Q2 NPN BJT Symbol (center 480, 158, r=22) */}
        <circle cx="480" cy="158" r="22" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
        <line x1="458" y1="158" x2="468" y2="158" stroke="#d97706" strokeWidth="2.6" />
        <line x1="468" y1="146" x2="468" y2="170" stroke="#065f46" strokeWidth="3.4" />
        <line x1="468" y1="152" x2="496" y2="143" stroke="#065f46" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="468" y1="164" x2="496" y2="173" stroke="#065f46" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points="493,172 485,174 488,166" fill="#065f46" />
        <text x="514" y="152" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 13)}
        </text>

        {/* Q2 Emitter (E2) -> RE -> GND & Output Tap -> CC2 -> RL -> vo */}
        <line x1="496" y1="173" x2="496" y2="198" stroke="#0f172a" strokeWidth="2.4" />
        <circle cx="496" cy="186" r="4.2" fill="#059669" />
        <text x="512" y="179" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E2', 11.5)}
        </text>
        <rect x="487" y="198" width="18" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="479" y="219" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 12)}
        </text>
        <line x1="496" y1="230" x2="496" y2="244" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="496" cy="244" r="3.8" fill="#0f172a" />

        <line x1="496" y1="186" x2="596" y2="186" stroke="#059669" strokeWidth="2.6" />
        <line x1="596" y1="172" x2="596" y2="200" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="607" y1="172" x2="607" y2="200" stroke="#0284c7" strokeWidth="3.2" />
        <text x="601.5" y="164" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2', 12)}
        </text>
        <line x1="607" y1="186" x2="734" y2="186" stroke="#059669" strokeWidth="2.6" />

        <circle cx="678" cy="186" r="4.2" fill="#059669" />
        <line x1="678" y1="186" x2="678" y2="198" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="669" y="198" width="18" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="695" y="219" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 12)}
        </text>
        <line x1="678" y1="230" x2="678" y2="244" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="678" cy="244" r="3.8" fill="#0f172a" />

        <circle cx="739" cy="186" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.6" />
        <text x="752" y="191" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 14)}
        </text>
      </svg>
    );
  }

  if (step === 2) {
    return (
      <svg
        viewBox="0 0 820 265"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 2: Midband AC equivalent after shorting CC1 and CC2 and grounding +VCC so both collectors tie to AC ground"
      >
        <rect x="18" y="10" width="784" height="28" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.5" />
        <text x="410" y="29" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC RULES:  {renderSvgNotation('CC1, CC2 = SHORT', 12.5)}   |   +{renderSvgNotation('VCC', 12.5)} = AC GND   ⇒   {renderSvgNotation('C1 = C2 = AC GND (CC–CC)', 12.5)}
        </text>

        <line x1="40" y1="238" x2="778" y2="238" stroke="#0f172a" strokeWidth="3" />
        <text x="772" y="257" textAnchor="end" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC GROUND (0 V)
        </text>

        {/* vi -> RB -> Q1 -> Q2 -> R'E */}
        <circle cx="72" cy="132" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="72" y="137" textAnchor="middle" fill="#4f46e5" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 13.5)}
        </text>
        <line x1="72" y1="150" x2="72" y2="238" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="72" cy="238" r="3.8" fill="#0f172a" />
        <line x1="90" y1="132" x2="294" y2="132" stroke="#4f46e5" strokeWidth="2.8" />

        {/* RB = R1 || R2 */}
        <circle cx="202" cy="132" r="4.5" fill="#0f172a" />
        <line x1="202" y1="132" x2="202" y2="160" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="168" y="160" width="68" height="46" rx="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
        <text x="202" y="188" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RB = R1∥R2', 11.5)}
        </text>
        <line x1="202" y1="206" x2="202" y2="238" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="202" cy="238" r="3.8" fill="#0f172a" />

        {/* Q1 (CC) */}
        <rect x="294" y="80" width="122" height="106" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <circle cx="294" cy="132" r="3.8" fill="#4f46e5" />
        <text x="355" y="106" textAnchor="middle" fill="#3730a3" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 13.5)} (CC)
        </text>
        <text x="355" y="128" textAnchor="middle" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          In: {renderSvgNotation('B1 (ib1)', 11.5)}
        </text>
        <text x="355" y="148" textAnchor="middle" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Collector: GND
        </text>
        <text x="355" y="168" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Out: {renderSvgNotation('E1', 11.5)}
        </text>
        <line x1="355" y1="186" x2="355" y2="238" stroke="#b91c1c" strokeWidth="2.4" />
        <circle cx="355" cy="186" r="3.5" fill="#b91c1c" />
        <circle cx="355" cy="238" r="3.8" fill="#b91c1c" />
        <text x="364" y="216" fill="#b91c1c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C1', 11)}
        </text>

        {/* E1 -> B2 */}
        <circle cx="416" cy="132" r="3.8" fill="#d97706" />
        <line x1="416" y1="132" x2="474" y2="132" stroke="#d97706" strokeWidth="3.2" />
        <polygon points="470,126 470,138 482,132" fill="#d97706" />
        <text x="448" y="120" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ie1 = ib2', 11.5)}
        </text>

        {/* Q2 (CC) */}
        <rect x="482" y="80" width="122" height="106" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
        <text x="543" y="106" textAnchor="middle" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 13.5)} (CC)
        </text>
        <text x="543" y="128" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          In: {renderSvgNotation('B2 (ib2)', 11.5)}
        </text>
        <text x="543" y="148" textAnchor="middle" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Collector: GND
        </text>
        <text x="543" y="168" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Out: {renderSvgNotation('E2 (vo)', 11.5)}
        </text>
        <line x1="543" y1="186" x2="543" y2="238" stroke="#b91c1c" strokeWidth="2.4" />
        <circle cx="543" cy="186" r="3.5" fill="#b91c1c" />
        <circle cx="543" cy="238" r="3.8" fill="#b91c1c" />
        <text x="552" y="216" fill="#b91c1c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C2', 11)}
        </text>

        {/* R'E = RE || RL */}
        <circle cx="604" cy="132" r="3.8" fill="#059669" />
        <line x1="604" y1="132" x2="743" y2="132" stroke="#059669" strokeWidth="2.8" />
        <circle cx="678" cy="132" r="4.5" fill="#059669" />
        <line x1="678" y1="132" x2="678" y2="160" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="642" y="160" width="72" height="46" rx="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
        <text x="678" y="180" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'E =", 12)}
        </text>
        <text x="678" y="198" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE∥RL', 11.5)}
        </text>
        <line x1="678" y1="206" x2="678" y2="238" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="678" cy="238" r="3.8" fill="#0f172a" />

        <circle cx="748" cy="132" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.6" />
        <text x="762" y="137" fill="#047857" fontSize="14.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 14.5)}
        </text>
      </svg>
    );
  }

  if (step === 3) {
    return (
      <svg
        viewBox="0 0 820 265"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 3: Double impedance reflection showing R prime E reflected across Q2 by beta2 plus 1 and across Q1 by beta1 plus 1"
      >
        {/* Step-by-Step Resistance Reflection Visual */}
        <rect x="20" y="14" width="780" height="30" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.5" />
        <text x="410" y="34" textAnchor="middle" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          DOUBLE IMPEDANCE REFLECTION RULE:  LOOKING INTO A BASE MULTIPLIES EMITTER RESISTANCE BY ({renderSvgNotation('β + 1', 12.5)})
        </text>

        {/* Rightmost: R'E at E2 */}
        <rect x="614" y="72" width="180" height="126" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
        <text x="704" y="100" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AT {renderSvgNotation('Q2', 13)} EMITTER ({renderSvgNotation('E2', 13)})
        </text>
        <rect x="634" y="114" width="140" height="36" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.8" />
        <text x="704" y="137" textAnchor="middle" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("re2 + R'E", 13.5)}
        </text>
        <text x="704" y="176" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Current = {renderSvgNotation('ie2', 11.5)}
        </text>

        {/* Reflection Arrow 1 (Right to Center) */}
        <line x1="614" y1="135" x2="536" y2="135" stroke="#059669" strokeWidth="3.2" />
        <polygon points="542,128 542,142 528,135" fill="#059669" />
        <text x="571" y="118" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          × ({renderSvgNotation('β2 + 1', 12)})
        </text>

        {/* Center: Reflected to B2 (= E1) */}
        <rect x="308" y="72" width="220" height="126" rx="12" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
        <text x="418" y="100" textAnchor="middle" fill="#92400e" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AT {renderSvgNotation('B2 = E1', 13)} NODE
        </text>
        <rect x="322" y="114" width="192" height="36" rx="6" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.8" />
        <text x="418" y="137" textAnchor="middle" fill="#b45309" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("Rib2 = (β2+1)(re2+R'E)", 12.5)}
        </text>
        <text x="418" y="176" textAnchor="middle" fill="#92400e" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Acts as {renderSvgNotation('Q1', 11.5)}’s Emitter Load!
        </text>

        {/* Reflection Arrow 2 (Center to Left) */}
        <line x1="308" y1="135" x2="230" y2="135" stroke="#4f46e5" strokeWidth="3.2" />
        <polygon points="236,128 236,142 222,135" fill="#4f46e5" />
        <text x="265" y="118" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          × ({renderSvgNotation('β1 + 1', 12)})
        </text>

        {/* Leftmost: Reflected to B1 (Input) */}
        <rect x="24" y="72" width="198" height="126" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.6" />
        <text x="123" y="100" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AT INPUT ({renderSvgNotation('B1', 13)})
        </text>
        <rect x="36" y="114" width="174" height="36" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.8" />
        <text x="123" y="137" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("Rib1 ≈ β1·β2·R'E", 13)}
        </text>
        <text x="123" y="176" textAnchor="middle" fill="#3730a3" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Ultra-High Input Res.!
        </text>

        {/* Reverse Reflection Note for Output Resistance Ro */}
        <rect x="24" y="214" width="770" height="36" rx="8" fill="#0f172a" />
        <text x="409" y="237" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          REVERSE DIRECTION ({renderSvgNotation('Ro', 12)}):  Source Resistance {renderSvgNotation('Rsig', 12)} Divides Twice → {renderSvgNotation('Rsig / [(β1+1)(β2+1)]', 12)} (Ultra-Low {renderSvgNotation('Ro', 12)}!)
        </text>
      </svg>
    );
  }

  // Step 4: Final Super-BJT Equivalent Model
  return (
    <svg
      viewBox="0 0 820 265"
      className="w-full h-auto block"
      role="img"
      aria-label="Step 4: Final composite Super-BJT Darlington model showing ultra-high input resistance, multiplied current gain beta1 times beta2, and unity voltage gain"
    >
      {/* Input Port */}
      <rect x="24" y="56" width="214" height="142" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.6" />
      <text x="131" y="84" textAnchor="middle" fill="#312e81" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        INPUT PORT ({renderSvgNotation('B1', 13.5)})
      </text>
      <text x="131" y="114" textAnchor="middle" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("Rib ≈ β1·β2·(RE∥RL)", 12.5)}
      </text>
      <rect x="44" y="130" width="174" height="32" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.8" />
      <text x="131" y="151" textAnchor="middle" fill="#3730a3" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Tiny {renderSvgNotation('ib1', 12.5)} Drawn
      </text>
      <text x="131" y="184" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Near-Zero Source Loading
      </text>

      {/* Arrow 1 */}
      <line x1="238" y1="127" x2="292" y2="127" stroke="#4f46e5" strokeWidth="3.2" />
      <polygon points="286,120 286,134 300,127" fill="#4f46e5" />

      {/* Composite Super-BJT Core */}
      <rect x="300" y="56" width="224" height="142" rx="12" fill="#fffbeb" stroke="#d97706" strokeWidth="2.6" />
      <text x="412" y="84" textAnchor="middle" fill="#92400e" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        DARLINGTON SUPER-BJT
      </text>
      <text x="412" y="112" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('β(Darlington) ≈ β1 · β2', 13)}
      </text>
      <rect x="320" y="128" width="184" height="32" rx="6" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.8" />
      <text x="412" y="149" textAnchor="middle" fill="#b45309" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('VBE(total) ≈ 1.4 V', 12.5)}
      </text>
      <text x="412" y="184" textAnchor="middle" fill="#92400e" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        2-Stage CC–CC Direct Couple
      </text>

      {/* Arrow 2 */}
      <line x1="524" y1="127" x2="578" y2="127" stroke="#059669" strokeWidth="3.2" />
      <polygon points="572,120 572,134 586,127" fill="#059669" />

      {/* Output Port */}
      <rect x="586" y="56" width="210" height="142" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2.6" />
      <text x="691" y="84" textAnchor="middle" fill="#065f46" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        OUTPUT PORT ({renderSvgNotation('E2', 13.5)})
      </text>
      <text x="691" y="114" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Av(Darlington) ≈ +1', 13)}
      </text>
      <rect x="606" y="130" width="170" height="32" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.8" />
      <text x="691" y="151" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Ultra-Low {renderSvgNotation('Ro', 12.5)}
      </text>
      <text x="691" y="184" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        In-Phase ({renderSvgNotation('0°', 11.5)}) Heavy Drive
      </text>

      {/* Bottom Takeaway Strip */}
      <rect x="24" y="216" width="772" height="34" rx="8" fill="#0f172a" />
      <text x="410" y="238" textAnchor="middle" fill="#f8fafc" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        SUMMARY:  Huge Current Gain ({renderSvgNotation('β1·β2', 12.5)})  +  Mega-Ohm {renderSvgNotation('Ri', 12.5)}  +  Ohm-Range {renderSvgNotation('Ro', 12.5)}  +  {renderSvgNotation('Av ≈ +1', 12.5)}
      </text>
    </svg>
  );
};

/* ============================================================================
 * MAIN TOPIC 1.8 COMPONENT: DARLINGTON PAIR
 * ==========================================================================*/
export const Topic8DarlingtonPair: React.FC<Topic8DarlingtonPairProps> = ({
  onAskTutor,
}) => {
  const [activeBlock, setActiveBlock] = useState<DarlingtonBlockId>('q1');
  const [acDerivStep, setAcDerivStep] = useState<DarlingtonDerivStep | 'lab'>(1);

  // Step 03 Interactive Lab State (Single Emitter Follower vs. Darlington Buffer)
  const [beta1, setBeta1] = useState<number>(100);
  const [beta2, setBeta2] = useState<number>(100);
  const [rsigKohm, setRsigKohm] = useState<number>(25);
  const [rEPrimeOhm, setREPrimeOhm] = useState<number>(100);

  const selectedBlockSpec =
    DARLINGTON_BLOCKS.find((b) => b.id === activeBlock) ?? DARLINGTON_BLOCKS[0];

  const lab = useMemo(() => {
    // Fixed output emitter bias IE2 = 10 mA => re2 = 25 mV / 10 mA = 2.5 Ohm
    const ie2Ma = 10;
    const re2Ohm = 25 / ie2Ma; // 2.5 Ohm
    const ie1Ma = ie2Ma / (beta2 + 1);
    const re1Ohm = 25 / ie1Ma; // (beta2 + 1) * re2

    // Effective current gains
    const betaSingle = beta2;
    const betaDarlington = beta1 * beta2 + beta1 + beta2;

    // Input resistances looking into the base (ignoring RB to compare intrinsic transistor buffering)
    const ribSingleOhm = (beta2 + 1) * (re2Ohm + rEPrimeOhm);
    const ribDarlingtonOhm =
      (beta1 + 1) * (re1Ohm + (beta2 + 1) * (re2Ohm + rEPrimeOhm));

    // Overall loaded voltage gain vo / vs
    const rsigOhm = rsigKohm * 1000;
    const avSingle =
      (ribSingleOhm / (rsigOhm + ribSingleOhm)) * (rEPrimeOhm / (re2Ohm + rEPrimeOhm));

    const rStage1EmitterLoad = (beta2 + 1) * (re2Ohm + rEPrimeOhm);
    const avDarlington =
      (ribDarlingtonOhm / (rsigOhm + ribDarlingtonOhm)) *
      (rStage1EmitterLoad / (re1Ohm + rStage1EmitterLoad)) *
      (rEPrimeOhm / (re2Ohm + rEPrimeOhm));

    // Output resistances looking back into emitter
    const roSingleOhm = re2Ohm + rsigOhm / (beta2 + 1);
    const roDarlingtonOhm =
      re2Ohm + (re1Ohm + rsigOhm / (beta1 + 1)) / (beta2 + 1);

    // Required base current to deliver 10 mA emitter current (in µA)
    const ibSingleUa = (ie2Ma * 1000) / (beta2 + 1);
    const ibDarlingtonUa = (ie2Ma * 1000) / ((beta1 + 1) * (beta2 + 1));

    return {
      betaSingle,
      betaDarlington,
      ribSingleOhm,
      ribDarlingtonOhm,
      avSingle,
      avDarlington,
      roSingleOhm,
      roDarlingtonOhm,
      ibSingleUa,
      ibDarlingtonUa,
      ie1Ua: ie1Ma * 1000,
    };
  }, [beta1, beta2, rsigKohm, rEPrimeOhm]);

  const formatResistance = (ohms: number) => {
    if (ohms >= 1e6) return `${(ohms / 1e6).toFixed(2)} MΩ`;
    if (ohms >= 1e3) return `${(ohms / 1e3).toFixed(1)} kΩ`;
    return `${ohms.toFixed(1)} Ω`;
  };

  const applyPreset = (preset: 'audio' | 'sensor' | 'power') => {
    if (preset === 'audio') {
      setBeta1(100);
      setBeta2(100);
      setRsigKohm(25);
      setREPrimeOhm(100);
    } else if (preset === 'sensor') {
      setBeta1(150);
      setBeta2(120);
      setRsigKohm(80);
      setREPrimeOhm(200);
    } else {
      setBeta1(120);
      setBeta2(60);
      setRsigKohm(10);
      setREPrimeOhm(16);
    }
  };

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102a4c] tracking-tight">
            1.8 Darlington Pair (CC–CC Composite Amplifier)
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            Directly couple two BJTs (<MathFormula formula="Q1" /> and <MathFormula formula="Q2" />) so their current gains multiply (<MathFormula formula="β(Darlington) ≈ β1 · β2" />), creating a high-impedance, low-output-resistance buffer capable of driving heavy loads with microamp base current.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Walk me step-by-step through how a Darlington Pair multiplies current gain to β1·β2, increases input resistance Ri, and why its turn-on voltage VBE(total) is 1.4 V.'
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] hover:bg-[#e1ebf7] rounded transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
        >
          ECA Help
        </button>
      </div>

      {/* ==================== OVERVIEW ==================== */}
      <section className="bg-white rounded border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            Overview: Darlington Composite Transistor
          </h3>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-snug">
              <li>
                A <strong>Darlington Pair</strong> wires two BJTs together directly: <strong><MathFormula formula="Q1" />’s emitter feeds <MathFormula formula="Q2" />’s base</strong>, and both collectors tie together.
              </li>
              <li>
                Externally it acts like <strong>one single 3-terminal BJT</strong> with multiplied current gain <MathFormula formula="β(Darlington) ≈ β1 · β2" /> (e.g., <MathFormula formula="100 × 100 = 10,000" />).
              </li>
              <li>
                Used whenever a weak, high-impedance source must drive a heavy, low-impedance load (audio power drivers, sensor buffers, motor/relay switches) without collapsing the input signal.
              </li>
            </ul>

            {/* Current Multiplication Flow Strip */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                Tiny <MathFormula formula="ib1" />
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-900">
                <MathFormula formula="Q1" /> (× <MathFormula formula="β1" />)
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-mono text-xs">
                <MathFormula formula="ie1 = ib2" />
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900">
                <MathFormula formula="Q2" /> (× <MathFormula formula="β2" />)
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-800">
                Output <MathFormula formula="io ≈ β1·β2·ib1" />
              </span>
            </div>
          </div>

          {/* Right: Bridge Comparison (Cascode Amplifier -> Darlington Pair) */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-700 uppercase">
              Cascode Amplifier (CE–CB) → Darlington Pair (CC–CC)
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-snug">
              <li>
                <strong>Pair Type:</strong> Cascode pairs <strong>CE + CB</strong>; Darlington pairs <strong>CC + CC</strong>.
              </li>
              <li>
                <strong>Primary Job:</strong> Cascode delivers <em>wideband voltage gain</em>; Darlington delivers <em>massive current gain &amp; buffering</em>.
              </li>
              <li>
                <strong>Impedances:</strong> Cascode boosts <MathFormula formula="Ro" />; Darlington boosts <MathFormula formula="Ri" /> and slashes <MathFormula formula="Ro" />.
              </li>
              <li>
                <strong>DC Turn-On:</strong> Darlington requires <MathFormula formula="VBE(total) ≈ 1.4 V" /> (two <MathFormula formula="VBE" /> drops).
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 01: DARLINGTON PAIR SCHEMATIC & INTERACTIVE BLOCK INSPECTOR
       * ==================================================================*/}
      <section
        id="t18-step1"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            1. Circuit Diagram: Darlington Pair Architecture and Component Roles
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Select any block directly below the schematic to highlight it on the circuit and review its DC and AC behavior.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Full-Width Projector-Clear Schematic */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <DarlingtonSchematicSvg activeBlock={activeBlock} />
            </div>
          </div>

          {/* Interactive Block Tabs Directly Below Schematic */}
          <div className="space-y-3">
            <div
              className="grid grid-cols-2 lg:grid-cols-4 gap-2"
              role="tablist"
              aria-label="Inspect Darlington Pair circuit blocks"
            >
              {DARLINGTON_BLOCKS.map((block) => {
                const active = activeBlock === block.id;
                return (
                  <button
                    key={block.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveBlock(block.id)}
                    className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                    }`}
                  >
                    {block.tabLabel}
                  </button>
                );
              })}
            </div>

            {/* Active Block Inspector Card */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/25 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-bold text-slate-900">
                  {formatProseNotation(selectedBlockSpec.title, 't8-bt')}
                </h4>
                <MathFormula
                  formula={selectedBlockSpec.keyEquation}
                  className="text-xs sm:text-sm font-bold text-indigo-800"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-amber-800 uppercase">
                    DC Biasing Role
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-snug">
                    {selectedBlockSpec.dcRole.map((pt) => (
                      <li key={pt}>
                        <RichMathText text={pt} inline />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-indigo-800 uppercase">
                    AC Signal Role
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-snug">
                    {selectedBlockSpec.acRole.map((pt) => (
                      <li key={pt}>
                        <RichMathText text={pt} inline />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Golden Takeaways */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-indigo-800 inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                STRENGTH 1 · MULTIPLIED β
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  Exact gain: <MathFormula formula="β(Darlington) = β1·β2 + β1 + β2" />.
                </li>
                <li>
                  Easily reaches <MathFormula formula="5,000 – 25,000" /> in one package.
                </li>
                <li>
                  Microamps at <MathFormula formula="B1" /> control amperes at <MathFormula formula="E2" />.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-emerald-800 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                STRENGTH 2 · ULTRA-HIGH Ri
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  Emitter load reflects twice: <MathFormula formula="Rib ≈ β1·β2·(RE ∥ RL)" />.
                </li>
                <li>
                  Prevents loading down high-impedance sensors or CE gain stages.
                </li>
                <li>
                  Simultaneously delivers very low <MathFormula formula="Ro" /> to heavy loads.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-amber-800 inline-flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                LIMITATIONS · 1.4 V &amp; LEAKAGE
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  Double turn-on drop: <MathFormula formula="VBE(total) ≈ 1.4 V" /> &amp; higher <MathFormula formula="VCE(sat) ≈ 0.9 V" />.
                </li>
                <li>
                  Leakage <MathFormula formula="ICBO1" /> is amplified by <MathFormula formula="β2" />.
                </li>
                <li>
                  Slower turn-off unless a <MathFormula formula="B2–E2" /> bleeder resistor is added.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: 4-STEP AC EQUIVALENT CIRCUIT & SYMBOLIC DERIVATION
       * ==================================================================*/}
      <section
        id="t18-step2"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Small-Signal AC Model and Derivations
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Follow the 4 visual steps from the full circuit through double impedance reflection to the clean symbolic Super-BJT equations, or switch to the{' '}
            <strong className="font-semibold text-slate-800">Laboratory Exercise</strong> tab.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                {acDerivStep === 'lab' ? (
                  <>
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    LABORATORY EXERCISE · SINGLE EMITTER FOLLOWER VS. DARLINGTON PAIR
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {acDerivStep} OF 4 · {DARLINGTON_DERIV_STEPS[acDerivStep - 1].shortTitle.toUpperCase()}
                  </>
                )}
              </div>
              {acDerivStep !== 'lab' && (
                <button
                  type="button"
                  onClick={() =>
                    setAcDerivStep((prev) =>
                      prev === 'lab' || prev === 4 ? 1 : ((prev + 1) as DarlingtonDerivStep)
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {acDerivStep === 4 ? 'Replay 1 → 4' : `Next Step (${acDerivStep + 1}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 5-Tab Switcher (4 AC Model Steps + Laboratory Exercise) */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="Derive Darlington AC model step by step or open Laboratory Exercise"
            >
              {DARLINGTON_DERIV_STEPS.map((item) => {
                const isActive = acDerivStep === item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setAcDerivStep(item.step)}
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
                aria-selected={acDerivStep === 'lab'}
                onClick={() => setAcDerivStep('lab')}
                className={`col-span-2 sm:col-span-1 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center inline-flex items-center justify-center gap-1.5 ${
                  acDerivStep === 'lab'
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                Laboratory Exercise
              </button>
            </div>

            {acDerivStep !== 'lab' ? (
              <>
                {/* Full-Width Projector-Clear Diagram */}
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <DarlingtonAcDerivationDiagram step={acDerivStep} />
                  </div>
                </div>

                {/* Active Step's Matching Derivation Card */}
            {DARLINGTON_DERIV_STEPS.filter((item) => item.step === acDerivStep).map(
              (item) => (
                <div
                  key={item.step}
                  className="rounded-xl bg-white border border-indigo-200 p-4 space-y-3"
                >
                  <div className="text-sm sm:text-base font-bold text-slate-900">
                    Step {item.step} Derivation — {formatProseNotation(item.heading, `t8-h-${item.step}`)}
                  </div>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800 leading-snug">
                    {item.bullets.map((pt) => (
                      <li key={pt}>
                        <RichMathText text={pt} inline />
                      </li>
                    ))}
                  </ul>

                  {/* Step 4: Dedicated Per-Parameter Derivations (Topic 1.5 AC Analysis Style) */}
                  {acDerivStep === 4 && (
                    <div className="pt-3 border-t border-slate-200 space-y-4">
                      {/* Derivation 1: Composite Current Gain */}
                      <DerivationBoard
                        heading="1. Composite Current Gain Derivation — β(Darlington)"
                        subtitle="Deriving overall current gain of the tied-collector Q1–Q2 Super-BJT pair"
                        steps={[
                          {
                            label: 'Definition of composite current gain',
                            equation: (
                              <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                <Eq expr="βD = " />
                                <Frac num={<Eq expr="ic(total)" />} den={<Eq expr="ib1" />} />
                                <Eq expr=" = " />
                                <Frac num={<Eq expr="ic1 + ic2" />} den={<Eq expr="ib1" />} />
                              </span>
                            ),
                            supportTitle: 'Tied collector nodes',
                            supportNote: 'Collectors of Q1 and Q2 share the same node, so their currents add.',
                          },
                          {
                            label: 'Express Q2 base current using Q1 emitter current',
                            equation: <Eq expr="ib2 = ie1 = (β1 + 1)·ib1" />,
                            supportTitle: 'Direct emitter-to-base coupling',
                            supportNote: 'All of Q1’s emitter current flows straight into Q2’s base.',
                          },
                          {
                            label: 'Substitute ic1 and ic2 into βD',
                            equation: (
                              <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                <Eq expr="βD = " />
                                <Frac num={<Eq expr="β1·ib1 + β2·(β1 + 1)·ib1" />} den={<Eq expr="ib1" />} />
                              </span>
                            ),
                            supportTitle: 'Transistor current laws',
                            supportEquations: [
                              <Eq key="a" expr="ic1 = β1·ib1   ,   ic2 = β2·ib2" />,
                            ],
                          },
                          {
                            label: 'Cancel ib1 and expand',
                            equation: <Eq expr="βD = β1 + β2·β1 + β2 = β1·β2 + β1 + β2" />,
                            supportTitle: 'High-β approximation',
                            supportNote: 'Since β1·β2 ≫ β1 + β2, the product term dominates.',
                          },
                        ]}
                        finalExpression={
                          <EqBox variant="final">
                            <Eq expr="β(Darlington) = β1·β2 + β1 + β2 ≈ β1·β2" />
                          </EqBox>
                        }
                        physicalInterpretation={
                          <p>
                            A tiny base current <MathFormula formula="ib1" /> is amplified first by <MathFormula formula="Q1" /> and then again by <MathFormula formula="Q2" />. Two standard BJTs with <MathFormula formula="β = 100" /> behave like a single Super-BJT with <MathFormula formula="βD ≈ 10,000" />, at the cost of a doubled DC turn-on voltage <MathFormula formula="VBE(total) = VBE1 + VBE2 ≈ 1.4 V" />.
                          </p>
                        }
                      />

                      {/* Derivation 2: Input Resistance */}
                      <DerivationBoard
                        heading="2. Input Resistance Derivation — Rib and Ri(Darlington)"
                        subtitle="Reflecting the emitter load R'E = RE ∥ RL sequentially through Q2 and Q1"
                        steps={[
                          {
                            label: 'Input resistance looking into Q2 base (B2)',
                            equation: <Eq expr="Rib2 = rπ2 + (β2 + 1)·R'E" />,
                            supportTitle: 'Single emitter reflection',
                            supportEquations: [
                              <Eq key="a" expr="R'E = RE ∥ RL" />,
                              <Eq key="b" expr="rπ2 = (β2 + 1)·re2" />,
                            ],
                          },
                          {
                            label: 'Factor (β2 + 1) inside Q2',
                            equation: <Eq expr="Rib2 = (β2 + 1)·(re2 + R'E)" />,
                            supportTitle: 'Emitter-side form',
                            supportNote: 'Rib2 acts as the effective emitter load on Q1.',
                          },
                          {
                            label: 'Reflect Rib2 through Q1 to Base 1 (B1)',
                            equation: <Eq expr="Rib = rπ1 + (β1 + 1)·Rib2" />,
                            supportTitle: 'KVL around Q1 input loop',
                            supportEquations: [<Eq key="a" expr="vi = ib1·rπ1 + ie1·Rib2" />],
                          },
                          {
                            label: 'Substitute Rib2 and simplify for high β',
                            equation: (
                              <Eq expr="Rib = rπ1 + (β1 + 1)(β2 + 1)·(re2 + R'E) ≈ β1·β2·R'E" />
                            ),
                            supportTitle: 'Double β multiplication',
                            supportNote: "Valid when R'E ≫ re2 and rπ1 is small compared to the reflected term.",
                          },
                          {
                            label: 'Include bias resistor RB in parallel',
                            equation: <Eq expr="Ri(Darlington) = RB ∥ Rib" />,
                            supportTitle: 'Total amplifier input port',
                            supportNote: 'Often RB sets the practical upper limit on Ri.',
                          },
                        ]}
                        finalExpression={
                          <>
                            <EqBox variant="final">
                              <Eq expr="Rib ≈ (β1 + 1)(β2 + 1)·(re2 + R'E) ≈ β1·β2·R'E" />
                            </EqBox>
                            <EqBox variant="final">
                              <Eq expr="Ri = RB ∥ Rib" />
                            </EqBox>
                          </>
                        }
                        physicalInterpretation={
                          <p>
                            Because the load <MathFormula formula="R'E" /> is reflected across two base–emitter junctions in series, it scales up by roughly <MathFormula formula="β^2" /> instead of <MathFormula formula="β" />. This prevents the amplifier from loading high-impedance signal sources.
                          </p>
                        }
                      />

                      {/* Derivation 3: Midband Voltage Gain */}
                      <DerivationBoard
                        heading="3. Midband Voltage Gain Derivation — Av(Darlington)"
                        subtitle="Voltage divider from Base 1 (vi) through both base–emitter junctions to R'E (vo)"
                        steps={[
                          {
                            label: 'Apply KVL from Q1 base to AC ground',
                            equation: <Eq expr="vi = ie1·re1 + ie2·re2 + ie2·R'E" />,
                            supportTitle: 'Two junctions in series',
                            supportEquations: [<Eq key="a" expr="vo = ie2·R'E" />],
                            supportNote: 'vbe1 = ie1·re1 and vbe2 = ie2·re2.',
                          },
                          {
                            label: 'Relate re1 and re2 via bias currents',
                            equation: (
                              <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                <Eq expr="IE1 = " />
                                <Frac num={<Eq expr="IE2" />} den={<Eq expr="β2 + 1" />} />
                                <Eq expr="  ⇒  re1 = (β2 + 1)·re2" />
                              </span>
                            ),
                            supportTitle: 'Key Darlington identity',
                            supportNote: 'Since ie1 = ie2/(β2+1), the drop ie1·re1 equals ie2·re2!',
                          },
                          {
                            label: 'Substitute ie1·re1 = ie2·re2 into vi',
                            equation: <Eq expr="vi = ie2·(re2 + re2 + R'E) = ie2·(2·re2 + R'E)" />,
                            supportTitle: 'Equal AC junction drops',
                            supportNote: 'Both transistors share identical AC small-signal voltage drop ie2·re2.',
                          },
                          {
                            label: 'Take ratio vo / vi',
                            equation: (
                              <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                <Eq expr="Av = " />
                                <Frac num={<Eq expr="vo" />} den={<Eq expr="vi" />} />
                                <Eq expr=" = " />
                                <Frac num={<Eq expr="ie2·R'E" />} den={<Eq expr="ie2·(2·re2 + R'E)" />} />
                                <Eq expr=" = " />
                                <Frac num={<Eq expr="R'E" />} den={<Eq expr="2·re2 + R'E" />} />
                              </span>
                            ),
                            supportTitle: 'Non-inverting unity follower',
                            supportNote: "When R'E ≫ 2·re2, Av approaches +1 (0° phase shift).",
                          },
                        ]}
                        finalExpression={
                          <EqBox variant="final">
                            <span className="inline-flex items-center">
                              <Eq expr="Av(Darlington) = " />
                              <Frac num={<Eq expr="R'E" />} den={<Eq expr="2·re2 + R'E" />} />
                              <Eq expr=" ≈ +1  (0°)" />
                            </span>
                          </EqBox>
                        }
                        physicalInterpretation={
                          <p>
                            A Darlington follower sacrifices a slightly higher internal drop (<MathFormula formula="2·re2" /> instead of <MathFormula formula="re" />) to achieve massive current gain and input impedance. Its voltage gain remains just below <MathFormula formula="+1" /> with zero phase inversion.
                          </p>
                        }
                      />

                      {/* Derivation 4: Output Resistance */}
                      <DerivationBoard
                        heading="4. Output Resistance Derivation — Rout(Darlington)"
                        subtitle="Reflecting source resistance Rsig downward through Q1 and Q2 to the output emitter E2"
                        steps={[
                          {
                            label: 'Resistance seen looking back into Q1 emitter (E1)',
                            equation: (
                              <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                <Eq expr="Ro1 = re1 + " />
                                <Frac num={<Eq expr="Rsig ∥ RB" />} den={<Eq expr="β1 + 1" />} />
                              </span>
                            ),
                            supportTitle: 'Impedance steps DOWN going base→emitter',
                            supportNote: 'Set vs = 0 so Rsig ∥ RB appears in series with Q1 base.',
                          },
                          {
                            label: 'Reflect Ro1 downward through Q2 to Emitter 2 (E2)',
                            equation: (
                              <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                <Eq expr="Ro(Q2) = re2 + " />
                                <Frac num={<Eq expr="Ro1" />} den={<Eq expr="β2 + 1" />} />
                                <Eq expr=" = re2 + " />
                                <Frac
                                  num={<Eq expr="re1 + Rsig/(β1 + 1)" />}
                                  den={<Eq expr="β2 + 1" />}
                                />
                              </span>
                            ),
                            supportTitle: 'Double division by (β+1)',
                            supportEquations: [<Eq key="a" expr="Assumes RB ≫ Rsig; substitute re1/(β2+1) = re2" />],
                            supportNote: 'With RE in parallel, total output resistance is RE ∥ Ro(Q2) ≈ 2·re2 + Rsig/(β1·β2).',
                          },
                        ]}
                        finalExpression={
                          <EqBox variant="final">
                            <span className="inline-flex items-center">
                              <Eq expr="Rout(Darlington) ≈ re2 + " />
                              <Frac
                                num={<Eq expr="re1 + Rsig/(β1 + 1)" />}
                                den={<Eq expr="β2 + 1" />}
                              />
                            </span>
                          </EqBox>
                        }
                        physicalInterpretation={
                          <p>
                            Going from input to output divides <MathFormula formula="Rsig" /> by roughly <MathFormula formula="β1·β2" />, turning even a large source resistance into a very low output impedance capable of driving heavy low-resistance loads.
                          </p>
                        }
                      />

                      {/* Quick Formula Summary */}
                      <div className="space-y-2 pt-1">
                        <div className="text-sm font-bold text-slate-900">
                          Quick Formula Summary (Derived Above)
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs sm:text-sm">
                          <div className="rounded-lg bg-amber-50/70 border border-amber-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-amber-900">1. Composite Current Gain:</span>
                            <MathFormula formula="β(Darlington) = β1·β2 + β1 + β2 ≈ β1·β2" className="font-bold text-amber-950" />
                          </div>
                          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-slate-800">2. DC Turn-On Voltage:</span>
                            <MathFormula formula="VBE(total) = VBE1 + VBE2 ≈ 1.4 V" className="font-bold text-slate-900" />
                          </div>
                          <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-indigo-900">3. Base Input Resistance:</span>
                            <MathFormula formula="Rib ≈ (β1 + 1)(β2 + 1) · (re2 + R'E) ≈ β1·β2·R'E" className="font-bold text-indigo-950" />
                          </div>
                          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-slate-800">4. Overall Input Resistance:</span>
                            <MathFormula formula="Ri(Darlington) = RB ∥ Rib" className="font-bold text-slate-900" />
                          </div>
                          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-emerald-900">5. Midband Voltage Gain:</span>
                            <MathFormula formula="Av(Darlington) = R'E / (2·re2 + R'E) ≈ +1  (0°)" className="font-bold text-emerald-950" />
                          </div>
                          <div className="rounded-lg bg-sky-50/70 border border-sky-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-sky-900">6. Output Resistance:</span>
                            <MathFormula formula="Rout(Darlington) ≈ re2 + [re1 + Rsig/(β1+1)] / (β2+1)" className="font-bold text-sky-950" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            )}
              </>
            ) : (
              <div
                id="t18-step3"
                className="rounded-xl bg-white border border-slate-200 overflow-hidden scroll-mt-20"
              >
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: Single Emitter Follower vs. Darlington Pair
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Adjust source resistance <MathFormula formula="Rsig" /> or load resistance <MathFormula formula="R'E" /> below to compare voltage transfer of a Single Emitter Follower and a Darlington Pair.
                  </p>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
          {/* 4-Card KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="rounded-xl bg-amber-50/60 border border-amber-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-amber-800 uppercase">
                Current Gain <MathFormula formula="βeff" className="normal-case text-amber-800" />
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-amber-950 tabular-nums">
                {lab.betaSingle} → {lab.betaDarlington.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono text-amber-800">
                {(lab.betaDarlington / lab.betaSingle).toFixed(0)}× stronger drive
              </div>
            </div>

            <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-indigo-800 uppercase">
                Input Resistance <MathFormula formula="Rib" className="normal-case text-indigo-800" />
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-indigo-950 tabular-nums">
                {formatResistance(lab.ribSingleOhm)} → {formatResistance(lab.ribDarlingtonOhm)}
              </div>
              <div className="text-[11px] font-mono text-indigo-700">
                {(lab.ribDarlingtonOhm / lab.ribSingleOhm).toFixed(0)}× higher <MathFormula formula="Rib" className="text-indigo-700" />
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-emerald-800 uppercase">
                Delivered Signal (<MathFormula formula="vo / vs" className="normal-case text-emerald-800" />)
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-emerald-950 tabular-nums">
                {(lab.avSingle * 100).toFixed(0)}% → {(lab.avDarlington * 100).toFixed(1)}%
              </div>
              <div className="text-[11px] font-mono text-emerald-800">
                Single CC vs. Darlington
              </div>
            </div>

            <div className="rounded-xl bg-sky-50/60 border border-sky-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-sky-800 uppercase">
                Output Resistance <MathFormula formula="Ro" className="normal-case text-sky-800" />
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-sky-950 tabular-nums">
                {formatResistance(lab.roSingleOhm)} → {formatResistance(lab.roDarlingtonOhm)}
              </div>
              <div className="text-[11px] font-mono text-sky-700">
                {(lab.roSingleOhm / Math.max(0.1, lab.roDarlingtonOhm)).toFixed(1)}× lower <MathFormula formula="Ro" className="text-sky-700" />
              </div>
            </div>
          </div>

          {/* Live Voltage Transfer & Current Cascade Visualizer SVG */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-600" />
                SIGNAL PRESERVATION &amp; CURRENT MULTIPLICATION (FOR 10 mA LOAD DRIVE)
              </span>
              <span className="font-mono text-indigo-700 font-semibold tabular-nums">
                Base Drive Needed: {lab.ibDarlingtonUa.toFixed(2)} µA (vs. {lab.ibSingleUa.toFixed(1)} µA Single CC)
              </span>
            </div>

            <svg
              viewBox="0 0 680 212"
              className="w-full max-h-[250px] h-auto block mx-auto"
              role="img"
              aria-label="Live comparison bars showing delivered output voltage percentage for Source, Single Emitter Follower, and Darlington Pair alongside the current multiplication cascade"
            >
              {/* Left Zone: Voltage Transfer Bars */}
              <text x="20" y="24" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                LOADED VOLTAGE TRANSFER ({renderSvgNotation('vo / vs', 11.5)})
              </text>

              {/* Bar 1: Source Reference (100%) */}
              <text x="20" y="56" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Open-Circuit {renderSvgNotation('vs', 11)}
              </text>
              <rect x="160" y="42" width="240" height="20" rx="5" fill="#e2e8f0" />
              <rect x="160" y="42" width="240" height="20" rx="5" fill="#64748b" />
              <text x="410" y="57" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                100%
              </text>

              {/* Bar 2: Single Emitter Follower */}
              <text x="20" y="96" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Single CC ({renderSvgNotation('Q2', 11)})
              </text>
              <rect x="160" y="82" width="240" height="22" rx="5" fill="#ffe4e6" />
              <rect
                x="160"
                y="82"
                width={Math.max(4, lab.avSingle * 240)}
                height="22"
                rx="5"
                fill="#e11d48"
              />
              <text x="410" y="97" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {(lab.avSingle * 100).toFixed(1)}%
              </text>

              {/* Bar 3: Darlington Pair */}
              <text x="20" y="138" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Darlington ({renderSvgNotation('Q1+Q2', 11)})
              </text>
              <rect x="160" y="124" width="240" height="22" rx="5" fill="#d1fae5" />
              <rect
                x="160"
                y="124"
                width={Math.max(4, lab.avDarlington * 240)}
                height="22"
                rx="5"
                fill="#059669"
              />
              <text x="410" y="139" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {(lab.avDarlington * 100).toFixed(1)}%
              </text>

              {/* Divider */}
              <line x1="468" y1="14" x2="468" y2="196" stroke="#cbd5e1" strokeWidth="1.4" strokeDasharray="4 4" />

              {/* Right Zone: Current Multiplication Cascade (for 10 mA Load) */}
              <text x="486" y="24" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                CURRENT CASCADE (10 mA LOAD)
              </text>

              {/* Stage 1 box: ib1 */}
              <rect x="486" y="38" width="174" height="38" rx="8" fill="#eef2ff" stroke="#818cf8" strokeWidth="1.6" />
              <text x="498" y="54" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                INPUT BASE ({renderSvgNotation('ib1', 10)})
              </text>
              <text x="498" y="70" fill="#1e1b4b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {lab.ibDarlingtonUa.toFixed(2)} µA
              </text>

              <line x1="573" y1="76" x2="573" y2="94" stroke="#4f46e5" strokeWidth="2.2" />
              <polygon points="568,89 578,89 573,96" fill="#4f46e5" />
              <text x="582" y="89" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                × ({beta1 + 1})
              </text>

              {/* Stage 2 box: ie1 = ib2 */}
              <rect x="486" y="96" width="174" height="38" rx="8" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.6" />
              <text x="498" y="112" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                MIDDLE ({renderSvgNotation('ie1 = ib2', 10)})
              </text>
              <text x="498" y="128" fill="#78350f" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {lab.ie1Ua.toFixed(1)} µA
              </text>

              <line x1="573" y1="134" x2="573" y2="152" stroke="#059669" strokeWidth="2.2" />
              <polygon points="568,147 578,147 573,154" fill="#059669" />
              <text x="582" y="147" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                × ({beta2 + 1})
              </text>

              {/* Stage 3 box: io */}
              <rect x="486" y="154" width="174" height="38" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.8" />
              <text x="498" y="170" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                LOAD DRIVE ({renderSvgNotation('ie2', 10)})
              </text>
              <text x="498" y="186" fill="#064e3b" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                10,000 µA (10.0 mA)
              </text>

              {/* Bottom Explanation Note on Left */}
              <rect x="20" y="164" width="428" height="28" rx="6" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.4" />
              <text x="32" y="182" fill="#334155" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                Because {renderSvgNotation('Rib(Darlington) ≫ Rsig', 10.5)}, almost zero voltage drops across {renderSvgNotation('Rsig', 10.5)}!
              </text>
            </svg>
          </div>

          {/* Interactive Controls Directly Below Visualizer */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-200/60">
              <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                BUFFERING &amp; GAIN CONTROLS
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-white border border-indigo-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => applyPreset('audio')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Audio Pre-Driver
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('sensor')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  High-Z Sensor Buffer
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('power')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Heavy Load Driver
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t18-b1">
                    Driver Gain <MathFormula formula="β1" />
                  </label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">
                    {beta1}
                  </span>
                </div>
                <input
                  id="t18-b1"
                  type="range"
                  min={40}
                  max={200}
                  step={10}
                  value={beta1}
                  onChange={(e) => setBeta1(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t18-b2">
                    Output Gain <MathFormula formula="β2" />
                  </label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">
                    {beta2}
                  </span>
                </div>
                <input
                  id="t18-b2"
                  type="range"
                  min={40}
                  max={200}
                  step={10}
                  value={beta2}
                  onChange={(e) => setBeta2(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t18-rsig">
                    Source Res. <MathFormula formula="Rsig" />
                  </label>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">
                    {rsigKohm} kΩ
                  </span>
                </div>
                <input
                  id="t18-rsig"
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={rsigKohm}
                  onChange={(e) => setRsigKohm(parseInt(e.target.value, 10))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t18-re">
                    Emitter Load <MathFormula formula="R'E" />
                  </label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">
                    {rEPrimeOhm} Ω
                  </span>
                </div>
                <input
                  id="t18-re"
                  type="range"
                  min={10}
                  max={1000}
                  step={10}
                  value={rEPrimeOhm}
                  onChange={(e) => setREPrimeOhm(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>
          </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Comparison Table: Single Emitter Follower vs. Darlington Pair */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            3. Summary Comparison: Single Emitter Follower vs. Darlington Pair
          </h3>
        </div>
        <div className="p-5 sm:p-6">
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="py-2.5 px-4">Parameter</th>
                  <th className="py-2.5 px-4">Single Emitter Follower (CC)</th>
                  <th className="py-2.5 px-4 text-indigo-900 bg-indigo-50/50">
                    Darlington Pair (CC–CC)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Effective Current Gain
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="β" /> (Typically `50 – 200`)
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 font-semibold text-emerald-900">
                    <MathFormula formula="β1·β2 + β1 + β2 ≈ β1·β2" className="text-emerald-900" /> (`5,000 – 25,000`)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Base Input Resistance <MathFormula formula="Rib" />
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="(β + 1)·R'E" /> (High)
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 font-semibold text-emerald-900">
                    <MathFormula formula="≈ β1·β2·R'E" className="text-emerald-900" /> (Ultra-High, MΩ range)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Midband Voltage Gain <MathFormula formula="Av" />
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="≈ +1" /> (`0°` in-phase)
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 font-medium">
                    <MathFormula formula="≈ +1" /> (`0°` in-phase, slightly less unloaded due to `2·re2`)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Turn-On Voltage <MathFormula formula="VBE" />
                  </td>
                  <td className="py-2.5 px-4 text-emerald-800">
                    <MathFormula formula="≈ 0.7 V" className="text-emerald-800" />
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 text-amber-900">
                    <MathFormula formula="VBE(total) ≈ 1.4 V" className="text-amber-900" /> (Two junctions in series)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Saturation Drop <MathFormula formula="VCE(sat)" />
                  </td>
                  <td className="py-2.5 px-4 text-emerald-800">
                    <MathFormula formula="≈ 0.2 V" className="text-emerald-800" />
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 text-amber-900">
                    <MathFormula formula="≈ 0.9 V" className="text-amber-900" /> (<MathFormula formula="VBE2 + VCE1(sat)" />)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Leakage &amp; Switching Speed
                  </td>
                  <td className="py-2.5 px-4 text-emerald-800">Low leakage, faster turn-off</td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 text-amber-900">
                    Amplified leakage &amp; slower turn-off (mitigated by <MathFormula formula="B2–E2" /> bleeder resistor)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
