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

interface Topic9MosDiffPairProps {
  onAskTutor: (prompt: string) => void;
}

type MosDiffBlockId = 'pair' | 'tail' | 'loads' | 'nodeS';
type MosDiffStep = 1 | 2 | 3 | 4;

interface BlockSpec {
  id: MosDiffBlockId;
  tabLabel: string;
  title: string;
  dcRole: string[];
  signalRole: string[];
  keyEquation: string;
}

const MOS_DIFF_BLOCKS: BlockSpec[] = [
  {
    id: 'pair',
    tabLabel: 'M1 & M2 · Matched Pair',
    title: 'Matched NMOS Transistors M1 and M2',
    dcRole: [
      'Fabricated side-by-side on the same silicon IC with identical `W/L`, `Vth`, and `kn\'` so their characteristics track over temperature.',
      'At balanced input (`vG1 = vG2`), tail current splits equally: `ID1 = ID2 = ISS / 2`, with `VGS1 = VGS2 = Vth + VOV`.',
    ],
    signalRole: [
      'Any differential voltage `vid = vG1 − vG2` makes one `VGS` larger and the other smaller, steering tail current toward the higher-gate MOSFET.',
      'Must stay in **saturation** (`VDS ≥ VOV`) for clean linear amplification.',
    ],
    keyEquation: 'ID1 = ID2 = ISS / 2   (at vid = 0)   |   VGS1 − VGS2 = vid',
  },
  {
    id: 'tail',
    tabLabel: 'ISS · Tail Source',
    title: 'Constant Tail Current Source ISS',
    dcRole: [
      'Forces the sum of both drain currents to remain strictly constant: **`iD1 + iD2 = ISS`**.',
      'Requires a minimum compliance voltage `VCS` above `−VSS`, which sets the lower common-mode input limit `VCM(min)`.',
    ],
    signalRole: [
      'Blocks common-mode current changes: when both gates rise together by `VCM`, `ISS` refuses to increase total current, keeping `iD1 = iD2 = ISS / 2`.',
      'Eliminates the need for bulky bypass capacitors (`CE` / `CS`) inside integrated circuits!',
    ],
    keyEquation: 'iD1 + iD2 = ISS   (KCL at Common Source Node S)',
  },
  {
    id: 'loads',
    tabLabel: 'RD · Drain Loads',
    title: 'Matched Drain Load Resistors RD',
    dcRole: [
      'Converts balanced currents `ISS / 2` into equal quiescent drain voltages `VD1 = VD2 = VDD − (ISS/2)·RD`.',
      'Limits the upper common-mode voltage `VCM(max) = VD + Vth` before `M1, M2` enter the triode region.',
    ],
    signalRole: [
      'Converts opposite current swings (`+Δi` in `M1`, `−Δi` in `M2`) into opposite voltage swings at `vD1` and `vD2`.',
      'Differential output `vod = vD2 − vD1 = (iD1 − iD2) · RD` cancels any common-mode shift.',
    ],
    keyEquation: 'vD1 = VDD − iD1·RD   |   vD2 = VDD − iD2·RD   |   vod = vD2 − vD1',
  },
  {
    id: 'nodeS',
    tabLabel: 'Node S · Common Source',
    title: 'Shared Common-Source Node S (vS)',
    dcRole: [
      'Hovers one `VGS` below the input gate voltage: at balanced common-mode input, **`vS = VCM − VGS`**.',
      'Tracks common-mode input shifts `1 : 1`, keeping `VGS1 = VGS2` unchanged.',
    ],
    signalRole: [
      'For **common-mode signals** (`vG1 = vG2 = vCM`), Node S moves up and down together with the gates.',
      'For **pure differential signals** (`vG1 = +vid/2`, `vG2 = −vid/2`), Node S stays completely stationary (a **virtual AC ground**, explored in Small-Signal Operation of the MOS Differential Pair!).',
    ],
    keyEquation: 'vS = VCM − VGS   (Common-Mode Tracking)',
  },
];

interface DerivStepInfo {
  step: MosDiffStep;
  shortTitle: string;
  heading: string;
  bullets: string[];
}

const MOS_DIFF_STEPS: DerivStepInfo[] = [
  {
    step: 1,
    shortTitle: '1. Balanced DC (vid = 0)',
    heading: 'Zero Differential Input: Perfect 50 / 50 Symmetry',
    bullets: [
      'Connect both gates to ground (`vG1 = vG2 = 0 V`). By symmetry, `M1` and `M2` share the tail current equally: **`ID1 = ID2 = ISS / 2`**.',
      'Both transistors have identical `VGS = Vth + VOV`, placing the common source node at `vS = −VGS`.',
      'Both drains sit at the exact same voltage `VD1 = VD2 = VDD − (ISS/2)RD`, so differential output **`vod = vD2 − vD1 = 0 V`**.',
    ],
  },
  {
    step: 2,
    shortTitle: '2. Common-Mode (VCM)',
    heading: 'Both Gates Move Together: Common-Mode Rejection',
    bullets: [
      'Apply an identical voltage to both gates (`vG1 = vG2 = VCM`, e.g., power-line hum or DC shift).',
      'Because `ISS` keeps total current constant, source node `vS` simply follows the gates (`vS = VCM − VGS`), leaving `ID1 = ID2 = ISS / 2` unchanged!',
      'Therefore `vD1` and `vD2` do not move, and **`vod = 0 V`**—provided `VCM` stays inside `[VCM(min), VCM(max)]`.',
    ],
  },
  {
    step: 3,
    shortTitle: '3. Differential (vid > 0)',
    heading: 'Unequal Gate Voltages: Smooth Current Steering',
    bullets: [
      'Apply `vG1 > vG2` (`vid = vG1 − vG2 > 0`). Now `VGS1 > VGS2`, so `M1` pulls **more** of `ISS` (`iD1 = ISS/2 + Δi`) while `M2` gets **less** (`iD2 = ISS/2 − Δi`).',
      'Because `iD1` rises, `vD1 = VDD − iD1·RD` drops; because `iD2` falls, `vD2 = VDD − iD2·RD` rises.',
      'The differential output **`vod = vD2 − vD1 = (iD1 − iD2)·RD`** swings strongly positive!',
    ],
  },
  {
    step: 4,
    shortTitle: '4. Full Steer & Equations',
    heading: 'Full Current Switching Limit (|vid| = √2 · VOV) & Exact Equations',
    bullets: [
      'As `vid` grows, `M2` eventually loses all current (`iD2 = 0`, `VGS2 = Vth`) while `M1` carries **100% of `ISS`** (`iD1 = ISS`).',
      'Because `ID ∝ VOV²`, doubling `M1`’s current from `ISS/2` to `ISS` requires increasing its overdrive by `√2` → **`vid(max) = √2 · VOV`**!',
      'All exact large-signal and common-mode range equations are listed below (symbolic only).',
    ],
  },
];

