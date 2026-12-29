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
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';
import { DerivationBoard, EqBox, KatexExpr } from './DerivationBoard';
import { Topic9NumericalProblems } from './Topic9NumericalAndQuiz';
import { MosDiffModeExcitationSvg, MosCommonModeExcitationSvg } from './MosDiffModeDiagrams';

interface Topic9MosDiffPairProps {
  onAskTutor: (prompt: string) => void;
  viewMode?: 'studio' | 'design';
  onViewModeChange?: (mode: 'studio' | 'design') => void;
}

export type MosDiffBlockId = 'pair' | 'loads' | 'nodeS' | 'tail' | 'ports';
export type MosDiffSchematicMode =
  | 'base'
  | 'balanced'
  | 'diffA'
  | 'diffB'
  | 'commonMode'
  | 'partial'
  | 'complete'
  | 'smallSignalStart';

type AnalysisStep = 1 | 2 | 3 | 4 | 5;

interface BlockSpec {
  id: MosDiffBlockId;
  tabLabel: string;
  title: string;
  functionPoints: string[];
  note: string;
}

const MOS_DIFF_BLOCKS: BlockSpec[] = [
  {
    id: 'pair',
    tabLabel: 'M1 & M2',
    title: 'Matched NMOS Transistors (M1 and M2)',
    functionPoints: [
      'Form the symmetrical input pair with identical channel dimensions (W/L) and threshold voltage VTH.',
      'Convert the gate voltage difference Vid = VG1 − VG2 into equal and opposite changes in drain currents ID1 and ID2 (when one rises, the other falls).',
    ],
    note: 'Matching both transistors on the same IC die ensures balanced operation when VG1 = VG2.',
  },
  {
    id: 'loads',
    tabLabel: 'RD1 & RD2',
    title: 'Matched Drain Load Resistors (RD1 and RD2)',
    functionPoints: [
      'Connect each drain to the positive supply rail +VDD to convert drain current into output voltage.',
      'Produce equal drain voltages VD1 = VD2 during balanced operation (when VG1 = VG2 and both currents are equal), provided RD1 = RD2 = RD.',
    ],
    note: 'Higher drain current through a branch increases the drop ID·RD and lowers that drain voltage.',
  },
  {
    id: 'nodeS',
    tabLabel: 'Node S & Rails',
    title: 'Common-Source Node S and Supply Rails (+VDD, −VSS)',
    functionPoints: [
      'Ties the sources of M1 and M2 together so their currents sum directly into the tail source: ID1 + ID2 = ISS.',
      'Dual supply rails (+VDD and −VSS) give enough supply voltage space so both transistors stay in saturation (the region where gate voltage controls current) and share equal DC current (ISS/2) when VG1 = VG2.',
    ],
    note: 'With grounded gates (VG1 = VG2 = 0 V), node S automatically settles at VS = −(VTH + VOV).',
  },
  {
    id: 'tail',
    tabLabel: 'ISS & RSS',
    title: 'Tail Current Source (ISS) and Tail Resistance (RSS)',
    functionPoints: [
      'ISS sets the fixed total current shared by M1 and M2 so that ID1 + ID2 = ISS at all times.',
      'RSS represents the parallel finite output resistance of a practical tail source (ideal source: RSS → ∞).',
    ],
    note: 'A constant tail current keeps both drain currents steady when both gate inputs rise or fall together.',
  },
  {
    id: 'ports',
    tabLabel: 'VG1 / VG2 & VD1 / VD2',
    title: 'Gate Input Terminals (VG1, VG2) and Drain Outputs (VD1, VD2)',
    functionPoints: [
      'VG1 and VG2 receive the two input voltages whose difference is Vid = VG1 − VG2.',
      'VD1 and VD2 provide the two output voltages; the differential output is Vod = VD2 − VD1.',
    ],
    note: 'MOSFET gates are insulated, so almost zero DC current enters VG1 or VG2.',
  },
];

/* ============================================================================
 * CANONICAL BASE NMOS DIFFERENTIAL PAIR SCHEMATIC (REUSED BY TOPIC 1.9 & 1.10)
 * ==========================================================================*/
interface MosDiffBaseSchematicSvgProps {
  activeBlock?: MosDiffBlockId | null;
  mode?: MosDiffSchematicMode;
  showRss?: boolean;
  bannerText?: string;
  showCurrentBars?: boolean;
}

