import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { MathFormula, RichMathText, formatProseNotation, renderSvgNotation } from './MathFormula';
import { EqBox, KatexExpr } from './DerivationBoard';
import { Topic9NumericalProblems } from './Topic9NumericalAndQuiz';

interface Topic9MosDiffPairProps {
  onAskTutor: (prompt: string) => void;
  viewMode?: 'studio' | 'design';
  onViewModeChange?: (mode: 'studio' | 'design') => void;
}

type MosDiffBlockId = 'pair' | 'tail' | 'loads' | 'nodeS';
type MosDiffStep = 1 | 2 | 3 | 4 | 5 | 6;

interface BlockSpec {
  id: MosDiffBlockId;
  tabLabel: string;
  title: string;
  dcRole: string[];
  signalRole: string[];
}

const MOS_DIFF_BLOCKS: BlockSpec[] = [
  {
    id: 'pair',
    tabLabel: 'M1 & M2 · Matched Pair',
    title: 'Matched NMOS Transistors M1 and M2',
    dcRole: [
      'Both matched transistors divide the tail current equally under balanced input.',
    ],
    signalRole: [
      'An input difference `vid` sends more current through one transistor and less through the other.',
    ],
  },
  {
    id: 'tail',
    tabLabel: 'ISS · Tail Source',
    title: 'Constant Tail Current Source ISS',
    dcRole: [
      'Fixes the sum of the two drain currents and sets the lower input voltage limit.',
    ],
    signalRole: [
      'Keeps total current constant even when both gates move together.',
    ],
  },
  {
    id: 'loads',
    tabLabel: 'RD · Drain Loads',
    title: 'Matched Drain Load Resistors RD',
    dcRole: [
      'Produces equal DC voltages at both drains under balanced bias.',
    ],
    signalRole: [
      'Converts complementary branch currents into opposite output voltages `vD1` and `vD2`.',
    ],
  },
  {
    id: 'nodeS',
    tabLabel: 'Node S · Common Source',
    title: 'Shared Common-Source Node S (vS)',
    dcRole: [
      'Sits one `VGS` below the gate voltage.',
    ],
    signalRole: [
      'Tracks common-mode gate shifts, but stays nearly fixed for differential inputs.',
    ],
  },
];

/* ============================================================================
 * STEP 01: FULL-WIDTH PROJECTOR-CLEAR MOS DIFFERENTIAL PAIR SCHEMATIC SVG
 * ==========================================================================*/
const MosDiffSchematicSvg: React.FC<{ activeBlock?: MosDiffBlockId | null }> = ({
  activeBlock = null,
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
      aria-label="Symmetric MOS Differential Pair schematic with matched NMOS transistors M1 and M2, matched drain resistors RD, common source node S, tail current source ISS, and parallel tail resistance RSS"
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
          x="228"
          y="138"
          width="364"
          height="68"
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
          y="209"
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
          x="294"
          y="238"
          width="232"
          height="76"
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

      {/* Differential Output Label Between Drains */}
      <rect x="360" y="96" width="100" height="30" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.6" />
      <text x="410" y="116" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        −  {renderSvgNotation('vod', 13)}  +
      </text>

      {/* COMMON SOURCE NODE S (Connecting S1 and S2) */}
      <line x1="290" y1="192" x2="290" y2="230" stroke="#0f172a" strokeWidth="2.6" />
      <line x1="530" y1="192" x2="530" y2="230" stroke="#0f172a" strokeWidth="2.6" />
      <line x1="290" y1="230" x2="530" y2="230" stroke="#d97706" strokeWidth="3.2" />
      <circle cx="410" cy="230" r="5" fill="#d97706" />
      <text x="424" y="224" fill="#b45309" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Node S ({renderSvgNotation('vS', 12.5)})
      </text>

      {/* TAIL CURRENT SOURCE ISS || RSS */}
      <line x1="410" y1="230" x2="410" y2="244" stroke="#e11d48" strokeWidth="2.4" />
      <line x1="370" y1="244" x2="450" y2="244" stroke="#e11d48" strokeWidth="2.4" />

      {/* Left parallel branch: ideal tail current source ISS */}
      <line x1="370" y1="244" x2="370" y2="254" stroke="#e11d48" strokeWidth="2.4" />
      <circle cx="370" cy="276" r="22" fill="#ffffff" stroke="#e11d48" strokeWidth="2.6" />
      <line x1="370" y1="262" x2="370" y2="288" stroke="#e11d48" strokeWidth="2.6" />
      <polygon points="364,282 376,282 370,292" fill="#e11d48" />
      <line x1="370" y1="298" x2="370" y2="308" stroke="#e11d48" strokeWidth="2.4" />
      <text x="339" y="281" textAnchor="end" fill="#be123c" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ISS', 14)}
      </text>

      {/* Right parallel branch: finite tail output resistance RSS */}
      <line x1="450" y1="244" x2="450" y2="255" stroke={isTail ? '#e11d48' : '#475569'} strokeWidth="2.2" />
      <rect
        x="439"
        y="255"
        width="22"
        height="42"
        rx="3"
        fill="#ffffff"
        stroke={isTail ? '#e11d48' : '#475569'}
        strokeWidth="2.2"
      />
      <line x1="450" y1="297" x2="450" y2="308" stroke={isTail ? '#e11d48' : '#475569'} strokeWidth="2.2" />
      <text x="472" y="281" fill={isTail ? '#be123c' : '#334155'} fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RSS', 13.5)}
      </text>

      <line x1="370" y1="308" x2="450" y2="308" stroke="#e11d48" strokeWidth="2.4" />
      <line x1="410" y1="308" x2="410" y2="322" stroke="#e11d48" strokeWidth="2.4" />
    </svg>
  );
};

/* ============================================================================
 * STEP 02: 6-STEP VISUAL OPERATING MODE & LARGE-SIGNAL DERIVATION DIAGRAM
 * ==========================================================================*/
