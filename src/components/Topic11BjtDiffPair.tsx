import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  SlidersHorizontal,
} from 'lucide-react';
import { MathFormula, RichMathText, formatProseNotation, renderSvgNotation } from './MathFormula';
import { DerivationBoard, EqBox, KatexExpr } from './DerivationBoard';

interface Topic11BjtDiffPairProps {
  onAskTutor: (prompt: string) => void;
}

type BjtDiffBlockId = 'pair' | 'tail' | 'nodeE' | 'rid';
type BjtDiffStep = 1 | 2 | 3 | 4;

interface BlockSpec {
  id: BjtDiffBlockId;
  tabLabel: string;
  title: string;
  dcRole: string[];
  acRole: string[];
  keyEquation: string;
}

const BJT_DIFF_BLOCKS: BlockSpec[] = [
  {
    id: 'pair',
    tabLabel: 'Q1 & Q2 · Matched NPN Pair',
    title: 'Matched NPN Pair Q1 & Q2',
    dcRole: [
      'Both matched transistors share the tail current equally at `vid = 0`, and each base draws a small DC current `IB = IC / β`.',
    ],
    acRole: [
      'The input difference steers the tail current sharply: about `98%` of `IEE` moves to one transistor within `|vid| ≈ 4·VT` (`≈ 100 mV`).',
    ],
    keyEquation: 'iC1 − iC2 = α·IEE·tanh(vid / 2VT)',
  },
  {
    id: 'tail',
    tabLabel: 'IEE & REE · Tail Source',
    title: 'Constant Tail Source IEE & REE',
    dcRole: [
      'Keeps the total emitter current constant (`iE1 + iE2 = IEE`) even if `β` changes.',
    ],
    acRole: [
      'For equal (common-mode) inputs, `REE` acts like `2·REE` in each half-circuit, which keeps common-mode gain very small.',
    ],
    keyEquation: 'Acm(SE) ≈ −α·RC / (re + 2·REE)',
  },
  {
    id: 'nodeE',
    tabLabel: 'Node E · Common Emitter',
    title: 'Shared Emitter Node E',
    dcRole: [
      'Sits one diode drop below the base common-mode voltage (`vE = VCM − 0.7 V`).',
    ],
    acRole: [
      'Stays at `0 V` AC (virtual ground) when equal and opposite differential signals are applied.',
    ],
    keyEquation: 'vE = VCM − VBE',
  },
  {
    id: 'rid',
    tabLabel: 'Rid = 2·rπ · Input Resistance',
    title: 'Finite Differential Input Resistance',
    dcRole: [
      'Because a BJT needs base current, the two base-emitter resistances `rπ1` and `rπ2` sit in series between the two inputs.',
    ],
    acRole: [
      'This makes `Rid` finite. Adding small emitter resistors `Re` increases `Rid` and widens the linear input range.',
    ],
    keyEquation: 'Rid = 2·(β + 1)(re + Re)',
  },
];

interface DerivStepInfo {
  step: BjtDiffStep;
  shortTitle: string;
  heading: string;
  bullets: string[];
}

const BJT_DIFF_STEPS: DerivStepInfo[] = [
  {
    step: 1,
    shortTitle: '1. Large-Signal Sharing',
    heading: 'Large-Signal Operation: Sharing the Tail Current',
    bullets: [
      'The input difference **`vid = vBE1 − vBE2`** controls how `IEE` splits between `Q1` and `Q2`. When `vid = 0`, each transistor carries half of `IEE`.',
      'Since total current stays fixed (`iE1 + iE2 = IEE`), increasing `vB1` increases `iC1` and decreases `iC2` by the same amount.',
      'The difference follows **`iC1 − iC2 = α·IEE · tanh(vid / 2VT)`**. Once `|vid| ≈ 4·VT ≈ 100 mV`, about `98%` of the tail current flows in one transistor.',
    ],
  },
  {
    step: 2,
    shortTitle: '2. Small-Signal Gain',
    heading: 'Small-Signal Operation: Basic Model & Differential Gain',
    bullets: [
      'For small inputs (`|vid| ≪ 2·VT ≈ 50 mV`), the `tanh` curve is nearly a straight line (`tanh(x) ≈ x`), so the amplifier works linearly.',
      'Each transistor has transconductance **`gm = IC / VT`** (with `IC = α·IEE / 2`) and emitter resistance `re = α / gm`.',
      'With `vbe1 = +vid/2` and `vbe2 = −vid/2`, collector currents change equally and oppositely: **`ic1 = +(gm/2)·vid`** and **`ic2 = −(gm/2)·vid`**.',
    ],
  },
  {
    step: 3,
    shortTitle: '3. Diff & CM Half-Circuits',
    heading: 'Half-Circuits: Virtual Ground, Input Resistance & Common Mode',
    bullets: [
      'For **differential signals**, Node E stays at `0 V` AC (virtual ground), so each side is a simple CE stage with **`Ad = vod / vid = gm·(RC ∥ ro)`** and single-ended gain `|Ad(SE)| = ½·gm·(RC ∥ ro)`.',
      'Because base current flows into `rπ` of each BJT, the **differential input resistance is finite**: **`Rid = 2·rπ = 2(β + 1)·re`**.',
      'For **common-mode signals**, `REE` splits into **`2·REE`** per side, giving small gain **`Acm(SE) = −α·RC / (re + 2·REE)`** and large input resistance **`Ricm ≈ (β + 1)·(2·REE)`**.',
    ],
  },
  {
    step: 4,
    shortTitle: '4. Degeneration & Equations',
    heading: 'Emitter Degeneration (Re) & Step-by-Step Derivations',
    bullets: [
      'Adding equal resistors **`Re`** at both emitters widens the linear input range to **`|vid(lin)| ≈ IEE·Re + 2·VT`** and raises input resistance to **`Rid = 2(β + 1)(re + Re)`**.',
      'Voltage gain drops to **`Ad = α·RC / (re + Re)`**, trading excess gain for cleaner linear amplification and less dependence on `VT`.',
      'Follow the three step-by-step derivations below. Key formulas are collected in Section 3.',
    ],
  },
];

/* ============================================================================
 * STEP 01: FULL-WIDTH PROJECTOR-CLEAR BJT DIFF PAIR SCHEMATIC SVG (100% CONNECTED)
 * ==========================================================================*/
const BjtDiffSchematicSvg: React.FC<{ activeBlock: BjtDiffBlockId }> = ({
  activeBlock,
}) => {
  const isPair = activeBlock === 'pair';
  const isTail = activeBlock === 'tail';
  const isNodeE = activeBlock === 'nodeE';
  const isRid = activeBlock === 'rid';

  return (
    <svg
      viewBox="0 0 820 338"
      className="w-full h-auto block"
      role="img"
      aria-label="Symmetric BJT Differential Pair schematic with matched NPN transistors Q1 and Q2, collector load resistors RC, shared common-emitter node E, and tail current source IEE with finite resistance REE"
    >
      {/* Interactive Highlight Frames */}
      {isPair && (
        <rect
          x="196"
          y="124"
          width="428"
          height="94"
          rx="12"
          fill="#eef2ff"
          stroke="#4f46e5"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isRid && (
        <rect
          x="128"
          y="148"
          width="564"
          height="64"
          rx="12"
          fill="#fffbeb"
          stroke="#d97706"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isNodeE && (
        <rect
          x="266"
          y="214"
          width="288"
          height="32"
          rx="8"
          fill="#fffbeb"
          stroke="#d97706"
          strokeWidth="2.4"
        />
      )}
      {isTail && (
        <rect
          x="332"
          y="246"
          width="174"
          height="74"
          rx="12"
          fill="#fef2f2"
          stroke="#e11d48"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}

      {/* +VCC Top Supply Rail */}
      <line x1="230" y1="24" x2="590" y2="24" stroke="#b91c1c" strokeWidth="3" />
      <text x="602" y="29" fill="#b91c1c" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +{renderSvgNotation('VCC', 14)}
      </text>

      {/* -VEE Bottom Supply Rail */}
      <line x1="310" y1="322" x2="510" y2="322" stroke="#0f172a" strokeWidth="3" />
      <text x="522" y="327" fill="#0f172a" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        −{renderSvgNotation('VEE', 14)}
      </text>

      {/* ==================== LEFT BRANCH: RC1 -> C1 -> Q1 -> E ==================== */}
      <line x1="292" y1="24" x2="292" y2="48" stroke="#b91c1c" strokeWidth="2.4" />
      <circle cx="292" cy="24" r="4" fill="#b91c1c" />
      <rect x="281" y="48" width="22" height="44" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
      <text x="271" y="75" textAnchor="end" fill="#0f172a" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RC', 13.5)}
      </text>
      {/* Collector wire from RC1 down to Q1 collector terminal (292, 154) */}
      <line x1="292" y1="92" x2="292" y2="154" stroke="#0f172a" strokeWidth="2.4" />
      <circle cx="292" cy="112" r="4.5" fill="#4f46e5" />
      <line x1="292" y1="112" x2="210" y2="112" stroke="#4f46e5" strokeWidth="2.4" />
      <circle cx="205" cy="112" r="5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.4" />
      <text x="192" y="117" textAnchor="end" fill="#4f46e5" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vC1', 14)}
      </text>
      <text x="304" y="136" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        ↓ {renderSvgNotation('iC1', 12)}
      </text>

      {/* Q1 IEEE NPN BJT Symbol (center 274, 172, r=24) */}
      {/* Base lead into (260, 172) */}
      <line x1="168" y1="172" x2="260" y2="172" stroke="#4f46e5" strokeWidth="2.6" />
      <circle cx="163" cy="172" r="5" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
      <text x="150" y="177" textAnchor="end" fill="#4f46e5" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vB1 (+)', 14)}
      </text>
      {isRid && (
        <text x="210" y="164" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ib1 → (rπ1)', 11.5)}
        </text>
      )}
      <circle cx="274" cy="172" r="24" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
      <line x1="250" y1="172" x2="260" y2="172" stroke="#4f46e5" strokeWidth="2.6" />
      <line x1="260" y1="158" x2="260" y2="186" stroke="#1e293b" strokeWidth="3.6" />
      {/* Collector angled leg (260,165) -> (292,154) exact rim */}
      <line x1="260" y1="165" x2="292" y2="154" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
      {/* Emitter angled leg (260,179) -> (292,190) exact rim */}
      <line x1="260" y1="179" x2="292" y2="190" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
      {/* Outward NPN emitter arrow pointing down-right toward (292, 190) */}
      <polygon points="289,189 280,191 283,182" fill="#1e293b" />
      <text x="312" y="178" fill="#312e81" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Q1', 14)}
      </text>
      {/* Emitter lead straight down to Node E (292, 230) */}
      <line x1="292" y1="190" x2="292" y2="230" stroke="#0f172a" strokeWidth="2.4" />

      {/* ==================== RIGHT BRANCH: RC2 -> C2 -> Q2 -> E ==================== */}
      <line x1="528" y1="24" x2="528" y2="48" stroke="#b91c1c" strokeWidth="2.4" />
      <circle cx="528" cy="24" r="4" fill="#b91c1c" />
      <rect x="517" y="48" width="22" height="44" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
      <text x="549" y="75" fill="#0f172a" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RC', 13.5)}
      </text>
      {/* Collector wire from RC2 down to Q2 collector terminal (528, 154) */}
      <line x1="528" y1="92" x2="528" y2="154" stroke="#0f172a" strokeWidth="2.4" />
      <circle cx="528" cy="112" r="4.5" fill="#059669" />
      <line x1="528" y1="112" x2="610" y2="112" stroke="#059669" strokeWidth="2.4" />
      <circle cx="615" cy="112" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
      <text x="628" y="117" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vC2', 14)}
      </text>
      <text x="516" y="136" textAnchor="end" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('iC2 ↓', 12)}
      </text>

      {/* Q2 Mirrored IEEE NPN BJT Symbol (center 546, 172, r=24) */}
      {/* Base lead from right into (560, 172) */}
      <line x1="652" y1="172" x2="560" y2="172" stroke="#059669" strokeWidth="2.6" />
      <circle cx="657" cy="172" r="5" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
      <text x="670" y="177" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vB2 (−)', 14)}
      </text>
      {isRid && (
        <text x="610" y="164" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('(rπ2) ← ib2', 11.5)}
        </text>
      )}
      <circle cx="546" cy="172" r="24" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
      <line x1="570" y1="172" x2="560" y2="172" stroke="#059669" strokeWidth="2.6" />
      <line x1="560" y1="158" x2="560" y2="186" stroke="#1e293b" strokeWidth="3.6" />
      {/* Collector angled leg (560,165) -> (528,154) exact rim */}
      <line x1="560" y1="165" x2="528" y2="154" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
      {/* Emitter angled leg (560,179) -> (528,190) exact rim */}
      <line x1="560" y1="179" x2="528" y2="190" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
      {/* Outward NPN emitter arrow pointing down-left toward (528, 190) */}
      <polygon points="531,189 540,191 537,182" fill="#1e293b" />
      <text x="508" y="178" textAnchor="end" fill="#065f46" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Q2', 14)}
      </text>
      {/* Emitter lead straight down to Node E (528, 230) */}
      <line x1="528" y1="190" x2="528" y2="230" stroke="#0f172a" strokeWidth="2.4" />

      {/* Differential Output Label */}
      <rect x="342" y="96" width="136" height="30" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.6" />
      <text x="410" y="116" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vod = vC2 − vC1', 12.5)}
      </text>

      {/* ==================== COMMON-EMITTER NODE E & TAIL SOURCE IEE ==================== */}
      <line x1="292" y1="230" x2="528" y2="230" stroke={isNodeE ? '#d97706' : '#0f172a'} strokeWidth="2.8" />
      <circle cx="410" cy="230" r="4.8" fill={isNodeE ? '#d97706' : '#0f172a'} />
      <text x="352" y="222" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Node E ({renderSvgNotation('vE)', 12)}
      </text>

      {/* Tail Current Source IEE (center 392, 280) + parallel REE (456, 280) */}
      <line x1="410" y1="230" x2="410" y2="254" stroke="#0f172a" strokeWidth="2.4" />
      <circle cx="410" cy="254" r="3.6" fill="#0f172a" />
      {/* Branch left to IEE circle */}
      <line x1="382" y1="254" x2="454" y2="254" stroke="#0f172a" strokeWidth="2" />
      <line x1="382" y1="254" x2="382" y2="262" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="382" cy="280" r="18" fill="#fef2f2" stroke="#e11d48" strokeWidth="2.4" />
      <line x1="382" y1="269" x2="382" y2="288" stroke="#be123c" strokeWidth="2.2" />
      <polygon points="382,293 377,284 387,284" fill="#be123c" />
      <line x1="382" y1="298" x2="382" y2="310" stroke="#0f172a" strokeWidth="2.2" />
      <text x="356" y="285" textAnchor="end" fill="#be123c" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('IEE', 13.5)}
      </text>

      {/* Parallel finite output resistance REE */}
      <line x1="454" y1="254" x2="454" y2="264" stroke="#0f172a" strokeWidth="2" />
      <rect x="445" y="264" width="18" height="32" rx="3" fill="#ffffff" stroke="#e11d48" strokeWidth="2" />
      <line x1="454" y1="296" x2="454" y2="310" stroke="#0f172a" strokeWidth="2" />
      <text x="472" y="285" fill="#991b1b" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('REE', 12.5)}
      </text>

      {/* Bottom join to -VEE */}
      <line x1="382" y1="310" x2="454" y2="310" stroke="#0f172a" strokeWidth="2" />
      <circle cx="410" cy="310" r="3.6" fill="#0f172a" />
      <line x1="410" y1="310" x2="410" y2="322" stroke="#0f172a" strokeWidth="2.4" />
      <circle cx="410" cy="322" r="4" fill="#0f172a" />
    </svg>
  );
};

