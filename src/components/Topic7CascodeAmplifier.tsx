import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Cpu,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { MathFormula, RichMathText, formatProseNotation, renderSvgNotation } from './MathFormula';
import { DerivationBoard, Eq, EqBox, Frac } from './DerivationBoard';

interface Topic7CascodeAmplifierProps {
  onAskTutor: (prompt: string) => void;
}

type CascodeBlockId = 'q1' | 'q2' | 'cb' | 'bias';
type CascodeDerivStep = 1 | 2 | 3 | 4;

interface BlockSpec {
  id: CascodeBlockId;
  tabLabel: string;
  title: string;
  dcRole: string;
  acRole: string;
  keyEquation: string;
}

const CASCODE_BLOCKS: BlockSpec[] = [
  {
    id: 'q1',
    tabLabel: 'Q1 · CE Input',
    title: 'Q1 · Common-Emitter Input Stage',
    dcRole: 'Carries the shared DC current `IC1` in the active region.',
    acRole: 'Converts input voltage `vi` into current `ic1 = gm1 · vπ1`.',
    keyEquation: 'Av1 ≈ −1',
  },
  {
    id: 'q2',
    tabLabel: 'Q2 · CB Output',
    title: 'Q2 · Common-Base Output Stage',
    dcRole: 'Stacks above `Q1` sharing the same DC current (`IE2 ≈ IC1`).',
    acRole: 'Buffers `ic1` directly to the load without phase inversion.',
    keyEquation: 'Av2 = +gm2 · (RC ∥ RL)',
  },
  {
    id: 'cb',
    tabLabel: 'CB · Base Bypass',
    title: 'CB · Base Bypass Capacitor',
    dcRole: 'Blocks DC so `VB2` stays fixed at the divider voltage.',
    acRole: 'Grounds `Q2`’s base for AC signals (`vb2 = 0`).',
    keyEquation: 'vb2 = 0 V (AC)',
  },
  {
    id: 'bias',
    tabLabel: 'R1–R3 · Bias Chain',
    title: 'R1–R3 · Bias Divider & RE',
    dcRole: 'Sets `VB2 > VB1` and keeps DC bias current stable.',
    acRole: '`CE` bypasses `RE`, setting the input resistance.',
    keyEquation: 'Ri = R2 ∥ R3 ∥ rπ1',
  },
];

interface DerivStepInfo {
  step: CascodeDerivStep;
  shortTitle: string;
  heading: string;
  bullets: string[];
}

const CASCODE_DERIV_STEPS: DerivStepInfo[] = [
  {
    step: 1,
    shortTitle: '1. Full Circuit',
    heading: 'Start With the Stacked CE–CB BJT Cascode Circuit',
    bullets: [
      '`Q1` (bottom) is wired in **Common-Emitter (CE)** mode; `Q2` (top) is stacked directly on `Q1`’s collector in **Common-Base (CB)** mode.',
      'Both transistors share the same DC bias current (`IC1 ≈ IC2`), so `gm1 ≈ gm2 = gm` and `re2 = 1/gm`.',
      'Four capacitors (`CC1, CC2, CE, CB`) separate DC biasing from the AC signal path.',
    ],
  },
  {
    step: 2,
    shortTitle: '2. Short Caps & +VCC',
    heading: 'Apply Midband AC Rules (Short All Capacitors & Ground +VCC)',
    bullets: [
      'Set `+VCC = 0` (AC ground) and replace `CC1, CC2, CE, CB` with AC short circuits.',
      'Because `CB` is shorted, **`Q2`’s base (`B2`) connects straight to AC ground (`vb2 = 0`)**—locking `Q2` into Common-Base mode.',
      'Because `CE` is shorted, `Q1`’s emitter (`E1`) connects straight to AC ground, while `RC` folds down in parallel with `RL` (`R\'L = RC ∥ RL`).',
    ],
  },
  {
    step: 3,
    shortTitle: '3. Hybrid-π + T-Model',
    heading: 'Replace Q1 With Hybrid-π and Q2 With Common-Base T-Model',
    bullets: [
      'Use **Hybrid-π** for `Q1` (CE): input resistance `rπ1` and collector current source `gm1 · vπ1`.',
      'Use the **T-Model** for `Q2` (CB): looking into `Q2`’s emitter (`E2`) with `B2` grounded yields a low input resistance **`re2 = 1/gm2`**.',
      'This makes the cascode trick visually obvious: `Q1`’s collector feeds straight into `re2`, so `ie2 = ic1 = gm1 · vπ1`.',
    ],
  },
  {
    step: 4,
    shortTitle: '4. Final AC Model & Equations',
    heading: 'Extract Stage Gains, Miller Capacitance, and Output Resistance',
    bullets: [
      '**Input Port (`Q1` Base):** `CB` shorts `B2` to AC ground (bypassing `R1`), while `CE` bypasses `RE`, so `vi = vπ1` sees **`Ri = R2 ∥ R3 ∥ rπ1`**.',
      '**Miller Reduction:** `Q1` drives `Q2`’s low emitter resistance `re2 = 1/gm2`, clamping **`Av1 ≈ −1`** so `Cµ1` presents only **`2·Cµ1`** instead of `(1 + |Av|)·Cµ1`.',
      '**Full Gain & High `Rout`:** `Q2` acts as a non-inverting current buffer (`Av2 = +gm2·R\'L`), restoring full CE gain **`Av = −gm1·R\'L`** while `Q1`’s `ro1` boosts `Q2`’s collector resistance toward `β2·ro2`.',
    ],
  },
];

/* ============================================================================
 * STEP 01: FULL-WIDTH PROJECTOR-CLEAR CASCODE SCHEMATIC WITH LIVE HIGHLIGHT
 * ==========================================================================*/
const CascodeSchematicSvg: React.FC<{ activeBlock: CascodeBlockId }> = ({
  activeBlock,
}) => {
  const isQ1 = activeBlock === 'q1';
  const isQ2 = activeBlock === 'q2';
  const isCb = activeBlock === 'cb';
  const isBias = activeBlock === 'bias';

  return (
    <svg
      viewBox="0 0 820 336"
      className="w-full h-auto block"
      role="img"
      aria-label="BJT Cascode amplifier schematic showing bottom Common-Emitter transistor Q1 stacked under top Common-Base transistor Q2 with base bypass capacitor CB and three-resistor bias network"
    >
      {/* Interactive Highlight Zones */}
      {isBias && (
        <rect
          x="182"
          y="36"
          width="118"
          height="268"
          rx="12"
          fill="#eef2ff"
          stroke="#4f46e5"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isCb && (
        <rect
          x="292"
          y="108"
          width="126"
          height="196"
          rx="12"
          fill="#ecfeff"
          stroke="#0284c7"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isQ2 && (
        <rect
          x="432"
          y="36"
          width="190"
          height="132"
          rx="12"
          fill="#ecfdf5"
          stroke="#059669"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isQ1 && (
        <rect
          x="432"
          y="174"
          width="190"
          height="130"
          rx="12"
          fill="#fef2f2"
          stroke="#e11d48"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}

      {/* Top +VCC Rail */}
      <line x1="210" y1="24" x2="620" y2="24" stroke="#b91c1c" strokeWidth="3" />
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
      <line x1="44" y1="312" x2="770" y2="312" stroke="#0f172a" strokeWidth="2.8" />
      <text
        x="778"
        y="317"
        fill="#334155"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        GND
      </text>

      {/* AC Input Source vi + CC1 */}
      <circle cx="64" cy="218" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
      <path
        d="M 54 218 Q 59 209 64 218 T 74 218"
        fill="none"
        stroke="#4f46e5"
        strokeWidth="2.2"
      />
      <line x1="64" y1="236" x2="64" y2="312" stroke="#334155" strokeWidth="2.2" />
      <text
        x="64"
        y="192"
        textAnchor="middle"
        fill="#4f46e5"
        fontSize="13.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('vi', 13.5)}
      </text>
      <line x1="82" y1="218" x2="128" y2="218" stroke="#4f46e5" strokeWidth="2.4" />
      {/* CC1 plates */}
      <line x1="128" y1="202" x2="128" y2="234" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="140" y1="202" x2="140" y2="234" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="140" y1="218" x2="244" y2="218" stroke="#4f46e5" strokeWidth="2.4" />
      <text
        x="134"
        y="194"
        textAnchor="middle"
        fill="#0369a1"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('CC1', 12.5)}
      </text>

      {/* 3-Resistor Voltage Divider Chain: R1, R2, R3 at x=244 */}
      <line x1="244" y1="24" x2="244" y2="54" stroke="#0f172a" strokeWidth="2.2" />
      <rect
        x="234"
        y="54"
        width="20"
        height="44"
        rx="3"
        fill="#ffffff"
        stroke={isBias ? '#4f46e5' : '#0f172a'}
        strokeWidth="2.2"
      />
      <text
        x="224"
        y="81"
        textAnchor="end"
        fill={isBias ? '#4338ca' : '#0f172a'}
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('R1', 13)}
      </text>

      <line x1="244" y1="98" x2="244" y2="148" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="244" cy="126" r="4.5" fill="#0284c7" />
      <text
        x="232"
        y="130"
        textAnchor="end"
        fill="#0369a1"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('VB2', 12)}
      </text>

      <rect
        x="234"
        y="148"
        width="20"
        height="44"
        rx="3"
        fill="#ffffff"
        stroke={isBias ? '#4f46e5' : '#0f172a'}
        strokeWidth="2.2"
      />
      <text
        x="224"
        y="175"
        textAnchor="end"
        fill={isBias ? '#4338ca' : '#0f172a'}
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('R2', 13)}
      </text>

      <line x1="244" y1="192" x2="244" y2="244" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="244" cy="218" r="4.5" fill="#4f46e5" />
      <text
        x="232"
        y="212"
        textAnchor="end"
        fill="#4338ca"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('VB1', 12)}
      </text>

      <rect
        x="234"
        y="244"
        width="20"
        height="42"
        rx="3"
        fill="#ffffff"
        stroke={isBias ? '#4f46e5' : '#0f172a'}
        strokeWidth="2.2"
      />
      <text
        x="224"
        y="270"
        textAnchor="end"
        fill={isBias ? '#4338ca' : '#0f172a'}
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('R3', 13)}
      </text>
      <line x1="244" y1="286" x2="244" y2="312" stroke="#0f172a" strokeWidth="2.2" />

      {/* Base Connections: VB2 -> Q2 Base (with CB to GND) and VB1 -> Q1 Base */}
      <line x1="244" y1="126" x2="466" y2="126" stroke="#0284c7" strokeWidth="2.4" />
      <circle cx="348" cy="126" r="4" fill="#0284c7" />
      {/* Base Bypass Capacitor CB */}
      <line x1="348" y1="126" x2="348" y2="232" stroke="#0284c7" strokeWidth="2.4" />
      <line x1="330" y1="232" x2="366" y2="232" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="330" y1="244" x2="366" y2="244" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="348" y1="244" x2="348" y2="312" stroke="#0284c7" strokeWidth="2.4" />
      <text
        x="374"
        y="236"
        fill="#0369a1"
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('CB', 13)}
      </text>
      <text
        x="374"
        y="253"
        fill="#0369a1"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        (AC GND)
      </text>

      {/* VB1 -> Q1 Base */}
      <line x1="244" y1="218" x2="466" y2="218" stroke="#4f46e5" strokeWidth="2.4" />

      {/* STACKED COLLECTOR-EMITTER COLUMN AT x=512 */}
      {/* RC */}
      <line x1="512" y1="24" x2="512" y2="44" stroke="#0f172a" strokeWidth="2.4" />
      <rect
        x="502"
        y="44"
        width="20"
        height="42"
        rx="3"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2.2"
      />
      <text
        x="530"
        y="70"
        fill="#0f172a"
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('RC', 13)}
      </text>
      <line x1="512" y1="86" x2="512" y2="106" stroke="#0f172a" strokeWidth="2.4" />
      <circle cx="512" cy="96" r="4.5" fill="#059669" />

      {/* TOP TRANSISTOR Q2 (Common-Base) */}
      <circle
        cx="488"
        cy="126"
        r="24"
        fill="#ffffff"
        stroke={isQ2 ? '#059669' : '#0f172a'}
        strokeWidth={isQ2 ? '2.8' : '2.2'}
      />
      <line x1="476" y1="112" x2="476" y2="140" stroke="#0f172a" strokeWidth="3.2" />
      <line x1="464" y1="126" x2="476" y2="126" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="476" y1="119" x2="512" y2="106" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="476" y1="133" x2="512" y2="146" stroke="#0f172a" strokeWidth="2.2" />
      {/* NPN Emitter Arrow on Q2 */}
      <polygon points="502,139 510,145 499,146" fill="#0f172a" />
      <text
        x="536"
        y="124"
        fill="#047857"
        fontSize="13.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Q2', 13.5)} (CB)
      </text>
      <text
        x="536"
        y="141"
        fill="#047857"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        Top Stage
      </text>

      {/* DIRECT INTER-STAGE LINK: C1 = E2 (Low-Impedance Node) */}
      <line x1="512" y1="146" x2="512" y2="198" stroke="#d97706" strokeWidth="3.2" />
      <circle cx="512" cy="172" r="4.5" fill="#d97706" />
      <text
        x="524"
        y="176"
        fill="#b45309"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        Node X ({renderSvgNotation('C1 = E2', 11.5)})
      </text>

      {/* BOTTOM TRANSISTOR Q1 (Common-Emitter) */}
      <circle
        cx="488"
        cy="218"
        r="24"
        fill="#ffffff"
        stroke={isQ1 ? '#e11d48' : '#0f172a'}
        strokeWidth={isQ1 ? '2.8' : '2.2'}
      />
      <line x1="476" y1="204" x2="476" y2="232" stroke="#0f172a" strokeWidth="3.2" />
      <line x1="464" y1="218" x2="476" y2="218" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="476" y1="211" x2="512" y2="198" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="476" y1="225" x2="512" y2="238" stroke="#0f172a" strokeWidth="2.2" />
      {/* NPN Emitter Arrow on Q1 */}
      <polygon points="502,231 510,237 499,238" fill="#0f172a" />
      <text
        x="536"
        y="216"
        fill="#be123c"
        fontSize="13.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Q1', 13.5)} (CE)
      </text>
      <text
        x="536"
        y="233"
        fill="#be123c"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        Bottom Stage
      </text>

      {/* RE || CE below Q1 */}
      <line x1="512" y1="238" x2="512" y2="254" stroke="#0f172a" strokeWidth="2.2" />
      <rect
        x="502"
        y="254"
        width="20"
        height="36"
        rx="3"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2.2"
      />
      <text
        x="494"
        y="277"
        textAnchor="end"
        fill="#0f172a"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('RE', 12.5)}
      </text>
      <line x1="512" y1="290" x2="512" y2="312" stroke="#0f172a" strokeWidth="2.2" />

      {/* CE bypass */}
      <circle cx="512" cy="246" r="3.5" fill="#059669" />
      <line x1="512" y1="246" x2="574" y2="246" stroke="#059669" strokeWidth="2.2" />
      <line x1="574" y1="246" x2="574" y2="268" stroke="#059669" strokeWidth="2.2" />
      <line x1="558" y1="268" x2="590" y2="268" stroke="#059669" strokeWidth="3.2" />
      <line x1="558" y1="278" x2="590" y2="278" stroke="#059669" strokeWidth="3.2" />
      <line x1="574" y1="278" x2="574" y2="312" stroke="#059669" strokeWidth="2.2" />
      <text
        x="598"
        y="277"
        fill="#047857"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('CE', 12.5)}
      </text>

      {/* Output CC2 -> RL -> vo */}
      <line x1="512" y1="96" x2="646" y2="96" stroke="#059669" strokeWidth="2.4" />
      <line x1="646" y1="80" x2="646" y2="112" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="658" y1="80" x2="658" y2="112" stroke="#0284c7" strokeWidth="3.2" />
      <text
        x="652"
        y="72"
        textAnchor="middle"
        fill="#0369a1"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('CC2', 12.5)}
      </text>
      <line x1="658" y1="96" x2="730" y2="96" stroke="#059669" strokeWidth="2.4" />
      <circle cx="716" cy="96" r="4.5" fill="#059669" />
      <line x1="716" y1="96" x2="716" y2="156" stroke="#0f172a" strokeWidth="2.2" />
      <rect
        x="706"
        y="156"
        width="20"
        height="50"
        rx="3"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2.2"
      />
      <text
        x="734"
        y="186"
        fill="#0f172a"
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('RL', 13)}
      </text>
      <line x1="716" y1="206" x2="716" y2="312" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="736" cy="96" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
      <text
        x="752"
        y="101"
        fill="#047857"
        fontSize="14.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('vo', 14.5)}
      </text>

      {/* Shared DC Current Arrow Callout */}
      <text
        x="62"
        y="62"
        fill="#475569"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        Same DC Bias Current:
      </text>
      <text
        x="62"
        y="80"
        fill="#0f172a"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('IC1 ≈ IC2  ⇒  gm1 ≈ gm2', 12.5)}
      </text>

      {/* Connection Junction Dots (+VCC rail & GND rail) */}
      <circle cx="244" cy="24" r="3.8" fill="#b91c1c" />
      <circle cx="512" cy="24" r="3.8" fill="#b91c1c" />
      <circle cx="64" cy="312" r="3.8" fill="#0f172a" />
      <circle cx="244" cy="312" r="3.8" fill="#0f172a" />
      <circle cx="348" cy="312" r="3.8" fill="#0f172a" />
      <circle cx="512" cy="312" r="3.8" fill="#0f172a" />
      <circle cx="574" cy="312" r="3.8" fill="#0f172a" />
      <circle cx="716" cy="312" r="3.8" fill="#0f172a" />
    </svg>
  );
};