const MosDiffModeDiagram: React.FC<{ step: MosDiffStep }> = ({ step }) => {
  const modeConfig = {
    1: {
      banner: 'BALANCED DC OPERATION (vG1 = vG2 = 0 V)',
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
      m2Off: false,
      sLabel: 'Node S (Fixed)',
    },
    2: {
      banner: 'COMMON-MODE OPERATION (vG1 = vG2 = VCM)',
      vg1: '+VCM',
      vg2: '+VCM',
      vs: 'VCM − VGS',
      id1: 'ISS / 2',
      id2: 'ISS / 2',
      vd1: 'Unchanged',
      vd2: 'Unchanged',
      vod: 'vod = 0 V (Rejected)',
      bar1Pct: 50,
      bar2Pct: 50,
      accent1: '#0284c7',
      accent2: '#0284c7',
      m2Off: false,
      sLabel: 'Tracks VCM',
    },
    3: {
      banner: 'DIFFERENTIAL-MODE OPERATION (vG1 > vG2): CURRENT STEERS FROM M2 TO M1',
      vg1: '+vid / 2',
      vg2: '−vid / 2',
      vs: '−VGS (Fixed)',
      id1: 'ISS/2 + Δi',
      id2: 'ISS/2 − Δi',
      vd1: 'Drops (−Δi·RD)',
      vd2: 'Rises (+Δi·RD)',
      vod: 'vod = +2·Δi·RD',
      bar1Pct: 60,
      bar2Pct: 40,
      accent1: '#4f46e5',
      accent2: '#10b981',
      m2Off: false,
      sLabel: 'Balanced Bias',
    },
    4: {
      banner: 'PARTIAL CURRENT STEERING (vid = 0.6·VOV): BOTH TRANSISTORS SATURATED',
      vg1: '+0.3·VOV',
      vg2: '−0.3·VOV',
      vs: 'Shifts slightly',
      id1: '0.79·ISS',
      id2: '0.21·ISS',
      vd1: 'VDD − 0.79·ISS·RD',
      vd2: 'VDD − 0.21·ISS·RD',
      vod: 'vod ≈ +0.58·ISS·RD',
      bar1Pct: 79,
      bar2Pct: 21,
      accent1: '#4f46e5',
      accent2: '#059669',
      m2Off: false,
      sLabel: 'Both Saturated',
    },
    5: {
      banner: 'FULL CURRENT STEERING: M1 CARRIES ISS, M2 IN CUTOFF',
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
      m2Off: true,
      sLabel: 'M2 Cut Off',
    },
    6: {
      banner: 'LARGE-SIGNAL MODEL: DRAIN CURRENTS, STEERING LIMIT AND ICMR',
      vg1: 'VCM + vid/2',
      vg2: 'VCM − vid/2',
      vs: 'VCM − VGS',
      id1: 'ISS/2 + Δi',
      id2: 'ISS/2 − Δi',
      vd1: 'VDD − iD1·RD',
      vd2: 'VDD − iD2·RD',
      vod: 'vod = (iD1−iD2)RD',
      bar1Pct: 50,
      bar2Pct: 50,
      accent1: '#1e3a5f',
      accent2: '#1e3a5f',
      m2Off: false,
      sLabel: 'Matched Pair',
    },
  }[step];

  return (
    <svg
      viewBox="0 0 820 254"
      className="w-full h-auto block"
      role="img"
      aria-label={`MOS Differential Pair Schematic Mode ${step}: ${modeConfig.banner}`}
    >
      {/* Top Status Banner */}
      <rect x="18" y="8" width="784" height="26" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.4" />
      <text x="410" y="25" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {modeConfig.banner}
      </text>

      {/* Top +VDD Rail */}
      <line x1="210" y1="50" x2="610" y2="50" stroke="#b91c1c" strokeWidth="2.8" />
      <text x="622" y="54" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +{renderSvgNotation('VDD', 12)}
      </text>

      {/* Left Drain Load RD1 */}
      <line x1="292" y1="50" x2="292" y2="68" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="292" cy="50" r="3.6" fill="#b91c1c" />
      <rect x="282" y="68" width="20" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
      <text x="272" y="90" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RD', 11.5)}
      </text>
      <line x1="292" y1="104" x2="292" y2="140" stroke="#0f172a" strokeWidth="2.2" />

      {/* Right Drain Load RD2 */}
      <line x1="528" y1="50" x2="528" y2="68" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="528" cy="50" r="3.6" fill="#b91c1c" />
      <rect x="518" y="68" width="20" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
      <text x="548" y="90" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RD', 11.5)}
      </text>
      <line x1="528" y1="104" x2="528" y2="140" stroke="#0f172a" strokeWidth="2.2" />

      {/* Left Drain Tap vD1 */}
      <circle cx="292" cy="118" r="3.8" fill={modeConfig.accent1} />
      <line x1="292" y1="118" x2="196" y2="118" stroke={modeConfig.accent1} strokeWidth="2" />
      <circle cx="192" cy="118" r="4" fill="#ffffff" stroke={modeConfig.accent1} strokeWidth="2" />
      <text x="182" y="114" textAnchor="end" fill={modeConfig.accent1} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vD1', 11.5)}
      </text>
      <text x="182" y="129" textAnchor="end" fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(modeConfig.vd1, 10)}
      </text>

      {/* Right Drain Tap vD2 */}
      <circle cx="528" cy="118" r="3.8" fill={modeConfig.accent2} />
      <line x1="528" y1="118" x2="624" y2="118" stroke={modeConfig.accent2} strokeWidth="2" />
      <circle cx="628" cy="118" r="4" fill="#ffffff" stroke={modeConfig.accent2} strokeWidth="2" />
      <text x="638" y="114" fill={modeConfig.accent2 === '#94a3b8' ? '#475569' : modeConfig.accent2} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vD2', 11.5)}
      </text>
      <text x="638" y="129" fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(modeConfig.vd2, 10)}
      </text>

      {/* Differential Output Callout Between Drains */}
      <line x1="306" y1="118" x2="514" y2="118" stroke="#059669" strokeWidth="1.5" strokeDasharray="5 4" />
      <rect x="342" y="103" width="136" height="28" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
      <text x="410" y="121" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(modeConfig.vod, 11)}
      </text>

      {/* Current Labels iD1 & iD2 with down arrows */}
      <line x1="312" y1="68" x2="312" y2="100" stroke={modeConfig.accent1} strokeWidth={1.6 + (modeConfig.bar1Pct / 100) * 1.8} />
      <polygon points="312,104 307,95 317,95" fill={modeConfig.accent1} />
      <text x="322" y="83" fill={modeConfig.accent1} fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('iD1', 10.5)}
      </text>
      <text x="322" y="96" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(modeConfig.id1, 10)}
      </text>

      <line x1="508" y1="68" x2="508" y2="100" stroke={modeConfig.accent2} strokeWidth={modeConfig.m2Off ? 1.4 : 1.6 + (modeConfig.bar2Pct / 100) * 1.8} strokeDasharray={modeConfig.m2Off ? '3 2' : undefined} />
      {!modeConfig.m2Off && <polygon points="508,104 503,95 513,95" fill={modeConfig.accent2} />}
      <text x="498" y="83" textAnchor="end" fill={modeConfig.m2Off ? '#64748b' : modeConfig.accent2} fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('iD2', 10.5)}
      </text>
      <text x="498" y="96" textAnchor="end" fill={modeConfig.m2Off ? '#64748b' : '#334155'} fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(modeConfig.id2, 10)}
      </text>

      {/* Left NMOS M1 */}
      <line x1="198" y1="158" x2="262" y2="158" stroke={modeConfig.accent1} strokeWidth="2.4" />
      <circle cx="192" cy="158" r="4.2" fill="#eef2ff" stroke={modeConfig.accent1} strokeWidth="2.2" />
      <text x="182" y="155" textAnchor="end" fill={modeConfig.accent1} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vG1', 11.5)} = {renderSvgNotation(modeConfig.vg1, 11)}
      </text>
      <text x="182" y="170" textAnchor="end" fill="#64748b" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {modeConfig.bar1Pct}% of {renderSvgNotation('ISS', 9.8)}
      </text>
      <line x1="262" y1="142" x2="262" y2="174" stroke="#0f172a" strokeWidth="3.2" />
      <line x1="270" y1="140" x2="270" y2="176" stroke="#0f172a" strokeWidth="2.4" />
      <line x1="270" y1="144" x2="292" y2="144" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="292" y1="140" x2="292" y2="144" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="270" y1="172" x2="292" y2="172" stroke="#0f172a" strokeWidth="2.2" />
      <polygon points="289,172 280,167 280,177" fill="#0f172a" />
      <text x="242" y="146" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M1', 11.5)}
      </text>

      {/* Right NMOS M2 (Mirrored) */}
      <line x1="558" y1="158" x2="622" y2="158" stroke={modeConfig.m2Off ? '#94a3b8' : modeConfig.accent2} strokeWidth="2.4" />
      <circle cx="628" cy="158" r="4.2" fill="#f8fafc" stroke={modeConfig.m2Off ? '#94a3b8' : modeConfig.accent2} strokeWidth="2.2" />
      <text x="638" y="155" fill={modeConfig.m2Off ? '#64748b' : modeConfig.accent2} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vG2', 11.5)} = {renderSvgNotation(modeConfig.vg2, 11)}
      </text>
      <text x="638" y="170" fill="#64748b" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {modeConfig.bar2Pct}% of {renderSvgNotation('ISS', 9.8)}{modeConfig.m2Off ? ' (OFF)' : ''}
      </text>
      <line x1="558" y1="142" x2="558" y2="174" stroke={modeConfig.m2Off ? '#94a3b8' : '#0f172a'} strokeWidth="3.2" />
      <line x1="550" y1="140" x2="550" y2="176" stroke={modeConfig.m2Off ? '#94a3b8' : '#0f172a'} strokeWidth="2.4" />
      <line x1="550" y1="144" x2="528" y2="144" stroke={modeConfig.m2Off ? '#94a3b8' : '#0f172a'} strokeWidth="2.2" />
      <line x1="528" y1="140" x2="528" y2="144" stroke={modeConfig.m2Off ? '#94a3b8' : '#0f172a'} strokeWidth="2.2" />
      <line x1="550" y1="172" x2="528" y2="172" stroke={modeConfig.m2Off ? '#94a3b8' : '#0f172a'} strokeWidth="2.2" />
      <polygon points="531,172 540,167 540,177" fill={modeConfig.m2Off ? '#94a3b8' : '#0f172a'} />
      <text x="578" y="146" fill={modeConfig.m2Off ? '#64748b' : '#0f172a'} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M2', 11.5)}
      </text>

      {/* Common Source Bus (Node S) */}
      <line x1="292" y1="172" x2="292" y2="188" stroke="#d97706" strokeWidth="2.4" />
      <line x1="528" y1="172" x2="528" y2="188" stroke="#d97706" strokeWidth="2.4" />
      <line x1="292" y1="188" x2="528" y2="188" stroke="#d97706" strokeWidth="2.6" />
      <circle cx="410" cy="188" r="4.5" fill="#d97706" />
      <text x="396" y="180" textAnchor="end" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vS', 10.5)} = {renderSvgNotation(modeConfig.vs, 10.5)}
      </text>
      <text x="424" y="180" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {modeConfig.sLabel}
      </text>

      {/* Tail Current Source ISS -> -VSS */}
      <line x1="410" y1="188" x2="410" y2="200" stroke="#d97706" strokeWidth="2.4" />
      <circle cx="410" cy="214" r="14" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
      <line x1="410" y1="205" x2="410" y2="219" stroke="#b45309" strokeWidth="2" />
      <polygon points="410,224 405,216 415,216" fill="#b45309" />
      <text x="434" y="218" fill="#92400e" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ISS', 11.5)}
      </text>
      <line x1="410" y1="228" x2="410" y2="240" stroke="#0f172a" strokeWidth="2.4" />
      <line x1="360" y1="240" x2="460" y2="240" stroke="#0f172a" strokeWidth="2.6" />
      <circle cx="410" cy="240" r="3.6" fill="#0f172a" />
      <text x="470" y="244" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        −{renderSvgNotation('VSS', 11)}
      </text>

      {/* Current Share Bars (Compact Bottom Strip) */}
      <rect x="28" y="204" width="176" height="14" rx="4" fill="#e2e8f0" />
      <rect x="28" y="204" width={(modeConfig.bar1Pct / 100) * 176} height="14" rx="4" fill={modeConfig.accent1} />
      <text x="116" y="232" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M1', 10)}: {modeConfig.bar1Pct}% · {renderSvgNotation(modeConfig.id1, 10)}
      </text>

      <rect x="616" y="204" width="176" height="14" rx="4" fill="#e2e8f0" />
      <rect x="616" y="204" width={(modeConfig.bar2Pct / 100) * 176} height="14" rx="4" fill={modeConfig.accent2} />
      <text x="704" y="232" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M2', 10)}: {modeConfig.bar2Pct}% · {renderSvgNotation(modeConfig.id2, 10)}
      </text>
    </svg>
  );
};

