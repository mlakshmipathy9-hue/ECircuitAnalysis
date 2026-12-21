import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { MathFormula, RichMathText, formatProseNotation, renderSvgNotation } from './MathFormula';
import { DerivationBoard, Eq, EqBox, Frac } from './DerivationBoard';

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
    title: 'Matched NPN BJT Pair Q1 and Q2 (Exponential Steering)',
    dcRole: [
      'Fabricated side-by-side on the same IC die with matched `IS` and `β`. At `vid = 0`, tail current splits equally: `IE1 = IE2 = IEE / 2` and `IC1 = IC2 = α · (IEE / 2)`.',
      'Unlike MOSFETs, both bases draw a small DC bias current `IB = IC / β = IEE / [2(β + 1)]`.',
    ],
    acRole: [
      'Because `iC ∝ exp(vBE / VT)` is **exponential** (much steeper than MOSFET square-law!), a tiny `vid` steers current sharply: **`|vid| ≈ 4·VT ≈ 100 mV`** already switches `98%` of `IEE`!',
      'Delivers far higher transconductance `gm = IC / VT` for the same bias current than a MOSFET.',
    ],
    keyEquation: 'iC1 − iC2 = α·IEE · tanh(vid / 2VT)   |   gm = IC / VT',
  },
  {
    id: 'tail',
    tabLabel: 'IEE & REE · Tail Source',
    title: 'Constant Tail Current Source IEE with Finite Output Resistance REE',
    dcRole: [
      'Enforces **`iE1 + iE2 = IEE`** at all times, fixing the quiescent operating point `IC = α·(IEE / 2)` independent of `β` variations.',
      'Requires minimum compliance headroom above `−VEE` to stay active, setting the lower input common-mode limit `VCM(min)`.',
    ],
    acRole: [
      'Disappears for pure differential signals (`Node E = Virtual AC Ground`), so `Ad` is unaffected by `REE`.',
      'For common-mode signals, `REE` splits into **`2·REE`** per half-circuit, crushing common-mode gain to `Acm(SE) ≈ −RC / (2·REE)`.',
    ],
    keyEquation: 'iE1 + iE2 = IEE   |   Acm(SE) ≈ −α·RC / (re + 2·REE)',
  },
  {
    id: 'nodeE',
    tabLabel: 'Node E · Common Emitter',
    title: 'Shared Common-Emitter Node E (vE)',
    dcRole: [
      'Hovers one diode drop (`VBE ≈ 0.7 V`) below the common-mode base voltage: **`vE = VCM − 0.7 V`**.',
      'Tracks DC common-mode shifts `1 : 1` so `VBE1 = VBE2` and `IC1 = IC2` stay locked.',
    ],
    acRole: [
      'For **pure differential AC signals** (`vb1 = +vid/2`, `vb2 = −vid/2`), `+Δie` from `Q1` cancels `−Δie` from `Q2`, locking Node E at **`ve = 0 V` (Virtual AC Ground)**.',
      'Inserting small **emitter degeneration resistors `Re`** between each emitter and Node E expands the tiny linear input range (`±25 mV → ±(25 mV + IEE·Re/2)`)!',
    ],
    keyEquation: 've = 0 V (AC Diff)   |   vE = VCM − VBE (DC / CM)',
  },
  {
    id: 'rid',
    tabLabel: 'Rid = 2·rπ · Finite Input Res.',
    title: 'Finite Differential Input Resistance Rid (Key Difference vs. MOS)',
    dcRole: [
      'Unlike MOSFET gates (`Rid = ∞`), each BJT base-emitter junction looks like `rπ = β / gm = (β + 1)·re` to AC signals.',
      'Between bases `B1` and `B2`, `rπ1` and `rπ2` sit directly in series through Virtual Ground `E`!',
    ],
    acRole: [
      'Plain BJT pair has differential input resistance **`Rid = 2·rπ = 2(β + 1)·re`** (typically tens of kΩ).',
      'Adding emitter degeneration `Re` boosts it to **`Rid = 2(β + 1)(re + Re)`**, while common-mode input resistance is huge: `Ricm ≈ (β + 1)(2·REE)`!',
    ],
    keyEquation: 'Rid = 2·rπ = 2(β + 1)(re + Re)   |   Ricm ≈ 2(β + 1)·REE',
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
    shortTitle: '1. Exponential tanh Law',
    heading: 'Large-Signal Exponential Current Steering (Hyperbolic Tangent)',
    bullets: [
      'Around the base-emitter loop, **`vBE1 − vBE2 = vid`**. Using `iE = (IS/α)·e^(vBE/VT)` gives the ratio `iE1 / iE2 = e^(vid/VT)`.',
      'Combining with KCL (`iE1 + iE2 = IEE`) yields **`iC1 = α·IEE / (1 + e^(−vid/VT))`** and **`iC2 = α·IEE / (1 + e^(+vid/VT))`**.',
      'Subtracting gives the iconic S-curve **`iC1 − iC2 = α·IEE · tanh(vid / 2VT)`**: at `|vid| = 4·VT ≈ 100 mV`, `98%` of `IEE` is already switched to one transistor!',
    ],
  },
  {
    step: 2,
    shortTitle: '2. Small-Signal (|vid| ≪ 2VT)',
    heading: 'Small-Signal Linearization Around vid = 0',
    bullets: [
      'For tiny inputs (`|vid| ≪ 2·VT ≈ 50 mV`, typically `≤ 10–20 mV`), `tanh(x) ≈ x`, so the exponential curve behaves linearly.',
      'At quiescent current `IC = α·IEE / 2`, transconductance is **`gm = IC / VT`** (and `re = α / gm = VT / (IEE/2)`).',
      'The differential input splits equally (`vbe1 = +vid/2`, `vbe2 = −vid/2`), producing equal and opposite AC collector currents **`ic1 = +(gm/2)·vid`** and **`ic2 = −(gm/2)·vid`**.',
    ],
  },
  {
    step: 3,
    shortTitle: '3. Diff & CM Half-Circuits',
    heading: 'Half-Circuit Models: Virtual Ground E (Ad, Rid) & Split 2·REE (Acm)',
    bullets: [
      'In the **Differential Half-Circuit**, Node E is a virtual AC ground (`ve = 0`), giving a standard CE stage with `rπ` at input (`Rid = 2·rπ`) and **`Ad = vod / vid = gm·(RC ∥ ro)`** (`|Ad(SE)| = ½·gm·(RC ∥ ro)`).',
      'In the **Common-Mode Half-Circuit**, tail resistance splits into **`2·REE`**, giving degenerated CE gain **`Acm(SE) = −α·RC / (re + 2·REE) ≈ −RC / (2·REE)`**.',
      'Common-mode input resistance is boosted by emitter degeneration to **`Ricm ≈ (β + 1)·(2·REE)`** (typically multi-MΩ!).',
    ],
  },
  {
    step: 4,
    shortTitle: '4. Degeneration & Equations',
    heading: 'Emitter Degeneration (Re), CMRR & Pure Symbolic Formula Summary',
    bullets: [
      'Adding small matched emitter resistors **`Re`** trades excess gain for dramatically wider linear range (`|vid(lin)| ≈ IEE·Re + 2·VT`) and higher input resistance **`Rid = 2(β + 1)(re + Re)`**.',
      'Differential gain becomes **`Ad = α·RC / (re + Re) ≈ gm·RC / (1 + gm·Re)`**, independent of `VT` when `Re ≫ re`!',
      'All core BJT differential pair equations are summarized below (pure symbolic form).',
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
        {renderSvgNotation('vB1', 14)} (+)
      </text>
      {isRid && (
        <text x="210" y="164" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ib1', 11.5)} → ({renderSvgNotation('rπ1', 11.5)})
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
        {renderSvgNotation('iC2', 12)} ↓
      </text>

      {/* Q2 Mirrored IEEE NPN BJT Symbol (center 546, 172, r=24) */}
      {/* Base lead from right into (560, 172) */}
      <line x1="652" y1="172" x2="560" y2="172" stroke="#059669" strokeWidth="2.6" />
      <circle cx="657" cy="172" r="5" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
      <text x="670" y="177" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vB2', 14)} (−)
      </text>
      {isRid && (
        <text x="610" y="164" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ({renderSvgNotation('rπ2', 11.5)}) ← {renderSvgNotation('ib2', 11.5)}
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
        Node E ({renderSvgNotation('vE', 12)})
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
        viewBox="0 0 820 260"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 1: Large-signal BJT differential pair exponential steering showing iC1 minus iC2 equals alpha IEE tanh of vid over 2 VT and 98 percent switching at 4 VT"
      >
        <rect x="18" y="10" width="784" height="28" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.5" />
        <text x="410" y="29" textAnchor="middle" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          BJT EXPONENTIAL STEERING:  {renderSvgNotation('vBE1 − vBE2 = vid', 12.5)}   ⇒   {renderSvgNotation('iC1 / iC2 = exp(vid / VT)', 12.5)}
        </text>

        {/* Left Box: Loop Equation */}
        <rect x="24" y="56" width="224" height="142" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="136" y="82" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          KVL + KCL LAWS
        </text>
        <rect x="40" y="98" width="192" height="32" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.6" />
        <text x="136" y="119" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('iE1 / iE2 = e^(vid/VT)', 12)}
        </text>
        <rect x="40" y="140" width="192" height="32" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.6" />
        <text x="136" y="161" textAnchor="middle" fill="#3730a3" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('iE1 + iE2 = IEE', 12)}
        </text>

        {/* Arrow 1 */}
        <line x1="248" y1="127" x2="294" y2="127" stroke="#4f46e5" strokeWidth="3" />
        <polygon points="288,120 288,134 302,127" fill="#4f46e5" />

        {/* Center Box: Exact Individual Currents */}
        <rect x="302" y="56" width="226" height="142" rx="12" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
        <text x="415" y="82" textAnchor="middle" fill="#92400e" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          EXACT BRANCH CURRENTS
        </text>
        <rect x="316" y="98" width="198" height="32" rx="6" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.6" />
        <text x="415" y="119" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('iC1 = α·IEE / (1 + e^(−vid/VT))', 11)}
        </text>
        <rect x="316" y="140" width="198" height="32" rx="6" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.6" />
        <text x="415" y="161" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('iC2 = α·IEE / (1 + e^(+vid/VT))', 11)}
        </text>

        {/* Arrow 2 */}
        <line x1="528" y1="127" x2="574" y2="127" stroke="#059669" strokeWidth="3" />
        <polygon points="568,120 568,134 582,127" fill="#059669" />

        {/* Right Box: Differential Output tanh */}
        <rect x="582" y="56" width="214" height="142" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
        <text x="689" y="82" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          DIFF CURRENT (TANH)
        </text>
        <rect x="594" y="98" width="190" height="34" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.6" />
        <text x="689" y="120" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('iC1−iC2 = α·IEE·tanh(vid/2VT)', 11)}
        </text>
        <text x="689" y="158" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          At {renderSvgNotation('|vid| = 4·VT ≈ 100 mV', 11.5)}:
        </text>
        <text x="689" y="178" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          98% of {renderSvgNotation('IEE', 12)} Switched!
        </text>

        {/* Bottom Strip */}
        <rect x="24" y="214" width="772" height="34" rx="8" fill="#0f172a" />
        <text x="410" y="236" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          COMPARE:  MOS Full Steer = ±√2·{renderSvgNotation('VOV', 12)} (~350 mV)   vs.   BJT Hard Steer ≈ ±4·{renderSvgNotation('VT', 12)} (~100 mV — Much Sharper!)
        </text>
      </svg>
    );
  }

  if (step === 2) {
    return (
      <svg
        viewBox="0 0 820 260"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 2: Small-signal BJT linearization showing gm equals IC over VT and tiny linear range vid much less than 2 VT"
      >
        <rect x="18" y="10" width="784" height="28" rx="6" fill="#fffbeb" stroke="#fcd34d" strokeWidth="1.5" />
        <text x="410" y="29" textAnchor="middle" fill="#92400e" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          SMALL-SIGNAL LINEARITY:  |{renderSvgNotation('vid', 12.5)}| ≪ 2·{renderSvgNotation('VT', 12.5)} (≈ 50 mV)   ⇒   tanh({renderSvgNotation('vid/2VT', 12.5)}) ≈ {renderSvgNotation('vid / 2VT', 12.5)}
        </text>

        {/* Left Box: Q-Point Parameters */}
        <rect x="24" y="56" width="240" height="142" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="144" y="82" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AT BALANCED Q-POINT
        </text>
        <text x="144" y="110" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IC = α · (IEE / 2)', 12)}
        </text>
        <rect x="44" y="124" width="200" height="32" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.6" />
        <text x="144" y="145" textAnchor="middle" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm = IC / VT = α·IEE / 2VT', 11.5)}
        </text>
        <text x="144" y="180" textAnchor="middle" fill="#3730a3" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('re = α / gm', 11.5)}  ·  {renderSvgNotation('rπ = β / gm', 11.5)}
        </text>

        {/* Arrow 1 */}
        <line x1="264" y1="127" x2="306" y2="127" stroke="#4f46e5" strokeWidth="3" />
        <polygon points="300,120 300,134 314,127" fill="#4f46e5" />

        {/* Center Box: Linearized Currents */}
        <rect x="314" y="56" width="218" height="142" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
        <text x="423" y="82" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          LINEAR AC SIGNALS
        </text>
        <rect x="330" y="98" width="186" height="32" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.6" />
        <text x="423" y="119" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ic1 = +(gm/2)·vid', 12)}
        </text>
        <rect x="330" y="140" width="186" height="32" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.6" />
        <text x="423" y="161" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ic2 = −(gm/2)·vid', 12)}
        </text>

        {/* Arrow 2 */}
        <line x1="532" y1="127" x2="574" y2="127" stroke="#d97706" strokeWidth="3" />
        <polygon points="568,120 568,134 582,127" fill="#d97706" />

        {/* Right Box: Linear Range Warning */}
        <rect x="582" y="56" width="214" height="142" rx="12" fill="#fef2f2" stroke="#e11d48" strokeWidth="2.4" />
        <text x="689" y="82" textAnchor="middle" fill="#9f1239" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          TINY LINEAR WINDOW
        </text>
        <rect x="598" y="98" width="182" height="34" rx="6" fill="#ffffff" stroke="#fda4af" strokeWidth="1.6" />
        <text x="689" y="120" textAnchor="middle" fill="#be123c" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          |{renderSvgNotation('vid', 12.5)}| ≤ ~10–20 mV
        </text>
        <text x="689" y="158" textAnchor="middle" fill="#9f1239" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Higher {renderSvgNotation('gm', 11.5)} than MOS,
        </text>
        <text x="689" y="178" textAnchor="middle" fill="#9f1239" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Fix range using {renderSvgNotation('Re', 11.5)}!
        </text>

        {/* Bottom Strip */}
        <rect x="24" y="214" width="772" height="34" rx="8" fill="#0f172a" />
        <text x="410" y="236" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          RESULT:  {renderSvgNotation('vod = (ic1 − ic2)·RC = +gm·RC·vid', 12)}   |   Base Current Draw: {renderSvgNotation('ib1 = +vid / (2·rπ)', 12)}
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
          COMMON-MODE HALF-CIRCUIT (2·{renderSvgNotation('REE', 12)})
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
        <text x="721" y="158" textAnchor="middle" fill="#991b1b" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Acm(SE) ≈ −RC/2REE', 10.5)}
        </text>
        <text x="721" y="180" textAnchor="middle" fill="#7f1d1d" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Ricm ≈ 2(β+1)REE', 10.5)}
        </text>
        <text x="721" y="198" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          (Multi-MΩ!)
        </text>
      </svg>
    );
  }

  // Step 4: Plain BJT Pair vs Emitter-Degenerated (Re) Pair Comparison
  return (
    <svg
      viewBox="0 0 820 260"
      className="w-full h-auto block"
      role="img"
      aria-label="Step 4: Comparing plain BJT differential pair versus emitter-degenerated BJT pair showing trade-off between gain, linear range, and input resistance"
    >
      <rect x="18" y="10" width="784" height="28" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.5" />
      <text x="410" y="29" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        EMITTER DEGENERATION ({renderSvgNotation('Re', 12.5)}):  TRADE EXCESS GAIN FOR WIDE LINEARITY &amp; HIGH {renderSvgNotation('Rid', 12.5)}
      </text>

      {/* Card 1: Plain BJT Diff Pair */}
      <rect x="24" y="54" width="356" height="142" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
      <text x="202" y="80" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        PLAIN BJT PAIR ({renderSvgNotation('Re = 0', 13)})
      </text>
      <rect x="44" y="94" width="316" height="30" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.6" />
      <text x="202" y="114" textAnchor="middle" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ad = gm·RC = α·RC / re', 12.5)}  (Max Gain)
      </text>
      <rect x="44" y="132" width="316" height="30" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.6" />
      <text x="202" y="152" textAnchor="middle" fill="#3730a3" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Rid = 2·rπ = 2(β + 1)·re', 12.5)}
      </text>
      <text x="202" y="184" textAnchor="middle" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Narrow Linear Range: |{renderSvgNotation('vid', 11.5)}| ≪ 50 mV
      </text>

      {/* Arrow */}
      <line x1="380" y1="125" x2="432" y2="125" stroke="#059669" strokeWidth="3.2" />
      <polygon points="426,118 426,132 440,125" fill="#059669" />
      <text x="410" y="108" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Add {renderSvgNotation('Re', 11.5)}
      </text>

      {/* Card 2: Degenerated BJT Pair */}
      <rect x="440" y="54" width="356" height="142" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
      <text x="618" y="80" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        DEGENERATED BJT PAIR ({renderSvgNotation('Re > 0', 13)})
      </text>
      <rect x="460" y="94" width="316" height="30" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.6" />
      <text x="618" y="114" textAnchor="middle" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ad = α·RC / (re + Re)', 12.5)}  (Stable!)
      </text>
      <rect x="460" y="132" width="316" height="30" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.6" />
      <text x="618" y="152" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Rid = 2(β + 1)(re + Re)', 12.5)}  (Boosted!)
      </text>
      <text x="618" y="184" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Linear Range Expanded by (1 + {renderSvgNotation('gm·Re', 11.5)})!
      </text>

      {/* Bottom Takeaway Strip */}
      <rect x="24" y="212" width="772" height="34" rx="8" fill="#0f172a" />
      <text x="410" y="234" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        BJT vs MOS:  BJT Gives Higher {renderSvgNotation('gm', 12)} &amp; Gain per mA  |  MOS Gives {renderSvgNotation('Rid = ∞', 12)} &amp; Wider Native Linear Range!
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
      observeNote = `At vid = ${vidMv >= 0 ? '+' : ''}${vidMv} mV, the operating dots sit right on the dashed small-signal tangent line (iC1 = ${ic1Ma.toFixed(2)} mA, iC2 = ${ic2Ma.toFixed(2)} mA, vod = ${vodV >= 0 ? '+' : ''}${vodV.toFixed(2)} V). ${reDegOhm > 0 ? `Emitter degeneration Re = ${reDegOhm} Ω stretches the linear band to ±${linearHalfMv.toFixed(0)} mV and lifts Rid to ${ridKohm.toFixed(1)} kΩ!` : 'Try increasing vid past ±50 mV to watch exponential tanh compression kick in, or raise Re to widen the linear band!'}`;
    } else if (Math.abs(vidMv) < switchBoundaryMv) {
      regimeLabel = 'Nonlinear Exponential Steering';
      regimeTone = 'warn';
      observeNote = `At vid = ${vidMv >= 0 ? '+' : ''}${vidMv} mV, the curves bend noticeably away from the dashed linear tangent—the exponential tanh saturation is compressing gain! Watch how raising Emitter Degeneration Re straightens the curve right back onto the tangent.`;
    } else {
      regimeLabel = 'Hard Current Switching (>98% Steered)';
      regimeTone = 'bad';
      observeNote = `Because |vid| (${Math.abs(vidMv)} mV) exceeds ~4·VT${reDegOhm > 0 ? ' + IEE·Re' : ''} (${switchBoundaryMv.toFixed(0)} mV), nearly 100% of IEE is steered into ${vidMv > 0 ? 'Q1' : 'Q2'} while ${vidMv > 0 ? 'Q2' : 'Q1'} is virtually OFF! This sharp switching makes BJT differential pairs ideal for high-speed ECL digital logic and RF mixers.`;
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
            Analyze the matched NPN BJT differential pair (<MathFormula formula="Q1, Q2" /> + tail current source <MathFormula formula="IEE" />): derive its exponential <MathFormula formula="tanh(vid / 2VT)" /> current steering, finite differential input resistance <MathFormula formula="Rid = 2·rπ" />, high transconductance gain <MathFormula formula="Ad = gm(RC ∥ ro)" />, and how emitter degeneration <MathFormula formula="Re" /> expands its linear range.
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
      <section className="bg-white rounded border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            Overview: BJT vs. MOS Differential Pairs
          </h3>
        </div>

        <div className="p-5 sm:p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-mono text-[11px] uppercase">
                <th className="py-2 pr-4 font-bold">Property</th>
                <th className="py-2 px-4 font-bold text-indigo-700">The BJT Differential Pair</th>
                <th className="py-2 pl-4 font-bold text-slate-700">The MOS Differential Pair (DC &amp; Small-Signal)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-slate-900">Large-Signal Steering</td>
                <td className="py-2.5 px-4">
                  Exponential <MathFormula formula="tanh(vid / 2VT)" /> — 98% switched at <MathFormula formula="±4·VT ≈ ±100 mV" />
                </td>
                <td className="py-2.5 pl-4">
                  Square-law — 100% switched at <MathFormula formula="±√2·VOV" /> (~300–500 mV)
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-slate-900">Small-Signal Gain (<MathFormula formula="Ad" />)</td>
                <td className="py-2.5 px-4">
                  <MathFormula formula="gm(RC ∥ ro)" /> with huge <MathFormula formula="gm = IC / VT" /> (~5–10× larger per mA!)
                </td>
                <td className="py-2.5 pl-4">
                  <MathFormula formula="gm(RD ∥ ro)" /> with <MathFormula formula="gm = 2·ID / VOV" />
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-slate-900">Diff Input Resistance (<MathFormula formula="Rid" />)</td>
                <td className="py-2.5 px-4">
                  <strong>Finite:</strong> <MathFormula formula="Rid = 2·rπ = 2(β + 1)·re" /> (draws base current <MathFormula formula="IB" />)
                </td>
                <td className="py-2.5 pl-4">
                  <strong>Infinite:</strong> <MathFormula formula="Rid = ∞" /> (insulated gate draws zero DC current)
                </td>
              </tr>
            </tbody>
          </table>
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
            Click any block below the schematic to highlight it on the circuit and inspect both its DC biasing and AC small-signal behavior.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Full-Width Projector-Clear Schematic */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <BjtDiffSchematicSvg activeBlock={activeBlock} />
            </div>
          </div>

          {/* Interactive Block Tabs Directly Below Schematic */}
          <div className="space-y-3">
            <div
              className="grid grid-cols-2 lg:grid-cols-4 gap-2"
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
                    className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap truncate ${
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

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/25 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-bold text-slate-900">
                  {formatProseNotation(selectedBlockSpec.title, 't11-bt')}
                </h4>
                <MathFormula
                  formula={selectedBlockSpec.keyEquation}
                  className="text-xs sm:text-sm font-bold text-indigo-800"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-amber-800 uppercase">
                    DC Biasing &amp; KCL Role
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
                    AC &amp; Signal Steering Role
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

          {/* 3 Golden Laws */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-indigo-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                LAW 1 · SHARP TANH SWITCHING
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  <MathFormula formula="iC1 − iC2 = α·IEE·tanh(vid / 2VT)" />.
                </li>
                <li>
                  Only <MathFormula formula="±4·VT ≈ ±100 mV" /> steers 98% of <MathFormula formula="IEE" />.
                </li>
                <li>
                  Linearity requires <MathFormula formula="|vid| ≪ 2·VT" /> (~10–20 mV).
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-amber-800 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                LAW 2 · FINITE INPUT RESISTANCE
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  Differential input sees <MathFormula formula="Rid = 2·rπ = 2(β + 1)·re" />.
                </li>
                <li>
                  Adding emitter resistors <MathFormula formula="Re" /> lifts it to <MathFormula formula="2(β + 1)(re + Re)" />.
                </li>
                <li>
                  Common-mode input sees huge <MathFormula formula="Ricm ≈ 2(β + 1)·REE" />.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-emerald-800 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                LAW 3 · HIGH GAIN PER MILLIAMP
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  Because <MathFormula formula="VT = 25 mV" /> is tiny, <MathFormula formula="gm = IC / VT" /> is huge!
                </li>
                <li>
                  Diff gain is <MathFormula formula="Ad = gm(RC ∥ ro)" /> (half for single-ended).
                </li>
                <li>
                  Single-ended <MathFormula formula="CMRR(SE) ≈ gm·REE" />.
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
            Step through the complete analytical flow from large-signal current steering to differential/common-mode half-circuits and emitter degeneration, or switch to the{' '}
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

                {/* Step 4: Pure Symbolic Equations Only */}
                {derivStep === 4 && (
                  <div className="pt-3 border-t border-slate-200 space-y-4">
                    {/* Derivation 1: Large-Signal Exponential Current Steering */}
                    <DerivationBoard
                      heading="1. Large-Signal Steering & Transconductance — iC1 − iC2 and gm"
                      subtitle="Deriving the hyperbolic tangent transfer law from matched BJT exponential equations"
                      steps={[
                        {
                          label: 'Write collector currents and take their ratio',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Frac num={<Eq expr="iC1" />} den={<Eq expr="iC2" />} />
                              <Eq expr=" = " />
                              <Frac num={<Eq expr="α·IS·e^(vBE1/VT)" />} den={<Eq expr="α·IS·e^(vBE2/VT)" />} />
                              <Eq expr=" = e^(vid/VT)" />
                            </span>
                          ),
                          supportTitle: 'KVL around B1–E1–E2–B2',
                          supportEquations: [<Eq key="a" expr="vid = vBE1 − vBE2" />],
                          supportNote: 'Matching cancels α and saturation current IS cleanly.',
                        },
                        {
                          label: 'Combine with tail current KCL (iC1 + iC2 = α·IEE)',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="iC1 = " />
                              <Frac num={<Eq expr="α·IEE" />} den={<Eq expr="1 + e^(−vid/VT)" />} />
                              <Eq expr="   ,   iC2 = " />
                              <Frac num={<Eq expr="α·IEE" />} den={<Eq expr="1 + e^(+vid/VT)" />} />
                            </span>
                          ),
                          supportTitle: 'Total emitter current',
                          supportEquations: [<Eq key="a" expr="iE1 + iE2 = IEE" />],
                        },
                        {
                          label: 'Subtract iC1 − iC2 to get the tanh form',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="iC1 − iC2 = α·IEE·" />
                              <Frac
                                num={<Eq expr="e^(vid/2VT) − e^(−vid/2VT)" />}
                                den={<Eq expr="e^(vid/2VT) + e^(−vid/2VT)" />}
                              />
                              <Eq expr=" = α·IEE·tanh(" />
                              <Frac num={<Eq expr="vid" />} den={<Eq expr="2·VT" />} />
                              <Eq expr=")" />
                            </span>
                          ),
                          supportTitle: 'Symmetric exponential identity',
                          supportNote: 'Full steering (~96%) occurs by |vid| ≈ 4·VT ≈ 100 mV.',
                        },
                        {
                          label: 'Linearize for small inputs (|vid| ≪ 2·VT)',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="iC1 − iC2 ≈ α·IEE·" />
                              <Frac num={<Eq expr="vid" />} den={<Eq expr="2·VT" />} />
                              <Eq expr=" = gm·vid   ⇒   gm = " />
                              <Frac num={<Eq expr="IC" />} den={<Eq expr="VT" />} />
                              <Eq expr=" = " />
                              <Frac num={<Eq expr="α·IEE" />} den={<Eq expr="2·VT" />} />
                            </span>
                          ),
                          supportTitle: 'Since tanh(x) ≈ x for small x',
                          supportEquations: [<Eq key="a" expr="Quiescent IC = α·IEE / 2" />],
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <Eq expr="iC1 − iC2 = α·IEE·tanh(vid / 2VT)" />
                          </EqBox>
                          <EqBox variant="final">
                            <Eq expr="gm = IC / VT = α·IEE / (2·VT)" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          Because BJTs have exponential I–V curves, a plain BJT pair switches far more sharply than a MOS pair—linear only within about <MathFormula formula="±25 mV" /> (<MathFormula formula="±VT" />). Adding emitter degeneration resistors <MathFormula formula="Re" /> widens this linear range.
                        </p>
                      }
                    />

                    {/* Derivation 2: Differential Input Resistance & Gain (with Re) */}
                    <DerivationBoard
                      heading="2. Differential Input Resistance (Rid) and Gain (Ad with Re)"
                      subtitle="Using KVL across the symmetrical BJT differential half-circuit with emitter degeneration Re"
                      steps={[
                        {
                          label: 'Differential input voltage across both emitter junctions',
                          equation: <Eq expr="vid = ie1·(re + Re) − ie2·(re + Re) = 2·ie1·(re + Re)" />,
                          supportTitle: 'Differential virtual ground',
                          supportEquations: [<Eq key="a" expr="ie2 = −ie1   ,   ie1 = (β + 1)·ib1" />],
                          supportNote: 'The common tail node E stays at 0 V AC under pure differential drive.',
                        },
                        {
                          label: 'Compute differential input resistance Rid',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Rid = " />
                              <Frac num={<Eq expr="vid" />} den={<Eq expr="ib1" />} />
                              <Eq expr=" = " />
                              <Frac num={<Eq expr="2·ib1·(β + 1)·(re + Re)" />} den={<Eq expr="ib1" />} />
                              <Eq expr=" = 2·(β + 1)·(re + Re)" />
                            </span>
                          ),
                          supportTitle: 'Base-to-base input loop',
                          supportNote: 'For Re = 0, this simplifies directly to Rid = 2·rπ.',
                        },
                        {
                          label: 'Find differential output voltage vod = vc2 − vc1',
                          equation: <Eq expr="vod = vc2 − vc1 = (−ic2·RC) − (−ic1·RC) = (ic1 − ic2)·RC = 2·α·ie1·RC" />,
                          supportTitle: 'Anti-symmetric collector currents',
                          supportEquations: [<Eq key="a" expr="ic1 = α·ie1   ,   ic2 = −α·ie1" />],
                        },
                        {
                          label: 'Divide vod by vid for differential gain Ad',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Ad = " />
                              <Frac num={<Eq expr="2·α·ie1·RC" />} den={<Eq expr="2·ie1·(re + Re)" />} />
                              <Eq expr=" = " />
                              <Frac num={<Eq expr="α·RC" />} den={<Eq expr="re + Re" />} />
                            </span>
                          ),
                          supportTitle: 'Plain pair check (Re = 0)',
                          supportNote: 'When Re = 0, α/re = gm so Ad = gm·RC (or gm·(RC ∥ ro) with Early effect).',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <Eq expr="Rid = 2·(β + 1)·(re + Re)" />
                          </EqBox>
                          <EqBox variant="final">
                            <span className="inline-flex items-center">
                              <Eq expr="Ad = " />
                              <Frac num={<Eq expr="α·RC" />} den={<Eq expr="re + Re" />} />
                            </span>
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          Adding <MathFormula formula="Re" /> trades gain for performance: voltage gain drops by <MathFormula formula="(re + Re)/re" />, while both <MathFormula formula="Rid" /> and the linear input voltage range increase by the exact same factor.
                        </p>
                      }
                    />

                    {/* Derivation 3: Common-Mode Parameters & CMRR */}
                    <DerivationBoard
                      heading="3. Common-Mode Gain, Ricm, and Mismatch CMRR"
                      subtitle="Analyzing the symmetrical common-mode half-circuit with split tail resistance 2·REE"
                      steps={[
                        {
                          label: 'Common-mode half-circuit gain Acm(SE)',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Acm(SE) = −" />
                              <Frac num={<Eq expr="α·RC" />} den={<Eq expr="re + Re + 2·REE" />} />
                            </span>
                          ),
                          supportTitle: 'Tail splits into 2·REE',
                          supportNote: 'Large 2·REE strongly limits common-mode emitter current.',
                        },
                        {
                          label: 'Common-mode input resistance Ricm',
                          equation: <Eq expr="Ricm ≈ (β + 1)·(re + 2·REE)" />,
                          supportTitle: 'Reflected tail resistance',
                          supportNote: 'Typically much larger than Rid because 2·REE ≫ Re.',
                        },
                        {
                          label: 'Differential CMRR with collector mismatch ΔRC',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="CMRR = " />
                              <Frac num={<Eq expr="|Ad|" />} den={<Eq expr="|Acm(diff)|" />} />
                              <Eq expr=" ≈ " />
                              <Frac num={<Eq expr="2·gm·REE" />} den={<Eq expr="ΔRC / RC" />} />
                            </span>
                          ),
                          supportTitle: 'Re = 0 high-REE limit',
                          supportEquations: [<Eq key="a" expr="Acm(diff) ≈ ΔRC / (2·REE)" />],
                          supportNote: 'With matched resistors and high REE, CMRR reaches 80–120 dB.',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <span className="inline-flex items-center">
                              <Eq expr="Acm(SE) = −" />
                              <Frac num={<Eq expr="α·RC" />} den={<Eq expr="re + Re + 2·REE" />} />
                            </span>
                          </EqBox>
                          <EqBox variant="final">
                            <span className="inline-flex items-center">
                              <Eq expr="CMRR ≈ " />
                              <Frac num={<Eq expr="2·gm·REE" />} den={<Eq expr="ΔRC / RC" />} />
                            </span>
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          High <MathFormula formula="gm" /> and tightly matched collector loads give BJT differential pairs outstanding CMRR, making them a staple of precision instrumentation and analog front-end ICs.
                        </p>
                      }
                    />

                    {/* Quick Formula Summary */}
                    <div className="space-y-2 pt-1">
                      <div className="text-sm font-bold text-slate-900">
                        Quick Formula Summary (Derived Above)
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs sm:text-sm">
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">Large-Signal Diff Current</span>
                          <MathFormula formula="iC1 − iC2 = α·IEE · tanh(vid / 2VT)" className="font-bold text-indigo-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">Transconductance</span>
                          <MathFormula formula="gm = IC / VT = α·IEE / (2·VT)" className="font-bold text-indigo-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">Diff Gain (Plain Pair)</span>
                          <MathFormula formula="Ad = gm · (RC ∥ ro)   |   |Ad(SE)| = ½·Ad" className="font-bold text-emerald-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">Diff Gain (With Re)</span>
                          <MathFormula formula="Ad = α·RC / (re + Re)" className="font-bold text-emerald-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">Diff Input Resistance</span>
                          <MathFormula formula="Rid = 2·rπ = 2(β + 1)(re + Re)" className="font-bold text-amber-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">CM Input Resistance</span>
                          <MathFormula formula="Ricm ≈ (β + 1)(re + 2·REE)" className="font-bold text-amber-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">CM Gain (Single-Ended)</span>
                          <MathFormula formula="Acm(SE) = −α·RC / (re + Re + 2·REE)" className="font-bold text-rose-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">CMRR (Diff + ΔRC Mismatch)</span>
                          <MathFormula formula="CMRR ≈ (2·gm·REE) / (ΔRC / RC)" className="font-bold text-emerald-700" />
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
                id="t111-step3"
                className="rounded-xl bg-white border border-slate-200 overflow-hidden scroll-mt-20"
              >
                <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: Exponential Steering and Emitter Degeneration
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Sweep differential input <MathFormula formula="vid" /> across <MathFormula formula="±200 mV" /> and add emitter degeneration <MathFormula formula="Re" /> to observe the BJT <MathFormula formula="tanh" /> transfer curve broaden with higher <MathFormula formula="Rid" />.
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
                Differential Input {renderSvgNotation('vid', 9.5)} (mV) →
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

            {/* Live Explanation & What to Observe Callout */}
            <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <span className="font-mono font-bold text-indigo-700 mr-1.5">
                WHAT TO OBSERVE:
              </span>
              {lab.observeNote}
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