/* ============================================================================
 * STEP 02: 4-STEP VISUAL AC EQUIVALENT DERIVATION DIAGRAM (PROJECTOR-CLEAR)
 * ==========================================================================*/
const CascodeAcDerivationDiagram: React.FC<{ step: CascodeDerivStep }> = ({ step }) => {
  if (step === 1) {
    return (
      <svg
        viewBox="0 0 820 270"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 1: Full BJT Cascode circuit showing CE transistor Q1 stacked under CB transistor Q2"
      >
        {/* +VCC Rail */}
        <line x1="170" y1="22" x2="570" y2="22" stroke="#b91c1c" strokeWidth="3" />
        <text x="582" y="27" fill="#b91c1c" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('VCC', 13.5)} (DC)
        </text>
        {/* GND */}
        <line x1="40" y1="248" x2="770" y2="248" stroke="#0f172a" strokeWidth="2.8" />

        {/* vi + CC1 */}
        <circle cx="72" cy="176" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="72" y="181" textAnchor="middle" fill="#4f46e5" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 12.5)}
        </text>
        <line x1="72" y1="191" x2="72" y2="248" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="87" y1="176" x2="132" y2="176" stroke="#4f46e5" strokeWidth="2.4" />
        <line x1="132" y1="162" x2="132" y2="190" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="143" y1="162" x2="143" y2="190" stroke="#0284c7" strokeWidth="3.2" />
        <text x="137" y="154" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1', 12)}
        </text>
        <line x1="143" y1="176" x2="430" y2="176" stroke="#4f46e5" strokeWidth="2.4" />

        {/* Divider R1, R2, R3 */}
        <line x1="210" y1="22" x2="210" y2="248" stroke="#334155" strokeWidth="2" />
        <rect x="201" y="42" width="18" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="193" y="63" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R1', 12)}
        </text>
        <rect x="201" y="122" width="18" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="193" y="143" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2', 12)}
        </text>
        <rect x="201" y="198" width="18" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="193" y="219" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R3', 12)}
        </text>

        {/* VB2 -> Q2 Base + CB */}
        <line x1="210" y1="98" x2="430" y2="98" stroke="#0284c7" strokeWidth="2.4" />
        <circle cx="316" cy="98" r="4" fill="#0284c7" />
        <line x1="316" y1="98" x2="316" y2="196" stroke="#0284c7" strokeWidth="2.4" />
        <line x1="300" y1="196" x2="332" y2="196" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="300" y1="206" x2="332" y2="206" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="316" y1="206" x2="316" y2="248" stroke="#0284c7" strokeWidth="2.4" />
        <text x="340" y="206" fill="#0369a1" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CB', 12.5)}
        </text>

        {/* RC -> Q2 -> Q1 -> RE || CE */}
        <line x1="468" y1="22" x2="468" y2="36" stroke="#0f172a" strokeWidth="2.4" />
        <rect x="459" y="36" width="18" height="30" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="484" y="56" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC', 12.5)}
        </text>
        <line x1="468" y1="66" x2="468" y2="82" stroke="#0f172a" strokeWidth="2.4" />

        {/* Q2 */}
        <circle cx="448" cy="98" r="19" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
        <line x1="438" y1="86" x2="438" y2="110" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="438" y1="92" x2="468" y2="82" stroke="#0f172a" strokeWidth="2" />
        <line x1="438" y1="104" x2="468" y2="114" stroke="#0f172a" strokeWidth="2" />
        <text x="488" y="102" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 13)} (CB)
        </text>

        {/* Stacked C1-E2 wire */}
        <line x1="468" y1="114" x2="468" y2="160" stroke="#d97706" strokeWidth="3" />

        {/* Q1 */}
        <circle cx="448" cy="176" r="19" fill="#fef2f2" stroke="#e11d48" strokeWidth="2.4" />
        <line x1="438" y1="164" x2="438" y2="188" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="438" y1="170" x2="468" y2="160" stroke="#0f172a" strokeWidth="2" />
        <line x1="438" y1="182" x2="468" y2="192" stroke="#0f172a" strokeWidth="2" />
        <text x="488" y="180" fill="#be123c" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 13)} (CE)
        </text>

        {/* RE || CE */}
        <line x1="468" y1="192" x2="468" y2="206" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="459" y="206" width="18" height="28" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <line x1="468" y1="234" x2="468" y2="248" stroke="#0f172a" strokeWidth="2.2" />
        <text x="452" y="224" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 12)}
        </text>
        <line x1="468" y1="198" x2="528" y2="198" stroke="#059669" strokeWidth="2.2" />
        <line x1="528" y1="198" x2="528" y2="216" stroke="#059669" strokeWidth="2.2" />
        <line x1="514" y1="216" x2="542" y2="216" stroke="#059669" strokeWidth="3" />
        <line x1="514" y1="226" x2="542" y2="226" stroke="#059669" strokeWidth="3" />
        <line x1="528" y1="226" x2="528" y2="248" stroke="#059669" strokeWidth="2.2" />
        <text x="548" y="226" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CE', 12)}
        </text>

        {/* Output CC2 -> RL -> vo */}
        <line x1="468" y1="74" x2="612" y2="74" stroke="#059669" strokeWidth="2.4" />
        <line x1="612" y1="60" x2="612" y2="88" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="623" y1="60" x2="623" y2="88" stroke="#0284c7" strokeWidth="3.2" />
        <text x="617" y="52" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2', 12)}
        </text>
        <line x1="623" y1="74" x2="722" y2="74" stroke="#059669" strokeWidth="2.4" />
        <line x1="696" y1="74" x2="696" y2="128" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="687" y="128" width="18" height="44" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="714" y="155" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 12.5)}
        </text>
        <line x1="696" y1="172" x2="696" y2="248" stroke="#0f172a" strokeWidth="2.2" />
        <text x="734" y="79" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 14)}
        </text>

        {/* Connection Junction Dots */}
        <circle cx="210" cy="22" r="3.6" fill="#b91c1c" />
        <circle cx="468" cy="22" r="3.6" fill="#b91c1c" />
        <circle cx="210" cy="98" r="3.6" fill="#0284c7" />
        <circle cx="210" cy="176" r="3.6" fill="#4f46e5" />
        <circle cx="468" cy="74" r="3.6" fill="#059669" />
        <circle cx="468" cy="198" r="3.6" fill="#059669" />
        <circle cx="696" cy="74" r="3.6" fill="#059669" />
        <circle cx="72" cy="248" r="3.6" fill="#0f172a" />
        <circle cx="210" cy="248" r="3.6" fill="#0f172a" />
        <circle cx="316" cy="248" r="3.6" fill="#0f172a" />
        <circle cx="468" cy="248" r="3.6" fill="#0f172a" />
        <circle cx="528" cy="248" r="3.6" fill="#0f172a" />
        <circle cx="696" cy="248" r="3.6" fill="#0f172a" />
      </svg>
    );
  }

  if (step === 2) {
    return (
      <svg
        viewBox="0 0 820 278"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 2: Midband AC reduced Cascode schematic with NPN transistors Q1 and Q2, shorted CC1, CC2, CE, and CB capacitors, R2 parallel R3 at Q1 base, and RC parallel RL at Q2 collector"
      >
        {/* Top Banner */}
        <rect x="18" y="10" width="784" height="28" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.5" />
        <text x="410" y="29" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC RULES:  {renderSvgNotation('CC1, CC2, CE, CB = SHORT', 12)}   |   +{renderSvgNotation('VCC', 12)} = AC GND   ⇒   {renderSvgNotation('vb2 = 0', 12)} &amp; {renderSvgNotation('ve1 = 0', 12)}
        </text>

        {/* Bottom AC Ground Rail */}
        <line x1="36" y1="246" x2="782" y2="246" stroke="#0f172a" strokeWidth="2.8" />
        {/* Schematic Earth Symbol */}
        <line x1="68" y1="246" x2="68" y2="253" stroke="#0f172a" strokeWidth="2.4" />
        <line x1="58" y1="253" x2="78" y2="253" stroke="#0f172a" strokeWidth="2.4" />
        <line x1="62" y1="258" x2="74" y2="258" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="65" y1="263" x2="71" y2="263" stroke="#0f172a" strokeWidth="2" />
        <text x="780" y="264" textAnchor="end" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC GROUND (0 V)
        </text>

        {/* Input vi -> CC1 SHORT -> Q1 Base (B1) */}
        <text x="68" y="152" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +
        </text>
        <circle cx="68" cy="174" r="17" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="68" y="179" textAnchor="middle" fill="#4f46e5" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 13)}
        </text>
        <text x="68" y="203" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          −
        </text>
        <line x1="68" y1="191" x2="68" y2="246" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="85" y1="174" x2="438" y2="174" stroke="#4f46e5" strokeWidth="2.6" />
        <text x="148" y="164" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1', 10.5)} SHORT
        </text>

        {/* R2 || R3 to AC GND (since B2 is shorted to AC GND via CB) */}
        <circle cx="218" cy="174" r="4" fill="#0f172a" />
        <line x1="218" y1="174" x2="218" y2="192" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="188" y="192" width="60" height="34" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="218" y="213" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2 ∥ R3', 11.5)}
        </text>
        <line x1="218" y1="226" x2="218" y2="246" stroke="#0f172a" strokeWidth="2.2" />

        {/* CB SHORT: Q2 Base (B2) straight to AC GND (hopping over vi wire) */}
        <line x1="438" y1="102" x2="330" y2="102" stroke="#0284c7" strokeWidth="2.6" />
        <circle cx="408" cy="102" r="3.5" fill="#0284c7" />
        <text x="378" y="92" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vb2 = 0', 10.5)}
        </text>
        <line x1="330" y1="102" x2="330" y2="166" stroke="#0284c7" strokeWidth="2.6" />
        <path d="M 330 166 A 8 8 0 0 1 330 182" fill="none" stroke="#0284c7" strokeWidth="2.6" />
        <line x1="330" y1="182" x2="330" y2="246" stroke="#0284c7" strokeWidth="2.6" />
        <text x="320" y="132" textAnchor="end" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CB', 10.5)} SHORT
        </text>
        <text x="320" y="146" textAnchor="end" fill="#64748b" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ({renderSvgNotation('R1', 9.5)} bypassed)
        </text>

        {/* Q2 NPN Transistor (CB Stage - Top) */}
        <circle cx="448" cy="102" r="21" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
        <line x1="438" y1="89" x2="438" y2="115" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="438" y1="96" x2="468" y2="84" stroke="#0f172a" strokeWidth="2.1" />
        <line x1="438" y1="108" x2="468" y2="120" stroke="#0f172a" strokeWidth="2.1" />
        <polygon points="464,118 455,119 458,111" fill="#0f172a" />
        <text x="479" y="106" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 12.5)} (CB)
        </text>

        {/* Interstage Stacked Wire: C1 -> E2 */}
        <line x1="468" y1="120" x2="468" y2="156" stroke="#d97706" strokeWidth="3" />
        <circle cx="468" cy="138" r="3.6" fill="#d97706" />
        <text x="458" y="142" textAnchor="end" fill="#92400e" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C1=E2', 10)}
        </text>
        <text x="479" y="142" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ic1 ≈ ie2', 10.5)}
        </text>

        {/* Q1 NPN Transistor (CE Stage - Bottom) */}
        <text x="404" y="165" textAnchor="middle" fill="#312e81" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('B1', 10)}
        </text>
        <circle cx="448" cy="174" r="21" fill="#fef2f2" stroke="#e11d48" strokeWidth="2.4" />
        <line x1="438" y1="161" x2="438" y2="187" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="438" y1="168" x2="468" y2="156" stroke="#0f172a" strokeWidth="2.1" />
        <line x1="438" y1="180" x2="468" y2="192" stroke="#0f172a" strokeWidth="2.1" />
        <polygon points="464,190 455,191 458,183" fill="#0f172a" />
        <text x="479" y="179" fill="#be123c" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 12.5)} (CE)
        </text>

        {/* CE SHORT: Q1 Emitter (E1) straight to AC GND */}
        <line x1="468" y1="192" x2="468" y2="246" stroke="#059669" strokeWidth="2.8" />
        <text x="479" y="220" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CE', 10.5)} SHORT
        </text>
        <text x="479" y="234" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ({renderSvgNotation('ve1 = 0, RE', 9.5)} bypassed)
        </text>

        {/* Collector C2 -> CC2 SHORT -> RC || RL -> vo */}
        <line x1="468" y1="84" x2="468" y2="68" stroke="#059669" strokeWidth="2.6" />
        <line x1="468" y1="68" x2="754" y2="68" stroke="#059669" strokeWidth="2.6" />
        <text x="478" y="60" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C2', 10)}
        </text>
        <text x="562" y="59" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2', 10.5)} SHORT
        </text>

        {/* RC folded down from +VCC (AC GND) in parallel with RL */}
        <text x="664" y="96" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'L = RC ∥ RL", 10)}
        </text>
        <circle cx="628" cy="68" r="4" fill="#0f172a" />
        <line x1="628" y1="68" x2="628" y2="128" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="614" y="128" width="28" height="48" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="606" y="150" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC', 11.5)}
        </text>
        <text x="606" y="164" textAnchor="end" fill="#64748b" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          (to +VCC=0)
        </text>
        <line x1="628" y1="176" x2="628" y2="246" stroke="#0f172a" strokeWidth="2.2" />

        <circle cx="700" cy="68" r="4" fill="#0f172a" />
        <line x1="700" y1="68" x2="700" y2="128" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="686" y="128" width="28" height="48" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="722" y="156" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 11.5)}
        </text>
        <line x1="700" y1="176" x2="700" y2="246" stroke="#0f172a" strokeWidth="2.2" />

        {/* Output Terminal vo */}
        <circle cx="760" cy="68" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
        <text x="772" y="73" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 14)}
        </text>

        {/* Connection Junction Dots (AC GND rail) */}
        <circle cx="68" cy="246" r="3.8" fill="#0f172a" />
        <circle cx="218" cy="246" r="3.8" fill="#0f172a" />
        <circle cx="330" cy="246" r="3.8" fill="#0f172a" />
        <circle cx="468" cy="246" r="3.8" fill="#0f172a" />
        <circle cx="628" cy="246" r="3.8" fill="#0f172a" />
        <circle cx="700" cy="246" r="3.8" fill="#0f172a" />
      </svg>
    );
  }

  if (step === 3) {
    return (
      <svg
        viewBox="0 0 820 270"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 3: Small-signal equivalent circuit using Hybrid-pi model for Q1 and Common-Base T-model for Q2"
      >
        {/* Stage 1 & Stage 2 containers */}
        <rect x="136" y="20" width="268" height="202" rx="10" fill="#fef2f2" fillOpacity="0.45" stroke="#fda4af" strokeWidth="1.8" />
        <text x="270" y="40" textAnchor="middle" fill="#be123c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 12)}: HYBRID-π MODEL (CE)
        </text>

        <rect x="424" y="20" width="320" height="202" rx="10" fill="#ecfdf5" fillOpacity="0.55" stroke="#6ee7b7" strokeWidth="1.8" />
        <text x="584" y="40" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 12)}: COMMON-BASE T-MODEL (CB)
        </text>

        {/* Bottom AC Ground */}
        <line x1="36" y1="234" x2="780" y2="234" stroke="#0f172a" strokeWidth="3" />
        <text x="774" y="256" textAnchor="end" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          COMMON AC GROUND ({renderSvgNotation('E1 = B2 = 0 V', 11.5)})
        </text>

        {/* Input vi */}
        <circle cx="64" cy="126" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="64" y="131" textAnchor="middle" fill="#4f46e5" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 13.5)}
        </text>
        <line x1="64" y1="144" x2="64" y2="234" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="82" y1="126" x2="246" y2="126" stroke="#4f46e5" strokeWidth="2.6" />

        {/* R2 || R3 */}
        <circle cx="176" cy="126" r="4" fill="#0f172a" />
        <line x1="176" y1="126" x2="176" y2="150" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="150" y="150" width="52" height="46" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="176" y="178" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2∥R3', 11.5)}
        </text>
        <line x1="176" y1="196" x2="176" y2="234" stroke="#0f172a" strokeWidth="2.2" />

        {/* rπ1 */}
        <line x1="246" y1="126" x2="246" y2="150" stroke="#4f46e5" strokeWidth="2.4" />
        <rect x="228" y="150" width="36" height="46" rx="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.2" />
        <text x="246" y="178" textAnchor="middle" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('rπ1', 12.5)}
        </text>
        <line x1="246" y1="196" x2="246" y2="234" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="271" y="158" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('vπ1', 12.5)}
        </text>
        <text x="271" y="198" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          −
        </text>

        {/* Q1 Dependent Current Source gm1 * vπ1 */}
        <line x1="348" y1="104" x2="348" y2="132" stroke="#e11d48" strokeWidth="2.6" />
        <polygon points="348,132 374,162 348,192 322,162" fill="#ffffff" stroke="#e11d48" strokeWidth="2.4" />
        <line x1="348" y1="145" x2="348" y2="177" stroke="#e11d48" strokeWidth="2.4" />
        <polygon points="342,171 354,171 348,182" fill="#e11d48" />
        <line x1="348" y1="192" x2="348" y2="234" stroke="#e11d48" strokeWidth="2.6" />
        <text x="348" y="92" textAnchor="middle" fill="#be123c" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm1 · vπ1', 12.5)}
        </text>

        {/* Interstage Wire: C1 -> E2 (into re2) */}
        <line x1="348" y1="104" x2="474" y2="104" stroke="#d97706" strokeWidth="3.2" />
        <circle cx="412" cy="104" r="4.5" fill="#d97706" />
        <text x="412" y="88" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vc1', 12)}
        </text>

        {/* Q2 Input Resistance re2 = 1/gm2 to AC GND */}
        <line x1="474" y1="104" x2="474" y2="142" stroke="#d97706" strokeWidth="2.6" />
        <rect x="444" y="142" width="60" height="52" rx="5" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
        <text x="474" y="164" textAnchor="middle" fill="#92400e" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('re2', 13)}
        </text>
        <text x="474" y="183" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('= 1/gm2', 10.5)}
        </text>
        <line x1="474" y1="194" x2="474" y2="234" stroke="#d97706" strokeWidth="2.6" />

        {/* Q2 Dependent Current Source α2 * ie2 (pulling down from C2 to GND/E2) */}
        <line x1="590" y1="104" x2="590" y2="132" stroke="#059669" strokeWidth="2.6" />
        <polygon points="590,132 616,162 590,192 564,162" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
        <line x1="590" y1="145" x2="590" y2="177" stroke="#059669" strokeWidth="2.4" />
        <polygon points="584,171 596,171 590,182" fill="#059669" />
        <line x1="590" y1="192" x2="590" y2="234" stroke="#059669" strokeWidth="2.6" />
        <text x="590" y="92" textAnchor="middle" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('α2·ie2 ≈ gm1·vπ1', 12.5)}
        </text>

        {/* Output Load RC || RL -> vo */}
        <line x1="590" y1="104" x2="758" y2="104" stroke="#059669" strokeWidth="2.8" />
        <circle cx="694" cy="104" r="4.5" fill="#059669" />
        <line x1="694" y1="104" x2="694" y2="146" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="664" y="146" width="60" height="48" rx="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
        <text x="694" y="167" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'L =", 12)}
        </text>
        <text x="694" y="184" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC∥RL', 11.5)}
        </text>
        <line x1="694" y1="194" x2="694" y2="234" stroke="#0f172a" strokeWidth="2.2" />

        <circle cx="764" cy="104" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.6" />
        <text x="778" y="109" fill="#047857" fontSize="14.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 14.5)}
        </text>

        {/* Connection Junction Dots (AC GND rail) */}
        <circle cx="64" cy="234" r="3.8" fill="#0f172a" />
        <circle cx="176" cy="234" r="3.8" fill="#0f172a" />
        <circle cx="246" cy="234" r="3.8" fill="#0f172a" />
        <circle cx="348" cy="234" r="3.8" fill="#0f172a" />
        <circle cx="474" cy="234" r="3.8" fill="#0f172a" />
        <circle cx="590" cy="234" r="3.8" fill="#0f172a" />
        <circle cx="694" cy="234" r="3.8" fill="#0f172a" />
      </svg>
    );
  }

  // Step 4: Final Simplified Cascode Small-Signal AC Equivalent Schematic
  return (
    <svg
      viewBox="0 0 920 296"
      className="w-full h-auto block"
      role="img"
      aria-label="Step 4: Final simplified Cascode small-signal AC equivalent schematic showing input current ii splitting into iR2 through R2, iR3 through R3, and ib1 through rpi1 (forming Ri), Miller capacitance CM,in, Stage 1 gm1 vpi1 into re2, Stage 2 alpha2 ie2 into beta2 ro2 parallel R prime L, and output resistance Ro"
    >
      <defs>
        <marker
          id="t7-s4-arrow-amber"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
        </marker>
        <marker
          id="t7-s4-arrow-ro"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#4338ca" />
        </marker>
        <marker
          id="t7-s4-arrow-indigo"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#4338ca" />
        </marker>
        <marker
          id="t7-s4-arrow-slate"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
        </marker>
        <marker
          id="t7-s4-arrow-emerald"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
        </marker>
      </defs>

      {/* Subtle Stage Region Frames */}
      <rect
        x="104"
        y="16"
        width="264"
        height="204"
        rx="10"
        fill="#eef2ff"
        fillOpacity="0.45"
        stroke="#a5b4fc"
        strokeWidth="1.6"
        strokeDasharray="5 3"
      />
      <text
        x="236"
        y="34"
        textAnchor="middle"
        fill="#312e81"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        INPUT PORT ({renderSvgNotation('B1', 11.5)})
      </text>
      <text
        x="236"
        y="51"
        textAnchor="middle"
        fill="#4338ca"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Ri = R2∥R3∥rπ1', 10.5)}
      </text>
      <text
        x="236"
        y="66"
        textAnchor="middle"
        fill="#be123c"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('KCL: ii = iR2 + iR3 + ib1', 10)}
      </text>

      <rect
        x="382"
        y="16"
        width="192"
        height="204"
        rx="10"
        fill="#fef2f2"
        fillOpacity="0.45"
        stroke="#fda4af"
        strokeWidth="1.6"
      />
      <text
        x="478"
        y="34"
        textAnchor="middle"
        fill="#9f1239"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        STAGE 1 · {renderSvgNotation('Q1', 11.5)} (CE)
      </text>
      <text
        x="478"
        y="51"
        textAnchor="middle"
        fill="#be123c"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Av1 = −gm1·re2 ≈ −1', 10.5)}
      </text>

      <rect
        x="594"
        y="16"
        width="272"
        height="204"
        rx="10"
        fill="#ecfdf5"
        fillOpacity="0.5"
        stroke="#6ee7b7"
        strokeWidth="1.6"
      />
      <text
        x="730"
        y="34"
        textAnchor="middle"
        fill="#065f46"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        STAGE 2 · {renderSvgNotation('Q2', 11.5)} (CB) → OUTPUT
      </text>
      <text
        x="730"
        y="51"
        textAnchor="middle"
        fill="#047857"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Av2 = +gm2·(RC∥RL)', 10.5)}
      </text>

      {/* Common AC Ground Rail */}
      <line x1="24" y1="230" x2="896" y2="230" stroke="#0f172a" strokeWidth="2.8" />
      {/* Schematic Earth Symbol */}
      <line x1="44" y1="230" x2="44" y2="237" stroke="#0f172a" strokeWidth="2.4" />
      <line x1="34" y1="237" x2="54" y2="237" stroke="#0f172a" strokeWidth="2.4" />
      <line x1="38" y1="242" x2="50" y2="242" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="41" y1="247" x2="47" y2="247" stroke="#0f172a" strokeWidth="2" />
      <text
        x="894"
        y="246"
        textAnchor="end"
        fill="#334155"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        COMMON AC GROUND ({renderSvgNotation('E1 = B2 = 0 V', 10)})
      </text>

      {/* ==================== INPUT PORT SCHEMATIC ==================== */}
      {/* AC Signal Source vi */}
      <text
        x="44"
        y="112"
        textAnchor="middle"
        fill="#4f46e5"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        +
      </text>
      <circle cx="44" cy="134" r="17" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
      <text
        x="44"
        y="139"
        textAnchor="middle"
        fill="#4f46e5"
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('vi', 13)}
      </text>
      <text
        x="44"
        y="163"
        textAnchor="middle"
        fill="#4f46e5"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        −
      </text>
      <line x1="44" y1="151" x2="44" y2="230" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="44" y1="117" x2="44" y2="96" stroke="#4f46e5" strokeWidth="2.4" />
      {/* Input Top Bus B1 (vi -> R2 -> R3 -> rπ1 -> CM,in) */}
      <line x1="44" y1="96" x2="334" y2="96" stroke="#4f46e5" strokeWidth="2.4" />

      {/* Total Input Current Arrow: ii */}
      <line
        x1="58"
        y1="96"
        x2="94"
        y2="96"
        stroke="#4338ca"
        strokeWidth="2.4"
        markerEnd="url(#t7-s4-arrow-indigo)"
      />
      <text
        x="76"
        y="84"
        textAnchor="middle"
        fill="#4338ca"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('ii', 12)}
      </text>

      {/* Node B1 label */}
      <text
        x="144"
        y="84"
        textAnchor="middle"
        fill="#312e81"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('B1', 10)}
      </text>

      {/* Branch 1: R2 with current iR2 */}
      <circle cx="144" cy="96" r="3.8" fill="#0f172a" />
      <line
        x1="144"
        y1="96"
        x2="144"
        y2="127"
        stroke="#0f172a"
        strokeWidth="2.1"
        markerEnd="url(#t7-s4-arrow-slate)"
      />
      <text
        x="151"
        y="118"
        fill="#0f172a"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('iR2', 10)}
      </text>
      <line x1="144" y1="127" x2="144" y2="136" stroke="#0f172a" strokeWidth="2.1" />
      <rect
        x="128"
        y="136"
        width="32"
        height="46"
        rx="4"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2"
      />
      <text
        x="144"
        y="163"
        textAnchor="middle"
        fill="#0f172a"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('R2', 11.5)}
      </text>
      <line x1="144" y1="182" x2="144" y2="230" stroke="#0f172a" strokeWidth="2.1" />

      {/* Branch 2: R3 with current iR3 */}
      <circle cx="204" cy="96" r="3.8" fill="#0f172a" />
      <line
        x1="204"
        y1="96"
        x2="204"
        y2="127"
        stroke="#0f172a"
        strokeWidth="2.1"
        markerEnd="url(#t7-s4-arrow-slate)"
      />
      <text
        x="211"
        y="118"
        fill="#0f172a"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('iR3', 10)}
      </text>
      <line x1="204" y1="127" x2="204" y2="136" stroke="#0f172a" strokeWidth="2.1" />
      <rect
        x="188"
        y="136"
        width="32"
        height="46"
        rx="4"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2"
      />
      <text
        x="204"
        y="163"
        textAnchor="middle"
        fill="#0f172a"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('R3', 11.5)}
      </text>
      <line x1="204" y1="182" x2="204" y2="230" stroke="#0f172a" strokeWidth="2.1" />

      {/* Branch 3: rπ1 with base current ib1 and voltage vπ1 = vi */}
      <circle cx="264" cy="96" r="3.8" fill="#4f46e5" />
      <line
        x1="264"
        y1="96"
        x2="264"
        y2="127"
        stroke="#4338ca"
        strokeWidth="2.2"
        markerEnd="url(#t7-s4-arrow-indigo)"
      />
      <text
        x="271"
        y="118"
        fill="#4338ca"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('ib1', 10)}
      </text>
      <line x1="264" y1="127" x2="264" y2="136" stroke="#4f46e5" strokeWidth="2.2" />
      <rect
        x="248"
        y="136"
        width="32"
        height="46"
        rx="4"
        fill="#ffffff"
        stroke="#4f46e5"
        strokeWidth="2.2"
      />
      <text
        x="264"
        y="163"
        textAnchor="middle"
        fill="#4338ca"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('rπ1', 11.5)}
      </text>
      <line x1="264" y1="182" x2="264" y2="230" stroke="#4f46e5" strokeWidth="2.2" />
      <text
        x="286"
        y="144"
        fill="#4338ca"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        +
      </text>
      <text
        x="286"
        y="163"
        fill="#4338ca"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('vπ1', 10)}
      </text>
      <text
        x="286"
        y="182"
        fill="#4338ca"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        −
      </text>

      {/* Miller Input Capacitance CM,in ≈ 2·Cµ1 (HF shunt) */}
      <circle cx="334" cy="96" r="3.8" fill="#0284c7" />
      <text
        x="334"
        y="84"
        textAnchor="middle"
        fill="#0284c7"
        fontSize="9"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        (HF)
      </text>
      <line x1="334" y1="96" x2="334" y2="146" stroke="#0284c7" strokeWidth="2.1" strokeDasharray="4 2" />
      <line x1="321" y1="146" x2="347" y2="146" stroke="#0284c7" strokeWidth="3" />
      <line x1="321" y1="156" x2="347" y2="156" stroke="#0284c7" strokeWidth="3" />
      <line x1="334" y1="156" x2="334" y2="230" stroke="#0284c7" strokeWidth="2.1" strokeDasharray="4 2" />
      <text
        x="334"
        y="134"
        textAnchor="middle"
        fill="#0369a1"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
        paintOrder="stroke"
        stroke="#f8faff"
        strokeWidth="4"
        strokeLinejoin="round"
      >
        {renderSvgNotation('CM,in', 10)}
      </text>
      <text
        x="334"
        y="175"
        textAnchor="middle"
        fill="#047857"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
        paintOrder="stroke"
        stroke="#f8faff"
        strokeWidth="4"
        strokeLinejoin="round"
      >
        {renderSvgNotation('≈2·Cµ1', 9.5)}
      </text>

      {/* ==================== STAGE 1: Q1 (CE) ==================== */}
      {/* Dependent Current Source gm1·vπ1 */}
      <line x1="432" y1="96" x2="432" y2="116" stroke="#e11d48" strokeWidth="2.4" />
      <polygon
        points="432,116 457,144 432,172 407,144"
        fill="#ffffff"
        stroke="#e11d48"
        strokeWidth="2.3"
      />
      <line x1="432" y1="128" x2="432" y2="157" stroke="#e11d48" strokeWidth="2.3" />
      <polygon points="426,151 438,151 432,162" fill="#e11d48" />
      <line x1="432" y1="172" x2="432" y2="230" stroke="#e11d48" strokeWidth="2.4" />
      <text
        x="432"
        y="84"
        textAnchor="middle"
        fill="#be123c"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('gm1·vπ1', 11)}
      </text>

      {/* Interstage Wire vc1 -> re2 */}
      <line x1="432" y1="96" x2="530" y2="96" stroke="#d97706" strokeWidth="2.8" />
      <circle cx="481" cy="96" r="3.8" fill="#d97706" />
      <text
        x="481"
        y="84"
        textAnchor="middle"
        fill="#b45309"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('vc1', 10.5)}
      </text>
      <text
        x="481"
        y="110"
        textAnchor="middle"
        fill="#92400e"
        fontSize="9"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        ({renderSvgNotation('= ve2', 9)})
      </text>

      {/* Q2 Emitter Input Resistance re2 = 1/gm2 */}
      <line x1="530" y1="96" x2="530" y2="118" stroke="#d97706" strokeWidth="2.4" />
      <rect
        x="502"
        y="118"
        width="56"
        height="50"
        rx="4"
        fill="#fffbeb"
        stroke="#d97706"
        strokeWidth="2.2"
      />
      <text
        x="530"
        y="139"
        textAnchor="middle"
        fill="#92400e"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('re2', 12)}
      </text>
      <text
        x="530"
        y="155"
        textAnchor="middle"
        fill="#b45309"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('=1/gm2', 9.5)}
      </text>
      <line x1="530" y1="168" x2="530" y2="230" stroke="#d97706" strokeWidth="2.4" />
      <text
        x="478"
        y="202"
        textAnchor="middle"
        fill="#9f1239"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        Miller Suppressed
      </text>

      {/* Dashed Current Transfer Coupling: ic1 ≈ ie2 */}
      <line
        x1="558"
        y1="144"
        x2="623"
        y2="144"
        stroke="#d97706"
        strokeWidth="2"
        strokeDasharray="4 3"
        markerEnd="url(#t7-s4-arrow-amber)"
      />
      <rect
        x="559"
        y="117"
        width="58"
        height="17"
        rx="4"
        fill="#fffbeb"
        stroke="#f59e0b"
        strokeWidth="1.2"
      />
      <text
        x="588"
        y="129"
        textAnchor="middle"
        fill="#92400e"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('ic1≈ie2', 10)}
      </text>

      {/* ==================== STAGE 2: Q2 (CB) → OUTPUT ==================== */}
      {/* Dependent Current Source ic2 = α2·ie2 ≈ gm1·vπ1 */}
      <circle cx="650" cy="96" r="3.6" fill="#059669" />
      <line
        x1="650"
        y1="96"
        x2="650"
        y2="112"
        stroke="#059669"
        strokeWidth="2.4"
        markerEnd="url(#t7-s4-arrow-emerald)"
      />
      <line x1="650" y1="112" x2="650" y2="116" stroke="#059669" strokeWidth="2.4" />
      <text
        x="641"
        y="111"
        textAnchor="end"
        fill="#047857"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('ic2', 10)}
      </text>
      <polygon
        points="650,116 675,144 650,172 625,144"
        fill="#ffffff"
        stroke="#059669"
        strokeWidth="2.3"
      />
      <line x1="650" y1="128" x2="650" y2="157" stroke="#059669" strokeWidth="2.3" />
      <polygon points="644,151 656,151 650,162" fill="#059669" />
      <line x1="650" y1="172" x2="650" y2="230" stroke="#059669" strokeWidth="2.4" />
      <text
        x="656"
        y="84"
        textAnchor="middle"
        fill="#047857"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('α2·ie2 ≈ gm1·vπ1', 9.5)}
      </text>

      {/* Output Collector Bus -> vo */}
      <line x1="650" y1="96" x2="884" y2="96" stroke="#059669" strokeWidth="2.8" />
      <text
        x="740"
        y="84"
        textAnchor="middle"
        fill="#047857"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('C2', 10)}
      </text>

      {/* Q2 Intrinsic Output Resistance β2·ro2 (3rd KCL branch, iro ≈ 0) */}
      <circle cx="740" cy="96" r="3.8" fill="#4f46e5" />
      <line
        x1="740"
        y1="96"
        x2="740"
        y2="112"
        stroke="#4f46e5"
        strokeWidth="2.1"
        strokeDasharray="3 2"
        markerEnd="url(#t7-s4-arrow-ro)"
      />
      <line x1="740" y1="112" x2="740" y2="118" stroke="#4f46e5" strokeWidth="2.1" strokeDasharray="3 2" />
      <text
        x="747"
        y="111"
        fill="#4338ca"
        fontSize="9"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('iro≈0', 9)}
      </text>
      <rect
        x="713"
        y="118"
        width="54"
        height="50"
        rx="4"
        fill="#eef2ff"
        stroke="#4f46e5"
        strokeWidth="2"
        strokeDasharray="4 2"
      />
      <text
        x="740"
        y="139"
        textAnchor="middle"
        fill="#312e81"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('β2·ro2', 11)}
      </text>
      <text
        x="740"
        y="155"
        textAnchor="middle"
        fill="#4338ca"
        fontSize="9"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('ro(CB)', 9)}
      </text>
      <line x1="740" y1="168" x2="740" y2="230" stroke="#4f46e5" strokeWidth="2.1" strokeDasharray="4 2" />
      <text
        x="740"
        y="181"
        textAnchor="middle"
        fill="#4338ca"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
        paintOrder="stroke"
        stroke="#f4fcf9"
        strokeWidth="4"
        strokeLinejoin="round"
      >
        (≫ R&apos;L)
      </text>

      {/* Effective Load Resistance R'L = RC ∥ RL with KCL current vo/R'L */}
      <circle cx="822" cy="96" r="3.8" fill="#0f172a" />
      <line
        x1="822"
        y1="96"
        x2="822"
        y2="112"
        stroke="#0f172a"
        strokeWidth="2.2"
        markerEnd="url(#t7-s4-arrow-slate)"
      />
      <line x1="822" y1="112" x2="822" y2="118" stroke="#0f172a" strokeWidth="2.2" />
      <text
        x="822"
        y="84"
        textAnchor="middle"
        fill="#0f172a"
        fontSize="10"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation("vo/R'L", 10)}
      </text>
      <rect
        x="793"
        y="118"
        width="58"
        height="50"
        rx="4"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2.2"
      />
      <text
        x="822"
        y="139"
        textAnchor="middle"
        fill="#0f172a"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation("R'L =", 11)}
      </text>
      <text
        x="822"
        y="155"
        textAnchor="middle"
        fill="#0f172a"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('RC∥RL', 10.5)}
      </text>
      <line x1="822" y1="168" x2="822" y2="230" stroke="#0f172a" strokeWidth="2.2" />

      {/* Output Voltage Polarity across R'L */}
      <text
        x="855"
        y="126"
        fill="#047857"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        +
      </text>
      <text
        x="854"
        y="146"
        fill="#047857"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('vo', 9.5)}
      </text>
      <text
        x="855"
        y="167"
        fill="#047857"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        −
      </text>

      {/* Stage 2 KCL Summary Equation */}
      <text
        x="730"
        y="206"
        textAnchor="middle"
        fill="#065f46"
        fontSize="9"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
        paintOrder="stroke"
        stroke="#f4fcf9"
        strokeWidth="4"
        strokeLinejoin="round"
      >
        {renderSvgNotation("KCL at C2: ic2 + iro + vo/R'L = 0  (iro ≈ 0)", 9)}
      </text>

      {/* Output Terminal vo */}
      <circle cx="889" cy="96" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
      <text
        x="900"
        y="101"
        fill="#047857"
        fontSize="14"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('vo', 14)}
      </text>

      {/* Output Resistance Look-back Arrow */}
      <line
        x1="886"
        y1="196"
        x2="856"
        y2="196"
        stroke="#4338ca"
        strokeWidth="1.8"
        markerEnd="url(#t7-s4-arrow-ro)"
      />
      <text
        x="890"
        y="200"
        fill="#4338ca"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Ro', 11)}
      </text>

      {/* Bottom Formula Strip */}
      <rect x="24" y="258" width="872" height="28" rx="6" fill="#0f172a" />
      <text
        x="460"
        y="276"
        textAnchor="middle"
        fill="#f8fafc"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation("Ri = R2∥R3∥rπ1   |   ii = iR2 + iR3 + ib1   |   Av = −gm1·(RC∥RL)   |   CM,in ≈ 2·Cµ1   |   Ro ≈ RC∥(β2·ro2)", 11)}
      </text>

      {/* Connection Junction Dots (AC GND rail) */}
      <circle cx="44" cy="230" r="3.8" fill="#0f172a" />
      <circle cx="144" cy="230" r="3.8" fill="#0f172a" />
      <circle cx="204" cy="230" r="3.8" fill="#0f172a" />
      <circle cx="264" cy="230" r="3.8" fill="#0f172a" />
      <circle cx="334" cy="230" r="3.8" fill="#0f172a" />
      <circle cx="432" cy="230" r="3.8" fill="#0f172a" />
      <circle cx="530" cy="230" r="3.8" fill="#0f172a" />
      <circle cx="650" cy="230" r="3.8" fill="#0f172a" />
      <circle cx="740" cy="230" r="3.8" fill="#0f172a" />
      <circle cx="822" cy="230" r="3.8" fill="#0f172a" />
    </svg>
  );
};

