import React, { useState } from 'react';
import { Layers } from 'lucide-react';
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
  explanation: string;
  keyEquation: string;
}

const BJT_DIFF_BLOCKS: BlockSpec[] = [
  {
    id: 'pair',
    tabLabel: 'Q1 & Q2 · Matched NPN Pair',
    title: 'Matched NPN Pair Q1 & Q2',
    explanation:
      'Transistors `Q1` and `Q2` are fabricated identically so that they exhibit matched electrical characteristics. When both base inputs are equal (`vid = 0`), the tail current divides equally between the two branches, and each base draws a small DC current (`IB = IC / β`). Applying a voltage difference between the bases shifts the base-emitter voltages in opposite directions, steering more of the tail current toward the transistor with the higher base voltage.',
    keyEquation: 'iC1 − iC2 = α·IEE·tanh(vid / 2VT)',
  },
  {
    id: 'tail',
    tabLabel: 'IEE & REE · Tail Source',
    title: 'Constant Tail Source IEE & REE',
    explanation:
      'The tail current source establishes a fixed total emitter current (`iE1 + iE2 = IEE`) shared by the transistor pair. Because the sum of the two branch currents remains constant, an increase in one emitter current causes an equal decrease in the other. Its high output resistance (`REE`) also opposes simultaneous changes in both currents, reducing the response to common-mode signals.',
    keyEquation: 'Acm(SE) ≈ −α·RC / (re + 2·REE)',
  },
  {
    id: 'nodeE',
    tabLabel: 'Node E · Common Emitter',
    title: 'Shared Emitter Node E',
    explanation:
      'Node `E` connects the emitters of `Q1` and `Q2` to the tail current source, so its DC potential sits one base-emitter voltage drop below the common-mode input level (`vE = VCM − VBE`). When equal and opposite differential signals are applied, the current increase in one transistor cancels the current decrease in the other. As a result, the net AC voltage at node `E` remains zero, forming a differential virtual ground.',
    keyEquation: 'vE = VCM − VBE',
  },
  {
    id: 'rid',
    tabLabel: 'Rid = 2·rπ · Input Resistance',
    title: 'Finite Differential Input Resistance',
    explanation:
      'Unlike MOSFETs, bipolar junction transistors require a continuous base current to operate, so the input terminals draw finite current from the signal source. Between the two bases, the small-signal base-emitter resistances of `Q1` and `Q2` appear in series, establishing a finite differential input resistance (`Rid`). Adding emitter degeneration resistors (`Re`) raises this input resistance and widens the linear input voltage range.',
    keyEquation: 'Rid = 2·(β + 1)(re + Re)',
  },
];

type Topic11MainTab = 'intro' | 'circuit' | 'operation' | 'analysis';

const TOPIC11_TABS: { id: Topic11MainTab; label: string }[] = [
  { id: 'intro', label: 'Introduction' },
  { id: 'circuit', label: 'BJT Circuit' },
  { id: 'operation', label: 'BJT Operation' },
  { id: 'analysis', label: 'Small-Signal Analysis' },
];

/* ============================================================================
 * STEP 01: FULL-WIDTH PROJECTOR-CLEAR BJT DIFF PAIR SCHEMATIC SVG (100% CONNECTED)
 * ==========================================================================*/