/* ============================================================================
 * STEP 01: FULL-WIDTH PROJECTOR-CLEAR MOS DIFFERENTIAL PAIR SCHEMATIC SVG
 * ==========================================================================*/
const MosDiffSchematicSvg: React.FC<{ activeBlock: MosDiffBlockId }> = ({
  activeBlock,
}) => {
  const isPair = activeBlock === 'pair';
  const isTail = activeBlock === 'tail';
  const isLoads = activeBlock === 'loads';
  const isNodeS = activeBlock === 'nodeS';

  return (
    <svg
      viewBox="0 0 820 336"
      className="w-full h-auto block"
      role="img"
      aria-label="Symmetric MOS Differential Pair schematic with matched NMOS transistors M1 and M2, matched drain resistors RD, common source node S, and tail current source ISS"
    >
      {/* Interactive Highlight Frames */}
      {isLoads && (
        <rect
          x="212"
          y="36"
          width="396"
          height="84"
          rx="12"
          fill="#ecfdf5"
          stroke="#059669"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isPair && (
        <rect
          x="182"
          y="124"
          width="456"
          height="94"
          rx="12"
          fill="#eef2ff"
          stroke="#4f46e5"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isNodeS && (
        <rect
          x="252"
          y="214"
          width="316"
          height="32"
          rx="8"
          fill="#fffbeb"
          stroke="#d97706"
          strokeWidth="2.4"
        />
      )}
      {isTail && (
        <rect
          x="336"
          y="246"
          width="148"
          height="64"
          rx="12"
          fill="#fef2f2"
          stroke="#e11d48"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}

      {/* Top +VDD Rail */}
      <line x1="210" y1="22" x2="610" y2="22" stroke="#b91c1c" strokeWidth="3" />
      <text x="622" y="27" fill="#b91c1c" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +{renderSvgNotation('VDD', 14)}
      </text>

      {/* Bottom -VSS Rail */}
      <line x1="290" y1="322" x2="530" y2="322" stroke="#0f172a" strokeWidth="3" />
      <text x="542" y="327" fill="#0f172a" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        −{renderSvgNotation('VSS', 14)}
      </text>

      {/* LEFT BRANCH (M1) at x = 290 */}
      <line x1="290" y1="22" x2="290" y2="48" stroke="#0f172a" strokeWidth="2.4" />
      <rect x="279" y="48" width="22" height="44" rx="3" fill="#ffffff" stroke={isLoads ? '#059669' : '#0f172a'} strokeWidth="2.2" />
      <text x="268" y="75" textAnchor="end" fill="#0f172a" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RD', 13.5)}
      </text>
      <line x1="290" y1="92" x2="290" y2="152" stroke="#0f172a" strokeWidth="2.4" />
      {/* Drain Node vD1 */}
      <circle cx="290" cy="112" r="4.5" fill="#059669" />
      <line x1="290" y1="112" x2="200" y2="112" stroke="#059669" strokeWidth="2.4" />
      <circle cx="194" cy="112" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
      <text x="182" y="117" textAnchor="end" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vD1', 14)}
      </text>
      {/* iD1 Current Arrow */}
      <text x="304" y="132" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        ↓ {renderSvgNotation('iD1', 12)}
      </text>

      {/* NMOS M1 Symbol (Gate on left at x=254, Channel at x=264, Drain/Source at x=290) */}
      <line x1="158" y1="174" x2="254" y2="174" stroke="#4f46e5" strokeWidth="2.6" />
      <circle cx="152" cy="174" r="5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.6" />
      <text x="138" y="179" textAnchor="end" fill="#4338ca" fontSize="14.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vG1', 14.5)} (+)
      </text>
      {/* Gate vertical plate */}
      <line x1="254" y1="154" x2="254" y2="194" stroke="#0f172a" strokeWidth="3" />
      {/* Channel vertical plate */}
      <line x1="264" y1="150" x2="264" y2="198" stroke="#0f172a" strokeWidth="2.8" />
      {/* Drain & Source horizontals */}
      <line x1="264" y1="156" x2="290" y2="156" stroke="#0f172a" strokeWidth="2.4" />
      <line x1="264" y1="192" x2="290" y2="192" stroke="#0f172a" strokeWidth="2.4" />
      {/* NMOS Source Arrow pointing right (outward from channel) */}
      <polygon points="274,187 284,192 274,197" fill="#0f172a" />
      <text x="306" y="179" fill="#3730a3" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M1', 14)}
      </text>

      {/* RIGHT BRANCH (M2) at x = 530 */}
      <line x1="530" y1="22" x2="530" y2="48" stroke="#0f172a" strokeWidth="2.4" />
      <rect x="519" y="48" width="22" height="44" rx="3" fill="#ffffff" stroke={isLoads ? '#059669' : '#0f172a'} strokeWidth="2.2" />
      <text x="552" y="75" fill="#0f172a" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RD', 13.5)}
      </text>
      <line x1="530" y1="92" x2="530" y2="152" stroke="#0f172a" strokeWidth="2.4" />
      {/* Drain Node vD2 */}
      <circle cx="530" cy="112" r="4.5" fill="#059669" />
      <line x1="530" y1="112" x2="620" y2="112" stroke="#059669" strokeWidth="2.4" />
      <circle cx="626" cy="112" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
      <text x="638" y="117" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vD2', 14)}
      </text>
      {/* iD2 Current Arrow */}
      <text x="516" y="132" textAnchor="end" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('iD2', 12)} ↓
      </text>

      {/* Mirrored NMOS M2 Symbol (Gate on right at x=566, Channel at x=556, Drain/Source at x=530) */}
      <line x1="566" y1="174" x2="662" y2="174" stroke="#059669" strokeWidth="2.6" />
      <circle cx="668" cy="174" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.6" />
      <text x="682" y="179" fill="#047857" fontSize="14.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vG2', 14.5)} (−)
      </text>
      <line x1="566" y1="154" x2="566" y2="194" stroke="#0f172a" strokeWidth="3" />
      <line x1="556" y1="150" x2="556" y2="198" stroke="#0f172a" strokeWidth="2.8" />
      <line x1="530" y1="156" x2="556" y2="156" stroke="#0f172a" strokeWidth="2.4" />
      <line x1="530" y1="192" x2="556" y2="192" stroke="#0f172a" strokeWidth="2.4" />
      {/* Mirrored NMOS Source Arrow pointing left (outward from channel) */}
      <polygon points="546,187 536,192 546,197" fill="#0f172a" />
      <text x="514" y="179" textAnchor="end" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M2', 14)}
      </text>

      {/* Differential Output Callout Between Drains */}
      <rect x="336" y="96" width="148" height="30" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.6" />
      <text x="410" y="116" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vod = vD2 − vD1', 12.5)}
      </text>

      {/* COMMON SOURCE NODE S (Connecting S1 and S2) */}
      <line x1="290" y1="192" x2="290" y2="230" stroke="#0f172a" strokeWidth="2.6" />
      <line x1="530" y1="192" x2="530" y2="230" stroke="#0f172a" strokeWidth="2.6" />
      <line x1="290" y1="230" x2="530" y2="230" stroke="#d97706" strokeWidth="3.2" />
      <circle cx="410" cy="230" r="5" fill="#d97706" />
      <text x="424" y="224" fill="#b45309" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Node S ({renderSvgNotation('vS', 12.5)})
      </text>

      {/* TAIL CURRENT SOURCE ISS */}
      <line x1="410" y1="230" x2="410" y2="254" stroke="#e11d48" strokeWidth="2.6" />
      <circle cx="410" cy="276" r="22" fill="#ffffff" stroke="#e11d48" strokeWidth="2.6" />
      <line x1="410" y1="262" x2="410" y2="288" stroke="#e11d48" strokeWidth="2.6" />
      <polygon points="404,282 416,282 410,292" fill="#e11d48" />
      <line x1="410" y1="298" x2="410" y2="322" stroke="#e11d48" strokeWidth="2.6" />
      <text x="444" y="281" fill="#be123c" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ISS', 14)}
      </text>
      <text x="376" y="281" textAnchor="end" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('iD1 + iD2 = ISS', 11.5)}
      </text>
    </svg>
  );
};

/* ============================================================================
 * STEP 02: 4-STEP VISUAL OPERATING MODE & LARGE-SIGNAL DERIVATION DIAGRAM
 * ==========================================================================*/
const MosDiffModeDiagram: React.FC<{ step: MosDiffStep }> = ({ step }) => {
  const modeConfig = {
    1: {
      banner: 'MODE 1 · BALANCED DC (vG1 = vG2 = 0 V): PERFECT 50 / 50 CURRENT SPLIT',
      vg1: '0 V',
      vg2: '0 V',
      vs: '−VGS',
      id1: 'ISS / 2',
      id2: 'ISS / 2',
      vd1: 'VDD − (ISS/2)RD',
      vd2: 'VDD − (ISS/2)RD',
      vod: 'vod = 0 V',
      bar1Pct: 50,
      bar2Pct: 50,
      accent1: '#4f46e5',
      accent2: '#4f46e5',
    },
    2: {
      banner: 'MODE 2 · COMMON-MODE (vG1 = vG2 = VCM): SOURCE TRACKS VCM → ZERO OUTPUT CHANGE',
      vg1: '+VCM',
      vg2: '+VCM',
      vs: 'VCM − VGS',
      id1: 'ISS / 2',
      id2: 'ISS / 2',
      vd1: 'Unchanged',
      vd2: 'Unchanged',
      vod: 'vod = 0 V (Rejected!)',
      bar1Pct: 50,
      bar2Pct: 50,
      accent1: '#0284c7',
      accent2: '#0284c7',
    },
    3: {
      banner: 'MODE 3 · DIFFERENTIAL INPUT (vG1 > vG2): CURRENT STEERS FROM M2 INTO M1',
      vg1: '+vid / 2',
      vg2: '−vid / 2',
      vs: '−VGS (Fixed)',
      id1: 'ISS/2 + Δi',
      id2: 'ISS/2 − Δi',
      vd1: 'Drops (−Δi·RD)',
      vd2: 'Rises (+Δi·RD)',
      vod: 'vod = +2·Δi·RD > 0',
      bar1Pct: 76,
      bar2Pct: 24,
      accent1: '#4f46e5',
      accent2: '#10b981',
    },
    4: {
      banner: 'MODE 4 · FULL STEERING LIMIT (vid ≥ +√2·VOV): M1 TAKES 100% OF ISS, M2 CUTS OFF',
      vg1: '+√2·VOV',
      vg2: '0 V',
      vs: 'vG2 − Vth',
      id1: 'ISS (100%)',
      id2: '0 (OFF)',
      vd1: 'VDD − ISS·RD',
      vd2: 'VDD (Max)',
      vod: 'vod(max) = +ISS·RD',
      bar1Pct: 100,
      bar2Pct: 0,
      accent1: '#e11d48',
      accent2: '#94a3b8',
    },
  }[step];

  return (
    <svg
      viewBox="0 0 820 265"
      className="w-full h-auto block"
      role="img"
      aria-label={`MOS Differential Pair Operating Mode Step ${step}: ${modeConfig.banner}`}
    >
      {/* Top Status Banner */}
      <rect x="18" y="10" width="784" height="30" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.6" />
      <text x="410" y="30" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {modeConfig.banner}
      </text>

      {/* Left Branch Card (M1) */}
      <rect x="28" y="56" width="248" height="148" rx="12" fill="#f8fafc" stroke={modeConfig.accent1} strokeWidth="2.4" />
      <text x="152" y="80" textAnchor="middle" fill={modeConfig.accent1} fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        LEFT SIDE · {renderSvgNotation('M1', 13.5)}
      </text>
      <text x="44" y="106" fill="#334155" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Gate {renderSvgNotation('vG1', 12)} = {renderSvgNotation(modeConfig.vg1, 12)}
      </text>
      <text x="44" y="130" fill={modeConfig.accent1} fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Current {renderSvgNotation('iD1', 12.5)} = {renderSvgNotation(modeConfig.id1, 12.5)}
      </text>
      <text x="44" y="154" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Drain {renderSvgNotation('vD1', 12)} = {renderSvgNotation(modeConfig.vd1, 12)}
      </text>
      {/* Current Share Bar M1 */}
      <rect x="44" y="170" width="214" height="18" rx="4" fill="#e2e8f0" />
      <rect x="44" y="170" width={(modeConfig.bar1Pct / 100) * 214} height="18" rx="4" fill={modeConfig.accent1} />
      <text x="151" y="183" textAnchor="middle" fill={modeConfig.bar1Pct > 35 ? '#ffffff' : '#334155'} fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {modeConfig.bar1Pct}% of {renderSvgNotation('ISS', 10.5)}
      </text>

      {/* Center Tail & Output Summary */}
      <rect x="298" y="56" width="224" height="148" rx="12" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
      <text x="410" y="80" textAnchor="middle" fill="#92400e" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        COMMON NODE &amp; OUTPUT
      </text>
      <text x="410" y="108" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Source {renderSvgNotation('vS', 12.5)} = {renderSvgNotation(modeConfig.vs, 12.5)}
      </text>
      <text x="410" y="132" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('iD1 + iD2 = ISS', 12)} (Constant)
      </text>
      <rect x="314" y="148" width="192" height="38" rx="7" fill="#ffffff" stroke="#059669" strokeWidth="2" />
      <text x="410" y="172" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(modeConfig.vod, 13)}
      </text>

      {/* Right Branch Card (M2) */}
      <rect x="544" y="56" width="248" height="148" rx="12" fill="#f8fafc" stroke={modeConfig.accent2} strokeWidth="2.4" />
      <text x="668" y="80" textAnchor="middle" fill={modeConfig.accent2} fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        RIGHT SIDE · {renderSvgNotation('M2', 13.5)}
      </text>
      <text x="560" y="106" fill="#334155" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Gate {renderSvgNotation('vG2', 12)} = {renderSvgNotation(modeConfig.vg2, 12)}
      </text>
      <text x="560" y="130" fill={modeConfig.accent2} fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Current {renderSvgNotation('iD2', 12.5)} = {renderSvgNotation(modeConfig.id2, 12.5)}
      </text>
      <text x="560" y="154" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Drain {renderSvgNotation('vD2', 12)} = {renderSvgNotation(modeConfig.vd2, 12)}
      </text>
      {/* Current Share Bar M2 */}
      <rect x="560" y="170" width="214" height="18" rx="4" fill="#e2e8f0" />
      <rect x="560" y="170" width={(modeConfig.bar2Pct / 100) * 214} height="18" rx="4" fill={modeConfig.accent2} />
      <text x="667" y="183" textAnchor="middle" fill={modeConfig.bar2Pct > 35 ? '#ffffff' : '#334155'} fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {modeConfig.bar2Pct}% of {renderSvgNotation('ISS', 10.5)}
      </text>

      {/* Bottom Takeaway Strip */}
      <rect x="28" y="218" width="764" height="34" rx="8" fill="#0f172a" />
      <text x="410" y="240" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        KEY INSIGHT:  {renderSvgNotation('VGS1 − VGS2 = vid', 12)}  Controls Current Steering Inside {renderSvgNotation('−√2·VOV ≤ vid ≤ +√2·VOV', 12)}
      </text>
    </svg>
  );
};