export const MosDiffBaseSchematicSvg: React.FC<MosDiffBaseSchematicSvgProps> = ({
  activeBlock = null,
  mode = 'base',
  showRss = true,
  bannerText,
  showCurrentBars = false,
}) => {
  const isPair = activeBlock === 'pair';
  const isTail = activeBlock === 'tail';
  const isLoads = activeBlock === 'loads';
  const isNodeS = activeBlock === 'nodeS';
  const isPorts = activeBlock === 'ports';

  const modeCfg = {
    base: {
      banner: '',
      vg1: 'VG1',
      vg2: 'VG2',
      vd1: 'VD1',
      vd2: 'VD2',
      vod: 'Vod = VD2 − VD1',
      id1: 'ID1',
      id2: 'ID2',
      vs: 'VS',
      pct1: 50,
      pct2: 50,
      c1: '#4338ca',
      c2: '#059669',
      w1: 2.2,
      w2: 2.2,
      m1Off: false,
      m2Off: false,
      vd1Note: '',
      vd2Note: '',
    },
    balanced: {
      banner: 'BALANCED OPERATION:  VG1 = VG2  ⇒  ID1 = ID2 = ISS / 2  ⇒  VD1 = VD2',
      vg1: 'VG1 = 0 V',
      vg2: 'VG2 = 0 V',
      vd1: 'VD1',
      vd2: 'VD2',
      vod: 'Vod = 0 V',
      id1: 'ISS / 2',
      id2: 'ISS / 2',
      vs: 'VS = −(VTH+VOV)',
      pct1: 50,
      pct2: 50,
      c1: '#4338ca',
      c2: '#4338ca',
      w1: 2.5,
      w2: 2.5,
      m1Off: false,
      m2Off: false,
      vd1Note: 'VDD−(ISS/2)RD',
      vd2Note: 'VDD−(ISS/2)RD',
    },
    diffA: {
      banner: 'CASE A (VG1 > VG2, Vid > 0):  ID1 ↑   |   ID2 ↓   |   VD1 ↓   |   VD2 ↑',
      vg1: 'VG1 (↑)',
      vg2: 'VG2 (↓)',
      vd1: 'VD1 ↓',
      vd2: 'VD2 ↑',
      vod: 'Vod > 0 (+)',
      id1: 'ISS/2 + ΔI',
      id2: 'ISS/2 − ΔI',
      vs: 'VS',
      pct1: 70,
      pct2: 30,
      c1: '#4f46e5',
      c2: '#94a3b8',
      w1: 3.8,
      w2: 1.8,
      m1Off: false,
      m2Off: false,
      vd1Note: 'Drops (−ΔI·RD)',
      vd2Note: 'Rises (+ΔI·RD)',
    },
    diffB: {
      banner: 'CASE B (VG1 < VG2, Vid < 0):  ID1 ↓   |   ID2 ↑   |   VD1 ↑   |   VD2 ↓',
      vg1: 'VG1 (↓)',
      vg2: 'VG2 (↑)',
      vd1: 'VD1 ↑',
      vd2: 'VD2 ↓',
      vod: 'Vod < 0 (−)',
      id1: 'ISS/2 − ΔI',
      id2: 'ISS/2 + ΔI',
      vs: 'VS',
      pct1: 30,
      pct2: 70,
      c1: '#94a3b8',
      c2: '#059669',
      w1: 1.8,
      w2: 3.8,
      m1Off: false,
      m2Off: false,
      vd1Note: 'Rises (+ΔI·RD)',
      vd2Note: 'Drops (−ΔI·RD)',
    },
    commonMode: {
      banner: 'COMMON-MODE (VG1 = VG2 = VCM):  BOTH TRACK VCM  ⇒  ID1 = ID2 = ISS / 2',
      vg1: 'VCM',
      vg2: 'VCM',
      vd1: 'VD1',
      vd2: 'VD2',
      vod: 'Vod = 0 V',
      id1: 'ISS / 2',
      id2: 'ISS / 2',
      vs: 'VS = VCM − VGS',
      pct1: 50,
      pct2: 50,
      c1: '#0284c7',
      c2: '#0284c7',
      w1: 2.5,
      w2: 2.5,
      m1Off: false,
      m2Off: false,
      vd1Note: 'Unchanged',
      vd2Note: 'Unchanged',
    },
    partial: {
      banner: 'PARTIAL STEERING (0 < |Vid| < √2·VOV):  BOTH M1 & M2 IN SATURATION',
      vg1: 'VG1 (+)',
      vg2: 'VG2 (−)',
      vd1: 'VD1 ↓',
      vd2: 'VD2 ↑',
      vod: 'Vod ≈ +0.58·ISS·RD',
      id1: '0.79·ISS',
      id2: '0.21·ISS',
      vs: 'VS',
      pct1: 79,
      pct2: 21,
      c1: '#4f46e5',
      c2: '#059669',
      w1: 3.9,
      w2: 1.7,
      m1Off: false,
      m2Off: false,
      vd1Note: 'VDD−0.79·ISS·RD',
      vd2Note: 'VDD−0.21·ISS·RD',
    },
    complete: {
      banner: 'COMPLETE STEERING (Vid ≥ +√2·VOV):  M1 CARRIES ISS,  M2 IS CUT OFF',
      vg1: 'VG1 (High)',
      vg2: 'VG2 (Low)',
      vd1: 'VD1 (Min)',
      vd2: 'VD2 = VDD',
      vod: 'Vod = +ISS·RD',
      id1: 'ISS (100%)',
      id2: '0 (OFF)',
      vs: 'VS = VG1 − VGS1',
      pct1: 100,
      pct2: 0,
      c1: '#e11d48',
      c2: '#94a3b8',
      w1: 4.2,
      w2: 1.4,
      m1Off: false,
      m2Off: true,
      vd1Note: 'VDD−ISS·RD',
      vd2Note: 'VDD (No drop)',
    },
    smallSignalStart: {
      banner: 'STARTING CIRCUIT (FROM TOPIC 1.9):  BIAS AT ID1 = ID2 = ISS / 2,  APPLY vg1 & vg2',
      vg1: 'VG1 + vg1',
      vg2: 'VG2 + vg2',
      vd1: 'VD1 + vd1',
      vd2: 'VD2 + vd2',
      vod: 'vod = vd2 − vd1',
      id1: 'ID + id1',
      id2: 'ID + id2',
      vs: 'VS + vs',
      pct1: 50,
      pct2: 50,
      c1: '#4338ca',
      c2: '#059669',
      w1: 2.5,
      w2: 2.5,
      m1Off: false,
      m2Off: false,
      vd1Note: '',
      vd2Note: '',
    },
  }[mode];

  const activeBanner = bannerText ?? modeCfg.banner;
  const hasBanner = Boolean(activeBanner);
  const offsetY = hasBanner ? 32 : 0;
  const viewH = 336 + offsetY + (showCurrentBars ? 40 : 0);

  return (
    <svg
      viewBox={`0 0 820 ${viewH}`}
      className="w-full h-auto block"
      role="img"
      aria-label="NMOS Differential Pair schematic with matched transistors M1 and M2, gate inputs VG1 and VG2, drain resistors RD1 and RD2, supply rails +VDD and -VSS, common-source node S voltage VS, drain outputs VD1 and VD2, tail current source ISS, optional tail resistance RSS, and tail source voltage VCS with positive polarity at node S and negative polarity at -VSS"
    >
      {/* Optional Mode Banner */}
      {hasBanner && (
        <g>
          <rect
            x="24"
            y="8"
            width="772"
            height="28"
            rx="6"
            fill={
              mode === 'complete'
                ? '#fff1f2'
                : mode === 'commonMode'
                  ? '#f0f9ff'
                  : '#eef2ff'
            }
            stroke={
              mode === 'complete'
                ? '#fda4af'
                : mode === 'commonMode'
                  ? '#7dd3fc'
                  : '#a5b4fc'
            }
            strokeWidth="1.5"
          />
          <text
            x="410"
            y="26"
            textAnchor="middle"
            fill={
              mode === 'complete'
                ? '#9f1239'
                : mode === 'commonMode'
                  ? '#0c4a6e'
                  : '#312e81'
            }
            fontSize="11.5"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            {renderSvgNotation(activeBanner, 11.5)}
          </text>
        </g>
      )}

      <g transform={`translate(0, ${offsetY})`}>
        {/* Interactive Highlight Frames */}
        {isLoads && (
          <rect
            x="220"
            y="36"
            width="380"
            height="68"
            rx="10"
            fill="#ecfdf5"
            stroke="#059669"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />
        )}
        {isPair && (
          <rect
            x="224"
            y="138"
            width="372"
            height="70"
            rx="10"
            fill="#eef2ff"
            stroke="#4f46e5"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />
        )}
        {isNodeS && (
          <rect
            x="256"
            y="209"
            width="308"
            height="32"
            rx="8"
            fill="#fffbeb"
            stroke="#d97706"
            strokeWidth="2.2"
          />
        )}
        {isTail && (
          <rect
            x={showRss ? 286 : 316}
            y="238"
            width={showRss ? 248 : 188}
            height="76"
            rx="10"
            fill="#fef2f2"
            stroke="#e11d48"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />
        )}
        {isPorts && (
          <>
            <rect
              x="46"
              y="92"
              width="160"
              height="104"
              rx="10"
              fill="#f0f9ff"
              stroke="#0284c7"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <rect
              x="614"
              y="92"
              width="160"
              height="104"
              rx="10"
              fill="#f0f9ff"
              stroke="#0284c7"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          </>
        )}

        {/* Top +VDD Rail */}
        <line x1="210" y1="22" x2="610" y2="22" stroke="#b91c1c" strokeWidth="3" />
        <text
          x="622"
          y="27"
          fill="#b91c1c"
          fontSize="14"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          +{renderSvgNotation('VDD', 14)}
        </text>

        {/* Bottom -VSS Rail */}
        <line x1="290" y1="322" x2="530" y2="322" stroke="#0f172a" strokeWidth="3" />
        <text
          x="542"
          y="327"
          fill="#0f172a"
          fontSize="14"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          −{renderSvgNotation('VSS', 14)}
        </text>

        {/* LEFT BRANCH (M1, RD1) at x = 290 */}
        <line x1="290" y1="22" x2="290" y2="48" stroke="#0f172a" strokeWidth="2.4" />
        <circle cx="290" cy="22" r="3.6" fill="#b91c1c" />
        <rect
          x="279"
          y="48"
          width="22"
          height="44"
          rx="3"
          fill="#ffffff"
          stroke={isLoads ? '#059669' : '#0f172a'}
          strokeWidth="2.2"
        />
        <text
          x="268"
          y="75"
          textAnchor="end"
          fill="#0f172a"
          fontSize="13.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation('RD1', 13.5)}
        </text>
        <line x1="290" y1="92" x2="290" y2="156" stroke="#0f172a" strokeWidth="2.4" />

        {/* ID1 Current Arrow & Label */}
        <line
          x1="312"
          y1="52"
          x2="312"
          y2="90"
          stroke={modeCfg.m1Off ? '#94a3b8' : modeCfg.c1}
          strokeWidth={modeCfg.w1}
          strokeDasharray={modeCfg.m1Off ? '3 2' : undefined}
        />
        {!modeCfg.m1Off && (
          <polygon points="312,96 307,87 317,87" fill={modeCfg.c1} />
        )}
        <text
          x="324"
          y="75"
          fill={modeCfg.m1Off ? '#64748b' : modeCfg.c1}
          fontSize="12"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(modeCfg.id1, 12)}
        </text>

        {/* Drain Output Node VD1 */}
        <circle cx="290" cy="112" r="4.5" fill={modeCfg.c1} />
        <line x1="290" y1="112" x2="200" y2="112" stroke={modeCfg.c1} strokeWidth="2.4" />
        <circle cx="194" cy="112" r="4.5" fill="#ffffff" stroke={modeCfg.c1} strokeWidth="2.4" />
        <text
          x="182"
          y={modeCfg.vd1Note ? '111' : '117'}
          textAnchor="end"
          fill={modeCfg.c1 === '#94a3b8' ? '#475569' : modeCfg.c1}
          fontSize="14"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(modeCfg.vd1, 14)}
        </text>
        {modeCfg.vd1Note && (
          <text
            x="182"
            y="128"
            textAnchor="end"
            fill="#475569"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="IBM Plex Mono, monospace"
          >
            {renderSvgNotation(modeCfg.vd1Note, 10.5)}
          </text>
        )}

        {/* NMOS M1 Symbol */}
        <line x1="158" y1="174" x2="254" y2="174" stroke={modeCfg.c1} strokeWidth="2.6" />
        <circle cx="152" cy="174" r="5" fill="#ffffff" stroke={modeCfg.c1} strokeWidth="2.6" />
        <text
          x="138"
          y="179"
          textAnchor="end"
          fill={modeCfg.c1 === '#94a3b8' ? '#475569' : modeCfg.c1}
          fontSize="13.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(modeCfg.vg1, 13.5)}
        </text>
        <line
          x1="254"
          y1="154"
          x2="254"
          y2="194"
          stroke={modeCfg.m1Off ? '#94a3b8' : '#0f172a'}
          strokeWidth="3"
        />
        <line
          x1="264"
          y1="150"
          x2="264"
          y2="198"
          stroke={modeCfg.m1Off ? '#94a3b8' : '#0f172a'}
          strokeWidth="2.8"
        />
        <line
          x1="264"
          y1="156"
          x2="290"
          y2="156"
          stroke={modeCfg.m1Off ? '#94a3b8' : '#0f172a'}
          strokeWidth="2.4"
        />
        <line
          x1="264"
          y1="192"
          x2="290"
          y2="192"
          stroke={modeCfg.m1Off ? '#94a3b8' : '#0f172a'}
          strokeWidth="2.4"
        />
        <polygon
          points="274,187 284,192 274,197"
          fill={modeCfg.m1Off ? '#94a3b8' : '#0f172a'}
        />
        <text
          x="306"
          y="179"
          fill={modeCfg.m1Off ? '#64748b' : '#3730a3'}
          fontSize="14"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation('M1', 14)}
          {modeCfg.m1Off ? ' (OFF)' : ''}
        </text>

        {/* RIGHT BRANCH (M2, RD2) at x = 530 */}
        <line x1="530" y1="22" x2="530" y2="48" stroke="#0f172a" strokeWidth="2.4" />
        <circle cx="530" cy="22" r="3.6" fill="#b91c1c" />
        <rect
          x="519"
          y="48"
          width="22"
          height="44"
          rx="3"
          fill="#ffffff"
          stroke={isLoads ? '#059669' : '#0f172a'}
          strokeWidth="2.2"
        />
        <text
          x="552"
          y="75"
          fill="#0f172a"
          fontSize="13.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation('RD2', 13.5)}
        </text>
        <line x1="530" y1="92" x2="530" y2="156" stroke="#0f172a" strokeWidth="2.4" />

        {/* ID2 Current Arrow & Label */}
        <line
          x1="508"
          y1="52"
          x2="508"
          y2="90"
          stroke={modeCfg.m2Off ? '#94a3b8' : modeCfg.c2}
          strokeWidth={modeCfg.w2}
          strokeDasharray={modeCfg.m2Off ? '3 2' : undefined}
        />
        {!modeCfg.m2Off && (
          <polygon points="508,96 503,87 513,87" fill={modeCfg.c2} />
        )}
        <text
          x="496"
          y="75"
          textAnchor="end"
          fill={modeCfg.m2Off ? '#64748b' : modeCfg.c2}
          fontSize="12"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(modeCfg.id2, 12)}
        </text>

        {/* Drain Output Node VD2 */}
        <circle cx="530" cy="112" r="4.5" fill={modeCfg.m2Off ? '#94a3b8' : modeCfg.c2} />
        <line
          x1="530"
          y1="112"
          x2="620"
          y2="112"
          stroke={modeCfg.m2Off ? '#94a3b8' : modeCfg.c2}
          strokeWidth="2.4"
        />
        <circle
          cx="626"
          cy="112"
          r="4.5"
          fill="#ffffff"
          stroke={modeCfg.m2Off ? '#94a3b8' : modeCfg.c2}
          strokeWidth="2.4"
        />
        <text
          x="638"
          y={modeCfg.vd2Note ? '111' : '117'}
          fill={modeCfg.c2 === '#94a3b8' ? '#475569' : modeCfg.c2}
          fontSize="14"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(modeCfg.vd2, 14)}
        </text>
        {modeCfg.vd2Note && (
          <text
            x="638"
            y="128"
            fill="#475569"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="IBM Plex Mono, monospace"
          >
            {renderSvgNotation(modeCfg.vd2Note, 10.5)}
          </text>
        )}

        {/* Mirrored NMOS M2 Symbol */}
        <line
          x1="566"
          y1="174"
          x2="662"
          y2="174"
          stroke={modeCfg.m2Off ? '#94a3b8' : modeCfg.c2}
          strokeWidth="2.6"
        />
        <circle
          cx="668"
          cy="174"
          r="5"
          fill="#ffffff"
          stroke={modeCfg.m2Off ? '#94a3b8' : modeCfg.c2}
          strokeWidth="2.6"
        />
        <text
          x="682"
          y="179"
          fill={modeCfg.m2Off ? '#64748b' : modeCfg.c2}
          fontSize="13.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(modeCfg.vg2, 13.5)}
        </text>
        <line
          x1="566"
          y1="154"
          x2="566"
          y2="194"
          stroke={modeCfg.m2Off ? '#94a3b8' : '#0f172a'}
          strokeWidth="3"
        />
        <line
          x1="556"
          y1="150"
          x2="556"
          y2="198"
          stroke={modeCfg.m2Off ? '#94a3b8' : '#0f172a'}
          strokeWidth="2.8"
        />
        <line
          x1="530"
          y1="156"
          x2="556"
          y2="156"
          stroke={modeCfg.m2Off ? '#94a3b8' : '#0f172a'}
          strokeWidth="2.4"
        />
        <line
          x1="530"
          y1="192"
          x2="556"
          y2="192"
          stroke={modeCfg.m2Off ? '#94a3b8' : '#0f172a'}
          strokeWidth="2.4"
        />
        <polygon
          points="546,187 536,192 546,197"
          fill={modeCfg.m2Off ? '#94a3b8' : '#0f172a'}
        />
        <text
          x="514"
          y="179"
          textAnchor="end"
          fill={modeCfg.m2Off ? '#64748b' : '#047857'}
          fontSize="14"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation('M2', 14)}
          {modeCfg.m2Off ? ' (OFF)' : ''}
        </text>

        {/* Differential Output Callout Between Drains */}
        <line
          x1="296"
          y1="112"
          x2="524"
          y2="112"
          stroke="#059669"
          strokeWidth="1.4"
          strokeDasharray="5 4"
        />
        <rect
          x="336"
          y="97"
          width="148"
          height="30"
          rx="6"
          fill="#ecfdf5"
          stroke="#059669"
          strokeWidth="1.7"
        />
        <text
          x="410"
          y="116"
          textAnchor="middle"
          fill="#065f46"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(modeCfg.vod, 11.5)}
        </text>

        {/* COMMON-SOURCE NODE S */}
        <line x1="290" y1="192" x2="290" y2="230" stroke="#0f172a" strokeWidth="2.6" />
        <line x1="530" y1="192" x2="530" y2="230" stroke="#0f172a" strokeWidth="2.6" />
        <line x1="290" y1="230" x2="530" y2="230" stroke="#d97706" strokeWidth="3.2" />
        <circle cx="410" cy="230" r="5" fill="#d97706" />
        <text
          x="410"
          y="222"
          textAnchor="middle"
          fill="#92400e"
          fontSize="12"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          Node S ({renderSvgNotation(modeCfg.vs, 12)})
        </text>

        {/* Tail Current Source Voltage VCS with Polarity (+ at Node S, − at −VSS) */}
        <g aria-label="VCS voltage across tail current source with plus at Node S and minus at negative supply -VSS">
          <line x1="258" y1="230" x2="290" y2="230" stroke="#92400e" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1="258" y1="322" x2="290" y2="322" stroke="#0f172a" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1="266" y1="237" x2="266" y2="315" stroke="#0f766e" strokeWidth="1.8" />
          <polygon points="266,231 262.5,239 269.5,239" fill="#0f766e" />
          <polygon points="266,321 262.5,313 269.5,313" fill="#0f766e" />
          <text
            x="276"
            y="247"
            textAnchor="middle"
            fill="#0f766e"
            fontSize="14"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            +
          </text>
          <text
            x="276"
            y="316"
            textAnchor="middle"
            fill="#0f766e"
            fontSize="14"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            −
          </text>
          <text
            x="252"
            y="281"
            textAnchor="end"
            fill="#0f766e"
            fontSize="13.5"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            {renderSvgNotation('VCS', 13.5)}
          </text>
        </g>

        {/* TAIL CURRENT SOURCE ISS (and optional parallel RSS) */}
        <line x1="410" y1="230" x2="410" y2="244" stroke="#e11d48" strokeWidth="2.4" />
        {showRss ? (
          <>
            <line x1="368" y1="244" x2="452" y2="244" stroke="#e11d48" strokeWidth="2.4" />
            {/* Ideal ISS branch */}
            <line x1="368" y1="244" x2="368" y2="254" stroke="#e11d48" strokeWidth="2.4" />
            <circle cx="368" cy="276" r="22" fill="#ffffff" stroke="#e11d48" strokeWidth="2.6" />
            <line x1="368" y1="262" x2="368" y2="288" stroke="#e11d48" strokeWidth="2.6" />
            <polygon points="362,282 374,282 368,292" fill="#e11d48" />
            <line x1="368" y1="298" x2="368" y2="308" stroke="#e11d48" strokeWidth="2.4" />
            <text
              x="337"
              y="281"
              textAnchor="end"
              fill="#be123c"
              fontSize="13.5"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              {renderSvgNotation('ISS', 13.5)}
            </text>

            {/* Parallel finite tail resistance RSS */}
            <line
              x1="452"
              y1="244"
              x2="452"
              y2="255"
              stroke={isTail ? '#e11d48' : '#475569'}
              strokeWidth="2.2"
            />
            <rect
              x="441"
              y="255"
              width="22"
              height="42"
              rx="3"
              fill="#ffffff"
              stroke={isTail ? '#e11d48' : '#475569'}
              strokeWidth="2.2"
            />
            <line
              x1="452"
              y1="297"
              x2="452"
              y2="308"
              stroke={isTail ? '#e11d48' : '#475569'}
              strokeWidth="2.2"
            />
            <text
              x="474"
              y="281"
              fill={isTail ? '#be123c' : '#334155'}
              fontSize="13"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              {renderSvgNotation('RSS', 13)}
            </text>
            <line x1="368" y1="308" x2="452" y2="308" stroke="#e11d48" strokeWidth="2.4" />
            <line x1="410" y1="308" x2="410" y2="322" stroke="#e11d48" strokeWidth="2.4" />
          </>
        ) : (
          <>
            <line x1="410" y1="244" x2="410" y2="254" stroke="#e11d48" strokeWidth="2.4" />
            <circle cx="410" cy="276" r="22" fill="#ffffff" stroke="#e11d48" strokeWidth="2.6" />
            <line x1="410" y1="262" x2="410" y2="288" stroke="#e11d48" strokeWidth="2.6" />
            <polygon points="404,282 416,282 410,292" fill="#e11d48" />
            <line x1="410" y1="298" x2="410" y2="322" stroke="#e11d48" strokeWidth="2.4" />
            <text
              x="442"
              y="281"
              fill="#be123c"
              fontSize="14"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              {renderSvgNotation('ISS', 14)}
            </text>
          </>
        )}

        {/* Optional Current Share Bars */}
        {showCurrentBars && (
          <g transform="translate(0, 342)">
            <rect x="40" y="0" width="210" height="14" rx="5" fill="#e2e8f0" />
            <rect
              x="40"
              y="0"
              width={(modeCfg.pct1 / 100) * 210}
              height="14"
              rx="5"
              fill={modeCfg.m1Off ? '#94a3b8' : modeCfg.c1}
            />
            <text
              x="145"
              y="29"
              textAnchor="middle"
              fill="#334155"
              fontSize="11"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              {renderSvgNotation('M1', 11)}: {modeCfg.pct1}% of {renderSvgNotation('ISS', 11)} ({renderSvgNotation(modeCfg.id1, 10.5)})
            </text>

            <rect x="570" y="0" width="210" height="14" rx="5" fill="#e2e8f0" />
            <rect
              x="570"
              y="0"
              width={(modeCfg.pct2 / 100) * 210}
              height="14"
              rx="5"
              fill={modeCfg.m2Off ? '#94a3b8' : modeCfg.c2}
            />
            <text
              x="675"
              y="29"
              textAnchor="middle"
              fill="#334155"
              fontSize="11"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              {renderSvgNotation('M2', 11)}: {modeCfg.pct2}% of {renderSvgNotation('ISS', 11)} ({renderSvgNotation(modeCfg.id2, 10.5)})
            </text>
          </g>
        )}
      </g>
    </svg>
  );
};