const BjtDiffSchematicSvg: React.FC<{ activeBlock?: BjtDiffBlockId | null }> = ({
  activeBlock = null,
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
          LARGE-SIGNAL OPERATION:  EQUAL INPUTS SHARE {renderSvgNotation('IEE', 11.5)}   ·   UNEQUAL INPUTS STEER CURRENT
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

        {/* Right Side: Current Sharing Summary Panel */}
        <rect x="532" y="38" width="270" height="198" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="667" y="60" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          CURRENT SHARING
        </text>
        <rect x="546" y="72" width="242" height="36" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.4" />
        <text x="667" y="94" textAnchor="middle" fill="#312e81" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vB1 = vB2  ⇒  iC1 = iC2', 10.8)}
        </text>
        <rect x="546" y="116" width="242" height="36" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.4" />
        <text x="667" y="138" textAnchor="middle" fill="#065f46" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vB1 ↑  ⇒  iC1 ↑,  iC2 ↓', 10.8)}
        </text>
        <rect x="546" y="160" width="242" height="38" rx="6" fill="#fffbeb" stroke="#fcd34d" strokeWidth="1.4" />
        <text x="667" y="183" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('iE1 + iE2 = IEE', 10.5)} (nearly constant)
        </text>
        <text x="667" y="218" textAnchor="middle" fill="#4338ca" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Known as current steering
        </text>

        {/* Bottom Strip */}
        <rect x="18" y="242" width="784" height="28" rx="7" fill="#0f172a" />
        <text x="410" y="260" textAnchor="middle" fill="#f8fafc" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          KEY IDEA:  The input voltage difference shifts the tail current between {renderSvgNotation('Q1', 11.2)} and {renderSvgNotation('Q2', 11.2)}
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
          SMALL-SIGNAL MODEL:  SMALL INPUT CHANGES PRODUCE OUTPUT VOLTAGE CHANGES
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
        <text x="278" y="74" textAnchor="middle" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ic1', 9.8)}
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
        <text x="543" y="74" textAnchor="middle" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ic2', 9.8)}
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
          {renderSvgNotation('vod = vc2 − vc1', 10)}
        </text>

        {/* Bottom Strip */}
        <rect x="18" y="242" width="784" height="28" rx="7" fill="#0f172a" />
        <text x="410" y="260" textAnchor="middle" fill="#f8fafc" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AMPLIFICATION:  Small input change  →  collector current change  →  output voltage across {renderSvgNotation('RC', 11.2)}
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
          DIFFERENTIAL MODE (Opposite Inputs)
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
        <text x="114" y="80" textAnchor="middle" fill="#b45309" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Input resistance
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
        <text x="340" y="76" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Amplifies input difference
        </text>

        {/* Right Zone: Common-Mode Half-Circuit (100% connected NPN + 2*REE) */}
        <rect x="456" y="12" width="348" height="236" rx="12" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="630" y="33" textAnchor="middle" fill="#991b1b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          COMMON MODE (Equal Inputs)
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

        {/* CM Summary Box */}
        <rect x="652" y="136" width="138" height="72" rx="8" fill="#ffffff" stroke="#fca5a5" strokeWidth="1.6" />
        <text x="721" y="158" textAnchor="middle" fill="#991b1b" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Inputs move together
        </text>
        <text x="721" y="177" textAnchor="middle" fill="#7f1d1d" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          2·{renderSvgNotation('REE', 9.8)} opposes change
        </text>
        <text x="721" y="196" textAnchor="middle" fill="#475569" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Ideal output = 0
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
        EMITTER DEGENERATION ({renderSvgNotation('RE', 11.5)}):  EQUAL RESISTORS IN BOTH EMITTER BRANCHES
      </text>

      {/* --- LEFT SCHEMATIC: Plain BJT Pair (RE = 0) --- */}
      <rect x="18" y="38" width="376" height="198" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
      <text x="206" y="56" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        WITHOUT EMITTER RESISTORS ({renderSvgNotation('RE = 0', 11)})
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
      {/* Direct tie to Node E + IEE to -VEE */}
      <line x1="146" y1="144" x2="146" y2="153" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="266" y1="144" x2="266" y2="153" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="146" y1="153" x2="266" y2="153" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="206" cy="153" r="3.4" fill="#d97706" />
      <line x1="206" y1="153" x2="206" y2="160" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="206" cy="169" r="9" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
      <line x1="206" y1="164" x2="206" y2="172" stroke="#b45309" strokeWidth="1.6" />
      <polygon points="206,176 202.5,170 209.5,170" fill="#b45309" />
      <text x="221" y="172.5" fill="#92400e" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('IEE', 9.5)}</text>
      <line x1="206" y1="178" x2="206" y2="186" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="180" y1="186" x2="232" y2="186" stroke="#0f172a" strokeWidth="2.2" />
      <text x="174" y="189" textAnchor="end" fill="#0f172a" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−{renderSvgNotation('VEE', 9.2)}</text>
      {/* Metrics strip inside left card */}
      <rect x="30" y="196" width="352" height="32" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.4" />
      <text x="206" y="210" textAnchor="middle" fill="#4338ca" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Higher voltage gain  |  Lower input resistance
      </text>
      <text x="206" y="223" textAnchor="middle" fill="#be123c" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Smaller linear input range
      </text>

      {/* Center Transition Arrow */}
      <line x1="395" y1="132" x2="419" y2="132" stroke="#059669" strokeWidth="2.8" />
      <polygon points="415,126 415,138 426,132" fill="#059669" />
      <text x="410" y="119" textAnchor="middle" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +{renderSvgNotation('RE', 9.8)}
      </text>

      {/* --- RIGHT SCHEMATIC: Emitter-Degenerated BJT Pair (RE > 0) --- */}
      <rect x="426" y="38" width="376" height="198" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
      <text x="614" y="56" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        WITH EMITTER RESISTORS ({renderSvgNotation('RE > 0', 11)})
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
      {/* Emitter degeneration resistors RE, RE */}
      <line x1="554" y1="136" x2="554" y2="141" stroke="#059669" strokeWidth="1.8" />
      <rect x="546" y="141" width="16" height="15" rx="2" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
      <text x="540" y="152" textAnchor="end" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RE', 9.5)}</text>
      <line x1="554" y1="156" x2="554" y2="161" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="674" y1="136" x2="674" y2="141" stroke="#059669" strokeWidth="1.8" />
      <rect x="666" y="141" width="16" height="15" rx="2" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
      <text x="688" y="152" textAnchor="start" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RE', 9.5)}</text>
      <line x1="674" y1="156" x2="674" y2="161" stroke="#0f172a" strokeWidth="1.8" />
      {/* Tie to Node E + IEE to -VEE */}
      <line x1="554" y1="161" x2="674" y2="161" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="614" cy="161" r="3.2" fill="#d97706" />
      <line x1="614" y1="161" x2="614" y2="165" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="614" cy="173" r="8" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
      <line x1="614" y1="168.5" x2="614" y2="175.5" stroke="#b45309" strokeWidth="1.5" />
      <polygon points="614,179 610.8,173.5 617.2,173.5" fill="#b45309" />
      <text x="628" y="176.5" fill="#92400e" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('IEE', 9.5)}</text>
      <line x1="614" y1="181" x2="614" y2="186" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="588" y1="186" x2="640" y2="186" stroke="#0f172a" strokeWidth="2.2" />
      <text x="582" y="189" textAnchor="end" fill="#0f172a" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−{renderSvgNotation('VEE', 9.2)}</text>
      {/* Metrics strip inside right card */}
      <rect x="438" y="196" width="352" height="32" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.4" />
      <text x="614" y="210" textAnchor="middle" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Lower voltage gain  |  Higher input resistance
      </text>
      <text x="614" y="223" textAnchor="middle" fill="#065f46" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Improved linear operation
      </text>

      {/* Bottom Takeaway Strip */}
      <rect x="18" y="242" width="784" height="28" rx="7" fill="#0f172a" />
      <text x="410" y="260" textAnchor="middle" fill="#f8fafc" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        SUMMARY:  Adding {renderSvgNotation('RE', 11.2)} improves linear operation and input resistance while reducing voltage gain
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
  const [activeTab, setActiveTab] = useState<Topic11MainTab>('intro');
  const [activeBlock, setActiveBlock] = useState<BjtDiffBlockId>('pair');

  const selectedBlockSpec =
    BJT_DIFF_BLOCKS.find((b) => b.id === activeBlock) ?? BJT_DIFF_BLOCKS[0];

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102a4c] tracking-tight">
            1.11 The BJT Differential Pair
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            Two matched NPN transistors (<MathFormula formula="Q1, Q2" />) sharing a constant tail current (<MathFormula formula="IEE" />) amplify the difference between two base inputs while rejecting signals common to both inputs.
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

      {/* ==================== FOUR HORIZONTAL NAVIGATION TABS ==================== */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2 overflow-x-auto">
        <div
          className="flex flex-nowrap min-w-max sm:min-w-0 sm:grid sm:grid-cols-4 gap-2"
          role="tablist"
          aria-label="Topic 1.11 sections"
        >
          {TOPIC11_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm font-semibold text-center whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-[#eef3f9]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== TAB 1: INTRODUCTION ==================== */}
      {activeTab === 'intro' && (
        <div className="space-y-5">
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
                Introduction to the BJT Differential Pair
              </h3>
            </div>

            <div className="p-5 sm:p-6 space-y-5 text-sm text-slate-700 leading-relaxed">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-1.5">
                  <h4 className="text-sm font-bold text-[#102a4c]">Definition</h4>
                  <p className="text-xs sm:text-[13.5px] leading-relaxed">
                    A <strong>BJT differential pair</strong> is a symmetrical two-transistor amplifier formed by two identical NPN bipolar junction transistors whose emitters are connected to a common node biased by a constant tail current source (<KatexExpr latex="I_{EE}" className="text-[13px]" />). It amplifies the voltage difference between its two base inputs while suppressing signals common to both bases.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-1.5">
                  <h4 className="text-sm font-bold text-[#102a4c]">Purpose</h4>
                  <p className="text-xs sm:text-[13.5px] leading-relaxed">
                    BJT differential pairs provide very high voltage gain per stage at modest bias currents because the collector current responds exponentially to small changes in base-emitter voltage. Direct coupling between stages also eliminates large coupling capacitors on integrated circuits and reduces sensitivity to supply noise and temperature drift.
                  </p>
                </div>

                <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-4 space-y-1.5">
                  <h4 className="text-sm font-bold text-[#102a4c]">Basic Working Principle</h4>
                  <p className="text-xs sm:text-[13.5px] leading-relaxed">
                    When both base terminals receive the same voltage, the constant tail current <KatexExpr latex="I_{EE}" className="text-[13px]" /> divides equally between <KatexExpr latex="Q_1" className="text-[13px]" /> and <KatexExpr latex="Q_2" className="text-[13px]" />, producing equal collector voltages and zero differential output. When one base voltage rises relative to the other, its emitter-base junction turns on harder and takes a larger share of <KatexExpr latex="I_{EE}" className="text-[13px]" />, while the other transistor&apos;s current falls by the same amount. These opposite current changes flow through matched collector resistors (<KatexExpr latex="R_C" className="text-[13px]" />) to create an amplified differential output voltage.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-1.5">
                  <h4 className="text-sm font-bold text-[#102a4c]">Applications</h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs sm:text-[13.5px] leading-snug">
                    <li>Input stages of bipolar operational amplifiers and voltage comparators.</li>
                    <li>High-speed digital families such as emitter-coupled logic (ECL).</li>
                    <li>RF mixers, analog multipliers, and variable-gain amplifiers (using exponential steering).</li>
                    <li>Precision instrumentation front ends requiring low offset and high gain.</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <h4 className="text-sm font-bold text-[#102a4c]">
                  BJT vs. MOS Differential Pairs (Key Distinctions)
                </h4>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                        <th className="px-4 py-2.5">Property</th>
                        <th className="px-4 py-2.5 text-indigo-900 bg-indigo-50/50">BJT Differential Pair</th>
                        <th className="px-4 py-2.5 text-slate-700">MOS Differential Pair</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-700">
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">Transistor used</td>
                        <td className="px-4 py-2.5">Matched NPN BJTs</td>
                        <td className="px-4 py-2.5">Matched NMOS MOSFETs</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">Input terminal</td>
                        <td className="px-4 py-2.5">Base</td>
                        <td className="px-4 py-2.5">Gate</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">Current control</td>
                        <td className="px-4 py-2.5">Base-emitter voltage (<KatexExpr latex="v_{BE}" className="text-[12.5px]" />, exponential)</td>
                        <td className="px-4 py-2.5">Gate-source voltage (<KatexExpr latex="v_{GS}" className="text-[12.5px]" />, square-law)</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">Input current</td>
                        <td className="px-4 py-2.5">Finite base current (<KatexExpr latex="I_B = I_C/\beta" className="text-[12.5px]" />)</td>
                        <td className="px-4 py-2.5">Negligible gate current</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">Differential input resistance</td>
                        <td className="px-4 py-2.5">Finite (<KatexExpr latex="R_{id} = 2r_\pi" className="text-[12.5px]" />)</td>
                        <td className="px-4 py-2.5">Very high (ideally infinite at low frequency)</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">Current steering range</td>
                        <td className="px-4 py-2.5">Fast (~98% steered within <KatexExpr latex="\pm 4V_T \approx \pm 100\text{ mV}" className="text-[12.5px]" />)</td>
                        <td className="px-4 py-2.5">Wider (set by <KatexExpr latex="\pm\sqrt{2}\,V_{OV}" className="text-[12.5px]" />)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 2: BJT CIRCUIT ==================== */}
      {activeTab === 'circuit' && (
        <div className="space-y-5">
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
                BJT Differential Pair Circuit Diagram
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Select any circuit block below the schematic to inspect its DC and AC function.
              </p>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
                <div className="max-w-5xl mx-auto">
                  <BjtDiffSchematicSvg activeBlock={activeBlock} />
                </div>
              </div>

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
                        className={`px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#1e3a5f] text-[#102a4c] font-semibold'
                            : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                        }`}
                      >
                        {formatProseNotation(block.tabLabel, `t11-tab-${block.id}`)}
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
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <RichMathText text={selectedBlockSpec.explanation} inline />
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                      <th className="px-4 py-2.5">Component / Terminal</th>
                      <th className="px-4 py-2.5">Symbol</th>
                      <th className="px-4 py-2.5">Role in Circuit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700">
                    <tr>
                      <td className="px-4 py-2 font-semibold text-[#102a4c]">Matched NPN transistors</td>
                      <td className="px-4 py-2"><KatexExpr latex="Q_1, Q_2" className="text-[12.5px]" /></td>
                      <td className="px-4 py-2">Identical emitter area, saturation current <KatexExpr latex="I_S" className="text-[12.5px]" />, and current gain <KatexExpr latex="\beta" className="text-[12.5px]" /> ensure symmetrical current steering.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 font-semibold text-[#102a4c]">Collector resistors</td>
                      <td className="px-4 py-2"><KatexExpr latex="R_{C1}, R_{C2}" className="text-[12.5px]" /></td>
                      <td className="px-4 py-2">Matched load resistors (<KatexExpr latex="R_{C1} = R_{C2} = R_C" className="text-[12.5px]" />) that convert collector currents into collector voltages.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 font-semibold text-[#102a4c]">Common emitter node</td>
                      <td className="px-4 py-2"><KatexExpr latex="\text{Node } E\,(V_E)" className="text-[12.5px]" /></td>
                      <td className="px-4 py-2">Connects both emitters together so <KatexExpr latex="i_{E1} + i_{E2} = I_{EE}" className="text-[12.5px]" />; acts as a virtual AC ground for differential signals.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 font-semibold text-[#102a4c]">Tail current source</td>
                      <td className="px-4 py-2"><KatexExpr latex="I_{EE}" className="text-[12.5px]" /></td>
                      <td className="px-4 py-2">Sets the fixed total DC emitter current shared by <KatexExpr latex="Q_1" className="text-[12.5px]" /> and <KatexExpr latex="Q_2" className="text-[12.5px]" />.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 font-semibold text-[#102a4c]">Tail source resistance</td>
                      <td className="px-4 py-2"><KatexExpr latex="R_{EE}" className="text-[12.5px]" /></td>
                      <td className="px-4 py-2">Output resistance of a practical tail source (ideally <KatexExpr latex="R_{EE} \to \infty" className="text-[12.5px]" />); suppresses common-mode current changes.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 font-semibold text-[#102a4c]">Input &amp; output terminals</td>
                      <td className="px-4 py-2"><KatexExpr latex="v_{B1}, v_{B2}, v_{C1}, v_{C2}" className="text-[12.5px]" /></td>
                      <td className="px-4 py-2">Base terminals accept input voltages (drawing finite <KatexExpr latex="I_B" className="text-[12.5px]" />); collector terminals deliver the output <KatexExpr latex="v_{od} = v_{C2} - v_{C1}" className="text-[12.5px]" />.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 font-semibold text-[#102a4c]">Supply rails</td>
                      <td className="px-4 py-2"><KatexExpr latex="+V_{CC}, -V_{EE}" className="text-[12.5px]" /></td>
                      <td className="px-4 py-2">Keep both transistors in the forward-active region and bias the tail current source properly.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
                Basic BJT Fundamentals
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Core forward-active relationships required for analyzing the BJT differential pair. Both <KatexExpr latex="Q_1" className="text-[13px]" /> and <KatexExpr latex="Q_2" className="text-[13px]" /> must stay forward-active (<KatexExpr latex="V_{CB} \ge 0" className="text-[13px]" />).
              </p>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2">
                <h4 className="text-sm font-bold text-[#102a4c]">Exponential Collector Current</h4>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  Collector current grows exponentially with base-emitter voltage <KatexExpr latex="v_{BE}" className="text-[12.5px]" />. Here <KatexExpr latex="I_S" className="text-[12.5px]" /> is the saturation current and <KatexExpr latex="V_T \approx 25\text{ mV}" className="text-[12.5px]" /> is the thermal voltage at room temperature (300 K).
                </p>
                <div className="pt-1 flex justify-center">
                  <EqBox>
                    <KatexExpr latex="i_C = I_S e^{v_{BE}/V_T}" className="text-[14px] font-semibold" />
                  </EqBox>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2">
                <h4 className="text-sm font-bold text-[#102a4c]">Current Gain Ratios (<KatexExpr latex="\beta, \alpha" className="text-[13.5px]" />)</h4>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  A small base current <KatexExpr latex="i_B" className="text-[12.5px]" /> controls a much larger collector current through common-emitter gain <KatexExpr latex="\beta" className="text-[12.5px]" />. The common-base gain <KatexExpr latex="\alpha = \beta/(\beta+1)" className="text-[12.5px]" /> is very close to 1.
                </p>
                <div className="pt-1 flex justify-center">
                  <EqBox>
                    <KatexExpr latex="i_C = \beta i_B,\quad i_C = \alpha i_E" className="text-[13px] font-semibold" />
                  </EqBox>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2">
                <h4 className="text-sm font-bold text-[#102a4c]">Emitter Sum &amp; KCL</h4>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  Each emitter current equals the sum of its base and collector currents, and both emitter currents add together at node <KatexExpr latex="E" className="text-[12.5px]" /> to equal the constant tail current <KatexExpr latex="I_{EE}" className="text-[12.5px]" />.
                </p>
                <div className="pt-1 flex justify-center">
                  <EqBox>
                    <KatexExpr latex="i_{E1} + i_{E2} = I_{EE}" className="text-[14px] font-semibold" />
                  </EqBox>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 3: BJT OPERATION ==================== */}
      {activeTab === 'operation' && (
        <div className="space-y-5">
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
                BJT Differential Pair Operation
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Large-signal behavior from balanced bias through differential current steering and collector output voltage relationships.
              </p>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                <div className="max-w-5xl mx-auto">
                  <BjtDiffDerivationSvg step={1} />
                </div>
              </div>

              {/* Balanced Operation */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 space-y-3">
                <h4 className="text-base font-bold text-[#102a4c]">
                  1. Balanced Operation (<KatexExpr latex="v_{B1} = v_{B2} = V_{CM}" className="text-[14px]" />)
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  When both base terminals sit at the exact same voltage, the differential input is zero (<KatexExpr latex="v_{id} = v_{B1} - v_{B2} = 0" className="text-[13px]" />). Because <KatexExpr latex="Q_1" className="text-[13px]" /> and <KatexExpr latex="Q_2" className="text-[13px]" /> are matched and share the common emitter node <KatexExpr latex="E" className="text-[13px]" />, their base-emitter voltages are identical (<KatexExpr latex="V_{BE1} = V_{BE2} = V_{BE}" className="text-[13px]" />), splitting the tail current equally between both branches.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-center">
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <div className="text-[11px] font-semibold text-slate-500">Emitter Currents</div>
                    <KatexExpr latex="I_{E1} = I_{E2} = \frac{I_{EE}}{2}" className="text-[13px] font-semibold text-[#102a4c]" />
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <div className="text-[11px] font-semibold text-slate-500">Collector Currents</div>
                    <KatexExpr latex="I_{C1} = I_{C2} = \frac{\alpha I_{EE}}{2}" className="text-[13px] font-semibold text-[#102a4c]" />
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <div className="text-[11px] font-semibold text-slate-500">Common Emitter Node</div>
                    <KatexExpr latex="V_E = V_{CM} - V_{BE}" className="text-[13px] font-semibold text-[#102a4c]" />
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <div className="text-[11px] font-semibold text-slate-500">Differential Output</div>
                    <KatexExpr latex="V_{od} = V_{C2} - V_{C1} = 0" className="text-[13px] font-semibold text-emerald-800" />
                  </div>
                </div>
              </div>

              {/* Differential Input Operation */}
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-3">
                <h4 className="text-base font-bold text-[#102a4c]">
                  2. Differential Input Operation (<KatexExpr latex="v_{id} = v_{B1} - v_{B2} \neq 0" className="text-[14px]" />)
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Since both emitters share node <KatexExpr latex="E" className="text-[13px]" />, applying KVL around the base-emitter loop directly relates the input voltage difference to the two base-emitter voltages: <KatexExpr latex="v_{id} = v_{B1} - v_{B2} = v_{BE1} - v_{BE2}" className="text-[13px] font-semibold" />. Because the sum <KatexExpr latex="i_{E1} + i_{E2} = I_{EE}" className="text-[13px]" /> is fixed, raising one branch current forces the other branch current to drop by the exact same amount—a mechanism known as <strong>current steering</strong>.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-[13px]">
                  <div className="rounded-lg border border-indigo-200 bg-white p-3 space-y-1">
                    <div className="font-bold text-indigo-950">Case 1: <KatexExpr latex="v_{B1} > v_{B2}\;(v_{id} > 0)" className="text-[12.5px]" /></div>
                    <p className="text-slate-700"><KatexExpr latex="v_{BE1} > v_{BE2}" className="text-[12.5px]" />, so <KatexExpr latex="i_{C1}" className="text-[12.5px]" /> increases and <KatexExpr latex="i_{C2}" className="text-[12.5px]" /> decreases. More drop across <KatexExpr latex="R_{C1}" className="text-[12.5px]" /> lowers <KatexExpr latex="v_{C1}" className="text-[12.5px]" /> while <KatexExpr latex="v_{C2}" className="text-[12.5px]" /> rises (<KatexExpr latex="v_{od} = v_{C2} - v_{C1} > 0" className="text-[12.5px]" />).</p>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-white p-3 space-y-1">
                    <div className="font-bold text-emerald-950">Case 2: <KatexExpr latex="v_{B2} > v_{B1}\;(v_{id} < 0)" className="text-[12.5px]" /></div>
                    <p className="text-slate-700"><KatexExpr latex="v_{BE2} > v_{BE1}" className="text-[12.5px]" />, so <KatexExpr latex="i_{C2}" className="text-[12.5px]" /> increases and <KatexExpr latex="i_{C1}" className="text-[12.5px]" /> decreases. Thus <KatexExpr latex="v_{C2}" className="text-[12.5px]" /> falls while <KatexExpr latex="v_{C1}" className="text-[12.5px]" /> rises (<KatexExpr latex="v_{od} = v_{C2} - v_{C1} < 0" className="text-[12.5px]" />).</p>
                  </div>
                </div>
              </div>

              {/* Exponential Collector-Current Relationship & Distribution */}
              <DerivationBoard
                heading="3 & 4. Exponential Collector-Current Relationship & Current Distribution"
                subtitle="Symbols: IS = saturation current (matched for Q1, Q2), VT = thermal voltage (~25 mV at 300 K), α = β/(β + 1), IEE = tail current, vid = vB1 − vB2."
                steps={[
                  {
                    label: 'Write the exponential collector-current equation for each matched transistor.',
                    equation: <KatexExpr latex="i_{C1} = I_S e^{v_{BE1}/V_T}, \qquad i_{C2} = I_S e^{v_{BE2}/V_T}" className="text-[14.5px] sm:text-[15.5px] font-semibold" />,
                    supportNote: 'Both transistors share the same IS and VT because they are fabricated identically on the same die.',
                  },
                  {
                    label: 'Divide the two equations to eliminate IS.',
                    equation: <KatexExpr latex="\frac{i_{C1}}{i_{C2}} = e^{(v_{BE1} - v_{BE2})/V_T} = e^{v_{id}/V_T}" className="text-[14.5px] sm:text-[15.5px] font-semibold" />,
                    supportNote: 'Using vid = vBE1 − vBE2 directly links the current ratio to the applied differential input voltage.',
                  },
                  {
                    label: 'Apply the constant tail-current constraint to total collector current.',
                    equation: <KatexExpr latex="i_{C1} + i_{C2} = \alpha(i_{E1} + i_{E2}) = \alpha I_{EE}" className="text-[14.5px] sm:text-[15.5px] font-semibold" />,
                    supportNote: 'Total collector current remains fixed at αIEE for any differential input voltage.',
                  },
                  {
                    label: 'Solve simultaneously for the individual collector currents iC1 and iC2.',
                    equation: <KatexExpr latex="i_{C1} = \frac{\alpha I_{EE}}{1 + e^{-v_{id}/V_T}}, \qquad i_{C2} = \frac{\alpha I_{EE}}{1 + e^{+v_{id}/V_T}}" className="text-[14px] sm:text-[15px] font-semibold" />,
                    supportNote: 'Substituting iC2 = iC1·e^(−vid/VT) into iC1 + iC2 = αIEE isolates iC1, and similarly isolates iC2.',
                  },
                  {
                    label: 'Subtract iC2 from iC1 to find the collector-current difference.',
                    equation: <KatexExpr latex="i_{C1} - i_{C2} = \alpha I_{EE}\frac{e^{v_{id}/(2V_T)} - e^{-v_{id}/(2V_T)}}{e^{v_{id}/(2V_T)} + e^{-v_{id}/(2V_T)}} = \alpha I_{EE}\tanh\!\left(\frac{v_{id}}{2V_T}\right)" className="text-[13px] sm:text-[14px] font-semibold" />,
                    supportNote: 'Multiplying numerator and denominator by e^(−vid/(2VT)) yields the hyperbolic tangent (tanh) transfer law.',
                  },
                ]}
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr latex="i_{C1} - i_{C2} = \alpha I_{EE}\tanh\!\left(\frac{v_{id}}{2V_T}\right)" className="text-[15px] font-bold text-[#102a4c]" />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> For small inputs (<KatexExpr latex="|v_{id}| \ll 2V_T" className="text-[12.5px]" />), <KatexExpr latex="\tanh(x) \approx x" className="text-[12.5px]" /> so the pair acts linearly. When <KatexExpr latex="|v_{id}| \approx 4V_T \approx 100\text{ mV}" className="text-[12.5px]" />, roughly <strong>98% of <KatexExpr latex="I_{EE}" className="text-[12.5px]" /></strong> steers into one transistor while the other approaches cutoff.
                  </p>
                }
              />

              {/* Collector-Voltage Relationships */}
              <DerivationBoard
                heading="5. Collector-Voltage Relationships"
                subtitle="Converting collector-current distribution into single-ended and differential output voltages across matched RC resistors."
                steps={[
                  {
                    label: 'Apply KVL from +VCC through each collector resistor RC.',
                    equation: <KatexExpr latex="v_{C1} = V_{CC} - i_{C1}R_C, \qquad v_{C2} = V_{CC} - i_{C2}R_C" className="text-[14.5px] sm:text-[15.5px] font-semibold" />,
                    supportNote: 'Higher collector current produces a larger IR drop across RC, pulling that collector voltage downward.',
                  },
                  {
                    label: 'Take the difference vod = vC2 − vC1 to cancel VCC.',
                    equation: <KatexExpr latex="v_{od} = v_{C2} - v_{C1} = (i_{C1} - i_{C2})R_C" className="text-[14.5px] sm:text-[15.5px] font-semibold" />,
                    supportNote: 'At balance (iC1 = iC2), both collectors sit at VCC − (αIEE/2)RC and vod = 0.',
                  },
                  {
                    label: 'Substitute the tanh collector-current difference equation.',
                    equation: <KatexExpr latex="v_{od} = \alpha I_{EE} R_C \tanh\!\left(\frac{v_{id}}{2V_T}\right)" className="text-[14.5px] sm:text-[15.5px] font-semibold" />,
                    supportNote: 'For large |vid|, tanh(±∞) = ±1, clamping the differential output at ±αIEE·RC.',
                  },
                ]}
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr latex="v_{od} = \alpha I_{EE} R_C \tanh\!\left(\frac{v_{id}}{2V_T}\right)" className="text-[14.5px] sm:text-[15px] font-bold text-[#102a4c]" />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Collector swing limits:</strong> During full steering, the conducting transistor&apos;s collector falls to <KatexExpr latex="V_{CC} - \alpha I_{EE} R_C" className="text-[12.5px]" /> while the OFF transistor&apos;s collector rises to <KatexExpr latex="V_{CC}" className="text-[12.5px]" />. Keeping the conducting device forward-active requires <KatexExpr latex="v_C \ge v_B" className="text-[12.5px]" />.
                  </p>
                }
              />
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 4: SMALL-SIGNAL ANALYSIS ==================== */}
      {activeTab === 'analysis' && (
        <div className="space-y-5">
          {/* Symbols reference */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-5 py-3 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
            <strong className="text-[#102a4c]">Symbols used in this tab:</strong>{' '}
            <KatexExpr latex="I_C = \alpha I_{EE}/2" className="text-[12.5px]" /> (DC collector current),{' '}
            <KatexExpr latex="I_E = I_{EE}/2" className="text-[12.5px]" /> (DC emitter current),{' '}
            <KatexExpr latex="V_T \approx 25\text{ mV}" className="text-[12.5px]" /> (thermal voltage),{' '}
            <KatexExpr latex="\beta, \alpha" className="text-[12.5px]" /> (current gains),{' '}
            <KatexExpr latex="R_C" className="text-[12.5px]" /> (collector load),{' '}
            <KatexExpr latex="r_o" className="text-[12.5px]" /> (output resistance),{' '}
            <KatexExpr latex="R_E" className="text-[12.5px]" /> (emitter degeneration resistor), and{' '}
            <KatexExpr latex="R_{EE}" className="text-[12.5px]" /> (tail source output resistance).
          </div>

          {/* 1–3. Transconductance, re, and rπ */}
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
                Small-Signal Transistor Parameters (<KatexExpr latex="g_m,\; r_e,\; r_\pi" className="text-[16px]" />)
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Linearized around the balanced quiescent point (<KatexExpr latex="I_{E1} = I_{E2} = I_{EE}/2" className="text-[13px]" />, <KatexExpr latex="I_{C1} = I_{C2} = \alpha I_{EE}/2" className="text-[13px]" />) for small differential signals (<KatexExpr latex="|v_{id}| \ll 2V_T" className="text-[13px]" />).
              </p>
            </div>
            <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-2.5">
                <h4 className="text-sm font-bold text-[#102a4c]">1. Transconductance (<KatexExpr latex="g_m" className="text-[13.5px]" />)</h4>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  Measures how strongly a small change in base-emitter voltage changes collector current. Differentiate <KatexExpr latex="i_C = I_S e^{v_{BE}/V_T}" className="text-[12.5px]" /> at the DC bias point:
                </p>
                <div className="space-y-1 text-center">
                  <KatexExpr latex="g_m = \left.\frac{di_C}{dv_{BE}}\right|_{Q} = \frac{I_S}{V_T}e^{V_{BE}/V_T} = \frac{I_C}{V_T}" className="text-[12.5px]" />
                </div>
                <div className="flex justify-center pt-1">
                  <EqBox variant="final">
                    <KatexExpr latex="g_m = \frac{I_C}{V_T} = \frac{\alpha I_{EE}}{2V_T}" className="text-[13.5px] font-bold text-[#102a4c]" />
                  </EqBox>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-2.5">
                <h4 className="text-sm font-bold text-[#102a4c]">2. Emitter Resistance (<KatexExpr latex="r_e" className="text-[13.5px]" />)</h4>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  The small-signal resistance seen looking into the emitter terminal. Derived from <KatexExpr latex="i_e = i_c / \alpha = (g_m / \alpha)v_{be}" className="text-[12.5px]" />:
                </p>
                <div className="space-y-1 text-center">
                  <KatexExpr latex="r_e = \frac{v_{be}}{i_e} = \frac{\alpha}{g_m} = \frac{\alpha V_T}{I_C}" className="text-[12.5px]" />
                </div>
                <div className="flex justify-center pt-1">
                  <EqBox variant="final">
                    <KatexExpr latex="r_e = \frac{V_T}{I_E} = \frac{2V_T}{I_{EE}}" className="text-[13.5px] font-bold text-[#102a4c]" />
                  </EqBox>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-2.5">
                <h4 className="text-sm font-bold text-[#102a4c]">3. Hybrid-<KatexExpr latex="\pi" className="text-[13.5px]" /> Input Resistance (<KatexExpr latex="r_\pi" className="text-[13.5px]" />)</h4>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  The small-signal resistance seen looking into the base terminal. Using <KatexExpr latex="i_b = i_c / \beta = (g_m / \beta)v_{be}" className="text-[12.5px]" /> and <KatexExpr latex="i_e = (\beta+1)i_b" className="text-[12.5px]" />:
                </p>
                <div className="space-y-1 text-center">
                  <KatexExpr latex="r_\pi = \frac{v_{be}}{i_b} = \frac{\beta}{g_m}" className="text-[12.5px]" />
                </div>
                <div className="flex justify-center pt-1">
                  <EqBox variant="final">
                    <KatexExpr latex="r_\pi = \frac{\beta}{g_m} = (\beta + 1)r_e" className="text-[13.5px] font-bold text-[#102a4c]" />
                  </EqBox>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Differential Voltage Gain */}
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
                4. Differential Voltage Gain (<KatexExpr latex="A_d" className="text-[16px]" />)
              </h3>
            </div>
            <div className="p-5 sm:p-6 space-y-5">
              {/* Basic BJT Differential Amplifier Circuit (source for the equivalent circuit) */}
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs font-mono font-bold text-[#102a4c] uppercase tracking-wide">
                  Basic BJT Differential Amplifier Circuit (Before AC Small-Signal Conversion)
                </div>
                <div className="p-3 sm:p-4">
                  <div className="max-w-4xl mx-auto">
                    <BjtDiffSchematicSvg activeBlock={null} />
                  </div>
                </div>
              </div>

              {/* Visual 3-panel transformation bridge */}
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5 sm:p-4 text-xs sm:text-[13px] text-slate-700 space-y-3">
                <div className="font-mono font-bold text-indigo-950 uppercase tracking-wide text-[11px]">
                  ↓ How the Small-Signal Hybrid-π Equivalent Circuit Is Derived (3 Key Replacements)
                </div>

                <div className="rounded-lg bg-white border border-indigo-100 p-2.5 sm:p-3">
                  <svg
                    viewBox="0 0 820 156"
                    className="w-full h-auto block"
                    role="img"
                    aria-label="Three visual steps converting the basic BJT differential pair to its small-signal Hybrid-pi equivalent circuit: replacing each BJT with r_pi and gm vbe, shorting +VCC to AC ground so RC connects to 0 V, and grounding Node E because ie1 + ie2 = 0"
                  >
                    {/* PANEL 1: Replace each BJT */}
                    <rect x="12" y="8" width="332" height="142" rx="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" />
                    <text x="178" y="26" textAnchor="middle" fill="#102a4c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      1. REPLACE EACH BJT (Q1, Q2)
                    </text>

                    {/* Left NPN BJT */}
                    <text x="27" y="86" textAnchor="end" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">B</text>
                    <line x1="31" y1="82" x2="62" y2="82" stroke="#4f46e5" strokeWidth="2.1" />
                    <circle cx="74" cy="82" r="19" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
                    <line x1="62" y1="70" x2="62" y2="94" stroke="#1e293b" strokeWidth="3" />
                    <line x1="62" y1="75" x2="88" y2="63" stroke="#1e293b" strokeWidth="2" />
                    <line x1="88" y1="63" x2="88" y2="48" stroke="#0f172a" strokeWidth="2" />
                    <text x="88" y="42" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C</text>
                    <line x1="62" y1="89" x2="88" y2="101" stroke="#1e293b" strokeWidth="2" />
                    <polygon points="87,100 79,101 82,94" fill="#1e293b" />
                    <line x1="88" y1="101" x2="88" y2="122" stroke="#0f172a" strokeWidth="2" />
                    <text x="88" y="136" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">E</text>

                    {/* Arrow */}
                    <text x="119" y="87" textAnchor="middle" fill="#4f46e5" fontSize="18" fontWeight="700" fontFamily="IBM Plex Mono, monospace">→</text>

                    {/* Right Hybrid-pi */}
                    <text x="148" y="59" textAnchor="end" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">B</text>
                    <circle cx="154" cy="55" r="3" fill="#4f46e5" />
                    <line x1="154" y1="55" x2="188" y2="55" stroke="#4f46e5" strokeWidth="2" />
                    <line x1="188" y1="55" x2="188" y2="68" stroke="#0f172a" strokeWidth="1.9" />
                    <rect x="180" y="68" width="16" height="34" rx="2.5" fill="#ffffff" stroke="#d97706" strokeWidth="1.9" />
                    <text x="202" y="82" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('rπ', 10)}
                    </text>
                    <text x="202" y="95" fill="#4338ca" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('+vbe−', 8.8)}
                    </text>
                    <line x1="188" y1="102" x2="188" y2="124" stroke="#0f172a" strokeWidth="1.9" />

                    {/* Dependent current source gm*vbe */}
                    <text x="266" y="45" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C</text>
                    <circle cx="266" cy="55" r="3" fill="#059669" />
                    <line x1="266" y1="55" x2="266" y2="68" stroke="#0f172a" strokeWidth="1.9" />
                    <polygon points="266,68 282,85 266,102 250,85" fill="#fffbeb" stroke="#d97706" strokeWidth="1.9" />
                    <line x1="266" y1="76" x2="266" y2="91" stroke="#b45309" strokeWidth="1.7" />
                    <polygon points="266,95 262,88 270,88" fill="#b45309" />
                    <text x="288" y="89" fill="#b45309" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('gm·vbe', 9.2)}
                    </text>
                    <line x1="266" y1="102" x2="266" y2="124" stroke="#0f172a" strokeWidth="1.9" />

                    {/* Common Emitter E bar */}
                    <line x1="188" y1="124" x2="266" y2="124" stroke="#d97706" strokeWidth="2.2" />
                    <circle cx="188" cy="124" r="2.8" fill="#d97706" />
                    <circle cx="266" cy="124" r="2.8" fill="#d97706" />
                    <text x="227" y="139" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">E</text>

                    {/* PANEL 2: Short +VCC to AC Ground */}
                    <rect x="358" y="8" width="210" height="142" rx="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" />
                    <text x="463" y="26" textAnchor="middle" fill="#102a4c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      2. SHORT +VCC TO 0 V
                    </text>

                    {/* Left: +VCC -> RC -> C */}
                    <line x1="378" y1="48" x2="424" y2="48" stroke="#b91c1c" strokeWidth="2.4" />
                    <text x="401" y="42" textAnchor="middle" fill="#b91c1c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      +{renderSvgNotation('VCC', 9.5)}
                    </text>
                    <line x1="401" y1="48" x2="401" y2="62" stroke="#0f172a" strokeWidth="1.9" />
                    <rect x="393" y="62" width="16" height="30" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
                    <text x="415" y="80" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('RC', 9.5)}
                    </text>
                    <line x1="401" y1="92" x2="401" y2="108" stroke="#0f172a" strokeWidth="1.9" />
                    <circle cx="401" cy="108" r="3" fill="#059669" />
                    <text x="401" y="124" textAnchor="middle" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C</text>

                    {/* Arrow */}
                    <text x="458" y="84" textAnchor="middle" fill="#4f46e5" fontSize="18" fontWeight="700" fontFamily="IBM Plex Mono, monospace">→</text>

                    {/* Right: C -> RC -> AC GND */}
                    <text x="506" y="42" textAnchor="middle" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C</text>
                    <circle cx="506" cy="49" r="3" fill="#059669" />
                    <line x1="506" y1="49" x2="506" y2="62" stroke="#0f172a" strokeWidth="1.9" />
                    <rect x="498" y="62" width="16" height="30" rx="2.5" fill="#ffffff" stroke="#059669" strokeWidth="1.9" />
                    <text x="520" y="80" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('RC', 9.5)}
                    </text>
                    <line x1="506" y1="92" x2="506" y2="112" stroke="#0f172a" strokeWidth="1.9" />
                    <line x1="488" y1="112" x2="524" y2="112" stroke="#0f172a" strokeWidth="2.2" />
                    <line x1="494" y1="117" x2="518" y2="117" stroke="#0f172a" strokeWidth="1.8" />
                    <line x1="500" y1="122" x2="512" y2="122" stroke="#0f172a" strokeWidth="1.4" />
                    <text x="506" y="139" textAnchor="middle" fill="#475569" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      AC GND (0 V)
                    </text>

                    {/* PANEL 3: Why Node E = 0 V (Virtual AC Ground) */}
                    <rect x="582" y="8" width="226" height="142" rx="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" />
                    <text x="695" y="26" textAnchor="middle" fill="#102a4c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      3. WHY NODE E = 0 V (AC)
                    </text>

                    {/* Q1 pushes +i DOWN into Node E */}
                    <text x="633" y="45" textAnchor="middle" fill="#4338ca" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('Q1: +i', 9.2)}
                    </text>
                    <line x1="633" y1="49" x2="633" y2="70" stroke="#4f46e5" strokeWidth="2.2" />
                    <polygon points="633,73 629,65 637,65" fill="#4f46e5" />

                    {/* Horizontal arrow showing +i flowing straight across Node E to Q2 */}
                    <line x1="633" y1="74" x2="757" y2="74" stroke="#d97706" strokeWidth="2.4" />
                    <polygon points="700,74 692,70 692,78" fill="#d97706" />
                    <text x="695" y="65" textAnchor="middle" fill="#92400e" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      Node E
                    </text>

                    {/* Q2 draws that same i (its current drops by i) */}
                    <text x="757" y="45" textAnchor="middle" fill="#047857" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('Q2: −i', 9.2)}
                    </text>
                    <line x1="757" y1="74" x2="757" y2="53" stroke="#059669" strokeWidth="2.2" />
                    <polygon points="757,49 753,57 761,57" fill="#059669" />

                    <circle cx="633" cy="74" r="3" fill="#4f46e5" />
                    <circle cx="695" cy="74" r="3.4" fill="#d97706" />
                    <circle cx="757" cy="74" r="3" fill="#059669" />

                    {/* Fixed DC tail below: 0 AC current */}
                    <line x1="695" y1="74" x2="695" y2="96" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 2" />
                    <text x="695" y="109" textAnchor="middle" fill="#64748b" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      ↓ 0 AC current into fixed {renderSvgNotation('IEE', 8.8)}
                    </text>
                    <text x="695" y="127" textAnchor="middle" fill="#92400e" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('ve = 0 V', 9.2)} (constant voltage)
                    </text>
                    <text x="695" y="140" textAnchor="middle" fill="#64748b" fontSize="8.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                      Called &ldquo;Virtual AC Ground&rdquo;
                    </text>
                  </svg>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs leading-snug">
                  <div className="rounded-md bg-white border border-indigo-100 px-2.5 py-2">
                    <strong className="text-[#102a4c]">1. Supplies:</strong> Short <KatexExpr latex="+V_{CC}, -V_{EE}" className="text-[11.5px]" /> to AC ground (<KatexExpr latex="0\text{ V}" className="text-[11.5px]" />).
                  </div>
                  <div className="rounded-md bg-white border border-indigo-100 px-2.5 py-2">
                    <strong className="text-[#102a4c]">2. Tail Source:</strong> Replace ideal <KatexExpr latex="I_{EE}" className="text-[11.5px]" /> with an open circuit.
                  </div>
                  <div className="rounded-md bg-white border border-indigo-100 px-2.5 py-2">
                    <strong className="text-[#102a4c]">3. Transistors:</strong> Replace <KatexExpr latex="Q_1, Q_2" className="text-[11.5px]" /> with <KatexExpr latex="r_\pi" className="text-[11.5px]" /> and <KatexExpr latex="g_m v_{be}" className="text-[11.5px]" />.
                  </div>
                  <div className="rounded-md bg-white border border-indigo-100 px-2.5 py-2">
                    <strong className="text-[#102a4c]">4. Inputs:</strong> Apply <KatexExpr latex="+v_{id}/2" className="text-[11.5px]" /> at <KatexExpr latex="B_1" className="text-[11.5px]" /> and <KatexExpr latex="-v_{id}/2" className="text-[11.5px]" /> at <KatexExpr latex="B_2" className="text-[11.5px]" />.
                  </div>
                  <div className="rounded-md bg-white border border-indigo-100 px-2.5 py-2">
                    <strong className="text-[#102a4c]">5. Node E:</strong> <KatexExpr latex="i_{e1}+i_{e2}=0 \Rightarrow v_e=0" className="text-[11px]" /> (virtual ground).
                  </div>
                </div>
              </div>

              {/* Derived Small-Signal Hybrid-pi Equivalent Circuit */}
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs font-mono font-bold text-[#102a4c] uppercase tracking-wide">
                  Derived Small-Signal Hybrid-π Equivalent Circuit
                </div>
                <div className="p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <BjtDiffDerivationSvg step={2} />
                  </div>
                </div>
              </div>

              <DerivationBoard
                heading="Small-Signal Differential Voltage Gain (RE = 0)"
                subtitle="Node E remains at virtual AC ground (ve = 0) under pure differential excitation (+vid/2 and −vid/2)."
                steps={[
                  {
                    label: 'Write the small-signal base-emitter voltages.',
                    equation: <KatexExpr latex="v_{be1} = +\frac{v_{id}}{2}, \qquad v_{be2} = -\frac{v_{id}}{2}" className="text-[14.5px] sm:text-[15.5px] font-semibold" />,
                    supportNote: 'Equal and opposite input swings split cleanly across Q1 and Q2 because ve = 0.',
                  },
                  {
                    label: 'Convert base-emitter voltages into collector current changes using gm.',
                    equation: <KatexExpr latex="i_{c1} = +g_m\frac{v_{id}}{2}, \qquad i_{c2} = -g_m\frac{v_{id}}{2}" className="text-[14.5px] sm:text-[15.5px] font-semibold" />,
                    supportNote: 'Note that ic1 + ic2 = 0, so the tail current remains undisturbed.',
                  },
                  {
                    label: 'Find the collector output voltages across RC.',
                    equation: <KatexExpr latex="v_{c1} = -i_{c1}R_C = -\frac{1}{2}g_m R_C v_{id}, \qquad v_{c2} = -i_{c2}R_C = +\frac{1}{2}g_m R_C v_{id}" className="text-[13.5px] sm:text-[14.5px] font-semibold" />,
                    supportNote: 'Each collector voltage swings opposite to its collector current change.',
                  },
                  {
                    label: 'Compute differential gain Ad = (vc2 − vc1) / vid.',
                    equation: <KatexExpr latex="A_d = \frac{v_{od}}{v_{id}} = \frac{v_{c2} - v_{c1}}{v_{id}} = g_m R_C" className="text-[15px] sm:text-[16px] font-semibold" />,
                    supportNote: 'Including finite transistor output resistance ro replaces RC with RC ∥ ro.',
                  },
                ]}
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr latex="A_d = g_m(R_C \parallel r_o) \qquad \Big[\text{single-ended: } A_{d(\text{SE})} = \pm\frac{1}{2}g_m(R_C \parallel r_o)\Big]" className="text-[13px] sm:text-[14px] font-bold text-[#102a4c]" />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    Because <KatexExpr latex="g_m = I_C / V_T" className="text-[12.5px]" />, BJT differential pairs achieve significantly higher voltage gain than MOS pairs at the same tail current.
                  </p>
                }
              />
            </div>
          </section>

          {/* 5 & 6. Common-Mode Gain & CMRR */}
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
                5 &amp; 6. Common-Mode Gain (<KatexExpr latex="A_{cm}" className="text-[16px]" />) and CMRR
              </h3>
            </div>
            <div className="p-5 sm:p-6 space-y-5">
              <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                <div className="max-w-5xl mx-auto">
                  <BjtDiffDerivationSvg step={3} />
                </div>
              </div>

              <div className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-2">
                <p>
                  <strong className="text-indigo-900">Differential-mode half-circuit:</strong> Node <KatexExpr latex="E" className="text-[13px]" /> acts as virtual AC ground (<KatexExpr latex="v_e = 0" className="text-[13px]" />). Input <KatexExpr latex="v_{id}/2" className="text-[13px]" /> drives <KatexExpr latex="r_\pi" className="text-[13px]" />, producing <KatexExpr latex="g_m v_{be1}" className="text-[13px]" /> into collector load <KatexExpr latex="R_C \parallel r_o" className="text-[13px]" />.
                </p>
                <p>
                  <strong className="text-rose-900">Common-mode half-circuit:</strong> Both bases receive <KatexExpr latex="v_{cm}" className="text-[13px]" />, so the tail resistance splits symmetrically into <KatexExpr latex="2R_{EE}" className="text-[13px]" /> in each emitter branch. This large emitter resistance opposes common-mode current changes and strongly suppresses common-mode output voltage.
                </p>
              </div>

              <DerivationBoard
                heading="Common-Mode Gain & Common-Mode Rejection Ratio"
                subtitle="Splitting REE = (2REE) ∥ (2REE) yields one emitter-degenerated common-mode half-circuit."
                steps={[
                  {
                    label: 'Write the small-signal emitter current in the common-mode half-circuit.',
                    equation: <KatexExpr latex="i_{e(cm)} = \frac{v_{cm}}{r_e + R_E + 2R_{EE}}" className="text-[14.5px] sm:text-[15.5px] font-semibold" />,
                    supportNote: 'The common-mode voltage divides across re, any emitter resistor RE, and the split tail resistance 2REE.',
                  },
                  {
                    label: 'Find the single-ended common-mode output voltage and gain.',
                    equation: <KatexExpr latex="A_{cm(\text{SE})} = \frac{-\alpha i_{e(cm)} R_C}{v_{cm}} = -\frac{\alpha R_C}{r_e + R_E + 2R_{EE}}" className="text-[14px] sm:text-[15px] font-semibold" />,
                    supportNote: 'For an ideal matched pair with balanced output, vc2 − vc1 = 0 so Acm(bal) = 0.',
                  },
                  {
                    label: 'Define CMRR as the ratio of differential gain magnitude to common-mode gain magnitude.',
                    equation: <KatexExpr latex="\mathrm{CMRR} = \left|\frac{A_d}{A_{cm}}\right|, \qquad \mathrm{CMRR}_{\text{dB}} = 20\log_{10}(\mathrm{CMRR})" className="text-[14px] sm:text-[15px] font-semibold" />,
                    supportNote: 'For single-ended output: CMRR(SE) ≈ (r_e + R_E + 2R_EE) / [2(r_e + R_E)] ≈ 1/2 + R_EE / (r_e + R_E).',
                  },
                ]}
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr latex="A_{cm(\text{SE})} = -\frac{\alpha R_C}{r_e + R_E + 2R_{EE}}, \qquad \mathrm{CMRR} = \frac{|A_d|}{|A_{cm}|}" className="text-[13px] sm:text-[14px] font-bold text-[#102a4c]" />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    Increasing tail resistance <KatexExpr latex="R_{EE}" className="text-[12.5px]" /> directly reduces <KatexExpr latex="A_{cm(\text{SE})}" className="text-[12.5px]" /> and increases <KatexExpr latex="\mathrm{CMRR}" className="text-[12.5px]" />, enabling strong rejection of power-supply hum and temperature drift.
                  </p>
                }
              />
            </div>
          </section>

          {/* 7 & 8. Emitter Degeneration & Differential Input Resistance */}
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
                7 &amp; 8. Emitter Degeneration (<KatexExpr latex="R_E" className="text-[16px]" />) and Differential Input Resistance (<KatexExpr latex="R_{id}" className="text-[16px]" />)
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Adding one resistor <KatexExpr latex="R_E" className="text-[13px]" /> in series with each emitter provides local negative feedback—widening linear input range and increasing <KatexExpr latex="R_{id}" className="text-[13px]" /> in exchange for lower gain.
              </p>
            </div>
            <div className="p-5 sm:p-6 space-y-5">
              {/* Corrected Emitter Degeneration Diagram (preserved verbatim) */}
              <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                <div className="max-w-5xl mx-auto">
                  <BjtDiffDerivationSvg step={4} />
                </div>
              </div>

              <DerivationBoard
                heading="Emitter Degeneration & Differential Input Resistance"
                subtitle="Node E remains at virtual AC ground (ve = 0), so each emitter sees total resistance (re + RE)."
                steps={[
                  {
                    label: 'Write the differential input voltage across both emitter branches.',
                    equation: <KatexExpr latex="v_{id} = 2i_{e1}(r_e + R_E)" className="text-[15px] font-semibold" />,
                    supportNote: 'Since ie2 = −ie1, the voltage across both base-emitter junctions plus both RE resistors adds symmetrically.',
                  },
                  {
                    label: 'Substitute ie1 = (β + 1)ib1 to obtain differential input resistance Rid.',
                    equation: <KatexExpr latex="R_{id} = \frac{v_{id}}{i_{b1}} = 2(\beta + 1)(r_e + R_E)" className="text-[14.5px] sm:text-[15.5px] font-semibold" />,
                    supportNote: 'Without emitter resistors (RE = 0), this reduces to Rid = 2(β + 1)re = 2rπ.',
                  },
                  {
                    label: 'Compute the degenerated differential voltage gain (with ic1 = α·ie1, ic2 = −α·ie1).',
                    equation: <KatexExpr latex="A_d = \frac{v_{od}}{v_{id}} = \frac{2\alpha i_{e1} R_C}{2i_{e1}(r_e + R_E)} = \frac{\alpha R_C}{r_e + R_E}" className="text-[14px] sm:text-[15px] font-semibold" />,
                    supportNote: 'The common factor 2ie1 cancels. When RE ≫ re, Ad ≈ αRC / RE becomes nearly independent of bias current and temperature.',
                  },
                ]}
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr latex="A_d = \frac{\alpha R_C}{r_e + R_E}, \qquad R_{id} = 2(\beta + 1)(r_e + R_E)" className="text-[13.5px] sm:text-[14.5px] font-bold text-[#102a4c]" />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Trade-off:</strong> Adding equal emitter resistors <KatexExpr latex="R_E" className="text-[12.5px]" /> reduces voltage gain by the factor <KatexExpr latex="1 + g_m R_E" className="text-[12.5px]" />, but multiplies <KatexExpr latex="R_{id}" className="text-[12.5px]" /> and extends the linear input voltage range by the same factor. Note also that the common-mode input resistance is much higher: <KatexExpr latex="R_{icm} \approx (\beta + 1)(r_e + R_E + 2R_{EE})" className="text-[12.5px]" />.
                  </p>
                }
              />
            </div>
          </section>

          {/* Important Equations Summary */}
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-lg sm:text-xl font-bold text-[#102a4c] inline-flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                Important Equations Summary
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
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                  <div className="text-[11px] font-semibold text-slate-600">Small-Signal <KatexExpr latex="r_e" className="text-[10.5px]" /> &amp; <KatexExpr latex="r_\pi" className="text-[10.5px]" /></div>
                  <KatexExpr latex="r_e = \frac{V_T}{I_E},\; r_\pi = \frac{\beta}{g_m}" className="text-[13px] font-bold text-[#102a4c]" />
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-3 space-y-1">
                  <div className="text-[11px] font-semibold text-indigo-900">Differential Gain (<KatexExpr latex="R_E = 0" className="text-[10.5px]" />)</div>
                  <KatexExpr latex="A_d = g_m(R_C \parallel r_o)" className="text-[14px] font-bold text-indigo-950" />
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-3 space-y-1">
                  <div className="text-[11px] font-semibold text-indigo-900">Diff Gain with <KatexExpr latex="R_E" className="text-[10.5px]" /></div>
                  <KatexExpr latex="A_d = \frac{\alpha R_C}{r_e + R_E}" className="text-[14px] font-bold text-indigo-950" />
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-3 space-y-1">
                  <div className="text-[11px] font-semibold text-amber-900">Diff Input Resistance</div>
                  <KatexExpr latex="R_{id} = 2(\beta + 1)(r_e + R_E)" className="text-[13.5px] font-bold text-amber-950" />
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-3 space-y-1">
                  <div className="text-[11px] font-semibold text-amber-900">CM Input Resistance</div>
                  <KatexExpr latex="R_{icm} \approx (\beta + 1)(r_e + R_E + 2R_{EE})" className="text-[12.5px] font-bold text-amber-950" />
                </div>
                <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3 space-y-1">
                  <div className="text-[11px] font-semibold text-rose-900">Common-Mode Gain</div>
                  <KatexExpr latex="A_{cm(\text{SE})} = -\frac{\alpha R_C}{r_e + R_E + 2R_{EE}}" className="text-[13px] font-bold text-rose-950" />
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 space-y-1">
                  <div className="text-[11px] font-semibold text-emerald-900">CMRR</div>
                  <KatexExpr latex="\mathrm{CMRR} = \frac{|A_d|}{|A_{cm}|}" className="text-[14px] font-bold text-emerald-950" />
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