/* ============================================================================
 * STEP 02: OPERATING MODES & LARGE-SIGNAL ANALYSIS TABS (+ LABORATORY EXERCISE)
 * ==========================================================================*/
type AnalysisStep = 1 | 2 | 3 | 4 | 5;

const ANALYSIS_STEPS: { step: AnalysisStep; shortTitle: string; heading: string }[] = [
  { step: 1, shortTitle: '1. Balanced DC', heading: 'Balanced DC Operation & Node VS' },
  { step: 2, shortTitle: '2. Diff-Mode', heading: 'Differential-Mode Input Operation' },
  { step: 3, shortTitle: '3. Common-Mode', heading: 'Common-Mode Operation & ICMR' },
  { step: 4, shortTitle: '4. Steering', heading: 'Current Steering: Partial & Complete' },
  { step: 5, shortTitle: '5. Equations', heading: 'Large-Signal Current Relationships' },
];

/* ============================================================================
 * MAIN TOPIC 1.9 COMPONENT: THE MOS DIFFERENTIAL PAIR
 * ==========================================================================*/
export const Topic9MosDiffPair: React.FC<Topic9MosDiffPairProps> = ({
  onAskTutor,
  viewMode,
  onViewModeChange,
}) => {
  const [activeBlock, setActiveBlock] = useState<MosDiffBlockId>('pair');
  const [analysisTab, setAnalysisTab] = useState<AnalysisStep | 'lab'>(1);
  const [steeringMode, setSteeringMode] = useState<'partial' | 'full'>('partial');

  // Laboratory Exercise: Current Steering & Common-Mode Range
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

    const vcmMax = vdd - (issMa / 2) * rdKohm + vth;
    const vcmMin = -vss + vcs + vth + vovV;
    const vSApprox = vcmV - (vth + vovV);

    let regionStatus = 'Partial Steering (Both ON)';
    let regionTone: 'emerald' | 'amber' | 'rose' = 'emerald';
    if (vcmV > vcmMax) {
      regionStatus = 'Triode (VCM > VCM(max))';
      regionTone = 'rose';
    } else if (vcmV < vcmMin) {
      regionStatus = 'Tail Starved (VCM < VCM(min))';
      regionTone = 'rose';
    } else if (vidV >= vidMax - 0.001) {
      regionStatus = 'Full Steer Left (M2 ≈ 0, OFF)';
      regionTone = 'amber';
    } else if (vidV <= -vidMax + 0.001) {
      regionStatus = 'Full Steer Right (M1 ≈ 0, OFF)';
      regionTone = 'amber';
    } else if (Math.abs(vidV) < 0.01) {
      regionStatus = 'Balanced (Saturated)';
      regionTone = 'emerald';
    }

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

  const resetLab = () => {
    setVidV(0.0);
    setVcmV(0.0);
    setVovV(0.25);
    setIssMa(1.0);
  };

  if (viewMode === 'design') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102a4c] tracking-tight">
              1.9 The MOS Differential Pair — Numerical Problems
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
              Worked DC biasing, input common-mode range, and large-signal current-steering problems aligned with <strong className="font-semibold text-slate-800">Topic 1.9</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onAskTutor(
                'Help me solve numerical problems on a MOS differential pair, including VOV, grounded-gate node VS, ICMR, and partial or complete current steering.'
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] hover:bg-[#e1ebf7] rounded transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
          >
            ECA Help
          </button>
        </div>

        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              Worked Numerical Problems (DC &amp; Large-Signal)
            </h3>
            {onViewModeChange && (
              <button
                type="button"
                onClick={() => onViewModeChange('studio')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
              >
                Back to Course Content
              </button>
            )}
          </div>
          <div className="p-5 sm:p-6">
            <Topic9NumericalProblems />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102a4c] tracking-tight">
            1.9 The MOS Differential Pair
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            Fundamental circuit configuration, DC biasing, balanced/differential/common-mode operation, and large-signal current steering up to <MathFormula formula="±√2·VOV" />. Small-signal analysis follows in <strong className="font-semibold text-slate-800">Topic 1.10</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Explain how a MOS differential pair divides and steers its tail current ISS across balanced, differential-mode, and common-mode inputs, and why full current steering occurs at |vid| = √2·VOV.'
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
            Overview: The MOS Differential Pair
          </h3>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-sm text-slate-700 leading-relaxed">
              A <strong>MOS differential pair</strong> amplifies the <em>difference</em> between two input voltages while rejecting identical noise or DC shifts applied to both inputs simultaneously. Because integrated-circuit (IC) transistors can be fabricated tightly matched side by side, differential pairs form the foundational input stage of modern analog electronics.
            </p>

            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-snug">
              <li>
                <strong>Common-mode rejection:</strong> Equal noise on both inputs cancels at the differential output.
              </li>
              <li>
                <strong>Direct coupling:</strong> Eliminates large coupling capacitors in monolithic ICs.
              </li>
              <li>
                <strong>Applications:</strong> Op-amp input stages, voltage comparators, high-speed logic &amp; DACs, and precision sensor amplifiers.
              </li>
            </ul>

            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
              <span className="px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-900">
                <KatexExpr latex="v_{id} = V_{G1} - V_{G2}" className="text-[13px] sm:text-[14px]" />
              </span>
              <span className="text-slate-400 font-bold">&amp;</span>
              <span className="px-2.5 py-1 rounded-md bg-rose-50 border border-rose-200 text-rose-900">
                <KatexExpr latex="i_{D1} + i_{D2} = I_{SS}" className="text-[13px] sm:text-[14px]" />
              </span>
              <span className="text-indigo-500 font-bold">⇒</span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900">
                <KatexExpr latex="v_{od} = v_{D2} - v_{D1}" className="text-[13px] sm:text-[14px]" />
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
            <h4 className="text-sm font-bold text-[#102a4c] leading-snug">
              Understanding Threshold Voltage and Overdrive Voltage
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              In DC analysis of a MOS differential amplifier, we need to understand two parts of the gate-to-source voltage (<KatexExpr latex="V_{GS}" className="text-[13.5px]" />):
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <li>
                <strong>Threshold voltage (<KatexExpr latex="V_{\mathrm{th}}" className="text-[13.5px]" />):</strong> The voltage required to form a conducting channel in the NMOS transistor.
              </li>
              <li>
                <strong>Overdrive voltage (<KatexExpr latex="V_{\mathrm{OV}}" className="text-[13.5px]" />):</strong> The additional voltage applied above the threshold voltage that controls how much drain current flows.
              </li>
            </ul>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2 pt-1 text-center">
              <div className="rounded-md border border-sky-200/80 bg-white px-2.5 py-2 flex items-center justify-center">
                <KatexExpr latex="V_{GS} = V_{\mathrm{th}} + V_{\mathrm{OV}}" className="text-[13.5px] font-semibold text-slate-900" />
              </div>
              <div className="rounded-md border border-sky-200/80 bg-white px-2.5 py-2 flex items-center justify-center">
                <KatexExpr latex="I_D = \frac{1}{2}k_n'\!\left(\frac{W}{L}\right)V_{\mathrm{OV}}^2" className="text-[13px] font-semibold text-slate-900" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 01: CIRCUIT CONFIGURATION & INTERACTIVE BLOCK INSPECTOR
       * ==================================================================*/}
      <section
        id="t19-step1"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            1. Circuit Diagram: MOS Differential Pair Architecture and Component Roles
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Select any block below the schematic to highlight its region and inspect its DC and signal-handling role.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Full-Width Projector-Clear Schematic */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <MosDiffSchematicSvg activeBlock={activeBlock} />
            </div>
          </div>

          {/* Unified Block Inspector & Fundamental Properties */}
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div
              className="flex flex-wrap border-b border-slate-200 bg-slate-50/70 px-2"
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
              <h4 className="text-sm font-semibold text-slate-900">
                {formatProseNotation(selectedBlockSpec.title, 't9-bt')}
              </h4>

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
                  <strong>Signal:</strong>{' '}
                  {selectedBlockSpec.signalRole.map((pt, i) => (
                    <React.Fragment key={pt}>
                      {i > 0 && ' '}
                      <RichMathText text={pt} inline />
                    </React.Fragment>
                  ))}
                </li>
              </ul>

              {activeBlock === 'tail' && (
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3 space-y-1">
                    <div className="text-xs font-semibold text-rose-900">
                      Simple Tail Resistor (Limitation)
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                      Shown in parallel with <MathFormula formula="ISS" /> above, a finite tail resistance <MathFormula formula="RSS" /> lets changes in <MathFormula formula="VS" /> alter the total current, shifting both drain voltages and degrading common-mode rejection.
                    </p>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 space-y-1">
                    <div className="text-xs font-semibold text-emerald-900">
                      Active Current Source Compliance
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                      Requires minimum headroom <KatexExpr latex="V_S \ge -V_{SS} + V_{CS}" className="text-[12.5px] font-semibold" /> to keep the tail source in saturation and hold <MathFormula formula="ISS" /> constant.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                FUNDAMENTAL PROPERTIES
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>Complementary currents:</strong> An increase <MathFormula formula="+Δi" /> in one branch causes an equal decrease <MathFormula formula="−Δi" /> in the other.
                </li>
                <li>
                  <strong>Common-mode rejection:</strong> Identical gate voltages produce <MathFormula formula="vod = 0 V" /> within the valid common-mode range.
                </li>
                <li>
                  <strong>Complete steering:</strong> All of <MathFormula formula="ISS" /> shifts to one branch when <MathFormula formula="|vid| ≥ √2·VOV" />.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: OPERATING CONDITIONS, CURRENT STEERING & LABORATORY EXERCISE
       * ==================================================================*/}
      <section
        id="t19-step2"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Operating Modes, Current Steering, and Large-Signal Equations
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step through each operating condition one at a time, examine current redistribution, or switch to the{' '}
            <strong className="font-semibold text-slate-800">Laboratory Exercise</strong> tab.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                {analysisTab === 'lab' ? (
                  <>
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    LABORATORY EXERCISE · CURRENT STEERING &amp; ICMR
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

            {/* 6-Tab Switcher (5 Operating Steps + Laboratory Exercise) */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
              role="tablist"
              aria-label="Inspect MOS differential pair operating conditions or open Laboratory Exercise"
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

            {/* ---------- TAB 1: BALANCED DC OPERATION & NODE VS ---------- */}
            {analysisTab === 1 && (
              <>
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <MosDiffModeDiagram step={1} />
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-indigo-200 p-4 sm:p-5 space-y-3.5">
                  <div className="text-sm sm:text-base font-bold text-slate-900">
                    Step 1 — Balanced DC Operation &amp; Grounded-Gate Source Voltage (<KatexExpr latex="V_S" className="text-[15px]" />)
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    When both gates are grounded (<KatexExpr latex="v_{id} = 0\text{ V}" className="text-[13.5px]" />), matched transistors <MathFormula formula="M1" /> and <MathFormula formula="M2" /> share identical gate and source potentials. The tail current splits equally between both branches, and node <MathFormula formula="S" /> settles below ground to sustain conduction.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-md bg-indigo-50/50 border border-indigo-200/70 px-3 py-2.5 flex flex-col items-center justify-center">
                      <div className="text-[11px] text-slate-500 mb-0.5">Equal drain currents</div>
                      <KatexExpr latex="I_{D1} = I_{D2} = \frac{I_{SS}}{2}" className="text-[14.5px] sm:text-[15.5px] font-semibold" />
                    </div>
                    <div className="rounded-md bg-indigo-50/50 border border-indigo-200/70 px-3 py-2.5 flex flex-col items-center justify-center">
                      <div className="text-[11px] text-slate-500 mb-0.5">Equal drain voltages</div>
                      <KatexExpr latex="V_{D1} = V_{D2} = V_{DD} - \frac{I_{SS}}{2}R_D" className="text-[14px] sm:text-[15px]" />
                    </div>
                    <div className="rounded-md bg-emerald-50/50 border border-emerald-300 px-3 py-2.5 flex flex-col items-center justify-center">
                      <div className="text-[11px] text-emerald-800 mb-0.5">Zero differential output</div>
                      <KatexExpr latex="v_{od} = V_{D2} - V_{D1} = 0\text{ V}" className="text-[14px] sm:text-[15px] font-bold text-emerald-950" />
                    </div>
                  </div>

                  <div className="rounded-lg border border-amber-200 bg-amber-50/60 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                      <strong className="text-amber-950">Grounded-Gate Source Voltage (<MathFormula formula="VG = 0 V" />):</strong>{' '}
                      From <KatexExpr latex="V_{GS} = V_G - V_S" className="text-[13.5px]" />, node <MathFormula formula="S" /> sits below ground to keep both NMOS devices ON (<KatexExpr latex="V_{GS} > V_{\mathrm{th}}" className="text-[13px]" />).
                    </div>
                    <div className="shrink-0 flex justify-center">
                      <EqBox variant="final">
                        <KatexExpr latex="V_S = -(V_{\mathrm{th}} + V_{\mathrm{OV}})" className="text-[15px] sm:text-[16px] font-bold text-[#102a4c]" />
                      </EqBox>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ---------- TAB 2: DIFFERENTIAL-MODE INPUT OPERATION ---------- */}
            {analysisTab === 2 && (
              <>
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <MosDiffModeDiagram step={3} />
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-indigo-200 p-4 sm:p-5 space-y-3.5">
                  <div className="text-sm sm:text-base font-bold text-slate-900">
                    Step 2 — Differential-Mode Input Operation (<KatexExpr latex="v_{id} \ne 0" className="text-[15px]" />)
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    When unequal voltages are applied to the gates, symmetry is broken. Increasing <MathFormula formula="VG1" /> relative to <MathFormula formula="VG2" /> yields <MathFormula formula="VGS1 > VGS2" />, shifting an extra current <MathFormula formula="+Δi" /> into <MathFormula formula="M1" /> while reducing <MathFormula formula="M2" /> by an equal amount <MathFormula formula="−Δi" />.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-md bg-indigo-50/50 border border-indigo-200/70 px-3 py-2.5 flex items-center justify-center">
                      <KatexExpr latex="v_{id} = V_{G1} - V_{G2} = V_{GS1} - V_{GS2}" className="text-[13.5px] sm:text-[14.5px]" />
                    </div>
                    <div className="rounded-md bg-indigo-50/50 border border-indigo-200/70 px-3 py-2.5 flex items-center justify-center">
                      <KatexExpr latex="I_{D1} = \frac{I_{SS}}{2} + \Delta i,\; I_{D2} = \frac{I_{SS}}{2} - \Delta i" className="text-[13.5px] sm:text-[14.5px]" />
                    </div>
                    <div className="rounded-md bg-emerald-50/50 border border-emerald-200 px-3 py-2.5 flex items-center justify-center">
                      <KatexExpr latex="v_{od} = V_{D2} - V_{D1} = 2\Delta i\,R_D" className="text-[13.5px] sm:text-[14.5px] font-semibold text-emerald-950" />
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    As <MathFormula formula="iD1" /> increases, drain voltage <MathFormula formula="vD1" /> drops by <MathFormula formula="Δi·RD" /> while <MathFormula formula="vD2" /> rises by <MathFormula formula="Δi·RD" />. Taking the differential output across both drains doubles the output swing while keeping total current constant at <MathFormula formula="ISS" />.
                  </p>
                </div>
              </>
            )}

            {/* ---------- TAB 3: COMMON-MODE OPERATION & ICMR ---------- */}
            {analysisTab === 3 && (
              <>
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <MosDiffModeDiagram step={2} />
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-indigo-200 p-4 sm:p-5 space-y-3.5">
                  <div className="text-sm sm:text-base font-bold text-slate-900">
                    Step 3 — Common-Mode Input Operation &amp; Input Common-Mode Range (ICMR)
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    When both gates shift together by the same voltage (<KatexExpr latex="V_{G1} = V_{G2} = V_{CM}" className="text-[13.5px]" />), the differential input stays zero. Because the tail source holds total current constant, node <MathFormula formula="S" /> tracks <MathFormula formula="VCM" /> so both gate-to-source voltages and drain currents remain unchanged.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-md bg-sky-50/60 border border-sky-200 px-3 py-2.5 flex flex-col items-center justify-center">
                      <div className="text-[11px] text-slate-500 mb-1">Node S tracking relation</div>
                      <KatexExpr latex="V_S = V_{CM} - V_{GS}" className="text-[14px] sm:text-[15px] font-semibold" />
                    </div>
                    <div className="rounded-md bg-sky-50/60 border border-sky-200 px-3 py-2.5 flex flex-col items-center justify-center">
                      <div className="text-[11px] text-slate-500 mb-1">Upper limit (saturation)</div>
                      <KatexExpr latex="V_{CM(\max)} = V_{DD} - \frac{I_{SS}}{2}R_D + V_{\mathrm{th}}" className="text-[13.5px] sm:text-[14.5px]" />
                    </div>
                    <div className="rounded-md bg-sky-50/60 border border-sky-200 px-3 py-2.5 flex flex-col items-center justify-center">
                      <div className="text-[11px] text-slate-500 mb-1">Lower limit (active tail)</div>
                      <KatexExpr latex="V_{CM(\min)} = -V_{SS} + V_{CS} + V_{\mathrm{th}} + V_{\mathrm{OV}}" className="text-[13.5px] sm:text-[14.5px]" />
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    Inside <MathFormula formula="VCM(min) ≤ VCM ≤ VCM(max)" />, both transistors stay in saturation, the tail source stays active, and <MathFormula formula="vod = 0 V" />. Above <MathFormula formula="VCM(max)" />, <MathFormula formula="M1" /> and <MathFormula formula="M2" /> enter the triode region; below <MathFormula formula="VCM(min)" />, the tail current source loses headroom and <MathFormula formula="ISS" /> drops.
                  </p>
                </div>
              </>
            )}

            {/* ---------- TAB 4: PARTIAL & COMPLETE CURRENT STEERING ---------- */}
            {analysisTab === 4 && (
              <>
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <MosDiffModeDiagram step={steeringMode === 'partial' ? 4 : 5} />
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-indigo-200 p-4 sm:p-5 space-y-3.5">
                  <div className="text-sm sm:text-base font-bold text-slate-900">
                    Step 4 — Current Steering: Partial vs. Complete
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    As <KatexExpr latex="|v_{id}|" className="text-[13.5px]" /> grows, the fixed tail current <MathFormula formula="ISS" /> smoothly shifts from one branch to the other. Select either regime below to inspect its diagram and behavior.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSteeringMode('partial')}
                      className={`text-left rounded-lg border p-3.5 space-y-1.5 transition-colors ${
                        steeringMode === 'partial'
                          ? 'border-indigo-400 bg-indigo-50/70 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-indigo-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-[#102a4c]">
                          Partial Current Steering
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-indigo-800">
                          <KatexExpr latex="0 < |v_{id}| < \sqrt{2}\,V_{\mathrm{OV}}" className="text-[12px]" />
                        </span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                        Both <MathFormula formula="M1" /> and <MathFormula formula="M2" /> remain ON in saturation. The transistor with the higher gate voltage carries more than half of <MathFormula formula="ISS" />, while the other carries the remainder.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSteeringMode('full')}
                      className={`text-left rounded-lg border p-3.5 space-y-1.5 transition-colors ${
                        steeringMode === 'full'
                          ? 'border-rose-400 bg-rose-50/70 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-rose-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-rose-950">
                          Complete Current Steering
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-rose-800">
                          <KatexExpr latex="|v_{id}| \ge \sqrt{2}\,V_{\mathrm{OV}}" className="text-[12px]" />
                        </span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                        For <KatexExpr latex="v_{id} \ge +\sqrt{2}\,V_{\mathrm{OV}}" className="text-[12.5px]" />, <MathFormula formula="M2" /> enters cutoff (<KatexExpr latex="I_{D2} \approx 0" className="text-[12px]" />) and <MathFormula formula="M1" /> carries all of <MathFormula formula="ISS" />. Output clamps at <KatexExpr latex="v_{od} = \pm I_{SS}R_D" className="text-[12px]" />.
                      </p>
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* ---------- TAB 5: LARGE-SIGNAL CURRENT RELATIONSHIPS ---------- */}
            {analysisTab === 5 && (
              <>
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <MosDiffModeDiagram step={6} />
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-indigo-200 p-4 sm:p-5 space-y-3.5">
                  <div className="text-sm sm:text-base font-bold text-slate-900">
                    Step 5 — Essential Large-Signal Current Relationships
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    Combining the matched saturation square-law equations with <KatexExpr latex="i_{D1} + i_{D2} = I_{SS}" className="text-[13.5px]" /> gives the essential relationships governing current steering, output clamping, and input common-mode range.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="md:col-span-2 rounded-lg border border-indigo-200 bg-indigo-50/40 p-4 text-center overflow-x-auto overflow-y-hidden space-y-1.5">
                      <div className="text-xs font-semibold text-indigo-900">
                        1. Large-Signal Drain Currents (both transistors in saturation)
                      </div>
                      <KatexExpr
                        latex="I_{D1,2} = \frac{I_{SS}}{2} \pm \frac{I_{SS}}{2}\frac{v_{id}}{V_{\mathrm{OV}}}\sqrt{1 - \left(\frac{v_{id}}{2V_{\mathrm{OV}}}\right)^2}"
                        className="text-[13.5px] sm:text-[16px] font-semibold text-[#102a4c]"
                      />
                      <p className="text-xs text-slate-700">
                        Valid for <KatexExpr latex="|v_{id}| < \sqrt{2}\,V_{\mathrm{OV}}" className="text-[12px]" />; steers current around <KatexExpr latex="I_{SS}/2" className="text-[12px]" /> while keeping the total fixed at <MathFormula formula="ISS" />.
                      </p>
                    </div>

                    <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3.5 text-center space-y-1.5">
                      <div className="text-xs font-semibold text-rose-900">
                        2. Full Current-Steering Limit
                      </div>
                      <div className="py-0.5">
                        <KatexExpr latex="|v_{id(\max)}| = \sqrt{2}\,V_{\mathrm{OV}}" className="text-[15.5px] font-bold text-rose-950" />
                      </div>
                      <p className="text-xs text-slate-700">
                        Input at which one MOSFET cuts off (<KatexExpr latex="I_D = 0" className="text-[12px]" />) and the other carries all of <MathFormula formula="ISS" />.
                      </p>
                    </div>

                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3.5 text-center space-y-1.5">
                      <div className="text-xs font-semibold text-emerald-900">
                        3. Differential Output Voltage
                      </div>
                      <div className="py-0.5">
                        <KatexExpr latex="v_{od} = v_{D2} - v_{D1} = (i_{D1} - i_{D2})\,R_D" className="text-[14.5px] sm:text-[15px] font-semibold text-emerald-950" />
                      </div>
                      <p className="text-xs text-slate-700">
                        Clamps at <KatexExpr latex="\pm I_{SS}R_D" className="text-[12px]" /> under complete current steering.
                      </p>
                    </div>

                    <div className="rounded-lg border border-sky-200 bg-sky-50/40 p-3.5 text-center space-y-1.5">
                      <div className="text-xs font-semibold text-sky-900">
                        4. Upper Common-Mode Limit
                      </div>
                      <div className="py-0.5">
                        <KatexExpr latex="V_{CM(\max)} = V_{DD} - \frac{I_{SS}}{2}R_D + V_{\mathrm{th}}" className="text-[14px] sm:text-[15px] font-semibold text-sky-950" />
                      </div>
                      <p className="text-xs text-slate-700">
                        Highest common-mode voltage keeping both <MathFormula formula="M1" /> and <MathFormula formula="M2" /> in saturation.
                      </p>
                    </div>

                    <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-3.5 text-center space-y-1.5">
                      <div className="text-xs font-semibold text-amber-900">
                        5. Lower Common-Mode Limit
                      </div>
                      <div className="py-0.5">
                        <KatexExpr latex="V_{CM(\min)} = -V_{SS} + V_{CS} + V_{\mathrm{th}} + V_{\mathrm{OV}}" className="text-[14px] sm:text-[15px] font-semibold text-amber-950" />
                      </div>
                      <p className="text-xs text-slate-700">
                        Lowest common-mode voltage preserving headroom <MathFormula formula="VCS" /> across the tail source.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ---------- TAB 6: LABORATORY EXERCISE ---------- */}
            {analysisTab === 'lab' && (
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                      Laboratory Exercise: Current Redistribution &amp; ICMR
                    </h4>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                      Adjust <MathFormula formula="vid" />, <MathFormula formula="VCM" />, <MathFormula formula="VOV" />, and <MathFormula formula="ISS" /> to observe partial steering, full steering, and ICMR limits (<MathFormula formula="VDD = +2.5 V, VSS = −2.5 V, RD = 2 kΩ" />).
                    </p>
                  </div>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 p-3.5">
                      <div className="text-[11px] font-mono font-semibold text-indigo-800 uppercase">
                        Drain Currents (<MathFormula formula="iD1 / iD2" className="normal-case text-indigo-800" />)
                      </div>
                      <div className="mt-1 text-lg sm:text-xl font-bold font-mono text-indigo-950 tabular-nums">
                        {lab.iD1Ma.toFixed(2)} / {lab.iD2Ma.toFixed(2)} mA
                      </div>
                      <div className="text-xs font-mono text-indigo-700 tabular-nums">
                        Sum = {(lab.iD1Ma + lab.iD2Ma).toFixed(2)} mA
                      </div>
                    </div>

                    <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-3.5">
                      <div className="text-[11px] font-mono font-semibold text-emerald-800 uppercase">
                        Differential Output <MathFormula formula="vod" className="normal-case text-emerald-800" />
                      </div>
                      <div className="mt-1 text-lg sm:text-xl font-bold font-mono text-emerald-950 tabular-nums">
                        {lab.vodV >= 0 ? '+' : ''}
                        {lab.vodV.toFixed(2)} V
                      </div>
                      <div className="text-xs font-mono text-emerald-800 tabular-nums">
                        <MathFormula formula="vD1" className="text-emerald-800" />={lab.vD1V.toFixed(2)}V · <MathFormula formula="vD2" className="text-emerald-800" />={lab.vD2V.toFixed(2)}V
                      </div>
                    </div>

                    <div className="rounded-xl bg-amber-50/60 border border-amber-200 p-3.5">
                      <div className="text-[11px] font-mono font-semibold text-amber-800 uppercase">
                        Steering Limit (<MathFormula formula="√2·VOV" className="normal-case text-amber-800" />)
                      </div>
                      <div className="mt-1 text-lg sm:text-xl font-bold font-mono text-amber-950 tabular-nums">
                        ±{lab.vidMax.toFixed(2)} V
                      </div>
                      <div className="text-xs font-mono text-amber-800 tabular-nums">
                        <MathFormula formula="M1" className="text-amber-800" />: {(lab.frac1 * 100).toFixed(0)}% · <MathFormula formula="M2" className="text-amber-800" />: {(lab.frac2 * 100).toFixed(0)}%
                      </div>
                    </div>

                    <div
                      className={`rounded-xl border p-3.5 ${
                        lab.regionTone === 'emerald'
                          ? 'bg-emerald-50/60 border-emerald-200'
                          : lab.regionTone === 'amber'
                          ? 'bg-amber-50/70 border-amber-200'
                          : 'bg-rose-50/70 border-rose-200'
                      }`}
                    >
                      <div className="text-[11px] font-mono font-semibold text-slate-700 uppercase">
                        Operating State
                      </div>
                      <div
                        className={`mt-1 text-xs sm:text-sm font-bold font-mono leading-snug inline-flex items-center gap-1.5 ${
                          lab.regionTone === 'emerald'
                            ? 'text-emerald-900'
                            : lab.regionTone === 'amber'
                            ? 'text-amber-900'
                            : 'text-rose-900'
                        }`}
                      >
                        {lab.regionTone === 'emerald' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        )}
                        <span>{lab.regionStatus}</span>
                      </div>
                      <div className="text-xs font-mono text-slate-600 tabular-nums">
                        ICMR: [{lab.vcmMin.toFixed(2)}, +{lab.vcmMax.toFixed(2)}] V
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-800 inline-flex flex-wrap items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-indigo-600" />
                        <span>
                          TRANSFER CURVES: <RichMathText text="iD1 / ISS" /> (INDIGO) &amp; <RichMathText text="iD2 / ISS" /> (EMERALD)
                        </span>
                      </span>
                      <span className="font-mono text-slate-700 font-semibold tabular-nums">
                        Node S: {lab.vSApprox >= 0 ? '+' : ''}
                        {lab.vSApprox.toFixed(2)} V
                      </span>
                    </div>

                    <svg
                      viewBox="0 0 680 226"
                      className="w-full max-h-[255px] h-auto block mx-auto"
                      role="img"
                      aria-label="Normalized MOS differential pair current-steering curves showing iD1/ISS and iD2/ISS versus vid/VOV with live operating point and tail split bars"
                    >
                      <rect x={lab.negLimX} y="26" width={lab.posLimX - lab.negLimX} height="160" fill="#eef2ff" opacity="0.65" />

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

                      <line x1="56" y1="186" x2="456" y2="186" stroke="#0f172a" strokeWidth="2" />
                      <line x1="56" y1="22" x2="56" y2="186" stroke="#0f172a" strokeWidth="2" />

                      <path d={lab.path1} fill="none" stroke="#4f46e5" strokeWidth="3.2" strokeLinejoin="round" />
                      <path d={lab.path2} fill="none" stroke="#059669" strokeWidth="3.2" strokeLinejoin="round" />

                      <text x="414" y="42" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        {renderSvgNotation('iD1', 11)}
                      </text>
                      <text x="86" y="42" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        {renderSvgNotation('iD2', 11)}
                      </text>

                      <line x1={lab.opX} y1="26" x2={lab.opX} y2="186" stroke="#e11d48" strokeWidth="1.6" strokeDasharray="3 3" />
                      <circle cx={lab.opX} cy={lab.opY1} r="5.5" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
                      <circle cx={lab.opX} cy={lab.opY2} r="5.5" fill="#059669" stroke="#ffffff" strokeWidth="2" />

                      <line x1="484" y1="18" x2="484" y2="206" stroke="#cbd5e1" strokeWidth="1.4" strokeDasharray="4 4" />

                      <text x="582" y="24" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        TAIL SPLIT ({issMa.toFixed(1)} mA)
                      </text>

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

                  <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-200/60">
                      <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                        OPERATING CONTROLS
                      </div>

                      <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-white border border-indigo-200 rounded-lg">
                        <button
                          type="button"
                          onClick={() => applyPreset('balanced')}
                          className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                        >
                          Balanced
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSteeringMode('partial');
                            applyPreset('linear');
                          }}
                          className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                        >
                          Partial Steer
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSteeringMode('full');
                            applyPreset('fullsteer');
                          }}
                          className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                        >
                          Full Steer
                        </button>
                        <button
                          type="button"
                          onClick={() => applyPreset('cm')}
                          className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                        >
                          Common-Mode
                        </button>
                        <button
                          type="button"
                          onClick={resetLab}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors whitespace-nowrap"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Reset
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

      {/* ====================================================================
       * STEP 03: REVISION SUMMARY, TRANSITION TO TOPIC 1.10 & ASSESSMENT QUIZ
       * ==================================================================*/}
      {analysisTab === 5 && (
      <section
        id="t19-step3"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            3. Revision Summary and Next Topic
          </h3>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Concise Revision Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="px-4 py-2.5">Operating Mode</th>
                  <th className="px-4 py-2.5">Input Condition</th>
                  <th className="px-4 py-2.5">Branch Currents</th>
                  <th className="px-4 py-2.5">Output &amp; State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-[#102a4c]">Balanced DC</td>
                  <td className="px-4 py-2.5"><KatexExpr latex="V_{G1} = V_{G2} = 0" className="text-[13px]" /></td>
                  <td className="px-4 py-2.5"><KatexExpr latex="I_{D1} = I_{D2} = I_{SS}/2" className="text-[13px]" /></td>
                  <td className="px-4 py-2.5"><KatexExpr latex="v_{od} = 0,\; V_S = -(V_{\mathrm{th}}+V_{\mathrm{OV}})" className="text-[13px]" /></td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-[#102a4c]">Differential-Mode</td>
                  <td className="px-4 py-2.5"><KatexExpr latex="v_{id} = V_{G1} - V_{G2} \ne 0" className="text-[13px]" /></td>
                  <td className="px-4 py-2.5"><KatexExpr latex="I_{SS}/2 \pm \Delta i" className="text-[13px]" /></td>
                  <td className="px-4 py-2.5"><KatexExpr latex="v_{od} = 2\Delta i\,R_D" className="text-[13px]" /></td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-[#102a4c]">Common-Mode</td>
                  <td className="px-4 py-2.5"><KatexExpr latex="V_{G1} = V_{G2} = V_{CM}" className="text-[13px]" /></td>
                  <td className="px-4 py-2.5"><KatexExpr latex="I_{D1} = I_{D2} = I_{SS}/2" className="text-[13px]" /></td>
                  <td className="px-4 py-2.5"><KatexExpr latex="v_{od} = 0" className="text-[13px]" /> (within ICMR)</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-indigo-900">Partial Steering</td>
                  <td className="px-4 py-2.5"><KatexExpr latex="0 < |v_{id}| < \sqrt{2}\,V_{\mathrm{OV}}" className="text-[13px]" /></td>
                  <td className="px-4 py-2.5">Unequal, sum = <MathFormula formula="ISS" /></td>
                  <td className="px-4 py-2.5">Both <MathFormula formula="M1, M2" /> saturated</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-rose-900">Complete Steering</td>
                  <td className="px-4 py-2.5"><KatexExpr latex="|v_{id}| \ge \sqrt{2}\,V_{\mathrm{OV}}" className="text-[13px]" /></td>
                  <td className="px-4 py-2.5">100% / 0% of <MathFormula formula="ISS" /></td>
                  <td className="px-4 py-2.5">One OFF; <KatexExpr latex="v_{od} = \pm I_{SS}R_D" className="text-[13px]" /></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Exact Required Transition to Topic 1.10 */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-indigo-900">
              Transition to Topic 1.10 — Small-Signal Operation
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              We have studied how a MOS differential pair divides and steers its tail current according to the input voltage difference. In the next topic, we will examine how small changes around the balanced operating point produce output voltage changes. This is called small-signal analysis.
            </p>
          </div>
        </div>
      </section>
      )}
    </div>
  );
};