/* ============================================================================
 * OUTPUT RESISTANCE TEST-SOURCE CIRCUIT (vx, ix) — DERIVATION 4
 * ==========================================================================*/
const CascodeRoutTestDiagram: React.FC = () => (
  <figure className="rounded-lg border border-slate-200/90 bg-slate-50/70 px-3 py-3 sm:px-4 space-y-1.5">
    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600">
      <span className="font-bold uppercase tracking-wider text-[#102a4c]">
        Small-Signal Test Circuit for{' '}
        <span className="normal-case font-serif text-[13px] text-[#102a4c]">
          <i className="italic">R</i>
          <sub className="text-[0.72em] not-italic font-normal">o,Q2</sub> ={' '}
          <i className="italic">v</i>
          <sub className="text-[0.72em] not-italic font-normal">x</sub> /{' '}
          <i className="italic">i</i>
          <sub className="text-[0.72em] not-italic font-normal">x</sub>
        </span>
      </span>
      <span className="text-slate-500">
        <span className="font-serif text-[12.5px]">
          <i className="italic">v</i>
          <sub className="text-[0.72em] not-italic">i</sub> = 0
        </span>
        , <span className="font-serif text-[12.5px]">
          <i className="italic">R</i>
          <sub className="text-[0.72em] not-italic">L</sub>
        </span>{' '}
        removed,{' '}
        <span className="font-serif text-[12.5px]">
          <i className="italic">v</i>
          <sub className="text-[0.72em] not-italic">b2</sub> = 0
        </span>{' '}
        via C<sub className="text-[0.72em]">B</sub>
      </span>
    </div>

    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 880 310"
        className="w-full min-w-[680px] h-auto block"
        role="img"
        aria-label="Small-signal test circuit for Cascode output resistance showing vi shorted to zero, Q1 current source open leaving ro1 in parallel with rpi2 from E2 to AC ground, Q2 parallel paths ro2 and gm2 vbe2 between E2 and C2, test voltage source vx driving test current ix into collector C2 to find Ro,Q2 = vx/ix, and RC separated for Step (g) Rout = RC parallel Ro,Q2."
      >
        <defs>
          <marker
            id="t7-rout-arrow-indigo"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#4338ca" />
          </marker>
          <marker
            id="t7-rout-arrow-slate"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
          </marker>
        </defs>

        {/* Region Boxes */}
        <rect
          x="96"
          y="20"
          width="176"
          height="226"
          rx="10"
          fill="#fef2f2"
          fillOpacity="0.48"
          stroke="#fda4af"
          strokeWidth="1.6"
          strokeDasharray="5 3"
        />
        <text
          x="184"
          y="39"
          textAnchor="middle"
          fill="#9f1239"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          Q<tspan dy="2.5" fontSize="8.5">1</tspan>
          <tspan dy="-2.5"> (CE) · </tspan>
          <tspan fontStyle="italic">v</tspan>
          <tspan dy="2.5" fontSize="8.5">i</tspan>
          <tspan dy="-2.5"> = 0</tspan>
        </text>

        <rect
          x="416"
          y="20"
          width="218"
          height="226"
          rx="10"
          fill="#ecfdf5"
          fillOpacity="0.52"
          stroke="#6ee7b7"
          strokeWidth="1.6"
        />
        <text
          x="525"
          y="39"
          textAnchor="middle"
          fill="#065f46"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          Q<tspan dy="2.5" fontSize="8.5">2</tspan>
          <tspan dy="-2.5"> (CB) · TWO PATHS</tspan>
        </text>

        {/* Common AC Ground Rail */}
        <line x1="20" y1="256" x2="860" y2="256" stroke="#0f172a" strokeWidth="2.8" />
        {/* Earth Ground Symbol */}
        <line x1="50" y1="256" x2="50" y2="264" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="40" y1="264" x2="60" y2="264" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="44" y1="269" x2="56" y2="269" stroke="#0f172a" strokeWidth="2" />
        <line x1="47" y1="274" x2="53" y2="274" stroke="#0f172a" strokeWidth="1.8" />
        <text
          x="858"
          y="276"
          textAnchor="end"
          fill="#334155"
          fontSize="10"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          COMMON AC GROUND (E<tspan dy="2" fontSize="7.5">1</tspan>
          <tspan dy="-2"> = B</tspan>
          <tspan dy="2" fontSize="7.5">2</tspan>
          <tspan dy="-2"> = 0 V, +V</tspan>
          <tspan dy="2" fontSize="7.5">CC</tspan>
          <tspan dy="-2"> = 0)</tspan>
        </text>

        {/* Input B1 Shorted to AC Ground (vi = 0) */}
        <text
          x="50"
          y="122"
          textAnchor="middle"
          fill="#4338ca"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          B<tspan dy="2.5" fontSize="8.5">1</tspan>
        </text>
        <circle cx="50" cy="136" r="4" fill="#4338ca" />
        <line x1="50" y1="136" x2="50" y2="256" stroke="#4338ca" strokeWidth="2.4" />
        <rect x="14" y="170" width="72" height="36" rx="4" fill="#ffffff" stroke="#c7d2fe" strokeWidth="1.4" />
        <text
          x="50"
          y="185"
          textAnchor="middle"
          fill="#4338ca"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">v</tspan>
          <tspan dy="2" fontSize="8">i</tspan>
          <tspan dy="-2"> = 0</tspan>
        </text>
        <text
          x="50"
          y="199"
          textAnchor="middle"
          fill="#64748b"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          (<tspan fontStyle="italic">v</tspan>
          <tspan dy="2" fontSize="7.5">π1</tspan>
          <tspan dy="-2"> = 0)</tspan>
        </text>
        <circle cx="50" cy="256" r="3.6" fill="#0f172a" />

        {/* Q1 Open Dependent Current Source gm1·vπ1 = 0 */}
        <text
          x="146"
          y="108"
          textAnchor="middle"
          fill="#64748b"
          fontSize="10"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">g</tspan>
          <tspan dy="2" fontSize="7.5">m1</tspan>
          <tspan dy="-2">·</tspan>
          <tspan fontStyle="italic">v</tspan>
          <tspan dy="2" fontSize="7.5">π1</tspan>
          <tspan dy="-2"> = 0</tspan>
        </text>
        <text
          x="146"
          y="122"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          (open)
        </text>
        <line x1="146" y1="136" x2="146" y2="168" stroke="#94a3b8" strokeWidth="1.9" strokeDasharray="4 3" />
        <polygon
          points="146,168 170,192 146,216 122,192"
          fill="#ffffff"
          stroke="#94a3b8"
          strokeWidth="1.9"
          strokeDasharray="4 3"
        />
        <line x1="138" y1="184" x2="154" y2="200" stroke="#94a3b8" strokeWidth="1.9" />
        <line x1="154" y1="184" x2="138" y2="200" stroke="#94a3b8" strokeWidth="1.9" />
        <line x1="146" y1="216" x2="146" y2="256" stroke="#94a3b8" strokeWidth="1.9" strokeDasharray="4 3" />
        <circle cx="146" cy="256" r="3.4" fill="#0f172a" />

        {/* Q1 Output Resistance ro1 */}
        <line x1="232" y1="136" x2="232" y2="168" stroke="#be123c" strokeWidth="2.2" />
        <rect x="210" y="168" width="44" height="44" rx="4" fill="#ffffff" stroke="#be123c" strokeWidth="2.1" />
        <text
          x="232"
          y="195"
          textAnchor="middle"
          fill="#9f1239"
          fontSize="12.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">r</tspan>
          <tspan dy="2.5" fontSize="9">o1</tspan>
        </text>
        <line x1="232" y1="212" x2="232" y2="256" stroke="#be123c" strokeWidth="2.2" />
        <circle cx="232" cy="256" r="3.6" fill="#0f172a" />

        {/* Interstage Bus E2 = C1 */}
        <line x1="146" y1="136" x2="444" y2="136" stroke="#d97706" strokeWidth="2.8" />
        <circle cx="232" cy="136" r="4" fill="#d97706" />
        <circle cx="332" cy="136" r="4.5" fill="#d97706" />
        <text
          x="286"
          y="108"
          textAnchor="middle"
          fill="#b45309"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          E<tspan dy="2.5" fontSize="8.5">2</tspan>
          <tspan dy="-2.5"> = C</tspan>
          <tspan dy="2.5" fontSize="8.5">1</tspan>
        </text>
        <text
          x="286"
          y="123"
          textAnchor="middle"
          fill="#d97706"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">v</tspan>
          <tspan dy="2.5" fontSize="8.5">e2</tspan>
          <tspan dy="-2.5"> = </tspan>
          <tspan fontStyle="italic">v</tspan>
          <tspan dy="2.5" fontSize="8.5">c1</tspan>
        </text>

        {/* Current ix flowing out of Q2 into E2 node */}
        <line
          x1="410"
          y1="136"
          x2="362"
          y2="136"
          stroke="#4338ca"
          strokeWidth="2.6"
          markerEnd="url(#t7-rout-arrow-indigo)"
        />
        <text
          x="386"
          y="122"
          textAnchor="middle"
          fill="#4338ca"
          fontSize="12"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">i</tspan>
          <tspan dy="2.5" fontSize="8.5">x</tspan>
        </text>

        {/* Q2 Base-Emitter Resistance rπ2 (from E2 to AC Ground B2) */}
        <line x1="332" y1="136" x2="332" y2="168" stroke="#d97706" strokeWidth="2.2" />
        <rect x="310" y="168" width="44" height="44" rx="4" fill="#fffbeb" stroke="#d97706" strokeWidth="2.1" />
        <text
          x="332"
          y="195"
          textAnchor="middle"
          fill="#92400e"
          fontSize="12.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">r</tspan>
          <tspan dy="2.5" fontSize="9">π2</tspan>
        </text>
        <line x1="332" y1="212" x2="332" y2="256" stroke="#d97706" strokeWidth="2.2" />
        <circle cx="332" cy="256" r="3.6" fill="#0f172a" />

        {/* Polarity of vbe2 = vb2 - ve2 across rπ2 */}
        <text
          x="362"
          y="174"
          fill="#b45309"
          fontSize="13"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          −
        </text>
        <text
          x="361"
          y="194"
          fill="#b45309"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">v</tspan>
          <tspan dy="2" fontSize="8">be2</tspan>
        </text>
        <text
          x="362"
          y="214"
          fill="#b45309"
          fontSize="13"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          +
        </text>
        <text
          x="340"
          y="244"
          fill="#475569"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          B<tspan dy="2" fontSize="7">2</tspan>
          <tspan dy="-2"> (</tspan>
          <tspan fontStyle="italic">v</tspan>
          <tspan dy="2" fontSize="7">b2</tspan>
          <tspan dy="-2">=0)</tspan>
        </text>

        {/* RE,eq = ro1 || rπ2 Bracket */}
        <path d="M 212 266 L 212 274 L 352 274 L 352 266" fill="none" stroke="#d97706" strokeWidth="1.7" />
        <text
          x="282"
          y="293"
          textAnchor="middle"
          fill="#b45309"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">R</tspan>
          <tspan dy="2.5" fontSize="8.5">E,eq</tspan>
          <tspan dy="-2.5"> = </tspan>
          <tspan fontStyle="italic">r</tspan>
          <tspan dy="2.5" fontSize="8.5">o1</tspan>
          <tspan dy="-2.5"> ∥ </tspan>
          <tspan fontStyle="italic">r</tspan>
          <tspan dy="2.5" fontSize="8.5">π2</tspan>
        </text>

        {/* Q2 Two Parallel Branches Between E2 (x=444) and C2 (x=608) */}
        <line x1="444" y1="94" x2="444" y2="186" stroke="#059669" strokeWidth="2.4" />
        <line x1="608" y1="94" x2="608" y2="186" stroke="#059669" strokeWidth="2.4" />
        <circle cx="444" cy="136" r="4" fill="#059669" />
        <circle cx="608" cy="136" r="4.2" fill="#059669" />

        {/* Upper Branch: ro2 */}
        <line x1="444" y1="94" x2="494" y2="94" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="494" y="76" width="64" height="36" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2.1" />
        <text
          x="526"
          y="99"
          textAnchor="middle"
          fill="#0f172a"
          fontSize="12.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">r</tspan>
          <tspan dy="2.5" fontSize="9">o2</tspan>
        </text>
        <line x1="558" y1="94" x2="608" y2="94" stroke="#0f172a" strokeWidth="2.2" />
        {/* Branch current label through ro2 */}
        <line
          x1="598"
          y1="94"
          x2="564"
          y2="94"
          stroke="#0f172a"
          strokeWidth="2"
          markerEnd="url(#t7-rout-arrow-slate)"
        />
        <text
          x="526"
          y="64"
          textAnchor="middle"
          fill="#334155"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          (<tspan fontStyle="italic">v</tspan>
          <tspan dy="2" fontSize="8">x</tspan>
          <tspan dy="-2"> − </tspan>
          <tspan fontStyle="italic">v</tspan>
          <tspan dy="2" fontSize="8">e2</tspan>
          <tspan dy="-2">) / </tspan>
          <tspan fontStyle="italic">r</tspan>
          <tspan dy="2" fontSize="8">o2</tspan>
        </text>

        {/* Lower Branch: Dependent Current Source gm2·vbe2 (pointing LEFT from C2 to E2) */}
        <line x1="444" y1="186" x2="492" y2="186" stroke="#059669" strokeWidth="2.2" />
        <polygon
          points="492,186 526,158 560,186 526,214"
          fill="#ffffff"
          stroke="#059669"
          strokeWidth="2.2"
        />
        <line x1="546" y1="186" x2="510" y2="186" stroke="#059669" strokeWidth="2.2" />
        <polygon points="512,181 512,191 502,186" fill="#059669" />
        <line x1="560" y1="186" x2="608" y2="186" stroke="#059669" strokeWidth="2.2" />
        <text
          x="526"
          y="233"
          textAnchor="middle"
          fill="#047857"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">g</tspan>
          <tspan dy="2.5" fontSize="8.5">m2</tspan>
          <tspan dy="-2.5"> · </tspan>
          <tspan fontStyle="italic">v</tspan>
          <tspan dy="2.5" fontSize="8.5">be2</tspan>
        </text>

        {/* Collector C2 Bus to Test Voltage Source vx */}
        <line x1="608" y1="136" x2="732" y2="136" stroke="#4338ca" strokeWidth="2.6" />
        <circle cx="644" cy="136" r="4" fill="#059669" />
        <text
          x="644"
          y="118"
          textAnchor="middle"
          fill="#047857"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          C<tspan dy="2.5" fontSize="8.5">2</tspan>
        </text>

        {/* Test Current ix Arrow into Collector C2 */}
        <line
          x1="718"
          y1="136"
          x2="660"
          y2="136"
          stroke="#4338ca"
          strokeWidth="2.8"
          markerEnd="url(#t7-rout-arrow-indigo)"
        />
        <text
          x="689"
          y="120"
          textAnchor="middle"
          fill="#4338ca"
          fontSize="13"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">i</tspan>
          <tspan dy="2.5" fontSize="9">x</tspan>
        </text>

        {/* Look-In Resistance Arrow Ro,Q2 */}
        <line
          x1="700"
          y1="168"
          x2="646"
          y2="168"
          stroke="#4338ca"
          strokeWidth="1.9"
          markerEnd="url(#t7-rout-arrow-indigo)"
        />
        <text
          x="676"
          y="186"
          textAnchor="middle"
          fill="#312e81"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">R</tspan>
          <tspan dy="2.5" fontSize="8.5">o,Q2</tspan>
        </text>
        <text
          x="676"
          y="200"
          textAnchor="middle"
          fill="#4338ca"
          fontSize="10"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          = <tspan fontStyle="italic">v</tspan>
          <tspan dy="2" fontSize="7.5">x</tspan>
          <tspan dy="-2"> / </tspan>
          <tspan fontStyle="italic">i</tspan>
          <tspan dy="2" fontSize="7.5">x</tspan>
        </text>

        {/* Test Voltage Source vx */}
        <line x1="732" y1="136" x2="732" y2="174" stroke="#4338ca" strokeWidth="2.4" />
        <text
          x="712"
          y="168"
          textAnchor="middle"
          fill="#4338ca"
          fontSize="13"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          +
        </text>
        <circle cx="732" cy="194" r="20" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text
          x="732"
          y="199"
          textAnchor="middle"
          fill="#4338ca"
          fontSize="14"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">v</tspan>
          <tspan dy="2.5" fontSize="9.5">x</tspan>
        </text>
        <text
          x="712"
          y="226"
          textAnchor="middle"
          fill="#4338ca"
          fontSize="13"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          −
        </text>
        <line x1="732" y1="214" x2="732" y2="256" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="732" cy="136" r="3.6" fill="#4338ca" />
        <circle cx="732" cy="256" r="3.6" fill="#0f172a" />

        {/* Far-Right Dashed Separator: RC Added in Step (g) & RL Removed */}
        <line x1="776" y1="30" x2="776" y2="246" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
        <text
          x="824"
          y="50"
          textAnchor="middle"
          fill="#64748b"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          STEP (h)
        </text>
        <text
          x="824"
          y="66"
          textAnchor="middle"
          fill="#334155"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">R</tspan>
          <tspan dy="2" fontSize="7.5">C</tspan>
          <tspan dy="-2"> ∥ </tspan>
          <tspan fontStyle="italic">R</tspan>
          <tspan dy="2" fontSize="7.5">o,Q2</tspan>
        </text>
        <text
          x="824"
          y="96"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">R</tspan>
          <tspan dy="2" fontSize="7">L</tspan>
          <tspan dy="-2"> removed</tspan>
        </text>
        <text
          x="824"
          y="109"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="9"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          (open)
        </text>
        <text
          x="824"
          y="128"
          textAnchor="middle"
          fill="#64748b"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          C<tspan dy="2" fontSize="7">2</tspan>
        </text>
        <circle cx="824" cy="138" r="3.5" fill="#ffffff" stroke="#64748b" strokeWidth="1.8" />
        <line x1="824" y1="142" x2="824" y2="168" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
        <rect
          x="804"
          y="168"
          width="40"
          height="44"
          rx="4"
          fill="#ffffff"
          stroke="#64748b"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
        <text
          x="824"
          y="195"
          textAnchor="middle"
          fill="#475569"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          <tspan fontStyle="italic">R</tspan>
          <tspan dy="2" fontSize="8">C</tspan>
        </text>
        <line x1="824" y1="212" x2="824" y2="256" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
        <circle cx="824" cy="256" r="3.2" fill="#64748b" />
      </svg>
    </div>
  </figure>
);

