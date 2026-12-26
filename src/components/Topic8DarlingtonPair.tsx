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
    title: 'Input Driver Transistor Q1',
    dcRole: [
      'Operates at a low emitter current (`IE1 = IB2`), maintaining base bias current `IB1` in the microampere range.',
    ],
    acRole: [
      'Multiplies input current by `(β1 + 1)` into `Q2`’s base while its large `rπ1` boosts `Ri`.',
    ],
    keyEquation: 'ie1 = (β1 + 1)·ib1 = ib2',
  },
  {
    id: 'q2',
    tabLabel: 'Q2 · Power Output',
    title: 'Output Transistor Q2',
    dcRole: [
      'Carries nearly all load current, with collectors `C1` and `C2` tied to `+VCC`.',
    ],
    acRole: [
      'Multiplies `ib2` by `(β2 + 1)` to drive heavy loads with low `Ro` and unity gain.',
    ],
    keyEquation: 'βD ≈ β1·β2',
  },
  {
    id: 'link',
    tabLabel: 'E1 → B2 · Direct Link',
    title: 'Direct Emitter-to-Base Link',
    dcRole: [
      'Stacks two silicon junctions in series, requiring `VBE(total) ≈ 1.4 V` to turn ON.',
    ],
    acRole: [
      'Locks both devices into one 3-terminal Super-BJT (`B1`, `C1+C2`, `E2`) without a coupling capacitor.',
    ],
    keyEquation: 'VBE(total) = VBE1 + VBE2 ≈ 1.4 V',
  },
  {
    id: 're',
    tabLabel: 'RE & Bias · Load',
    title: 'Emitter Load & Bias Resistors',
    dcRole: [
      'Fixes emitter current via `IE2 = (VB1 − 1.4 V) / RE` while allowing a large `RB` (`100 kΩ–1 MΩ`).',
    ],
    acRole: [
      'Reflects `R\'E = RE ∥ RL` back to `B1` multiplied twice by `(β1 + 1)(β2 + 1)`.',
    ],
    keyEquation: "Ri ≈ RB ∥ [β1·β2·(RE ∥ RL)]",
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
      'Result: `Rib1 = (β1 + 1)[re1 + (β2 + 1)(re2 + R\'E)] ≈ β1 · β2 · R\'E`, yielding very high input resistance.',
    ],
  },
  {
    step: 4,
    shortTitle: '4. Super-BJT Equations',
    heading: 'Final Composite Super-BJT Model & Key Symbolic Equations',
    bullets: [
      'The pair reduces to one 3-terminal Super-BJT with effective current gain **`β(Darlington) = β1·β2 + β1 + β2 ≈ β1·β2`**.',
      'Voltage gain remains slightly below `+1` (`0°` in-phase), while output resistance decreases by approximately `β1·β2` for effective load driving.',
      'All symbolic Darlington equations derived from this model are summarized below.',
    ],
  },
];

/* ============================================================================
 * CIRCUIT SYMBOL: STANDARD NPN DARLINGTON PAIR & EQUIVALENT 3-TERMINAL SYMBOL
 * ==========================================================================*/
const DarlingtonSymbolSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 236"
    className="w-full h-auto block"
    role="img"
    aria-label="Standard NPN Darlington pair circuit symbol showing internal transistors Q1 and Q2 with shared collector C, input base B, direct link E1 to B2, and output emitter E, alongside the equivalent 3-terminal Super-BJT symbol"
  >
    {/* Left Panel: Standard Internal NPN Darlington Symbol */}
    <rect x="16" y="10" width="322" height="214" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
    <text
      x="177"
      y="29"
      textAnchor="middle"
      fill="#334155"
      fontSize="11"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      CIRCUIT SYMBOL (NPN DARLINGTON)
    </text>

    {/* Enclosing Composite Circle */}
    <circle cx="182" cy="130" r="62" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.6" />

    {/* Common Collector C Lead & Internal Bar */}
    <line x1="196" y1="48" x2="196" y2="86" stroke="#b91c1c" strokeWidth="2.4" />
    <line x1="176" y1="86" x2="216" y2="86" stroke="#b91c1c" strokeWidth="2.4" />
    <circle cx="196" cy="86" r="3.6" fill="#b91c1c" />
    <circle cx="196" cy="48" r="4.5" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
    <text
      x="208"
      y="52"
      fill="#b91c1c"
      fontSize="12"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      C ({renderSvgNotation('C1=C2', 11)})
    </text>

    {/* Input Base B Lead */}
    <line x1="82" y1="112" x2="144" y2="112" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="82" cy="112" r="4.5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.2" />
    <text
      x="70"
      y="116"
      textAnchor="end"
      fill="#4338ca"
      fontSize="12"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      B ({renderSvgNotation('B1', 11)})
    </text>

    {/* Internal Transistor Q1 */}
    <line x1="144" y1="98" x2="144" y2="126" stroke="#0f172a" strokeWidth="3.2" />
    <line x1="144" y1="105" x2="176" y2="86" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="144" y1="119" x2="176" y2="134" stroke="#0f172a" strokeWidth="2.2" />
    <polygon points="174,133 162,133 166,124" fill="#0f172a" />
    <text
      x="151"
      y="90"
      textAnchor="middle"
      fill="#4338ca"
      fontSize="10.5"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('Q1', 10.5)}
    </text>

    {/* Direct Internal Link E1 -> B2 */}
    <polyline points="176,134 176,146 188,146" fill="none" stroke="#d97706" strokeWidth="2.4" />
    <circle cx="188" cy="146" r="2.8" fill="#d97706" />
    <text
      x="171"
      y="160"
      textAnchor="end"
      fill="#b45309"
      fontSize="8.8"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('E1=B2', 8.8)}
    </text>

    {/* Internal Transistor Q2 */}
    <line x1="188" y1="132" x2="188" y2="160" stroke="#0f172a" strokeWidth="3.2" />
    <line x1="188" y1="139" x2="216" y2="124" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="216" y1="124" x2="216" y2="86" stroke="#b91c1c" strokeWidth="2.2" />
    <line x1="188" y1="153" x2="216" y2="168" stroke="#0f172a" strokeWidth="2.2" />
    <polygon points="214,167 202,167 206,158" fill="#0f172a" />
    <text
      x="198"
      y="181"
      textAnchor="middle"
      fill="#047857"
      fontSize="10.5"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('Q2', 10.5)}
    </text>

    {/* Output Emitter E Lead */}
    <line x1="216" y1="168" x2="216" y2="206" stroke="#059669" strokeWidth="2.4" />
    <circle cx="216" cy="206" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <text
      x="228"
      y="210"
      fill="#047857"
      fontSize="12"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      E ({renderSvgNotation('E2', 11)})
    </text>

    {/* Equivalence Divider */}
    <text
      x="380"
      y="132"
      textAnchor="middle"
      fill="#475569"
      fontSize="30"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      ≡
    </text>
    <text
      x="380"
      y="152"
      textAnchor="middle"
      fill="#64748b"
      fontSize="9.5"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      acts as
    </text>
    <text
      x="380"
      y="165"
      textAnchor="middle"
      fill="#64748b"
      fontSize="9.5"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      1 Super-BJT
    </text>

    {/* Right Panel: Equivalent 3-Terminal Super-BJT Symbol */}
    <rect x="422" y="10" width="322" height="214" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
    <text
      x="583"
      y="29"
      textAnchor="middle"
      fill="#334155"
      fontSize="11"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      EQUIVALENT 3-TERMINAL SYMBOL
    </text>

    {/* Double Ring Composite Transistor Symbol */}
    <circle
      cx="542"
      cy="130"
      r="52"
      fill="#eef2ff"
      fillOpacity="0.45"
      stroke="#4f46e5"
      strokeWidth="1.8"
      strokeDasharray="5 3"
    />
    <circle cx="542" cy="130" r="42" fill="#ffffff" stroke="#0f172a" strokeWidth="2.6" />

    {/* Base */}
    <line x1="464" y1="130" x2="526" y2="130" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="464" cy="130" r="4.5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.2" />
    <text
      x="452"
      y="134"
      textAnchor="end"
      fill="#4338ca"
      fontSize="12.5"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      B
    </text>
    <line x1="526" y1="110" x2="526" y2="150" stroke="#0f172a" strokeWidth="3.4" />

    {/* Collector */}
    <line x1="526" y1="120" x2="564" y2="98" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="564" y1="98" x2="564" y2="48" stroke="#b91c1c" strokeWidth="2.4" />
    <circle cx="564" cy="48" r="4.5" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
    <text
      x="576"
      y="52"
      fill="#b91c1c"
      fontSize="12.5"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      C
    </text>

    {/* Emitter */}
    <line x1="526" y1="140" x2="564" y2="162" stroke="#0f172a" strokeWidth="2.2" />
    <polygon points="562,161 549,160 554,151" fill="#0f172a" />
    <line x1="564" y1="162" x2="564" y2="206" stroke="#059669" strokeWidth="2.4" />
    <circle cx="564" cy="206" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <text
      x="576"
      y="210"
      fill="#047857"
      fontSize="12.5"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      E
    </text>

    {/* Equivalent Key Characteristics */}
    <rect x="614" y="76" width="114" height="106" rx="8" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.2" />
    <text x="625" y="96" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('βeff ≈ β1·β2', 10.5)}
    </text>
    <text x="625" y="116" fill="#b45309" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VBE ≈ 1.4 V', 10.5)}
    </text>
    <line x1="625" y1="127" x2="717" y2="127" stroke="#cbd5e1" strokeWidth="1" />
    <text x="625" y="143" fill="#334155" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IB = IB1', 9.8)}
    </text>
    <text x="625" y="158" fill="#334155" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IC = IC1 + IC2', 9.8)}
    </text>
    <text x="625" y="173" fill="#334155" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IE = IE2', 9.8)}
    </text>
  </svg>
);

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
        viewBox="0 0 820 278"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 2: Midband AC equivalent schematic of the Darlington pair with NPN transistors Q1 and Q2, shorted CC1 and CC2 capacitors, collectors C1 and C2 tied to AC ground, RB equals R1 parallel R2, and R prime E equals RE parallel RL"
      >
        {/* Top Banner */}
        <rect x="18" y="8" width="784" height="26" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.5" />
        <text x="410" y="25" textAnchor="middle" fill="#065f46" fontSize="11.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC RULES:  {renderSvgNotation('CC1, CC2 = SHORT', 11.8)}   |   +{renderSvgNotation('VCC', 11.8)} = AC GND   ⇒   {renderSvgNotation('C1 = C2 = AC GND (CC–CC)', 11.8)}
        </text>

        {/* Top AC Ground Rail (+VCC = 0 V) for Shared Collectors */}
        <line x1="338" y1="54" x2="554" y2="54" stroke="#b91c1c" strokeWidth="2.6" />
        <text x="564" y="58" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC GND (+{renderSvgNotation('VCC', 10.5)} = 0 V)
        </text>
        {/* Earth symbol on top rail */}
        <line x1="338" y1="54" x2="338" y2="46" stroke="#b91c1c" strokeWidth="2" />
        <line x1="328" y1="46" x2="348" y2="46" stroke="#b91c1c" strokeWidth="2" />
        <line x1="332" y1="42" x2="344" y2="42" stroke="#b91c1c" strokeWidth="1.6" />

        {/* Bottom AC Ground Rail */}
        <line x1="36" y1="246" x2="782" y2="246" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="70" y1="246" x2="70" y2="254" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="60" y1="254" x2="80" y2="254" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="64" y1="259" x2="76" y2="259" stroke="#0f172a" strokeWidth="1.8" />
        <text x="780" y="264" textAnchor="end" fill="#334155" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC GROUND (0 V)
        </text>

        {/* Input Source vi -> CC1 SHORT -> Q1 Base (B1) */}
        <text x="70" y="106" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
        <circle cx="70" cy="128" r="17" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="70" y="133" textAnchor="middle" fill="#4f46e5" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 13)}
        </text>
        <text x="70" y="157" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
        <line x1="70" y1="145" x2="70" y2="246" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="70" cy="246" r="3.8" fill="#0f172a" />

        <line x1="87" y1="128" x2="346" y2="128" stroke="#4f46e5" strokeWidth="2.6" />
        <text x="140" y="118" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1', 10.5)} SHORT
        </text>
        <text x="278" y="118" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ib1', 11)} →
        </text>

        {/* RB = R1 || R2 to AC GND */}
        <circle cx="204" cy="128" r="4.2" fill="#4f46e5" />
        <line x1="204" y1="128" x2="204" y2="162" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="170" y="162" width="68" height="44" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2.1" />
        <text x="204" y="180" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RB =', 11)}
        </text>
        <text x="204" y="197" textAnchor="middle" fill="#0f172a" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R1∥R2', 10.8)}
        </text>
        <line x1="204" y1="206" x2="204" y2="246" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="204" cy="246" r="3.8" fill="#0f172a" />

        {/* Shared Collector Wires UP to +VCC = AC GND */}
        <line x1="382" y1="54" x2="382" y2="112" stroke="#b91c1c" strokeWidth="2.4" />
        <circle cx="382" cy="54" r="3.8" fill="#b91c1c" />
        <text x="390" y="84" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C1', 10.5)}
        </text>
        <line x1="506" y1="54" x2="506" y2="146" stroke="#b91c1c" strokeWidth="2.4" />
        <circle cx="506" cy="54" r="3.8" fill="#b91c1c" />
        <text x="514" y="84" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C2', 10.5)}
        </text>

        {/* Q1 NPN Transistor (CC Stage 1) */}
        <text x="328" y="99" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 12)} (CC)
        </text>
        <text x="328" y="146" textAnchor="middle" fill="#4f46e5" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('B1', 10)}
        </text>
        <circle cx="364" cy="128" r="24" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.3" />
        <line x1="340" y1="128" x2="351" y2="128" stroke="#4f46e5" strokeWidth="2.4" />
        <line x1="351" y1="115" x2="351" y2="141" stroke="#312e81" strokeWidth="3.2" />
        <line x1="351" y1="121" x2="382" y2="112" stroke="#312e81" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="351" y1="135" x2="382" y2="144" stroke="#312e81" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="379,143 371,145 374,137" fill="#312e81" />

        {/* Direct Interstage Link: E1 -> B2 */}
        <path d="M 382 144 L 382 162 L 474 162" fill="none" stroke="#d97706" strokeWidth="2.8" strokeLinejoin="round" />
        <circle cx="382" cy="162" r="3.4" fill="#d97706" />
        <text x="418" y="155" textAnchor="middle" fill="#b45309" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ie1 = ib2', 10.2)}
        </text>
        <text x="418" y="177" textAnchor="middle" fill="#92400e" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E1 = B2', 10)}
        </text>

        {/* Q2 NPN Transistor (CC Stage 2) */}
        <text x="536" y="138" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 12)} (CC)
        </text>
        <circle cx="488" cy="162" r="24" fill="#ecfdf5" stroke="#059669" strokeWidth="2.3" />
        <line x1="464" y1="162" x2="475" y2="162" stroke="#d97706" strokeWidth="2.6" />
        <line x1="475" y1="149" x2="475" y2="175" stroke="#065f46" strokeWidth="3.2" />
        <line x1="475" y1="155" x2="506" y2="146" stroke="#065f46" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="475" y1="169" x2="506" y2="178" stroke="#065f46" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="503,177 495,179 498,171" fill="#065f46" />

        {/* Q2 Emitter (E2) -> R'E = RE || RL -> GND & CC2 SHORT -> vo */}
        <line x1="506" y1="178" x2="506" y2="196" stroke="#059669" strokeWidth="2.6" />
        <line x1="506" y1="196" x2="742" y2="196" stroke="#059669" strokeWidth="2.6" />
        <circle cx="506" cy="196" r="4" fill="#059669" />
        <text x="518" y="189" fill="#047857" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E2', 10.2)}
        </text>
        <text x="562" y="188" textAnchor="middle" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2', 10)} SHORT
        </text>

        {/* RE in parallel with RL */}
        <circle cx="614" cy="196" r="4" fill="#059669" />
        <line x1="614" y1="196" x2="614" y2="206" stroke="#0f172a" strokeWidth="2" />
        <rect x="604" y="206" width="20" height="28" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="596" y="224" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 11)}
        </text>
        <line x1="614" y1="234" x2="614" y2="246" stroke="#0f172a" strokeWidth="2" />
        <circle cx="614" cy="246" r="3.8" fill="#0f172a" />

        <circle cx="680" cy="196" r="4" fill="#059669" />
        <line x1="680" y1="196" x2="680" y2="206" stroke="#0f172a" strokeWidth="2" />
        <rect x="670" y="206" width="20" height="28" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="698" y="224" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 11)}
        </text>
        <line x1="680" y1="234" x2="680" y2="246" stroke="#0f172a" strokeWidth="2" />
        <circle cx="680" cy="246" r="3.8" fill="#0f172a" />

        <text x="647" y="188" textAnchor="middle" fill="#475569" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'E = RE∥RL", 9.8)}
        </text>

        <circle cx="747" cy="196" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
        <text x="760" y="201" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 14)}
        </text>
      </svg>
    );
  }

  if (step === 3) {
    return (
      <svg
        viewBox="0 0 820 286"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 3: Small-signal T-model schematic of the Darlington pair illustrating double impedance reflection from Q2 emitter R prime E across Q2 by beta2 plus 1 and across Q1 by beta1 plus 1"
      >
        {/* Top Banner */}
        <rect x="18" y="8" width="784" height="25" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.4" />
        <text x="410" y="24" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          DOUBLE IMPEDANCE REFLECTION (T-MODEL):   LOOKING INTO EACH BASE MULTIPLIES EMITTER RESISTANCE BY ({renderSvgNotation('β + 1', 11.5)})
        </text>

        {/* Subtle Stage Regions */}
        <rect x="128" y="42" width="236" height="148" rx="10" fill="#eef2ff" fillOpacity="0.45" stroke="#a5b4fc" strokeWidth="1.5" strokeDasharray="5 3" />
        <text x="246" y="57" textAnchor="middle" fill="#312e81" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 10.2)} T-MODEL (CC)
        </text>
        <rect x="382" y="42" width="236" height="148" rx="10" fill="#fffbeb" fillOpacity="0.5" stroke="#fcd34d" strokeWidth="1.5" strokeDasharray="5 3" />
        <text x="500" y="57" textAnchor="middle" fill="#92400e" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 10.2)} T-MODEL (CC)
        </text>

        {/* Top Shared Collector AC Ground Bus (C1 = C2 = 0 V) */}
        <line x1="286" y1="68" x2="578" y2="68" stroke="#b91c1c" strokeWidth="2.2" />
        <line x1="432" y1="68" x2="432" y2="60" stroke="#b91c1c" strokeWidth="2" />
        <line x1="422" y1="60" x2="442" y2="60" stroke="#b91c1c" strokeWidth="2" />
        <line x1="426" y1="56" x2="438" y2="56" stroke="#b91c1c" strokeWidth="1.6" />
        <text x="586" y="72" fill="#b91c1c" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C1=C2 = AC GND', 9.8)}
        </text>

        {/* Bottom AC Ground Reference for R'E */}
        <line x1="654" y1="196" x2="686" y2="196" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="660" y1="201" x2="680" y2="201" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="665" y1="205" x2="675" y2="205" stroke="#0f172a" strokeWidth="1.5" />

        {/* Input Node B1 */}
        <circle cx="54" cy="138" r="5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="54" y="124" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('B1', 11.5)}
        </text>
        <text x="54" y="159" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ({renderSvgNotation('vi', 10)})
        </text>
        <line x1="59" y1="138" x2="188" y2="138" stroke="#4f46e5" strokeWidth="2.6" />
        <text x="100" y="129" textAnchor="middle" fill="#4338ca" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ib1', 10.2)} →
        </text>

        {/* Rib1 Probe Arrow at B1 */}
        <line x1="112" y1="158" x2="136" y2="158" stroke="#4f46e5" strokeWidth="2" />
        <polygon points="133,153 133,163 142,158" fill="#4f46e5" />
        <text x="106" y="162" textAnchor="end" fill="#312e81" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Rib1', 10)}
        </text>

        {/* Q1 Horizontal Emitter Resistance re1 */}
        <rect x="188" y="127" width="48" height="22" rx="3" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.1" />
        <text x="212" y="142" textAnchor="middle" fill="#3730a3" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('re1', 11.2)}
        </text>
        <line x1="236" y1="138" x2="442" y2="138" stroke="#d97706" strokeWidth="2.6" />

        {/* Node E1 junction + β1*ib1 current source from C1 (AC GND) down into E1 */}
        <circle cx="312" cy="138" r="4.2" fill="#4f46e5" />
        <line x1="312" y1="68" x2="312" y2="86" stroke="#b91c1c" strokeWidth="2" />
        <circle cx="312" cy="68" r="3.6" fill="#b91c1c" />
        <polygon points="312,86 330,106 312,126 294,106" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.1" />
        <line x1="312" y1="95" x2="312" y2="115" stroke="#4f46e5" strokeWidth="1.9" />
        <polygon points="312,120 307,113 317,113" fill="#4f46e5" />
        <line x1="312" y1="126" x2="312" y2="138" stroke="#4f46e5" strokeWidth="2.1" />
        <text x="288" y="109" textAnchor="end" fill="#4338ca" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('β1·ib1', 9.8)}
        </text>

        {/* E1 = B2 Node Marker & Rib2 Probe Arrow */}
        <circle cx="373" cy="138" r="4.2" fill="#d97706" />
        <text x="373" y="124" textAnchor="middle" fill="#92400e" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E1=B2', 9.8)}
        </text>
        <text x="373" y="156" textAnchor="middle" fill="#b45309" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ie1=ib2', 9.6)}
        </text>
        <line x1="398" y1="158" x2="418" y2="158" stroke="#d97706" strokeWidth="2" />
        <polygon points="415,153 415,163 424,158" fill="#d97706" />
        <text x="394" y="162" textAnchor="end" fill="#92400e" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Rib2', 9.6)}
        </text>

        {/* Q2 Horizontal Emitter Resistance re2 */}
        <rect x="442" y="127" width="48" height="22" rx="3" fill="#ffffff" stroke="#d97706" strokeWidth="2.1" />
        <text x="466" y="142" textAnchor="middle" fill="#92400e" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('re2', 11.2)}
        </text>
        <line x1="490" y1="138" x2="736" y2="138" stroke="#059669" strokeWidth="2.6" />

        {/* Node E2 junction + β2*ib2 current source from C2 (AC GND) down into E2 */}
        <circle cx="564" cy="138" r="4.2" fill="#059669" />
        <line x1="564" y1="68" x2="564" y2="86" stroke="#b91c1c" strokeWidth="2" />
        <circle cx="564" cy="68" r="3.6" fill="#b91c1c" />
        <polygon points="564,86 582,106 564,126 546,106" fill="#ffffff" stroke="#059669" strokeWidth="2.1" />
        <line x1="564" y1="95" x2="564" y2="115" stroke="#059669" strokeWidth="1.9" />
        <polygon points="564,120 559,113 569,113" fill="#059669" />
        <line x1="564" y1="126" x2="564" y2="138" stroke="#059669" strokeWidth="2.1" />
        <text x="540" y="109" textAnchor="end" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('β2·ib2', 9.8)}
        </text>

        {/* Output Load R'E = RE || RL at E2 */}
        <circle cx="670" cy="138" r="4.2" fill="#059669" />
        <text x="670" y="124" textAnchor="middle" fill="#065f46" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E2 (ie2)', 10.2)}
        </text>
        <line x1="670" y1="138" x2="670" y2="152" stroke="#0f172a" strokeWidth="2" />
        <rect x="640" y="152" width="60" height="32" rx="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2.1" />
        <text x="670" y="166" textAnchor="middle" fill="#065f46" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'E =", 9.8)}
        </text>
        <text x="670" y="178" textAnchor="middle" fill="#047857" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE∥RL', 9.3)}
        </text>
        <line x1="670" y1="184" x2="670" y2="196" stroke="#0f172a" strokeWidth="2" />

        {/* vo Terminal */}
        <circle cx="742" cy="138" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
        <text x="754" y="143" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 13.5)}
        </text>

        {/* --- REFLECTION ARCS BELOW THE SCHEMATIC --- */}
        {/* Arc 1: From E2 back to B2 = E1 (x beta2 + 1) */}
        <path d="M 656 206 C 600 232, 444 232, 384 196" fill="none" stroke="#059669" strokeWidth="2.4" />
        <polygon points="389,192 380,192 383,201" fill="#059669" />
        <rect x="444" y="210" width="166" height="22" rx="5" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.4" />
        <text x="527" y="225" textAnchor="middle" fill="#065f46" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ×({renderSvgNotation('β2+1', 9.8)}) → {renderSvgNotation("(β2+1)(re2+R'E)", 9.5)}
        </text>

        {/* Arc 2: From B2 = E1 back to B1 (x beta1 + 1) */}
        <path d="M 366 196 C 304 232, 166 232, 114 196" fill="none" stroke="#4f46e5" strokeWidth="2.4" />
        <polygon points="120,192 110,192 114,201" fill="#4f46e5" />
        <rect x="148" y="210" width="194" height="22" rx="5" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.4" />
        <text x="245" y="225" textAnchor="middle" fill="#312e81" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ×({renderSvgNotation('β1+1', 9.8)}) → {renderSvgNotation("Rib1 ≈ β1·β2·R'E", 9.8)}
        </text>

        {/* Bottom Reverse Reflection Strip for Output Resistance Ro */}
        <rect x="18" y="246" width="784" height="30" rx="7" fill="#0f172a" />
        <text x="410" y="265" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          REVERSE DIRECTION ({renderSvgNotation('Ro', 11.5)}):  Source Resistance {renderSvgNotation('Rsig', 11.5)} Divides Twice → {renderSvgNotation('Rsig / [(β1+1)(β2+1)]', 11.5)} (Ultra-Low {renderSvgNotation('Ro', 11.5)}!)
        </text>
      </svg>
    );
  }

  // Step 4: Final Composite Super-BJT Small-Signal AC Equivalent Schematic
  return (
    <svg
      viewBox="0 0 820 286"
      className="w-full h-auto block"
      role="img"
      aria-label="Step 4: Final composite Super-BJT small-signal AC equivalent schematic showing RB, Rib1 equals beta1 beta2 R prime E, dependent current source beta D ib1, load R prime E equals RE parallel RL, and output resistance Ro"
    >
      {/* Top Banner */}
      <rect x="18" y="8" width="784" height="25" rx="6" fill="#fffbeb" stroke="#fcd34d" strokeWidth="1.4" />
      <text x="410" y="24" textAnchor="middle" fill="#92400e" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        FINAL COMPOSITE SUPER-BJT AC MODEL:   {renderSvgNotation('βD ≈ β1·β2', 11.5)}   ·   {renderSvgNotation('VBE(total) ≈ 1.4 V', 11.5)}   ·   {renderSvgNotation('Av ≈ +1 (0°)', 11.5)}
      </text>

      {/* Bottom AC Ground Bus */}
      <line x1="36" y1="226" x2="782" y2="226" stroke="#0f172a" strokeWidth="2.8" />
      <line x1="68" y1="226" x2="68" y2="233" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="58" y1="233" x2="78" y2="233" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="62" y1="237" x2="74" y2="237" stroke="#0f172a" strokeWidth="1.8" />
      <text x="778" y="241" textAnchor="end" fill="#475569" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        AC GROUND (0 V)
      </text>

      {/* Input Port: vi -> RB -> B1 */}
      <text x="68" y="110" textAnchor="middle" fill="#4f46e5" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
      <circle cx="68" cy="130" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.3" />
      <text x="68" y="135" textAnchor="middle" fill="#4f46e5" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vi', 12.5)}
      </text>
      <text x="68" y="158" textAnchor="middle" fill="#4f46e5" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
      <line x1="68" y1="146" x2="68" y2="226" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="68" cy="226" r="3.6" fill="#0f172a" />

      <line x1="84" y1="130" x2="294" y2="130" stroke="#4f46e5" strokeWidth="2.6" />
      <text x="234" y="120" textAnchor="middle" fill="#4338ca" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ib1', 10.5)} (tiny!) →
      </text>

      {/* RB = R1 || R2 */}
      <circle cx="154" cy="130" r="4" fill="#4f46e5" />
      <line x1="154" y1="130" x2="154" y2="156" stroke="#0f172a" strokeWidth="2" />
      <rect x="122" y="156" width="64" height="38" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
      <text x="154" y="172" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RB =', 10)}
      </text>
      <text x="154" y="186" textAnchor="middle" fill="#0f172a" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('R1∥R2', 9.8)}
      </text>
      <line x1="154" y1="194" x2="154" y2="226" stroke="#0f172a" strokeWidth="2" />
      <circle cx="154" cy="226" r="3.6" fill="#0f172a" />

      {/* Dashed Composite Super-BJT Equivalent Enclosure */}
      <rect x="274" y="46" width="286" height="162" rx="12" fill="#fffbeb" fillOpacity="0.6" stroke="#d97706" strokeWidth="2.2" strokeDasharray="6 4" />
      <text x="417" y="64" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        EQUIVALENT SUPER-BJT ({renderSvgNotation('βD ≈ β1·β2', 11)})
      </text>

      {/* Top Collector Terminal C = AC GND */}
      <line x1="472" y1="80" x2="472" y2="96" stroke="#b91c1c" strokeWidth="2.2" />
      <line x1="454" y1="80" x2="490" y2="80" stroke="#b91c1c" strokeWidth="2.2" />
      <circle cx="472" cy="80" r="3.4" fill="#b91c1c" />
      <text x="496" y="84" fill="#b91c1c" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('C (AC GND)', 9.6)}
      </text>

      {/* Terminal B1 dot */}
      <circle cx="274" cy="130" r="4" fill="#4f46e5" />
      <text x="284" y="121" fill="#312e81" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('B1', 9.6)}
      </text>

      {/* Composite Input Resistance rπD connecting B1 to emitter node E2 */}
      <rect x="294" y="118" width="96" height="24" rx="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
      <text x="342" y="134" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('rπD ≈ 2β1β2re2', 9.4)}
      </text>
      <polyline points="390,130 416,130 416,156" fill="none" stroke="#d97706" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="416" cy="156" r="4" fill="#d97706" />

      {/* Dependent Current Source βD * ib1 (from C = AC GND down into E2) */}
      <polygon points="472,96 492,118 472,140 452,118" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
      <line x1="472" y1="106" x2="472" y2="128" stroke="#059669" strokeWidth="2" />
      <polygon points="472,133 467,125 477,125" fill="#059669" />
      <text x="446" y="112" textAnchor="end" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('βD·ib1', 9.5)}
      </text>
      <line x1="472" y1="140" x2="472" y2="156" stroke="#059669" strokeWidth="2.4" />

      {/* Composite Output Resistance Callout inside Super-BJT */}
      <rect x="296" y="164" width="242" height="36" rx="6" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.4" />
      <text x="417" y="179" textAnchor="middle" fill="#312e81" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("Ri = RB ∥ (β1·β2·R'E)", 9.6)}  (MΩ range)
      </text>
      <text x="417" y="194" textAnchor="middle" fill="#065f46" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ro ≈ re2 + Rsig / (β1·β2)', 9.4)}  (Ω range)
      </text>

      {/* Output Node E2 -> R'E = RE || RL & vo */}
      <line x1="416" y1="156" x2="736" y2="156" stroke="#059669" strokeWidth="2.6" />
      <circle cx="472" cy="156" r="4" fill="#059669" />
      <circle cx="560" cy="156" r="4" fill="#059669" />
      <text x="568" y="148" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('E2', 9.8)}
      </text>
      <text x="642" y="146" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ie2 ≈ β1·β2·ib1', 10)}
      </text>

      {/* R'E Load to AC Ground */}
      <circle cx="642" cy="156" r="4" fill="#059669" />
      <line x1="642" y1="156" x2="642" y2="170" stroke="#0f172a" strokeWidth="2" />
      <rect x="610" y="170" width="64" height="36" rx="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2.1" />
      <text x="642" y="185" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("R'E =", 10)}
      </text>
      <text x="642" y="199" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RE∥RL', 9.5)}
      </text>
      <line x1="642" y1="206" x2="642" y2="226" stroke="#0f172a" strokeWidth="2" />
      <circle cx="642" cy="226" r="3.6" fill="#0f172a" />

      {/* Ro look-in arrow at output */}
      <line x1="712" y1="186" x2="686" y2="186" stroke="#059669" strokeWidth="2" />
      <polygon points="689,181 689,191 680,186" fill="#059669" />
      <text x="717" y="190" fill="#065f46" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ro', 10.2)}
      </text>

      <circle cx="742" cy="156" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
      <text x="754" y="161" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 14)}
      </text>
      <text x="754" y="176" fill="#065f46" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('≈ vi (0°)', 9.6)}
      </text>

      {/* Bottom Takeaway Strip */}
      <rect x="18" y="248" width="784" height="30" rx="7" fill="#0f172a" />
      <text x="410" y="267" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        SUMMARY:  High Current Gain ({renderSvgNotation('β1·β2', 11.5)})  +  Mega-Ohm {renderSvgNotation('Ri', 11.5)}  +  Ohm-Range {renderSvgNotation('Ro', 11.5)}  +  {renderSvgNotation('Av ≈ +1', 11.5)}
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
                <strong>Primary Function:</strong> Cascode provides <em>wideband voltage gain</em>; Darlington provides <em>high current gain and impedance buffering</em>.
              </li>
              <li>
                <strong>Impedances:</strong> Cascode boosts <MathFormula formula="Ro" />; Darlington boosts <MathFormula formula="Ri" /> and slashes <MathFormula formula="Ro" />.
              </li>
              <li>
                <strong>DC Turn-On:</strong> Darlington requires <MathFormula formula="VBE(total) ≈ 1.4 V" /> (two <MathFormula formula="VBE" /> drops).
              </li>
            </ul>
          </div>

          {/* Standard Circuit Symbol of Darlington Pair */}
          <div className="lg:col-span-12 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-mono font-bold text-[#102a4c] uppercase tracking-wide">
                Circuit Symbol of a Darlington Pair
              </div>
              <span className="text-xs text-slate-600">
                Single 3-terminal package (<MathFormula formula="B, C, E" />) enclosing two directly coupled BJTs
              </span>
            </div>
            <div className="max-w-4xl mx-auto">
              <DarlingtonSymbolSvg />
            </div>
            <p className="text-xs text-slate-600 text-center">
              <strong>Note:</strong> Shown above is the <strong>NPN</strong> Darlington symbol (arrows point outward). For a <strong>PNP</strong> Darlington pair, both emitter arrows reverse direction and point inward toward the base.
            </p>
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

          {/* Unified Block Inspector & Key Takeaways */}
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div
              className="flex flex-wrap border-b border-slate-200 bg-slate-50/70 px-2"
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
                    className={`px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#1e3a5f] text-[#102a4c] font-semibold'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    {block.tabLabel}
                  </button>
                );
              })}
            </div>

            <div className="p-4 sm:p-5 space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-900">
                  {formatProseNotation(selectedBlockSpec.title, 't8-bt')}
                </h4>
                <MathFormula
                  formula={selectedBlockSpec.keyEquation}
                  className="text-xs sm:text-sm font-semibold text-[#102a4c]"
                />
              </div>

              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>DC:</strong>{' '}
                  {selectedBlockSpec.dcRole.map((pt, i) => (
                    <React.Fragment key={pt}>
                      {i > 0 && ' '}
                      <RichMathText text={pt} inline />
                    </React.Fragment>
                  ))}
                </li>
                <li>
                  <strong>AC:</strong>{' '}
                  {selectedBlockSpec.acRole.map((pt, i) => (
                    <React.Fragment key={pt}>
                      {i > 0 && ' '}
                      <RichMathText text={pt} inline />
                    </React.Fragment>
                  ))}
                </li>
              </ul>
            </div>

            <div className="border-t border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                KEY DARLINGTON PRINCIPLES
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>Super-high current gain:</strong> Effective gain reaches <MathFormula formula="5,000–25,000" />, letting microamps drive heavy loads.
                </li>
                <li>
                  <strong>Buffer impedance:</strong> Non-inverting follower (<MathFormula formula="Av ≈ +1" />) isolates high-impedance sensors from low-impedance loads.
                </li>
                <li>
                  <strong>Practical trade-offs:</strong> Higher <MathFormula formula="VCE(sat) ≈ 0.9 V" />, amplified <MathFormula formula="ICBO1" />, and slower turn-off without a <MathFormula formula="B2–E2" /> bleeder resistor.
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

                  {/* Step 3: How the Tab 3 Resistance Reflection Circuit Is Derived From Tab 2 */}
                  {acDerivStep === 3 && (
                    <div className="pt-3 border-t border-slate-200 space-y-4">
                      {/* A. 4-Step Visual Transformation Flow (Tab 2 -> Tab 3) */}
                      <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5 sm:p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs sm:text-sm font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                            <Layers className="w-4 h-4 text-indigo-600 shrink-0" />
                            How the Tab 3 T-Model Is Derived From the Tab 2 AC Circuit
                          </h4>
                          <span className="text-[11px] font-mono font-semibold text-indigo-800 bg-white border border-indigo-200 rounded px-2 py-0.5">
                            Same nodes · Different drawing
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                          <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                            <div className="text-[11px] font-mono font-bold text-indigo-700">
                              1. ISOLATE CORE PATH
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              Start from Tab 2 (<MathFormula formula="C1 = C2" /> = AC GND, <MathFormula formula="R'E = RE ∥ RL" />). Temporarily set aside <MathFormula formula="RB" /> so we measure <MathFormula formula="Rib1" /> directly at <MathFormula formula="B1" />.
                            </p>
                          </div>

                          <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                            <div className="text-[11px] font-mono font-bold text-amber-700">
                              2. INSERT T-MODELS
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              Replace each BJT circle with its T-model: emitter resistor <MathFormula formula="re" /> in the signal path and dependent source <MathFormula formula="β·ib" /> from collector (AC GND) to emitter.
                            </p>
                          </div>

                          <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                            <div className="text-[11px] font-mono font-bold text-emerald-700">
                              3. UNFOLD LEFT → RIGHT
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              Keep the exact same node links (<MathFormula formula="B1 → E1=B2 → E2 → R'E" />) but lay them out horizontally so both current flow and reflection arrows stay readable.
                            </p>
                          </div>

                          <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                            <div className="text-[11px] font-mono font-bold text-slate-800">
                              4. REFLECT RIGHT → LEFT
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              Apply the <MathFormula formula="(β + 1)" /> rule across <MathFormula formula="Q2" /> first, then across <MathFormula formula="Q1" />. Add <MathFormula formula="RB" /> back in parallel at <MathFormula formula="B1" /> in Tab 4.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* B. Component-by-Component Mapping Table */}
                      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                        <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200">
                          <h4 className="text-xs sm:text-sm font-bold text-[#102a4c]">
                            Component-by-Component Mapping: Tab 2 → Tab 3
                          </h4>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                            <thead>
                              <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-600 font-semibold">
                                <th className="py-2 px-3">Tab 2 (AC Equivalent)</th>
                                <th className="py-2 px-3">Tab 3 (T-Model Diagram)</th>
                                <th className="py-2 px-3">Why It Transforms This Way</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                              <tr>
                                <td className="py-2 px-3 font-medium text-slate-900">
                                  <MathFormula formula="Q1 (CC)" /> &amp; <MathFormula formula="Q2 (CC)" />
                                </td>
                                <td className="py-2 px-3">
                                  <MathFormula formula="re1 + β1·ib1" /> &amp; <MathFormula formula="re2 + β2·ib2" />
                                </td>
                                <td className="py-2 px-3">
                                  Each BJT’s base–emitter junction becomes <MathFormula formula="re" /> (carrying <MathFormula formula="ie" />), while collector action becomes a controlled current source <MathFormula formula="β·ib" />.
                                </td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 font-medium text-slate-900">
                                  Top rail: <MathFormula formula="C1, C2" /> to <MathFormula formula="+VCC" />
                                </td>
                                <td className="py-2 px-3">
                                  <MathFormula formula="C1 = C2" /> = AC GND bus
                                </td>
                                <td className="py-2 px-3">
                                  Because both collectors are already at AC ground in Tab 2, the top ends of <MathFormula formula="β1·ib1" /> and <MathFormula formula="β2·ib2" /> connect straight to that same 0 V rail.
                                </td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 font-medium text-slate-900">
                                  Wire <MathFormula formula="E1 → B2" /> (<MathFormula formula="ie1 = ib2" />)
                                </td>
                                <td className="py-2 px-3">
                                  Center node <MathFormula formula="E1 = B2" />
                                </td>
                                <td className="py-2 px-3">
                                  Direct connection stays unchanged: the entire current leaving <MathFormula formula="Q1" /> enters <MathFormula formula="Q2" />’s base, so <MathFormula formula="Rib2" /> becomes <MathFormula formula="Q1" />’s emitter load.
                                </td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 font-medium text-slate-900">
                                  <MathFormula formula="RE" /> in parallel with <MathFormula formula="RL" />
                                </td>
                                <td className="py-2 px-3">
                                  Single block <MathFormula formula="R'E = RE ∥ RL" />
                                </td>
                                <td className="py-2 px-3">
                                  With <MathFormula formula="CC2" /> shorted, <MathFormula formula="RE" /> and <MathFormula formula="RL" /> connect between the same two nodes (<MathFormula formula="E2" /> and AC GND), so they combine into <MathFormula formula="R'E" />.
                                </td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 font-medium text-slate-900">
                                  <MathFormula formula="CC1" /> short &amp; <MathFormula formula="RB = R1 ∥ R2" />
                                </td>
                                <td className="py-2 px-3">
                                  Omitted while probing <MathFormula formula="Rib1" />
                                </td>
                                <td className="py-2 px-3">
                                  <MathFormula formula="RB" /> shunts node <MathFormula formula="B1" /> to ground <em>outside</em> the transistor pair. We isolate <MathFormula formula="Rib1" /> here, then put <MathFormula formula="RB" /> back in parallel (<MathFormula formula="Ri = RB ∥ Rib1" />) in Tab 4.
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* C. Why Looking Into a Base Multiplies Resistance by (β + 1) */}
                      <DerivationBoard
                        heading="Why Resistance Multiplies by (β + 1) Across Each T-Model"
                        subtitle="A quick KVL + Ohm’s law proof showing why each emitter resistor looks (β + 1)× larger from the base"
                        steps={[
                          {
                            label: 'Write the voltage from base B to AC ground (single CC stage)',
                            equation: <Eq expr="vx = ie·re + ie·RE = ie·(re + RE)" />,
                            supportTitle: 'T-model KVL loop',
                            supportNote: 'Both re and the emitter load RE carry the same emitter current ie.',
                          },
                          {
                            label: 'Relate base current ib to emitter current ie',
                            equation: (
                              <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                <Eq expr="ie = ib + β·ib = (β + 1)·ib" />
                                <Eq expr="   ⇒   ib = " />
                                <Frac num={<Eq expr="ie" />} den={<Eq expr="β + 1" />} />
                              </span>
                            ),
                            supportTitle: 'KCL at the emitter node',
                            supportNote: 'The β·ib source supplies most of ie, so the base only feeds 1/(β+1) of it.',
                          },
                          {
                            label: 'Divide base voltage vx by base current ib',
                            equation: (
                              <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                                <Eq expr="R(base) = " />
                                <Frac num={<Eq expr="vx" />} den={<Eq expr="ib" />} />
                                <Eq expr=" = " />
                                <Frac
                                  num={<Eq expr="(β + 1)·ib·(re + RE)" />}
                                  den={<Eq expr="ib" />}
                                />
                              </span>
                            ),
                            supportTitle: 'Same voltage, smaller current',
                            supportNote: 'Because ib is (β+1)× smaller than ie, the resistance seen at the base is (β+1)× larger.',
                          },
                        ]}
                        finalExpression={
                          <EqBox variant="final">
                            <Eq expr="R(seen at B) = (β + 1)·(re + RE)" />
                          </EqBox>
                        }
                        physicalInterpretation={
                          <div className="space-y-2">
                            <p>
                              <strong>Apply twice in the Darlington T-model (Tab 3):</strong>
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 not-italic">
                              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5 text-xs text-emerald-950 space-y-1">
                                <div className="font-mono font-bold text-emerald-800">
                                  REFLECTION 1 · ACROSS Q2 (E2 → B2)
                                </div>
                                <div className="font-serif text-[14px] text-slate-900">
                                  <Eq expr="Rib2 = (β2 + 1)·(re2 + R'E)" />
                                </div>
                                <p className="text-[11.5px] text-emerald-900">
                                  Since <MathFormula formula="E1 = B2" />, this entire resistance sits on <MathFormula formula="Q1" />’s emitter.
                                </p>
                              </div>
                              <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-2.5 text-xs text-indigo-950 space-y-1">
                                <div className="font-mono font-bold text-indigo-800">
                                  REFLECTION 2 · ACROSS Q1 (E1 → B1)
                                </div>
                                <div className="font-serif text-[14px] text-slate-900">
                                  <Eq expr="Rib1 = (β1 + 1)·(re1 + Rib2)" />
                                </div>
                                <p className="text-[11.5px] text-indigo-900">
                                  Substituting <MathFormula formula="Rib2" /> gives the double factor <MathFormula formula="(β1+1)(β2+1) ≈ β1·β2" />.
                                </p>
                              </div>
                            </div>
                          </div>
                        }
                      />

                      {/* D. Quick Numerical Intuition Check (Forward Rib1 & Reverse Ro) */}
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                        <div className="text-xs font-mono font-bold text-[#102a4c]">
                          QUICK CHECK WITH TYPICAL VALUES: <MathFormula formula="β1 = β2 = 100" />, <MathFormula formula="IE2 = 5 mA" /> (<MathFormula formula="re2 = 5 Ω" />, <MathFormula formula="re1 ≈ 505 Ω" />), <MathFormula formula="R'E = 1 kΩ" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                          <div className="rounded-lg bg-white border border-emerald-200 p-2.5 space-y-1">
                            <div className="font-semibold text-emerald-800">
                              Forward (Looking into Base B1 → High Rib1)
                            </div>
                            <div className="text-slate-700 leading-relaxed">
                              <MathFormula formula="Rib2 = 101 × (5 + 1000) ≈ 101.5 kΩ" />
                              <br />
                              <MathFormula formula="Rib1 = 101 × (505 + 101,505) ≈ 10.3 MΩ" />{' '}
                              <span className="text-slate-500">(≈ <MathFormula formula="β1·β2·R'E = 10 MΩ" />)</span>
                            </div>
                          </div>
                          <div className="rounded-lg bg-white border border-slate-300 p-2.5 space-y-1">
                            <div className="font-semibold text-slate-800">
                              Reverse (Looking into Emitter E2, Rsig = 10 kΩ → Low Ro)
                            </div>
                            <div className="text-slate-700 leading-relaxed">
                              At <MathFormula formula="E1" />: <MathFormula formula="re1 + 10 kΩ / 101 ≈ 505 + 99 = 604 Ω" />
                              <br />
                              At <MathFormula formula="E2" />: <MathFormula formula="re2 + 604 / 101 ≈ 5 + 6.0 ≈ 11 Ω" />{' '}
                              <span className="text-slate-500">(rule of thumb: divides twice)</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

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
                            A small base current <MathFormula formula="ib1" /> is amplified sequentially by <MathFormula formula="Q1" /> and <MathFormula formula="Q2" />. Two matched BJTs with <MathFormula formula="β = 100" /> behave like a composite transistor with <MathFormula formula="βD ≈ 10,000" />, with a doubled DC turn-on voltage <MathFormula formula="VBE(total) = VBE1 + VBE2 ≈ 1.4 V" />.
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
                            A Darlington follower incurs a higher internal resistance (<MathFormula formula="2·re2" /> instead of <MathFormula formula="re" />) to obtain high current gain and input impedance. Its voltage gain remains slightly below <MathFormula formula="+1" /> with zero phase inversion.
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