/* ============================================================================
 * STEP TABS METADATA (SECTIONS 4–9 OF TOPIC 1.9)
 * ==========================================================================*/
const ANALYSIS_STEPS: { step: AnalysisStep; shortTitle: string }[] = [
  { step: 1, shortTitle: '1. Balanced' },
  { step: 2, shortTitle: '2. Diff-Mode' },
  { step: 3, shortTitle: '3. Common-Mode' },
  { step: 4, shortTitle: '4. Steering' },
  { step: 5, shortTitle: '5. Equations' },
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
  const [diffCase, setDiffCase] = useState<'A' | 'B'>('A');
  const [steeringMode, setSteeringMode] = useState<'partial' | 'complete'>('partial');
  const [cmEqTab, setCmEqTab] = useState<'nodeS' | 'vcmMax' | 'vcmMin'>('nodeS');

  // Laboratory Exercise state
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
      regionStatus = 'Tail Needs More Voltage (VCM < VCM(min))';
      regionTone = 'rose';
    } else if (vidV >= vidMax - 0.001) {
      regionStatus = 'Complete Steer (M2 OFF)';
      regionTone = 'amber';
    } else if (vidV <= -vidMax + 0.001) {
      regionStatus = 'Complete Steer (M1 OFF)';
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
    };
  }, [vidV, vcmV, vovV, issMa]);

  const applyPreset = (preset: 'balanced' | 'partial' | 'complete' | 'cm') => {
    if (preset === 'balanced') {
      setVidV(0.0);
      setVcmV(0.0);
      setVovV(0.25);
      setIssMa(1.0);
    } else if (preset === 'partial') {
      setVidV(0.14);
      setVcmV(0.0);
      setVovV(0.25);
      setIssMa(1.0);
    } else if (preset === 'complete') {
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

  // Numerical Problems view (preserved from top-bar toggle)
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
                'Help me solve numerical problems on a MOS differential pair, including VOV, node VS, ICMR, and partial or complete current steering.'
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
            How two matched NMOS transistors share a tail current <KatexExpr latex="I_{SS}" className="text-[14px]" /> and steer it according to the input voltage difference <KatexExpr latex="V_{id} = V_{G1} - V_{G2}" className="text-[14px]" />. (Teaching duration: 60 minutes.)
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Explain how a MOS differential pair divides and steers its tail current ISS across balanced, differential-mode, and common-mode inputs, and why complete current steering occurs at |Vid| = √2·VOV.'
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
            1. Introduction
          </h3>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-sm text-slate-700 leading-relaxed">
              A <strong>differential amplifier</strong> is a two-input circuit designed to amplify the <em>difference</em> between two input voltages (<KatexExpr latex="V_{G1}" className="text-[13.5px]" /> and <KatexExpr latex="V_{G2}" className="text-[13.5px]" />) while rejecting signals that appear identically on both inputs.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-snug">
              <li>
                <strong>Why it is required:</strong> Real environments add unwanted noise (such as power-line hum or temperature drift) equally to both input wires. A differential pair suppresses this shared interference.
              </li>
              <li>
                <strong>Basic operating principle:</strong> Two matched MOSFETs share a fixed tail current <KatexExpr latex="I_{SS}" className="text-[13.5px]" />. Changing the voltage difference between their gates redistributes (steers) this fixed current between the two branches.
              </li>
              <li>
                <strong>Direct coupling:</strong> Well suited to integrated circuits (ICs) without bulky coupling capacitors.
              </li>
            </ul>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3.5 space-y-1">
              <div className="text-xs font-bold text-indigo-950 uppercase tracking-wide">
                Differential-Mode Input
              </div>
              <p className="text-xs sm:text-[13px] text-slate-700 leading-snug">
                Unequal gate voltages — the useful signal we want to respond to.
              </p>
              <div className="pt-1">
                <KatexExpr latex="V_{id} = V_{G1} - V_{G2} \neq 0" className="text-[13.5px] font-semibold text-indigo-950" />
              </div>
            </div>

            <div className="rounded-lg border border-sky-200 bg-sky-50/50 p-3.5 space-y-1">
              <div className="text-xs font-bold text-sky-950 uppercase tracking-wide">
                Common-Mode Input
              </div>
              <p className="text-xs sm:text-[13px] text-slate-700 leading-snug">
                Identical voltage shift applied to both gates — noise or DC offset to ignore.
              </p>
              <div className="pt-1">
                <KatexExpr latex="V_{G1} = V_{G2} = V_{CM}" className="text-[13.5px] font-semibold text-sky-950" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: CIRCUIT CONFIGURATION ==================== */}
      <section
        id="t19-step1"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Circuit Configuration
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Select any block below the schematic to highlight its region and inspect the function of each component.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <MosDiffBaseSchematicSvg activeBlock={activeBlock} mode="base" showRss={true} />
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-200/80 max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-[13px] text-slate-700">
              <span>
                <KatexExpr latex="V_{CS}" className="text-[13px] font-semibold text-teal-800" /> is the minimum voltage required across the tail current source to maintain the specified tail current.
              </span>
              <span className="inline-flex flex-wrap items-center gap-2 shrink-0">
                <KatexExpr latex="V_{CS} = V_S - (-V_{SS})" className="text-[13px] font-semibold text-[#102a4c]" />
                <span className="text-slate-400">⇒</span>
                <KatexExpr latex="V_S = -V_{SS} + V_{CS}" className="text-[13px] font-bold text-teal-900" />
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div
              className="flex flex-wrap border-b border-slate-200 bg-slate-50/70 px-2"
              role="tablist"
              aria-label="Inspect MOS Differential Pair components"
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
                    <RichMathText text={block.tabLabel} inline />
                  </button>
                );
              })}
            </div>

            <div className="p-4 sm:p-5 space-y-2">
              <h4 className="text-sm font-bold text-slate-900">
                <RichMathText text={selectedBlockSpec.title} inline />
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                {selectedBlockSpec.functionPoints.map((pt) => (
                  <li key={pt}>
                    <RichMathText text={pt} inline />
                  </li>
                ))}
              </ul>
              <p className="text-xs sm:text-[13px] text-slate-600 pt-1 border-t border-slate-100">
                <strong className="text-slate-800">Key note:</strong>{' '}
                <RichMathText text={selectedBlockSpec.note} inline />
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 3: BASIC MOSFET OPERATING PRINCIPLE ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            3. Basic MOSFET Operating Principle
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Essential DC relationships required to understand how <MathFormula formula="M1" /> and <MathFormula formula="M2" /> divide the tail current.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2">
              <h4 className="text-sm font-bold text-[#102a4c]">Threshold Voltage (<KatexExpr latex="V_{TH}" className="text-[14px]" />)</h4>
              <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                The minimum gate-to-source voltage needed to form a conducting channel between drain and source. Below <KatexExpr latex="V_{TH}" className="text-[13px]" />, the transistor is cut off (<KatexExpr latex="I_D \approx 0" className="text-[13px]" />).
              </p>
            </div>

            <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-4 space-y-2">
              <h4 className="text-sm font-bold text-[#102a4c]">Overdrive Voltage (<KatexExpr latex="V_{OV}" className="text-[14px]" />)</h4>
              <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                The excess gate-to-source voltage above threshold that directly controls how strongly the channel conducts.
              </p>
              <div className="pt-1 text-center">
                <EqBox>
                  <KatexExpr latex="V_{OV} = V_{GS} - V_{TH}" className="text-[14px] font-semibold" />
                </EqBox>
              </div>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
              <h4 className="text-sm font-bold text-[#102a4c]">Saturation Region</h4>
              <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                Saturation is the operating region where the MOSFET acts like a current source controlled by <KatexExpr latex="V_{GS}" className="text-[13px]" /> (and therefore <KatexExpr latex="V_{OV}" className="text-[13px]" />). Both transistors must stay in this region so they amplify the input difference properly.
              </p>
              <div className="pt-1 text-center">
                <EqBox>
                  <KatexExpr latex="V_{DS} \ge V_{OV}" className="text-[14px] font-semibold" />
                </EqBox>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold uppercase tracking-wide text-[#102a4c]">
                Square-Law Drain Current Model (Saturation)
              </div>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                Here <KatexExpr latex="k_n'" className="text-[13px]" /> is a constant set during chip manufacturing (<KatexExpr latex="\mu_n C_{ox}" className="text-[13px]" />), <KatexExpr latex="W/L" className="text-[13px]" /> is the channel width-to-length ratio, and <KatexExpr latex="V_{OV} = V_{GS} - V_{TH}" className="text-[13px]" />. For this basic DC model, we ignore the small effect of drain voltage on current (channel-length modulation).
              </p>
            </div>
            <div className="shrink-0 flex justify-center">
              <EqBox variant="final">
                <KatexExpr
                  latex="I_D = \frac{1}{2}k_n'\!\left(\frac{W}{L}\right)(V_{GS} - V_{TH})^2 = \frac{1}{2}k_n'\!\left(\frac{W}{L}\right)V_{OV}^2"
                  className="text-[14px] sm:text-[15.5px] font-semibold text-[#102a4c]"
                />
              </EqBox>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTIONS 4–9: OPERATING CONDITIONS & SUMMARY ==================== */}
      <section
        id="t19-step2"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            4–9. Operating Modes, Current Steering, Equations &amp; Lab
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Examine one operating condition at a time using the same circuit diagram, or open the{' '}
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

            {/* 6-Tab Switcher */}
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

            {/* ---------- TAB 1: SECTION 4 — BALANCED OPERATION ---------- */}
            {analysisTab === 1 && (
              <>
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <MosDiffBaseSchematicSvg mode="balanced" showRss={true} showCurrentBars={true} />
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-indigo-200 p-4 sm:p-5 space-y-4">
                  <div className="text-sm sm:text-base font-bold text-slate-900">
                    Section 4 — Balanced Operation (<KatexExpr latex="V_{G1} = V_{G2}" className="text-[15px]" />)
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    When both gates receive the exact same voltage (for example, both grounded at <KatexExpr latex="0\text{ V}" className="text-[13.5px]" />), symmetry ensures <MathFormula formula="M1" /> and <MathFormula formula="M2" /> share the exact same gate-to-source voltage (<KatexExpr latex="V_{GS1} = V_{GS2}" className="text-[13.5px]" />) and therefore conduct equal drain currents.
                  </p>

                  {/* Step-by-step derivation */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 divide-y divide-slate-200 text-sm">
                    <div className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="font-medium text-slate-700">1. KCL at common-source node S (total tail current):</span>
                      <KatexExpr latex="I_{D1} + I_{D2} = I_{SS}" className="text-[14.5px] font-semibold" />
                    </div>
                    <div className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="font-medium text-slate-700">2. Matched transistors with equal <KatexExpr latex="V_{GS}" className="text-[13.5px]" />:</span>
                      <KatexExpr latex="I_{D1} = I_{D2}" className="text-[14.5px] font-semibold" />
                    </div>
                    <div className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="font-medium text-slate-700">3. Substitute into KCL (tail current divides equally):</span>
                      <KatexExpr latex="I_{D1} = I_{D2} = \frac{I_{SS}}{2}" className="text-[15px] font-bold text-[#102a4c]" />
                    </div>
                    <div className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="font-medium text-slate-700">4. Equal drain voltages for matched loads (<KatexExpr latex="R_{D1} = R_{D2} = R_D" className="text-[13px]" />):</span>
                      <KatexExpr latex="V_{D1} = V_{D2} = V_{DD} - \frac{I_{SS}}{2}R_D" className="text-[14.5px] font-semibold" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-4 py-3 flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-medium text-emerald-950">Balanced differential output</span>
                      <KatexExpr latex="V_{od} = V_{D2} - V_{D1} = 0\text{ V}" className="text-[14px] font-bold text-emerald-950" />
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-amber-50/60 px-4 py-3 flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-medium text-amber-950">Grounded gates (<KatexExpr latex="V_G = 0" className="text-[12.5px]" />)</span>
                      <KatexExpr latex="V_S = -(V_{TH} + V_{OV})" className="text-[14px] font-bold text-amber-950" />
                    </div>
                  </div>

                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    <strong>Why drain voltages are equal:</strong> Both matched resistors <MathFormula formula="RD1" /> and <MathFormula formula="RD2" /> carry the exact same current <KatexExpr latex="I_{SS}/2" className="text-[12.5px]" />, producing identical voltage drops <KatexExpr latex="(I_{SS}/2)R_D" className="text-[12.5px]" /> below <KatexExpr latex="V_{DD}" className="text-[12.5px]" />.
                  </p>
                </div>
              </>
            )}

            {/* ---------- TAB 2: SECTION 5 — DIFFERENTIAL-MODE OPERATION ---------- */}
            {analysisTab === 2 && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-semibold text-slate-800">
                    Define differential input: <KatexExpr latex="V_{id} = V_{G1} - V_{G2}" className="text-[14.5px] font-bold text-indigo-900" />
                  </div>
                  <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setDiffCase('A')}
                      className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                        diffCase === 'A'
                          ? 'bg-[#1e3a5f] text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Case A: <MathFormula formula="VG1 > VG2" className={diffCase === 'A' ? 'text-white' : 'text-slate-700'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiffCase('B')}
                      className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                        diffCase === 'B'
                          ? 'bg-[#1e3a5f] text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Case B: <MathFormula formula="VG1 < VG2" className={diffCase === 'B' ? 'text-white' : 'text-slate-700'} />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4 space-y-2">
                  <div className="max-w-4xl mx-auto">
                    <MosDiffModeExcitationSvg
                      outputPolarity="v2-v1"
                      diffCase={diffCase}
                      showCurrentBars={true}
                    />
                  </div>
                  <p className="text-xs text-slate-600 text-center max-w-2xl mx-auto leading-relaxed">
                    A center-tap transformer feeds equal, <KatexExpr latex="180^\circ" className="text-[11.5px]" /> out-of-phase inputs to <KatexExpr latex="M_1" className="text-[11.5px]" /> and <KatexExpr latex="M_2" className="text-[11.5px]" />. Their opposite-phase drain swings combine into an amplified output <KatexExpr latex="V_{od} = V_{D2} - V_{D1}" className="text-[11.5px]" />, while node <KatexExpr latex="S" className="text-[11.5px]" /> stays constant in AC (<KatexExpr latex="v_s = 0" className="text-[11.5px]" />).
                  </p>
                </div>

                <div className="rounded-xl bg-white border border-indigo-200 p-4 sm:p-5 space-y-3.5">
                  {diffCase === 'A' ? (
                    <>
                      <div className="text-sm sm:text-base font-bold text-indigo-950">
                        Case A — <KatexExpr latex="V_{G1} > V_{G2}" className="text-[15px]" /> (<KatexExpr latex="V_{id} > 0" className="text-[15px]" />)
                      </div>
                      <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                        <li>
                          Because <MathFormula formula="M1" /> and <MathFormula formula="M2" /> share node <MathFormula formula="S" />, raising <KatexExpr latex="V_{G1}" className="text-[13.5px]" /> above <KatexExpr latex="V_{G2}" className="text-[13.5px]" /> gives <KatexExpr latex="V_{GS1} > V_{GS2}" className="text-[13.5px]" />.
                        </li>
                        <li>
                          <strong>Current redistribution:</strong> <MathFormula formula="M1" /> drain current <strong>increases</strong> by <KatexExpr latex="+\Delta I" className="text-[13.5px]" />, while <MathFormula formula="M2" /> drain current <strong>decreases</strong> by <KatexExpr latex="-\Delta I" className="text-[13.5px]" /> so the total stays <KatexExpr latex="I_{SS}" className="text-[13.5px]" />.
                        </li>
                        <li>
                          <strong>Drain voltage changes:</strong> Larger current drop across <MathFormula formula="RD1" /> causes <KatexExpr latex="V_{D1}" className="text-[13.5px]" /> to <strong>drop</strong>; smaller drop across <MathFormula formula="RD2" /> causes <KatexExpr latex="V_{D2}" className="text-[13.5px]" /> to <strong>rise</strong>.
                        </li>
                      </ul>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-center pt-1">
                        <div className="rounded-md bg-indigo-50 border border-indigo-200 px-3 py-2">
                          <KatexExpr latex="I_{D1} = \frac{I_{SS}}{2} + \Delta I" className="text-[13.5px] font-semibold" />
                        </div>
                        <div className="rounded-md bg-slate-50 border border-slate-200 px-3 py-2">
                          <KatexExpr latex="I_{D2} = \frac{I_{SS}}{2} - \Delta I" className="text-[13.5px] font-semibold" />
                        </div>
                        <div className="rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2">
                          <KatexExpr latex="V_{od} = V_{D2} - V_{D1} = +2\Delta I\,R_D" className="text-[13.5px] font-bold text-emerald-950" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-sm sm:text-base font-bold text-emerald-950">
                        Case B — <KatexExpr latex="V_{G1} < V_{G2}" className="text-[15px]" /> (<KatexExpr latex="V_{id} < 0" className="text-[15px]" />)
                      </div>
                      <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                        <li>
                          With <KatexExpr latex="V_{G2}" className="text-[13.5px]" /> higher than <KatexExpr latex="V_{G1}" className="text-[13.5px]" />, <KatexExpr latex="V_{GS2} > V_{GS1}" className="text-[13.5px]" /> at the shared common-source node <MathFormula formula="S" />.
                        </li>
                        <li>
                          <strong>Current redistribution:</strong> <MathFormula formula="M1" /> drain current <strong>decreases</strong> by <KatexExpr latex="-\Delta I" className="text-[13.5px]" />, while <MathFormula formula="M2" /> drain current <strong>increases</strong> by <KatexExpr latex="+\Delta I" className="text-[13.5px]" /> (keeping <KatexExpr latex="I_{D1} + I_{D2} = I_{SS}" className="text-[13.5px]" />).
                        </li>
                        <li>
                          <strong>Drain voltage changes:</strong> Smaller drop across <MathFormula formula="RD1" /> causes <KatexExpr latex="V_{D1}" className="text-[13.5px]" /> to <strong>rise</strong>; larger drop across <MathFormula formula="RD2" /> causes <KatexExpr latex="V_{D2}" className="text-[13.5px]" /> to <strong>drop</strong>.
                        </li>
                      </ul>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-center pt-1">
                        <div className="rounded-md bg-slate-50 border border-slate-200 px-3 py-2">
                          <KatexExpr latex="I_{D1} = \frac{I_{SS}}{2} - \Delta I" className="text-[13.5px] font-semibold" />
                        </div>
                        <div className="rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2">
                          <KatexExpr latex="I_{D2} = \frac{I_{SS}}{2} + \Delta I" className="text-[13.5px] font-semibold" />
                        </div>
                        <div className="rounded-md bg-rose-50 border border-rose-200 px-3 py-2">
                          <KatexExpr latex="V_{od} = V_{D2} - V_{D1} = -2\Delta I\,R_D" className="text-[13.5px] font-bold text-rose-950" />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}

            {/* ---------- TAB 3: SECTION 6 — COMMON-MODE OPERATION ---------- */}
            {analysisTab === 3 && (
              <>
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-4xl mx-auto">
                    <MosCommonModeExcitationSvg showCurrentBars={true} />
                  </div>
                  <p className="mt-2 text-xs text-slate-600 text-center max-w-2xl mx-auto leading-relaxed">
                    A single AC source drives both gates equally in phase (<KatexExpr latex="V_{G1} = V_{G2} = V_{CM}" className="text-[11.5px]" />). Both drains move identically in phase, so the differential output cancels to <KatexExpr latex="V_{od} = 0\text{ V}" className="text-[11.5px]" /> while node <KatexExpr latex="S" className="text-[11.5px]" /> tracks <KatexExpr latex="V_{CM}" className="text-[11.5px]" />.
                  </p>
                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-[13px] text-slate-700">
                    <span>
                      <KatexExpr latex="V_{CS}" className="text-[13px] font-semibold text-teal-800" /> is the minimum voltage required across the tail current source to maintain the specified tail current.
                    </span>
                    <span className="inline-flex flex-wrap items-center gap-2 shrink-0">
                      <KatexExpr latex="V_{CS} = V_S - (-V_{SS})" className="text-[13px] font-semibold text-[#102a4c]" />
                      <span className="text-slate-400">⇒</span>
                      <KatexExpr latex="V_S = -V_{SS} + V_{CS}" className="text-[13px] font-bold text-teal-900" />
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-indigo-200 p-4 sm:p-5 space-y-4">
                  <div className="text-sm sm:text-base font-bold text-slate-900">
                    Section 6 — Common-Mode Operation (<KatexExpr latex="V_{G1} = V_{G2} = V_{CM}" className="text-[15px]" />)
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    When both gates change together by the same voltage <KatexExpr latex="V_{CM}" className="text-[13.5px]" />, both matched MOSFETs respond identically. Because an ideal tail current source forces the total current to remain fixed at <KatexExpr latex="I_{SS}" className="text-[13.5px]" />, the common-source node <MathFormula formula="S" /> moves up and down with <KatexExpr latex="V_{CM}" className="text-[13.5px]" /> (<KatexExpr latex="V_S = V_{CM} - V_{GS}" className="text-[13.5px]" />). As a result, current division remains equal at <KatexExpr latex="I_{SS}/2" className="text-[13.5px]" /> and both drain voltages stay unchanged.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => setCmEqTab('nodeS')}
                      aria-pressed={cmEqTab === 'nodeS'}
                      className={`rounded-md border px-3 py-2.5 text-center transition-colors cursor-pointer ${
                        cmEqTab === 'nodeS'
                          ? 'bg-sky-100 border-[#1e3a5f] ring-1 ring-[#1e3a5f]/30'
                          : 'bg-sky-50 border-sky-200 hover:border-sky-400 hover:bg-sky-100/70'
                      }`}
                    >
                      <div className={`text-[11px] mb-0.5 font-medium ${cmEqTab === 'nodeS' ? 'text-[#102a4c]' : 'text-slate-600'}`}>
                        Node S tracks input
                      </div>
                      <KatexExpr latex="V_S = V_{CM} - V_{GS}" className="text-[14px] font-semibold text-slate-900" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCmEqTab('vcmMax')}
                      aria-pressed={cmEqTab === 'vcmMax'}
                      className={`rounded-md border px-3 py-2.5 text-center transition-colors cursor-pointer ${
                        cmEqTab === 'vcmMax'
                          ? 'bg-sky-100 border-[#1e3a5f] ring-1 ring-[#1e3a5f]/30'
                          : 'bg-sky-50 border-sky-200 hover:border-sky-400 hover:bg-sky-100/70'
                      }`}
                    >
                      <div className={`text-[11px] mb-0.5 font-medium ${cmEqTab === 'vcmMax' ? 'text-[#102a4c]' : 'text-slate-600'}`}>
                        Upper limit (saturation)
                      </div>
                      <KatexExpr latex="V_{CM(\max)} = V_{DD} - \frac{I_{SS}}{2}R_D + V_{TH}" className="text-[13px] font-semibold text-slate-900" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCmEqTab('vcmMin')}
                      aria-pressed={cmEqTab === 'vcmMin'}
                      className={`rounded-md border px-3 py-2.5 text-center transition-colors cursor-pointer ${
                        cmEqTab === 'vcmMin'
                          ? 'bg-sky-100 border-[#1e3a5f] ring-1 ring-[#1e3a5f]/30'
                          : 'bg-sky-50 border-sky-200 hover:border-sky-400 hover:bg-sky-100/70'
                      }`}
                    >
                      <div className={`text-[11px] mb-0.5 font-medium ${cmEqTab === 'vcmMin' ? 'text-[#102a4c]' : 'text-slate-600'}`}>
                        Lower limit (tail source voltage)
                      </div>
                      <KatexExpr latex="V_{CM(\min)} = -V_{SS} + V_{CS} + V_{TH} + V_{OV}" className="text-[13px] font-semibold text-slate-900" />
                    </button>
                  </div>

                  {/* Step-by-step two-column DerivationBoard for the selected Common-Mode card */}
                  {cmEqTab === 'nodeS' && (
                    <DerivationBoard
                      heading="Node S Tracking the Common-Mode Input"
                      subtitle="Definition: Under common-mode input, both gates move together (VG1 = VG2 = VCM) and node S follows."
                      steps={[
                        {
                          label: 'Start with gate voltage.',
                          equation: <KatexExpr latex="V_{CM} = V_S + V_{GS}" className="text-[15.5px] font-semibold" />,
                          supportEquations: [
                            <KatexExpr key="ns-1a" latex="V_G = V_S + V_{GS}" className="text-[14px]" />,
                            <KatexExpr key="ns-1b" latex="V_G = V_{CM}" className="text-[14px]" />,
                          ],
                        },
                        {
                          label: 'Solve for source voltage.',
                          equation: <KatexExpr latex="V_S = V_{CM} - V_{GS}" className="text-[15.5px] font-semibold" />,
                          supportEquations: [
                            <KatexExpr key="ns-2a" latex="I_{D1} = I_{D2} = \frac{I_{SS}}{2}" className="text-[14px]" />,
                            <KatexExpr key="ns-2b" latex="V_{GS} = V_{TH} + V_{OV} = \text{constant}" className="text-[14px]" />,
                          ],
                          supportNote: 'Equal current keeps VGS fixed, so VS rises and falls with VCM.',
                        },
                      ]}
                      finalLabel="Final Result"
                      finalExpression={
                        <EqBox variant="final">
                          <KatexExpr latex="V_S = V_{CM} - V_{GS}" className="text-[15.5px] font-bold text-[#102a4c]" />
                        </EqBox>
                      }
                    />
                  )}

                  {cmEqTab === 'vcmMax' && (
                    <DerivationBoard
                      heading="1. Upper Common-Mode Input Voltage Limit"
                      subtitle="Definition: The maximum common-mode gate voltage at which both MOSFETs remain in saturation."
                      steps={[
                        {
                          label: 'Start with gate voltage.',
                          equation: <KatexExpr latex="V_{CM(\max)} = V_S + V_{GS}" className="text-[15.5px] font-semibold" />,
                          supportEquations: [
                            <KatexExpr key="um-1a" latex="V_G = V_S + V_{GS}" className="text-[14px]" />,
                            <KatexExpr key="um-1b" latex="V_G = V_{CM}" className="text-[14px]" />,
                          ],
                        },
                        {
                          label: 'Substitute gate-source voltage.',
                          equation: <KatexExpr latex="V_{CM(\max)} = V_S + V_{TH} + V_{OV}" className="text-[15.5px] font-semibold" />,
                          supportEquations: [
                            <KatexExpr key="um-2a" latex="V_{GS} = V_{TH} + V_{OV}" className="text-[14px]" />,
                          ],
                        },
                        {
                          label: 'Express source voltage using drain voltage.',
                          equation: <KatexExpr latex="V_{CM(\max)} = V_D - V_{OV} + V_{TH} + V_{OV}" className="text-[15px] font-semibold" />,
                          supportEquations: [
                            <KatexExpr key="um-3a" latex="V_{DS} = V_D - V_S" className="text-[14px]" />,
                            <KatexExpr key="um-3b" latex="\text{At saturation boundary: } V_{DS} = V_{OV}" className="text-[13.5px]" />,
                            <KatexExpr key="um-3c" latex="\therefore\; V_S = V_D - V_{OV}" className="text-[14px] font-semibold" />,
                          ],
                          supportNote: 'This substitution comes from the MOSFET saturation boundary.',
                        },
                        {
                          label: 'Simplify.',
                          equation: <KatexExpr latex="V_{CM(\max)} = V_D + V_{TH}" className="text-[15.5px] font-semibold" />,
                          supportEquations: [
                            <KatexExpr key="um-4a" latex="-V_{OV} + V_{OV} = 0" className="text-[14px]" />,
                          ],
                        },
                        {
                          label: 'Substitute drain voltage.',
                          equation: (
                            <KatexExpr
                              latex="V_{CM(\max)} = V_{DD} - \left(\frac{I_{SS}}{2}\right)R_D + V_{TH}"
                              className="text-[15px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="um-5a" latex="V_D = V_{DD} - I_D R_D" className="text-[14px]" />,
                            <KatexExpr key="um-5b" latex="I_D = \frac{I_{SS}}{2}" className="text-[14px]" />,
                          ],
                        },
                      ]}
                      finalLabel="Final Result"
                      finalExpression={
                        <EqBox variant="final">
                          <KatexExpr
                            latex="V_{CM(\max)} = V_{DD} - \left(\frac{I_{SS}}{2}\right)R_D + V_{TH}"
                            className="text-[15.5px] font-bold text-[#102a4c]"
                          />
                        </EqBox>
                      }
                    />
                  )}

                  {cmEqTab === 'vcmMin' && (
                    <DerivationBoard
                      heading="2. Lower Common-Mode Input Voltage Limit"
                      subtitle="Definition: The minimum common-mode gate voltage required to maintain proper operation of the tail current source."
                      steps={[
                        {
                          label: 'Start with gate voltage.',
                          equation: <KatexExpr latex="V_{CM(\min)} = V_S + V_{GS}" className="text-[15.5px] font-semibold" />,
                          supportEquations: [
                            <KatexExpr key="lm-1a" latex="V_G = V_S + V_{GS}" className="text-[14px]" />,
                            <KatexExpr key="lm-1b" latex="V_G = V_{CM}" className="text-[14px]" />,
                          ],
                        },
                        {
                          label: 'Find the minimum source voltage.',
                          equation: (
                            <KatexExpr
                              latex="V_{CM(\min)} = -V_{SS} + V_{CS} + V_{GS}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="lm-2a" latex="V_{CS} = V_S - (-V_{SS})" className="text-[14px]" />,
                            <KatexExpr key="lm-2b" latex="\therefore\; V_S = -V_{SS} + V_{CS}" className="text-[14px] font-semibold" />,
                          ],
                          supportNote: 'VCS is the minimum voltage required across the tail current source.',
                        },
                        {
                          label: 'Substitute gate-source voltage.',
                          equation: (
                            <KatexExpr
                              latex="V_{CM(\min)} = -V_{SS} + V_{CS} + V_{TH} + V_{OV}"
                              className="text-[15px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="lm-3a" latex="V_{GS} = V_{TH} + V_{OV}" className="text-[14px]" />,
                          ],
                        },
                      ]}
                      finalLabel="Final Result"
                      finalExpression={
                        <EqBox variant="final">
                          <KatexExpr
                            latex="V_{CM(\min)} = -V_{SS} + V_{CS} + V_{TH} + V_{OV}"
                            className="text-[15.5px] font-bold text-[#102a4c]"
                          />
                        </EqBox>
                      }
                    />
                  )}

                  {/* 3. Final Operating Range */}
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-4 py-3.5 sm:px-5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-[#102a4c]">
                        3. Final Operating Range
                      </span>
                      <EqBox variant="final">
                        <KatexExpr
                          latex="V_{CM(\min)} \le V_{CM} \le V_{CM(\max)}"
                          className="text-[15px] font-bold text-[#102a4c]"
                        />
                      </EqBox>
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <li>
                        The input voltage must not fall below the lower limit because the tail current source needs sufficient voltage to maintain the required current.
                      </li>
                      <li>
                        The input voltage must not exceed the upper limit because the MOSFETs must remain in saturation.
                      </li>
                    </ul>
                  </div>

                  {/* Role of tail current source + contrast table */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong className="text-[#102a4c]">Role of the tail current source (<KatexExpr latex="I_{SS}" className="text-[13px]" />):</strong> An ideal tail source holds <KatexExpr latex="I_{D1} + I_{D2} = I_{SS}" className="text-[13px]" /> constant despite changes in <KatexExpr latex="V_{CM}" className="text-[13px]" />. In a practical source, the parallel resistance <KatexExpr latex="R_{SS}" className="text-[13px]" /> is finite, so keeping <KatexExpr latex="R_{SS}" className="text-[13px]" /> large minimizes unwanted current drift.
                  </div>

                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                          <th className="px-4 py-2">Property</th>
                          <th className="px-4 py-2">Common-Mode Input</th>
                          <th className="px-4 py-2">Differential-Mode Input</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-slate-700">
                        <tr>
                          <td className="px-4 py-2 font-semibold text-slate-900">Gate voltages</td>
                          <td className="px-4 py-2"><KatexExpr latex="V_{G1} = V_{G2} = V_{CM}" className="text-[13px]" /> (move together)</td>
                          <td className="px-4 py-2"><KatexExpr latex="V_{G1} \neq V_{G2}" className="text-[13px]" /> (move oppositely)</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2 font-semibold text-slate-900">Branch currents</td>
                          <td className="px-4 py-2">Remain equal (<KatexExpr latex="I_{SS}/2" className="text-[12.5px]" /> each)</td>
                          <td className="px-4 py-2">Unequal (<KatexExpr latex="I_{SS}/2 \pm \Delta I" className="text-[12.5px]" />)</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2 font-semibold text-slate-900">Node S voltage</td>
                          <td className="px-4 py-2">Follows <KatexExpr latex="V_{CM}" className="text-[12.5px]" /></td>
                          <td className="px-4 py-2">Remains nearly fixed for balanced input shifts</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2 font-semibold text-slate-900">Differential output</td>
                          <td className="px-4 py-2"><KatexExpr latex="V_{od} = 0\text{ V}" className="text-[13px]" /> (ideally rejected)</td>
                          <td className="px-4 py-2"><KatexExpr latex="V_{od} = 2\Delta I\,R_D" className="text-[13px]" /> (desired output)</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* ---------- TAB 4: SECTION 7 — CURRENT STEERING ---------- */}
            {analysisTab === 4 && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-semibold text-slate-800">
                    Section 7 — Current Steering: Transferring <KatexExpr latex="I_{SS}" className="text-[13.5px]" /> between <MathFormula formula="M1" /> and <MathFormula formula="M2" />
                  </div>
                  <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setSteeringMode('partial')}
                      className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                        steeringMode === 'partial'
                          ? 'bg-[#1e3a5f] text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Partial Steering
                    </button>
                    <button
                      type="button"
                      onClick={() => setSteeringMode('complete')}
                      className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                        steeringMode === 'complete'
                          ? 'bg-[#1e3a5f] text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Complete Steering
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <MosDiffBaseSchematicSvg
                      mode={steeringMode}
                      showRss={true}
                      showCurrentBars={true}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-indigo-200 p-4 sm:p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSteeringMode('partial')}
                      aria-pressed={steeringMode === 'partial'}
                      className={`rounded-lg border p-3.5 space-y-1.5 text-left transition-colors cursor-pointer ${
                        steeringMode === 'partial'
                          ? 'border-[#1e3a5f] bg-indigo-50/70 ring-1 ring-[#1e3a5f]/30'
                          : 'border-slate-200 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/30'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#102a4c]">Partial Current Steering</span>
                        <KatexExpr latex="0 < |V_{id}| < \sqrt{2}\,V_{OV}" className="text-[12.5px] font-semibold text-indigo-800" />
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                        Both <MathFormula formula="M1" /> and <MathFormula formula="M2" /> remain ON in saturation. The transistor with the higher gate voltage carries more than <KatexExpr latex="I_{SS}/2" className="text-[12.5px]" />, and the other carries the remainder.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSteeringMode('complete')}
                      aria-pressed={steeringMode === 'complete'}
                      className={`rounded-lg border p-3.5 space-y-1.5 text-left transition-colors cursor-pointer ${
                        steeringMode === 'complete'
                          ? 'border-rose-600 bg-rose-50/70 ring-1 ring-rose-500/30'
                          : 'border-slate-200 bg-slate-50/50 hover:border-rose-300 hover:bg-rose-50/30'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-rose-950">Complete Current Steering</span>
                        <KatexExpr latex="|V_{id}| \ge \sqrt{2}\,V_{OV}" className="text-[12.5px] font-semibold text-rose-800" />
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                        When <KatexExpr latex="V_{id} \ge +\sqrt{2}\,V_{OV}" className="text-[12.5px]" />, <MathFormula formula="M2" /> turns OFF (<KatexExpr latex="I_{D2} = 0" className="text-[12px]" />) and <MathFormula formula="M1" /> carries 100% of <KatexExpr latex="I_{SS}" className="text-[12.5px]" />. The output clamps at <KatexExpr latex="V_{od} = \pm I_{SS}R_D" className="text-[12.5px]" />.
                      </p>
                    </button>
                  </div>

                  {/* Step-by-step two-column DerivationBoard for the selected steering condition */}
                  {steeringMode === 'partial' ? (
                    <DerivationBoard
                      heading="1. Condition for Partial Current Steering"
                      subtitle="Definition: Both MOSFETs stay ON in saturation and share ISS unequally."
                      steps={[
                        {
                          label: (
                            <>
                              Start with the current condition (take <KatexExpr latex="V_{id} > 0" className="text-[13px]" />, so <KatexExpr latex="M_1" className="text-[13px]" /> carries more than <KatexExpr latex="M_2" className="text-[13px]" />).
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="\frac{I_{SS}}{2} < I_{D1} < I_{SS}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="pc-1a" latex="I_{D1} + I_{D2} = I_{SS}" className="text-[13.5px]" />,
                            <KatexExpr key="pc-1b" latex="I_{D1} > I_{D2} > 0\;\;(\text{both ON})" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              Equal currents (<KatexExpr latex="I_{SS}/2" className="text-[12px]" />) occur at <KatexExpr latex="V_{id} = 0" className="text-[12px]" />. Unequal sharing needs <KatexExpr latex="V_{id} \ne 0" className="text-[12px]" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Divide by the balanced current <KatexExpr latex="I_{SS}/2" className="text-[13px]" />.
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="1 < \frac{I_{D1}}{I_{SS}/2} < 2"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="pc-2a" latex="\frac{I_{SS}/2}{I_{SS}/2} = 1,\;\;\frac{I_{SS}}{I_{SS}/2} = 2" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              <KatexExpr latex="M_1" className="text-[12px]" /> carries between 1× and 2× its balanced current.
                            </>
                          ),
                        },
                        {
                          label: 'Substitute the square-law drain current equation.',
                          equation: (
                            <KatexExpr
                              latex="1 < \frac{V_{OV1}^2}{V_{OV}^2} < 2"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="pc-3a" latex="I_{D1} = \frac{1}{2}k_n'\!\left(\frac{W}{L}\right)V_{OV1}^2" className="text-[13px]" />,
                            <KatexExpr key="pc-3b" latex="\frac{I_{SS}}{2} = \frac{1}{2}k_n'\!\left(\frac{W}{L}\right)V_{OV}^2" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              The common factor <KatexExpr latex="\frac{1}{2}k_n'(W/L)" className="text-[12px]" /> cancels out.
                            </>
                          ),
                        },
                        {
                          label: 'Take the positive square root.',
                          equation: (
                            <KatexExpr
                              latex="V_{OV} < V_{OV1} < \sqrt{2}\,V_{OV}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="pc-4a" latex="V_{OV1} > 0,\;\; V_{OV} > 0" className="text-[13.5px]" />,
                          ],
                          supportNote: (
                            <>
                              <KatexExpr latex="V_{OV}" className="text-[12px]" /> is the overdrive voltage at balanced current <KatexExpr latex="I_{SS}/2" className="text-[12px]" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Now write <KatexExpr latex="V_{id}" className="text-[13px]" /> in terms of overdrive voltages.
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="V_{id} = V_{OV1} - V_{OV2}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="pc-5a" latex="V_{id} = V_{G1} - V_{G2} = V_{GS1} - V_{GS2}" className="text-[13px]" />,
                            <KatexExpr key="pc-5b" latex="V_{GS1} = V_{TH} + V_{OV1},\;\; V_{GS2} = V_{TH} + V_{OV2}" className="text-[12.5px]" />,
                          ],
                          supportNote: (
                            <>
                              Both <KatexExpr latex="V_S" className="text-[12px]" /> and matched <KatexExpr latex="V_{TH}" className="text-[12px]" /> cancel out.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Find the lower limit (why <KatexExpr latex="V_{id} > 0" className="text-[13px]" />).
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="V_{id} = V_{OV1} - V_{OV2} > 0"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="pc-6a" latex="I_{D1} > I_{D2} \;\Rightarrow\; V_{OV1} > V_{OV2}" className="text-[13px]" />,
                          ],
                          supportNote: 'A larger number minus a smaller number is always positive.',
                        },
                        {
                          label: (
                            <>
                              Compare <KatexExpr latex="V_{id}" className="text-[13px]" /> with <KatexExpr latex="V_{OV1}" className="text-[13px]" /> (since <KatexExpr latex="M_2" className="text-[13px]" /> stays ON).
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="V_{id} = V_{OV1} - V_{OV2} < V_{OV1}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="pc-7a" latex="V_{OV2} > 0\;\;(\text{since } M_2 \text{ is ON})" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              Subtracting a positive number always makes a value smaller (example: <KatexExpr latex="5 - 1 = 4 < 5" className="text-[12px]" />).
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Use Step (d) (<KatexExpr latex="V_{OV1} < \sqrt{2}\,V_{OV}" className="text-[13px]" />) to get the upper limit.
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="V_{id} < \sqrt{2}\,V_{OV}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="pc-8a" latex="V_{id} < V_{OV1}\quad\text{and}\quad V_{OV1} < \sqrt{2}\,V_{OV}" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              Since <KatexExpr latex="V_{id}" className="text-[12px]" /> is smaller than <KatexExpr latex="V_{OV1}" className="text-[12px]" />, and <KatexExpr latex="V_{OV1}" className="text-[12px]" /> is smaller than <KatexExpr latex="\sqrt{2}\,V_{OV}" className="text-[12px]" />, <KatexExpr latex="V_{id}" className="text-[12px]" /> must be smaller than <KatexExpr latex="\sqrt{2}\,V_{OV}" className="text-[12px]" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Combine both limits and include <KatexExpr latex="V_{id} < 0" className="text-[13px]" /> by symmetry.
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="0 < |V_{id}| < \sqrt{2}\,V_{OV}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="pc-9a" latex="\text{For } V_{id} > 0:\;\; 0 < V_{id} < \sqrt{2}\,V_{OV}" className="text-[13px]" />,
                            <KatexExpr key="pc-9b" latex="\text{For } V_{id} < 0:\;\; -\sqrt{2}\,V_{OV} < V_{id} < 0" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              Swapping <KatexExpr latex="M_1" className="text-[12px]" /> and <KatexExpr latex="M_2" className="text-[12px]" /> gives the same limit with a minus sign.
                            </>
                          ),
                        },
                      ]}
                      finalLabel="Final Result"
                      finalExpression={
                        <EqBox variant="final">
                          <KatexExpr
                            latex="0 < |V_{id}| < \sqrt{2}\,V_{OV}"
                            className="text-[15.5px] font-bold text-[#102a4c]"
                          />
                        </EqBox>
                      }
                    />
                  ) : (
                    <DerivationBoard
                      heading="2. Condition for Complete Current Steering"
                      subtitle="Definition: The exact input voltage difference where M2 just turns OFF and M1 carries 100% of ISS."
                      steps={[
                        {
                          label: 'Start with the definition of differential input voltage.',
                          equation: (
                            <KatexExpr
                              latex="V_{id} = V_{G1} - V_{G2}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportNote: 'The differential input is the voltage difference between the two gate terminals.',
                        },
                        {
                          label: 'Express it in terms of gate-source voltages.',
                          equation: (
                            <KatexExpr
                              latex="V_{id} = V_{GS1} - V_{GS2}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="cc-2a" latex="V_{GS1} = V_{G1} - V_S,\;\; V_{GS2} = V_{G2} - V_S" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              Subtracting removes the common-source voltage <KatexExpr latex="V_S" className="text-[12px]" /> so we can work with transistor terminal voltages.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Introduce the exact boundary condition where <KatexExpr latex="M_2" className="text-[13px]" /> is just turning OFF.
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="V_{GS2} = V_{TH}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="cc-3a" latex="I_{D2} = 0\;\;\text{at}\;\; V_{GS2} = V_{TH}" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              For positive <KatexExpr latex="V_{id}" className="text-[12px]" />, <KatexExpr latex="M_2" className="text-[12px]" /> stops conducting at <KatexExpr latex="V_{GS2} = V_{TH}" className="text-[12px]" />. This marks the exact start of complete current steering.
                            </>
                          ),
                        },
                        {
                          label: 'Substitute this condition into the differential input equation.',
                          equation: (
                            <KatexExpr
                              latex="V_{id} = V_{GS1} - V_{TH}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="cc-4a" latex="V_{GS2} = V_{TH}" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              Replaces <KatexExpr latex="V_{GS2}" className="text-[12px]" /> in Step (b) at the exact turn-off boundary.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Express <KatexExpr latex="V_{GS1} = V_{TH} + V_{OV1}" className="text-[13px]" /> and simplify.
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="V_{id} = (V_{TH} + V_{OV1}) - V_{TH} = V_{OV1}"
                              className="text-[14.5px] sm:text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="cc-5a" latex="V_{GS1} = V_{TH} + V_{OV1}" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              Both <KatexExpr latex="V_{TH}" className="text-[12px]" /> terms cancel, showing we only need <KatexExpr latex="V_{OV1}" className="text-[12px]" /> at this boundary to find <KatexExpr latex="V_{id}" className="text-[12px]" />.
                            </>
                          ),
                        },
                        {
                          label: 'Apply the boundary current condition.',
                          equation: (
                            <KatexExpr
                              latex="I_{D1} = I_{SS}, \quad I_{D2} = 0"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="cc-6a" latex="I_{D1} + I_{D2} = I_{SS}" className="text-[13.5px]" />,
                          ],
                          supportNote: (
                            <>
                              Because <KatexExpr latex="M_2" className="text-[12px]" /> just turned OFF, all of the tail current <KatexExpr latex="I_{SS}" className="text-[12px]" /> must flow through <KatexExpr latex="M_1" className="text-[12px]" />.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Substitute the MOSFET square-law equation for <KatexExpr latex="M_1" className="text-[13px]" />.
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="I_{SS} = \frac{1}{2}k_n'\!\left(\frac{W}{L}\right)V_{OV1}^2"
                              className="text-[15px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="cc-7a" latex="I_{D1} = \frac{1}{2}k_n'\!\left(\frac{W}{L}\right)V_{OV1}^2" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              Connects the boundary current <KatexExpr latex="I_{SS}" className="text-[12px]" /> directly to the needed overdrive voltage <KatexExpr latex="V_{OV1}" className="text-[12px]" />.
                            </>
                          ),
                        },
                        {
                          label: 'Write the balanced-operation current equation.',
                          equation: (
                            <KatexExpr
                              latex="\frac{I_{SS}}{2} = \frac{1}{2}k_n'\!\left(\frac{W}{L}\right)V_{OV}^2"
                              className="text-[15px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="cc-8a" latex="I_{D1} = I_{D2} = \frac{I_{SS}}{2}\;\;\text{at}\;\; V_{id} = 0" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              <KatexExpr latex="V_{OV}" className="text-[12px]" /> is the balanced overdrive voltage. Comparing with Step (g) lets us eliminate the device constants.
                            </>
                          ),
                        },
                        {
                          label: 'Divide the two current equations and simplify.',
                          equation: (
                            <KatexExpr
                              latex="\frac{I_{SS}}{I_{SS}/2} = \frac{\frac{1}{2}k_n'\!\left(\frac{W}{L}\right)V_{OV1}^2}{\frac{1}{2}k_n'\!\left(\frac{W}{L}\right)V_{OV}^2} \;\Rightarrow\; 2 = \frac{V_{OV1}^2}{V_{OV}^2}"
                              className="text-[13px] sm:text-[14px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="cc-9a" latex="V_{OV1}^2 = 2V_{OV}^2" className="text-[13.5px]" />,
                          ],
                          supportNote: (
                            <>
                              Both <KatexExpr latex="I_{SS}" className="text-[12px]" /> and the common factor <KatexExpr latex="\frac{1}{2}k_n'(W/L)" className="text-[12px]" /> cancel out.
                            </>
                          ),
                        },
                        {
                          label: (
                            <>
                              Take the positive square root to obtain <KatexExpr latex="V_{OV1}" className="text-[13px]" />.
                            </>
                          ),
                          equation: (
                            <KatexExpr
                              latex="V_{OV1} = \sqrt{2}\,V_{OV}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="cc-10a" latex="V_{OV1} > 0\;\;(\text{since } M_1 \text{ is ON})" className="text-[13px]" />,
                          ],
                          supportNote: (
                            <>
                              Only the positive root is valid because <KatexExpr latex="M_1" className="text-[12px]" /> is conducting all of <KatexExpr latex="I_{SS}" className="text-[12px]" />.
                            </>
                          ),
                        },
                        {
                          label: 'Substitute into the differential input equation from Step (e).',
                          equation: (
                            <KatexExpr
                              latex="V_{id(\max)} = \sqrt{2}\,V_{OV}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportEquations: [
                            <KatexExpr key="cc-11a" latex="V_{id} = V_{OV1}" className="text-[13.5px]" />,
                          ],
                          supportNote: (
                            <>
                              Gives the exact boundary input voltage where <KatexExpr latex="M_2" className="text-[12px]" /> just turns OFF.
                            </>
                          ),
                        },
                      ]}
                      finalLabel="Exact Turn-Off Boundary"
                      finalExpression={
                        <EqBox variant="final">
                          <KatexExpr
                            latex="V_{id(\max)} = \sqrt{2}\,V_{OV}"
                            className="text-[15.5px] font-bold text-[#102a4c]"
                          />
                        </EqBox>
                      }
                      physicalInterpretation={
                        <div className="space-y-2">
                          <p>
                            <strong>Exact boundary vs. complete current steering:</strong> At <KatexExpr latex="V_{id} = +\sqrt{2}\,V_{OV}" className="text-[12.5px]" />, <KatexExpr latex="M_2" className="text-[12.5px]" /> is <em>just turning OFF</em> (<KatexExpr latex="V_{GS2} = V_{TH}" className="text-[12.5px]" />, <KatexExpr latex="I_{D2} = 0" className="text-[12.5px]" />). Beyond this boundary, <KatexExpr latex="V_{GS2}" className="text-[12.5px]" /> falls below <KatexExpr latex="V_{TH}" className="text-[12.5px]" />, so <KatexExpr latex="M_2" className="text-[12.5px]" /> stays completely OFF and <KatexExpr latex="M_1" className="text-[12.5px]" /> carries all of <KatexExpr latex="I_{SS}" className="text-[12.5px]" />.
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                            <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs sm:text-[13px]">
                              <div className="font-semibold text-[#102a4c]">Positive differential input</div>
                              <div className="mt-0.5">
                                <KatexExpr latex="V_{id} \ge +\sqrt{2}\,V_{OV}" className="text-[13px] font-semibold" /> — <KatexExpr latex="M_2" className="text-[12px]" /> OFF, <KatexExpr latex="I_{D1} = I_{SS}" className="text-[12px]" />
                              </div>
                            </div>
                            <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs sm:text-[13px]">
                              <div className="font-semibold text-[#102a4c]">Negative differential input</div>
                              <div className="mt-0.5">
                                <KatexExpr latex="V_{id} \le -\sqrt{2}\,V_{OV}" className="text-[13px] font-semibold" /> — <KatexExpr latex="M_1" className="text-[12px]" /> OFF, <KatexExpr latex="I_{D2} = I_{SS}" className="text-[12px]" />
                              </div>
                            </div>
                          </div>
                          <p className="text-xs sm:text-[13px] text-slate-600">
                            Combined condition for complete current steering in either direction: <KatexExpr latex="|V_{id}| \ge \sqrt{2}\,V_{OV}" className="text-[13px] font-semibold" />.
                          </p>
                        </div>
                      }
                    />
                  )}

                  {/* Current Distribution Table */}
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                          <th className="px-4 py-2">Input <KatexExpr latex="V_{id} / V_{OV}" className="text-[12.5px]" /></th>
                          <th className="px-4 py-2"><KatexExpr latex="I_{D1} / I_{SS}" className="text-[12.5px]" /></th>
                          <th className="px-4 py-2"><KatexExpr latex="I_{D2} / I_{SS}" className="text-[12.5px]" /></th>
                          <th className="px-4 py-2">Transistor State</th>
                          <th className="px-4 py-2">Output <KatexExpr latex="V_{od}" className="text-[12.5px]" /></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-slate-700 font-mono text-xs sm:text-[13px]">
                        <tr>
                          <td className="px-4 py-2">≤ −√2</td>
                          <td className="px-4 py-2">0%</td>
                          <td className="px-4 py-2 font-bold text-emerald-700">100%</td>
                          <td className="px-4 py-2 font-sans"><MathFormula formula="M1" /> OFF, <MathFormula formula="M2" /> carries all <MathFormula formula="ISS" /></td>
                          <td className="px-4 py-2"><KatexExpr latex="-I_{SS}R_D" className="text-[12.5px]" /></td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2">−0.6</td>
                          <td className="px-4 py-2">21%</td>
                          <td className="px-4 py-2">79%</td>
                          <td className="px-4 py-2 font-sans">Partial steering (both ON)</td>
                          <td className="px-4 py-2"><KatexExpr latex="-0.58\,I_{SS}R_D" className="text-[12.5px]" /></td>
                        </tr>
                        <tr className="bg-indigo-50/40">
                          <td className="px-4 py-2 font-bold text-indigo-900">0</td>
                          <td className="px-4 py-2 font-bold text-indigo-900">50%</td>
                          <td className="px-4 py-2 font-bold text-indigo-900">50%</td>
                          <td className="px-4 py-2 font-sans font-semibold text-indigo-900">Balanced (equal split)</td>
                          <td className="px-4 py-2 font-bold text-indigo-900">0</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2">+0.6</td>
                          <td className="px-4 py-2">79%</td>
                          <td className="px-4 py-2">21%</td>
                          <td className="px-4 py-2 font-sans">Partial steering (both ON)</td>
                          <td className="px-4 py-2"><KatexExpr latex="+0.58\,I_{SS}R_D" className="text-[12.5px]" /></td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2">≥ +√2</td>
                          <td className="px-4 py-2 font-bold text-rose-700">100%</td>
                          <td className="px-4 py-2">0%</td>
                          <td className="px-4 py-2 font-sans"><MathFormula formula="M2" /> OFF, <MathFormula formula="M1" /> carries all <MathFormula formula="ISS" /></td>
                          <td className="px-4 py-2"><KatexExpr latex="+I_{SS}R_D" className="text-[12.5px]" /></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* ---------- TAB 5: SECTIONS 8 & 9 — EQUATIONS, SUMMARY & TRANSITION ---------- */}
            {analysisTab === 5 && (
              <div className="rounded-xl bg-white border border-indigo-200 p-4 sm:p-5 space-y-4">
                <div className="space-y-1">
                  <div className="text-sm sm:text-base font-bold text-[#102a4c]">
                    Section 8 — Important Equations
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Follow these six connected ideas in order to see how input voltage controls current sharing, produces the differential output, and stays within the allowed operating range.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {/* 1. Balanced Operation */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 sm:px-4 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-center">
                    <div className="space-y-1">
                      <div className="text-xs sm:text-sm font-bold text-[#102a4c]">
                        <span className="font-mono text-slate-500 mr-1.5">1.</span>
                        Balanced Operation – Equal Current Sharing
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                        When both gate voltages are equal, the two matched MOSFETs share the tail current equally.
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-center md:min-w-[230px]">
                      <KatexExpr latex="I_{D1} = I_{D2} = I_{SS}/2" className="text-[14.5px] font-semibold text-[#102a4c]" />
                    </div>
                  </div>

                  {/* 2. Tail Current Constraint */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 sm:px-4 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-center">
                    <div className="space-y-1">
                      <div className="text-xs sm:text-sm font-bold text-[#102a4c]">
                        <span className="font-mono text-slate-500 mr-1.5">2.</span>
                        Tail Current Constraint – Current Conservation
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                        Even when gate voltages change, the fixed tail current is always shared by both MOSFETs.
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-center md:min-w-[230px]">
                      <KatexExpr latex="I_{D1} + I_{D2} = I_{SS}" className="text-[14.5px] font-semibold text-[#102a4c]" />
                    </div>
                  </div>

                  {/* 3. Overdrive Voltage */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 sm:px-4 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-center">
                    <div className="space-y-1">
                      <div className="text-xs sm:text-sm font-bold text-[#102a4c]">
                        <span className="font-mono text-slate-500 mr-1.5">3.</span>
                        Overdrive Voltage – Current Relationship
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                        Overdrive voltage measures how far <KatexExpr latex="V_{GS}" className="text-[12px]" /> is above the turn-on voltage <KatexExpr latex="V_{TH}" className="text-[12px]" />. It sets how much drain current each MOSFET carries.
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-center space-y-1 md:min-w-[230px]">
                      <div>
                        <KatexExpr latex="V_{OV} = V_{GS} - V_{TH}" className="text-[14px] font-semibold text-[#102a4c]" />
                      </div>
                      <div>
                        <KatexExpr latex="I_D = \frac{1}{2}k_n'(W/L)V_{OV}^2" className="text-[14px] font-semibold text-[#102a4c]" />
                      </div>
                    </div>
                  </div>

                  {/* 4. Current Steering */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 sm:px-4 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-center">
                    <div className="space-y-1">
                      <div className="text-xs sm:text-sm font-bold text-[#102a4c]">
                        <span className="font-mono text-slate-500 mr-1.5">4.</span>
                        Current Steering – Input Controls Current Sharing
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                        The input difference <KatexExpr latex="V_{id}" className="text-[12px]" /> decides how much of <KatexExpr latex="I_{SS}" className="text-[12px]" /> flows in each branch: both MOSFETs share it during partial steering, or one carries all of <KatexExpr latex="I_{SS}" className="text-[12px]" /> during complete steering.
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-white px-3.5 py-2 space-y-1.5 md:min-w-[230px]">
                      <div className="text-center border-b border-slate-100 pb-1">
                        <KatexExpr latex="V_{id} = V_{G1} - V_{G2}" className="text-[14px] font-semibold text-[#102a4c]" />
                      </div>
                      <div className="flex items-center justify-between gap-3 text-[12px] text-slate-600">
                        <span>Partial:</span>
                        <KatexExpr latex="0 < |V_{id}| < \sqrt{2}\,V_{OV}" className="text-[13px] font-semibold text-[#102a4c]" />
                      </div>
                      <div className="flex items-center justify-between gap-3 text-[12px] text-slate-600">
                        <span>Complete:</span>
                        <KatexExpr latex="|V_{id}| \ge \sqrt{2}\,V_{OV}" className="text-[13px] font-semibold text-[#102a4c]" />
                      </div>
                    </div>
                  </div>

                  {/* 5. Differential Output Voltage */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 sm:px-4 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-center">
                    <div className="space-y-1">
                      <div className="text-xs sm:text-sm font-bold text-[#102a4c]">
                        <span className="font-mono text-slate-500 mr-1.5">5.</span>
                        Differential Output Voltage
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                        The difference between the two drain currents creates different voltage drops across the drain resistors, producing the output voltage difference.
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-center space-y-1 md:min-w-[230px]">
                      <div>
                        <KatexExpr latex="V_{od} = V_{D2} - V_{D1}" className="text-[14px] font-semibold text-[#102a4c]" />
                      </div>
                      <div>
                        <KatexExpr latex="V_{od} = (I_{D1} - I_{D2})R_D" className="text-[14px] font-semibold text-[#102a4c]" />
                      </div>
                    </div>
                  </div>

                  {/* 6. Input Common-Mode Range (ICMR) */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 sm:px-4 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-center">
                    <div className="space-y-1">
                      <div className="text-xs sm:text-sm font-bold text-[#102a4c]">
                        <span className="font-mono text-slate-500 mr-1.5">6.</span>
                        Input Common-Mode Range (ICMR)
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                        The allowed range of common-mode gate voltage <KatexExpr latex="V_{CM}" className="text-[12px]" /> so the tail current source keeps supplying <KatexExpr latex="I_{SS}" className="text-[12px]" /> (lower limit) and both MOSFETs stay in saturation (upper limit).
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-white px-3.5 py-2 space-y-1.5 md:min-w-[230px]">
                      <div className="text-center border-b border-slate-100 pb-1">
                        <KatexExpr latex="V_{CM(\min)} \le V_{CM} \le V_{CM(\max)}" className="text-[13.5px] font-semibold text-[#102a4c]" />
                      </div>
                      <div className="flex items-center justify-between gap-3 text-[12px] text-slate-600">
                        <span>Min:</span>
                        <KatexExpr latex="-V_{SS} + V_{CS} + V_{TH} + V_{OV}" className="text-[12.5px] font-semibold text-[#102a4c]" />
                      </div>
                      <div className="flex items-center justify-between gap-3 text-[12px] text-slate-600">
                        <span>Max:</span>
                        <KatexExpr latex="V_{DD} - (I_{SS}/2)R_D + V_{TH}" className="text-[12.5px] font-semibold text-[#102a4c]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------- TAB 6: LABORATORY EXERCISE ---------- */}
            {analysisTab === 'lab' && (
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: Current Redistribution &amp; ICMR
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Adjust <KatexExpr latex="V_{id}" className="text-[13px]" />, <KatexExpr latex="V_{CM}" className="text-[13px]" />, <KatexExpr latex="V_{OV}" className="text-[13px]" />, and <KatexExpr latex="I_{SS}" className="text-[13px]" /> to observe partial steering, complete steering, and ICMR limits (<MathFormula formula="VDD = +2.5 V, VSS = −2.5 V, RD = 2 kΩ" />).
                  </p>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 p-3.5">
                      <div className="text-[11px] font-mono font-semibold text-indigo-800 uppercase">
                        Drain Currents (<MathFormula formula="ID1 / ID2" className="normal-case text-indigo-800" />)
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
                        Diff Output <MathFormula formula="Vod" className="normal-case text-emerald-800" />
                      </div>
                      <div className="mt-1 text-lg sm:text-xl font-bold font-mono text-emerald-950 tabular-nums">
                        {lab.vodV >= 0 ? '+' : ''}
                        {lab.vodV.toFixed(2)} V
                      </div>
                      <div className="text-xs font-mono text-emerald-800 tabular-nums">
                        <MathFormula formula="VD1" className="text-emerald-800" />={lab.vD1V.toFixed(2)}V · <MathFormula formula="VD2" className="text-emerald-800" />={lab.vD2V.toFixed(2)}V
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
                        M1: {(lab.frac1 * 100).toFixed(0)}% · M2: {(lab.frac2 * 100).toFixed(0)}%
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
                          TRANSFER CURVES: <RichMathText text="ID1 / ISS" /> (INDIGO) &amp; <RichMathText text="ID2 / ISS" /> (EMERALD)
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
                      aria-label="Normalized MOS differential pair current-steering curves showing ID1/ISS and ID2/ISS versus Vid/VOV with live operating point and tail split bars"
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
                              {renderSvgNotation(g.label, 9.5)}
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
                        Differential Input {renderSvgNotation('Vid / VOV', 9.5)} →
                      </text>

                      <line x1="56" y1="186" x2="456" y2="186" stroke="#0f172a" strokeWidth="2" />
                      <line x1="56" y1="22" x2="56" y2="186" stroke="#0f172a" strokeWidth="2" />

                      <path d={lab.path1} fill="none" stroke="#4f46e5" strokeWidth="3.2" strokeLinejoin="round" />
                      <path d={lab.path2} fill="none" stroke="#059669" strokeWidth="3.2" strokeLinejoin="round" />

                      <text x="414" y="42" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        {renderSvgNotation('ID1', 11)}
                      </text>
                      <text x="86" y="42" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        {renderSvgNotation('ID2', 11)}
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
                        {renderSvgNotation('ID1', 11.5)}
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
                        {renderSvgNotation('ID2', 11.5)}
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
                          onClick={() => applyPreset('partial')}
                          className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                        >
                          Partial Steer
                        </button>
                        <button
                          type="button"
                          onClick={() => applyPreset('complete')}
                          className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                        >
                          Complete Steer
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
                            Diff Input <MathFormula formula="Vid" />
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
       * SECTION 8 SUMMARY TABLE & SECTION 9 CONNECTION TO TOPIC 1.10
       * (Shown ONLY under Tab 5: Equations per user preference)
       * ==================================================================*/}
      {analysisTab === 5 && (
        <section
          id="t19-step3"
          className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
        >
          <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              Revision Summary and Next Topic
            </h3>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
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
                    <td className="px-4 py-2.5 font-semibold text-[#102a4c]">Balanced Operation</td>
                    <td className="px-4 py-2.5"><KatexExpr latex="V_{G1} = V_{G2}" className="text-[13px]" /></td>
                    <td className="px-4 py-2.5"><KatexExpr latex="I_{D1} = I_{D2} = I_{SS}/2" className="text-[13px]" /></td>
                    <td className="px-4 py-2.5"><KatexExpr latex="V_{D1} = V_{D2},\; V_{od} = 0" className="text-[13px]" /></td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-[#102a4c]">Differential-Mode</td>
                    <td className="px-4 py-2.5"><KatexExpr latex="V_{id} = V_{G1} - V_{G2} \neq 0" className="text-[13px]" /></td>
                    <td className="px-4 py-2.5"><KatexExpr latex="I_{SS}/2 \pm \Delta I" className="text-[13px]" /></td>
                    <td className="px-4 py-2.5"><KatexExpr latex="V_{od} = \pm 2\Delta I\,R_D" className="text-[13px]" /></td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-[#102a4c]">Common-Mode</td>
                    <td className="px-4 py-2.5"><KatexExpr latex="V_{G1} = V_{G2} = V_{CM}" className="text-[13px]" /></td>
                    <td className="px-4 py-2.5"><KatexExpr latex="I_{D1} = I_{D2} = I_{SS}/2" className="text-[13px]" /></td>
                    <td className="px-4 py-2.5"><KatexExpr latex="V_{od} = 0" className="text-[13px]" /> (within ICMR)</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-indigo-900">Partial Steering</td>
                    <td className="px-4 py-2.5"><KatexExpr latex="0 < |V_{id}| < \sqrt{2}\,V_{OV}" className="text-[13px]" /></td>
                    <td className="px-4 py-2.5">Unequal, sum = <MathFormula formula="ISS" /></td>
                    <td className="px-4 py-2.5">Both <MathFormula formula="M1, M2" /> in saturation</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-rose-900">Complete Steering</td>
                    <td className="px-4 py-2.5"><KatexExpr latex="|V_{id}| \ge \sqrt{2}\,V_{OV}" className="text-[13px]" /></td>
                    <td className="px-4 py-2.5">100% / 0% of <MathFormula formula="ISS" /></td>
                    <td className="px-4 py-2.5">One OFF; <KatexExpr latex="V_{od} = \pm I_{SS}R_D" className="text-[13px]" /></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wide text-indigo-900 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Section 9 — Connection to Topic 1.10
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">
                We have studied how the MOS differential pair divides and steers its tail current according to the input voltage difference. We will now examine how small input variations around the balanced operating point produce changes in the output voltage. This is called small-signal analysis.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