/* ============================================================================
 * STEP 02: 4-STEP VISUAL DERIVATION DIAGRAM (100% CONNECTED)
 * ==========================================================================*/
const BjtDiffDerivationSvg: React.FC<{ step: BjtDiffStep }> = ({ step }) => {
  if (step === 1) {
    return (
      <svg
        viewBox="0 0 820 278"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 1: Large-signal BJT differential pair schematic with Q1, Q2, RC loads, IEE tail source, vBE1 minus vBE2 equals vid loop, and tanh steering equation"
      >
        {/* Top banner */}
        <rect x="18" y="8" width="784" height="24" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.4" />
        <text x="410" y="24" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          LARGE-SIGNAL BJT PAIR:  {renderSvgNotation('vBE1 − vBE2 = vid', 11.5)}   ⇒   {renderSvgNotation('iE1 / iE2 = exp(vid / VT)', 11.5)}   &amp;   {renderSvgNotation('iE1 + iE2 = IEE', 11.5)}
        </text>

        {/* Schematic background frame */}
        <rect x="18" y="38" width="500" height="198" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />

        {/* +VCC Supply Rail */}
        <line x1="150" y1="54" x2="386" y2="54" stroke="#b91c1c" strokeWidth="2.4" />
        <text x="268" y="50" textAnchor="middle" fill="#991b1b" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +VCC
        </text>
        <circle cx="192" cy="54" r="3.4" fill="#b91c1c" />
        <circle cx="344" cy="54" r="3.4" fill="#b91c1c" />

        {/* RC1 */}
        <line x1="192" y1="54" x2="192" y2="66" stroke="#0f172a" strokeWidth="2" />
        <rect x="182" y="66" width="20" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="174" y="86" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC', 11)}
        </text>
        <line x1="192" y1="98" x2="192" y2="122" stroke="#0f172a" strokeWidth="2" />
        {/* iC1 arrow */}
        <line x1="208" y1="101" x2="208" y2="117" stroke="#4f46e5" strokeWidth="1.8" />
        <polygon points="208,121 204,114 212,114" fill="#4f46e5" />
        <text x="215" y="114" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('iC1', 10)}
        </text>
        {/* vC1 tap */}
        <circle cx="192" cy="108" r="3.4" fill="#4f46e5" />
        <line x1="192" y1="108" x2="108" y2="108" stroke="#4f46e5" strokeWidth="2" />
        <circle cx="104" cy="108" r="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
        <text x="95" y="112" textAnchor="end" fill="#4338ca" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vC1', 10.5)}
        </text>

        {/* RC2 */}
        <line x1="344" y1="54" x2="344" y2="66" stroke="#0f172a" strokeWidth="2" />
        <rect x="334" y="66" width="20" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="362" y="86" textAnchor="start" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC', 11)}
        </text>
        <line x1="344" y1="98" x2="344" y2="122" stroke="#0f172a" strokeWidth="2" />
        {/* iC2 arrow */}
        <line x1="328" y1="101" x2="328" y2="117" stroke="#059669" strokeWidth="1.8" />
        <polygon points="328,121 324,114 332,114" fill="#059669" />
        <text x="321" y="114" textAnchor="end" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('iC2', 10)}
        </text>
        {/* vC2 tap */}
        <circle cx="344" cy="108" r="3.4" fill="#059669" />
        <line x1="344" y1="108" x2="430" y2="108" stroke="#059669" strokeWidth="2" />
        <circle cx="434" cy="108" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2" />
        <text x="443" y="112" textAnchor="start" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vC2', 10.5)}
        </text>

        {/* Q1 NPN (left) */}
        <circle cx="179" cy="138" r="18" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
        <line x1="168" y1="126" x2="168" y2="150" stroke="#1e293b" strokeWidth="3" />
        <line x1="168" y1="132" x2="192" y2="122" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
        <line x1="168" y1="144" x2="192" y2="154" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
        <polygon points="189,153 182,155 184,148" fill="#1e293b" />
        <text x="155" y="128" textAnchor="end" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 11)}
        </text>
        {/* Base 1 input */}
        <line x1="108" y1="138" x2="168" y2="138" stroke="#4f46e5" strokeWidth="2.2" />
        <circle cx="104" cy="138" r="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
        <text x="95" y="142" textAnchor="end" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vB1', 11)}
        </text>

        {/* Q2 NPN (right, mirrored) */}
        <circle cx="357" cy="138" r="18" fill="#ffffff" stroke="#059669" strokeWidth="2" />
        <line x1="368" y1="126" x2="368" y2="150" stroke="#1e293b" strokeWidth="3" />
        <line x1="368" y1="132" x2="344" y2="122" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
        <line x1="368" y1="144" x2="344" y2="154" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
        <polygon points="347,153 354,155 352,148" fill="#1e293b" />
        <text x="381" y="128" textAnchor="start" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 11)}
        </text>
        {/* Base 2 input */}
        <line x1="368" y1="138" x2="430" y2="138" stroke="#059669" strokeWidth="2.2" />
        <circle cx="434" cy="138" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2" />
        <text x="443" y="142" textAnchor="start" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vB2', 11)}
        </text>

        {/* vBE1 & vBE2 loop annotation */}
        <path d="M 150 144 C 150 162, 166 164, 184 162" fill="none" stroke="#d97706" strokeWidth="1.4" strokeDasharray="3 2" />
        <text x="148" y="170" textAnchor="end" fill="#b45309" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('+vBE1−', 9.8)}
        </text>
        <path d="M 386 144 C 386 162, 370 164, 352 162" fill="none" stroke="#d97706" strokeWidth="1.4" strokeDasharray="3 2" />
        <text x="388" y="170" textAnchor="start" fill="#b45309" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('−vBE2+', 9.8)}
        </text>
        {/* vid span between B1 and B2 */}
        <text x="268" y="150" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vBE1−vBE2 = vid', 10)}
        </text>

        {/* Common Emitter Node E */}
        <line x1="192" y1="154" x2="192" y2="174" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="344" y1="154" x2="344" y2="174" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="192" y1="174" x2="344" y2="174" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="268" cy="174" r="4" fill="#d97706" />
        <text x="268" y="169" textAnchor="middle" fill="#92400e" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Node E
        </text>

        {/* Tail Current Source IEE to -VEE */}
        <line x1="268" y1="174" x2="268" y2="184" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="268" cy="198" r="14" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
        <line x1="268" y1="190" x2="268" y2="203" stroke="#b45309" strokeWidth="2" />
        <polygon points="268,208 263,200 273,200" fill="#b45309" />
        <text x="288" y="202" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IEE', 11)}
        </text>
        <line x1="268" y1="212" x2="268" y2="222" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="242" y1="222" x2="294" y2="222" stroke="#1e293b" strokeWidth="2.4" />
        <text x="234" y="226" textAnchor="end" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          −VEE
        </text>

        {/* Right Side: Exact Equations Panel */}
        <rect x="532" y="38" width="270" height="198" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="667" y="60" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          EXACT STEERING EQUATIONS
        </text>
        <rect x="546" y="72" width="242" height="36" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.4" />
        <text x="667" y="94" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('iC1 = α·IEE / (1 + e^(−vid/VT))', 11)}
        </text>
        <rect x="546" y="116" width="242" height="36" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.4" />
        <text x="667" y="138" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('iC2 = α·IEE / (1 + e^(+vid/VT))', 11)}
        </text>
        <rect x="546" y="160" width="242" height="38" rx="6" fill="#fffbeb" stroke="#fcd34d" strokeWidth="1.4" />
        <text x="667" y="183" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('iC1−iC2 = α·IEE·tanh(vid/(2·VT))', 10.6)}
        </text>
        <text x="667" y="218" textAnchor="middle" fill="#be123c" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('|vid| = 4·VT ≈ 100 mV → 98% steered', 10.2)}
        </text>

        {/* Bottom Strip */}
        <rect x="18" y="242" width="784" height="28" rx="7" fill="#0f172a" />
        <text x="410" y="260" textAnchor="middle" fill="#f8fafc" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          COMPARE:  MOS Full Steer = {renderSvgNotation('±√2·VOV', 11.2)} (~350 mV)   vs.   BJT ≈ {renderSvgNotation('±4·VT', 11.2)} (~100 mV, sharper)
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
        aria-label="Step 2: Coupled small-signal Hybrid-pi BJT differential pair schematic showing +vid/2 and -vid/2, r pi, gm vbe1, gm vbe2, RC loads, virtual ground Node E, and linear output vod"
      >
        {/* Top Banner */}
        <rect x="18" y="8" width="784" height="24" rx="6" fill="#fffbeb" stroke="#fcd34d" strokeWidth="1.4" />
        <text x="410" y="24" textAnchor="middle" fill="#92400e" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          COUPLED HYBRID-π ({renderSvgNotation('|vid| ≪ 2·VT):', 11.2)}   {renderSvgNotation('gm = IC/VT = α·IEE/(2·VT)', 11.2)}   ·   {renderSvgNotation('rπ = β/gm', 11.2)}   ·   {renderSvgNotation('ib1 = +vid/(2·rπ)', 11.2)}
        </text>

        {/* Main Schematic Container */}
        <rect x="18" y="38" width="784" height="198" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />

        {/* Common AC Ground Rail */}
        <line x1="40" y1="208" x2="780" y2="208" stroke="#0f172a" strokeWidth="2.4" />
        <text x="776" y="226" textAnchor="end" fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC GROUND (0 V)
        </text>

        {/* --- LEFT HALF: Q1 Hybrid-pi --- */}
        {/* Input +vid/2 source */}
        <circle cx="64" cy="144" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
        <text x="64" y="140" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
        <text x="64" y="153" textAnchor="middle" fill="#4338ca" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
        <text x="64" y="122" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('vid/2', 10)}
        </text>
        <line x1="64" y1="159" x2="64" y2="208" stroke="#0f172a" strokeWidth="2" />
        <circle cx="64" cy="208" r="3.4" fill="#0f172a" />
        {/* B1 wire to rpi1 */}
        <line x1="64" y1="129" x2="64" y2="88" stroke="#4f46e5" strokeWidth="2" />
        <line x1="64" y1="88" x2="146" y2="88" stroke="#4f46e5" strokeWidth="2" />
        <text x="105" y="80" textAnchor="middle" fill="#4338ca" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ib1 →', 9.8)}
        </text>
        <text x="146" y="76" textAnchor="middle" fill="#312e81" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">B1</text>
        <circle cx="146" cy="88" r="3.4" fill="#4f46e5" />
        <line x1="146" y1="88" x2="146" y2="112" stroke="#0f172a" strokeWidth="2" />
        <rect x="136" y="112" width="20" height="40" rx="3" fill="#ffffff" stroke="#d97706" strokeWidth="2" />
        <text x="163" y="130" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('rπ', 10.5)}
        </text>
        <text x="163" y="144" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('+vbe1−', 9.5)}
        </text>
        <line x1="146" y1="152" x2="146" y2="178" stroke="#0f172a" strokeWidth="2" />

        {/* gm*vbe1 dependent source */}
        <line x1="242" y1="88" x2="242" y2="112" stroke="#0f172a" strokeWidth="2" />
        <polygon points="242,112 262,132 242,152 222,132" fill="#fffbeb" stroke="#d97706" strokeWidth="2" />
        <line x1="242" y1="120" x2="242" y2="140" stroke="#b45309" strokeWidth="1.8" />
        <polygon points="242,145 237,137 247,137" fill="#b45309" />
        <text x="242" y="167" textAnchor="middle" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm·vbe1', 9.5)}
        </text>
        <line x1="242" y1="152" x2="242" y2="178" stroke="#0f172a" strokeWidth="2" />
        {/* Collector C1 -> RC1 -> GND */}
        <line x1="242" y1="88" x2="348" y2="88" stroke="#059669" strokeWidth="2.2" />
        <circle cx="242" cy="88" r="3.4" fill="#059669" />
        <circle cx="312" cy="88" r="3.4" fill="#059669" />
        <line x1="312" y1="88" x2="312" y2="116" stroke="#0f172a" strokeWidth="2" />
        <rect x="302" y="116" width="20" height="44" rx="3" fill="#ffffff" stroke="#059669" strokeWidth="2" />
        <text x="328" y="142" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC', 10.5)}
        </text>
        <line x1="312" y1="160" x2="312" y2="208" stroke="#0f172a" strokeWidth="2" />
        <circle cx="312" cy="208" r="3.4" fill="#0f172a" />
        <circle cx="352" cy="88" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2" />
        <text x="352" y="76" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vc1', 10)}
        </text>
        <text x="278" y="74" textAnchor="middle" fill="#047857" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ic1 = +(gm/2)·vid', 9.2)}
        </text>

        {/* --- SHARED EMITTER NODE E (VIRTUAL GND) --- */}
        <line x1="146" y1="178" x2="674" y2="178" stroke="#d97706" strokeWidth="2.4" strokeDasharray="6 3" />
        <circle cx="146" cy="178" r="3.5" fill="#d97706" />
        <circle cx="242" cy="178" r="3.5" fill="#d97706" />
        <circle cx="410" cy="178" r="4.2" fill="#d97706" />
        <circle cx="578" cy="178" r="3.5" fill="#d97706" />
        <circle cx="674" cy="178" r="3.5" fill="#d97706" />
        <rect x="366" y="156" width="88" height="17" rx="4" fill="#fffbeb" stroke="#fcd34d" strokeWidth="1.2" />
        <text x="410" y="168" textAnchor="middle" fill="#92400e" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Node E: ve = 0
        </text>
        {/* Tail resistance REE (shown open/irrelevant in diff mode) */}
        <line x1="410" y1="178" x2="410" y2="208" stroke="#0f172a" strokeWidth="2" strokeDasharray="3 2" />
        <circle cx="410" cy="208" r="3.4" fill="#0f172a" />
        <text x="410" y="226" textAnchor="middle" fill="#92400e" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Virtual GND (ie1 + ie2 = 0)
        </text>

        {/* --- RIGHT HALF: Q2 Hybrid-pi (mirrored) --- */}
        {/* Collector C2 <- RC2 -> GND */}
        <circle cx="468" cy="88" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2" />
        <text x="468" y="76" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vc2', 10)}
        </text>
        <line x1="472" y1="88" x2="578" y2="88" stroke="#059669" strokeWidth="2.2" />
        <circle cx="508" cy="88" r="3.4" fill="#059669" />
        <circle cx="578" cy="88" r="3.4" fill="#059669" />
        <line x1="508" y1="88" x2="508" y2="116" stroke="#0f172a" strokeWidth="2" />
        <rect x="498" y="116" width="20" height="44" rx="3" fill="#ffffff" stroke="#059669" strokeWidth="2" />
        <text x="491" y="142" textAnchor="end" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC', 10.5)}
        </text>
        <line x1="508" y1="160" x2="508" y2="208" stroke="#0f172a" strokeWidth="2" />
        <circle cx="508" cy="208" r="3.4" fill="#0f172a" />
        <text x="543" y="74" textAnchor="middle" fill="#047857" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ic2 = −(gm/2)·vid', 9.2)}
        </text>

        {/* gm*vbe2 dependent source (arrow downward collector -> emitter, matching Q1) */}
        <line x1="578" y1="88" x2="578" y2="112" stroke="#0f172a" strokeWidth="2" />
        <polygon points="578,112 598,132 578,152 558,132" fill="#fffbeb" stroke="#d97706" strokeWidth="2" />
        <line x1="578" y1="120" x2="578" y2="140" stroke="#b45309" strokeWidth="1.8" />
        <polygon points="578,145 573,137 583,137" fill="#b45309" />
        <text x="578" y="167" textAnchor="middle" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm·vbe2', 9.5)}
        </text>
        <line x1="578" y1="152" x2="578" y2="178" stroke="#0f172a" strokeWidth="2" />

        {/* rpi2 */}
        <text x="674" y="76" textAnchor="middle" fill="#312e81" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">B2</text>
        <circle cx="674" cy="88" r="3.4" fill="#4f46e5" />
        <line x1="674" y1="88" x2="674" y2="112" stroke="#0f172a" strokeWidth="2" />
        <rect x="664" y="112" width="20" height="40" rx="3" fill="#ffffff" stroke="#d97706" strokeWidth="2" />
        <text x="657" y="130" textAnchor="end" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('rπ', 10.5)}
        </text>
        <text x="657" y="144" textAnchor="end" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('+vbe2−', 9.5)}
        </text>
        <line x1="674" y1="152" x2="674" y2="178" stroke="#0f172a" strokeWidth="2" />

        {/* Input -vid/2 source */}
        <line x1="674" y1="88" x2="756" y2="88" stroke="#4f46e5" strokeWidth="2" />
        <text x="715" y="80" textAnchor="middle" fill="#4338ca" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ← {renderSvgNotation('ib2', 9.8)}
        </text>
        <line x1="756" y1="88" x2="756" y2="129" stroke="#4f46e5" strokeWidth="2" />
        <circle cx="756" cy="144" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
        <text x="756" y="140" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
        <text x="756" y="153" textAnchor="middle" fill="#4338ca" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
        <text x="756" y="122" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          −{renderSvgNotation('vid/2', 10)}
        </text>
        <line x1="756" y1="159" x2="756" y2="208" stroke="#0f172a" strokeWidth="2" />
        <circle cx="756" cy="208" r="3.4" fill="#0f172a" />

        {/* Differential output indicator between vc1 and vc2 */}
        <path d="M 358 64 L 358 52 L 462 52 L 462 64" fill="none" stroke="#059669" strokeWidth="1.8" strokeDasharray="4 2" />
        <text x="410" y="49" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vod = vc2 − vc1 = gm·RC·vid', 10)}
        </text>

        {/* Bottom Strip */}
        <rect x="18" y="242" width="784" height="28" rx="7" fill="#0f172a" />
        <text x="410" y="260" textAnchor="middle" fill="#f8fafc" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          LINEAR WINDOW:  {renderSvgNotation('|vid| ≤ ~10–20 mV', 11.2)}   |   {renderSvgNotation('Ad = gm·RC', 11.2)}   |   {renderSvgNotation('Rid = 2·rπ', 11.2)}   (add {renderSvgNotation('Re', 11.2)} to widen)
        </text>
      </svg>
    );
  }

  if (step === 3) {
    return (
      <svg
        viewBox="0 0 820 260"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 3: BJT differential half-circuit hybrid-pi model showing finite r pi and common-mode half-circuit with split 2 REE tail resistance"
      >
        {/* Left Zone: Differential Half-Circuit (Hybrid-pi, 100% connected) */}
        <rect x="16" y="12" width="424" height="236" rx="12" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.2" />
        <text x="228" y="33" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          DIFFERENTIAL HALF-CIRCUIT (Node E = Virtual GND)
        </text>

        {/* Ground bus inside Left Zone */}
        <line x1="42" y1="212" x2="416" y2="212" stroke="#0f172a" strokeWidth="2.6" />
        <text x="412" y="232" textAnchor="end" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          VIRTUAL AC GND (E = 0 V)
        </text>

        {/* Input +vid/2 -> rpi -> GND */}
        <circle cx="68" cy="136" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
        <text x="68" y="140" textAnchor="middle" fill="#4f46e5" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('vid/2', 10)}
        </text>
        <line x1="68" y1="152" x2="68" y2="212" stroke="#0f172a" strokeWidth="2" />
        <circle cx="68" cy="212" r="3.5" fill="#0f172a" />
        <line x1="68" y1="120" x2="68" y2="90" stroke="#4f46e5" strokeWidth="2.2" />
        <line x1="68" y1="90" x2="152" y2="90" stroke="#4f46e5" strokeWidth="2.2" />
        <circle cx="152" cy="90" r="3.6" fill="#4f46e5" />
        <line x1="152" y1="90" x2="152" y2="118" stroke="#0f172a" strokeWidth="2" />
        <rect x="142" y="118" width="20" height="48" rx="3" fill="#ffffff" stroke="#d97706" strokeWidth="2.2" />
        <text x="170" y="146" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('rπ', 12)}
        </text>
        <line x1="152" y1="166" x2="152" y2="212" stroke="#0f172a" strokeWidth="2" />
        <circle cx="152" cy="212" r="3.5" fill="#0f172a" />
        <text x="114" y="80" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Rid = 2·rπ', 10.5)}
        </text>

        {/* Dependent current source gm*vbe1 */}
        <line x1="252" y1="90" x2="252" y2="114" stroke="#0f172a" strokeWidth="2.2" />
        <polygon points="252,114 274,138 252,162 230,138" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
        <line x1="252" y1="124" x2="252" y2="148" stroke="#b45309" strokeWidth="2" />
        <polygon points="252,154 247,145 257,145" fill="#b45309" />
        <line x1="252" y1="162" x2="252" y2="212" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="252" cy="212" r="3.5" fill="#0f172a" />
        <text x="252" y="182" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm·vbe1', 10.5)}
        </text>

        {/* Collector bus -> RC||ro -> vc1 */}
        <line x1="252" y1="90" x2="394" y2="90" stroke="#059669" strokeWidth="2.4" />
        <circle cx="252" cy="90" r="3.6" fill="#059669" />
        <circle cx="332" cy="90" r="3.6" fill="#059669" />
        <line x1="332" y1="90" x2="332" y2="118" stroke="#0f172a" strokeWidth="2" />
        <rect x="322" y="118" width="20" height="48" rx="3" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
        <text x="350" y="146" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC∥ro', 11.5)}
        </text>
        <line x1="332" y1="166" x2="332" y2="212" stroke="#0f172a" strokeWidth="2" />
        <circle cx="332" cy="212" r="3.5" fill="#0f172a" />
        <circle cx="399" cy="90" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
        <text x="410" y="94" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vc1', 12)}
        </text>
        <text x="340" y="76" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Ad = gm(RC∥ro)', 11)}
        </text>

        {/* Right Zone: Common-Mode Half-Circuit (100% connected NPN + 2*REE) */}
        <rect x="456" y="12" width="348" height="236" rx="12" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="630" y="33" textAnchor="middle" fill="#991b1b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          COMMON-MODE HALF-CIRCUIT ({renderSvgNotation('2·REE)', 12)}
        </text>

        {/* Top AC GND rail */}
        <line x1="564" y1="50" x2="616" y2="50" stroke="#0f172a" strokeWidth="2.4" />
        <line x1="590" y1="50" x2="590" y2="58" stroke="#0f172a" strokeWidth="2" />
        <rect x="580" y="58" width="20" height="30" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="608" y="77" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC', 11.5)}
        </text>
        <line x1="590" y1="88" x2="590" y2="112" stroke="#0f172a" strokeWidth="2" />
        <circle cx="590" cy="99" r="3.6" fill="#b91c1c" />
        <line x1="590" y1="99" x2="672" y2="99" stroke="#b91c1c" strokeWidth="2" />
        <circle cx="677" cy="99" r="4.2" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="688" y="103" fill="#991b1b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vc(cm)', 12)}
        </text>

        {/* Q1 NPN BJT Symbol (center 576, 128, r=19) */}
        <line x1="502" y1="128" x2="564" y2="128" stroke="#b91c1c" strokeWidth="2.2" />
        <circle cx="497" cy="128" r="4.2" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
        <text x="488" y="132" textAnchor="end" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vcm', 12)}
        </text>
        <circle cx="576" cy="128" r="19" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
        <line x1="557" y1="128" x2="565" y2="128" stroke="#b91c1c" strokeWidth="2.2" />
        <line x1="565" y1="116" x2="565" y2="140" stroke="#1e293b" strokeWidth="3.2" />
        <line x1="565" y1="122" x2="590" y2="112" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="565" y1="134" x2="590" y2="144" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="587,143 580,145 582,138" fill="#1e293b" />

        {/* Emitter down through 2*REE to GND */}
        <line x1="590" y1="144" x2="590" y2="162" stroke="#b91c1c" strokeWidth="2.2" />
        <rect x="580" y="162" width="20" height="36" rx="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="608" y="185" fill="#991b1b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          2·{renderSvgNotation('REE', 12)}
        </text>
        <line x1="590" y1="198" x2="590" y2="216" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="576" y1="216" x2="604" y2="216" stroke="#0f172a" strokeWidth="2.4" />
        <line x1="581" y1="221" x2="599" y2="221" stroke="#0f172a" strokeWidth="1.8" />

        {/* CM Formulas Box */}
        <rect x="652" y="136" width="138" height="72" rx="8" fill="#ffffff" stroke="#fca5a5" strokeWidth="1.6" />
        <text x="721" y="158" textAnchor="middle" fill="#991b1b" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Acm(SE) ≈ −RC/(2·REE)', 10.2)}
        </text>
        <text x="721" y="180" textAnchor="middle" fill="#7f1d1d" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Ricm ≈ 2·(β+1)·REE', 10.2)}
        </text>
        <text x="721" y="198" textAnchor="middle" fill="#475569" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          (Typically several MΩ)
        </text>
      </svg>
    );
  }

  // Step 4: Plain BJT Pair vs Emitter-Degenerated (Re) Pair Schematics
  return (
    <svg
      viewBox="0 0 820 278"
      className="w-full h-auto block"
      role="img"
      aria-label="Step 4: Side-by-side schematics comparing plain BJT differential pair versus emitter-degenerated BJT pair with resistors Re"
    >
      {/* Top Banner */}
      <rect x="18" y="8" width="784" height="24" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.4" />
      <text x="410" y="24" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        EMITTER DEGENERATION ({renderSvgNotation('Re', 11.5)}):   TRADE EXCESS GAIN FOR WIDE LINEARITY &amp; HIGH {renderSvgNotation('Rid', 11.5)}
      </text>

      {/* --- LEFT SCHEMATIC: Plain BJT Pair (Re = 0) --- */}
      <rect x="18" y="38" width="376" height="198" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
      <text x="206" y="56" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        PLAIN BJT PAIR ({renderSvgNotation('Re = 0', 11)})
      </text>
      {/* +VCC rail */}
      <line x1="112" y1="68" x2="300" y2="68" stroke="#b91c1c" strokeWidth="2.2" />
      <text x="206" y="65" textAnchor="middle" fill="#991b1b" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+VCC</text>
      <circle cx="146" cy="68" r="3" fill="#b91c1c" />
      <circle cx="266" cy="68" r="3" fill="#b91c1c" />
      {/* RC loads */}
      <line x1="146" y1="68" x2="146" y2="76" stroke="#0f172a" strokeWidth="1.8" />
      <rect x="138" y="76" width="16" height="26" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
      <text x="132" y="93" textAnchor="end" fill="#0f172a" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RC', 9.8)}</text>
      <line x1="146" y1="102" x2="146" y2="116" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="266" y1="68" x2="266" y2="76" stroke="#0f172a" strokeWidth="1.8" />
      <rect x="258" y="76" width="16" height="26" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
      <text x="280" y="93" textAnchor="start" fill="#0f172a" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RC', 9.8)}</text>
      <line x1="266" y1="102" x2="266" y2="116" stroke="#0f172a" strokeWidth="1.8" />
      {/* Q1 NPN */}
      <circle cx="135" cy="130" r="15" fill="#ffffff" stroke="#4f46e5" strokeWidth="1.8" />
      <line x1="126" y1="120" x2="126" y2="140" stroke="#1e293b" strokeWidth="2.6" />
      <line x1="126" y1="125" x2="146" y2="116" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="126" y1="135" x2="146" y2="144" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
      <polygon points="143,143 137,145 139,139" fill="#1e293b" />
      <line x1="88" y1="130" x2="126" y2="130" stroke="#4f46e5" strokeWidth="1.8" />
      <circle cx="84" cy="130" r="3.4" fill="#ffffff" stroke="#4f46e5" strokeWidth="1.8" />
      <text x="77" y="133" textAnchor="end" fill="#4338ca" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+{renderSvgNotation('vid/2', 9.5)}</text>
      {/* Q2 NPN mirrored */}
      <circle cx="277" cy="130" r="15" fill="#ffffff" stroke="#4f46e5" strokeWidth="1.8" />
      <line x1="286" y1="120" x2="286" y2="140" stroke="#1e293b" strokeWidth="2.6" />
      <line x1="286" y1="125" x2="266" y2="116" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="286" y1="135" x2="266" y2="144" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
      <polygon points="269,143 275,145 273,139" fill="#1e293b" />
      <line x1="286" y1="130" x2="324" y2="130" stroke="#4f46e5" strokeWidth="1.8" />
      <circle cx="328" cy="130" r="3.4" fill="#ffffff" stroke="#4f46e5" strokeWidth="1.8" />
      <text x="335" y="133" textAnchor="start" fill="#4338ca" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−{renderSvgNotation('vid/2', 9.5)}</text>
      {/* Direct tie to Node E */}
      <line x1="146" y1="144" x2="146" y2="160" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="266" y1="144" x2="266" y2="160" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="146" y1="160" x2="266" y2="160" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="206" cy="160" r="3.4" fill="#d97706" />
      <line x1="206" y1="160" x2="206" y2="168" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="206" cy="179" r="11" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
      <line x1="206" y1="173" x2="206" y2="183" stroke="#b45309" strokeWidth="1.6" />
      <polygon points="206,187 202,180 210,180" fill="#b45309" />
      <text x="223" y="183" fill="#92400e" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('IEE', 9.8)}</text>
      {/* Metrics strip inside left card */}
      <rect x="30" y="196" width="352" height="32" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.4" />
      <text x="206" y="210" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ad = gm·RC = α·RC/re', 10)}   |   {renderSvgNotation('Rid = 2·rπ', 10)}
      </text>
      <text x="206" y="223" textAnchor="middle" fill="#be123c" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Narrow Linear Range: {renderSvgNotation('|vid| ≪ 50 mV', 9.2)}
      </text>

      {/* Center Transition Arrow */}
      <line x1="395" y1="132" x2="419" y2="132" stroke="#059669" strokeWidth="2.8" />
      <polygon points="415,126 415,138 426,132" fill="#059669" />
      <text x="410" y="119" textAnchor="middle" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +{renderSvgNotation('Re', 9.8)}
      </text>

      {/* --- RIGHT SCHEMATIC: Emitter-Degenerated BJT Pair (Re > 0) --- */}
      <rect x="426" y="38" width="376" height="198" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
      <text x="614" y="56" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        DEGENERATED BJT PAIR ({renderSvgNotation('Re > 0', 11)})
      </text>
      {/* +VCC rail */}
      <line x1="520" y1="68" x2="708" y2="68" stroke="#b91c1c" strokeWidth="2.2" />
      <text x="614" y="65" textAnchor="middle" fill="#991b1b" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+VCC</text>
      <circle cx="554" cy="68" r="3" fill="#b91c1c" />
      <circle cx="674" cy="68" r="3" fill="#b91c1c" />
      {/* RC loads */}
      <line x1="554" y1="68" x2="554" y2="75" stroke="#0f172a" strokeWidth="1.8" />
      <rect x="546" y="75" width="16" height="24" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
      <text x="540" y="91" textAnchor="end" fill="#0f172a" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RC', 9.8)}</text>
      <line x1="554" y1="99" x2="554" y2="110" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="674" y1="68" x2="674" y2="75" stroke="#0f172a" strokeWidth="1.8" />
      <rect x="666" y="75" width="16" height="24" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
      <text x="688" y="91" textAnchor="start" fill="#0f172a" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RC', 9.8)}</text>
      <line x1="674" y1="99" x2="674" y2="110" stroke="#0f172a" strokeWidth="1.8" />
      {/* Q1 NPN */}
      <circle cx="543" cy="123" r="14" fill="#ffffff" stroke="#059669" strokeWidth="1.8" />
      <line x1="534" y1="113" x2="534" y2="133" stroke="#1e293b" strokeWidth="2.6" />
      <line x1="534" y1="118" x2="554" y2="110" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="534" y1="128" x2="554" y2="136" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
      <polygon points="551,135 545,137 547,131" fill="#1e293b" />
      <line x1="496" y1="123" x2="534" y2="123" stroke="#059669" strokeWidth="1.8" />
      <circle cx="492" cy="123" r="3.4" fill="#ffffff" stroke="#059669" strokeWidth="1.8" />
      <text x="485" y="126" textAnchor="end" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+{renderSvgNotation('vid/2', 9.5)}</text>
      {/* Q2 NPN mirrored */}
      <circle cx="685" cy="123" r="14" fill="#ffffff" stroke="#059669" strokeWidth="1.8" />
      <line x1="694" y1="113" x2="694" y2="133" stroke="#1e293b" strokeWidth="2.6" />
      <line x1="694" y1="118" x2="674" y2="110" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="694" y1="128" x2="674" y2="136" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
      <polygon points="677,135 683,137 681,131" fill="#1e293b" />
      <line x1="694" y1="123" x2="732" y2="123" stroke="#059669" strokeWidth="1.8" />
      <circle cx="736" cy="123" r="3.4" fill="#ffffff" stroke="#059669" strokeWidth="1.8" />
      <text x="743" y="126" textAnchor="start" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−{renderSvgNotation('vid/2', 9.5)}</text>
      {/* Emitter degeneration resistors Re, Re */}
      <line x1="554" y1="136" x2="554" y2="142" stroke="#059669" strokeWidth="1.8" />
      <rect x="546" y="142" width="16" height="19" rx="2" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
      <text x="540" y="155" textAnchor="end" fill="#065f46" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('Re', 9.8)}</text>
      <line x1="554" y1="161" x2="554" y2="167" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="674" y1="136" x2="674" y2="142" stroke="#059669" strokeWidth="1.8" />
      <rect x="666" y="142" width="16" height="19" rx="2" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
      <text x="688" y="155" textAnchor="start" fill="#065f46" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('Re', 9.8)}</text>
      <line x1="674" y1="161" x2="674" y2="167" stroke="#0f172a" strokeWidth="1.8" />
      {/* Tie to Node E + IEE */}
      <line x1="554" y1="167" x2="674" y2="167" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="614" cy="167" r="3.4" fill="#d97706" />
      <line x1="614" y1="167" x2="614" y2="173" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="614" cy="182" r="9.5" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
      <line x1="614" y1="177" x2="614" y2="185" stroke="#b45309" strokeWidth="1.5" />
      <polygon points="614,189 610,183 618,183" fill="#b45309" />
      <text x="629" y="186" fill="#92400e" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('IEE', 9.5)}</text>
      {/* Metrics strip inside right card */}
      <rect x="438" y="196" width="352" height="32" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.4" />
      <text x="614" y="210" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ad = α·RC/(re+Re)', 10)}   |   {renderSvgNotation('Rid = 2(β+1)(re+Re)', 10)}
      </text>
      <text x="614" y="223" textAnchor="middle" fill="#065f46" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Linear Range Expanded by {renderSvgNotation('(1 + gm·Re)', 9.2)}
      </text>

      {/* Bottom Takeaway Strip */}
      <rect x="18" y="242" width="784" height="28" rx="7" fill="#0f172a" />
      <text x="410" y="260" textAnchor="middle" fill="#f8fafc" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        BJT vs MOS:  BJT gives higher {renderSvgNotation('gm', 11.2)} &amp; gain per mA  |  MOS gives {renderSvgNotation('Rid = ∞', 11.2)} &amp; wider native linear range
      </text>
    </svg>
  );
};