/* ============================================================================
 * MAIN TOPIC 1.9 COMPONENT: THE MOS DIFFERENTIAL PAIR
 * ==========================================================================*/
export const Topic9MosDiffPair: React.FC<Topic9MosDiffPairProps> = ({
  onAskTutor,
}) => {
  const [activeBlock, setActiveBlock] = useState<MosDiffBlockId>('pair');
  const [modeStep, setModeStep] = useState<MosDiffStep | 'lab'>(1);

  // Step 03 Interactive Current Steering & Common-Mode Lab
  const [vidV, setVidV] = useState<number>(0.14);
  const [vcmV, setVcmV] = useState<number>(0.0);
  const [vovV, setVovV] = useState<number>(0.25);
  const [issMa, setIssMa] = useState<number>(1.0);

  const selectedBlockSpec =
    MOS_DIFF_BLOCKS.find((b) => b.id === activeBlock) ?? MOS_DIFF_BLOCKS[0];

  const lab = useMemo(() => {
    const vdd = 2.5;
    const vss = 2.5;
    const vth = 0.7;
    const vcs = 0.3;
    const rdKohm = 2.0;

    const vidMax = Math.SQRT2 * vovV;
    const u = vidV / vovV;

    let frac1 = 0.5;
    if (u >= Math.SQRT2) {
      frac1 = 1.0;
    } else if (u <= -Math.SQRT2) {
      frac1 = 0.0;
    } else {
      frac1 = 0.5 + 0.5 * u * Math.sqrt(Math.max(0, 1 - (u * u) / 4));
    }
    const frac2 = 1 - frac1;

    const iD1Ma = issMa * frac1;
    const iD2Ma = issMa * frac2;
    const vD1V = vdd - iD1Ma * rdKohm;
    const vD2V = vdd - iD2Ma * rdKohm;
    const vodV = vD2V - vD1V;

    // Input Common-Mode Range (ICMR) at balanced bias
    const vcmMax = vdd - (issMa / 2) * rdKohm + vth;
    const vcmMin = -vss + vcs + vth + vovV;
    const vSApprox = vcmV - (vth + vovV);

    let regionStatus = 'Both Saturated (Active)';
    let regionTone: 'emerald' | 'amber' | 'rose' = 'emerald';
    if (vcmV > vcmMax) {
      regionStatus = 'Triode (VCM > VCM(max))';
      regionTone = 'rose';
    } else if (vcmV < vcmMin) {
      regionStatus = 'Tail Starved (VCM < VCM(min))';
      regionTone = 'rose';
    } else if (vidV >= vidMax - 0.001) {
      regionStatus = 'Full Steer Left (M2 OFF)';
      regionTone = 'amber';
    } else if (vidV <= -vidMax + 0.001) {
      regionStatus = 'Full Steer Right (M1 OFF)';
      regionTone = 'amber';
    }

    // Build exact transfer curves for u in [-2.0, +2.0]
    const xLeft = 56;
    const xRight = 456;
    const yTop = 26;
    const yBottom = 186;

    const uToX = (uVal: number) => {
      const clamped = Math.max(-2, Math.min(2, uVal));
      return xLeft + ((clamped + 2) / 4) * (xRight - xLeft);
    };
    const fracToY = (f: number) => yBottom - f * (yBottom - yTop);

    const pts1: string[] = [];
    const pts2: string[] = [];
    const samples = 100;
    for (let i = 0; i <= samples; i++) {
      const uVal = -2 + (i / samples) * 4;
      let f1 = 0.5;
      if (uVal >= Math.SQRT2) f1 = 1;
      else if (uVal <= -Math.SQRT2) f1 = 0;
      else f1 = 0.5 + 0.5 * uVal * Math.sqrt(Math.max(0, 1 - (uVal * uVal) / 4));
      const f2 = 1 - f1;
      const x = uToX(uVal);
      pts1.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${fracToY(f1).toFixed(1)}`);
      pts2.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${fracToY(f2).toFixed(1)}`);
    }

    return {
      vdd,
      vss,
      rdKohm,
      vidMax,
      frac1,
      frac2,
      iD1Ma,
      iD2Ma,
      vD1V,
      vD2V,
      vodV,
      vcmMax,
      vcmMin,
      vSApprox,
      regionStatus,
      regionTone,
      path1: pts1.join(' '),
      path2: pts2.join(' '),
      opX: uToX(u),
      opY1: fracToY(frac1),
      opY2: fracToY(frac2),
      negLimX: uToX(-Math.SQRT2),
      posLimX: uToX(Math.SQRT2),
      zeroX: uToX(0),
      midY: fracToY(0.5),
    };
  }, [vidV, vcmV, vovV, issMa]);

  const applyPreset = (preset: 'balanced' | 'linear' | 'fullsteer' | 'cm') => {
    if (preset === 'balanced') {
      setVidV(0.0);
      setVcmV(0.0);
      setVovV(0.25);
      setIssMa(1.0);
    } else if (preset === 'linear') {
      setVidV(0.14);
      setVcmV(0.0);
      setVovV(0.25);
      setIssMa(1.0);
    } else if (preset === 'fullsteer') {
      setVidV(0.42);
      setVcmV(0.0);
      setVovV(0.25);
      setIssMa(1.0);
    } else {
      setVidV(0.0);
      setVcmV(1.0);
      setVovV(0.25);
      setIssMa(1.0);
    }
  };

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102a4c] tracking-tight">
            1.9 The MOS Differential Pair
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            Explore the symmetric MOSFET differential pair (<MathFormula formula="M1, M2" /> + tail current source <MathFormula formula="ISS" />): how it rejects common-mode noise, steers current smoothly across <MathFormula formula="−√2·VOV ≤ vid ≤ +√2·VOV" />, and forms the heart of every analog IC.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Explain step-by-step how a MOS differential pair rejects common-mode voltages VCM and why full current steering happens at |vid| = √2·VOV.'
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
            Overview: Role of the Differential Pair in Analog ICs
          </h3>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-snug">
              <li>
                <strong>Noise &amp; Interference Rejection:</strong> External hum (50/60 Hz) or supply ripple hits both wires equally (<MathFormula formula="vG1 = vG2 = vCM" />) and cancels completely in <MathFormula formula="vod = vD2 − vD1" />.
              </li>
              <li>
                <strong>Zero Bulky Capacitors on Silicon:</strong> Direct-coupled differential stages eliminate large coupling (<MathFormula formula="CC" />) and bypass (<MathFormula formula="CS/CE" />) capacitors that cannot fit on an IC chip.
              </li>
              <li>
                <strong>Pure Difference Amplification:</strong> Tail source <MathFormula formula="ISS" /> steers current strictly according to the input difference <MathFormula formula="vid = vG1 − vG2" />.
              </li>
            </ul>

            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
              <span className="px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-900">
                <MathFormula formula="vid = vG1 − vG2" />
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-800">
                Matched <MathFormula formula="M1, M2" /> + Tail <MathFormula formula="ISS" />
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900">
                <MathFormula formula="vod = vD2 − vD1" />
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-700 uppercase">
              The MOS Differential Pair vs. Small-Signal Operation Roadmap
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-snug">
              <li>
                <strong>The MOS Differential Pair (Now):</strong> Symmetric DC biasing, common-mode range (<MathFormula formula="VCM(min)" /> to <MathFormula formula="VCM(max)" />), and large-signal current steering (<MathFormula formula="±√2·VOV" />).
              </li>
              <li>
                <strong>Small-Signal Operation (Next):</strong> Zooming into tiny <MathFormula formula="vid" /> using half-circuit AC models to derive <MathFormula formula="Ad" />, <MathFormula formula="Acm" />, and <MathFormula formula="CMRR" />.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 01: BASIC MOS DIFFERENTIAL PAIR SCHEMATIC & BLOCK INSPECTOR
       * ==================================================================*/}
      <section
        id="t19-step1"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            1. Circuit Diagram: MOS Differential Pair Architecture
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Click any block below the schematic to highlight it on the circuit and inspect its DC and signal roles.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Full-Width Projector-Clear Schematic */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <MosDiffSchematicSvg activeBlock={activeBlock} />
            </div>
          </div>

          {/* Interactive Block Tabs Directly Below Schematic */}
          <div className="space-y-3">
            <div
              className="grid grid-cols-2 lg:grid-cols-4 gap-2"
              role="tablist"
              aria-label="Inspect MOS Differential Pair blocks"
            >
              {MOS_DIFF_BLOCKS.map((block) => {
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

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/25 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-bold text-slate-900">
                  {formatProseNotation(selectedBlockSpec.title, 't9-bt')}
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
                    Signal Steering Role
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-snug">
                    {selectedBlockSpec.signalRole.map((pt) => (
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
            <div className="rounded-xl border border-rose-200 bg-rose-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-rose-800 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                LAW 1 · TAIL CONSERVATION
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  <MathFormula formula="iD1 + iD2 = ISS" /> at every instant.
                </li>
                <li>
                  If <MathFormula formula="iD1" /> increases by <MathFormula formula="+Δi" />, <MathFormula formula="iD2" /> must drop by <MathFormula formula="−Δi" />.
                </li>
                <li>
                  No bypass capacitor is required at Node S.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-emerald-800 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                LAW 2 · COMMON-MODE REJECTION
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  When <MathFormula formula="vG1 = vG2 = VCM" />, <MathFormula formula="vS" /> tracks <MathFormula formula="VCM" /> directly.
                </li>
                <li>
                  Both drains remain equal (<MathFormula formula="vD1 = vD2" />).
                </li>
                <li>
                  Ideal common-mode output is <MathFormula formula="vod = 0 V" />.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-indigo-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                LAW 3 · FULL STEERING BOUNDARY
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  Differential loop gives <MathFormula formula="VGS1 − VGS2 = vid" />.
                </li>
                <li>
                  At <MathFormula formula="|vid| = √2 · VOV" />, one MOSFET carries 100% of <MathFormula formula="ISS" />.
                </li>
                <li>
                  Linear amplification requires <MathFormula formula="|vid| ≪ √2 · VOV" />.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: 4-STEP OPERATING MODES & SYMBOLIC LARGE-SIGNAL EQUATIONS
       * ==================================================================*/}
      <section
        id="t19-step2"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Operating Modes and Large-Signal Derivations
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step through all four operating modes to see how current splits between <MathFormula formula="M1" /> and <MathFormula formula="M2" /> and derive the exact large-signal equations, or switch to the{' '}
            <strong className="font-semibold text-slate-800">Laboratory Exercise</strong> tab.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                {modeStep === 'lab' ? (
                  <>
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    LABORATORY EXERCISE · CURRENT STEERING &amp; COMMON-MODE RANGE
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {modeStep} OF 4 · {MOS_DIFF_STEPS[modeStep - 1].shortTitle.toUpperCase()}
                  </>
                )}
              </div>
              {modeStep !== 'lab' && (
                <button
                  type="button"
                  onClick={() =>
                    setModeStep((prev) =>
                      prev === 'lab' || prev === 4 ? 1 : ((prev + 1) as MosDiffStep)
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {modeStep === 4 ? 'Replay 1 → 4' : `Next Mode (${modeStep + 1}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 5-Tab Switcher (4 Operating Modes + Laboratory Exercise) */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="Step through MOS differential pair operating modes or open Laboratory Exercise"
            >
              {MOS_DIFF_STEPS.map((item) => {
                const isActive = modeStep === item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setModeStep(item.step)}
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
                aria-selected={modeStep === 'lab'}
                onClick={() => setModeStep('lab')}
                className={`col-span-2 sm:col-span-1 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center inline-flex items-center justify-center gap-1.5 ${
                  modeStep === 'lab'
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                Laboratory Exercise
              </button>
            </div>

            {modeStep !== 'lab' ? (
              <>
                {/* Full-Width Projector-Clear Mode Visual */}
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <MosDiffModeDiagram step={modeStep} />
                  </div>
                </div>

                {/* Active Step's Matching Derivation Card */}
            {MOS_DIFF_STEPS.filter((item) => item.step === modeStep).map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-white border border-indigo-200 p-4 space-y-3"
              >
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  Step {item.step} — {formatProseNotation(item.heading, `t9-h-${item.step}`)}
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800 leading-snug">
                  {item.bullets.map((pt) => (
                    <li key={pt}>
                      <RichMathText text={pt} inline />
                    </li>
                  ))}
                </ul>

                {/* Step 4: Pure Symbolic Equations Only */}
                {modeStep === 4 && (
                  <div className="pt-3 border-t border-slate-200 space-y-4">
                    {/* Derivation 1: Large-Signal Drain Currents */}
                    <DerivationBoard
                      heading="1. Large-Signal Drain Currents Derivation — iD1 and iD2"
                      subtitle="Deriving current steering from matched saturation square-law equations and tail KCL"
                      steps={[
                        {
                          label: 'Write saturation square-law equations for M1 and M2',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="iD1 = ½·kn'·(" />
                              <Frac num={<Eq expr="W" />} den={<Eq expr="L" />} />
                              <Eq expr=")·(VGS1 − Vth)^2" />
                            </span>
                          ),
                          supportTitle: 'Pair constraints',
                          supportEquations: [
                            <Eq key="a" expr="iD1 + iD2 = ISS" />,
                            <Eq key="b" expr="vid = VGS1 − VGS2" />,
                          ],
                          supportNote: 'Both matched MOSFETs share constant tail current ISS in saturation.',
                        },
                        {
                          label: 'Take square roots and subtract to eliminate Vth',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="√iD1 − √iD2 = √[½·kn'·(W/L)] · vid" />
                            </span>
                          ),
                          supportTitle: 'Threshold cancellation',
                          supportNote: 'Subtracting VGS1 − VGS2 cancels the common threshold voltage Vth.',
                        },
                        {
                          label: 'Square both sides and apply equilibrium overdrive VOV',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="iD1 + iD2 − 2√(iD1·iD2) = (" />
                              <Frac num={<Eq expr="ISS" />} den={<Eq expr="2·VOV^2" />} />
                              <Eq expr=")·vid^2" />
                            </span>
                          ),
                          supportTitle: 'Equilibrium bias relation',
                          supportEquations: [
                            <span key="a" className="inline-flex items-center">
                              <Eq expr="ISS / 2 = ½·kn'·(" />
                              <Frac compact num={<Eq expr="W" />} den={<Eq expr="L" />} />
                              <Eq expr=")·VOV^2" />
                            </span>,
                          ],
                        },
                        {
                          label: 'Solve for differential current iD1 − iD2',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="iD1 − iD2 = (" />
                              <Frac num={<Eq expr="ISS" />} den={<Eq expr="VOV" />} />
                              <Eq expr=")·vid·√(1 − (" />
                              <Frac num={<Eq expr="vid" />} den={<Eq expr="2·VOV" />} />
                              <Eq expr=")^2)" />
                            </span>
                          ),
                          supportTitle: 'Using (iD1 − iD2)² = (iD1 + iD2)² − 4iD1iD2',
                          supportNote: 'Valid while both MOSFETs remain ON in saturation.',
                        },
                        {
                          label: 'Combine with iD1 + iD2 = ISS',
                          equation: (
                            <Eq expr="iD1,2 = (ISS/2) ± (ISS/2)·(vid/VOV)·√(1 − (vid / 2·VOV)^2)" />
                          ),
                          supportTitle: 'Add and subtract sum/difference',
                          supportNote: 'Positive sign gives iD1; negative sign gives iD2.',
                        },
                      ]}
                      finalExpression={
                        <EqBox variant="final">
                          <Eq expr="iD1,2 = (ISS/2) ± (ISS/2)·(vid/VOV)·√(1 − (vid / 2·VOV)^2)" />
                        </EqBox>
                      }
                      physicalInterpretation={
                        <p>
                          For small inputs (<MathFormula formula="|vid| ≪ 2·VOV" />), the square root approaches <MathFormula formula="1" /> and current changes linearly with slope <MathFormula formula="gm/2 = ISS/(2·VOV)" />. Larger <MathFormula formula="VOV" /> widens the linear range before steering saturates.
                        </p>
                      }
                    />

                    {/* Derivation 2: Full Steering Limit & Output Voltage */}
                    <DerivationBoard
                      heading="2. Full-Steering Limit |vid(max)| and Differential Output vod"
                      subtitle="Finding the exact differential input where one transistor turns off"
                      steps={[
                        {
                          label: 'Set iD1 = ISS (so iD2 = 0)',
                          equation: (
                            <Eq expr="√iD1 − √0 = √[½·kn'·(W/L)] · vid(max)" />
                          ),
                          supportTitle: 'Complete steering boundary',
                          supportNote: 'Entire tail current ISS flows through M1; M2 enters cutoff.',
                        },
                        {
                          label: 'Substitute ISS/2 = ½·kn\'·(W/L)·VOV²',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="√ISS = " />
                              <Frac num={<Eq expr="√(ISS/2)" />} den={<Eq expr="VOV" />} />
                              <Eq expr="·vid(max)  ⇒  vid(max) = √2·VOV" />
                            </span>
                          ),
                          supportTitle: 'Check inside √(1 − (vid/2VOV)²)',
                          supportNote: 'At vid = √2·VOV, the term becomes √(1 − 1/2) = 1/√2, giving iD1 = ISS.',
                        },
                        {
                          label: 'Find differential drain output voltage vod',
                          equation: <Eq expr="vod = vD2 − vD1 = (VDD − iD2·RD) − (VDD − iD1·RD) = (iD1 − iD2)·RD" />,
                          supportTitle: 'Common VDD cancels',
                          supportNote: 'Symmetric drain loads convert differential current directly to voltage.',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <Eq expr="|vid(max)| = √2 · VOV" />
                          </EqBox>
                          <EqBox variant="final">
                            <Eq expr="vod = (iD1 − iD2)·RD" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          Beyond <MathFormula formula="±√2·VOV" />, the pair clamps cleanly at <MathFormula formula="vod = ±ISS·RD" />. This soft limiting makes differential pairs natural limiters and current-steering switches.
                        </p>
                      }
                    />

                    {/* Derivation 3: Input Common-Mode Range (ICMR) */}
                    <DerivationBoard
                      heading="3. Input Common-Mode Range — VCM(max) and VCM(min)"
                      subtitle="Determining the allowed input DC voltage range to keep M1, M2, and ISS in active saturation"
                      steps={[
                        {
                          label: 'Upper limit VCM(max): keep M1 and M2 in saturation',
                          equation: <Eq expr="VG ≤ VD + Vth  ⇒  VCM(max) = VDD − (ISS/2)·RD + Vth" />,
                          supportTitle: 'MOS saturation condition',
                          supportEquations: [<Eq key="a" expr="VD = VDD − (ISS/2)·RD" />],
                          supportNote: 'If VCM rises higher, M1 and M2 drop into the triode region.',
                        },
                        {
                          label: 'Lower limit VCM(min): keep tail current source active',
                          equation: <Eq expr="VS = VCM − VGS ≥ −VSS + VCS" />,
                          supportTitle: 'Tail headroom requirement',
                          supportEquations: [<Eq key="a" expr="VGS = Vth + VOV" />],
                          supportNote: 'VCS is the minimum voltage required across the tail current source.',
                        },
                        {
                          label: 'Solve for VCM(min)',
                          equation: <Eq expr="VCM(min) = −VSS + VCS + Vth + VOV" />,
                          supportTitle: 'Minimum gate bias',
                          supportNote: 'Below this level, the tail source collapses and ISS drops.',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <Eq expr="VCM(max) = VDD − (ISS/2)·RD + Vth" />
                          </EqBox>
                          <EqBox variant="final">
                            <Eq expr="VCM(min) = −VSS + VCS + Vth + VOV" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          Operating inside <MathFormula formula="VCM(min) ≤ VCM ≤ VCM(max)" /> guarantees balanced currents, high common-mode rejection, and distortion-free differential amplification.
                        </p>
                      }
                    />

                    {/* Quick Formula Summary */}
                    <div className="space-y-2 pt-1">
                      <div className="text-sm font-bold text-slate-900">
                        Quick Formula Summary (Derived Above)
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs sm:text-sm">
                        <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-indigo-900">1. Large-Signal iD1:</span>
                          <MathFormula formula="iD1 = (ISS/2) + (ISS/2)·(vid/VOV)·√(1 − (vid / 2·VOV)^2)" className="font-bold text-indigo-950" />
                        </div>
                        <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-emerald-900">2. Large-Signal iD2:</span>
                          <MathFormula formula="iD2 = (ISS/2) − (ISS/2)·(vid/VOV)·√(1 − (vid / 2·VOV)^2)" className="font-bold text-emerald-950" />
                        </div>
                        <div className="rounded-lg bg-rose-50/70 border border-rose-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-rose-900">3. Full Steering Input Limit:</span>
                          <MathFormula formula="|vid(max)| = √2 · VOV" className="font-bold text-rose-950" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-slate-800">4. Differential Output Voltage:</span>
                          <MathFormula formula="vod = vD2 − vD1 = (iD1 − iD2) · RD" className="font-bold text-slate-900" />
                        </div>
                        <div className="rounded-lg bg-amber-50/70 border border-amber-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-amber-900">5. Upper Common-Mode Limit:</span>
                          <MathFormula formula="VCM(max) = VDD − (ISS/2)·RD + Vth" className="font-bold text-amber-950" />
                        </div>
                        <div className="rounded-lg bg-sky-50/70 border border-sky-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-sky-900">6. Lower Common-Mode Limit:</span>
                          <MathFormula formula="VCM(min) = −VSS + VCS + Vth + VOV" className="font-bold text-sky-950" />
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
                id="t19-step3"
                className="rounded-xl bg-white border border-slate-200 overflow-hidden scroll-mt-20"
              >
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: Current Steering (<MathFormula formula="iD1, iD2" />) and Common-Mode Range (<MathFormula formula="VCM" />)
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Sweep <MathFormula formula="vid" /> to observe <MathFormula formula="ISS" /> steering between <MathFormula formula="M1" /> and <MathFormula formula="M2" /> up to <MathFormula formula="±√2·VOV" />, then sweep <MathFormula formula="VCM" /> to verify common-mode rejection and ICMR limits (<MathFormula formula="VDD = +2.5 V, VSS = −2.5 V, RD = 2 kΩ" />).
                  </p>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
          {/* 4-Card KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-indigo-800 uppercase">
                Drain Currents (<MathFormula formula="iD1 / iD2" className="normal-case text-indigo-800" />)
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-indigo-950 tabular-nums">
                {lab.iD1Ma.toFixed(2)} / {lab.iD2Ma.toFixed(2)} mA
              </div>
              <div className="text-[11px] font-mono text-indigo-700 tabular-nums">
                Sum = {(lab.iD1Ma + lab.iD2Ma).toFixed(2)} mA (<MathFormula formula="ISS" className="text-indigo-700" />)
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-emerald-800 uppercase">
                Differential Output <MathFormula formula="vod" className="normal-case text-emerald-800" />
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-emerald-950 tabular-nums">
                {lab.vodV >= 0 ? '+' : ''}
                {lab.vodV.toFixed(2)} V
              </div>
              <div className="text-[11px] font-mono text-emerald-800 tabular-nums">
                <MathFormula formula="vD1" className="text-emerald-800" />={lab.vD1V.toFixed(2)}V · <MathFormula formula="vD2" className="text-emerald-800" />={lab.vD2V.toFixed(2)}V
              </div>
            </div>

            <div className="rounded-xl bg-amber-50/60 border border-amber-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-amber-800 uppercase">
                Full Steer Limit (<MathFormula formula="√2·VOV" className="normal-case text-amber-800" />)
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-amber-950 tabular-nums">
                ±{lab.vidMax.toFixed(2)} V
              </div>
              <div className="text-[11px] font-mono text-amber-800 tabular-nums">
                <MathFormula formula="M1" className="text-amber-800" /> carries {(lab.frac1 * 100).toFixed(0)}% of <MathFormula formula="ISS" className="text-amber-800" />
              </div>
            </div>

            <div
              className={`rounded-xl border px-3 py-2.5 ${
                lab.regionTone === 'emerald'
                  ? 'bg-emerald-50/60 border-emerald-200'
                  : lab.regionTone === 'amber'
                  ? 'bg-amber-50/70 border-amber-200'
                  : 'bg-rose-50/70 border-rose-200'
              }`}
            >
              <div className="text-[10px] font-mono font-bold text-slate-700 uppercase">
                Operating State
              </div>
              <div
                className={`mt-0.5 text-sm sm:text-base font-bold font-mono leading-snug inline-flex items-center gap-1.5 ${
                  lab.regionTone === 'emerald'
                    ? 'text-emerald-900'
                    : lab.regionTone === 'amber'
                    ? 'text-amber-900'
                    : 'text-rose-900'
                }`}
              >
                {lab.regionTone === 'emerald' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{lab.regionStatus}</span>
              </div>
              <div className="text-[11px] font-mono text-slate-600 tabular-nums">
                ICMR: [{lab.vcmMin.toFixed(2)} V, +{lab.vcmMax.toFixed(2)} V]
              </div>
            </div>
          </div>

          {/* Large-Signal Transfer Curve + Live Tail Split SVG */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex flex-wrap items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-600" />
                <span>
                  LARGE-SIGNAL TRANSFER CURVES:{' '}
                  <RichMathText text="iD1 / ISS" /> (INDIGO) &amp;{' '}
                  <RichMathText text="iD2 / ISS" /> (EMERALD)
                </span>
              </span>
              <span className="font-mono text-slate-700 font-semibold tabular-nums">
                Node S: {lab.vSApprox >= 0 ? '+' : ''}
                {lab.vSApprox.toFixed(2)} V
              </span>
            </div>

            <svg
              viewBox="0 0 680 226"
              className="w-full max-h-[260px] h-auto block mx-auto"
              role="img"
              aria-label="Normalized MOS differential pair current-steering curves showing iD1/ISS and iD2/ISS versus vid/VOV with live operating point and tail split bars"
            >
              {/* Shaded Linear/Steering Band [-sqrt(2), +sqrt(2)] */}
              <rect
                x={lab.negLimX}
                y="26"
                width={lab.posLimX - lab.negLimX}
                height="160"
                fill="#eef2ff"
                opacity="0.65"
              />

              {/* Horizontal Gridlines (0, 0.5, 1.0) */}
              {[
                { val: 1.0, label: '1.0 ISS' },
                { val: 0.5, label: '0.5 ISS' },
                { val: 0.0, label: '0' },
              ].map((g) => {
                const y = 186 - g.val * 160;
                return (
                  <g key={g.label}>
                    <line x1="56" y1={y} x2="456" y2={y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray={g.val === 0.5 ? '4 3' : undefined} />
                    <text x="48" y={y + 3.5} textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                      {g.label}
                    </text>
                  </g>
                );
              })}

              {/* Center Axis vid = 0 & Steering Boundaries ±sqrt(2)*VOV */}
              <line x1={lab.zeroX} y1="22" x2={lab.zeroX} y2="186" stroke="#64748b" strokeWidth="1.4" />
              <line x1={lab.negLimX} y1="26" x2={lab.negLimX} y2="186" stroke="#d97706" strokeWidth="1.4" strokeDasharray="4 3" />
              <line x1={lab.posLimX} y1="26" x2={lab.posLimX} y2="186" stroke="#d97706" strokeWidth="1.4" strokeDasharray="4 3" />

              <text x={lab.negLimX} y="201" textAnchor="middle" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                −√2·{renderSvgNotation('VOV', 9.5)}
              </text>
              <text x={lab.zeroX} y="201" textAnchor="middle" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                0
              </text>
              <text x={lab.posLimX} y="201" textAnchor="middle" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                +√2·{renderSvgNotation('VOV', 9.5)}
              </text>
              <text x="456" y="218" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                Differential Input {renderSvgNotation('vid / VOV', 9.5)} →
              </text>

              {/* Axes */}
              <line x1="56" y1="186" x2="456" y2="186" stroke="#0f172a" strokeWidth="2" />
              <line x1="56" y1="22" x2="56" y2="186" stroke="#0f172a" strokeWidth="2" />

              {/* Curves */}
              <path d={lab.path1} fill="none" stroke="#4f46e5" strokeWidth="3.2" strokeLinejoin="round" />
              <path d={lab.path2} fill="none" stroke="#059669" strokeWidth="3.2" strokeLinejoin="round" />

              {/* Curve Labels */}
              <text x="414" y="42" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('iD1', 11)}
              </text>
              <text x="86" y="42" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('iD2', 11)}
              </text>

              {/* Live Operating Point Vertical Hairline + Dots */}
              <line x1={lab.opX} y1="26" x2={lab.opX} y2="186" stroke="#e11d48" strokeWidth="1.6" strokeDasharray="3 3" />
              <circle cx={lab.opX} cy={lab.opY1} r="5.5" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
              <circle cx={lab.opX} cy={lab.opY2} r="5.5" fill="#059669" stroke="#ffffff" strokeWidth="2" />

              {/* Divider to Right-Side Live Tail Split Gauge */}
              <line x1="484" y1="18" x2="484" y2="206" stroke="#cbd5e1" strokeWidth="1.4" strokeDasharray="4 4" />

              <text x="582" y="24" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                LIVE TAIL SPLIT ({issMa.toFixed(1)} mA)
              </text>

              {/* M1 Vertical Column */}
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
                {renderSvgNotation('iD1', 11.5)}
              </text>
              <text x="541" y="203" textAnchor="middle" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {(lab.frac1 * 100).toFixed(0)}%
              </text>

              {/* M2 Vertical Column */}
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
                {renderSvgNotation('iD2', 11.5)}
              </text>
              <text x="623" y="203" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {(lab.frac2 * 100).toFixed(0)}%
              </text>
            </svg>
          </div>

          {/* Interactive Controls Directly Below Plot */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-200/60">
              <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                DIFFERENTIAL &amp; COMMON-MODE CONTROLS
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-white border border-indigo-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => applyPreset('balanced')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Balanced (0 V)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('linear')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Linear Steering
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('fullsteer')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Full Steer (+√2·VOV)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('cm')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Common-Mode Test
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t19-vid">
                    Diff Input <MathFormula formula="vid" />
                  </label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">
                    {vidV >= 0 ? '+' : ''}
                    {vidV.toFixed(2)} V
                  </span>
                </div>
                <input
                  id="t19-vid"
                  type="range"
                  min={-0.8}
                  max={0.8}
                  step={0.02}
                  value={vidV}
                  onChange={(e) => setVidV(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t19-vcm">
                    Common-Mode <MathFormula formula="VCM" />
                  </label>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">
                    {vcmV >= 0 ? '+' : ''}
                    {vcmV.toFixed(1)} V
                  </span>
                </div>
                <input
                  id="t19-vcm"
                  type="range"
                  min={-1.6}
                  max={2.4}
                  step={0.1}
                  value={vcmV}
                  onChange={(e) => setVcmV(parseFloat(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t19-vov">
                    Overdrive <MathFormula formula="VOV" />
                  </label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">
                    {vovV.toFixed(2)} V
                  </span>
                </div>
                <input
                  id="t19-vov"
                  type="range"
                  min={0.15}
                  max={0.5}
                  step={0.05}
                  value={vovV}
                  onChange={(e) => setVovV(parseFloat(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t19-iss">
                    Tail Current <MathFormula formula="ISS" />
                  </label>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">
                    {issMa.toFixed(1)} mA
                  </span>
                </div>
                <input
                  id="t19-iss"
                  type="range"
                  min={0.2}
                  max={2.0}
                  step={0.2}
                  value={issMa}
                  onChange={(e) => setIssMa(parseFloat(e.target.value))}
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
    </div>
  );
};