/* ============================================================================
 * MAIN TOPIC 1.7 COMPONENT: CASCODE AMPLIFIER
 * ==========================================================================*/
export const Topic7CascodeAmplifier: React.FC<Topic7CascodeAmplifierProps> = ({
  onAskTutor,
}) => {
  const [activeBlock, setActiveBlock] = useState<CascodeBlockId>('q1');
  const [acDerivStep, setAcDerivStep] = useState<CascodeDerivStep | 'lab'>(1);
  const [step4Tab, setStep4Tab] = useState<'ri' | 'rout' | 'gain' | 'miller'>('ri');

  // Step 03 Interactive Lab State (CE vs. Cascode Miller & Bandwidth Comparison)
  const [rLPrimeKohm, setRLPrimeKohm] = useState<number>(4.0);
  const [gmMaPerV, setGmMaPerV] = useState<number>(40);
  const [rsigKohm, setRsigKohm] = useState<number>(1.5);
  const [cmuPf, setCmuPf] = useState<number>(3.0);

  const selectedBlockSpec =
    CASCODE_BLOCKS.find((b) => b.id === activeBlock) ?? CASCODE_BLOCKS[0];

  const lab = useMemo(() => {
    const beta = 100;
    const cPiPf = 10.0;

    // Midband voltage gain magnitude (identical for CE and Cascode!)
    const avMag = gmMaPerV * rLPrimeKohm; // mA/V * kOhm = V/V
    const avDb = 20 * Math.log10(Math.max(1, avMag));

    // Input resistances
    const rPiKohm = beta / gmMaPerV;
    const rSigEffKohm = (rsigKohm * rPiKohm) / (rsigKohm + rPiKohm);

    // Miller Input Capacitance (CE vs. Cascode)
    const cMillerCePf = cmuPf * (1 + avMag);
    const cMillerCascodePf = cmuPf * 2; // Av1 ≈ -1 => (1 - Av1) = 2
    const millerReductionFactor = cMillerCePf / cMillerCascodePf;

    // Total effective input capacitance
    const cInCePf = cPiPf + cMillerCePf;
    const cInCascodePf = cPiPf + cMillerCascodePf;

    // Open-Circuit Time Constants (OCTCs) for Upper -3 dB Cutoff fH
    const tauCeSec =
      rSigEffKohm * 1e3 * (cInCePf * 1e-12) +
      rLPrimeKohm * 1e3 * (cmuPf * 1e-12);
    const fHCeHz = 1 / (2 * Math.PI * tauCeSec);

    const re2Ohm = 1 / (gmMaPerV * 1e-3);
    const tauCascodeIn = rSigEffKohm * 1e3 * (cInCascodePf * 1e-12);
    const tauCascodeMid = re2Ohm * ((cmuPf + cPiPf) * 1e-12);
    const tauCascodeOut = rLPrimeKohm * 1e3 * (cmuPf * 1e-12);
    const fHCascodeHz =
      1 / (2 * Math.PI * (tauCascodeIn + tauCascodeMid + tauCascodeOut));

    const bwGainFactor = fHCascodeHz / fHCeHz;

    // Intrinsic transistor output resistance (VA = 100 V => ro = VA / IC = 100k at 1 mA / gm=40)
    const roCeKohm = 100 * (40 / gmMaPerV);
    const roCascodeMohm = (beta * roCeKohm) / 1000;

    // Build normalized Bode magnitude curves from 10 kHz (log=4) to 100 MHz (log=8)
    const xLeft = 58;
    const xRight = 612;
    const yTop = 28;
    const yBottom = 180;
    const logMin = 4; // 10 kHz
    const logMax = 8; // 100 MHz

    const freqToX = (hz: number) => {
      const logF = Math.log10(Math.max(1e4, Math.min(1e8, hz)));
      return xLeft + ((logF - logMin) / (logMax - logMin)) * (xRight - xLeft);
    };

    const dbToY = (db: number) => {
      const clamped = Math.max(-24, Math.min(0, db));
      return yTop + (-clamped / 24) * (yBottom - yTop);
    };

    const cePts: string[] = [];
    const cascodePts: string[] = [];
    const samples = 110;
    for (let i = 0; i <= samples; i++) {
      const logF = logMin + (i / samples) * (logMax - logMin);
      const f = Math.pow(10, logF);
      const x = xLeft + ((logF - logMin) / (logMax - logMin)) * (xRight - xLeft);

      const dbCe = -10 * Math.log10(1 + Math.pow(f / fHCeHz, 2));
      const dbCascode = -10 * Math.log10(1 + Math.pow(f / fHCascodeHz, 2));

      cePts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${dbToY(dbCe).toFixed(1)}`);
      cascodePts.push(
        `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${dbToY(dbCascode).toFixed(1)}`
      );
    }

    return {
      avMag,
      avDb,
      cMillerCePf,
      cMillerCascodePf,
      millerReductionFactor,
      fHCeHz,
      fHCascodeHz,
      bwGainFactor,
      roCeKohm,
      roCascodeMohm,
      cePath: cePts.join(' '),
      cascodePath: cascodePts.join(' '),
      fHCeX: freqToX(fHCeHz),
      fHCascodeX: freqToX(fHCascodeHz),
      minus3Y: dbToY(-3),
    };
  }, [rLPrimeKohm, gmMaPerV, rsigKohm, cmuPf]);

  const formatFreq = (hz: number) => {
    if (hz >= 1e6) return `${(hz / 1e6).toFixed(2)} MHz`;
    return `${(hz / 1e3).toFixed(0)} kHz`;
  };

  const applyPreset = (preset: 'standard' | 'highgain' | 'rf') => {
    if (preset === 'standard') {
      setRLPrimeKohm(4.0);
      setGmMaPerV(40);
      setRsigKohm(1.5);
      setCmuPf(3.0);
    } else if (preset === 'highgain') {
      setRLPrimeKohm(8.0);
      setGmMaPerV(60);
      setRsigKohm(2.5);
      setCmuPf(4.0);
    } else {
      setRLPrimeKohm(2.0);
      setGmMaPerV(50);
      setRsigKohm(0.8);
      setCmuPf(1.5);
    }
  };

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102a4c] tracking-tight">
            1.7 Cascode Amplifier (CE–CB Composite Stage)
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            Combine a Common-Emitter (<MathFormula formula="Q1" />) stage with a stacked Common-Base (<MathFormula formula="Q2" />) stage to eliminate the Miller Effect, extend high-frequency bandwidth <MathFormula formula="fH" />, and boost output resistance <MathFormula formula="Ro" />—without losing voltage gain.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Walk me step-by-step through how a BJT Cascode amplifier (CE Q1 + CB Q2) eliminates the Miller Effect while keeping full CE voltage gain Av = −gm·(RC∥RL).'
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
            Overview: Cascode Topology and Motivation
          </h3>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Crisp Definition & Signal Flow */}
          <div className="lg:col-span-7 space-y-3">
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-snug">
              <li>
                A <strong>Cascode amplifier</strong> is a two-transistor composite stage made of a <strong>Common-Emitter (<MathFormula formula="Q1" />) stage directly driving a Common-Base (<MathFormula formula="Q2" />) stage</strong>.
              </li>
              <li>
                <strong>The Problem in RC Coupled &amp; Cascaded BJT Amplifiers:</strong> A high-gain CE stage suffers from the <strong>Miller Effect</strong>—its internal capacitance <MathFormula formula="Cµ" /> appears multiplied by <MathFormula formula="(1 + |Av|)" /> at the input, severely limiting high-frequency bandwidth <MathFormula formula="fH" />.
              </li>
              <li>
                <strong>The Cascode Solution:</strong> Stacking CB transistor <MathFormula formula="Q2" /> on top of <MathFormula formula="Q1" /> clamps <MathFormula formula="Q1" />’s voltage gain to <MathFormula formula="Av1 ≈ −1" /> (killing Miller capacitance), while <MathFormula formula="Q2" /> restores the full voltage gain <MathFormula formula="Av = −gm · R'L" />.
              </li>
            </ul>

            {/* Simple Signal-Flow Strip */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                Input <MathFormula formula="vi" />
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-rose-50 border border-rose-200 text-rose-900">
                <MathFormula formula="Q1" /> (CE · <MathFormula formula="Av1 ≈ −1" />)
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-mono text-xs">
                <MathFormula formula="re2 = 1/gm2" />
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900">
                <MathFormula formula="Q2" /> (CB · <MathFormula formula="Av2 = +gm2·R'L" />)
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                Output <MathFormula formula="vo" />
              </span>
            </div>
          </div>

          {/* Right: Bridge Comparison (Cascaded RC Coupled BJT Amplifiers -> Cascode Amplifier) */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-700 uppercase">
              Cascaded RC Coupled BJT Amplifiers (CE–CE) → Cascode Amplifier (CE–CB)
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-snug">
              <li>
                <strong>Goal:</strong> Cascaded RC Coupled BJT Amplifiers cascade CE–CE for <em>maximum gain</em>; the Cascode Amplifier stacks CE–CB for <em>wide bandwidth &amp; high <MathFormula formula="Ro" /></em>.
              </li>
              <li>
                <strong>Coupling:</strong> No inter-stage capacitor—<MathFormula formula="Q1" />’s collector connects <em>directly</em> to <MathFormula formula="Q2" />’s emitter.
              </li>
              <li>
                <strong>Miller Cap:</strong> Drops from <MathFormula formula="Cµ(1 + |Av|)" /> down to just <MathFormula formula="2 · Cµ" />.
              </li>
              <li>
                <strong>Output Resistance:</strong> Boosted from <MathFormula formula="ro" /> up to <MathFormula formula="β · ro" />.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 01: CASCODE CIRCUIT ARCHITECTURE & INTERACTIVE BLOCK INSPECTOR
       * ==================================================================*/}
      <section
        id="t17-step1"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            1. Circuit Diagram: BJT Cascode Architecture and Component Roles
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Select a functional block below the schematic to highlight its region and examine its DC and AC roles.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Full-Width Projector-Clear Schematic */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <CascodeSchematicSvg activeBlock={activeBlock} />
            </div>
          </div>

          {/* Unified Block Inspector & Key Advantages */}
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div
              className="flex flex-wrap border-b border-slate-200 bg-slate-50/70 px-2"
              role="tablist"
              aria-label="Inspect Cascode circuit blocks"
            >
              {CASCODE_BLOCKS.map((block) => {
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
                  {formatProseNotation(selectedBlockSpec.title, 't7-bt')}
                </h4>
                <MathFormula
                  formula={selectedBlockSpec.keyEquation}
                  className="text-xs sm:text-sm font-semibold text-[#102a4c]"
                />
              </div>

              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>DC:</strong> <RichMathText text={selectedBlockSpec.dcRole} inline />
                </li>
                <li>
                  <strong>AC:</strong> <RichMathText text={selectedBlockSpec.acRole} inline />
                </li>
              </ul>
            </div>

            <div className="border-t border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                KEY CASCODE PRINCIPLES
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>No Miller effect:</strong> <MathFormula formula="Q2" />’s small load (<MathFormula formula="re2" />) clamps <MathFormula formula="Av1 ≈ −1" />, keeping <MathFormula formula="CM,in ≈ 2·Cµ1" /> for wider bandwidth.
                </li>
                <li>
                  <strong>Full CE gain:</strong> <MathFormula formula="ic1" /> passes straight into <MathFormula formula="RC ∥ RL" />, keeping <MathFormula formula="Av = −gm1·(RC ∥ RL)" />.
                </li>
                <li>
                  <strong>High output resistance:</strong> <MathFormula formula="Q2" /> shields <MathFormula formula="Q1" /> from output swings, raising <MathFormula formula="Ro" /> to <MathFormula formula="RC ∥ (β2·ro2)" />.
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
        id="t17-step2"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Small-Signal AC Equivalent Circuit and Derivations
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step through the transformation from the full stacked circuit to the Hybrid-π + Common-Base T-model to derive every symbolic Cascode equation, or switch to the{' '}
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
                    LABORATORY EXERCISE · CE VS. CASCODE BANDWIDTH &amp; MILLER CAPACITANCE
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {acDerivStep} OF 4 · {CASCODE_DERIV_STEPS[acDerivStep - 1].shortTitle.toUpperCase()}
                  </>
                )}
              </div>
              {acDerivStep !== 'lab' && (
                <button
                  type="button"
                  onClick={() =>
                    setAcDerivStep((prev) =>
                      prev === 'lab' || prev === 4 ? 1 : ((prev + 1) as CascodeDerivStep)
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
              aria-label="Derive Cascode AC equivalent circuit step by step or open Laboratory Exercise"
            >
              {CASCODE_DERIV_STEPS.map((item) => {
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
                {/* Full-Width Projector-Clear Circuit Canvas */}
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <CascodeAcDerivationDiagram step={acDerivStep} />
                  </div>
                </div>

                {/* Active Step's Matching Derivation Card */}
            {CASCODE_DERIV_STEPS.filter((item) => item.step === acDerivStep).map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-white border border-indigo-200 p-4 space-y-3"
              >
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  Step {item.step} Derivation — {formatProseNotation(item.heading, `t7-h-${item.step}`)}
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800 leading-snug">
                  {item.bullets.map((pt) => (
                    <li key={pt}>
                      <RichMathText text={pt} inline />
                    </li>
                  ))}
                </ul>

                {/* Step 4: Dedicated Per-Parameter Derivations (Tabbed) */}
                {acDerivStep === 4 && (
                  <div className="pt-3 border-t border-slate-200 space-y-4">
                    <div
                      className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                      role="tablist"
                      aria-label="Select Step 4 Cascode AC derivation"
                    >
                      {(
                        [
                          { id: 'ri', label: 'Input Resistance', sub: 'Ri(Cascode)' },
                          { id: 'rout', label: 'Output Resistance', sub: 'Rout(Cascode)' },
                          { id: 'gain', label: 'Voltage Gain', sub: 'Av1, Av2 & Av' },
                          { id: 'miller', label: 'Miller Capacitance', sub: 'CM,in' },
                        ] as const
                      ).map((tab) => {
                        const isSelected = step4Tab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setStep4Tab(tab.id)}
                            className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center ${
                              isSelected
                                ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                                : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Derivation 1: Input Resistance */}
                    {step4Tab === 'ri' && (
                    <DerivationBoard
                      heading="1. Input Resistance Derivation — Ri(Cascode)"
                      subtitle="Finding the total AC resistance seen by the input signal source vi at Q1's base"
                      steps={[
                        {
                          label: 'Definition at Q1 base',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Ri = " />
                              <Frac num={<Eq expr="vi" />} den={<Eq expr="ii" />} />
                            </span>
                          ),
                          supportTitle: 'Input port test',
                          supportNote: 'Total AC input current splits between bias resistors and Q1 base.',
                        },
                        {
                          label: 'Apply KCL at input node B1',
                          equation: <Eq expr="ii = iR2 + iR3 + ib1" />,
                          supportTitle: 'Why R1 and RE vanish',
                          supportEquations: [
                            <Eq key="a" expr="R1: shorted (+VCC = 0 and vb2 = 0 via CB)" />,
                            <Eq key="b" expr="RE: bypassed by CE  ⇒  ve1 = 0, vπ1 = vi" />,
                          ],
                        },
                        {
                          label: 'Substitute Ohm’s law for each branch',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="ii = " />
                              <Frac num={<Eq expr="vi" />} den={<Eq expr="R2" />} />
                              <Eq expr=" + " />
                              <Frac num={<Eq expr="vi" />} den={<Eq expr="R3" />} />
                              <Eq expr=" + " />
                              <Frac num={<Eq expr="vi" />} den={<Eq expr="rπ1" />} />
                            </span>
                          ),
                          supportTitle: 'Active AC shunt paths',
                          supportNote: 'Top of R2 connects to AC ground through CB; bottom of R3 and E1 connect to AC ground.',
                        },
                        {
                          label: 'Factor vi and invert to obtain Ri',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Frac num={<Eq expr="1" />} den={<Eq expr="Ri" />} />
                              <Eq expr=" = " />
                              <Frac num={<Eq expr="1" />} den={<Eq expr="R2" />} />
                              <Eq expr=" + " />
                              <Frac num={<Eq expr="1" />} den={<Eq expr="R3" />} />
                              <Eq expr=" + " />
                              <Frac num={<Eq expr="1" />} den={<Eq expr="rπ1" />} />
                            </span>
                          ),
                          supportTitle: 'Parallel combination',
                          supportNote: 'All three resistors share nodes B1 and AC ground.',
                        },
                      ]}
                      finalExpression={
                        <EqBox variant="final">
                          <Eq expr="Ri(Cascode) = R2 ∥ R3 ∥ rπ1" />
                        </EqBox>
                      }
                      physicalInterpretation={
                        <p>
                          Stacking <MathFormula formula="Q2" /> above <MathFormula formula="Q1" /> does not change the input resistance compared to a standard Common-Emitter amplifier. The signal source still sees the parallel combination of the base bias network and <MathFormula formula="rπ1" />.
                        </p>
                      }
                    />
                    )}

                    {/* Derivation 2: Midband Voltage Gain (Topic 1.5 DerivationBoard Eq/Frac layout) */}
                    {step4Tab === 'gain' && (
                    <DerivationBoard
                      heading={
                        <>
                          2. Midband Voltage Gain Derivation —{' '}
                          <MathFormula formula="Av1, Av2" className="text-[#102a4c]" /> and{' '}
                          <MathFormula formula="Av" className="text-[#102a4c]" />
                        </>
                      }
                      subtitle={
                        <>
                          Using the Hybrid-π model for <MathFormula formula="Q1" /> (CE) and Common-Base T-model for{' '}
                          <MathFormula formula="Q2" /> (CB)
                        </>
                      }
                      steps={[
                        {
                          label: 'Start with overall midband voltage gain',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Av = " />
                              <Frac num={<Eq expr="vo" />} den={<Eq expr="vi" />} />
                              <Eq expr=" = " />
                              <Frac num={<Eq expr="vc1" />} den={<Eq expr="vi" />} />
                              <Eq expr=" · " />
                              <Frac num={<Eq expr="vo" />} den={<Eq expr="vc1" />} />
                              <Eq expr=" = Av1 · Av2" />
                            </span>
                          ),
                          supportTitle: 'Cascaded stage-gain product',
                          supportEquations: [
                            <span key="av1def" className="inline-flex items-center font-serif text-[15px] sm:text-[16px] text-slate-900">
                              <Eq expr="Av1 = " />
                              <Frac compact num={<Eq expr="vc1" />} den={<Eq expr="vi" />} />
                              <span className="ml-1.5 text-xs font-sans text-slate-600">(Q<sub>1</sub>: CE)</span>
                            </span>,
                            <span key="av2def" className="inline-flex items-center font-serif text-[15px] sm:text-[16px] text-slate-900">
                              <Eq expr="Av2 = " />
                              <Frac compact num={<Eq expr="vo" />} den={<Eq expr="vc1" />} />
                              <span className="ml-1.5 text-xs font-sans text-slate-600">(Q<sub>2</sub>: CB)</span>
                            </span>,
                          ],
                          supportNote:
                            'Stage 1 (CE) drives Stage 2 (CB) in cascade, so total midband gain equals the product of both stage gains.',
                        },
                        {
                          label: (
                            <>
                              First-stage voltage gain (<MathFormula formula="Av1" className="text-[#102a4c]" />)
                            </>
                          ),
                          equation: (
                            <div className="flex flex-col items-start gap-2 font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <span className="inline-flex items-center">
                                <Eq expr="Av1 = " />
                                <Frac num={<Eq expr="vc1" />} den={<Eq expr="vi" />} />
                              </span>
                              <span className="inline-flex items-center pl-6">
                                <Eq expr="= " />
                                <Frac num={<Eq expr="−(gm1 · vπ1) · re2" />} den={<Eq expr="vi" />} />
                              </span>
                              <span className="inline-flex items-center pl-6">
                                <Eq expr="= " />
                                <Frac num={<Eq expr="−(gm1 · vi) · re2" />} den={<Eq expr="vi" />} />
                              </span>
                              <span className="inline-flex items-center pl-6">
                                <Eq expr="= −gm1 · re2 = −" />
                                <Frac num={<Eq expr="gm1" />} den={<Eq expr="gm2" />} />
                                <Eq expr=" ≈ −1" />
                              </span>
                            </div>
                          ),
                          supportTitle: 'Substitutions & equal bias currents',
                          supportEquations: [
                            <Eq key="vc1" expr="vc1 = −(gm1 · vπ1) · re2" className="text-[15px] sm:text-[16px]" />,
                            <Eq key="vpi" expr="vπ1 = vi" className="text-[15px] sm:text-[16px]" />,
                            <span key="re2" className="inline-flex items-center font-serif text-[15px] sm:text-[16px] text-slate-900">
                              <Eq expr="re2 = " />
                              <Frac compact num={<Eq expr="1" />} den={<Eq expr="gm2" />} />
                            </span>,
                            <Eq key="ic" expr="IC1 ≈ IC2  ⇒  gm1 ≈ gm2" className="text-[15px] sm:text-[16px]" />,
                          ],
                          supportNote: (
                            <>
                              Bypass capacitor <MathFormula formula="CE" /> grounds <MathFormula formula="E1" /> (<MathFormula formula="vπ1 = vi" />). Current <MathFormula formula="gm1·vπ1" /> pulls through <MathFormula formula="re2" />, clamping <MathFormula formula="Av1" /> near −1 and suppressing Miller multiplication across <MathFormula formula="Q1" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Second-stage voltage gain (<MathFormula formula="Av2" className="text-[#102a4c]" />)
                            </>
                          ),
                          equation: (
                            <div className="flex flex-col items-start gap-2 font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <span className="inline-flex items-center">
                                <Eq expr="Av2 = " />
                                <Frac num={<Eq expr="vo" />} den={<Eq expr="vc1" />} />
                              </span>
                              <span className="inline-flex items-center pl-6">
                                <Eq expr="≈ " />
                                <Frac num={<Eq expr="−ic2 · R'L" />} den={<Eq expr="vc1" />} />
                              </span>
                              <span className="inline-flex items-center pl-6">
                                <Eq expr="= " />
                                <Frac num={<Eq expr="−(−gm2 · vc1) · R'L" />} den={<Eq expr="vc1" />} />
                              </span>
                              <span className="inline-flex items-center pl-6">
                                <Eq expr="= +gm2 · R'L = +gm2 · (RC ∥ RL)" />
                              </span>
                            </div>
                          ),
                          supportTitle: 'Substitutions & output-node KCL',
                          supportEquations: [
                            <span key="kcl" className="inline-flex items-center font-serif text-[15px] sm:text-[16px] text-slate-900">
                              <Eq expr="ic2 + " />
                              <Frac compact num={<Eq expr="vo" />} den={<Eq expr="R'L" />} />
                              <Eq expr=" ≈ 0  ⇒  vo ≈ −ic2 · R'L" />
                            </span>,
                            <span key="q2cond" className="inline-flex items-center flex-wrap justify-center gap-x-3 font-serif text-[15px] sm:text-[16px] text-slate-900">
                              <span>
                                <Eq expr="vb2 = 0" />{' '}
                                <span className="text-xs font-sans text-slate-500">(via C<sub>B</sub>)</span>
                              </span>
                              <span>
                                <span className="inline-flex items-baseline whitespace-nowrap">
                                  <i className="italic">v</i>
                                  <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">e2</sub>
                                </span>
                                <Eq expr=" = vc1" />
                              </span>
                            </span>,
                            <span key="vbe2" className="inline-flex items-center font-serif text-[15px] sm:text-[16px] text-slate-900">
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">v</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">be2</sub>
                              </span>
                              <Eq expr=" = vb2 − " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">v</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">e2</sub>
                              </span>
                              <Eq expr=" = 0 − vc1 = −vc1" />
                            </span>,
                            <span key="ic2" className="inline-flex items-center font-serif text-[15px] sm:text-[16px] text-slate-900">
                              <Eq expr="ic2 = gm2 · " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">v</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">be2</sub>
                              </span>
                              <Eq expr=" = −gm2 · vc1" />
                            </span>,
                            <Eq key="rlp" expr="R'L = RC ∥ RL" className="text-[15px] sm:text-[16px]" />,
                          ],
                          supportNote: (
                            <>
                              Because <MathFormula formula="β2·ro2 ≫ R'L" />, output-resistance leakage current is negligible. Bypass capacitor <MathFormula formula="CB" /> grounds <MathFormula formula="Q2" />’s base (<MathFormula formula="vb2 = 0" />), so the two minus signs cancel—making Stage 2 non-inverting (0° phase shift).
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Substitute <MathFormula formula="Av1" className="text-[#102a4c]" /> and{' '}
                              <MathFormula formula="Av2" className="text-[#102a4c]" /> into (a)
                            </>
                          ),
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Av = (−" />
                              <Frac
                                num={<Eq expr="gm1" />}
                                den={
                                  <span className="line-through decoration-rose-600 decoration-[1.5px]">
                                    <Eq expr="gm2" />
                                  </span>
                                }
                              />
                              <Eq expr=") · [ +" />
                              <span className="line-through decoration-rose-600 decoration-[1.5px]">
                                <Eq expr="gm2" />
                              </span>
                              <Eq expr=" · (RC ∥ RL) ]" />
                            </span>
                          ),
                          supportTitle: 'Direct cancellation of gm2',
                          supportEquations: [
                            <span key="sub" className="inline-flex items-center flex-wrap justify-center gap-x-2.5 font-serif text-[15px] sm:text-[16px] text-slate-900">
                              <span className="inline-flex items-center">
                                <Eq expr="Av1 = −" />
                                <Frac compact num={<Eq expr="gm1" />} den={<Eq expr="gm2" />} />
                              </span>
                              <Eq expr="," />
                              <Eq expr="Av2 ≈ +gm2·(RC ∥ RL)" />
                            </span>,
                          ],
                          supportNote: (
                            <>
                              <MathFormula formula="gm2" /> cancels from denominator and numerator, leaving only{' '}
                              <MathFormula formula="Q1" />’s transconductance and the output load{' '}
                              <MathFormula formula="RC ∥ RL" />.
                            </>
                          ),
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="default">
                            <Eq expr="Av1 ≈ −1" />
                          </EqBox>
                          <EqBox variant="default">
                            <Eq expr="Av2 ≈ +gm2 · (RC ∥ RL)" />
                          </EqBox>
                          <EqBox variant="final">
                            <Eq expr="Av = −gm1 · (RC ∥ RL)" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          <strong className="text-slate-900">Physical Significance:</strong>{' '}
                          <MathFormula formula="Q1" /> converts <MathFormula formula="vi" /> into signal current{' '}
                          <MathFormula formula="gm1·vi" /> while its own collector swing stays very small (
                          <MathFormula formula="Av1 ≈ −1" />), keeping Miller capacitance low.{' '}
                          <MathFormula formula="Q2" /> acts as a non-inverting current buffer delivering that current to{' '}
                          <MathFormula formula="RC ∥ RL" />—preserving full CE voltage gain with much wider bandwidth.
                        </p>
                      }
                    />
                    )}

                    {/* Derivation 3: Miller Input Capacitance */}
                    {step4Tab === 'miller' && (
                    <DerivationBoard
                      heading="3. Miller Input Capacitance Derivation — CM,in(Cascode)"
                      subtitle="Applying Miller’s theorem to Q1’s base–collector capacitance Cµ1"
                      steps={[
                        {
                          label: 'Apply Miller’s theorem to feedback capacitor Cµ1',
                          equation: <Eq expr="CM,in = Cµ1·(1 − Av1)" />,
                          supportTitle: 'Feedback path across Q1',
                          supportNote: 'Cµ1 bridges Q1 base (vi) and Q1 collector (vc1 = Av1·vi).',
                        },
                        {
                          label: 'Substitute Cascode Stage 1 gain Av1 ≈ −1',
                          equation: <Eq expr="CM,in(Cascode) = Cµ1·[1 − (−1)] = 2·Cµ1" />,
                          supportTitle: 'Small voltage swing across Cµ1',
                          supportNote: 'Voltage across Cµ1 is only 2·vi instead of (1 + |Av|)·vi.',
                        },
                        {
                          label: 'Compare against a Single CE amplifier',
                          equation: <Eq expr="CM,in(CE) = Cµ·(1 + gm·R'L)   ≫   2·Cµ1" />,
                          supportTitle: 'Why upper cutoff fH jumps higher',
                          supportNote: "With gm·R'L = 100, single CE multiplies Cµ by 101× vs. only 2× in Cascode.",
                        },
                      ]}
                      finalExpression={
                        <EqBox variant="final">
                          <Eq expr="CM,in(Cascode) ≈ 2·Cµ1" />
                        </EqBox>
                      }
                      physicalInterpretation={
                        <p>
                          Eliminating the Miller multiplication of <MathFormula formula="Cµ1" /> is the main reason Cascode amplifiers are used in wideband and RF designs. Lower input capacitance shifts the dominant input high-frequency pole far higher, extending bandwidth <MathFormula formula="fH" /> without sacrificing gain.
                        </p>
                      }
                    />
                    )}

                    {/* Derivation 4: Output Resistance (Simple 7-Step Student Flow, Topic 1.5 Layout) */}
                    {step4Tab === 'rout' && (
                    <DerivationBoard
                      heading={
                        <>
                          4. Output Resistance Derivation —{' '}
                          <MathFormula formula="Rout(Cascode)" className="text-[#102a4c]" />
                        </>
                      }
                      subtitle={
                        <>
                          Test-source method (<MathFormula formula="vi = 0" />, <MathFormula formula="RL" /> removed) — simple step-by-step flow
                        </>
                      }
                      diagram={<CascodeRoutTestDiagram />}
                      steps={[
                        {
                          label: (
                            <>
                              Express overall output resistance at collector{' '}
                              <MathFormula formula="C2" className="text-[#102a4c]" />
                            </>
                          ),
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Rout(Cascode) = RC ∥ " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">o,Q2</sub>
                              </span>
                            </span>
                          ),
                          supportTitle: 'Thévenin output test at C2',
                          supportNote: (
                            <>
                              Remove <MathFormula formula="RL" /> and set <MathFormula formula="vi = 0" />. Looking into node{' '}
                              <MathFormula formula="C2" />, <MathFormula formula="RC" /> (to AC ground) sits in parallel with{' '}
                              <MathFormula formula="Q2" />’s collector resistance{' '}
                              <span className="inline-flex items-baseline whitespace-nowrap font-serif">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">o,Q2</sub>
                              </span>.
                            </>
                          ),
                        },
                        {
                          label: 'Start with the test-source definition',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">o,Q2</sub>
                              </span>
                              <Eq expr=" = " />
                              <Frac num={<Eq expr="vx" />} den={<Eq expr="ix" />} />
                            </span>
                          ),
                          supportTitle: 'Apply test source at Q2 collector',
                          supportNote: (
                            <>
                              Apply a test voltage <MathFormula formula="vx" /> at <MathFormula formula="C2" /> pushing{' '}
                              <MathFormula formula="ix" /> into <MathFormula formula="Q2" />’s collector to find{' '}
                              <span className="inline-flex items-baseline whitespace-nowrap font-serif">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">o,Q2</sub>
                              </span>.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Write <MathFormula formula="ix" className="text-[#102a4c]" /> using KCL at collector{' '}
                              <MathFormula formula="C2" className="text-[#102a4c]" />
                            </>
                          ),
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="ix = gm2 · " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">v</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">be2</sub>
                              </span>
                              <Eq expr=" + " />
                              <Frac
                                num={
                                  <span className="inline-flex items-center">
                                    <Eq expr="vx − " />
                                    <span className="inline-flex items-baseline whitespace-nowrap">
                                      <i className="italic">v</i>
                                      <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">e2</sub>
                                    </span>
                                  </span>
                                }
                                den={<Eq expr="ro2" />}
                              />
                            </span>
                          ),
                          supportTitle: 'Two paths inside Q2',
                          supportNote: (
                            <>
                              Test current <MathFormula formula="ix" /> splits between the dependent source{' '}
                              <MathFormula formula="gm2" />·
                              <span className="inline-flex items-baseline whitespace-nowrap font-serif">
                                <i className="italic">v</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">be2</sub>
                              </span>{' '}
                              and output resistance <MathFormula formula="ro2" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Substitute{' '}
                              <span className="inline-flex items-baseline whitespace-nowrap font-serif">
                                <i className="italic">v</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">be2</sub>
                              </span>{' '}
                              and{' '}
                              <span className="inline-flex items-baseline whitespace-nowrap font-serif">
                                <i className="italic">v</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">e2</sub>
                              </span>
                            </>
                          ),
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="ix = −gm2 · ix · " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">E,eq</sub>
                              </span>
                              <Eq expr=" + " />
                              <Frac
                                num={
                                  <span className="inline-flex items-center">
                                    <Eq expr="vx − ix · " />
                                    <span className="inline-flex items-baseline whitespace-nowrap">
                                      <i className="italic">R</i>
                                      <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">E,eq</sub>
                                    </span>
                                  </span>
                                }
                                den={<Eq expr="ro2" />}
                              />
                            </span>
                          ),
                          supportTitle: 'From emitter node E2 (vi = 0)',
                          supportEquations: [
                            <span key="reeq" className="inline-flex items-center font-serif text-[14.5px] sm:text-[15.5px] text-slate-900">
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">E,eq</sub>
                              </span>
                              <Eq expr=" = ro1 ∥ rπ2" />
                            </span>,
                            <span key="vb2" className="inline-flex items-center font-serif text-[14.5px] sm:text-[15.5px] text-slate-900">
                              <Eq expr="vb2 = 0" />{' '}
                              <span className="ml-1 text-xs font-sans text-slate-500">(via C<sub>B</sub>)</span>
                            </span>,
                            <span key="ve2" className="inline-flex items-center font-serif text-[14.5px] sm:text-[15.5px] text-slate-900">
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">v</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">e2</sub>
                              </span>
                              <Eq expr=" = vc1 = ix · " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">E,eq</sub>
                              </span>
                            </span>,
                            <span key="vbe2" className="inline-flex items-center font-serif text-[14.5px] sm:text-[15.5px] text-slate-900">
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">v</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">be2</sub>
                              </span>
                              <Eq expr=" = vb2 − " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">v</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">e2</sub>
                              </span>
                              <Eq expr=" = 0 − vc1 = −vc1" />
                            </span>,
                            <span key="vbe2ix" className="inline-flex items-center font-serif text-[14.5px] sm:text-[15.5px] text-slate-900">
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">v</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">be2</sub>
                              </span>
                              <Eq expr=" = −ix · " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">E,eq</sub>
                              </span>
                            </span>,
                          ],
                          supportNote: (
                            <>
                              With <MathFormula formula="vi = 0" />, <MathFormula formula="Q1" />’s current source is off, so{' '}
                              <MathFormula formula="ro1" /> and <MathFormula formula="rπ2" /> sit in parallel from <MathFormula formula="E2" /> to AC ground.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Multiply by <MathFormula formula="ro2" className="text-[#102a4c]" /> and solve for{' '}
                              <MathFormula formula="vx" className="text-[#102a4c]" />
                            </>
                          ),
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="vx = ix · [ ro2 · (1 + gm2 · " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">E,eq</sub>
                              </span>
                              <Eq expr=") + " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">E,eq</sub>
                              </span>
                              <Eq expr=" ]" />
                            </span>
                          ),
                          supportTitle: 'Clear the fraction & group ix',
                          supportEquations: [
                            <span key="mult" className="inline-flex items-center font-serif text-[14.5px] sm:text-[15.5px] text-slate-900">
                              <Eq expr="ix·ro2 = −gm2·ro2·ix·" />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">E,eq</sub>
                              </span>
                              <Eq expr=" + vx − ix·" />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">E,eq</sub>
                              </span>
                            </span>,
                          ],
                          supportNote: (
                            <>
                              Move both negative <MathFormula formula="ix" /> terms to the left and factor out <MathFormula formula="ix" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Divide by <MathFormula formula="ix" className="text-[#102a4c]" /> and simplify
                            </>
                          ),
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">o,Q2</sub>
                              </span>
                              <Eq expr=" = " />
                              <Frac num={<Eq expr="vx" />} den={<Eq expr="ix" />} />
                              <Eq expr=" ≈ ro2 · [ 1 + gm2 · (ro1 ∥ rπ2) ]" />
                            </span>
                          ),
                          supportTitle: 'Drop the tiny trailing term',
                          supportEquations: [
                            <span key="exact" className="inline-flex items-center font-serif text-[14.5px] sm:text-[15.5px] text-slate-900">
                              <Eq expr="Exact: ro2·(1 + gm2·" />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">E,eq</sub>
                              </span>
                              <Eq expr=") + " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">E,eq</sub>
                              </span>
                            </span>,
                          ],
                          supportNote: (
                            <>
                              Because <MathFormula formula="gm2·ro2 ≫ 1" />, the standalone{' '}
                              <span className="inline-flex items-baseline whitespace-nowrap font-serif">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">E,eq</sub>
                              </span>{' '}
                              is negligible compared to the amplified term.
                            </>
                          ),
                        },
                        {
                          label: 'Evaluate the two practical limits',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">o,Q2</sub>
                              </span>
                              <Eq expr=" ≈ ro2 · (1 + gm2 · ro1)   →   β2 · ro2" />
                            </span>
                          ),
                          supportTitle: 'Maximum BJT limit (β2 · ro2)',
                          supportEquations: [
                            <Eq key="lim1" expr="If ro1 ≪ rπ2 :  ro1 ∥ rπ2 ≈ ro1" className="text-[14px] sm:text-[15px]" />,
                            <span key="lim2" className="inline-flex items-center font-serif text-[14px] sm:text-[15px] text-slate-900">
                              <Eq expr="If ro1 ≫ rπ2 :  gm2 · rπ2 = gm2 · " />
                              <Frac compact num={<Eq expr="β2" />} den={<Eq expr="gm2" />} />
                              <Eq expr=" = β2" />
                            </span>,
                          ],
                          supportNote: (
                            <>
                              <MathFormula formula="rπ2" /> caps the parallel pair, so intrinsic output resistance rises up to roughly{' '}
                              <MathFormula formula="β2·ro2" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Combine in parallel with <MathFormula formula="RC" className="text-[#102a4c]" />
                            </>
                          ),
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Rout(Cascode) = RC ∥ " />
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">o,Q2</sub>
                              </span>
                              <Eq expr=" ≈ RC ∥ (β2 · ro2)" />
                            </span>
                          ),
                          supportTitle: 'Output port parallel paths',
                          supportNote: (
                            <>
                              At node <MathFormula formula="C2" />, <MathFormula formula="RC" /> connects directly to AC ground (
                              <MathFormula formula="+VCC = 0" />) in parallel with{' '}
                              <span className="inline-flex items-baseline whitespace-nowrap font-serif">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1px]">o,Q2</sub>
                              </span>.
                            </>
                          ),
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="default">
                            <span className="inline-flex items-center font-serif text-[16px] sm:text-[17px] text-slate-900">
                              <span className="inline-flex items-baseline whitespace-nowrap">
                                <i className="italic">R</i>
                                <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px] mr-[1.5px]">o,Q2</sub>
                              </span>
                              <Eq expr=" ≈ β2 · ro2" />
                            </span>
                          </EqBox>
                          <EqBox variant="final">
                            <Eq expr="Rout(Cascode) = RC ∥ [ro2(1 + gm2·ro1)] ≈ RC ∥ (β2·ro2)" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          <strong className="text-slate-900">Physical Significance:</strong>{' '}
                          <MathFormula formula="Q2" /> shields <MathFormula formula="Q1" /> from output voltage swings, multiplying intrinsic output resistance from{' '}
                          <MathFormula formula="ro2" /> up toward <MathFormula formula="β2·ro2" /> (ideal for active-loaded IC amplifiers and current mirrors). When a discrete resistor{' '}
                          <MathFormula formula="RC" /> is used, <MathFormula formula="RC" /> dominates because <MathFormula formula="RC ≪ β2·ro2" />.
                        </p>
                      }
                    />
                    )}

                    {/* Quick Formula Summary */}
                    <div className="space-y-2 pt-1">
                      <div className="text-sm font-bold text-slate-900">
                        Quick Formula Summary (Derived Above)
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs sm:text-sm">
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-slate-800">1. Input Resistance:</span>
                          <MathFormula formula="Ri(Cascode) = R2 ∥ R3 ∥ rπ1" className="font-bold text-slate-900" />
                        </div>

                        <div className="rounded-lg bg-rose-50/70 border border-rose-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-rose-900">2. Stage 1 (CE) Gain:</span>
                          <MathFormula formula="Av1 = −gm1 · re2 = −gm1 / gm2 ≈ −1" className="font-bold text-rose-950" />
                        </div>

                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-slate-800">3. Stage 2 (CB) Gain:</span>
                          <MathFormula formula="Av2 = +gm2 · (RC ∥ RL)" className="font-bold text-slate-900" />
                        </div>

                        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-emerald-900">4. Overall Midband Gain:</span>
                          <MathFormula formula="Av(Cascode) = Av1 · Av2 = −gm1 · (RC ∥ RL)" className="font-bold text-emerald-950" />
                        </div>

                        <div className="rounded-lg bg-sky-50/70 border border-sky-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-sky-900">5. Input Miller Capacitance:</span>
                          <MathFormula formula="CM,in(Cascode) = Cµ1(1 − Av1) ≈ 2 · Cµ1" className="font-bold text-sky-950" />
                        </div>

                        <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-indigo-900">6. Output Resistance:</span>
                          <MathFormula formula="Rout(Cascode) = RC ∥ [ro2(1 + gm2·ro1)] ≈ RC ∥ (β2·ro2)" className="font-bold text-indigo-950" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
              </>
            ) : (
              <div
                id="t17-step3"
                className="rounded-xl bg-white border border-slate-200 overflow-hidden scroll-mt-20"
              >
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: CE vs. Cascode Bandwidth (<MathFormula formula="fH" />) and Miller Capacitance
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Adjust <MathFormula formula="R'L" />, <MathFormula formula="gm" />, <MathFormula formula="Rsig" />, and <MathFormula formula="Cµ" /> directly below the Bode plot to compare midband gain and upper cutoff frequency <MathFormula formula="fH" />.
                  </p>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
          {/* 4-Card KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-slate-700 uppercase">
                Midband Gain (Both)
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-slate-950 tabular-nums">
                {lab.avMag.toFixed(0)} V/V ({lab.avDb.toFixed(1)} dB)
              </div>
              <div className="text-[11px] font-mono text-slate-600">
                Identical <MathFormula formula="|Av| = gm·R'L" className="text-slate-700" />
              </div>
            </div>

            <div className="rounded-xl bg-rose-50/60 border border-rose-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-rose-800 uppercase">
                Miller Cap <MathFormula formula="CM,in" className="normal-case text-rose-800" />
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-rose-900 tabular-nums">
                {lab.cMillerCePf.toFixed(0)} → {lab.cMillerCascodePf.toFixed(1)} pF
              </div>
              <div className="text-[11px] font-mono text-rose-800">
                {lab.millerReductionFactor.toFixed(0)}× smaller in Cascode
              </div>
            </div>

            <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-indigo-800 uppercase">
                Upper Cutoff <MathFormula formula="fH" className="normal-case text-indigo-800" />
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-indigo-950 tabular-nums">
                {formatFreq(lab.fHCeHz)} → {formatFreq(lab.fHCascodeHz)}
              </div>
              <div className="text-[11px] font-mono text-indigo-700">
                {lab.bwGainFactor.toFixed(1)}× wider bandwidth
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-emerald-800 uppercase">
                Intrinsic Output <MathFormula formula="Rout" className="normal-case text-emerald-800" />
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-emerald-950 tabular-nums">
                {lab.roCeKohm.toFixed(0)} kΩ → {lab.roCascodeMohm.toFixed(1)} MΩ
              </div>
              <div className="text-[11px] font-mono text-emerald-800">
                ~100× boost (<MathFormula formula="β·ro" className="text-emerald-800" />)
              </div>
            </div>
          </div>

          {/* High-Frequency Bode Comparison SVG (Full Width Above Sliders) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-600" />
                HIGH-FREQUENCY RESPONSE: SINGLE CE (DASHED ROSE) VS. CASCODE (SOLID INDIGO)
              </span>
              <span className="font-mono text-emerald-700 font-semibold">
                Bandwidth Gain: +{lab.bwGainFactor.toFixed(1)}×
              </span>
            </div>

            <svg
              viewBox="0 0 640 222"
              className="w-full max-h-[260px] h-auto block mx-auto"
              role="img"
              aria-label="Normalized high-frequency Bode magnitude plot comparing Single Common-Emitter amplifier cutoff fH(CE) against Cascode amplifier cutoff fH(Cascode)"
            >
              {/* Shaded Bandwidth Extension Zone between fH(CE) and fH(Cascode) */}
              <rect
                x={lab.fHCeX}
                y="28"
                width={Math.max(4, lab.fHCascodeX - lab.fHCeX)}
                height="152"
                fill="#eef2ff"
                opacity="0.85"
              />

              {/* Horizontal dB Gridlines */}
              {[0, -6, -12, -18, -24].map((db) => {
                const y = 28 + (-db / 24) * (180 - 28);
                return (
                  <g key={db}>
                    <line x1="58" y1={y} x2="612" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                    <text
                      x="50"
                      y={y + 3.5}
                      textAnchor="end"
                      fill="#475569"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {db} dB
                    </text>
                  </g>
                );
              })}

              {/* -3 dB Reference Line */}
              <line
                x1="58"
                y1={lab.minus3Y}
                x2="612"
                y2={lab.minus3Y}
                stroke="#dc2626"
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />
              <text
                x="608"
                y={lab.minus3Y - 5}
                textAnchor="end"
                fill="#dc2626"
                fontSize="9.5"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                −3 dB Cutoff
              </text>

              {/* Log Frequency Ticks (10 kHz to 100 MHz) */}
              {[
                { log: 4, label: '10 kHz' },
                { log: 5, label: '100 kHz' },
                { log: 6, label: '1 MHz' },
                { log: 7, label: '10 MHz' },
                { log: 8, label: '100 MHz' },
              ].map((t) => {
                const x = 58 + ((t.log - 4) / 4) * (612 - 58);
                return (
                  <g key={t.label}>
                    <line x1={x} y1="28" x2={x} y2="180" stroke="#f1f5f9" strokeWidth="1" />
                    <text
                      x={x}
                      y="197"
                      textAnchor="middle"
                      fill="#475569"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {t.label}
                    </text>
                  </g>
                );
              })}

              {/* Axes */}
              <line x1="58" y1="180" x2="612" y2="180" stroke="#0f172a" strokeWidth="2" />
              <line x1="58" y1="24" x2="58" y2="180" stroke="#0f172a" strokeWidth="2" />

              {/* Single CE Curve (Dashed Rose) */}
              <path
                d={lab.cePath}
                fill="none"
                stroke="#e11d48"
                strokeWidth="2.6"
                strokeDasharray="7 4"
              />

              {/* Cascode Curve (Solid Indigo) */}
              <path
                d={lab.cascodePath}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="3.4"
                strokeLinejoin="round"
              />

              {/* Cutoff Vertical Markers & Dots */}
              <line
                x1={lab.fHCeX}
                y1={lab.minus3Y}
                x2={lab.fHCeX}
                y2="180"
                stroke="#e11d48"
                strokeWidth="1.6"
                strokeDasharray="3 3"
              />
              <circle cx={lab.fHCeX} cy={lab.minus3Y} r="5" fill="#e11d48" />
              <text
                x={Math.max(108, lab.fHCeX - 6)}
                y="170"
                textAnchor="end"
                fill="#be123c"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                {renderSvgNotation('fH(CE)', 10.5)}
              </text>

              <line
                x1={lab.fHCascodeX}
                y1={lab.minus3Y}
                x2={lab.fHCascodeX}
                y2="180"
                stroke="#4f46e5"
                strokeWidth="1.6"
                strokeDasharray="3 3"
              />
              <circle cx={lab.fHCascodeX} cy={lab.minus3Y} r="5" fill="#4f46e5" />
              <text
                x={Math.min(540, lab.fHCascodeX + 6)}
                y="170"
                textAnchor="start"
                fill="#3730a3"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                {renderSvgNotation('fH(Cascode)', 10.5)}
              </text>

              {/* Bandwidth Extension Arrow Label */}
              {lab.fHCascodeX - lab.fHCeX > 72 && (
                <text
                  x={(lab.fHCeX + lab.fHCascodeX) / 2}
                  y="74"
                  textAnchor="middle"
                  fill="#4338ca"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  +{lab.bwGainFactor.toFixed(1)}× BW
                </text>
              )}

              <text
                x="612"
                y="214"
                textAnchor="end"
                fill="#475569"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                Frequency f (Logarithmic Scale) →
              </text>
            </svg>
          </div>

          {/* Interactive Controls Directly Below Bode Plot */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-200/60">
              <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                MILLER &amp; HIGH-FREQUENCY CONTROLS
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-white border border-indigo-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => applyPreset('standard')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Balanced Lab
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('highgain')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  High-Gain Miller Stress
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('rf')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  RF Wideband
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t17-rl">
                    Effective Load <MathFormula formula="R'L" />
                  </label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {rLPrimeKohm.toFixed(1)} kΩ
                  </span>
                </div>
                <input
                  id="t17-rl"
                  type="range"
                  min={1.0}
                  max={10.0}
                  step={0.2}
                  value={rLPrimeKohm}
                  onChange={(e) => setRLPrimeKohm(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t17-gm">
                    Transconductance <MathFormula formula="gm" />
                  </label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">
                    {gmMaPerV} mA/V
                  </span>
                </div>
                <input
                  id="t17-gm"
                  type="range"
                  min={20}
                  max={80}
                  step={5}
                  value={gmMaPerV}
                  onChange={(e) => setGmMaPerV(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t17-rsig">
                    Source Res. <MathFormula formula="Rsig" />
                  </label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">
                    {rsigKohm.toFixed(1)} kΩ
                  </span>
                </div>
                <input
                  id="t17-rsig"
                  type="range"
                  min={0.5}
                  max={5.0}
                  step={0.1}
                  value={rsigKohm}
                  onChange={(e) => setRsigKohm(parseFloat(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t17-cmu">
                    Junction Cap <MathFormula formula="Cµ" />
                  </label>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">
                    {cmuPf.toFixed(1)} pF
                  </span>
                </div>
                <input
                  id="t17-cmu"
                  type="range"
                  min={1.0}
                  max={10.0}
                  step={0.5}
                  value={cmuPf}
                  onChange={(e) => setCmuPf(parseFloat(e.target.value))}
                  className="w-full accent-rose-600"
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

      {/* Comparison Table: Single CE vs. Cascode */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            3. Summary Comparison: Single CE vs. Cascode Amplifier
          </h3>
        </div>
        <div className="p-5 sm:p-6">
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="py-2.5 px-4">Parameter</th>
                  <th className="py-2.5 px-4">Single Common-Emitter (CE)</th>
                  <th className="py-2.5 px-4 text-indigo-900 bg-indigo-50/50">
                    Cascode Amplifier (CE–CB)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Overall Midband Gain
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="Av = −gm · (RC ∥ RL)" />
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 font-medium">
                    <MathFormula formula="Av = −gm · (RC ∥ RL)" /> (Same)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Input Resistance <MathFormula formula="Ri" />
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="RB ∥ rπ1" /> (Moderate)
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 font-medium">
                    <MathFormula formula="R2 ∥ R3 ∥ rπ1" /> (Same)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Miller Input Cap <MathFormula formula="CM,in" />
                  </td>
                  <td className="py-2.5 px-4 text-rose-800">
                    <MathFormula formula="Cµ(1 + gm · R'L)" className="text-rose-800" /> (Very Large)
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 text-emerald-900 font-semibold">
                    <MathFormula formula="≈ 2 · Cµ" className="text-emerald-900" /> (Drastically Reduced)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Upper Cutoff <MathFormula formula="fH" />
                  </td>
                  <td className="py-2.5 px-4 text-rose-800">Limited by Miller pole</td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 text-emerald-900 font-semibold">
                    Much higher (Wideband / RF ready)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Intrinsic Output Res. <MathFormula formula="Ro" />
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="ro" /> (Moderate)
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 text-emerald-900 font-semibold">
                    <MathFormula formula="≈ β · ro" className="text-emerald-900" /> (Ultra-High)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    DC Voltage Headroom
                  </td>
                  <td className="py-2.5 px-4 text-emerald-800">
                    Wider swing (1 transistor stacked)
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 text-amber-900">
                    Slightly reduced swing (2 transistors stacked: <MathFormula formula="VCE1 + VCE2" />)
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