/* ============================================================================
 * MAIN TOPIC 1.11 COMPONENT: THE BJT DIFFERENTIAL PAIR
 * ==========================================================================*/
export const Topic11BjtDiffPair: React.FC<Topic11BjtDiffPairProps> = ({
  onAskTutor,
}) => {
  const [activeBlock, setActiveBlock] = useState<BjtDiffBlockId>('pair');
  const [derivStep, setDerivStep] = useState<BjtDiffStep | 'lab'>(1);

  // Interactive BJT Transfer & Degeneration Lab State
  const [vidMv, setVidMv] = useState<number>(20); // mV (-200 to +200 mV)
  const [ieeMa, setIeeMa] = useState<number>(1.0); // mA (0.2 to 4.0 mA)
  const [rcKohm, setRcKohm] = useState<number>(4.0); // kΩ (1.0 to 10.0 kΩ)
  const [reDegOhm, setReDegOhm] = useState<number>(0); // Ω (0 to 300 Ω)

  const selectedBlockSpec =
    BJT_DIFF_BLOCKS.find((b) => b.id === activeBlock) ?? BJT_DIFF_BLOCKS[0];

  const lab = useMemo(() => {
    const vtMv = 25; // Thermal voltage VT = 25 mV at 300 K
    const beta = 100;
    const alpha = beta / (beta + 1); // ~0.9901
    const reeKohm = 100; // Realistic tail current-source output resistance

    const icQMa = (alpha * ieeMa) / 2;
    const gmMs = icQMa / (vtMv / 1000); // mA/V (mS)
    const reOhm = (vtMv / (ieeMa / 2)); // Ω (re = VT / IEQ)
    const rpiKohm = (beta / gmMs); // kΩ

    // Effective emitter resistance per side = re + Re
    const totalReOhm = reOhm + reDegOhm;
    const degFactor = 1 + (gmMs * reDegOhm) / 1000;

    // Differential gain (differential output) & Input Resistance
    const adDiff = (alpha * (rcKohm * 1000)) / totalReOhm;
    const adDb = 20 * Math.log10(Math.max(1e-6, adDiff));
    const ridKohm = (2 * (beta + 1) * totalReOhm) / 1000;

    // Single-ended CMRR with REE = 100 kΩ
    const acmSE = (alpha * rcKohm) / (totalReOhm / 1000 + 2 * reeKohm);
    const cmrrSE = (0.5 * adDiff) / Math.max(1e-9, acmSE);
    const cmrrSEDb = 20 * Math.log10(Math.max(1, cmrrSE));

    // Solve exact large-signal fraction f1 = iE1 / IEE for a given vid (mV) with emitter degeneration Re!
    // Equation: vid = VT * ln(f1 / (1 - f1)) + (2*f1 - 1) * IEE * Re
    // Monotonically increasing in f1 ∈ (0, 1) -> exact bisection in 26 iterations!
    const solveFraction1 = (vDiffMv: number): number => {
      if (reDegOhm === 0) {
        const x = Math.max(-25, Math.min(25, vDiffMv / vtMv));
        return 1 / (1 + Math.exp(-x));
      }
      let lo = 1e-6;
      let hi = 1 - 1e-6;
      const irDropMaxMv = ieeMa * reDegOhm; // mA * Ω = mV
      for (let iter = 0; iter < 26; iter++) {
        const mid = 0.5 * (lo + hi);
        const fVal = vtMv * Math.log(mid / (1 - mid)) + (2 * mid - 1) * irDropMaxMv;
        if (fVal < vDiffMv) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return 0.5 * (lo + hi);
    };

    const frac1 = solveFraction1(vidMv);
    const frac2 = 1 - frac1;
    const ic1Ma = alpha * ieeMa * frac1;
    const ic2Ma = alpha * ieeMa * frac2;
    const vodV = (ic1Ma - ic2Ma) * rcKohm; // mA * kΩ = V

    // Effective linear half-width: roughly 2*VT + (IEE/2)*Re
    const linearHalfMv = 2 * vtMv + 0.5 * ieeMa * reDegOhm;
    // Full ~98% switch boundary: roughly 4*VT + IEE*Re
    const switchBoundaryMv = 4 * vtMv + ieeMa * reDegOhm;

    // Build SVG Transfer Curves over vid ∈ [-220 mV, +220 mV]
    const plotLeft = 56;
    const plotW = 400;
    const plotTop = 26;
    const plotH = 160;
    const plotBot = plotTop + plotH; // 186
    const maxVidPlot = 220;

    const xForVid = (v: number) =>
      plotLeft + ((v + maxVidPlot) / (2 * maxVidPlot)) * plotW;
    const yForFrac = (f: number) => plotBot - f * plotH;

    const pts1: string[] = [];
    const pts2: string[] = [];
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const v = -maxVidPlot + (i / steps) * (2 * maxVidPlot);
      const f1 = solveFraction1(v);
      const f2 = 1 - f1;
      const x = xForVid(v);
      pts1.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yForFrac(f1).toFixed(1)}`);
      pts2.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yForFrac(f2).toFixed(1)}`);
    }

    // Small-signal tangent line for f1 at vid = 0: slope = 1 / (4*VT + 2*IEE*Re)
    const slopePerMv = 1 / (4 * vtMv + 2 * ieeMa * reDegOhm);
    const tanSpanMv = Math.min(maxVidPlot, 0.5 / slopePerMv);
    const tanX1 = xForVid(-tanSpanMv);
    const tanY1 = yForFrac(0.5 - slopePerMv * tanSpanMv);
    const tanX2 = xForVid(tanSpanMv);
    const tanY2 = yForFrac(0.5 + slopePerMv * tanSpanMv);

    const zeroX = xForVid(0);
    const negLinX = xForVid(-Math.min(maxVidPlot, linearHalfMv));
    const posLinX = xForVid(Math.min(maxVidPlot, linearHalfMv));
    const opX = xForVid(Math.max(-maxVidPlot, Math.min(maxVidPlot, vidMv)));
    const opY1 = yForFrac(frac1);
    const opY2 = yForFrac(frac2);

    // Status & Dynamic Observation Note
    let regimeLabel = 'Small-Signal Linear Region';
    let regimeTone: 'good' | 'warn' | 'bad' = 'good';
    let observeNote = '';

    if (Math.abs(vidMv) <= linearHalfMv * 0.6) {
      regimeLabel = 'Linear Amplification Region';
      regimeTone = 'good';
      observeNote = `At vid = ${vidMv >= 0 ? '+' : ''}${vidMv} mV, the operating points stay close to the dashed straight line (iC1 = ${ic1Ma.toFixed(2)} mA, iC2 = ${ic2Ma.toFixed(2)} mA, vod = ${vodV >= 0 ? '+' : ''}${vodV.toFixed(2)} V). ${reDegOhm > 0 ? `With Re = ${reDegOhm} Ω, the linear range widens to ±${linearHalfMv.toFixed(0)} mV and Rid rises to ${ridKohm.toFixed(1)} kΩ.` : 'Increasing |vid| past ±50 mV bends the curve; adding Re keeps it linear over a wider input.'}`;
    } else if (Math.abs(vidMv) < switchBoundaryMv) {
      regimeLabel = 'Nonlinear Steering Region';
      regimeTone = 'warn';
      observeNote = `At vid = ${vidMv >= 0 ? '+' : ''}${vidMv} mV, the curve bends away from the straight line because of the S-shaped tanh response. Adding emitter resistor Re straightens the curve over a wider input range.`;
    } else {
      regimeLabel = 'Full Current Switching (>98% Steered)';
      regimeTone = 'bad';
      observeNote = `Since |vid| (${Math.abs(vidMv)} mV) exceeds ~4·VT${reDegOhm > 0 ? ' + IEE·Re' : ''} (${switchBoundaryMv.toFixed(0)} mV), nearly all of IEE flows in ${vidMv > 0 ? 'Q1' : 'Q2'} while ${vidMv > 0 ? 'Q2' : 'Q1'} is almost OFF. This fast switching is useful in digital logic and mixer circuits.`;
    }

    return {
      icQMa,
      gmMs,
      reOhm,
      rpiKohm,
      adDiff,
      adDb,
      ridKohm,
      cmrrSEDb,
      degFactor,
      frac1,
      frac2,
      ic1Ma,
      ic2Ma,
      vodV,
      linearHalfMv,
      switchBoundaryMv,
      path1: pts1.join(' '),
      path2: pts2.join(' '),
      tanX1,
      tanY1,
      tanX2,
      tanY2,
      zeroX,
      negLinX,
      posLinX,
      opX,
      opY1,
      opY2,
      regimeLabel,
      regimeTone,
      observeNote,
    };
  }, [vidMv, ieeMa, rcKohm, reDegOhm]);

  const applyPreset = (
    preset: 'balanced' | 'smallSig' | 'hardSwitch' | 'degenerated'
  ) => {
    if (preset === 'balanced') {
      setVidMv(0);
      setIeeMa(1.0);
      setRcKohm(4.0);
      setReDegOhm(0);
    } else if (preset === 'smallSig') {
      setVidMv(15);
      setIeeMa(1.0);
      setRcKohm(4.0);
      setReDegOhm(0);
    } else if (preset === 'hardSwitch') {
      setVidMv(110);
      setIeeMa(1.0);
      setRcKohm(4.0);
      setReDegOhm(0);
    } else {
      setVidMv(80);
      setIeeMa(1.0);
      setRcKohm(4.0);
      setReDegOhm(200);
    }
  };

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102a4c] tracking-tight">
            1.11 The BJT Differential Pair
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            A BJT differential pair amplifies the difference between two input voltages while rejecting signals common to both inputs. It uses two matched NPN transistors (<MathFormula formula="Q1, Q2" />) sharing a constant tail current (<MathFormula formula="IEE" />) to deliver high voltage gain, though it draws a small base current and has a finite input resistance.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Compare the BJT Differential Pair vs the MOS Differential Pair: why does the BJT pair switch 98% of IEE within ±4·VT (~100 mV) and have finite Rid = 2·rπ?'
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] hover:bg-[#e1ebf7] rounded transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
        >
          ECA Help
        </button>
      </div>

      {/* ==================== OVERVIEW ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            Overview: BJT vs. MOS Differential Pairs
          </h3>
        </div>

        <div className="p-5 sm:p-6">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="px-4 py-2.5">Property</th>
                  <th className="px-4 py-2.5 text-indigo-800">The BJT Differential Pair</th>
                  <th className="px-4 py-2.5 text-slate-700">The MOS Differential Pair (DC &amp; Small-Signal)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">Current Steering</td>
                  <td className="px-4 py-2.5">
                    Exponential (<MathFormula formula="tanh" />) — switches fast within <MathFormula formula="±100 mV" />
                  </td>
                  <td className="px-4 py-2.5">
                    Square-law — switches more slowly over <MathFormula formula="±300–500 mV" />
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">Small-Signal Gain (<MathFormula formula="Ad" />)</td>
                  <td className="px-4 py-2.5">
                    High gain per mA: <MathFormula formula="gm(RC ∥ ro)" /> with <MathFormula formula="gm = IC / VT" />
                  </td>
                  <td className="px-4 py-2.5">
                    Lower gain per mA: <MathFormula formula="gm(RD ∥ ro)" /> with <MathFormula formula="gm = 2·ID / VOV" />
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">Input Resistance (<MathFormula formula="Rid" />)</td>
                  <td className="px-4 py-2.5">
                    <strong>Finite:</strong> <MathFormula formula="Rid = 2·rπ" /> (base draws current <MathFormula formula="IB" />)
                  </td>
                  <td className="px-4 py-2.5">
                    <strong>Infinite:</strong> <MathFormula formula="Rid = ∞" /> (insulated gate draws no DC current)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 01: BJT DIFFERENTIAL PAIR SCHEMATIC & BLOCK INSPECTOR
       * ==================================================================*/}
      <section
        id="t111-step1"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            1. Circuit Diagram: BJT Differential Pair Architecture
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Click a block below the circuit to highlight it and see its simple DC and AC role.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Full-Width Projector-Clear Schematic */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <BjtDiffSchematicSvg activeBlock={activeBlock} />
            </div>
          </div>

          {/* Unified Block Inspector & Key Laws */}
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div
              className="flex flex-wrap border-b border-slate-200 bg-slate-50/70 px-2"
              role="tablist"
              aria-label="Inspect BJT Differential Pair blocks"
            >
              {BJT_DIFF_BLOCKS.map((block) => {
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
                  {formatProseNotation(selectedBlockSpec.title, 't11-bt')}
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
                KEY BJT PAIR PRINCIPLES
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>Narrow linear range:</strong> Without <MathFormula formula="Re" />, the pair stays linear only for small inputs (<MathFormula formula="|vid| ≪ 2·VT" />).
                </li>
                <li>
                  <strong>High gain per mA:</strong> Since <MathFormula formula="VT" /> is only <MathFormula formula="25 mV" />, <MathFormula formula="gm = IC/VT" /> gives higher gain than a MOSFET at the same current.
                </li>
                <li>
                  <strong>Input resistance:</strong> <MathFormula formula="Rid" /> is finite because of base current, while <MathFormula formula="Ricm ≈ 2(β + 1)·REE" /> is much larger.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: 4-STEP LARGE-SIGNAL & SMALL-SIGNAL DERIVATION
       * ==================================================================*/}
      <section
        id="t111-step2"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Large-Signal and Small-Signal Derivations
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Follow each step from tail current sharing to small-signal gain, input resistance, and emitter degeneration, or open the{' '}
            <strong className="font-semibold text-slate-800">Laboratory Exercise</strong> tab.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                {derivStep === 'lab' ? (
                  <>
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    LABORATORY EXERCISE · EXPONENTIAL STEERING &amp; EMITTER DEGENERATION
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {derivStep} OF 4 · {BJT_DIFF_STEPS[derivStep - 1].shortTitle.toUpperCase()}
                  </>
                )}
              </div>
              {derivStep !== 'lab' && (
                <button
                  type="button"
                  onClick={() =>
                    setDerivStep((prev) =>
                      prev === 'lab' || prev === 4 ? 1 : ((prev + 1) as BjtDiffStep)
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {derivStep === 4 ? 'Replay 1 → 4' : `Next Step (${derivStep + 1}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 5-Tab Switcher (4 Derivation Steps + Laboratory Exercise) */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="Step through BJT differential pair derivations or open Laboratory Exercise"
            >
              {BJT_DIFF_STEPS.map((item) => {
                const isActive = derivStep === item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setDerivStep(item.step)}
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
                aria-selected={derivStep === 'lab'}
                onClick={() => setDerivStep('lab')}
                className={`col-span-2 sm:col-span-1 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center inline-flex items-center justify-center gap-1.5 ${
                  derivStep === 'lab'
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                Laboratory Exercise
              </button>
            </div>

            {derivStep !== 'lab' ? (
              <>
                {/* Full-Width Projector-Clear Diagram */}
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <BjtDiffDerivationSvg step={derivStep} />
                  </div>
                </div>

                {/* Active Step's Matching Explanation Card */}
            {BJT_DIFF_STEPS.filter((item) => item.step === derivStep).map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-white border border-indigo-200 p-4 space-y-3"
              >
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  Step {item.step} — {formatProseNotation(item.heading, `t11-h-${item.step}`)}
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800 leading-snug">
                  {item.bullets.map((pt) => (
                    <li key={pt}>
                      <RichMathText text={pt} inline />
                    </li>
                  ))}
                </ul>

                {/* Step 4: KaTeX Symbolic Derivations */}
                {derivStep === 4 && (
                  <div className="pt-3 border-t border-slate-200 space-y-4">
                    {/* Derivation 1: Large-Signal Exponential Current Steering */}
                    <DerivationBoard
                      heading="1. Large-Signal Sharing & Transconductance"
                      subtitle="How the input voltage difference splits the tail current IEE between Q1 and Q2."
                      steps={[
                        {
                          label: 'Take the ratio of the two collector currents.',
                          equation: (
                            <KatexExpr
                              latex="\frac{i_{C1}}{i_{C2}} = \frac{\alpha I_S e^{v_{BE1}/V_T}}{\alpha I_S e^{v_{BE2}/V_T}} = e^{v_{id}/V_T}"
                              className="text-[15px] sm:text-[16px] font-semibold"
                            />
                          ),
                          supportTitle: 'Input loop rule',
                          supportEquations: [
                            <KatexExpr key="kvl" latex="v_{id} = v_{BE1} - v_{BE2}" className="text-[13px]" />,
                          ],
                          supportNote: 'Since Q1 and Q2 are matched, α and IS cancel out.',
                        },
                        {
                          label: 'Use the fixed tail current sum.',
                          equation: (
                            <KatexExpr
                              latex="i_{C1} = \frac{\alpha I_{EE}}{1 + e^{-v_{id}/V_T}}, \quad i_{C2} = \frac{\alpha I_{EE}}{1 + e^{+v_{id}/V_T}}"
                              className="text-[14.5px] sm:text-[15.5px] font-semibold"
                            />
                          ),
                          supportTitle: 'Tail current KCL',
                          supportEquations: [
                            <KatexExpr key="kcl" latex="i_{E1} + i_{E2} = I_{EE}, \quad i_{C1} + i_{C2} = \alpha I_{EE}" className="text-[12.5px]" />,
                          ],
                          supportNote: 'These two equations give the exact current in each transistor for any input voltage.',
                        },
                        {
                          label: 'Subtract to find the difference current.',
                          equation: (
                            <KatexExpr
                              latex="i_{C1} - i_{C2} = \alpha I_{EE}\,\frac{e^{v_{id}/2V_T} - e^{-v_{id}/2V_T}}{e^{v_{id}/2V_T} + e^{-v_{id}/2V_T}} = \alpha I_{EE}\tanh\!\left(\frac{v_{id}}{2V_T}\right)"
                              className="text-[14px] sm:text-[15px] font-semibold"
                            />
                          ),
                          supportTitle: 'S-shaped tanh curve',
                          supportNote: 'This equation shows smooth current steering. At |vid| ≈ 100 mV, about 98% of IEE flows in one side.',
                        },
                        {
                          label: 'Simplify for very small inputs (|vid| ≪ 2·VT).',
                          equation: (
                            <KatexExpr
                              latex="i_{C1} - i_{C2} \approx \alpha I_{EE}\frac{v_{id}}{2V_T} = g_m v_{id} \;\Rightarrow\; g_m = \frac{I_C}{V_T} = \frac{\alpha I_{EE}}{2V_T}"
                              className="text-[14px] sm:text-[15px] font-semibold"
                            />
                          ),
                          supportTitle: 'Linear approximation',
                          supportEquations: [
                            <KatexExpr key="icq" latex="I_C = \frac{\alpha I_{EE}}{2}" className="text-[13px]" />,
                          ],
                          supportNote: 'For small signals, tanh(x) ≈ x, so current change is directly proportional to vid.',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <KatexExpr latex="i_{C1} - i_{C2} = \alpha I_{EE}\tanh\!\left(\frac{v_{id}}{2V_T}\right)" className="text-[15px] font-bold text-[#102a4c]" />
                          </EqBox>
                          <EqBox variant="final">
                            <KatexExpr latex="g_m = \frac{I_C}{V_T} = \frac{\alpha I_{EE}}{2V_T}" className="text-[15px] font-bold text-[#102a4c]" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          A plain BJT pair switches sharply and stays linear only for small inputs near <KatexExpr latex="\pm 25\text{ mV}" className="text-[12.5px]" />. Adding small emitter resistors <KatexExpr latex="R_e" className="text-[12.5px]" /> widens this linear range.
                        </p>
                      }
                    />

                    {/* Derivation 2: Differential Input Resistance & Gain (with Re) */}
                    <DerivationBoard
                      heading="2. Differential Input Resistance (Rid) and Gain (Ad with Re)"
                      subtitle="Finding input resistance and differential gain (vod = vc2 − vc1) using emitter resistors Re."
                      steps={[
                        {
                          label: 'Write input voltage across both emitter branches.',
                          equation: (
                            <KatexExpr
                              latex="v_{id} = i_{e1}(r_e + R_e) - i_{e2}(r_e + R_e) = 2i_{e1}(r_e + R_e)"
                              className="text-[14.5px] sm:text-[15.5px] font-semibold"
                            />
                          ),
                          supportTitle: 'Virtual AC ground',
                          supportEquations: [
                            <KatexExpr key="ie" latex="i_{e2} = -i_{e1}, \quad i_{e1} = (\beta + 1)i_{b1}" className="text-[12.5px]" />,
                          ],
                          supportNote: 'Node E stays at 0 V AC, so both halves carry equal and opposite currents.',
                        },
                        {
                          label: 'Find differential input resistance Rid.',
                          equation: (
                            <KatexExpr
                              latex="R_{id} = \frac{v_{id}}{i_{b1}} = \frac{2i_{b1}(\beta + 1)(r_e + R_e)}{i_{b1}} = 2(\beta + 1)(r_e + R_e)"
                              className="text-[14px] sm:text-[15px] font-semibold"
                            />
                          ),
                          supportTitle: 'Why Rid is finite',
                          supportNote: 'Input base current flows through both base-emitter junctions. With Re = 0, this gives Rid = 2·rπ.',
                        },
                        {
                          label: 'Find the differential output voltage vod = vc2 − vc1.',
                          equation: (
                            <KatexExpr
                              latex="v_{od} = v_{c2} - v_{c1} = (-i_{c2} R_C) - (-i_{c1} R_C) = (i_{c1} - i_{c2})R_C = 2\alpha i_{e1} R_C"
                              className="text-[13.5px] sm:text-[14.5px] font-semibold"
                            />
                          ),
                          supportTitle: 'Equal and opposite outputs',
                          supportEquations: [
                            <KatexExpr key="ic" latex="i_{c1} = \alpha i_{e1}, \quad i_{c2} = -\alpha i_{e1}" className="text-[12.5px]" />,
                          ],
                          supportNote: 'Subtracting the two collector voltages doubles the single-ended output swing.',
                        },
                        {
                          label: 'Divide output voltage by input voltage for Ad.',
                          equation: (
                            <KatexExpr
                              latex="A_d = \frac{2\alpha i_{e1} R_C}{2i_{e1}(r_e + R_e)} = \frac{\alpha R_C}{r_e + R_e}"
                              className="text-[15px] sm:text-[16px] font-semibold"
                            />
                          ),
                          supportTitle: 'Without Re (Re = 0)',
                          supportNote: 'When Re = 0, α/re = gm, so gain becomes Ad = gm·RC (or gm(RC ∥ ro) including ro).',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <KatexExpr latex="R_{id} = 2(\beta + 1)(r_e + R_e)" className="text-[15px] font-bold text-[#102a4c]" />
                          </EqBox>
                          <EqBox variant="final">
                            <KatexExpr latex="A_d = \frac{\alpha R_C}{r_e + R_e}" className="text-[15px] font-bold text-[#102a4c]" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          Adding <KatexExpr latex="R_e" className="text-[12.5px]" /> trades gain for better linearity: gain drops by <KatexExpr latex="(r_e + R_e)/r_e" className="text-[12.5px]" />, while input resistance <KatexExpr latex="R_{id}" className="text-[12.5px]" /> and the linear input range grow by the same factor.
                        </p>
                      }
                    />

                    {/* Derivation 3: Common-Mode Parameters & CMRR */}
                    <DerivationBoard
                      heading="3. Common-Mode Gain, Ricm, and CMRR"
                      subtitle="How the pair responds when both inputs receive the exact same voltage."
                      steps={[
                        {
                          label: 'Common-mode gain (single-ended output).',
                          equation: (
                            <KatexExpr
                              latex="A_{cm(\mathrm{SE})} = -\frac{\alpha R_C}{r_e + R_e + 2R_{EE}}"
                              className="text-[15px] sm:text-[16px] font-semibold"
                            />
                          ),
                          supportTitle: 'Split tail resistance',
                          supportNote: 'Each half-circuit sees 2·REE in series with its emitter. A large REE makes common-mode gain very small.',
                        },
                        {
                          label: 'Common-mode input resistance Ricm.',
                          equation: (
                            <KatexExpr
                              latex="R_{icm} \approx (\beta + 1)(r_e + 2R_{EE})"
                              className="text-[15px] sm:text-[16px] font-semibold"
                            />
                          ),
                          supportTitle: 'Large resistance to common signals',
                          supportNote: 'Because 2·REE is much larger than re and Re, Ricm is much higher than Rid.',
                        },
                        {
                          label: 'CMRR when collector resistors have a small mismatch ΔRC.',
                          equation: (
                            <KatexExpr
                              latex="\mathrm{CMRR} = \frac{|A_d|}{|A_{cm(\mathrm{diff})}|} \approx \frac{2g_m R_{EE}}{\Delta R_C / R_C}"
                              className="text-[15px] sm:text-[16px] font-semibold"
                            />
                          ),
                          supportTitle: 'For Re = 0, α ≈ 1, and 2·REE ≫ re',
                          supportEquations: [
                            <KatexExpr key="acmd" latex="A_{cm(\mathrm{diff})} \approx \frac{\Delta R_C}{2R_{EE}}" className="text-[13px]" />,
                          ],
                          supportNote: 'Tightly matched resistors and a large tail resistance keep CMRR very high (80–120 dB).',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <KatexExpr latex="A_{cm(\mathrm{SE})} = -\frac{\alpha R_C}{r_e + R_e + 2R_{EE}}" className="text-[14.5px] font-bold text-[#102a4c]" />
                          </EqBox>
                          <EqBox variant="final">
                            <KatexExpr latex="\mathrm{CMRR} \approx \frac{2g_m R_{EE}}{\Delta R_C / R_C}" className="text-[14.5px] font-bold text-[#102a4c]" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          High <KatexExpr latex="g_m" className="text-[12.5px]" />, large <KatexExpr latex="R_{EE}" className="text-[12.5px]" />, and matched collector loads help the BJT pair amplify small differences while rejecting shared noise.
                        </p>
                      }
                    />
                  </div>
                )}
              </div>
            ))}
              </>
            ) : (
              <div
                id="t111-step3"
                className="rounded-xl bg-white border border-slate-200 overflow-hidden scroll-mt-20"
              >
                <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: Exponential Steering and Emitter Degeneration
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Vary <MathFormula formula="vid" /> and emitter resistor <MathFormula formula="Re" /> to see how the tail current splits and how <MathFormula formula="Re" /> widens the linear range.
                  </p>
                </div>

                <div className="p-4 sm:p-5 space-y-5">
          {/* Live Telemetry Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-indigo-700">
                DIFF GAIN |<MathFormula formula="Ad" />|
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-indigo-900 tabular-nums">
                {lab.adDiff.toFixed(1)} V/V
              </div>
              <div className="text-xs font-mono text-indigo-700/90 tabular-nums">
                {lab.adDb.toFixed(1)} dB · <MathFormula formula="gm" /> = {lab.gmMs.toFixed(1)} mS
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-amber-700">
                INPUT RES. <MathFormula formula="Rid" />
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-amber-900 tabular-nums">
                {lab.ridKohm.toFixed(1)} kΩ
              </div>
              <div className="text-xs font-mono text-amber-800/90 tabular-nums">
                <MathFormula formula="re" /> = {lab.reOhm.toFixed(1)} Ω · <MathFormula formula="Re" /> = {reDegOhm} Ω
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-emerald-700">
                DIFF OUTPUT <MathFormula formula="vod" />
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-emerald-900 tabular-nums">
                {lab.vodV >= 0 ? '+' : ''}
                {lab.vodV.toFixed(2)} V
              </div>
              <div className="text-xs font-mono text-emerald-700/90 tabular-nums">
                <MathFormula formula="iC1" />={lab.ic1Ma.toFixed(2)}, <MathFormula formula="iC2" />={lab.ic2Ma.toFixed(2)} mA
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-slate-600">
                LINEAR RANGE / CMRR
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-slate-900 tabular-nums">
                ±{lab.linearHalfMv.toFixed(0)} mV
              </div>
              <div className="text-xs font-mono text-slate-600 tabular-nums">
                SE CMRR ≈ {lab.cmrrSEDb.toFixed(1)} dB (<MathFormula formula="REE" />=100k)
              </div>
            </div>
          </div>

          {/* Live Transfer Curve + Tail Split Gauge SVG */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex flex-wrap items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-600" />
                <span>
                  BJT TRANSFER CURVES:{' '}
                  <RichMathText text="iC1 / (α·IEE)" /> (INDIGO) &amp;{' '}
                  <RichMathText text="iC2 / (α·IEE)" /> (EMERALD)
                </span>
              </span>

              <div className="inline-flex items-center gap-1.5 font-mono font-semibold text-xs">
                {lab.regimeTone === 'good' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle
                    className={`w-3.5 h-3.5 shrink-0 ${
                      lab.regimeTone === 'bad' ? 'text-rose-600' : 'text-amber-600'
                    }`}
                  />
                )}
                <span
                  className={
                    lab.regimeTone === 'good'
                      ? 'text-emerald-700'
                      : lab.regimeTone === 'bad'
                        ? 'text-rose-700'
                        : 'text-amber-700'
                  }
                >
                  {lab.regimeLabel}
                </span>
              </div>
            </div>

            <svg
              viewBox="0 0 680 226"
              className="w-full max-h-[260px] h-auto block mx-auto"
              role="img"
              aria-label="Normalized BJT differential pair exponential transfer curves iC1 and iC2 versus vid in millivolts with small-signal tangent line and live tail split bars"
            >
              {/* Shaded Linear Window */}
              <rect
                x={lab.negLinX}
                y="26"
                width={Math.max(4, lab.posLinX - lab.negLinX)}
                height="160"
                fill="#eef2ff"
                opacity="0.7"
              />

              {/* Horizontal Gridlines */}
              {[
                { val: 1.0, label: '1.0 αIEE' },
                { val: 0.5, label: '0.5 αIEE' },
                { val: 0.0, label: '0' },
              ].map((g) => {
                const y = 186 - g.val * 160;
                return (
                  <g key={g.label}>
                    <line
                      x1="56"
                      y1={y}
                      x2="456"
                      y2={y}
                      stroke="#cbd5e1"
                      strokeWidth="1"
                      strokeDasharray={g.val === 0.5 ? '4 3' : undefined}
                    />
                    <text
                      x="48"
                      y={y + 3.5}
                      textAnchor="end"
                      fill="#475569"
                      fontSize="9"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {g.label}
                    </text>
                  </g>
                );
              })}

              {/* Center Axis vid = 0 & Linear Window Markers */}
              <line x1={lab.zeroX} y1="22" x2={lab.zeroX} y2="186" stroke="#64748b" strokeWidth="1.4" />
              <line x1={lab.negLinX} y1="26" x2={lab.negLinX} y2="186" stroke="#d97706" strokeWidth="1.2" strokeDasharray="4 3" />
              <line x1={lab.posLinX} y1="26" x2={lab.posLinX} y2="186" stroke="#d97706" strokeWidth="1.2" strokeDasharray="4 3" />

              {/* X-Axis Tick Labels */}
              {[-200, -100, 0, 100, 200].map((tick) => {
                const tx = 56 + ((tick + 220) / 440) * 400;
                return (
                  <text
                    key={tick}
                    x={tx}
                    y="201"
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {tick === 0 ? '0' : `${tick > 0 ? '+' : ''}${tick}`}
                  </text>
                );
              })}
              <text x="456" y="218" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                Differential Input {renderSvgNotation('vid (mV) →', 9.5)}
              </text>

              {/* Axes */}
              <line x1="56" y1="186" x2="456" y2="186" stroke="#0f172a" strokeWidth="2" />
              <line x1="56" y1="22" x2="56" y2="186" stroke="#0f172a" strokeWidth="2" />

              {/* Small-Signal Tangent Line at vid = 0 */}
              <line
                x1={lab.tanX1}
                y1={lab.tanY1}
                x2={lab.tanX2}
                y2={lab.tanY2}
                stroke="#6366f1"
                strokeWidth="1.6"
                strokeDasharray="5 4"
                opacity="0.8"
              />
              <text x="272" y="38" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Dashed = Small-Signal Slope
              </text>

              {/* Exponential Curves */}
              <path d={lab.path1} fill="none" stroke="#4f46e5" strokeWidth="3.2" strokeLinejoin="round" />
              <path d={lab.path2} fill="none" stroke="#059669" strokeWidth="3.2" strokeLinejoin="round" />

              {/* Curve Labels */}
              <text x="424" y="42" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('iC1', 11)}
              </text>
              <text x="72" y="42" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('iC2', 11)}
              </text>

              {/* Live Operating Point Vertical Hairline + Dots */}
              <line x1={lab.opX} y1="26" x2={lab.opX} y2="186" stroke="#e11d48" strokeWidth="1.6" strokeDasharray="3 3" />
              <circle cx={lab.opX} cy={lab.opY1} r="5.5" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
              <circle cx={lab.opX} cy={lab.opY2} r="5.5" fill="#059669" stroke="#ffffff" strokeWidth="2" />

              {/* Divider to Right-Side Live Tail Split Gauge */}
              <line x1="484" y1="18" x2="484" y2="206" stroke="#cbd5e1" strokeWidth="1.4" strokeDasharray="4 4" />

              <text x="582" y="24" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                LIVE TAIL SPLIT ({ieeMa.toFixed(1)} mA)
              </text>

              {/* Q1 Vertical Column */}
              <rect x="514" y="44" width="54" height="124" rx="6" fill="#e2e8f0" />
              <rect
                x="514"
                y={44 + (1 - lab.frac1) * 124}
                width="54"
                height={Math.max(2, lab.frac1 * 124)}
                rx="6"
                fill="#4f46e5"
              />
              <text x="541" y="186" textAnchor="middle" fill="#3730a3" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('iC1', 11.5)}
              </text>
              <text x="541" y="203" textAnchor="middle" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {(lab.frac1 * 100).toFixed(0)}%
              </text>

              {/* Q2 Vertical Column */}
              <rect x="596" y="44" width="54" height="124" rx="6" fill="#e2e8f0" />
              <rect
                x="596"
                y={44 + (1 - lab.frac2) * 124}
                width="54"
                height={Math.max(2, lab.frac2 * 124)}
                rx="6"
                fill="#059669"
              />
              <text x="623" y="186" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('iC2', 11.5)}
              </text>
              <text x="623" y="203" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {(lab.frac2 * 100).toFixed(0)}%
              </text>
            </svg>
          </div>

          {/* Interactive Controls Directly Below Plot */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-200/60">
              <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                BJT DIFFERENTIAL PAIR CONTROLS (β = 100, VT = 25 mV)
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-white border border-indigo-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => applyPreset('balanced')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Balanced (0 mV)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('smallSig')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Small-Signal (+15 mV)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('hardSwitch')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Hard Switch (+110 mV)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('degenerated')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Add Re = 200 Ω
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t111-vid">
                    Diff Input <MathFormula formula="vid" />
                  </label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">
                    {vidMv >= 0 ? '+' : ''}
                    {vidMv} mV
                  </span>
                </div>
                <input
                  id="t111-vid"
                  type="range"
                  min={-200}
                  max={200}
                  step={5}
                  value={vidMv}
                  onChange={(e) => setVidMv(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t111-iee">
                    Tail Current <MathFormula formula="IEE" />
                  </label>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">
                    {ieeMa.toFixed(1)} mA
                  </span>
                </div>
                <input
                  id="t111-iee"
                  type="range"
                  min={0.2}
                  max={4.0}
                  step={0.2}
                  value={ieeMa}
                  onChange={(e) => setIeeMa(parseFloat(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t111-rc">
                    Collector Load <MathFormula formula="RC" />
                  </label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">
                    {rcKohm.toFixed(1)} kΩ
                  </span>
                </div>
                <input
                  id="t111-rc"
                  type="range"
                  min={1.0}
                  max={10.0}
                  step={0.5}
                  value={rcKohm}
                  onChange={(e) => setRcKohm(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t111-re">
                    Degeneration <MathFormula formula="Re" />
                  </label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">
                    {reDegOhm} Ω
                  </span>
                </div>
                <input
                  id="t111-re"
                  type="range"
                  min={0}
                  max={300}
                  step={20}
                  value={reDegOhm}
                  onChange={(e) => setReDegOhm(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>

            {/* Live Explanation & Observe Callout */}
            <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong className="text-[#102a4c] mr-1">Observe:</strong>
              {lab.observeNote}
            </div>
          </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== SECTION 3: IMPORTANT EQUATIONS SUMMARY ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            3. Important Equations Summary
          </h3>
        </div>

        <div className="p-5 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-slate-600">Large-Signal Current Steering</div>
              <KatexExpr latex="i_{C1} - i_{C2} = \alpha I_{EE}\tanh\!\left(\frac{v_{id}}{2V_T}\right)" className="text-[13px] font-bold text-[#102a4c]" />
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-slate-600">Transconductance</div>
              <KatexExpr latex="g_m = \frac{I_C}{V_T} = \frac{\alpha I_{EE}}{2V_T}" className="text-[14px] font-bold text-[#102a4c]" />
            </div>
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-indigo-900">Differential Gain (<KatexExpr latex="R_e = 0" className="text-[10.5px]" />)</div>
              <KatexExpr latex="A_d = g_m(R_C \parallel r_o)" className="text-[14px] font-bold text-indigo-950" />
            </div>
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-indigo-900">Diff Gain with <KatexExpr latex="R_e" className="text-[10.5px]" /></div>
              <KatexExpr latex="A_d = \frac{\alpha R_C}{r_e + R_e}" className="text-[14px] font-bold text-indigo-950" />
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-amber-900">Diff Input Resistance</div>
              <KatexExpr latex="R_{id} = 2(\beta + 1)(r_e + R_e)" className="text-[13.5px] font-bold text-amber-950" />
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-amber-900">CM Input Resistance</div>
              <KatexExpr latex="R_{icm} \approx (\beta + 1)(r_e + 2R_{EE})" className="text-[13.5px] font-bold text-amber-950" />
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3 space-y-1">
              <div className="text-[11px] font-semibold text-rose-900">Common-Mode Gain (SE)</div>
              <KatexExpr latex="A_{cm(\mathrm{SE})} = -\frac{\alpha R_C}{r_e + R_e + 2R_{EE}}" className="text-[13px] font-bold text-rose-950" />
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 space-y-1 sm:col-span-2 lg:col-span-2">
              <div className="text-[11px] font-semibold text-emerald-900">CMRR (<KatexExpr latex="R_e = 0,\; \Delta R_C" className="text-[10.5px]" /> mismatch)</div>
              <KatexExpr latex="\mathrm{CMRR} \approx \frac{2g_m R_{EE}}{\Delta R_C / R_C}" className="text-[14px] font-bold text-emerald-950" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
