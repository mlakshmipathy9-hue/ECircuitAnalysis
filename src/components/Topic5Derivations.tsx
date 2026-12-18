import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { MathFormula, formatProseNotation, renderSvgNotation } from './MathFormula';
import { DerivationBoard, Eq, EqBox, Frac, KatexExpr } from './DerivationBoard';

export type PrimaryAnalysisId = 'dc' | 'ac' | 'lab';
export type AcSubTabId = 'midband' | 'low' | 'high';
type DerivationTabId = 'dc' | 'midband' | 'low' | 'high' | 'lab';

interface DerivationTabMeta {
  id: DerivationTabId;
  label: string;
  shortLabel: string;
}

const DERIVATION_FLOW: DerivationTabMeta[] = [
  { id: 'dc', label: '1. DC Analysis (Bias & Q-Point)', shortLabel: '1. DC Analysis' },
  { id: 'midband', label: '2.1 Midband AC (Av, Avs, Rin, Rout)', shortLabel: '2.1 Midband' },
  { id: 'low', label: '2.2 Low-Frequency AC (fL)', shortLabel: '2.2 Low Freq (fL)' },
  { id: 'high', label: '2.3 High-Frequency AC (fH)', shortLabel: '2.3 High Freq (fH)' },
  { id: 'lab', label: '3. Laboratory Exercise (Freq Response & Bias)', shortLabel: '3. Lab Exercise' },
];

const AC_SUB_TABS: { id: AcSubTabId; label: string; shortLabel: string }[] = [
  { id: 'midband', label: '2.1 Midband AC (Av, Avs, Rin, Rout)', shortLabel: '2.1 Midband' },
  { id: 'low', label: '2.2 Low-Frequency AC (fL)', shortLabel: '2.2 Low Freq (fL)' },
  { id: 'high', label: '2.3 High-Frequency AC (fH)', shortLabel: '2.3 High Freq (fH)' },
];

export interface Topic5DerivationsProps {
  requestedMode?: { mode: PrimaryAnalysisId; nonce: number } | null;
  onPrimaryModeChange?: (mode: PrimaryAnalysisId) => void;
}

interface StepBlockProps {
  number: string;
  title: React.ReactNode;
  accent?: 'slate' | 'indigo' | 'emerald' | 'amber' | 'sky';
  compact?: boolean;
  children: React.ReactNode;
}

const StepBlock: React.FC<StepBlockProps> = ({
  number,
  title,
  accent = 'slate',
  compact = false,
  children,
}) => {
  const styles: Record<string, { border: string; bg: string; badge: string }> = {
    slate: {
      border: 'border-slate-200',
      bg: 'bg-slate-50/60',
      badge: 'bg-slate-800 text-white',
    },
    indigo: {
      border: 'border-slate-200',
      bg: 'bg-slate-50/70',
      badge: 'bg-[#1e3a5f] text-white',
    },
    emerald: {
      border: 'border-slate-200',
      bg: 'bg-slate-50/70',
      badge: 'bg-[#1e3a5f] text-white',
    },
    amber: {
      border: 'border-slate-200',
      bg: 'bg-slate-50/70',
      badge: 'bg-[#1e3a5f] text-white',
    },
    sky: {
      border: 'border-slate-200',
      bg: 'bg-slate-50/70',
      badge: 'bg-[#1e3a5f] text-white',
    },
  };

  const s = styles[accent];

  return (
    <div
      className={`rounded-xl border ${s.border} ${s.bg} ${
        compact ? 'px-3.5 py-3 space-y-2' : 'p-4 space-y-2.5'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-mono font-bold shrink-0 ${s.badge}`}
        >
          {number}
        </span>
        <h4 className="text-sm font-bold text-slate-900 leading-snug">
          {typeof title === 'string' ? formatProseNotation(title, 'sb-t') : title}
        </h4>
      </div>
      <div
        className={`text-xs sm:text-sm text-slate-700 leading-relaxed ${
          compact ? 'space-y-1.5' : 'space-y-2'
        }`}
      >
        {children}
      </div>
    </div>
  );
};

/* ============================================================================
 * TOPIC 1.5 AC-ONLY SVG NOTATION HELPER (Prevents multi-symbol baseline drift)
 * ==========================================================================*/
function acSvgSym(expr: string, baseFontSize: number): React.ReactNode {
  return renderSvgNotation(`${expr}\u200B`, baseFontSize);
}

/* Shared DerivationBoard, Eq, Frac, EqBox imported from ./DerivationBoard */

/* ============================================================================
 * SVG 1A: STAGE 1 — BASIC RC-COUPLED CIRCUIT WITH DC RULES APPLIED
 * ==========================================================================*/
const BasicCircuitDcRulesSvg: React.FC = () => (
  <svg
    viewBox="0 0 390 225"
    className="w-full h-auto block"
    role="img"
    aria-label="Basic RC-coupled BJT amplifier showing AC source vs set to zero with source resistance RS and coupling/bypass capacitors CC1, CC2, and CE replaced by open circuits at DC"
  >
    {/* +VCC Rail */}
    <line x1="138" y1="22" x2="266" y2="22" stroke="#b91c1c" strokeWidth="2.2" />
    <text x="272" y="26" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +{renderSvgNotation('VCC', 10.5)}
    </text>

    {/* Ground Rail */}
    <line x1="14" y1="202" x2="374" y2="202" stroke="#334155" strokeWidth="2" />

    {/* Muted AC Source vs = 0 */}
    <circle cx="32" cy="118" r="11" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2" />
    <text x="32" y="100" textAnchor="middle" fill="#64748b" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vs = 0', 9.2)}
    </text>
    <line x1="32" y1="129" x2="32" y2="202" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <line x1="43" y1="118" x2="54" y2="118" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />

    {/* Muted Source Resistor RS */}
    <rect x="54" y="111" width="26" height="14" rx="2.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <text x="67" y="103" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RS', 9)}
    </text>
    <line x1="80" y1="118" x2="92" y2="118" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />

    {/* CC1 OPEN (Red X) */}
    <line x1="92" y1="106" x2="92" y2="130" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="100" y1="106" x2="100" y2="130" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="87" y1="108" x2="105" y2="128" stroke="#dc2626" strokeWidth="1.8" />
    <line x1="105" y1="108" x2="87" y2="128" stroke="#dc2626" strokeWidth="1.8" />
    <text x="96" y="98" textAnchor="middle" fill="#dc2626" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC1', 9.2)}
    </text>
    <text x="96" y="144" textAnchor="middle" fill="#dc2626" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OPEN
    </text>
    <line x1="100" y1="118" x2="138" y2="118" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />

    {/* Active Voltage Divider R1 & R2 */}
    <line x1="138" y1="22" x2="138" y2="44" stroke="#0f172a" strokeWidth="1.9" />
    <rect x="130" y="44" width="16" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="123" y="66" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1', 10)}
    </text>
    <line x1="138" y1="80" x2="138" y2="118" stroke="#0f172a" strokeWidth="1.9" />
    <circle cx="138" cy="118" r="3.4" fill="#0f172a" />

    <line x1="138" y1="118" x2="138" y2="142" stroke="#0f172a" strokeWidth="1.9" />
    <rect x="130" y="142" width="16" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="123" y="164" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R2', 10)}
    </text>
    <line x1="138" y1="178" x2="138" y2="202" stroke="#0f172a" strokeWidth="1.9" />

    {/* Base Wire to Q1 */}
    <line x1="138" y1="118" x2="194" y2="118" stroke="#0f172a" strokeWidth="1.9" />

    {/* Active Q1 */}
    <circle cx="210" cy="118" r="20" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <line x1="201" y1="105" x2="201" y2="131" stroke="#0f172a" strokeWidth="2.8" />
    <line x1="194" y1="118" x2="201" y2="118" stroke="#0f172a" strokeWidth="1.9" />
    <line x1="201" y1="112" x2="232" y2="100" stroke="#0f172a" strokeWidth="1.9" />
    <line x1="201" y1="124" x2="232" y2="136" stroke="#0f172a" strokeWidth="1.9" />
    <polygon points="223,131 230,136 221,137" fill="#0f172a" />
    <text x="188" y="96" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Q1', 10)}
    </text>
    <text x="188" y="114" textAnchor="end" fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      B
    </text>
    <text x="240" y="103" textAnchor="start" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      C
    </text>
    <text x="240" y="136" textAnchor="start" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      E
    </text>

    {/* Active RC */}
    <line x1="232" y1="22" x2="232" y2="38" stroke="#0f172a" strokeWidth="1.9" />
    <rect x="224" y="38" width="16" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="217" y="60" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 10)}
    </text>
    <line x1="232" y1="74" x2="232" y2="100" stroke="#0f172a" strokeWidth="1.9" />
    <circle cx="232" cy="88" r="3.4" fill="#0f172a" />

    {/* Active RE */}
    <line x1="232" y1="136" x2="232" y2="152" stroke="#0f172a" strokeWidth="1.9" />
    <circle cx="232" cy="144" r="3.2" fill="#0f172a" />
    <rect x="224" y="152" width="16" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="217" y="172" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE', 10)}
    </text>
    <line x1="232" y1="184" x2="232" y2="202" stroke="#0f172a" strokeWidth="1.9" />

    {/* CE OPEN (Red X) */}
    <line x1="232" y1="144" x2="282" y2="144" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <line x1="282" y1="144" x2="282" y2="164" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <line x1="271" y1="164" x2="293" y2="164" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="271" y1="172" x2="293" y2="172" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="272" y1="160" x2="292" y2="176" stroke="#dc2626" strokeWidth="1.8" />
    <line x1="292" y1="160" x2="272" y2="176" stroke="#dc2626" strokeWidth="1.8" />
    <line x1="282" y1="172" x2="282" y2="202" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <text x="298" y="167" fill="#dc2626" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CE', 9.2)}
    </text>
    <text x="298" y="179" fill="#dc2626" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OPEN
    </text>

    {/* CC2 OPEN (Red X) */}
    <line x1="232" y1="88" x2="286" y2="88" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <line x1="286" y1="76" x2="286" y2="100" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="294" y1="76" x2="294" y2="100" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="281" y1="78" x2="299" y2="98" stroke="#dc2626" strokeWidth="1.8" />
    <line x1="299" y1="78" x2="281" y2="98" stroke="#dc2626" strokeWidth="1.8" />
    <text x="290" y="68" textAnchor="middle" fill="#dc2626" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC2', 9.2)}
    </text>
    <text x="290" y="114" textAnchor="middle" fill="#dc2626" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OPEN
    </text>
    <line x1="294" y1="88" x2="348" y2="88" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />

    {/* Muted Disconnected Load RL */}
    <line x1="348" y1="88" x2="348" y2="118" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <rect x="340" y="118" width="16" height="38" rx="3" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <line x1="348" y1="156" x2="348" y2="202" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <text x="362" y="136" fill="#64748b" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RL', 9.2)}
    </text>
    <text x="362" y="148" fill="#64748b" fontSize="8" fontFamily="IBM Plex Mono, monospace">
      (Off)
    </text>
  </svg>
);

/* ============================================================================
 * SVG 1B: STAGE 2 — RESULTING DC VOLTAGE-DIVIDER CIRCUIT (BEFORE THÉVENIN)
 * ==========================================================================*/
const VoltageDividerDcSvg: React.FC = () => (
  <svg
    viewBox="0 0 360 225"
    className="w-full h-auto block"
    role="img"
    aria-label="DC equivalent circuit after removing open-circuited capacitors, leaving voltage-divider resistors R1 and R2 connected to Q1, RC, RE, and VCC with a Thévenin cut line at the base"
  >
    {/* Highlighted Left Box: R1-R2 Divider to be Thévenin-reduced */}
    <rect
      x="38"
      y="34"
      width="110"
      height="158"
      rx="9"
      fill="#fef3c7"
      fillOpacity="0.45"
      stroke="#d97706"
      strokeWidth="1.3"
      strokeDasharray="4 3"
    />
    <text x="93" y="186" textAnchor="middle" fill="#92400e" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Thévenin Region
    </text>

    {/* +VCC Rail */}
    <line x1="88" y1="22" x2="262" y2="22" stroke="#b91c1c" strokeWidth="2.2" />
    <text x="270" y="26" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +{renderSvgNotation('VCC', 10.5)}
    </text>

    {/* Ground Rail */}
    <line x1="30" y1="202" x2="320" y2="202" stroke="#334155" strokeWidth="2" />

    {/* R1 */}
    <line x1="112" y1="22" x2="112" y2="46" stroke="#0f172a" strokeWidth="1.9" />
    <rect x="104" y="46" width="16" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="96" y="68" textAnchor="end" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1', 10.5)}
    </text>
    <line x1="112" y1="82" x2="112" y2="114" stroke="#0f172a" strokeWidth="1.9" />
    <circle cx="112" cy="114" r="3.6" fill="#0f172a" />

    {/* R2 */}
    <line x1="112" y1="114" x2="112" y2="136" stroke="#0f172a" strokeWidth="1.9" />
    <rect x="104" y="136" width="16" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="96" y="158" textAnchor="end" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R2', 10.5)}
    </text>
    <line x1="112" y1="172" x2="112" y2="202" stroke="#0f172a" strokeWidth="1.9" />

    {/* Vertical Dashed Thévenin Cut at Base */}
    <line x1="160" y1="10" x2="160" y2="208" stroke="#4f46e5" strokeWidth="1.5" strokeDasharray="5 3" />
    <text x="160" y="220" textAnchor="middle" fill="#4338ca" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Cut Left of Base (B)
    </text>

    {/* Base Wire across Cut to Q1 */}
    <line x1="112" y1="114" x2="212" y2="114" stroke="#0f172a" strokeWidth="1.9" />
    <text x="184" y="106" textAnchor="middle" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IB', 9.5)} →
    </text>

    {/* Q1 */}
    <circle cx="228" cy="114" r="21" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <line x1="219" y1="101" x2="219" y2="127" stroke="#0f172a" strokeWidth="2.8" />
    <line x1="212" y1="114" x2="219" y2="114" stroke="#0f172a" strokeWidth="1.9" />
    <line x1="219" y1="107" x2="252" y2="96" stroke="#0f172a" strokeWidth="1.9" />
    <line x1="219" y1="121" x2="252" y2="132" stroke="#0f172a" strokeWidth="1.9" />
    <polygon points="243,127 250,132 241,133" fill="#0f172a" />
    <text x="206" y="92" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Q1', 10)}
    </text>
    <text x="203" y="127" textAnchor="end" fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      B
    </text>
    <text x="244" y="92" textAnchor="end" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      C
    </text>
    <text x="244" y="143" textAnchor="end" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      E
    </text>

    {/* RC */}
    <line x1="252" y1="22" x2="252" y2="40" stroke="#0f172a" strokeWidth="1.9" />
    <rect x="244" y="40" width="16" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="268" y="62" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 10.5)}
    </text>
    <line x1="252" y1="76" x2="252" y2="96" stroke="#0f172a" strokeWidth="1.9" />
    <text x="264" y="93" fill="#b91c1c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓ {renderSvgNotation('IC', 9.5)}
    </text>

    {/* RE */}
    <line x1="252" y1="132" x2="252" y2="148" stroke="#0f172a" strokeWidth="1.9" />
    <rect x="244" y="148" width="16" height="34" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="268" y="169" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE', 10.5)}
    </text>
    <line x1="252" y1="182" x2="252" y2="202" stroke="#0f172a" strokeWidth="1.9" />
    <text x="264" y="144" fill="#475569" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓ {renderSvgNotation('IE', 9.2)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 1C: STAGE 3 — THÉVENIN DC EQUIVALENT CIRCUIT WITH KVL LOOPS 1 & 2
 * ==========================================================================*/
const TheveninDcEquivalentSvg: React.FC = () => (
  <svg
    viewBox="0 0 360 225"
    className="w-full h-auto block"
    role="img"
    aria-label="Thévenin DC equivalent circuit showing VTh, RTh, Loop 1 Base-Emitter KVL, and Loop 2 Collector-Emitter KVL"
  >
    {/* +VCC Rail */}
    <line x1="185" y1="22" x2="286" y2="22" stroke="#b91c1c" strokeWidth="2.2" />
    <text x="292" y="26" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +{renderSvgNotation('VCC', 10.5)}
    </text>

    {/* Ground Rail */}
    <line x1="18" y1="202" x2="344" y2="202" stroke="#334155" strokeWidth="2" />

    {/* Loop 1 (Input KVL) */}
    <rect
      x="74"
      y="128"
      width="114"
      height="64"
      rx="8"
      fill="#fef3c7"
      fillOpacity="0.55"
      stroke="#d97706"
      strokeWidth="1.3"
      strokeDasharray="4 3"
    />
    <text x="131" y="156" textAnchor="middle" fill="#92400e" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Loop 1 (KVL)
    </text>
    <text x="131" y="172" textAnchor="middle" fill="#b45309" fontSize="8.8" fontFamily="IBM Plex Mono, monospace">
      Finds {renderSvgNotation('IB, IC', 8.8)}
    </text>

    {/* Loop 2 (Output KVL) */}
    <rect
      x="270"
      y="40"
      width="76"
      height="152"
      rx="8"
      fill="#eef2ff"
      fillOpacity="0.55"
      stroke="#4f46e5"
      strokeWidth="1.3"
      strokeDasharray="4 3"
    />
    <text x="308" y="108" textAnchor="middle" fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Loop 2
    </text>
    <text x="308" y="122" textAnchor="middle" fill="#4338ca" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
      (KVL)
    </text>
    <text x="308" y="138" textAnchor="middle" fill="#4338ca" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VCE', 8.5)}
    </text>

    {/* VTh Source */}
    <circle cx="48" cy="156" r="16" fill="#fef3c7" stroke="#d97706" strokeWidth="1.9" />
    <text x="48" y="160" textAnchor="middle" fill="#92400e" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VTh', 9.8)}
    </text>
    <text x="24" y="148" fill="#d97706" fontSize="10" fontWeight="700">+</text>
    <text x="24" y="172" fill="#d97706" fontSize="10" fontWeight="700">−</text>
    <line x1="48" y1="172" x2="48" y2="202" stroke="#0f172a" strokeWidth="1.8" />
    <line x1="48" y1="140" x2="48" y2="110" stroke="#0f172a" strokeWidth="1.8" />
    <line x1="48" y1="110" x2="78" y2="110" stroke="#0f172a" strokeWidth="1.8" />

    {/* RTh */}
    <rect x="78" y="101" width="42" height="18" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
    <text x="99" y="92" textAnchor="middle" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RTh', 9.5)}
    </text>
    <line x1="120" y1="110" x2="192" y2="110" stroke="#0f172a" strokeWidth="1.8" />
    <text x="156" y="102" textAnchor="middle" fill="#b45309" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IB', 9.2)} →
    </text>

    {/* Q1 */}
    <circle cx="208" cy="110" r="20" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
    <line x1="199" y1="97" x2="199" y2="123" stroke="#0f172a" strokeWidth="2.8" />
    <line x1="192" y1="110" x2="199" y2="110" stroke="#0f172a" strokeWidth="1.8" />
    <line x1="199" y1="103" x2="230" y2="92" stroke="#0f172a" strokeWidth="1.8" />
    <line x1="199" y1="117" x2="230" y2="128" stroke="#0f172a" strokeWidth="1.8" />
    <polygon points="221,123 228,128 219,129" fill="#0f172a" />
    <text x="184" y="122" textAnchor="end" fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      B
    </text>
    <text x="222" y="88" textAnchor="end" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      C
    </text>
    <text x="222" y="140" textAnchor="end" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      E
    </text>

    {/* VBE & VCE */}
    <text x="200" y="142" textAnchor="end" fill="#b45309" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VBE', 8.5)}
    </text>
    <text x="234" y="114" fill="#4338ca" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +{renderSvgNotation('VCE', 8.5)}−
    </text>

    {/* RC */}
    <line x1="230" y1="22" x2="230" y2="38" stroke="#0f172a" strokeWidth="1.8" />
    <rect x="222" y="38" width="16" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
    <text x="215" y="60" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 10)}
    </text>
    <line x1="230" y1="74" x2="230" y2="92" stroke="#0f172a" strokeWidth="1.8" />
    <text x="236" y="88" fill="#b91c1c" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓{renderSvgNotation('IC', 8.8)}
    </text>

    {/* RE */}
    <line x1="230" y1="128" x2="230" y2="148" stroke="#0f172a" strokeWidth="1.8" />
    <rect x="222" y="148" width="16" height="34" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
    <text x="215" y="169" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE', 10)}
    </text>
    <line x1="230" y1="182" x2="230" y2="202" stroke="#0f172a" strokeWidth="1.8" />
    <text x="236" y="143" fill="#475569" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓{renderSvgNotation('IE', 8.8)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2A-0: HOW THE GENERAL MIDBAND AC EQUIVALENT CIRCUIT IS DERIVED (3 STAGES)
 * ==========================================================================*/
const MidbandCircuitDerivationSvg: React.FC<{
  stage: 1 | 2 | 3;
  onStageChange: (stage: 1 | 2 | 3) => void;
}> = ({ stage, onStageChange }) => {

  const stageMeta: Record<
    1 | 2 | 3,
    {
      shortTitle: string;
      badge: string;
      heading: string;
      accentBorder: string;
      accentBg: string;
      accentText: string;
      explanation: React.ReactNode;
    }
  > = {
    1: {
      shortTitle: 'Stage 1: Original Amplifier',
      badge: 'Stage 1 of 3',
      heading: 'Original RC-Coupled BJT Amplifier (with RS and unbypassed RE)',
      accentBorder: 'border-slate-300',
      accentBg: 'bg-slate-50',
      accentText: 'text-slate-900',
      explanation: (
        <>
          <strong>Start with the complete RC-coupled amplifier:</strong> It includes the AC signal source{' '}
          <MathFormula formula="vs" /> with its internal source resistance <MathFormula formula="RS" />, DC supply{' '}
          <MathFormula formula="+VCC" />, voltage-divider bias resistors <MathFormula formula="R1, R2" />, collector resistor{' '}
          <MathFormula formula="RC" />, emitter resistor <MathFormula formula="RE" />, coupling capacitors{' '}
          <MathFormula formula="CC1, CC2" />, transistor <MathFormula formula="Q1" />, and external load{' '}
          <MathFormula formula="RL" />. The optional emitter bypass capacitor <MathFormula formula="CE" /> is shown{' '}
          <strong>open/disconnected</strong> for the general case (keeping <MathFormula formula="RE" /> unbypassed) and is connected later in <strong>Simplified Cases A &amp; C</strong>.
        </>
      ),
    },
    2: {
      shortTitle: 'Stage 2: AC Ground & Short Caps',
      badge: 'Stage 2 of 3',
      heading: 'Ground +VCC and Short-Circuit Coupling Capacitors (CC1, CC2)',
      accentBorder: 'border-indigo-300',
      accentBg: 'bg-indigo-50/50',
      accentText: 'text-indigo-950',
      explanation: (
        <>
          <strong>Apply midband AC rules:</strong> At midband frequencies, <MathFormula formula="CC1" /> and{' '}
          <MathFormula formula="CC2" /> act as <strong>AC short circuits</strong>, and the constant DC supply{' '}
          <MathFormula formula="+VCC" /> acts as <strong>AC ground</strong> (<MathFormula formula="ΔVCC = 0 V" />). As a result,{' '}
          <MathFormula formula="R1" /> folds down in parallel with <MathFormula formula="R2" /> to form{' '}
          <MathFormula formula="RB = R1 ∥ R2" /> at the Base, and <MathFormula formula="RC" /> folds down in parallel with{' '}
          <MathFormula formula="RL" /> (<MathFormula formula="R'C = RC ∥ RL" />) at the Collector, while{' '}
          <MathFormula formula="RS" /> and <MathFormula formula="RE" /> stay in the circuit.
        </>
      ),
    },
    3: {
      shortTitle: 'Stage 3: Hybrid-π Model',
      badge: 'Stage 3 of 3',
      heading: 'Replace BJT Q1 with the General Hybrid-π Small-Signal Model',
      accentBorder: 'border-emerald-300',
      accentBg: 'bg-emerald-50/50',
      accentText: 'text-emerald-950',
      explanation: (
        <>
          <strong>Substitute the Hybrid-π model for <MathFormula formula="Q1" />:</strong> Place base–emitter resistance{' '}
          <MathFormula formula="rπ" /> between Base (B) and Emitter (E), and controlled current source{' '}
          <MathFormula formula="gm·vπ" /> (equivalently <MathFormula formula="β·ib" />) between Collector (C) and Emitter (E), with{' '}
          <MathFormula formula="RE" /> connected from the shared Emitter node to AC ground (and <MathFormula formula="ro" /> neglected).
        </>
      ),
    },
  };

  const current = stageMeta[stage];

  return (
    <div className="space-y-2">
      {/* Stage Selector Tabs (Shows One Circuit at a Time) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="tablist" aria-label="Circuit derivation stages">
        {([1, 2, 3] as const).map((s) => {
          const active = stage === s;
          return (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStageChange(s)}
              className={`px-3 py-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-[#102a4c] text-white border-[#102a4c] shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="text-[11px] sm:text-xs font-mono font-bold">
                {stageMeta[s].shortTitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Single Active Circuit Frame */}
      <div className={`rounded-lg border ${current.accentBorder} bg-white p-2 sm:p-3 space-y-2`}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className={`text-xs font-mono font-bold ${current.accentText}`}>
            {formatProseNotation(current.heading, 'mb-hd')}
          </div>
          <span className="text-[11px] font-mono font-semibold text-slate-500">
            {current.badge}
          </span>
        </div>

        {stage === 1 && (
          <svg
            viewBox="0 0 640 282"
            className="w-full max-w-3xl mx-auto h-auto block"
            role="img"
            aria-label="Stage 1: Original RC-coupled BJT amplifier with source resistance RS, bias resistors R1 and R2, coupling capacitors CC1 and CC2, collector resistor RC, emitter resistor RE with optional open bypass capacitor CE, and load RL"
          >
            <rect x="0" y="0" width="640" height="282" rx="8" fill="#ffffff" />

            {/* +VCC Top Rail */}
            <line x1="210" y1="36" x2="424" y2="36" stroke="#e11d48" strokeWidth="2.4" strokeDasharray="6 4" />
            <text x="317" y="24" textAnchor="middle" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('+VCC', 11.5)} (DC Supply → AC GND in Stage 2)
            </text>

            {/* Ground Rail */}
            <line x1="36" y1="248" x2="604" y2="248" stroke="#1e293b" strokeWidth="2.6" />

            {/* Input Source vs */}
            <circle cx="68" cy="186" r="17" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
            <path d="M 58 186 Q 63 176 68 186 T 78 186" fill="none" stroke="#4f46e5" strokeWidth="1.9" />
            <text x="40" y="190" textAnchor="end" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('vs', 12.5)}
            </text>
            <line x1="68" y1="203" x2="68" y2="248" stroke="#475569" strokeWidth="2" />
            <line x1="68" y1="169" x2="68" y2="132" stroke="#4f46e5" strokeWidth="2.2" />
            <line x1="68" y1="132" x2="98" y2="132" stroke="#4f46e5" strokeWidth="2.2" />

            {/* Source Resistor RS */}
            <rect x="98" y="123" width="46" height="18" rx="3.5" fill="#fffbeb" stroke="#d97706" strokeWidth="2.1" />
            <text x="121" y="114" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('RS', 12)}
            </text>
            <line x1="144" y1="132" x2="170" y2="132" stroke="#4f46e5" strokeWidth="2.2" />

            {/* Coupling Capacitor CC1 */}
            <line x1="170" y1="114" x2="170" y2="150" stroke="#0284c7" strokeWidth="3.2" />
            <line x1="180" y1="114" x2="180" y2="150" stroke="#0284c7" strokeWidth="3.2" />
            <text x="175" y="104" textAnchor="middle" fill="#0369a1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('CC1', 11.5)}
            </text>
            <line x1="180" y1="132" x2="316" y2="132" stroke="#1e293b" strokeWidth="2.2" />
            <circle cx="242" cy="132" r="3.8" fill="#1e293b" />

            {/* Bias Resistor R1 */}
            <line x1="242" y1="36" x2="242" y2="52" stroke="#e11d48" strokeWidth="2.1" />
            <rect x="233" y="52" width="18" height="48" rx="3.5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.1" />
            <line x1="242" y1="100" x2="242" y2="132" stroke="#1e293b" strokeWidth="2.1" />
            <text x="224" y="80" textAnchor="end" fill="#be123c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('R1', 12)}
            </text>

            {/* Bias Resistor R2 */}
            <line x1="242" y1="132" x2="242" y2="162" stroke="#1e293b" strokeWidth="2.1" />
            <rect x="233" y="162" width="18" height="50" rx="3.5" fill="#ffffff" stroke="#1e293b" strokeWidth="2.1" />
            <line x1="242" y1="212" x2="242" y2="248" stroke="#1e293b" strokeWidth="2.1" />
            <text x="224" y="191" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('R2', 12)}
            </text>

            {/* BJT Q1 */}
            <circle cx="344" cy="132" r="24" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
            <line x1="333" y1="116" x2="333" y2="148" stroke="#1e293b" strokeWidth="3.2" />
            <line x1="316" y1="132" x2="333" y2="132" stroke="#1e293b" strokeWidth="2.2" />
            <line x1="333" y1="123" x2="386" y2="102" stroke="#1e293b" strokeWidth="2.2" />
            <line x1="333" y1="141" x2="386" y2="162" stroke="#1e293b" strokeWidth="2.2" />
            <polygon points="374,154 383,161 372,162" fill="#1e293b" />
            <text x="314" y="122" textAnchor="end" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">B</text>
            <text x="372" y="96" textAnchor="end" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C</text>
            <text x="370" y="174" textAnchor="end" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">E</text>
            <text x="312" y="164" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('Q1', 11.5)}
            </text>

            {/* Collector Resistor RC */}
            <line x1="386" y1="36" x2="386" y2="48" stroke="#e11d48" strokeWidth="2.1" />
            <rect x="377" y="48" width="18" height="42" rx="3.5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.1" />
            <line x1="386" y1="90" x2="386" y2="102" stroke="#1e293b" strokeWidth="2.1" />
            <circle cx="386" cy="102" r="3.8" fill="#1e293b" />
            <text x="404" y="73" fill="#be123c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('RC', 12)}
            </text>

            {/* Unbypassed Emitter Resistor RE */}
            <line x1="386" y1="162" x2="386" y2="180" stroke="#d97706" strokeWidth="2.2" />
            <rect x="377" y="180" width="18" height="46" rx="3.5" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
            <line x1="386" y1="226" x2="386" y2="248" stroke="#d97706" strokeWidth="2.2" />
            <text x="369" y="207" textAnchor="end" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('RE', 12)}
            </text>

            {/* Optional Bypass Capacitor CE (Dashed + Open Switch for General Case) */}
            <circle cx="386" cy="166" r="3.2" fill="#d97706" />
            <line x1="386" y1="166" x2="412" y2="166" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="4 3" />
            <circle cx="412" cy="166" r="2.8" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
            <line x1="414" y1="164" x2="429" y2="154" stroke="#0284c7" strokeWidth="2.1" />
            <circle cx="431" cy="166" r="2.8" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
            <text x="422" y="144" textAnchor="middle" fill="#0369a1" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              open
            </text>
            <line x1="434" y1="166" x2="448" y2="166" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="4 3" />
            <line x1="448" y1="166" x2="448" y2="198" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="4 3" />
            <line x1="435" y1="198" x2="461" y2="198" stroke="#0284c7" strokeWidth="2.8" />
            <line x1="435" y1="207" x2="461" y2="207" stroke="#0284c7" strokeWidth="2.8" />
            <line x1="448" y1="207" x2="448" y2="248" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="4 3" />
            <text x="469" y="206" fill="#0369a1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('CE', 11.5)}
            </text>

            {/* Output Coupling Capacitor CC2 & Load RL */}
            <line x1="386" y1="102" x2="452" y2="102" stroke="#1e293b" strokeWidth="2.2" />
            <line x1="452" y1="84" x2="452" y2="120" stroke="#0284c7" strokeWidth="3.2" />
            <line x1="462" y1="84" x2="462" y2="120" stroke="#0284c7" strokeWidth="3.2" />
            <text x="457" y="75" textAnchor="middle" fill="#0369a1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('CC2', 11.5)}
            </text>
            <line x1="462" y1="102" x2="578" y2="102" stroke="#1e293b" strokeWidth="2.2" />
            <circle cx="524" cy="102" r="3.8" fill="#059669" />
            <line x1="524" y1="102" x2="524" y2="152" stroke="#059669" strokeWidth="2.1" />
            <rect x="515" y="152" width="18" height="54" rx="3.5" fill="#ecfdf5" stroke="#059669" strokeWidth="2.1" />
            <line x1="524" y1="206" x2="524" y2="248" stroke="#059669" strokeWidth="2.1" />
            <text x="542" y="183" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('RL', 12)}
            </text>
            <circle cx="578" cy="102" r="4.5" fill="#059669" />
            <text x="592" y="106" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('vo', 13)}
            </text>

            <text x="320" y="271" textAnchor="middle" fill="#475569" fontSize="10.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
              General Case: {acSvgSym('RS', 10.8)} &amp; {acSvgSym('RE', 10.8)} active, {acSvgSym('CE', 10.8)} open (connected in Cases A &amp; C)
            </text>
          </svg>
        )}

        {stage === 2 && (
          <svg
            viewBox="0 0 640 282"
            className="w-full max-w-3xl mx-auto h-auto block"
            role="img"
            aria-label="Stage 2: Midband AC equivalent with +VCC connected to AC ground and CC1, CC2 shorted, forming RB = R1 parallel R2 at the base and RC parallel RL at the collector"
          >
            <rect x="0" y="0" width="640" height="282" rx="8" fill="#ffffff" />

            {/* Ground Rail */}
            <line x1="36" y1="244" x2="604" y2="244" stroke="#1e293b" strokeWidth="2.6" />

            {/* Top Equivalence Callout Badges (ASCII || for clean rendering) */}
            <rect x="166" y="18" width="124" height="24" rx="5" fill="#ffe4e6" stroke="#fda4af" strokeWidth="1.4" />
            <text x="228" y="34" textAnchor="middle" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('RB = R1 || R2', 11)}
            </text>

            <rect x="424" y="18" width="134" height="24" rx="5" fill="#d1fae5" stroke="#6ee7b7" strokeWidth="1.4" />
            <text x="491" y="34" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym("R'C = RC || RL", 11)}
            </text>

            {/* Input Source vs -> RS -> Shorted CC1 -> Base */}
            <circle cx="68" cy="182" r="17" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
            <path d="M 58 182 Q 63 172 68 182 T 78 182" fill="none" stroke="#4f46e5" strokeWidth="1.9" />
            <text x="40" y="186" textAnchor="end" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('vs', 12.5)}
            </text>
            <line x1="68" y1="199" x2="68" y2="244" stroke="#475569" strokeWidth="2" />
            <line x1="68" y1="165" x2="68" y2="112" stroke="#4f46e5" strokeWidth="2.2" />
            <line x1="68" y1="112" x2="92" y2="112" stroke="#4f46e5" strokeWidth="2.2" />

            {/* RS */}
            <rect x="92" y="103" width="46" height="18" rx="3.5" fill="#fffbeb" stroke="#d97706" strokeWidth="2.1" />
            <text x="115" y="94" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('RS', 12)}
            </text>

            {/* Shorted CC1 Wire */}
            <line x1="138" y1="112" x2="298" y2="112" stroke="#0284c7" strokeWidth="2.6" />
            <text x="184" y="95" textAnchor="middle" fill="#0369a1" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('CC1', 9.8)} short
            </text>

            {/* Folded RB = R1 || R2 */}
            <circle cx="228" cy="112" r="4" fill="#e11d48" />
            <line x1="228" y1="112" x2="228" y2="148" stroke="#e11d48" strokeWidth="2.2" />
            <rect x="219" y="148" width="18" height="54" rx="3.5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.2" />
            <line x1="228" y1="202" x2="228" y2="244" stroke="#e11d48" strokeWidth="2.2" />
            <text x="210" y="179" textAnchor="end" fill="#be123c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('RB', 12)}
            </text>

            {/* BJT Q1 */}
            <circle cx="326" cy="112" r="24" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
            <line x1="315" y1="96" x2="315" y2="128" stroke="#1e293b" strokeWidth="3.2" />
            <line x1="298" y1="112" x2="315" y2="112" stroke="#1e293b" strokeWidth="2.2" />
            <line x1="315" y1="103" x2="368" y2="86" stroke="#1e293b" strokeWidth="2.2" />
            <line x1="315" y1="121" x2="368" y2="142" stroke="#1e293b" strokeWidth="2.2" />
            <polygon points="356,134 365,141 354,142" fill="#1e293b" />
            <text x="295" y="102" textAnchor="end" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">B</text>
            <text x="362" y="78" textAnchor="end" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C</text>
            <text x="358" y="154" textAnchor="end" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">E</text>
            <text x="294" y="140" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('Q1', 11.5)}
            </text>

            {/* Emitter Resistor RE (retained) */}
            <line x1="368" y1="142" x2="368" y2="168" stroke="#d97706" strokeWidth="2.3" />
            <rect x="359" y="168" width="18" height="48" rx="3.5" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
            <line x1="368" y1="216" x2="368" y2="244" stroke="#d97706" strokeWidth="2.3" />
            <text x="350" y="196" textAnchor="end" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('RE', 12)}
            </text>

            {/* Collector Bus -> Folded RC || RL -> vo */}
            <line x1="368" y1="86" x2="578" y2="86" stroke="#059669" strokeWidth="2.6" />
            <text x="488" y="72" textAnchor="middle" fill="#0369a1" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('CC2', 9.8)} short
            </text>

            {/* RC folded to AC Ground */}
            <circle cx="446" cy="86" r="4" fill="#e11d48" />
            <line x1="446" y1="86" x2="446" y2="148" stroke="#e11d48" strokeWidth="2.2" />
            <rect x="437" y="148" width="18" height="54" rx="3.5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.2" />
            <line x1="446" y1="202" x2="446" y2="244" stroke="#e11d48" strokeWidth="2.2" />
            <text x="428" y="179" textAnchor="end" fill="#be123c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('RC', 12)}
            </text>

            {/* RL in parallel with RC */}
            <circle cx="528" cy="86" r="4" fill="#059669" />
            <line x1="528" y1="86" x2="528" y2="148" stroke="#059669" strokeWidth="2.2" />
            <rect x="519" y="148" width="18" height="54" rx="3.5" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
            <line x1="528" y1="202" x2="528" y2="244" stroke="#059669" strokeWidth="2.2" />
            <text x="546" y="179" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('RL', 12)}
            </text>

            <circle cx="578" cy="86" r="4.5" fill="#059669" />
            <text x="592" y="90" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {acSvgSym('vo', 13)}
            </text>

            <text x="320" y="269" textAnchor="middle" fill="#3730a3" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
              AC GROUND (+VCC → 0 V): {acSvgSym('R1, RC', 11)} fold down to ground; {acSvgSym('RS, RE', 11)} remain
            </text>
          </svg>
        )}

        {stage === 3 && <GeneralMidbandAcSvg />}

        {/* Active Stage Explanation */}
        <div className={`rounded-md border ${current.accentBorder} ${current.accentBg} px-3 py-2 text-xs sm:text-sm text-slate-700 leading-relaxed`}>
          {current.explanation}
        </div>

        {/* Previous / Next Stage Controls */}
        <div className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            disabled={stage === 1}
            onClick={() => onStageChange(stage > 1 ? ((stage - 1) as 1 | 2 | 3) : stage)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Previous Stage
          </button>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {([1, 2, 3] as const).map((dot) => (
              <span
                key={dot}
                className={`h-2 rounded-full transition-all ${
                  stage === dot ? 'w-6 bg-[#102a4c]' : 'w-2 bg-slate-300'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            disabled={stage === 3}
            onClick={() => onStageChange(stage < 3 ? ((stage + 1) as 1 | 2 | 3) : stage)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#102a4c] bg-[#102a4c] text-xs font-semibold text-white hover:bg-[#1e3a5f] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            Next Stage
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SVG 2A: GENERAL MIDBAND HYBRID-π AC EQUIVALENT CIRCUIT (WITH RS AND RE)
 * ==========================================================================*/
const GeneralMidbandAcSvg: React.FC = () => (
  <svg
    viewBox="0 0 820 356"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="General midband hybrid-pi small-signal equivalent circuit showing AC source vs, source resistance RS, input current ii, total input resistance Rin, input voltage vi, bias current iB through RB equal to R1 parallel R2, base current ib, base input resistance Rib, base-emitter resistance r-pi with voltage v-pi, controlled current source gm v-pi equal to beta ib, emitter resistance RE with voltage ve and current ie, collector current ic, output resistance Rout, collector load RC parallel RL equal to R prime C, and output voltage vo"
  >
    <rect x="0" y="0" width="820" height="356" rx="8" fill="#ffffff" />

    {/* BJT Hybrid-π Model Background Box (drawn FIRST so wires stay continuous on top) */}
    <rect x="328" y="16" width="230" height="194" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />
    <text x="443" y="34" textAnchor="middle" fill="#1e3a5f" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      BJT HYBRID-π MODEL ({acSvgSym('ro → ∞', 11)})
    </text>

    {/* Effective Collector Load Bracket: R'C = RC || RL */}
    <path d="M 620 54 L 620 44 L 714 44 L 714 54" fill="none" stroke="#059669" strokeWidth="1.6" strokeDasharray="4 2" />
    <text x="667" y="36" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym("R'C = RC ∥ RL", 11)}
    </text>

    {/* Common AC Ground Rail + Ground Symbol */}
    <line x1="48" y1="300" x2="778" y2="300" stroke="#1e293b" strokeWidth="2.6" />
    <line x1="442" y1="300" x2="442" y2="312" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="428" y1="312" x2="456" y2="312" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="433" y1="317" x2="451" y2="317" stroke="#1e293b" strokeWidth="2" />
    <line x1="438" y1="322" x2="446" y2="322" stroke="#1e293b" strokeWidth="1.8" />
    <text x="442" y="340" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      COMMON AC GROUND ({acSvgSym('+VCC → 0 V', 10.5)}, {acSvgSym('CC1 & CC2', 10.5)} shorted, {acSvgSym('ro', 10.5)} neglected)
    </text>

    {/* AC Input Voltage Source vs */}
    <line x1="48" y1="82" x2="48" y2="162" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="48" cy="180" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
    <path d="M 38 180 Q 43 171 48 180 T 58 180" fill="none" stroke="#4f46e5" strokeWidth="2.2" />
    <line x1="48" y1="198" x2="48" y2="300" stroke="#1e293b" strokeWidth="2.2" />
    <text x="33" y="152" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
    <text x="24" y="185" textAnchor="end" fill="#4338ca" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vs', 13.5)}
    </text>
    <text x="33" y="214" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

    {/* Series Source Resistance RS (horizontal zig-zag) */}
    <line x1="48" y1="82" x2="84" y2="82" stroke="#4f46e5" strokeWidth="2.4" />
    <path
      d="M 84 82 L 89 74 L 97 90 L 105 74 L 113 90 L 121 74 L 129 90 L 134 82"
      fill="none"
      stroke="#d97706"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <text x="109" y="64" textAnchor="middle" fill="#b45309" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RS', 12.5)}
    </text>

    {/* Input Bus from RS to Base (B) */}
    <line x1="134" y1="82" x2="378" y2="82" stroke="#4f46e5" strokeWidth="2.6" />

    {/* Total Amplifier Input Current ii -> */}
    <line x1="150" y1="68" x2="182" y2="68" stroke="#4f46e5" strokeWidth="2" />
    <polygon points="178,63 188,68 178,73" fill="#4f46e5" />
    <text x="167" y="58" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ii', 11)}
    </text>

    {/* Looking-in Indicator: Total Input Resistance Rin -> */}
    <path d="M 154 134 L 154 116 L 180 116" fill="none" stroke="#6366f1" strokeWidth="1.9" />
    <polygon points="176,111 186,116 176,121" fill="#6366f1" />
    <text x="164" y="150" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rin', 12)}
    </text>

    {/* Node vi (Amplifier Input), Bias Current iB ↓ & Bias Resistor RB = R1 || R2 */}
    <circle cx="236" cy="82" r="4.2" fill="#4f46e5" />
    <text x="236" y="65" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 12)}
    </text>
    <line x1="236" y1="82" x2="236" y2="164" stroke="#1e293b" strokeWidth="2.2" />
    {/* Bias Current Arrow iB ↓ */}
    <line x1="250" y1="104" x2="250" y2="134" stroke="#4f46e5" strokeWidth="2" />
    <polygon points="245,130 255,130 250,140" fill="#4f46e5" />
    <text x="260" y="126" textAnchor="start" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('iB', 11)}
    </text>
    <path
      d="M 236 164 L 228 168 L 244 176 L 228 184 L 244 192 L 228 200 L 244 208 L 236 212"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="236" y1="212" x2="236" y2="300" stroke="#1e293b" strokeWidth="2.2" />
    <circle cx="236" cy="300" r="3.4" fill="#1e293b" />
    <text x="220" y="184" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RB', 12)}
    </text>
    <text x="220" y="200" textAnchor="end" fill="#475569" fontSize="9.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('R1∥R2', 9.8)})
    </text>

    {/* Base Current Arrow ib -> entering Base (B) */}
    <line x1="278" y1="68" x2="310" y2="68" stroke="#4f46e5" strokeWidth="2" />
    <polygon points="306,63 316,68 306,73" fill="#4f46e5" />
    <text x="295" y="58" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ib', 11)}
    </text>

    {/* Looking-in Indicator: Base Input Resistance Rib -> */}
    <path d="M 284 218 L 284 200 L 312 200" fill="none" stroke="#6366f1" strokeWidth="1.9" />
    <polygon points="308,195 318,200 308,205" fill="#6366f1" />
    <text x="295" y="234" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rib', 12)}
    </text>

    {/* Base Node B & rπ (connects from Base B down to shared Emitter E at y=198) */}
    <circle cx="378" cy="82" r="4.5" fill="#4f46e5" />
    <text x="378" y="66" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Base (B)
    </text>
    <line x1="378" y1="82" x2="378" y2="114" stroke="#4f46e5" strokeWidth="2.4" />
    <path
      d="M 378 114 L 370 118 L 386 126 L 370 134 L 386 142 L 370 150 L 386 158 L 378 162"
      fill="none"
      stroke="#4f46e5"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <line x1="378" y1="162" x2="378" y2="198" stroke="#4f46e5" strokeWidth="2.4" />
    <text x="362" y="142" textAnchor="end" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('rπ', 13)}
    </text>
    <text x="398" y="118" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
    <text x="398" y="142" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vπ', 12)}
    </text>
    <text x="398" y="166" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

    {/* Collector Node C & Dependent Current Source gm·vπ (= β·ib) down to Emitter E (y=198) */}
    <circle cx="506" cy="82" r="4.5" fill="#059669" />
    <text x="506" y="66" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Collector (C)
    </text>
    <line x1="506" y1="82" x2="506" y2="110" stroke="#059669" strokeWidth="2.4" />
    <polygon points="506,110 532,138 506,166 480,138" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
    <line x1="506" y1="122" x2="506" y2="151" stroke="#059669" strokeWidth="2.4" />
    <polygon points="500,146 512,146 506,157" fill="#059669" />
    <line x1="506" y1="166" x2="506" y2="198" stroke="#059669" strokeWidth="2.4" />
    <text x="474" y="135" textAnchor="end" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('gm·vπ', 11.5)}
    </text>
    <text x="474" y="151" textAnchor="end" fill="#047857" fontSize="10" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('= β·ib', 10)})
    </text>

    {/* Shared Emitter Bus (E) & Emitter Resistance RE to AC Ground */}
    <line x1="378" y1="198" x2="506" y2="198" stroke="#d97706" strokeWidth="2.6" />
    <circle cx="442" cy="198" r="4.2" fill="#d97706" />
    <text x="442" y="188" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E)
    </text>

    {/* Vertical RE from Emitter (E) to AC Ground */}
    <line x1="442" y1="198" x2="442" y2="224" stroke="#d97706" strokeWidth="2.5" />
    <path
      d="M 442 224 L 434 228 L 450 236 L 434 244 L 450 252 L 434 260 L 450 268 L 442 272"
      fill="none"
      stroke="#d97706"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <line x1="442" y1="272" x2="442" y2="300" stroke="#d97706" strokeWidth="2.5" />
    <circle cx="442" cy="300" r="3.6" fill="#1e293b" />
    <text x="424" y="252" textAnchor="end" fill="#b45309" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE', 13)}
    </text>
    {/* Emitter voltage polarity + ve - */}
    <text x="382" y="229" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
    <text x="382" y="252" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ve', 11.5)}
    </text>
    <text x="382" y="275" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

    {/* Downward emitter current arrow ie = (β+1)ib */}
    <line x1="466" y1="230" x2="466" y2="260" stroke="#d97706" strokeWidth="2" />
    <polygon points="461,256 471,256 466,266" fill="#d97706" />
    <text x="476" y="250" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ie = (β+1)ib', 10.5)}
    </text>

    {/* Output Bus: Collector (C) -> RC -> RL -> vo */}
    <line x1="506" y1="82" x2="778" y2="82" stroke="#059669" strokeWidth="2.6" />

    {/* Collector Current Arrow ic <- entering Collector (C) */}
    <line x1="572" y1="68" x2="604" y2="68" stroke="#e11d48" strokeWidth="2" />
    <polygon points="576,63 566,68 576,73" fill="#e11d48" />
    <text x="587" y="58" textAnchor="middle" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ic', 11)}
    </text>

    {/* Collector Resistor RC */}
    <circle cx="626" cy="82" r="3.6" fill="#059669" />
    <line x1="626" y1="82" x2="626" y2="164" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 626 164 L 618 168 L 634 176 L 618 184 L 634 192 L 618 200 L 634 208 L 626 212"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="626" y1="212" x2="626" y2="300" stroke="#1e293b" strokeWidth="2.2" />
    <circle cx="626" cy="300" r="3.4" fill="#1e293b" />
    <text x="610" y="192" textAnchor="end" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 12.5)}
    </text>

    {/* Looking-in Indicator: Output Resistance <- Rout (looking back from load) */}
    <path d="M 680 132 L 680 114 L 652 114" fill="none" stroke="#059669" strokeWidth="1.9" />
    <polygon points="656,109 646,114 656,119" fill="#059669" />
    <text x="666" y="147" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rout', 11.5)}
    </text>

    {/* Load Resistor RL */}
    <circle cx="708" cy="82" r="3.6" fill="#059669" />
    <line x1="708" y1="82" x2="708" y2="164" stroke="#059669" strokeWidth="2.4" />
    <path
      d="M 708 164 L 700 168 L 716 176 L 700 184 L 716 192 L 700 200 L 716 208 L 708 212"
      fill="none"
      stroke="#059669"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <line x1="708" y1="212" x2="708" y2="300" stroke="#059669" strokeWidth="2.4" />
    <circle cx="708" cy="300" r="3.4" fill="#1e293b" />
    <text x="692" y="192" textAnchor="end" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RL', 12.5)}
    </text>

    {/* Output Terminals + vo - */}
    <circle cx="778" cy="82" r="4.8" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
    <circle cx="778" cy="300" r="4.8" fill="#ffffff" stroke="#1e293b" strokeWidth="2.4" />
    <text x="778" y="136" textAnchor="middle" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
    <text x="778" y="192" textAnchor="middle" fill="#047857" fontSize="14.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo', 14.5)}
    </text>
    <text x="778" y="248" textAnchor="middle" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
  </svg>
);

/* ============================================================================
 * SVG 2B: GENERAL INPUT RESISTANCE CIRCUIT (Rib AND Ri)
 * ==========================================================================*/
const GeneralInputResistanceSvg: React.FC = () => (
  <svg
    viewBox="0 0 740 288"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Input resistance equivalent circuit distinguishing total amplifier input resistance Rin looking past RS into RB parallel Rib, and base input resistance Rib looking directly into the transistor base through r-pi and RE carrying emitter current (beta + 1) ib"
  >
    <rect x="0" y="0" width="740" height="288" rx="8" fill="#ffffff" />

    {/* Background shading for Rib region (drawn FIRST) */}
    <rect x="366" y="22" width="358" height="232" rx="10" fill="#eef2ff" fillOpacity="0.5" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="5 4" />
    <text x="545" y="42" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      LOOKING INTO TRANSISTOR BASE ({acSvgSym('Rib', 11)})
    </text>

    {/* AC Ground Rail */}
    <line x1="44" y1="244" x2="716" y2="244" stroke="#1e293b" strokeWidth="2.5" />
    <text x="370" y="272" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rib = rπ + (β + 1)·RE', 11)}     |     {acSvgSym('Rin = RB || Rib', 11)}
    </text>

    {/* Input Bus from vi to Base (B) */}
    <line x1="68" y1="74" x2="468" y2="74" stroke="#4f46e5" strokeWidth="2.6" />
    <circle cx="68" cy="74" r="4.8" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="68" cy="244" r="4.8" fill="#ffffff" stroke="#1e293b" strokeWidth="2.4" />
    <text x="42" y="130" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
    <text x="42" y="162" textAnchor="middle" fill="#4338ca" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vi', 13.5)}
    </text>
    <text x="42" y="196" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

    {/* Total input current ii -> */}
    <line x1="92" y1="60" x2="130" y2="60" stroke="#4f46e5" strokeWidth="2.1" />
    <polygon points="126,55 136,60 126,65" fill="#4f46e5" />
    <text x="112" y="51" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ii', 11.5)}
    </text>

    {/* Look-in indicator Rin -> (before RB) */}
    <line x1="92" y1="116" x2="136" y2="116" stroke="#0f766e" strokeWidth="2.4" />
    <polygon points="132,110 144,116 132,122" fill="#0f766e" />
    <text x="116" y="138" textAnchor="middle" fill="#0f766e" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rin', 12)} →
    </text>
    <text x="116" y="155" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      (Total Stage)
    </text>

    {/* Bias Network RB = R1 || R2 and downward branch current iB */}
    <circle cx="208" cy="74" r="3.8" fill="#4f46e5" />
    <line x1="193" y1="84" x2="193" y2="113" stroke="#0f766e" strokeWidth="2" />
    <polygon points="188.5,109 197.5,109 193,118" fill="#0f766e" />
    <text x="184" y="103" textAnchor="end" fill="#0f766e" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('iB', 11.5)}
    </text>
    <line x1="208" y1="74" x2="208" y2="128" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 208 128 L 200 132 L 216 140 L 200 148 L 216 156 L 200 164 L 216 172 L 208 176"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="208" y1="176" x2="208" y2="244" stroke="#1e293b" strokeWidth="2.2" />
    <circle cx="208" cy="244" r="3.4" fill="#1e293b" />
    <text x="224" y="150" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RB', 12.5)}
    </text>
    <text x="224" y="167" fill="#475569" fontSize="9.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      = {acSvgSym('R1 || R2', 9.8)}
    </text>

    {/* Look-in indicator Rib -> (after RB, entering Base B) */}
    <line x1="296" y1="116" x2="344" y2="116" stroke="#4338ca" strokeWidth="2.4" />
    <polygon points="340,110 352,116 340,122" fill="#4338ca" />
    <text x="322" y="138" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rib', 12)} →
    </text>
    <text x="322" y="155" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      (Base Only)
    </text>

    {/* Base current ib -> */}
    <line x1="384" y1="60" x2="422" y2="60" stroke="#4f46e5" strokeWidth="2.1" />
    <polygon points="418,55 428,60 418,65" fill="#4f46e5" />
    <text x="404" y="51" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ib', 11.5)}
    </text>

    {/* Base Node B -> rπ -> Emitter Node E */}
    <circle cx="468" cy="74" r="4.5" fill="#4f46e5" />
    <text x="482" y="70" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Base (B)
    </text>
    <line x1="468" y1="74" x2="468" y2="92" stroke="#4f46e5" strokeWidth="2.4" />
    <path
      d="M 468 92 L 460 96 L 476 103 L 460 110 L 476 117 L 460 124 L 476 131 L 468 135"
      fill="none"
      stroke="#4f46e5"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <line x1="468" y1="135" x2="468" y2="158" stroke="#4f46e5" strokeWidth="2.4" />
    <text x="450" y="118" textAnchor="end" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('rπ', 13)}
    </text>
    <text x="492" y="102" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
    <text x="492" y="118" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vπ = ib·rπ', 11)}
    </text>
    <text x="492" y="134" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

    {/* Collector current ic = β·ib entering Emitter Node E from right */}
    <line x1="648" y1="110" x2="648" y2="158" stroke="#059669" strokeWidth="2.2" />
    <polygon points="643,131 653,131 648,142" fill="#059669" />
    <line x1="468" y1="158" x2="648" y2="158" stroke="#059669" strokeWidth="2.2" />
    <polygon points="572,153 560,158 572,163" fill="#059669" />
    <text x="648" y="82" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ic = β·ib', 11)}
    </text>
    <text x="648" y="98" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      (from Collector)
    </text>

    {/* Emitter Node E & RE carrying ie = (β+1)ib */}
    <circle cx="468" cy="158" r="4.5" fill="#d97706" />
    <text x="450" y="162" textAnchor="end" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E)
    </text>
    <line x1="468" y1="158" x2="468" y2="176" stroke="#d97706" strokeWidth="2.5" />
    <path
      d="M 468 176 L 460 180 L 476 187 L 460 194 L 476 201 L 460 208 L 476 215 L 468 219"
      fill="none"
      stroke="#d97706"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <line x1="468" y1="219" x2="468" y2="244" stroke="#d97706" strokeWidth="2.5" />
    <circle cx="468" cy="244" r="3.6" fill="#1e293b" />
    <text x="450" y="202" textAnchor="end" fill="#b45309" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RE', 13)}
    </text>
    {/* ie arrow & ve voltage drop */}
    <line x1="492" y1="178" x2="492" y2="212" stroke="#d97706" strokeWidth="2.2" />
    <polygon points="487,207 497,207 492,218" fill="#d97706" />
    <text x="506" y="193" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ie = ib + β·ib = (β+1)ib', 11)}
    </text>
    <text x="506" y="213" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ve = (β+1)ib·RE', 10.5)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2C: INPUT VOLTAGE DIVIDER CIRCUIT (vi FROM vs WITH RS AND Ri)
 * ==========================================================================*/
const InputVoltageDividerSvg: React.FC = () => (
  <svg
    viewBox="0 0 560 218"
    className="w-full max-w-2xl mx-auto h-auto block"
    role="img"
    aria-label="Input voltage divider formed by signal source vs, source resistance RS, and total amplifier input resistance Rin showing vi equals vs times Rin over RS plus Rin"
  >
    <rect x="0" y="0" width="560" height="218" rx="8" fill="#ffffff" />

    {/* Amplifier Input Box (drawn FIRST) */}
    <rect x="284" y="22" width="248" height="158" rx="10" fill="#eef2ff" fillOpacity="0.5" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="5 4" />
    <text x="408" y="42" textAnchor="middle" fill="#312e81" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      AMPLIFIER INPUT STAGE
    </text>

    {/* Ground Rail */}
    <line x1="60" y1="170" x2="500" y2="170" stroke="#1e293b" strokeWidth="2.4" />
    <text x="280" y="200" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vi = vs · [ Rin / (RS + Rin) ]', 11.5)}
    </text>

    {/* AC Source vs */}
    <line x1="78" y1="68" x2="78" y2="100" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="78" cy="118" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
    <path d="M 68 118 Q 73 109 78 118 T 88 118" fill="none" stroke="#4f46e5" strokeWidth="2.2" />
    <line x1="78" y1="136" x2="78" y2="170" stroke="#1e293b" strokeWidth="2.2" />
    <text x="58" y="96" textAnchor="end" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
    <text x="52" y="122" textAnchor="end" fill="#4338ca" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vs', 13.5)}
    </text>
    <text x="58" y="148" textAnchor="end" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

    {/* Series Source Resistance RS */}
    <line x1="78" y1="68" x2="142" y2="68" stroke="#4f46e5" strokeWidth="2.4" />
    <path
      d="M 142 68 L 147 60 L 155 76 L 163 60 L 171 76 L 179 60 L 187 76 L 192 68"
      fill="none"
      stroke="#d97706"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <text x="167" y="50" textAnchor="middle" fill="#b45309" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RS', 13)}
    </text>
    <line x1="192" y1="68" x2="372" y2="68" stroke="#4f46e5" strokeWidth="2.4" />

    {/* Input current ii -> */}
    <line x1="214" y1="54" x2="252" y2="54" stroke="#4f46e5" strokeWidth="2" />
    <polygon points="248,49 258,54 248,59" fill="#4f46e5" />
    <text x="234" y="45" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ii', 11.5)}
    </text>

    {/* Equivalent Amplifier Input Resistance Rin */}
    <circle cx="372" cy="68" r="4" fill="#4f46e5" />
    <line x1="372" y1="68" x2="372" y2="95" stroke="#4f46e5" strokeWidth="2.4" />
    <path
      d="M 372 95 L 364 99 L 380 107 L 364 115 L 380 123 L 364 131 L 380 139 L 372 143"
      fill="none"
      stroke="#4f46e5"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <line x1="372" y1="143" x2="372" y2="170" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="372" cy="170" r="3.6" fill="#1e293b" />
    <text x="352" y="123" textAnchor="end" fill="#312e81" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rin', 13.5)}
    </text>

    {/* Voltage vi across Ri (vertically aligned) */}
    <text x="432" y="90" textAnchor="middle" fill="#4338ca" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
    <text x="432" y="124" textAnchor="middle" fill="#4338ca" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vi', 14)}
    </text>
    <text x="432" y="158" textAnchor="middle" fill="#4338ca" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
  </svg>
);

/* ============================================================================
 * SVG 2D: MIDBAND VOLTAGE GAIN OUTPUT LOOP (R'C = RC || RL) & 180° INVERSION
 * ==========================================================================*/
const MidbandGainCircuitSvg: React.FC = () => (
  <svg
    viewBox="0 0 430 258"
    className="w-full max-w-xl mx-auto h-auto block"
    role="img"
    aria-label="Collector output circuit showing dependent current source ic equal to beta ib or gm v-pi driving parallel combination R prime C equal to RC parallel RL to produce inverted output voltage vo"
  >
    <rect x="0" y="0" width="430" height="258" rx="8" fill="#ffffff" />

    {/* COLLECTOR OUTPUT CIRCUIT */}
    <rect x="8" y="8" width="414" height="242" rx="10" fill="#ecfdf5" fillOpacity="0.45" stroke="#34d399" strokeWidth="1.6" />
    <text x="215" y="28" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      COLLECTOR OUTPUT CIRCUIT ({acSvgSym("R'C = RC ∥ RL", 11)})
    </text>

    {/* Collector Top Bus */}
    <line x1="114" y1="74" x2="352" y2="74" stroke="#059669" strokeWidth="2.5" />
    <circle cx="114" cy="74" r="3.8" fill="#059669" />
    <text x="114" y="61" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Collector (C)
    </text>
    <circle cx="352" cy="74" r="4.6" fill="#ffffff" stroke="#e11d48" strokeWidth="2.3" />
    <text x="364" y="79" fill="#be123c" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vo', 13)}
    </text>

    {/* Current arrow pointing left on top wire */}
    <line x1="188" y1="60" x2="228" y2="60" stroke="#e11d48" strokeWidth="2.1" />
    <polygon points="192,55 182,60 192,65" fill="#e11d48" />
    <text x="208" y="50" textAnchor="middle" fill="#be123c" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ic = β·ib = gm·vπ', 10.2)}
    </text>

    {/* Ground Rail */}
    <line x1="34" y1="206" x2="396" y2="206" stroke="#1e293b" strokeWidth="2.6" />
    <text x="215" y="232" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      AC GROUND (0 V)
    </text>

    {/* Dependent Current Source ic */}
    <line x1="114" y1="74" x2="114" y2="102" stroke="#059669" strokeWidth="2.2" />
    <polygon points="114,102 136,128 114,154 92,128" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <line x1="114" y1="113" x2="114" y2="141" stroke="#e11d48" strokeWidth="2.4" />
    <polygon points="108,136 120,136 114,147" fill="#e11d48" />
    <line x1="114" y1="154" x2="114" y2="206" stroke="#059669" strokeWidth="2.2" strokeDasharray="4 2" />
    <text x="84" y="124" textAnchor="end" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('gm·vπ', 11)}
    </text>
    <text x="84" y="140" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      (pulls ↓)
    </text>
    <text x="124" y="185" textAnchor="start" fill="#b45309" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      via {acSvgSym('E / RE', 9.2)}
    </text>

    {/* Effective Load R'C = RC || RL (zig-zag) */}
    <line x1="288" y1="74" x2="288" y2="104" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 288 104 L 280 108 L 296 116 L 280 124 L 296 132 L 280 140 L 296 148 L 288 152"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <line x1="288" y1="152" x2="288" y2="206" stroke="#1e293b" strokeWidth="2.2" />

    {/* Upward current arrow beside R'C */}
    <line x1="254" y1="158" x2="254" y2="110" stroke="#e11d48" strokeWidth="2.4" />
    <polygon points="248,115 260,115 254,104" fill="#e11d48" />
    <text x="244" y="128" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      flows ↑
    </text>
    <text x="244" y="142" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      from 0 V
    </text>

    {/* Polarity signs across R'C */}
    <text x="310" y="110" fill="#be123c" fontSize="14" fontWeight="800" fontFamily="IBM Plex Mono, monospace">−</text>
    <text x="310" y="131" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym("R'C", 11.5)}
    </text>
    <text x="310" y="147" fill="#475569" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('RC∥RL', 9.5)})
    </text>
    <text x="310" y="170" fill="#047857" fontSize="14" fontWeight="800" fontFamily="IBM Plex Mono, monospace">+</text>
  </svg>
);

/* ============================================================================
 * SVG 2E: OUTPUT RESISTANCE TEST-SOURCE CIRCUIT (Ro ≈ RC, ro NEGLECTED)
 * ==========================================================================*/
const OutputResistanceSvg: React.FC = () => (
  <svg
    viewBox="0 0 600 264"
    className="w-full max-w-2xl mx-auto h-auto block"
    role="img"
    aria-label="Output resistance test-source circuit showing test current ix entering the Collector node and splitting into ic flowing into the gm v-pi branch (zero when vs equals zero) and iRC flowing through RC"
  >
    <rect x="0" y="0" width="600" height="264" rx="8" fill="#ffffff" />

    <rect x="8" y="8" width="584" height="248" rx="10" fill="#ecfdf5" fillOpacity="0.45" stroke="#34d399" strokeWidth="1.6" />
    <text x="300" y="30" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OUTPUT RESISTANCE TEST-SOURCE CIRCUIT ({acSvgSym('Rout = vx / ix', 11.5)})
    </text>

    {/* AC Ground Rail */}
    <line x1="20" y1="208" x2="572" y2="208" stroke="#1e293b" strokeWidth="2.5" />

    {/* Left sub-box: vs = 0 => ib = 0 => vπ = 0 => gm·vπ = 0 (OPEN) */}
    <rect x="20" y="54" width="166" height="136" rx="8" fill="#fff1f2" fillOpacity="0.72" stroke="#fda4af" strokeWidth="1.4" strokeDasharray="4 3" />
    <text x="103" y="78" textAnchor="middle" fill="#be123c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Set {acSvgSym('vs = 0 V', 10)} (Shorted)
    </text>
    <text x="103" y="100" textAnchor="middle" fill="#9f1239" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ⇒ {acSvgSym('ib = 0 A', 9.8)}
    </text>
    <text x="103" y="118" textAnchor="middle" fill="#9f1239" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ⇒ {acSvgSym('vπ = 0 V', 9.8)}
    </text>
    <line x1="36" y1="130" x2="170" y2="130" stroke="#fda4af" strokeWidth="1" />
    <text x="103" y="148" textAnchor="middle" fill="#be123c" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ic = gm·vπ = 0 A', 9.8)}
    </text>
    <text x="103" y="164" textAnchor="middle" fill="#9f1239" fontSize="9" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      (Acts as open circuit)
    </text>
    <text x="103" y="180" textAnchor="middle" fill="#64748b" fontSize="8.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('ro', 8.8)} neglected)
    </text>

    {/* Collector Test Bus (Node C) */}
    <line x1="250" y1="88" x2="532" y2="88" stroke="#059669" strokeWidth="2.5" />
    <circle cx="250" cy="88" r="3.4" fill="#059669" />
    <circle cx="378" cy="88" r="3.8" fill="#059669" />
    <text x="314" y="66" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Collector Node (C)
    </text>

    {/* Dependent Current Source Branch (ic = gm·vπ) connected from C to Ground */}
    <line x1="250" y1="88" x2="250" y2="122" stroke="#e11d48" strokeWidth="2.1" strokeDasharray="4 3" />
    <polygon points="250,122 271,145 250,168 229,145" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" strokeDasharray="4 3" />
    <line x1="250" y1="133" x2="250" y2="152" stroke="#e11d48" strokeWidth="1.9" />
    <polygon points="245,150 255,150 250,158" fill="#e11d48" />
    <line x1="250" y1="168" x2="250" y2="208" stroke="#e11d48" strokeWidth="2.1" strokeDasharray="4 3" />
    <circle cx="250" cy="208" r="3.2" fill="#1e293b" />

    {/* Downward branch current arrow: ic */}
    <line x1="234" y1="95" x2="234" y2="115" stroke="#be123c" strokeWidth="2.1" />
    <polygon points="229,112 239,112 234,120" fill="#be123c" />
    <text x="225" y="110" textAnchor="end" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ic', 11.5)}
    </text>
    <text x="276" y="142" textAnchor="start" fill="#be123c" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('gm·vπ', 10.2)}
    </text>
    <text x="276" y="156" textAnchor="start" fill="#9f1239" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      (= 0 A)
    </text>

    {/* RC (zig-zag) */}
    <line x1="378" y1="88" x2="378" y2="124" stroke="#1e293b" strokeWidth="2.3" />
    <path
      d="M 378 124 L 370 128 L 386 136 L 370 144 L 386 152 L 370 160 L 386 168 L 378 172"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <line x1="378" y1="172" x2="378" y2="208" stroke="#1e293b" strokeWidth="2.3" />
    <circle cx="378" cy="208" r="3.4" fill="#1e293b" />
    <text x="362" y="152" textAnchor="end" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RC', 12.5)}
    </text>

    {/* Downward branch current arrow: iRC */}
    <line x1="362" y1="95" x2="362" y2="115" stroke="#1d4ed8" strokeWidth="2.1" />
    <polygon points="357,112 367,112 362,120" fill="#1d4ed8" />
    <text x="353" y="110" textAnchor="end" fill="#1d4ed8" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('iRC', 11.5)}
    </text>

    {/* Look-back indicator <- Rout */}
    <line x1="418" y1="128" x2="462" y2="128" stroke="#0f766e" strokeWidth="2.4" />
    <polygon points="422,122 410,128 422,134" fill="#0f766e" />
    <text x="440" y="150" textAnchor="middle" fill="#0f766e" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ← {acSvgSym('Rout', 12)}
    </text>

    {/* Test current <- ix */}
    <line x1="436" y1="74" x2="482" y2="74" stroke="#059669" strokeWidth="2.1" />
    <polygon points="440,69 430,74 440,79" fill="#059669" />
    <text x="459" y="63" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ix', 11.5)}
    </text>
    <text x="532" y="60" textAnchor="middle" fill="#64748b" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('RL', 9.4)} removed)
    </text>

    {/* Test Voltage Source vx */}
    <line x1="532" y1="88" x2="532" y2="130" stroke="#059669" strokeWidth="2.3" />
    <circle cx="532" cy="148" r="18" fill="#ffffff" stroke="#059669" strokeWidth="2.3" />
    <text x="532" y="144" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
    <text x="532" y="160" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
    <line x1="532" y1="166" x2="532" y2="208" stroke="#059669" strokeWidth="2.3" />
    <text x="505" y="153" textAnchor="end" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vx', 13)}
    </text>

    <text x="300" y="238" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      KCL at C: {acSvgSym('ix = iRC + ic', 11)}   ·   {acSvgSym('Rout = vx / ix ≈ RC', 11)}   ({acSvgSym('ro', 11)} neglected)
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2F-A: SIMPLIFIED CASE A — RE = 0 (EMITTER BYPASSED BY CE, RS RETAINED)
 * ==========================================================================*/
const CaseASimplifiedSvg: React.FC = () => (
  <svg
    viewBox="0 0 720 248"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Simplified Case A hybrid-pi circuit with source resistance RS retained and emitter tied directly to AC ground through bypass capacitor CE so effective AC RE equals zero"
  >
    <rect x="0" y="0" width="720" height="248" rx="8" fill="#ffffff" />

    {/* BJT Box drawn FIRST */}
    <rect x="274" y="16" width="240" height="180" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="5 4" />
    <text x="394" y="34" textAnchor="middle" fill="#1e3a5f" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      HYBRID-π ({acSvgSym('RE = 0', 10.2)} FOR AC)
    </text>

    {/* Ground Rail */}
    <line x1="48" y1="196" x2="680" y2="196" stroke="#1e293b" strokeWidth="2.5" />
    <text x="360" y="228" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RS', 10.5)} RETAINED  ·  Emitter tied to AC Ground via {acSvgSym('CE', 10.5)} (physical {acSvgSym('RE', 10.5)} bypassed)
    </text>

    {/* vs -> RS (RETAINED, highlighted amber) -> RB -> Base */}
    <line x1="54" y1="68" x2="54" y2="115" stroke="#4f46e5" strokeWidth="2.2" />
    <circle cx="54" cy="131" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
    <path d="M 45 131 Q 49.5 123 54 131 T 63 131" fill="none" stroke="#4f46e5" strokeWidth="2" />
    <line x1="54" y1="147" x2="54" y2="196" stroke="#1e293b" strokeWidth="2" />
    <text x="30" y="136" textAnchor="end" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vs', 12.5)}
    </text>

    {/* RS highlight badge */}
    <rect x="86" y="32" width="78" height="19" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.2" />
    <text x="125" y="45" textAnchor="middle" fill="#92400e" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RS', 9.2)} RETAINED
    </text>
    <line x1="54" y1="68" x2="100" y2="68" stroke="#4f46e5" strokeWidth="2.2" />
    <path d="M 100 68 L 105 60 L 113 76 L 121 60 L 129 76 L 137 60 L 145 76 L 150 68" fill="none" stroke="#d97706" strokeWidth="2.6" strokeLinejoin="round" />
    <line x1="150" y1="68" x2="324" y2="68" stroke="#4f46e5" strokeWidth="2.4" />

    {/* vi & RB */}
    <circle cx="216" cy="68" r="3.8" fill="#4f46e5" />
    <text x="216" y="55" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vi', 11.5)}
    </text>
    <line x1="216" y1="68" x2="216" y2="108" stroke="#1e293b" strokeWidth="2" />
    <path d="M 216 108 L 208 112 L 224 120 L 208 128 L 224 136 L 208 144 L 224 152 L 216 156" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
    <line x1="216" y1="156" x2="216" y2="196" stroke="#1e293b" strokeWidth="2" />
    <text x="198" y="136" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RB', 12)}
    </text>

    {/* rπ straight to AC Ground */}
    <circle cx="324" cy="68" r="4" fill="#4f46e5" />
    <text x="324" y="56" textAnchor="middle" fill="#312e81" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Base (B)
    </text>
    <line x1="324" y1="68" x2="324" y2="104" stroke="#4f46e5" strokeWidth="2.3" />
    <path d="M 324 104 L 316 108 L 332 116 L 316 124 L 332 132 L 316 140 L 332 148 L 324 152" fill="none" stroke="#4f46e5" strokeWidth="2.3" strokeLinejoin="round" />
    <line x1="324" y1="152" x2="324" y2="196" stroke="#059669" strokeWidth="2.8" />
    <text x="308" y="132" textAnchor="end" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('rπ', 12.5)}
    </text>
    <text x="342" y="132" fill="#4338ca" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vπ = vi', 10.8)}
    </text>

    {/* gm·vπ straight to AC Ground */}
    <circle cx="466" cy="68" r="4" fill="#059669" />
    <text x="466" y="56" textAnchor="middle" fill="#065f46" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Collector (C)
    </text>
    <line x1="466" y1="68" x2="466" y2="100" stroke="#059669" strokeWidth="2.2" />
    <polygon points="466,100 488,126 466,152 444,126" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <line x1="466" y1="112" x2="466" y2="138" stroke="#059669" strokeWidth="2.2" />
    <polygon points="461,134 471,134 466,144" fill="#059669" />
    <line x1="466" y1="152" x2="466" y2="196" stroke="#059669" strokeWidth="2.8" />
    <text x="436" y="130" textAnchor="end" fill="#065f46" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('gm·vπ', 11.2)}
    </text>

    {/* Emerald badge at Emitter (E) = AC GND */}
    <rect x="326" y="170" width="136" height="19" rx="4" fill="#d1fae5" stroke="#10b981" strokeWidth="1.2" />
    <text x="394" y="183" textAnchor="middle" fill="#065f46" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E) → AC GND
    </text>

    {/* Output Bus -> R'C = RC || RL -> vo */}
    <line x1="466" y1="68" x2="664" y2="68" stroke="#059669" strokeWidth="2.4" />
    <line x1="588" y1="68" x2="588" y2="108" stroke="#059669" strokeWidth="2.2" />
    <path d="M 588 108 L 580 112 L 596 120 L 580 128 L 596 136 L 580 144 L 596 152 L 588 156" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinejoin="round" />
    <line x1="588" y1="156" x2="588" y2="196" stroke="#059669" strokeWidth="2.2" />
    <text x="572" y="132" textAnchor="end" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym("R'C", 12)}
    </text>
    <text x="572" y="148" textAnchor="end" fill="#475569" fontSize="9.4" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('RC∥RL', 9.4)})
    </text>
    <circle cx="664" cy="68" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <text x="676" y="73" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vo', 13)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2F-B: SIMPLIFIED CASE B — RS = 0 (IDEAL SOURCE, RE RETAINED)
 * ==========================================================================*/
const CaseBSimplifiedSvg: React.FC = () => (
  <svg
    viewBox="0 0 720 268"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Simplified Case B hybrid-pi circuit with ideal source RS equal to zero so vi equals vs, while emitter resistance RE is retained between emitter and AC ground"
  >
    <rect x="0" y="0" width="720" height="268" rx="8" fill="#ffffff" />

    {/* BJT Box drawn FIRST */}
    <rect x="274" y="16" width="240" height="150" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="5 4" />
    <text x="394" y="34" textAnchor="middle" fill="#1e3a5f" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      HYBRID-π ({acSvgSym('RE', 10.2)} RETAINED)
    </text>

    {/* Ground Rail */}
    <line x1="48" y1="228" x2="680" y2="228" stroke="#1e293b" strokeWidth="2.5" />
    <text x="360" y="255" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RS = 0', 10.5)} (Ideal Source: {acSvgSym('vi = vs', 10.5)})  ·  {acSvgSym('RE', 10.5)} RETAINED in Emitter
    </text>

    {/* Ideal Source vs directly wired to Base (RS = 0) */}
    <line x1="54" y1="68" x2="54" y2="124" stroke="#059669" strokeWidth="2.4" />
    <circle cx="54" cy="140" r="16" fill="#ecfdf5" stroke="#059669" strokeWidth="2.3" />
    <path d="M 45 140 Q 49.5 132 54 140 T 63 140" fill="none" stroke="#059669" strokeWidth="2" />
    <line x1="54" y1="156" x2="54" y2="228" stroke="#1e293b" strokeWidth="2" />
    <text x="30" y="145" textAnchor="end" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vs', 12.5)}
    </text>

    {/* RS = 0 straight wire highlight */}
    <rect x="72" y="32" width="110" height="19" rx="4" fill="#d1fae5" stroke="#10b981" strokeWidth="1.2" />
    <text x="127" y="45" textAnchor="middle" fill="#065f46" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RS = 0', 9)} ({acSvgSym('vi = vs', 9)})
    </text>
    <line x1="54" y1="68" x2="324" y2="68" stroke="#059669" strokeWidth="2.8" />

    {/* RB */}
    <circle cx="216" cy="68" r="3.8" fill="#059669" />
    <line x1="216" y1="68" x2="216" y2="122" stroke="#1e293b" strokeWidth="2" />
    <path d="M 216 122 L 208 126 L 224 134 L 208 142 L 224 150 L 208 158 L 224 166 L 216 170" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
    <line x1="216" y1="170" x2="216" y2="228" stroke="#1e293b" strokeWidth="2" />
    <text x="198" y="150" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RB', 12)}
    </text>

    {/* rπ to shared Emitter bus (y=154) */}
    <circle cx="324" cy="68" r="4" fill="#4f46e5" />
    <text x="324" y="56" textAnchor="middle" fill="#312e81" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Base (B)
    </text>
    <line x1="324" y1="68" x2="324" y2="90" stroke="#4f46e5" strokeWidth="2.3" />
    <path d="M 324 90 L 316 94 L 332 101 L 316 108 L 332 115 L 316 122 L 332 129 L 324 133" fill="none" stroke="#4f46e5" strokeWidth="2.3" strokeLinejoin="round" />
    <line x1="324" y1="133" x2="324" y2="154" stroke="#4f46e5" strokeWidth="2.3" />
    <text x="308" y="114" textAnchor="end" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('rπ', 12.5)}
    </text>

    {/* gm·vπ to shared Emitter bus (y=154) */}
    <circle cx="466" cy="68" r="4" fill="#059669" />
    <text x="466" y="56" textAnchor="middle" fill="#065f46" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Collector (C)
    </text>
    <line x1="466" y1="68" x2="466" y2="88" stroke="#059669" strokeWidth="2.2" />
    <polygon points="466,88 486,112 466,136 446,112" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <line x1="466" y1="98" x2="466" y2="124" stroke="#059669" strokeWidth="2.2" />
    <polygon points="461,120 471,120 466,129" fill="#059669" />
    <line x1="466" y1="136" x2="466" y2="154" stroke="#059669" strokeWidth="2.2" />
    <text x="438" y="116" textAnchor="end" fill="#065f46" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('gm·vπ', 11.2)}
    </text>

    {/* Shared Emitter Bus + Retained RE (amber highlight) */}
    <line x1="324" y1="154" x2="466" y2="154" stroke="#d97706" strokeWidth="2.6" />
    <circle cx="395" cy="154" r="4" fill="#d97706" />
    <text x="395" y="145" textAnchor="middle" fill="#92400e" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E)
    </text>
    <line x1="395" y1="154" x2="395" y2="172" stroke="#d97706" strokeWidth="2.6" />
    <path d="M 395 172 L 387 176 L 403 183 L 387 190 L 403 197 L 387 204 L 403 211 L 395 215" fill="none" stroke="#d97706" strokeWidth="2.6" strokeLinejoin="round" />
    <line x1="395" y1="215" x2="395" y2="228" stroke="#d97706" strokeWidth="2.6" />
    <rect x="418" y="181" width="90" height="20" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.2" />
    <text x="463" y="195" textAnchor="middle" fill="#92400e" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RE', 9.4)} RETAINED
    </text>

    {/* Output Bus -> R'C -> vo */}
    <line x1="466" y1="68" x2="664" y2="68" stroke="#059669" strokeWidth="2.4" />
    <line x1="588" y1="68" x2="588" y2="122" stroke="#059669" strokeWidth="2.2" />
    <path d="M 588 122 L 580 126 L 596 134 L 580 142 L 596 150 L 580 158 L 596 166 L 588 170" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinejoin="round" />
    <line x1="588" y1="170" x2="588" y2="228" stroke="#059669" strokeWidth="2.2" />
    <text x="572" y="148" textAnchor="end" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym("R'C", 12)}
    </text>
    <circle cx="664" cy="68" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <text x="676" y="73" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vo', 13)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2F-C: SIMPLIFIED CASE C — RE = 0 AND RS = 0 (CLASSIC CE SIMPLIFIED)
 * ==========================================================================*/
const CaseCSimplifiedSvg: React.FC = () => (
  <svg
    viewBox="0 0 720 248"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Simplified Case C classic common-emitter hybrid-pi circuit with both RS equal to zero and emitter grounded for AC via CE so vi equals vs and Av equals Avs equals negative gm times RC parallel RL"
  >
    <rect x="0" y="0" width="720" height="248" rx="8" fill="#ffffff" />

    {/* BJT Box drawn FIRST */}
    <rect x="274" y="16" width="240" height="180" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="5 4" />
    <text x="394" y="34" textAnchor="middle" fill="#1e3a5f" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      CLASSIC SIMPLIFIED CE MODEL
    </text>

    {/* Ground Rail */}
    <line x1="48" y1="196" x2="680" y2="196" stroke="#1e293b" strokeWidth="2.5" />
    <text x="360" y="228" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RS = 0', 10.5)} ({acSvgSym('vi = vs', 10.5)})  ·  {acSvgSym('RE = 0', 10.5)} (Emitter at AC Ground via {acSvgSym('CE', 10.5)})
    </text>

    {/* Direct Ideal Source vs -> Base */}
    <line x1="54" y1="68" x2="54" y2="115" stroke="#059669" strokeWidth="2.4" />
    <circle cx="54" cy="131" r="16" fill="#ecfdf5" stroke="#059669" strokeWidth="2.3" />
    <path d="M 45 131 Q 49.5 123 54 131 T 63 131" fill="none" stroke="#059669" strokeWidth="2" />
    <line x1="54" y1="147" x2="54" y2="196" stroke="#1e293b" strokeWidth="2" />
    <text x="30" y="136" textAnchor="end" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vs', 12.5)}
    </text>

    {/* RS = 0 badge */}
    <rect x="72" y="32" width="110" height="19" rx="4" fill="#d1fae5" stroke="#10b981" strokeWidth="1.2" />
    <text x="127" y="45" textAnchor="middle" fill="#065f46" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RS = 0', 9)} ({acSvgSym('vi = vs', 9)})
    </text>
    <line x1="54" y1="68" x2="324" y2="68" stroke="#059669" strokeWidth="2.8" />

    {/* RB */}
    <circle cx="216" cy="68" r="3.8" fill="#059669" />
    <line x1="216" y1="68" x2="216" y2="108" stroke="#1e293b" strokeWidth="2" />
    <path d="M 216 108 L 208 112 L 224 120 L 208 128 L 224 136 L 208 144 L 224 152 L 216 156" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
    <line x1="216" y1="156" x2="216" y2="196" stroke="#1e293b" strokeWidth="2" />
    <text x="198" y="136" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RB', 12)}
    </text>

    {/* rπ straight to AC Ground */}
    <circle cx="324" cy="68" r="4" fill="#4f46e5" />
    <text x="324" y="56" textAnchor="middle" fill="#312e81" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Base (B)
    </text>
    <line x1="324" y1="68" x2="324" y2="104" stroke="#4f46e5" strokeWidth="2.3" />
    <path d="M 324 104 L 316 108 L 332 116 L 316 124 L 332 132 L 316 140 L 332 148 L 324 152" fill="none" stroke="#4f46e5" strokeWidth="2.3" strokeLinejoin="round" />
    <line x1="324" y1="152" x2="324" y2="196" stroke="#059669" strokeWidth="2.8" />
    <text x="308" y="132" textAnchor="end" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('rπ', 12.5)}
    </text>
    <text x="342" y="132" fill="#4338ca" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vπ = vs', 10.8)}
    </text>

    {/* gm·vπ straight to AC Ground */}
    <circle cx="466" cy="68" r="4" fill="#059669" />
    <text x="466" y="56" textAnchor="middle" fill="#065f46" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Collector (C)
    </text>
    <line x1="466" y1="68" x2="466" y2="100" stroke="#059669" strokeWidth="2.2" />
    <polygon points="466,100 488,126 466,152 444,126" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <line x1="466" y1="112" x2="466" y2="138" stroke="#059669" strokeWidth="2.2" />
    <polygon points="461,134 471,134 466,144" fill="#059669" />
    <line x1="466" y1="152" x2="466" y2="196" stroke="#059669" strokeWidth="2.8" />
    <text x="436" y="130" textAnchor="end" fill="#065f46" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('gm·vπ', 11.2)}
    </text>

    {/* Emitter Grounded Badge */}
    <rect x="326" y="170" width="136" height="19" rx="4" fill="#d1fae5" stroke="#10b981" strokeWidth="1.2" />
    <text x="394" y="183" textAnchor="middle" fill="#065f46" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E) → AC GND
    </text>

    {/* Output Bus -> R'C -> vo */}
    <line x1="466" y1="68" x2="664" y2="68" stroke="#059669" strokeWidth="2.4" />
    <line x1="588" y1="68" x2="588" y2="108" stroke="#059669" strokeWidth="2.2" />
    <path d="M 588 108 L 580 112 L 596 120 L 580 128 L 596 136 L 580 144 L 596 152 L 588 156" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinejoin="round" />
    <line x1="588" y1="156" x2="588" y2="196" stroke="#059669" strokeWidth="2.2" />
    <text x="572" y="132" textAnchor="end" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym("R'C", 12)}
    </text>
    <text x="572" y="148" textAnchor="end" fill="#475569" fontSize="9.4" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('RC∥RL', 9.4)})
    </text>
    <circle cx="664" cy="68" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <text x="676" y="73" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vo', 13)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 3: LOW-FREQUENCY EQUIVALENT CIRCUIT (3 EXTERNAL HIGH-PASS POLES)
 * ==========================================================================*/
const LowFreqEquivalentSvg: React.FC = () => (
  <svg
    viewBox="0 0 770 300"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Low-frequency AC equivalent circuit highlighting the three external capacitor networks: input CC1, emitter bypass CE, and output CC2"
  >
    {/* Crisp White Background */}
    <rect x="0" y="0" width="770" height="300" rx="8" fill="#ffffff" />

    {/* Ground Bus */}
    <line x1="28" y1="254" x2="742" y2="254" stroke="#1e293b" strokeWidth="2.8" />

    {/* Highlight Box A: Input Coupling Capacitor fLi */}
    <rect x="80" y="42" width="184" height="202" rx="12" fill="#e0f2fe" fillOpacity="0.45" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="5 4" />
    <text x="172" y="28" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      A: {acSvgSym('fLi', 12)} ({acSvgSym('CC1', 12)})
    </text>

    {/* Highlight Box C: Emitter Bypass Capacitor fLE */}
    <rect x="288" y="154" width="192" height="90" rx="12" fill="#fef3c7" fillOpacity="0.55" stroke="#d97706" strokeWidth="1.8" strokeDasharray="5 4" />
    <text x="384" y="280" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      C: {acSvgSym('fLE', 12)} ({acSvgSym('CE', 12)} ∥ {acSvgSym('RE', 12)})
    </text>

    {/* Highlight Box B: Output Coupling Capacitor fLo */}
    <rect x="512" y="42" width="198" height="202" rx="12" fill="#ecfdf5" fillOpacity="0.55" stroke="#059669" strokeWidth="1.8" strokeDasharray="5 4" />
    <text x="611" y="28" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      B: {acSvgSym('fLo', 12)} ({acSvgSym('CC2', 12)})
    </text>

    {/* Source vs (label positioned cleanly to the left of circle, clear of vertical wire) */}
    <circle cx="54" cy="168" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
    <path d="M 45 168 Q 49.5 160 54 168 T 63 168" fill="none" stroke="#4f46e5" strokeWidth="2" />
    <text x="30" y="173" textAnchor="end" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vs', 12.5)}
    </text>
    <line x1="54" y1="184" x2="54" y2="254" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="54" y1="152" x2="54" y2="88" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="54" y1="88" x2="92" y2="88" stroke="#1e293b" strokeWidth="2.2" />

    {/* Rs */}
    <rect x="92" y="77" width="44" height="22" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <text x="114" y="66" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rs', 12)}
    </text>
    <line x1="136" y1="88" x2="162" y2="88" stroke="#1e293b" strokeWidth="2.2" />

    {/* CC1 */}
    <line x1="162" y1="70" x2="162" y2="106" stroke="#0284c7" strokeWidth="3.6" />
    <line x1="174" y1="70" x2="174" y2="106" stroke="#0284c7" strokeWidth="3.6" />
    <text x="168" y="61" textAnchor="middle" fill="#0369a1" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CC1', 12.5)}
    </text>
    <line x1="174" y1="88" x2="318" y2="88" stroke="#1e293b" strokeWidth="2.2" />

    {/* RB = R1 || R2 (label placed cleanly to the left of resistor body) */}
    <line x1="230" y1="88" x2="230" y2="132" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="219" y="132" width="22" height="52" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="230" y1="184" x2="230" y2="254" stroke="#1e293b" strokeWidth="2.2" />
    <text x="211" y="162" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('R1 ∥ R2', 11.5)}
    </text>

    {/* rπ */}
    <circle cx="318" cy="88" r="4" fill="#4f46e5" />
    <text x="318" y="75" textAnchor="middle" fill="#312e81" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Base (B)
    </text>
    <line x1="318" y1="88" x2="318" y2="106" stroke="#4f46e5" strokeWidth="2.2" />
    <rect x="307" y="106" width="22" height="44" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="337" y="132" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('rπ', 12.5)}
    </text>
    <line x1="318" y1="150" x2="318" y2="170" stroke="#4f46e5" strokeWidth="2.2" />

    {/* gm·vπ */}
    <circle cx="444" cy="88" r="4" fill="#059669" />
    <line x1="444" y1="88" x2="444" y2="100" stroke="#059669" strokeWidth="2.2" />
    <polygon points="444,100 466,126 444,152 422,126" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <line x1="444" y1="112" x2="444" y2="138" stroke="#059669" strokeWidth="2.2" />
    <polygon points="439,134 449,134 444,143" fill="#059669" />
    <text x="444" y="72" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('gm·vπ', 12.5)}
    </text>
    <line x1="444" y1="152" x2="444" y2="170" stroke="#059669" strokeWidth="2.2" />

    {/* Shared Emitter Bus -> RE || CE */}
    <line x1="318" y1="170" x2="444" y2="170" stroke="#d97706" strokeWidth="2.6" />
    <circle cx="382" cy="170" r="3.6" fill="#d97706" />
    <text x="382" y="162" textAnchor="middle" fill="#92400e" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E)
    </text>
    {/* RE */}
    <line x1="348" y1="170" x2="348" y2="188" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="337" y="188" width="22" height="44" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="348" y1="232" x2="348" y2="254" stroke="#1e293b" strokeWidth="2.2" />
    <text x="329" y="214" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RE', 12)}
    </text>

    {/* CE */}
    <line x1="418" y1="170" x2="418" y2="203" stroke="#d97706" strokeWidth="2.4" />
    <line x1="402" y1="203" x2="434" y2="203" stroke="#d97706" strokeWidth="3.6" />
    <line x1="402" y1="215" x2="434" y2="215" stroke="#d97706" strokeWidth="3.6" />
    <line x1="418" y1="215" x2="418" y2="254" stroke="#d97706" strokeWidth="2.4" />
    <text x="442" y="214" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CE', 12)}
    </text>

    {/* Collector Bus to RC, CC2, RL */}
    <line x1="444" y1="88" x2="600" y2="88" stroke="#059669" strokeWidth="2.4" />
    <text x="498" y="77" textAnchor="middle" fill="#065f46" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Collector (C)
    </text>

    {/* RC (label placed cleanly to the right of resistor body) */}
    <line x1="544" y1="88" x2="544" y2="132" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="533" y="132" width="22" height="52" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="544" y1="184" x2="544" y2="254" stroke="#1e293b" strokeWidth="2.2" />
    <text x="563" y="162" textAnchor="start" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RC', 12)}
    </text>

    {/* CC2 */}
    <line x1="600" y1="70" x2="600" y2="106" stroke="#059669" strokeWidth="3.6" />
    <line x1="612" y1="70" x2="612" y2="106" stroke="#059669" strokeWidth="3.6" />
    <text x="606" y="61" textAnchor="middle" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CC2', 12.5)}
    </text>
    <line x1="612" y1="88" x2="724" y2="88" stroke="#059669" strokeWidth="2.4" />

    {/* RL (label placed cleanly to the left of resistor body) */}
    <line x1="674" y1="88" x2="674" y2="132" stroke="#059669" strokeWidth="2.2" />
    <rect x="663" y="132" width="22" height="52" rx="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <line x1="674" y1="184" x2="674" y2="254" stroke="#059669" strokeWidth="2.2" />
    <text x="655" y="162" textAnchor="end" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RL', 12)}
    </text>

    {/* vo */}
    <circle cx="724" cy="88" r="4.8" fill="#059669" />
    <text x="736" y="93" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vo', 13.5)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 3A: THÉVENIN CIRCUIT SEEN BY INPUT COUPLING CAPACITOR CC1 (fLi)
 * ==========================================================================*/
const LowFreqTheveninInputSvg: React.FC = () => (
  <svg
    viewBox="0 0 680 258"
    className="w-full max-w-3xl mx-auto h-auto block"
    role="img"
    aria-label="Thévenin equivalent circuit seen by input coupling capacitor CC1 with vs shorted to AC ground and CC2 and CE shorted, showing Rs in series with Rin = RB parallel Rib so RTh = Rs + Rin"
  >
    <rect x="0" y="0" width="680" height="258" rx="8" fill="#ffffff" />
    <rect x="8" y="8" width="664" height="242" rx="10" fill="#f0f9ff" fillOpacity="0.42" stroke="#7dd3fc" strokeWidth="1.5" />

    <text x="340" y="28" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      THÉVENIN CIRCUIT SEEN BY {acSvgSym('CC1', 11)}  (Set {acSvgSym('vs = 0 V', 11)} short; {acSvgSym('CC2, CE', 11)} shorted)
    </text>

    {/* AC Ground Rail */}
    <line x1="28" y1="196" x2="646" y2="196" stroke="#1e293b" strokeWidth="2.6" />
    <text x="340" y="216" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      AC GROUND (0 V) — Shared return path placing {acSvgSym('Rs', 10)} and {acSvgSym('Rin', 10)} in series
    </text>

    {/* Left: Shorted vs = 0 V to AC Ground */}
    <line x1="68" y1="90" x2="68" y2="196" stroke="#4f46e5" strokeWidth="2.3" />
    <circle cx="68" cy="144" r="14" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 2" />
    <line x1="68" y1="126" x2="68" y2="162" stroke="#4f46e5" strokeWidth="2.5" />
    <circle cx="68" cy="196" r="3.4" fill="#1e293b" />
    <text x="48" y="140" textAnchor="end" fill="#4338ca" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vs = 0', 10.2)}
    </text>
    <text x="48" y="154" textAnchor="end" fill="#64748b" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      (Short)
    </text>

    {/* Top Wire -> Rs -> Terminal a */}
    <line x1="68" y1="90" x2="112" y2="90" stroke="#1e293b" strokeWidth="2.3" />
    <path
      d="M 112 90 L 117 82 L 125 98 L 133 82 L 141 98 L 149 82 L 157 98 L 162 90"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <text x="137" y="72" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rs', 12)}
    </text>
    <line x1="162" y1="90" x2="226" y2="90" stroke="#1e293b" strokeWidth="2.3" />

    {/* Removed CC1 Port (a -- b) with RTh look-in */}
    <circle cx="226" cy="90" r="4.2" fill="#ffffff" stroke="#0284c7" strokeWidth="2.4" />
    <text x="226" y="76" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      a
    </text>
    <line x1="250" y1="74" x2="250" y2="106" stroke="#0284c7" strokeWidth="2.6" strokeDasharray="3 2" />
    <line x1="262" y1="74" x2="262" y2="106" stroke="#0284c7" strokeWidth="2.6" strokeDasharray="3 2" />
    <text x="256" y="61" textAnchor="middle" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CC1', 10)} (open port)
    </text>
    <circle cx="286" cy="90" r="4.2" fill="#ffffff" stroke="#0284c7" strokeWidth="2.4" />
    <text x="290" y="76" textAnchor="middle" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      b (Base)
    </text>

    {/* Look-in arrows for RTh across a-b */}
    <line x1="226" y1="126" x2="286" y2="126" stroke="#0284c7" strokeWidth="2.1" />
    <polygon points="231,121 221,126 231,131" fill="#0284c7" />
    <polygon points="281,121 291,126 281,131" fill="#0284c7" />
    <text x="256" y="146" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RTh', 11)}
    </text>
    <text x="256" y="161" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      = {acSvgSym('Rs + Rin', 9.5)}
    </text>

    {/* Right: Dashed Box for Rin = RB || Rib */}
    <rect x="334" y="46" width="296" height="140" rx="10" fill="#eef2ff" fillOpacity="0.6" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="5 4" />
    <text x="482" y="65" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rin = RB ∥ Rib', 11)}
    </text>

    {/* Wire from b to RB and Rib */}
    <line x1="286" y1="90" x2="546" y2="90" stroke="#1e293b" strokeWidth="2.3" />

    {/* RB Branch */}
    <circle cx="408" cy="90" r="3.4" fill="#1e293b" />
    <line x1="408" y1="90" x2="408" y2="116" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 408 116 L 400 120 L 416 128 L 400 136 L 416 144 L 400 152 L 416 160 L 408 164"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="408" y1="164" x2="408" y2="196" stroke="#1e293b" strokeWidth="2.2" />
    <circle cx="408" cy="196" r="3.4" fill="#1e293b" />
    <text x="392" y="138" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RB', 11.5)}
    </text>
    <text x="392" y="153" textAnchor="end" fill="#475569" fontSize="9.2" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('R1∥R2', 9.2)})
    </text>

    {/* Rib Branch (Base looking into rπ when CE shorted) */}
    <line x1="546" y1="90" x2="546" y2="116" stroke="#4f46e5" strokeWidth="2.3" />
    <path
      d="M 546 116 L 538 120 L 554 128 L 538 136 L 554 144 L 538 152 L 554 160 L 546 164"
      fill="none"
      stroke="#4f46e5"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <line x1="546" y1="164" x2="546" y2="196" stroke="#4f46e5" strokeWidth="2.3" />
    <circle cx="546" cy="196" r="3.4" fill="#1e293b" />
    <text x="564" y="138" textAnchor="start" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rib', 11.5)}
    </text>
    <text x="564" y="153" textAnchor="start" fill="#4338ca" fontSize="9" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('= rπ', 9)} w/ {acSvgSym('CE', 9)} on)
    </text>

    {/* Bottom Summary */}
    <text x="340" y="238" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RTh = Rs + Rin = Rs + (RB ∥ Rib)', 11)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 3B: THÉVENIN CIRCUIT SEEN BY OUTPUT COUPLING CAPACITOR CC2 (fLo)
 * ==========================================================================*/
const LowFreqTheveninOutputSvg: React.FC = () => (
  <svg
    viewBox="0 0 680 258"
    className="w-full max-w-3xl mx-auto h-auto block"
    role="img"
    aria-label="Thévenin equivalent circuit seen by output coupling capacitor CC2 with vs set to zero making gm v-pi open circuit, showing Rout = RC parallel ro in series with RL through AC ground so RTh = Rout + RL"
  >
    <rect x="0" y="0" width="680" height="258" rx="8" fill="#ffffff" />
    <rect x="8" y="8" width="664" height="242" rx="10" fill="#ecfdf5" fillOpacity="0.42" stroke="#6ee7b7" strokeWidth="1.5" />

    <text x="340" y="28" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      THÉVENIN CIRCUIT SEEN BY {acSvgSym('CC2', 11)}  (Set {acSvgSym('vs = 0 V', 11)} ⇒ {acSvgSym('gm·vπ = 0', 11)} OPEN; {acSvgSym('CC1, CE', 11)} shorted)
    </text>

    {/* AC Ground Rail */}
    <line x1="28" y1="196" x2="646" y2="196" stroke="#1e293b" strokeWidth="2.6" />
    <text x="340" y="216" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      AC GROUND (0 V) — Shared return path placing {acSvgSym('Rout', 10)} and {acSvgSym('RL', 10)} in series
    </text>

    {/* Left: Open Dependent Source gm·vπ = 0 */}
    <rect x="26" y="48" width="174" height="138" rx="9" fill="#fff1f2" fillOpacity="0.72" stroke="#fda4af" strokeWidth="1.4" strokeDasharray="4 3" />
    <text x="113" y="67" textAnchor="middle" fill="#be123c" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vs = 0 V', 9.8)} ⇒ {acSvgSym('vπ = 0 V', 9.8)}
    </text>
    <polygon points="113,84 134,106 113,128 92,106" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="4 3" />
    <line x1="94" y1="88" x2="132" y2="124" stroke="#e11d48" strokeWidth="2" />
    <text x="113" y="148" textAnchor="middle" fill="#be123c" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('gm·vπ = 0', 9.8)} (OPEN)
    </text>
    <text x="113" y="168" textAnchor="middle" fill="#64748b" fontSize="8.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      No current injected
    </text>

    {/* Dashed Box for Rout = RC || ro ≈ RC */}
    <rect x="224" y="46" width="142" height="140" rx="10" fill="#ffffff" fillOpacity="0.82" stroke="#059669" strokeWidth="1.5" strokeDasharray="5 4" />
    <text x="295" y="65" textAnchor="middle" fill="#065f46" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rout = RC ∥ ro ≈ RC', 10.8)}
    </text>

    {/* Collector Bus to Terminal a */}
    <line x1="278" y1="90" x2="404" y2="90" stroke="#059669" strokeWidth="2.4" />
    <circle cx="278" cy="90" r="3.5" fill="#059669" />

    {/* RC Branch */}
    <line x1="278" y1="90" x2="278" y2="116" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 278 116 L 270 120 L 286 128 L 270 136 L 286 144 L 270 152 L 286 160 L 278 164"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="278" y1="164" x2="278" y2="196" stroke="#1e293b" strokeWidth="2.2" />
    <circle cx="278" cy="196" r="3.4" fill="#1e293b" />
    <text x="300" y="142" textAnchor="start" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RC', 12)}
    </text>
    <text x="300" y="157" textAnchor="start" fill="#64748b" fontSize="8.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('ro', 8.8)} ≫ {acSvgSym('RC', 8.8)})
    </text>

    {/* Removed CC2 Port (a -- b) with RTh look-in */}
    <circle cx="404" cy="90" r="4.2" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
    <text x="404" y="76" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      a
    </text>
    <text x="402" y="107" textAnchor="middle" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Collector (C)
    </text>
    <line x1="428" y1="74" x2="428" y2="106" stroke="#059669" strokeWidth="2.6" strokeDasharray="3 2" />
    <line x1="440" y1="74" x2="440" y2="106" stroke="#059669" strokeWidth="2.6" strokeDasharray="3 2" />
    <text x="434" y="61" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CC2', 10)} (open port)
    </text>
    <circle cx="464" cy="90" r="4.2" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
    <text x="464" y="76" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      b
    </text>

    {/* Look-in arrows for RTh across a-b */}
    <line x1="404" y1="126" x2="464" y2="126" stroke="#059669" strokeWidth="2.1" />
    <polygon points="409,121 399,126 409,131" fill="#059669" />
    <polygon points="459,121 469,126 459,131" fill="#059669" />
    <text x="434" y="146" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RTh', 11)}
    </text>
    <text x="434" y="161" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      = {acSvgSym('Rout + RL', 9.5)}
    </text>

    {/* Load RL Branch */}
    <line x1="464" y1="90" x2="558" y2="90" stroke="#059669" strokeWidth="2.4" />
    <line x1="558" y1="90" x2="558" y2="116" stroke="#059669" strokeWidth="2.3" />
    <path
      d="M 558 116 L 550 120 L 566 128 L 550 136 L 566 144 L 550 152 L 566 160 L 558 164"
      fill="none"
      stroke="#059669"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <line x1="558" y1="164" x2="558" y2="196" stroke="#059669" strokeWidth="2.3" />
    <circle cx="558" cy="196" r="3.4" fill="#1e293b" />
    <text x="580" y="143" textAnchor="start" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RL', 12.5)}
    </text>

    {/* Bottom Summary */}
    <text x="340" y="238" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RTh = Rout + RL ≈ RC + RL', 11)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 3C: THÉVENIN CIRCUIT SEEN BY EMITTER BYPASS CAPACITOR CE (fLE)
 * ==========================================================================*/
const LowFreqTheveninEmitterSvg: React.FC = () => (
  <svg
    viewBox="0 0 800 298"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Two-panel Thévenin transformation for CE showing: 1. Hybrid-pi circuit with vs shorted and CC1, CC2 shorted where ie = (beta + 1) ib; and 2. Referred equivalent circuit at the Emitter node with re = r-pi/(beta + 1) plus (Rs parallel RB)/(beta + 1) in parallel with RE"
  >
    <rect x="0" y="0" width="800" height="298" rx="8" fill="#ffffff" />

    {/* LEFT PANEL: 1. ORIGINAL HYBRID-π CIRCUIT SEEN BY CE */}
    <rect x="10" y="10" width="338" height="278" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
    <text x="179" y="31" textAnchor="middle" fill="#1e293b" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      1. HYBRID-π CIRCUIT ({acSvgSym('vs = 0', 10.5)}; {acSvgSym('CC1, CC2', 10.5)} SHORT)
    </text>

    {/* Left Ground Rail */}
    <line x1="22" y1="246" x2="334" y2="246" stroke="#1e293b" strokeWidth="2.4" />

    {/* Base Bus (B) */}
    <line x1="54" y1="84" x2="194" y2="84" stroke="#4f46e5" strokeWidth="2.2" />
    <circle cx="194" cy="84" r="3.8" fill="#4f46e5" />
    <text x="194" y="72" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      B
    </text>

    {/* Rs to GND */}
    <line x1="54" y1="84" x2="54" y2="126" stroke="#1e293b" strokeWidth="2" />
    <rect x="45" y="126" width="18" height="44" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <line x1="54" y1="170" x2="54" y2="246" stroke="#1e293b" strokeWidth="2" />
    <circle cx="54" cy="246" r="3" fill="#1e293b" />
    <text x="41" y="152" textAnchor="end" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rs', 10.5)}
    </text>

    {/* RB to GND */}
    <line x1="112" y1="84" x2="112" y2="126" stroke="#1e293b" strokeWidth="2" />
    <rect x="103" y="126" width="18" height="44" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <line x1="112" y1="170" x2="112" y2="246" stroke="#1e293b" strokeWidth="2" />
    <circle cx="112" cy="246" r="3" fill="#1e293b" />
    <text x="99" y="152" textAnchor="end" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RB', 10.5)}
    </text>

    {/* Base Current ib -> */}
    <line x1="136" y1="72" x2="168" y2="72" stroke="#4f46e5" strokeWidth="1.9" />
    <polygon points="164,68 173,72 164,76" fill="#4f46e5" />
    <text x="152" y="64" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ib', 10)}
    </text>

    {/* rπ from B down to E */}
    <line x1="194" y1="84" x2="194" y2="104" stroke="#4f46e5" strokeWidth="2.2" />
    <rect x="184" y="104" width="20" height="44" rx="3" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.1" />
    <line x1="194" y1="148" x2="194" y2="176" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="178" y="130" textAnchor="end" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('rπ', 11)}
    </text>
    <text x="212" y="111" textAnchor="middle" fill="#4338ca" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
    <text x="216" y="130" textAnchor="start" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vbe', 9.5)}
    </text>
    <text x="212" y="148" textAnchor="middle" fill="#4338ca" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>

    {/* Dependent Current Source gm·vπ (= β·ib) into E */}
    <circle cx="272" cy="70" r="3.4" fill="#059669" />
    <text x="272" y="59" textAnchor="middle" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      C (via {acSvgSym("R'C", 9.5)})
    </text>
    <line x1="272" y1="70" x2="272" y2="94" stroke="#059669" strokeWidth="2" />
    <polygon points="272,94 291,116 272,138 253,116" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
    <line x1="272" y1="104" x2="272" y2="127" stroke="#059669" strokeWidth="2" />
    <polygon points="267,123 277,123 272,132" fill="#059669" />
    <line x1="272" y1="138" x2="272" y2="176" stroke="#059669" strokeWidth="2" />
    <text x="295" y="113" textAnchor="start" fill="#065f46" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('gm·vπ', 9.8)}
    </text>
    <text x="295" y="127" textAnchor="start" fill="#047857" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      = {acSvgSym('β·ib', 9.2)}
    </text>

    {/* Emitter Bus (E) */}
    <line x1="194" y1="176" x2="300" y2="176" stroke="#d97706" strokeWidth="2.4" />
    <circle cx="234" cy="176" r="3.6" fill="#d97706" />
    <text x="234" y="166" textAnchor="middle" fill="#92400e" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      E
    </text>

    {/* RE & open CE port on Left */}
    <line x1="234" y1="176" x2="234" y2="194" stroke="#1e293b" strokeWidth="2" />
    <rect x="225" y="194" width="18" height="34" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <line x1="234" y1="228" x2="234" y2="246" stroke="#1e293b" strokeWidth="2" />
    <text x="218" y="216" textAnchor="end" fill="#0f172a" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RE', 10.2)}
    </text>

    <line x1="300" y1="176" x2="300" y2="205" stroke="#d97706" strokeWidth="2" />
    <line x1="289" y1="205" x2="311" y2="205" stroke="#d97706" strokeWidth="2.4" strokeDasharray="3 2" />
    <line x1="289" y1="215" x2="311" y2="215" stroke="#d97706" strokeWidth="2.4" strokeDasharray="3 2" />
    <line x1="300" y1="215" x2="300" y2="246" stroke="#d97706" strokeWidth="2" />
    <text x="316" y="214" textAnchor="start" fill="#b45309" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CE', 9.8)}
    </text>

    <text x="179" y="271" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('ie = ib + β·ib = (β + 1)·ib', 10)}
    </text>

    {/* CENTER TRANSFORMATION ARROW */}
    <line x1="354" y1="146" x2="394" y2="146" stroke="#4f46e5" strokeWidth="2.8" />
    <polygon points="390,139 404,146 390,153" fill="#4f46e5" />
    <text x="378" y="126" textAnchor="middle" fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Refer
    </text>
    <text x="378" y="168" textAnchor="middle" fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      to E
    </text>
    <text x="378" y="182" textAnchor="middle" fill="#4338ca" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ÷({acSvgSym('β+1', 8.8)})
    </text>

    {/* RIGHT PANEL: 2. REFERRED EQUIVALENT CIRCUIT AT EMITTER */}
    <rect x="410" y="10" width="380" height="278" rx="10" fill="#fffbeb" fillOpacity="0.55" stroke="#f59e0b" strokeWidth="1.6" />
    <text x="600" y="31" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      2. REFERRED EQUIVALENT CIRCUIT AT EMITTER ({acSvgSym('RTh = RCE', 10.5)})
    </text>

    {/* Right Emitter Node Bus (E) */}
    <line x1="454" y1="74" x2="704" y2="74" stroke="#d97706" strokeWidth="2.6" />
    <circle cx="454" cy="74" r="4" fill="#d97706" />
    <text x="564" y="61" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter Node (E)
    </text>

    {/* Right AC Ground Rail */}
    <line x1="424" y1="246" x2="776" y2="246" stroke="#1e293b" strokeWidth="2.5" />

    {/* Branch 1: re = rπ/(β+1) + (Rs || RB)/(β+1) */}
    <line x1="454" y1="74" x2="454" y2="96" stroke="#4f46e5" strokeWidth="2.2" />
    <rect x="444" y="96" width="20" height="36" rx="3" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.1" />
    <text x="472" y="110" textAnchor="start" fill="#312e81" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('re', 10.8)}
    </text>
    <text x="472" y="124" textAnchor="start" fill="#4338ca" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      = {acSvgSym('rπ / (β + 1)', 9.2)}
    </text>

    <line x1="454" y1="132" x2="454" y2="154" stroke="#4f46e5" strokeWidth="2.2" />
    <rect x="444" y="154" width="20" height="44" rx="3" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.1" />
    <line x1="454" y1="198" x2="454" y2="246" stroke="#4f46e5" strokeWidth="2.2" />
    <circle cx="454" cy="246" r="3.4" fill="#1e293b" />
    <text x="472" y="172" textAnchor="start" fill="#312e81" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('Rs ∥ RB', 9.8)})
    </text>
    <text x="472" y="186" textAnchor="start" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      / ({acSvgSym('β + 1', 9.5)})
    </text>

    {/* Branch 2: RE */}
    <circle cx="604" cy="74" r="3.6" fill="#d97706" />
    <line x1="604" y1="74" x2="604" y2="124" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 604 124 L 596 128 L 612 136 L 596 144 L 612 152 L 596 160 L 612 168 L 604 172"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="604" y1="172" x2="604" y2="246" stroke="#1e293b" strokeWidth="2.2" />
    <circle cx="604" cy="246" r="3.4" fill="#1e293b" />
    <text x="622" y="153" textAnchor="start" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RE', 11.5)}
    </text>

    {/* Branch 3: Open CE Port (a -- b) */}
    <line x1="704" y1="74" x2="704" y2="144" stroke="#d97706" strokeWidth="2.2" />
    <circle cx="704" cy="74" r="4.2" fill="#ffffff" stroke="#d97706" strokeWidth="2.4" />
    <text x="717" y="78" textAnchor="start" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      a
    </text>
    <line x1="686" y1="144" x2="722" y2="144" stroke="#d97706" strokeWidth="2.6" strokeDasharray="3 2" />
    <line x1="686" y1="156" x2="722" y2="156" stroke="#d97706" strokeWidth="2.6" strokeDasharray="3 2" />
    <line x1="704" y1="156" x2="704" y2="246" stroke="#d97706" strokeWidth="2.2" />
    <circle cx="704" cy="246" r="4.2" fill="#ffffff" stroke="#d97706" strokeWidth="2.4" />
    <text x="717" y="239" textAnchor="start" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      b
    </text>
    <text x="730" y="154" textAnchor="start" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CE', 10)} (open)
    </text>
    <text x="688" y="106" textAnchor="end" fill="#b45309" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ← {acSvgSym('RTh = RCE', 10.2)}
    </text>

    <text x="600" y="271" textAnchor="middle" fill="#b45309" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RTh = RCE = RE ∥ [ re + (Rs ∥ RB)/(β + 1) ]', 10.2)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 4: HIGH-FREQUENCY HYBRID-π & MILLER'S THEOREM TRANSFORMATION
 * ==========================================================================*/
const HighFreqMillerSvg: React.FC = () => (
  <svg
    viewBox="0 0 790 304"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="High-frequency hybrid-pi model showing base-collector capacitance C-mu split by Miller's Theorem into amplified input capacitance CM,in and output capacitance CM,out"
  >
    {/* Crisp White Background */}
    <rect x="0" y="0" width="790" height="304" rx="8" fill="#ffffff" />

    {/* LEFT PANEL: ORIGINAL BRIDGING Cµ */}
    <rect x="12" y="12" width="330" height="280" rx="12" fill="#fffbeb" fillOpacity="0.6" stroke="#f59e0b" strokeWidth="1.8" />
    <text x="177" y="36" textAnchor="middle" fill="#92400e" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      1. BRIDGING {acSvgSym('Cµ', 12)} (BASE TO COLLECTOR)
    </text>

    {/* Ground rail left */}
    <line x1="28" y1="248" x2="324" y2="248" stroke="#1e293b" strokeWidth="2.6" />

    {/* Base node */}
    <circle cx="94" cy="116" r="4.8" fill="#4f46e5" />
    <text x="94" y="95" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Base (B)
    </text>
    <text x="80" y="114" textAnchor="end" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vπ', 12.5)}
    </text>

    {/* Cπ to ground (label cleanly to the left) */}
    <line x1="94" y1="116" x2="94" y2="170" stroke="#4f46e5" strokeWidth="2.2" />
    <line x1="78" y1="170" x2="110" y2="170" stroke="#4f46e5" strokeWidth="3.4" />
    <line x1="78" y1="182" x2="110" y2="182" stroke="#4f46e5" strokeWidth="3.4" />
    <line x1="94" y1="182" x2="94" y2="248" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="70" y="180" textAnchor="end" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Cπ', 12.5)}
    </text>

    {/* Bridging Cµ between Base (94,116) and Collector (268,116) */}
    <line x1="94" y1="116" x2="172" y2="116" stroke="#d97706" strokeWidth="2.4" />
    <line x1="172" y1="98" x2="172" y2="134" stroke="#d97706" strokeWidth="3.8" />
    <line x1="186" y1="98" x2="186" y2="134" stroke="#d97706" strokeWidth="3.8" />
    <line x1="186" y1="116" x2="268" y2="116" stroke="#d97706" strokeWidth="2.4" />
    <text x="179" y="84" textAnchor="middle" fill="#b45309" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Cµ', 13.5)}
    </text>
    <text x="179" y="153" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('iµ', 11.5)} →
    </text>
    <text x="179" y="172" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      Δv = {acSvgSym('vπ − vo', 11)}
    </text>

    {/* Collector node & stacked vo = -|Avmid|·vπ annotation cleanly above */}
    <circle cx="268" cy="116" r="4.8" fill="#059669" />
    <text x="268" y="56" textAnchor="middle" fill="#065f46" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Collector (C)
    </text>
    <text x="268" y="75" textAnchor="middle" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vo', 12.5)}
    </text>
    <text x="268" y="94" textAnchor="middle" fill="#047857" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      = −|{acSvgSym('Avmid', 10.8)}|·{acSvgSym('vπ', 10.8)}
    </text>

    {/* Dependent source at collector */}
    <line x1="268" y1="116" x2="268" y2="146" stroke="#059669" strokeWidth="2.2" />
    <polygon points="268,146 288,170 268,194 248,170" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <line x1="268" y1="157" x2="268" y2="181" stroke="#059669" strokeWidth="2.2" />
    <polygon points="263,177 273,177 268,186" fill="#059669" />
    <line x1="268" y1="194" x2="268" y2="248" stroke="#059669" strokeWidth="2.2" />
    <text x="177" y="238" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E) = AC GND
    </text>

    <text x="177" y="276" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CC1, CC2, CE', 11)} = AC Shorts
    </text>

    {/* CENTER ARROW: MILLER'S THEOREM */}
    <line x1="350" y1="150" x2="392" y2="150" stroke="#4f46e5" strokeWidth="3" />
    <polygon points="388,143 402,150 388,157" fill="#4f46e5" />
    <text x="376" y="130" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Miller
    </text>
    <text x="376" y="176" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Split
    </text>

    {/* RIGHT PANEL: DECOUPLED MILLER EQUIVALENT */}
    <rect x="412" y="12" width="366" height="280" rx="12" fill="#eef2ff" fillOpacity="0.6" stroke="#818cf8" strokeWidth="1.8" />
    <text x="595" y="36" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      2. DECOUPLED LOW-PASS MODEL
    </text>

    {/* Ground rail right */}
    <line x1="428" y1="248" x2="762" y2="248" stroke="#1e293b" strokeWidth="2.6" />

    {/* R'sig driving input low-pass */}
    <line x1="428" y1="112" x2="444" y2="112" stroke="#4f46e5" strokeWidth="2.2" />
    <rect x="444" y="101" width="46" height="22" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <text x="467" y="88" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym("R'sig", 12)}
    </text>
    <line x1="490" y1="112" x2="582" y2="112" stroke="#4f46e5" strokeWidth="2.4" />

    {/* Cπ (label placed cleanly to the left of plates) */}
    <line x1="518" y1="112" x2="518" y2="170" stroke="#4f46e5" strokeWidth="2.2" />
    <line x1="504" y1="170" x2="532" y2="170" stroke="#4f46e5" strokeWidth="3.2" />
    <line x1="504" y1="182" x2="532" y2="182" stroke="#4f46e5" strokeWidth="3.2" />
    <line x1="518" y1="182" x2="518" y2="248" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="496" y="180" textAnchor="end" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Cπ', 12)}
    </text>

    {/* CM,in */}
    <line x1="582" y1="112" x2="582" y2="170" stroke="#d97706" strokeWidth="2.4" />
    <line x1="566" y1="170" x2="598" y2="170" stroke="#d97706" strokeWidth="3.8" />
    <line x1="566" y1="182" x2="598" y2="182" stroke="#d97706" strokeWidth="3.8" />
    <line x1="582" y1="182" x2="582" y2="248" stroke="#d97706" strokeWidth="2.4" />
    <text x="582" y="72" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CM,in', 12)}
    </text>
    <text x="582" y="90" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Cµ(1+|Avmid|)', 10.5)}
    </text>

    {/* Divider dashed line between Input & Output stage */}
    <line x1="636" y1="56" x2="636" y2="238" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />

    {/* Output side: CM,out || R'L */}
    <line x1="652" y1="112" x2="742" y2="112" stroke="#059669" strokeWidth="2.2" />
    <line x1="668" y1="112" x2="668" y2="170" stroke="#059669" strokeWidth="2.2" />
    <line x1="655" y1="170" x2="681" y2="170" stroke="#059669" strokeWidth="3.2" />
    <line x1="655" y1="182" x2="681" y2="182" stroke="#059669" strokeWidth="3.2" />
    <line x1="668" y1="182" x2="668" y2="248" stroke="#059669" strokeWidth="2.2" />
    <text x="698" y="88" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CM,out ≈ Cµ', 11)}
    </text>

    {/* R'L (label placed cleanly to the right of resistor body) */}
    <line x1="722" y1="112" x2="722" y2="148" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="712" y="148" width="20" height="48" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="722" y1="196" x2="722" y2="248" stroke="#1e293b" strokeWidth="2.2" />
    <text x="740" y="176" textAnchor="start" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym("R'L", 11.5)}
    </text>

    <text x="595" y="276" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Dominant Input Pole: {acSvgSym("fH = 1 / (2π · R'sig · CT,in)", 11.5)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 4A: HIGH-FREQUENCY THÉVENIN CIRCUIT SEEN BY CT,in (fHi)
 * ==========================================================================*/
const HighFreqTheveninInputSvg: React.FC = () => (
  <svg
    viewBox="0 0 680 268"
    className="w-full max-w-3xl mx-auto h-auto block"
    role="img"
    aria-label="High-frequency Thévenin equivalent circuit seen by total input capacitance CT,in = C-pi + CM,in with vs = 0 V shorted and CC1, CC2, CE shorted, placing RS in parallel with Rin = RB parallel Rib so RTh = RS parallel Rin"
  >
    <rect x="0" y="0" width="680" height="268" rx="8" fill="#ffffff" />
    <rect x="8" y="8" width="664" height="252" rx="10" fill="#f0f9ff" fillOpacity="0.42" stroke="#7dd3fc" strokeWidth="1.5" />

    <text x="340" y="28" textAnchor="middle" fill="#0369a1" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      THÉVENIN CIRCUIT SEEN BY {acSvgSym('CT,in', 10.8)}  (Set {acSvgSym('vs = 0 V', 10.8)} short; {acSvgSym('CC1, CC2, CE', 10.8)} shorted)
    </text>

    {/* AC Ground Rail */}
    <line x1="28" y1="206" x2="648" y2="206" stroke="#1e293b" strokeWidth="2.6" />
    <text x="340" y="225" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      AC GROUND (0 V) — {acSvgSym('CC1', 10)} shorted places {acSvgSym('RS', 10)} and {acSvgSym('Rin', 10)} in parallel
    </text>

    {/* Top Base Bus */}
    <line x1="105" y1="88" x2="546" y2="88" stroke="#1e293b" strokeWidth="2.3" />
    <circle cx="105" cy="88" r="3.4" fill="#1e293b" />

    {/* Rung 1 (Left): RS in series with vs = 0 V Short to AC Ground */}
    <line x1="105" y1="88" x2="105" y2="104" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 105 104 L 97 108 L 113 114 L 97 120 L 113 126 L 97 132 L 113 138 L 105 144"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <text x="86" y="128" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RS', 12)}
    </text>
    <line x1="105" y1="144" x2="105" y2="206" stroke="#4f46e5" strokeWidth="2.3" />
    <circle cx="105" cy="174" r="12" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 2" />
    <line x1="105" y1="158" x2="105" y2="190" stroke="#4f46e5" strokeWidth="2.6" />
    <circle cx="105" cy="206" r="3.4" fill="#1e293b" />
    <text x="86" y="172" textAnchor="end" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vs = 0', 10)}
    </text>
    <text x="86" y="185" textAnchor="end" fill="#64748b" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      (Short)
    </text>

    {/* Rung 2 (Center): Open Port a-b for CT,in = Cπ + CM,in */}
    <circle cx="248" cy="88" r="4.2" fill="#ffffff" stroke="#0284c7" strokeWidth="2.4" />
    <text x="248" y="73" textAnchor="middle" fill="#0369a1" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      a (Base)
    </text>
    <line x1="248" y1="92" x2="248" y2="132" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="4 3" />
    <line x1="232" y1="132" x2="264" y2="132" stroke="#0284c7" strokeWidth="2.8" strokeDasharray="4 2" />
    <line x1="232" y1="143" x2="264" y2="143" stroke="#0284c7" strokeWidth="2.8" strokeDasharray="4 2" />
    <line x1="248" y1="143" x2="248" y2="202" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="4 3" />
    <circle cx="248" cy="206" r="4.2" fill="#ffffff" stroke="#0284c7" strokeWidth="2.4" />
    <text x="248" y="196" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      b
    </text>

    {/* CT,in label to left of capacitor plates */}
    <text x="224" y="133" textAnchor="end" fill="#0369a1" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CT,in', 10.2)} (open)
    </text>
    <text x="224" y="147" textAnchor="end" fill="#475569" fontSize="9" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      = {acSvgSym('Cπ + CM,in', 9)}
    </text>

    {/* Look-in arrows for RTh across a-b */}
    <line x1="294" y1="104" x2="294" y2="190" stroke="#0284c7" strokeWidth="2" />
    <polygon points="289,109 294,99 299,109" fill="#0284c7" />
    <polygon points="289,185 294,195 299,185" fill="#0284c7" />
    <text x="304" y="144" textAnchor="start" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RTh', 11)}
    </text>
    <text x="304" y="159" textAnchor="start" fill="#0369a1" fontSize="9.2" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      = {acSvgSym('RS∥Rin', 9.2)}
    </text>

    {/* Right: Dashed Box for Rin = RB || Rib */}
    <rect x="358" y="46" width="268" height="148" rx="10" fill="#eef2ff" fillOpacity="0.6" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="5 4" />
    <text x="492" y="65" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rin = RB ∥ Rib', 11)}
    </text>

    {/* Rung 3: RB Branch */}
    <circle cx="426" cy="88" r="3.4" fill="#1e293b" />
    <line x1="426" y1="88" x2="426" y2="116" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 426 116 L 418 120 L 434 128 L 418 136 L 434 144 L 418 152 L 434 160 L 426 164"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="426" y1="164" x2="426" y2="206" stroke="#1e293b" strokeWidth="2.2" />
    <circle cx="426" cy="206" r="3.4" fill="#1e293b" />
    <text x="410" y="138" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RB', 11.5)}
    </text>
    <text x="410" y="153" textAnchor="end" fill="#475569" fontSize="9.2" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('R1∥R2', 9.2)})
    </text>

    {/* Rung 4: Rib Branch (= rπ since CE shorted) */}
    <line x1="546" y1="88" x2="546" y2="116" stroke="#4f46e5" strokeWidth="2.3" />
    <path
      d="M 546 116 L 538 120 L 554 128 L 538 136 L 554 144 L 538 152 L 554 160 L 546 164"
      fill="none"
      stroke="#4f46e5"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <line x1="546" y1="164" x2="546" y2="206" stroke="#4f46e5" strokeWidth="2.3" />
    <circle cx="546" cy="206" r="3.4" fill="#1e293b" />
    <text x="564" y="138" textAnchor="start" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rib', 11.5)}
    </text>
    <text x="564" y="153" textAnchor="start" fill="#4338ca" fontSize="9" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('= rπ', 9)} w/ {acSvgSym('CE', 9)} on)
    </text>

    {/* Bottom Summary */}
    <text x="340" y="247" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym("RTh = R'sig = RS ∥ Rin = RS ∥ RB ∥ rπ", 11)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 4B: HIGH-FREQUENCY THÉVENIN CIRCUIT SEEN BY CT,out (fHo)
 * ==========================================================================*/
const HighFreqTheveninOutputSvg: React.FC = () => (
  <svg
    viewBox="0 0 680 268"
    className="w-full max-w-3xl mx-auto h-auto block"
    role="img"
    aria-label="High-frequency Thévenin equivalent circuit seen by total output capacitance CT,out = CM,out + Cstray with vs = 0 V making gm v-pi open circuit and CC2 shorted, placing Rout = RC parallel ro in parallel with RL so RTh = Rout parallel RL"
  >
    <rect x="0" y="0" width="680" height="268" rx="8" fill="#ffffff" />
    <rect x="8" y="8" width="664" height="252" rx="10" fill="#ecfdf5" fillOpacity="0.42" stroke="#6ee7b7" strokeWidth="1.5" />

    <text x="340" y="28" textAnchor="middle" fill="#065f46" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      THÉVENIN CIRCUIT SEEN BY {acSvgSym('CT,out', 10.8)}  (Set {acSvgSym('vs = 0 V', 10.8)} ⇒ {acSvgSym('gm·vπ = 0', 10.8)} OPEN; {acSvgSym('CC2', 10.8)} shorted)
    </text>

    {/* AC Ground Rail */}
    <line x1="28" y1="204" x2="648" y2="204" stroke="#1e293b" strokeWidth="2.6" />
    <text x="340" y="223" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      AC GROUND (0 V) — {acSvgSym('CC2', 10)} shorted places {acSvgSym('Rout', 10)} and {acSvgSym('RL', 10)} in parallel
    </text>

    {/* Left: Open Dependent Source gm·vπ = 0 */}
    <rect x="24" y="48" width="168" height="142" rx="9" fill="#fff1f2" fillOpacity="0.72" stroke="#fda4af" strokeWidth="1.4" strokeDasharray="4 3" />
    <text x="108" y="67" textAnchor="middle" fill="#be123c" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('vs = 0 V', 9.6)} ⇒ {acSvgSym('vπ = 0 V', 9.6)}
    </text>
    <polygon points="108,84 129,106 108,128 87,106" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="4 3" />
    <line x1="89" y1="88" x2="127" y2="124" stroke="#e11d48" strokeWidth="2" />
    <text x="108" y="148" textAnchor="middle" fill="#be123c" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('gm·vπ = 0', 9.6)} (OPEN)
    </text>
    <text x="108" y="168" textAnchor="middle" fill="#64748b" fontSize="8.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      No current injected
    </text>

    {/* Dashed Box for Rout = RC || ro ≈ RC */}
    <rect x="210" y="46" width="136" height="144" rx="10" fill="#ffffff" fillOpacity="0.82" stroke="#059669" strokeWidth="1.5" strokeDasharray="5 4" />
    <text x="278" y="65" textAnchor="middle" fill="#065f46" fontSize="10.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rout = RC ∥ ro ≈ RC', 10.4)}
    </text>

    {/* Collector Bus to CC2 short and RL & CT,out */}
    <line x1="262" y1="88" x2="534" y2="88" stroke="#059669" strokeWidth="2.4" />
    <circle cx="262" cy="88" r="3.5" fill="#059669" />

    {/* CC2 AC Short Indicator on Collector Bus */}
    <line x1="364" y1="88" x2="396" y2="88" stroke="#047857" strokeWidth="4.2" />
    <text x="380" y="73" textAnchor="middle" fill="#047857" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CC2', 9.4)} (short)
    </text>

    {/* RC Branch */}
    <line x1="262" y1="88" x2="262" y2="116" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 262 116 L 254 120 L 270 128 L 254 136 L 270 144 L 254 152 L 270 160 L 262 164"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="262" y1="164" x2="262" y2="204" stroke="#1e293b" strokeWidth="2.2" />
    <circle cx="262" cy="204" r="3.4" fill="#1e293b" />
    <text x="282" y="142" textAnchor="start" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RC', 12)}
    </text>
    <text x="282" y="157" textAnchor="start" fill="#64748b" fontSize="8.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      ({acSvgSym('ro', 8.8)} ≫ {acSvgSym('RC', 8.8)})
    </text>

    {/* Load RL Branch (in parallel via CC2 short) */}
    <circle cx="436" cy="88" r="3.5" fill="#059669" />
    <line x1="436" y1="88" x2="436" y2="116" stroke="#059669" strokeWidth="2.3" />
    <path
      d="M 436 116 L 428 120 L 444 128 L 428 136 L 444 144 L 428 152 L 444 160 L 436 164"
      fill="none"
      stroke="#059669"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <line x1="436" y1="164" x2="436" y2="204" stroke="#059669" strokeWidth="2.3" />
    <circle cx="436" cy="204" r="3.4" fill="#1e293b" />
    <text x="418" y="143" textAnchor="end" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RL', 12)}
    </text>

    {/* Look-in arrow for RTh looking left from CT,out port */}
    <line x1="504" y1="138" x2="466" y2="138" stroke="#047857" strokeWidth="2.1" />
    <polygon points="471,133 461,138 471,143" fill="#047857" />
    <text x="485" y="128" textAnchor="middle" fill="#047857" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('RTh', 10.8)}
    </text>
    <text x="485" y="156" textAnchor="middle" fill="#047857" fontSize="9" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('Rout∥RL', 9)}
    </text>

    {/* Open Port a-b for CT,out = CM,out + Cstray */}
    <circle cx="534" cy="88" r="4.2" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
    <text x="534" y="73" textAnchor="middle" fill="#047857" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      a (Collector)
    </text>
    <line x1="534" y1="92" x2="534" y2="130" stroke="#059669" strokeWidth="2.2" strokeDasharray="4 3" />
    <line x1="518" y1="130" x2="550" y2="130" stroke="#059669" strokeWidth="2.8" strokeDasharray="4 2" />
    <line x1="518" y1="141" x2="550" y2="141" stroke="#059669" strokeWidth="2.8" strokeDasharray="4 2" />
    <line x1="534" y1="141" x2="534" y2="200" stroke="#059669" strokeWidth="2.2" strokeDasharray="4 3" />
    <circle cx="534" cy="204" r="4.2" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
    <text x="534" y="194" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      b
    </text>

    {/* CT,out label to right of capacitor plates */}
    <text x="556" y="131" textAnchor="start" fill="#047857" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym('CT,out', 10.2)} (open)
    </text>
    <text x="556" y="146" textAnchor="start" fill="#475569" fontSize="8.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      = {acSvgSym('CM,out + Cstray', 8.8)}
    </text>

    {/* Bottom Summary */}
    <text x="340" y="246" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {acSvgSym("RTh = R'L = Rout ∥ RL ≈ RC ∥ RL", 11)}
    </text>
  </svg>
);

export const Topic5Derivations: React.FC<Topic5DerivationsProps> = ({
  requestedMode,
  onPrimaryModeChange,
}) => {
  const [primaryMode, setPrimaryMode] = useState<PrimaryAnalysisId>('dc');
  const [acSubTab, setAcSubTab] = useState<AcSubTabId>('midband');
  const [revealedDcStages, setRevealedDcStages] = useState<number>(1);
  const [midbandDerivationStage, setMidbandDerivationStage] = useState<1 | 2 | 3>(1);
  const [lowFreqInputImageTab, setLowFreqInputImageTab] = useState<'thevenin' | 'equivalent'>('thevenin');
  const [lowFreqOutputImageTab, setLowFreqOutputImageTab] = useState<'thevenin' | 'equivalent'>('thevenin');
  const [lowFreqEmitterImageTab, setLowFreqEmitterImageTab] = useState<'thevenin' | 'equivalent'>('thevenin');
  const [highFreqInputImageTab, setHighFreqInputImageTab] = useState<'thevenin' | 'equivalent'>('thevenin');
  const [highFreqOutputImageTab, setHighFreqOutputImageTab] = useState<'thevenin' | 'equivalent'>('thevenin');

  React.useEffect(() => {
    if (!requestedMode) return;
    setPrimaryMode(requestedMode.mode);
    if (requestedMode.mode === 'ac') {
      setAcSubTab('midband');
    }
  }, [requestedMode]);

  React.useEffect(() => {
    onPrimaryModeChange?.(primaryMode);
  }, [primaryMode, onPrimaryModeChange]);

  const activeTab: DerivationTabId =
    primaryMode === 'dc' ? 'dc' : primaryMode === 'lab' ? 'lab' : acSubTab;

  const selectFlowStep = (id: DerivationTabId) => {
    if (id === 'dc') {
      setPrimaryMode('dc');
      onPrimaryModeChange?.('dc');
    } else if (id === 'lab') {
      setPrimaryMode('lab');
      onPrimaryModeChange?.('lab');
    } else {
      setPrimaryMode('ac');
      setAcSubTab(id);
      onPrimaryModeChange?.('ac');
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document
          .getElementById(id === 'lab' ? 't15-step3' : 't15-step2')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  const currentIdx = DERIVATION_FLOW.findIndex((t) => t.id === activeTab);
  const prevTab = currentIdx > 0 ? DERIVATION_FLOW[currentIdx - 1] : null;
  const nextTab =
    currentIdx < DERIVATION_FLOW.length - 1 ? DERIVATION_FLOW[currentIdx + 1] : null;

  return (
    <section
      id="t15-step2"
      className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
    >
      {/* Header + Primary 3-Tab Switcher (1. DC Analysis | 2. AC Analysis | 3. Laboratory Exercise) */}
      <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              2. Theory and Derivations: DC and AC Analysis
            </h3>
            <p className="mt-1 text-sm text-slate-600 max-w-3xl">
              Follow the complete engineering workflow: solve the <strong>DC Analysis</strong> (biasing &amp; Q-point), perform the <strong>AC Analysis</strong> (midband small-signal gain, <MathFormula formula="Rin, Rout" />, and cutoff frequencies <MathFormula formula="fL, fH" />), and verify in the <strong>Laboratory Exercise</strong>.
            </p>
          </div>
        </div>

        {/* Primary 3-Tab Bar: 1. DC Analysis | 2. AC Analysis | 3. Laboratory Exercise */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
          role="tablist"
          aria-label="Topic 1.5 DC Analysis, AC Analysis, and Laboratory Exercise"
        >
          <button
            type="button"
            role="tab"
            aria-selected={primaryMode === 'dc'}
            onClick={() => setPrimaryMode('dc')}
            className={`px-4 py-3 rounded-xl border-2 text-left transition-colors ${
              primaryMode === 'dc'
                ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                : 'bg-white text-slate-800 border-slate-200 hover:border-[#1e3a5f]/40 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm sm:text-base font-bold">
                1. DC Analysis
              </span>
              <span
                className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                  primaryMode === 'dc'
                    ? 'bg-[#142944] text-slate-100'
                    : 'bg-slate-100 text-[#1e3a5f]'
                }`}
              >
                f = 0 Hz
              </span>
            </div>
            <p
              className={`mt-0.5 text-xs ${
                primaryMode === 'dc' ? 'text-slate-200' : 'text-slate-500'
              }`}
            >
              DC equivalent circuit, Thévenin bias (<MathFormula formula="VTh, RTh" className={primaryMode === 'dc' ? 'text-white' : 'text-slate-600'} />), and Q-point (<MathFormula formula="VCEQ, ICQ" className={primaryMode === 'dc' ? 'text-white' : 'text-slate-600'} />)
            </p>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={primaryMode === 'ac'}
            onClick={() => setPrimaryMode('ac')}
            className={`px-4 py-3 rounded-xl border-2 text-left transition-colors ${
              primaryMode === 'ac'
                ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                : 'bg-white text-slate-800 border-slate-200 hover:border-[#1e3a5f]/40 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm sm:text-base font-bold">
                2. AC Analysis
              </span>
              <span
                className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                  primaryMode === 'ac'
                    ? 'bg-[#142944] text-slate-100'
                    : 'bg-slate-100 text-[#1e3a5f]'
                }`}
              >
                Small-Signal
              </span>
            </div>
            <p
              className={`mt-0.5 text-xs ${
                primaryMode === 'ac' ? 'text-slate-200' : 'text-slate-500'
              }`}
            >
              Midband AC (<MathFormula formula="Av, Avs, Rin, Rout" className={primaryMode === 'ac' ? 'text-white' : 'text-slate-600'} />) + Low (<MathFormula formula="fL" className={primaryMode === 'ac' ? 'text-white' : 'text-slate-600'} />) &amp; High (<MathFormula formula="fH" className={primaryMode === 'ac' ? 'text-white' : 'text-slate-600'} />) Frequency
            </p>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={primaryMode === 'lab'}
            onClick={() => setPrimaryMode('lab')}
            className={`px-4 py-3 rounded-xl border-2 text-left transition-colors ${
              primaryMode === 'lab'
                ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                : 'bg-white text-slate-800 border-slate-200 hover:border-[#1e3a5f]/40 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm sm:text-base font-bold">
                3. Laboratory Exercise
              </span>
              <span
                className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                  primaryMode === 'lab'
                    ? 'bg-[#142944] text-slate-100'
                    : 'bg-slate-100 text-[#1e3a5f]'
                }`}
              >
                Interactive Lab
              </span>
            </div>
            <p
              className={`mt-0.5 text-xs ${
                primaryMode === 'lab' ? 'text-slate-200' : 'text-slate-500'
              }`}
            >
              Frequency Response (<MathFormula formula="fL, fH, BW" className={primaryMode === 'lab' ? 'text-white' : 'text-slate-600'} />) and Bias Parameters
            </p>
          </button>
        </div>

        {/* Secondary Frequency-Region Sub-Tabs (Shown Only Under 2. AC Analysis) */}
        {primaryMode === 'ac' && (
          <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase text-indigo-700 shrink-0">
              AC Region:
            </span>
            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1"
              role="tablist"
              aria-label="AC Analysis frequency regions"
            >
              {AC_SUB_TABS.map((sub) => {
                const selected = acSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setAcSubTab(sub.id)}
                    className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors text-left ${
                      selected
                        ? 'bg-indigo-100 text-indigo-950 border-indigo-400'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
                    }`}
                  >
                    <span className="hidden md:inline">
                      {formatProseNotation(sub.label, `ac-tab-l-${sub.id}`)}
                    </span>
                    <span className="md:hidden">
                      {formatProseNotation(sub.shortLabel, `ac-tab-s-${sub.id}`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Tab Body */}
      <div
        className={
          primaryMode === 'ac'
            ? 'topic15-ac-analysis px-4 py-3.5 sm:px-5 sm:py-4 space-y-4'
            : primaryMode === 'lab'
            ? 'px-4 py-3 sm:px-5 sm:py-3.5'
            : 'p-5 sm:p-6 space-y-6'
        }
      >
        {/* ==================== TAB 1: DC BIAS & Q-POINT ==================== */}
        {activeTab === 'dc' && (
          <div className="space-y-6">
            {/* 1.1 What is the Q-Point? */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 sm:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#1e3a5f] text-white shrink-0">
                    1.1
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900">
                    What is the Q-Point?
                  </h4>
                </div>
                <div className="inline-flex items-center gap-2 rounded-lg bg-white border border-indigo-200 px-3 py-1.5 text-sm font-semibold text-indigo-950 self-start sm:self-auto">
                  <MathFormula formula="Q = (VCEQ, ICQ)" />
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                The <strong>Quiescent Point (Q-point)</strong>—also called the <em>quiet</em> or <em>no-signal</em> operating point—is the steady Direct Current (DC) operating point of a transistor when <strong>no Alternating Current (AC) input signal</strong> is applied (<MathFormula formula="vi = 0" />). It is written in standard <MathFormula formula="(X, Y)" /> coordinate notation as{' '}
                <MathFormula formula="Q = (VCEQ, ICQ)" />, where{' '}
                <MathFormula formula="VCEQ" /> is the <strong>quiescent collector–emitter voltage</strong> (horizontal X-axis on the DC load-line graph) and{' '}
                <MathFormula formula="ICQ" /> is the <strong>quiescent collector current</strong> (vertical Y-axis on the DC load-line graph), written simply as{' '}
                <MathFormula formula="VCE" /> and <MathFormula formula="IC" /> in the bias steps below.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700">
                <div className="rounded-lg bg-white/90 border border-indigo-100 px-3 py-2 leading-relaxed">
                  <strong className="text-indigo-900">1. Prevents Clipping:</strong> Placing{' '}
                  <MathFormula formula="Q" /> near the middle of the active region (<MathFormula formula="VCEQ ≈ VCC / 2" />) gives maximum symmetrical AC output swing without hitting Cutoff or Saturation.
                </div>
                <div className="rounded-lg bg-white/90 border border-indigo-100 px-3 py-2 leading-relaxed">
                  <strong className="text-indigo-900">2. Sets AC Gain Parameters:</strong> The DC collector current{' '}
                  <MathFormula formula="ICQ" /> directly determines the small-signal Hybrid-π parameters (<MathFormula formula="gm, rπ, ro" />) needed for Midband AC analysis.
                </div>
              </div>
            </div>

            {/* Full-Width 3-Stage Visual Transformation from Basic Circuit -> DC Equivalent (Revealed 1 by 1) */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/35 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs font-mono font-bold text-amber-900 inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-600" />
                  1.2 HOW THE DC EQUIVALENT CIRCUIT IS DERIVED FROM THE BASIC AMPLIFIER (3 STAGES)
                </div>
                <span className="text-[11px] font-mono text-amber-800">
                  Superposition at <MathFormula formula="f = 0 Hz" className="text-amber-900" /> · Stage {revealedDcStages} of 3
                </span>
              </div>

              {/* 3-Stage Progress Strip */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { stage: 1, label: 'Stage A: Basic + DC Rules' },
                  { stage: 2, label: 'Stage B: Raw DC Divider' },
                  { stage: 3, label: 'Stage C: Thévenin Equivalent' },
                ].map((item) => {
                  const isRevealed = revealedDcStages >= item.stage;
                  const isCurrent = revealedDcStages === item.stage;
                  return (
                    <button
                      key={item.stage}
                      type="button"
                      onClick={() => setRevealedDcStages(item.stage)}
                      className={`px-2.5 py-1.5 rounded border text-left text-[11px] font-semibold transition-colors ${
                        isCurrent
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                          : isRevealed
                            ? 'bg-white text-[#102a4c] border-amber-300 hover:bg-amber-50'
                            : 'bg-white/60 text-slate-400 border-slate-200 hover:border-amber-300 hover:text-slate-600'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div
                className={`grid gap-4 items-stretch ${
                  revealedDcStages <= 2
                    ? 'grid-cols-1 lg:grid-cols-2'
                    : 'grid-cols-1 lg:grid-cols-3'
                }`}
              >
                {/* Stage 1 */}
                <div className="rounded-xl bg-white border border-amber-200/80 p-3.5 flex flex-col justify-between space-y-2.5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        Stage A: Basic Circuit + DC Rules
                      </span>
                      <span className="text-[10px] font-mono font-bold text-rose-700">
                        Open Caps
                      </span>
                    </div>
                    <BasicCircuitDcRulesSvg />
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed border-t border-slate-100 pt-2">
                    Set AC source <MathFormula formula="vs = 0" /> (with <MathFormula formula="RS" />) and replace <MathFormula formula="CC1, CC2, CE" /> with <strong>open circuits</strong> (<MathFormula formula="XC = ∞" />). Both <MathFormula formula="vs" /> (with <MathFormula formula="RS" />) and <MathFormula formula="RL" /> disconnect completely.
                  </p>
                </div>

                {/* Component Fate Summary — shown next to Stage A circuit only when Stage A is selected */}
                {revealedDcStages === 1 && (
                  <div className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-mono font-bold text-slate-800 uppercase">
                      What Happens to Each Part at DC (f = 0 Hz)?
                    </div>
                    <div className="flex-1 flex flex-col divide-y divide-slate-200 text-xs">
                      <div className="flex-1 px-3.5 py-2.5 flex items-center justify-between gap-3">
                        <span className="font-mono font-bold text-slate-900 shrink-0">
                          <MathFormula formula="vs, RS" />
                        </span>
                        <span className="text-slate-600 text-right">
                          Zeroed (<MathFormula formula="0 V" />) &amp; isolated by open <MathFormula formula="CC1" />
                        </span>
                      </div>
                      <div className="flex-1 px-3.5 py-2.5 flex items-center justify-between gap-3">
                        <span className="font-mono font-bold text-rose-700 shrink-0">
                          <MathFormula formula="CC1, CC2" className="text-rose-700" />
                        </span>
                        <span className="text-slate-600 text-right">
                          <strong>Open circuits</strong> (<MathFormula formula="XC = ∞" />); disconnect source &amp; <MathFormula formula="RL" />
                        </span>
                      </div>
                      <div className="flex-1 px-3.5 py-2.5 flex items-center justify-between gap-3">
                        <span className="font-mono font-bold text-rose-700 shrink-0">
                          <MathFormula formula="CE" className="text-rose-700" />
                        </span>
                        <span className="text-slate-600 text-right">
                          <strong>Open circuit</strong>; leaves <MathFormula formula="RE" /> active for DC stability
                        </span>
                      </div>
                      <div className="flex-1 px-3.5 py-2.5 flex items-center justify-between gap-3">
                        <span className="font-mono font-bold text-slate-500 shrink-0">
                          <MathFormula formula="RL" className="text-slate-500" />
                        </span>
                        <span className="text-slate-600 text-right">
                          Removed from DC circuit (carries <MathFormula formula="0 mA" /> DC)
                        </span>
                      </div>
                      <div className="flex-1 px-3.5 py-2.5 flex items-center justify-between gap-3 bg-amber-50/40">
                        <span className="font-mono font-bold text-amber-900 shrink-0">
                          <MathFormula formula="R1, R2, +VCC" className="text-amber-900" />
                        </span>
                        <span className="text-slate-700 text-right">
                          Reduced via Thévenin into <MathFormula formula="VTh" /> &amp; <MathFormula formula="RTh" />
                        </span>
                      </div>
                      <div className="flex-1 px-3.5 py-2.5 flex items-center justify-between gap-3 bg-emerald-50/40">
                        <span className="font-mono font-bold text-emerald-900 shrink-0">
                          <MathFormula formula="Q1, RC, RE" className="text-emerald-900" />
                        </span>
                        <span className="text-slate-700 text-right">
                          Remain intact to set Q-point (<MathFormula formula="IC, VCE" />)
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Stage 2 */}
                {revealedDcStages >= 2 && (
                  <div className="rounded-xl bg-white border border-amber-200/80 p-3.5 flex flex-col justify-between space-y-2.5">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          Stage B: Raw DC Divider Circuit
                        </span>
                        <span className="text-[10px] font-mono font-bold text-indigo-700">
                          Thévenin Cut
                        </span>
                      </div>
                      <VoltageDividerDcSvg />
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed border-t border-slate-100 pt-2">
                      Erasing the open branches leaves only <MathFormula formula="+VCC, R1, R2, Q1, RC" />, and <MathFormula formula="RE" />. Make a Thévenin cut just left of the Base (<MathFormula formula="B" />).
                    </p>
                  </div>
                )}

                {/* Stage 3 */}
                {revealedDcStages >= 3 && (
                  <div className="rounded-xl bg-white border border-amber-200/80 p-3.5 flex flex-col justify-between space-y-2.5">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          Stage C: Thévenin DC Equivalent
                        </span>
                        <span className="text-[10px] font-mono font-bold text-emerald-700">
                          KVL Ready
                        </span>
                      </div>
                      <TheveninDcEquivalentSvg />
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed border-t border-slate-100 pt-2">
                      Replace <MathFormula formula="R1, R2, +VCC" /> with <MathFormula formula="VTh" /> and <MathFormula formula="RTh" />. Now write <strong>Loop 1</strong> for <MathFormula formula="IB, IC" /> and <strong>Loop 2</strong> for <MathFormula formula="VCE" />.
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Stage-by-Stage Reveal Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-amber-200/70">
                <div className="flex items-center gap-2">
                  {revealedDcStages > 1 && (
                    <button
                      type="button"
                      onClick={() => setRevealedDcStages((prev) => Math.max(1, prev - 1))}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Hide Stage {revealedDcStages === 3 ? 'C' : 'B'}
                    </button>
                  )}
                  {revealedDcStages > 1 && (
                    <button
                      type="button"
                      onClick={() => setRevealedDcStages(1)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  {revealedDcStages < 3 && (
                    <button
                      type="button"
                      onClick={() => setRevealedDcStages(3)}
                      className="px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      Show All 3 Stages
                    </button>
                  )}
                  {revealedDcStages < 3 ? (
                    <button
                      type="button"
                      onClick={() => setRevealedDcStages((prev) => Math.min(3, prev + 1))}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#1e3a5f] text-white text-xs font-semibold hover:bg-[#162d4b] transition-colors"
                    >
                      {revealedDcStages === 1
                        ? 'Reveal Stage B: Raw DC Divider'
                        : 'Reveal Stage C: Thévenin Equivalent'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-800">
                      All 3 derivation stages revealed
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Complete 4-Step DC Derivation */}
            <div className="space-y-3.5">
              <StepBlock
                number="Step 1"
                title="Derive the DC Equivalent Circuit from the Basic Circuit (Superposition)"
                accent="amber"
              >
                <p>
                  Because the basic amplifier contains both a DC supply (<MathFormula formula="+VCC" />) and an AC source (<MathFormula formula="vs" /> with source resistance <MathFormula formula="RS" />), apply the <strong>Superposition Theorem</strong> for the DC pass (<MathFormula formula="f = 0 Hz" />):
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700">
                  <li>
                    <strong>Rule 1 — Turn Off AC Input:</strong> Set the small-signal input voltage source <MathFormula formula="vs = 0 V" /> (replace with a short to ground).
                  </li>
                  <li>
                    <strong>Rule 2 — Open-Circuit All Capacitors:</strong> Capacitive reactance is <MathFormula formula="XC = 1 / (2πf·C)" />. At <MathFormula formula="f = 0 Hz" />, <MathFormula formula="XC → ∞ Ω" />, so <MathFormula formula="CC1" />, <MathFormula formula="CC2" />, and <MathFormula formula="CE" /> become <strong>open circuits</strong>.
                  </li>
                  <li>
                    <strong>Rule 3 — Erase Disconnected Branches:</strong> Opening <MathFormula formula="CC1" /> isolates the input source <MathFormula formula="vs" /> and <MathFormula formula="RS" />; opening <MathFormula formula="CC2" /> isolates the external load <MathFormula formula="RL" /> (zero DC current flows in <MathFormula formula="RL" />); opening <MathFormula formula="CE" /> removes the bypass path so <MathFormula formula="RE" /> stays fully active in the DC circuit.
                  </li>
                </ul>
                <p className="text-xs text-slate-600 pt-0.5">
                  Result: Only the DC voltage-divider bias circuit (<MathFormula formula="+VCC, R1, R2, RC, RE, Q1" />) remains—shown in <strong>Stage B</strong> above.
                </p>
              </StepBlock>

              <StepBlock number="Step 2" title="Thévenin Reduction of the Base Voltage Divider (Stage B → Stage C)" accent="slate">
                <p>
                  To solve the input loop with a single equation, disconnect the transistor Base (<MathFormula formula="B" />) and replace the <MathFormula formula="R1–R2–VCC" /> divider on the left with its Thévenin voltage <MathFormula formula="VTh" /> and Thévenin resistance <MathFormula formula="RTh" />:
                </p>
                <DerivationBoard
                  heading="Base Bias Thévenin Equivalent (VTh and RTh)"
                  subtitle="Reducing the R1–R2 voltage-divider network looking left from the Base terminal"
                  steps={[
                    {
                      label: 'Open-circuit voltage across R2',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="VTh = VCC · " />
                          <Frac num={<Eq expr="R2" />} den={<Eq expr="R1 + R2" />} />
                        </span>
                      ),
                      supportTitle: 'Voltage-divider rule',
                      supportNote: (
                        <>
                          Series divider across <MathFormula formula="+VCC" /> with Base open.
                        </>
                      ),
                    },
                    {
                      label: 'Equivalent resistance with +VCC grounded',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="RTh = R1 ∥ R2 = " />
                          <Frac num={<Eq expr="R1 · R2" />} den={<Eq expr="R1 + R2" />} />
                        </span>
                      ),
                      supportTitle: 'Thévenin resistance rule',
                      supportEquations: [<Eq key="a" expr="VCC = 0 V   (shorted to ground)" />],
                      supportNote: (
                        <>
                          Grounding <MathFormula formula="+VCC" /> places <MathFormula formula="R1" /> in parallel with <MathFormula formula="R2" />.
                        </>
                      ),
                    },
                  ]}
                  finalLabel="Final Derived Expressions"
                  finalExpression={
                    <>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="VTh = VCC · " />
                          <Frac num={<Eq expr="R2" />} den={<Eq expr="R1 + R2" />} />
                        </span>
                      </EqBox>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="RTh = R1 ∥ R2 = " />
                          <Frac num={<Eq expr="R1 · R2" />} den={<Eq expr="R1 + R2" />} />
                        </span>
                      </EqBox>
                    </>
                  }
                />
              </StepBlock>

              <StepBlock number="Step 3" title="Input Loop Kirchhoff's Voltage Law (KVL) → Derive IB and IC" accent="slate">
                <p>
                  Tracing <strong>Loop 1</strong> in Stage C from <MathFormula formula="VTh" /> through <MathFormula formula="RTh" />, the forward-biased Base-Emitter junction (<MathFormula formula="VBE ≈ 0.7 V" /> for Silicon), and emitter resistor <MathFormula formula="RE" /> to ground:
                </p>
                <DerivationBoard
                  heading="Quiescent Base & Collector Currents (IB and IC)"
                  subtitle="Continuous KVL derivation around the Thévenin base–emitter DC loop"
                  steps={[
                    {
                      label: 'Write KVL around Loop 1',
                      equation: <Eq expr="VTh − IB·RTh − VBE − IE·RE = 0" />,
                      supportTitle: 'Base–emitter DC loop',
                      supportNote: (
                        <>
                          Forward-biased Silicon BJT junction drop is <MathFormula formula="VBE ≈ 0.7 V" />.
                        </>
                      ),
                    },
                    {
                      label: 'Substitute emitter current IE',
                      equation: <Eq expr="VTh − IB·RTh − VBE − (β + 1)·IB·RE = 0" />,
                      supportTitle: 'DC transistor current relation',
                      supportEquations: [
                        <Eq key="a" expr="IE = IB + IC = (β + 1)·IB" />,
                      ],
                    },
                    {
                      label: 'Solve for quiescent base current IB',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="IB = " />
                          <Frac num={<Eq expr="VTh − VBE" />} den={<Eq expr="RTh + (β + 1)·RE" />} />
                        </span>
                      ),
                    },
                    {
                      label: 'Multiply by β to obtain IC',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="IC = " />
                          <Frac num={<Eq expr="β·(VTh − VBE)" />} den={<Eq expr="RTh + (β + 1)·RE" />} />
                        </span>
                      ),
                      supportTitle: 'Active-region collector current',
                      supportEquations: [<Eq key="a" expr="IC = β·IB" />],
                    },
                    {
                      label: 'Apply stiff-divider approximation',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="IC ≈ " />
                          <Frac num={<Eq expr="β" />} den={<Eq expr="β + 1" />} />
                          <Eq expr=" · " />
                          <Frac num={<Eq expr="VTh − VBE" />} den={<Eq expr="RE" />} />
                          <Eq expr=" ≈ " />
                          <Frac num={<Eq expr="VTh − VBE" />} den={<Eq expr="RE" />} />
                        </span>
                      ),
                      supportTitle: 'Stiff voltage-divider condition',
                      supportEquations: [
                        <Eq key="a" expr="(β + 1)·RE ≫ RTh" />,
                        <span key="b" className="inline-flex items-center">
                          <Frac compact num={<Eq expr="β" />} den={<Eq expr="β + 1" />} />
                          <Eq expr=" ≈ 1   (for β ≫ 1)" />
                        </span>,
                      ],
                    },
                  ]}
                  finalLabel="Final Derived Expressions"
                  finalExpression={
                    <>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="IC = " />
                          <Frac num={<Eq expr="β·(VTh − VBE)" />} den={<Eq expr="RTh + (β + 1)·RE" />} />
                        </span>
                      </EqBox>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="IC ≈ " />
                          <Frac num={<Eq expr="VTh − VBE" />} den={<Eq expr="RE" />} />
                        </span>
                      </EqBox>
                    </>
                  }
                  physicalInterpretation={
                    <p>
                      <strong>Why Voltage-Divider Bias Is Preferred:</strong> Because <MathFormula formula="β" /> cancels out completely when <MathFormula formula="RTh ≤ 0.1·β·RE" /> (a stiff divider), <MathFormula formula="IC" /> stays rock-steady even if temperature changes or the transistor is replaced.
                    </p>
                  }
                />
              </StepBlock>

              <StepBlock number="Step 4" title="Output Loop KVL → Derive Collector-Emitter Voltage (VCE)" accent="slate">
                <p>
                  Tracing <strong>Loop 2</strong> in Stage C from <MathFormula formula="+VCC" /> down through <MathFormula formula="RC" />, across Collector–Emitter (<MathFormula formula="VCE" />), and through <MathFormula formula="RE" /> to ground:
                </p>
                <DerivationBoard
                  heading="Quiescent Collector–Emitter Voltage (VCE)"
                  subtitle="Continuous KVL derivation around the collector–emitter DC output loop"
                  steps={[
                    {
                      label: 'Write KVL around Loop 2',
                      equation: <Eq expr="VCC − IC·RC − VCE − IE·RE = 0" />,
                      supportTitle: 'Collector–emitter DC loop',
                      supportNote: 'Sum of DC voltage drops from +VCC to ground.',
                    },
                    {
                      label: 'Substitute IE ≈ IC for large β',
                      equation: <Eq expr="VCC − IC·RC − VCE − IC·RE = 0" />,
                      supportTitle: 'High-β approximation',
                      supportEquations: [<Eq key="a" expr="IE ≈ IC   (β ≫ 1)" />],
                    },
                    {
                      label: 'Solve for VCE',
                      equation: <Eq expr="VCE ≈ VCC − IC·(RC + RE)" />,
                    },
                  ]}
                  finalExpression={
                    <EqBox variant="final">
                      <Eq expr="VCE ≈ VCC − IC·(RC + RE)" />
                    </EqBox>
                  }
                  physicalInterpretation={
                    <p>
                      <strong>Active-Region Verification:</strong> Confirm <MathFormula formula="VCE > VCE(sat) ≈ 0.2 V" /> (ideally near <MathFormula formula="VCC / 2" />) so both positive and negative AC swings stay unclipped.
                    </p>
                  }
                />
              </StepBlock>

              {/* Q-Point Result Summary combining Step 3 (IC) and Step 4 (VCE) */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-[11px] font-mono font-bold text-emerald-800 uppercase">
                    Result · DC Operating Point (Q-Point)
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Combining the quiescent collector–emitter voltage <MathFormula formula="VCEQ" /> (Step 4) and the quiescent collector current <MathFormula formula="ICQ" /> (Step 3) defines the DC operating point <MathFormula formula="Q = (VCEQ, ICQ)" />—for example, <MathFormula formula="Q = (4.6 V, 1.3 mA)" /> for the lab defaults on the <MathFormula formula="IC" /> vs. <MathFormula formula="VCE" /> DC load line.
                  </p>
                </div>
                <div className="rounded-lg bg-white border border-emerald-300 px-3.5 py-2 text-sm sm:text-base font-bold text-emerald-950 shrink-0 self-start sm:self-center">
                  <MathFormula formula="Q = (VCEQ, ICQ)" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: MIDBAND AC ANALYSIS ==================== */}
        {activeTab === 'midband' && (
          <div className="space-y-3">
            {/* Step 1: General AC Equivalent Circuit */}
            <StepBlock number="Step 1" title="General AC Equivalent Circuit (Midband Region)" accent="indigo" compact>
              <p>
                In midband AC analysis, we find how the amplifier enlarges a small AC input signal (<MathFormula formula="vs" />) to produce an amplified AC output voltage (<MathFormula formula="vo" />). We begin with the <strong>general case</strong>—keeping both the signal source resistance (<MathFormula formula="RS" />) and the unbypassed emitter resistance (<MathFormula formula="RE" />)—and later obtain all textbook simplified formulas as special cases.
              </p>

              <div className="rounded-lg bg-white border border-slate-200 px-3 py-2.5 sm:px-3.5 sm:py-3 shadow-xs space-y-2">
                <div className="text-xs font-mono font-bold text-[#102a4c] uppercase">
                  How the General Midband AC Equivalent Circuit Is Derived (Step by Step)
                </div>
                <MidbandCircuitDerivationSvg
                  stage={midbandDerivationStage}
                  onStageChange={setMidbandDerivationStage}
                />
              </div>

              {midbandDerivationStage === 3 && (
                <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-1.5">
                  <div className="font-semibold text-slate-900">
                    Component &amp; Symbol Definitions:
                  </div>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>
                      <MathFormula formula="vs" /> = AC signal voltage from the input source; <MathFormula formula="RS" /> = internal series resistance of the signal source.
                    </li>
                    <li>
                      <MathFormula formula="RB = R1 ∥ R2" /> = equivalent AC bias network resistance connected from Base to AC ground.
                    </li>
                    <li>
                      <MathFormula formula="vi" /> = AC input voltage actually appearing at the amplifier input terminals (Base to AC ground).
                    </li>
                    <li>
                      <MathFormula formula="rπ = β / gm" /> = small-signal base–emitter resistance of the BJT; <MathFormula formula="vπ" /> = AC voltage across <MathFormula formula="rπ" />; <MathFormula formula="ib = vπ / rπ" /> = AC base current.
                    </li>
                    <li>
                      <MathFormula formula="gm = ICQ / VT" /> = transistor transconductance (where <MathFormula formula="ICQ" /> is DC collector current and <MathFormula formula="VT ≈ 25 mV" /> is thermal voltage); <MathFormula formula="gm·vπ = β·ib" /> = controlled AC collector current.
                    </li>
                    <li>
                      <MathFormula formula="RE" /> = effective AC emitter resistance (<MathFormula formula="ve" /> across <MathFormula formula="RE" />, <MathFormula formula="ie = (β + 1)·ib" />); <MathFormula formula="R'C = RC ∥ RL" /> = effective AC collector load; <MathFormula formula="ic" /> = AC collector current; <MathFormula formula="vo" /> = AC output voltage across <MathFormula formula="RL" />.
                    </li>
                    <li>
                      <MathFormula formula="ii = iB + ib" /> = total AC input current (splitting into bias current <MathFormula formula="iB" /> and base current <MathFormula formula="ib" />); <MathFormula formula="Rib" /> = base input resistance; <MathFormula formula="Rin = RB ∥ Rib" /> = total amplifier input resistance; <MathFormula formula="Rout" /> = output resistance looking back from the load.
                    </li>
                    <li>
                      <MathFormula formula="Av = vo / vi" /> = midband stage voltage gain; <MathFormula formula="Avs = vo / vs" /> = overall voltage gain; <MathFormula formula="vx, ix" /> = output AC test voltage and test current used to find <MathFormula formula="Rout" />.
                    </li>
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <div className="rounded-md bg-slate-50 border border-slate-200 px-3.5 py-2.5">
                  <strong className="text-slate-900">Assumption (<MathFormula formula="ro" /> Neglected):</strong> In this introductory derivation, the BJT&apos;s internal Early output resistance <MathFormula formula="ro" /> (typically <MathFormula formula="50 kΩ" />–<MathFormula formula="100 kΩ" />) is neglected because <MathFormula formula="ro ≫ RC" />, keeping the equations simple and accurate for standard BJT amplifiers.
                </div>
                <div className="rounded-md bg-amber-50/70 border border-amber-200 px-3.5 py-2.5">
                  <strong className="text-amber-950">Physical <MathFormula formula="RE" className="text-amber-950" /> vs. AC <MathFormula formula="RE" className="text-amber-950" />:</strong> Later, when we write <MathFormula formula="RE = 0" /> in AC analysis, it means the emitter is <strong>AC-grounded by a bypass capacitor <MathFormula formula="CE" /></strong> at midband. The physical resistor <MathFormula formula="RE" /> always remains in the DC bias circuit to stabilize the Q-point.
                </div>
              </div>
            </StepBlock>

            {/* Step 2: Input Resistance Derivation */}
            <StepBlock number="Step 2" title="Input Resistance Derivation (Rib and Rin)" accent="indigo" compact>
              <p>
                <strong>Meaning of Input Resistance:</strong> Input resistance measures how much opposition the amplifier presents to the AC input signal. Notice that we carefully distinguish two resistances at the input: the resistance looking directly into the transistor&apos;s Base (<MathFormula formula="Rib" />) and the total amplifier input resistance (<MathFormula formula="Rin" />) including the bias network <MathFormula formula="RB" />.
              </p>

              <div className="rounded-lg bg-white border border-indigo-200/80 p-2.5 shadow-xs">
                <GeneralInputResistanceSvg />
              </div>

              <DerivationBoard
                heading="Base Input Resistance (Rib)"
                subtitle="Starting from the definition of input resistance looking into the Base terminal"
                steps={[
                  {
                    label: 'Definition',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rib = " />
                        <Frac num={<Eq expr="vi" />} den={<Eq expr="ib" />} />
                      </span>
                    ),
                    supportTitle: 'Base input resistance',
                    supportNote: 'Ratio of AC input voltage to base current.',
                  },
                  {
                    label: 'Apply KVL',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rib = " />
                        <Frac num={<Eq expr="vπ + ve" />} den={<Eq expr="ib" />} />
                      </span>
                    ),
                    supportTitle: 'KVL – Input loop',
                    supportEquations: [<Eq key="a" expr="vi = vπ + ve" />],
                    supportNote: 'Sum of voltage drops in the input loop.',
                  },
                  {
                    label: 'Substitute voltages',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rib = " />
                        <Frac num={<Eq expr="ib·rπ + ie·RE" />} den={<Eq expr="ib" />} />
                      </span>
                    ),
                    supportTitle: 'Voltage relationships',
                    supportEquations: [
                      <Eq key="a" expr="vπ = ib·rπ" />,
                      <Eq key="b" expr="ve = ie·RE" />,
                    ],
                  },
                  {
                    label: 'Substitute emitter current',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rib = " />
                        <Frac num={<Eq expr="ib·rπ + (β + 1)·ib·RE" />} den={<Eq expr="ib" />} />
                      </span>
                    ),
                    supportTitle: 'KCL – Emitter',
                    supportEquations: [
                      <Eq key="a" expr="ie = ib + ic" />,
                      <Eq key="b" expr="ic = β·ib" />,
                      <Eq key="c" expr="ie = (β + 1)·ib" />,
                    ],
                  },
                  {
                    label: 'Factor and simplify',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rib = " />
                        <Frac num={<Eq expr="ib·[ rπ + (β + 1)·RE ]" />} den={<Eq expr="ib" />} />
                      </span>
                    ),
                    supportTitle: 'Algebraic cancellation',
                    supportNote: 'Factor and cancel base current ib.',
                  },
                ]}
                finalExpression={
                  <EqBox variant="final">
                    <Eq expr="Rib = rπ + (β + 1)·RE" />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    Because the emitter resistor <MathFormula formula="RE" /> carries both base and collector currents (<MathFormula formula="ie = (β + 1)·ib" />), the voltage drop across <MathFormula formula="RE" /> is <MathFormula formula="(β + 1)" /> times larger than if only <MathFormula formula="ib" /> flowed through it. Therefore, looking into the Base terminal, <MathFormula formula="RE" /> appears magnified by the factor <MathFormula formula="(β + 1)" />.
                  </p>
                }
              />

              <DerivationBoard
                heading="Total Amplifier Input Resistance (Rin)"
                subtitle="Combining bias network RB in parallel with base input resistance Rib"
                steps={[
                  {
                    label: 'Definition',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rin = " />
                        <Frac num={<Eq expr="vi" />} den={<Eq expr="ii" />} />
                      </span>
                    ),
                    supportTitle: 'Total amplifier input resistance',
                    supportNote: 'Ratio of input voltage to total input current.',
                  },
                  {
                    label: 'Apply KCL at input node',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rin = " />
                        <Frac num={<Eq expr="vi" />} den={<Eq expr="iB + ib" />} />
                      </span>
                    ),
                    supportTitle: 'KCL – Input node',
                    supportEquations: [<Eq key="a" expr="ii = iB + ib" />],
                    supportNote: 'Input current splits between bias network and base.',
                  },
                  {
                    label: 'Substitute branch currents',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rin = " />
                        <Frac
                          num={<Eq expr="vi" />}
                          den={
                            <span className="inline-flex items-center">
                              <Frac compact num={<Eq expr="vi" />} den={<Eq expr="RB" />} />
                              <Eq expr=" + " />
                              <Frac compact num={<Eq expr="vi" />} den={<Eq expr="Rib" />} />
                            </span>
                          }
                        />
                      </span>
                    ),
                    supportTitle: "Ohm's law – Input branches",
                    supportEquations: [
                      <span key="a" className="inline-flex items-center">
                        <Eq expr="iB = " />
                        <Frac compact num={<Eq expr="vi" />} den={<Eq expr="RB" />} />
                      </span>,
                      <span key="b" className="inline-flex items-center">
                        <Eq expr="ib = " />
                        <Frac compact num={<Eq expr="vi" />} den={<Eq expr="Rib" />} />
                      </span>,
                    ],
                  },
                  {
                    label: 'Cancel input voltage vi',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rin = " />
                        <Frac
                          num={<Eq expr="1" />}
                          den={
                            <span className="inline-flex items-center">
                              <Frac compact num={<Eq expr="1" />} den={<Eq expr="RB" />} />
                              <Eq expr=" + " />
                              <Frac compact num={<Eq expr="1" />} den={<Eq expr="Rib" />} />
                            </span>
                          }
                        />
                      </span>
                    ),
                    supportTitle: 'Algebraic simplification',
                    supportNote: 'Divide numerator and denominator by vi.',
                  },
                  {
                    label: 'Write in parallel form',
                    equation: <Eq expr="Rin = RB ∥ Rib" />,
                    supportTitle: 'Parallel resistance identity',
                    supportEquations: [<Eq key="a" expr="RB = R1 ∥ R2" />],
                    supportNote: 'Bias resistance and base input resistance are in parallel.',
                  },
                ]}
                finalExpression={
                  <EqBox variant="final">
                    <Eq expr="Rin = RB ∥ Rib = R1 ∥ R2 ∥ [ rπ + (β + 1)·RE ]" />
                  </EqBox>
                }
                physicalInterpretation={
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm leading-relaxed">
                    <div className="rounded-md bg-indigo-50/60 border border-indigo-200 px-3.5 py-2.5">
                      <strong className="text-indigo-950">Base Input Resistance (<MathFormula formula="Rib" className="text-indigo-950" />):</strong> Resistance looking <em>only into the BJT Base</em> (excluding <MathFormula formula="R1, R2" />).
                    </div>
                    <div className="rounded-md bg-slate-50 border border-slate-200 px-3.5 py-2.5">
                      <strong className="text-slate-900">Total Input Resistance (<MathFormula formula="Rin" className="text-slate-900" />):</strong> Resistance seen by the signal source at the amplifier input. Because <MathFormula formula="RB" /> shunts <MathFormula formula="Rib" /> in parallel, <MathFormula formula="Rin" /> is always smaller than both <MathFormula formula="RB" /> and <MathFormula formula="Rib" />.
                    </div>
                  </div>
                }
              />
            </StepBlock>

            {/* Step 3: Output Resistance */}
            <StepBlock number="Step 3" title="Output Resistance (Rout) — Test-Source Method" accent="indigo" compact>
              <p>
                <strong>Meaning of Output Resistance:</strong> Output resistance (<MathFormula formula="Rout" />) is the Thévenin resistance seen looking back into the amplifier&apos;s output terminals (Collector to AC ground) with the external load <MathFormula formula="RL" /> disconnected.
              </p>

              <div className="rounded-lg bg-white border border-indigo-200/80 p-2.5 shadow-xs">
                <OutputResistanceSvg />
              </div>

              <DerivationBoard
                heading="Output Resistance (Rout)"
                subtitle="Applying a test voltage vx with RL removed and independent source vs = 0 V"
                steps={[
                  {
                    label: 'Test-source definition',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rout = " />
                        <Frac num={<Eq expr="vx" />} den={<Eq expr="ix" />} />
                      </span>
                    ),
                    supportTitle: 'Thévenin output test',
                    supportNote: 'Remove RL, set vs = 0 V, apply test source vx.',
                  },
                  {
                    label: 'Apply KCL at Collector node',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rout = " />
                        <Frac num={<Eq expr="vx" />} den={<Eq expr="iRC + ic" />} />
                      </span>
                    ),
                    supportTitle: 'KCL – Collector node',
                    supportEquations: [<Eq key="a" expr="ix = iRC + ic" />],
                    supportNote: 'Test current splits between RC and dependent source.',
                  },
                  {
                    label: 'Substitute branch currents',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rout = " />
                        <Frac
                          num={<Eq expr="vx" />}
                          den={
                            <span className="inline-flex items-center">
                              <Frac compact num={<Eq expr="vx" />} den={<Eq expr="RC" />} />
                              <Eq expr=" + gm·vπ" />
                            </span>
                          }
                        />
                      </span>
                    ),
                    supportTitle: 'Branch current relations',
                    supportEquations: [
                      <span key="a" className="inline-flex items-center">
                        <Eq expr="iRC = " />
                        <Frac compact num={<Eq expr="vx" />} den={<Eq expr="RC" />} />
                      </span>,
                      <Eq key="b" expr="ic = gm·vπ" />,
                    ],
                  },
                  {
                    label: 'Apply zero-input condition',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Rout = " />
                        <Frac
                          num={<Eq expr="vx" />}
                          den={
                            <span className="inline-flex items-center">
                              <Frac compact num={<Eq expr="vx" />} den={<Eq expr="RC" />} />
                              <Eq expr=" + 0" />
                            </span>
                          }
                        />
                      </span>
                    ),
                    supportTitle: 'Dependent source turns off',
                    supportEquations: [
                      <Eq key="a" expr="vs = 0 V   ⇒   ib = 0 A" />,
                      <Eq key="b" expr="vπ = ib·rπ = 0 V" />,
                      <Eq key="c" expr="gm·vπ = 0 A   (open)" />,
                    ],
                  },
                  {
                    label: 'Simplify fraction',
                    equation: <Eq expr="Rout = RC" />,
                    supportTitle: 'Algebraic simplification',
                    supportNote: 'Cancel test voltage vx from ratio.',
                  },
                ]}
                finalExpression={
                  <EqBox variant="final">
                    <Eq expr="Rout ≈ RC   (neglecting ro)" />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    With <MathFormula formula="vs = 0 V" /> and <MathFormula formula="ro" /> neglected, there is no feedback path from Collector back to the Base–Emitter loop, so the dependent source acts as an open circuit and all test current flows solely through <MathFormula formula="RC" />. Even when finite <MathFormula formula="ro" /> (<MathFormula formula="50 kΩ" />–<MathFormula formula="100 kΩ" />) is considered, <MathFormula formula="ro ≫ RC" />, so <MathFormula formula="Rout ≈ RC" /> holds accurately across the general case and all simplified cases.
                  </p>
                }
              />
            </StepBlock>

            {/* Step 4: Overall Voltage Gain */}
            <StepBlock number="Step 4" title="Overall Voltage Gain (Avs = vo / vs)" accent="emerald" compact>
              <p>
                While <MathFormula formula="Av" /> measures gain from the amplifier&apos;s own input terminal (<MathFormula formula="vi" />) to the output (<MathFormula formula="vo" />), in practice we care about how much the amplifier magnifies the original signal source voltage (<MathFormula formula="vs" />). This is the <strong>overall voltage gain</strong> <MathFormula formula="Avs" />.
              </p>

              <DerivationBoard
                heading="Overall Voltage Gain (Avs)"
                subtitle="Applying the chain rule from input source vs to output vo"
                steps={[
                  {
                    label: 'Definition',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Avs = " />
                        <Frac num={<Eq expr="vo" />} den={<Eq expr="vs" />} />
                      </span>
                    ),
                    supportTitle: 'Overall voltage gain',
                    supportNote: 'Ratio of output voltage to source voltage.',
                  },
                  {
                    label: 'Apply chain rule',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Avs = (" />
                        <Frac num={<Eq expr="vo" />} den={<Eq expr="vi" />} />
                        <Eq expr=") · (" />
                        <Frac num={<Eq expr="vi" />} den={<Eq expr="vs" />} />
                        <Eq expr=")" />
                      </span>
                    ),
                    supportTitle: 'Chain-rule separation',
                    supportNote: 'Separate stage amplification from input attenuation.',
                  },
                  {
                    label: 'Substitute stage voltage gain Av',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Avs = Av · (" />
                        <Frac num={<Eq expr="vi" />} den={<Eq expr="vs" />} />
                        <Eq expr=")" />
                      </span>
                    ),
                    supportTitle: 'Stage gain (Step 5A)',
                    supportEquations: [
                      <span key="a" className="inline-flex items-center">
                        <Eq expr="Av = " />
                        <Frac compact num={<Eq expr="vo" />} den={<Eq expr="vi" />} />
                      </span>,
                    ],
                  },
                  {
                    label: 'Substitute input transfer ratio vi / vs',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Avs = Av · " />
                        <Frac num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                      </span>
                    ),
                    supportTitle: 'Input divider (Step 5B)',
                    supportEquations: [
                      <span key="a" className="inline-flex items-center">
                        <Frac compact num={<Eq expr="vi" />} den={<Eq expr="vs" />} />
                        <Eq expr=" = " />
                        <Frac compact num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                      </span>,
                    ],
                    supportNote: 'Source loading factor scales stage gain.',
                  },
                ]}
                finalExpression={
                  <EqBox variant="final">
                    <span className="inline-flex items-center">
                      <Eq expr="Avs = Av · " />
                      <Frac num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                    </span>
                  </EqBox>
                }
                physicalInterpretation={
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm leading-relaxed">
                    <div className="rounded-md bg-emerald-50/60 border border-emerald-200 px-3.5 py-2.5">
                      <strong className="text-emerald-950">Amplifier (Stage) Gain (<MathFormula formula="Av = vo / vi" className="text-emerald-950" />):</strong> Ratio of output voltage to the voltage <em>at the amplifier input (Base)</em>. It does <strong>not</strong> depend on <MathFormula formula="RS" /> or <MathFormula formula="RB" />.
                    </div>
                    <div className="rounded-md bg-slate-50 border border-slate-200 px-3.5 py-2.5">
                      <strong className="text-slate-900">Overall Gain (<MathFormula formula="Avs = vo / vs" className="text-slate-900" />):</strong> Ratio of output voltage to the <em>original source voltage</em>. Because of input loading across <MathFormula formula="RS" />, <MathFormula formula="|Avs| ≤ |Av|" /> always holds.
                    </div>
                  </div>
                }
              />
            </StepBlock>

            {/* Step 5: Midband Stage Voltage Gain (Av) & Input Voltage Calculation (vi) */}
            <StepBlock
              number="Step 5"
              title="Midband Stage Voltage Gain (Av = vo / vi) & Input Voltage (vi)"
              accent="emerald"
              compact
            >
              <p>
                To evaluate the chain-rule expression from Step 4 (<MathFormula formula="Avs = Av · (vi / vs)" />), we derive its two building blocks below—<strong>Part 5A</strong> for the stage voltage gain (<MathFormula formula="Av" />) and <strong>Part 5B</strong> for the input divider ratio (<MathFormula formula="vi / vs" />)—and then combine them into the final overall gain.
              </p>

              {/* Part 5A: Midband Stage Voltage Gain */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/25 p-3 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-700 text-white text-[11px] font-mono font-bold">
                    5A
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
                    Midband Stage Voltage Gain (<MathFormula formula="Av = vo / vi" />)
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <strong>Meaning of Amplifier (Stage) Voltage Gain:</strong> The stage voltage gain <MathFormula formula="Av" /> measures how much the amplifier itself magnifies the AC voltage actually present at its input terminals (<MathFormula formula="vi" />) to produce the output voltage (<MathFormula formula="vo" />).
                </p>

                <div className="rounded-lg bg-white border border-emerald-200/80 p-2.5 shadow-xs">
                  <MidbandGainCircuitSvg />
                </div>

                <DerivationBoard
                  heading="5A. Midband Stage Voltage Gain (Av)"
                  subtitle="Starting from the stage voltage gain definition (ro neglected)"
                steps={[
                  {
                    label: 'Definition',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Av = " />
                        <Frac num={<Eq expr="vo" />} den={<Eq expr="vi" />} />
                      </span>
                    ),
                    supportTitle: 'Stage voltage gain',
                    supportNote: 'Ratio of AC output voltage to input voltage.',
                  },
                  {
                    label: 'Substitute output voltage vo',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Av = " />
                        <Frac num={<Eq expr="−ic · R'C" />} den={<Eq expr="vi" />} />
                      </span>
                    ),
                    supportTitle: "Output Ohm's law",
                    supportEquations: [
                      <Eq key="a" expr="vo = −ic · R'C" />,
                      <span key="b" className="inline-flex items-center gap-1.5">
                        <span className="text-xs sm:text-[13px] font-sans text-slate-500">where</span>
                        <Eq expr="R'C = RC ∥ RL" />
                      </span>,
                    ],
                    supportNote: 'Upward collector current produces 180° output phase inversion.',
                  },
                  {
                    label: 'Substitute input voltage vi',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Av = " />
                        <Frac num={<Eq expr="−ic · R'C" />} den={<Eq expr="ib · [ rπ + (β + 1)·RE ]" />} />
                      </span>
                    ),
                    supportTitle: 'Input-loop voltage (from Step 2)',
                    supportEquations: [
                      <Eq key="a" expr="vi = ib · Rib" />,
                      <Eq key="b" expr="vi = ib · [ rπ + (β + 1)·RE ]" />,
                    ],
                  },
                  {
                    label: 'Substitute collector current ic',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Av = " />
                        <Frac num={<Eq expr="−β·ib · R'C" />} den={<Eq expr="ib · [ rπ + (β + 1)·RE ]" />} />
                      </span>
                    ),
                    supportTitle: 'BJT current gain relation',
                    supportEquations: [<Eq key="a" expr="ic = β·ib" />],
                    supportNote: 'Controlled collector current expressed in terms of base current.',
                  },
                  {
                    label: 'Cancel base current ib (exact β-form)',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Av = −" />
                        <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ + (β + 1)·RE" />} />
                      </span>
                    ),
                  },
                  {
                    label: 'Divide numerator and denominator by rπ',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Av = −" />
                        <Frac
                          num={
                            <span className="inline-flex items-center">
                              <Eq expr="(" />
                              <Frac compact num={<Eq expr="β" />} den={<Eq expr="rπ" />} />
                              <Eq expr=")·R'C" />
                            </span>
                          }
                          den={
                            <span className="inline-flex items-center">
                              <Eq expr="1 + (" />
                              <Frac compact num={<Eq expr="β + 1" />} den={<Eq expr="rπ" />} />
                              <Eq expr=")·RE" />
                            </span>
                          }
                        />
                      </span>
                    ),
                  },
                  {
                    label: 'Substitute transconductance gm',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="Av = −" />
                        <Frac
                          num={<Eq expr="gm·R'C" />}
                          den={
                            <span className="inline-flex items-center">
                              <Eq expr="1 + (" />
                              <Frac compact num={<Eq expr="β + 1" />} den={<Eq expr="β" />} />
                              <Eq expr=")·gm·RE" />
                            </span>
                          }
                        />
                      </span>
                    ),
                    supportTitle: 'Hybrid-π gm identity',
                    supportEquations: [
                      <span key="a" className="inline-flex items-center">
                        <Eq expr="gm = " />
                        <Frac compact num={<Eq expr="β" />} den={<Eq expr="rπ" />} />
                        <Eq expr="   ⇒   " />
                        <Frac compact num={<Eq expr="1" />} den={<Eq expr="rπ" />} />
                        <Eq expr=" = " />
                        <Frac compact num={<Eq expr="gm" />} den={<Eq expr="β" />} />
                      </span>,
                      <span key="b" className="inline-flex items-center">
                        <Frac compact num={<Eq expr="β + 1" />} den={<Eq expr="β" />} />
                        <Eq expr=" ≈ 1   (for β ≫ 1)" />
                      </span>,
                    ],
                  },
                ]}
                finalLabel="Final Derived Expressions"
                finalExpression={
                  <>
                    <EqBox variant="final">
                      <span className="inline-flex items-center">
                        <Eq expr="Av = −" />
                        <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ + (β + 1)·RE" />} />
                      </span>
                    </EqBox>
                    <EqBox variant="final">
                      <span className="inline-flex items-center">
                        <Eq expr="Av ≈ −" />
                        <Frac num={<Eq expr="gm·R'C" />} den={<Eq expr="1 + gm·RE" />} />
                      </span>
                    </EqBox>
                  </>
                }
                physicalInterpretation={
                  <p>
                    <strong>180° Phase Reversal:</strong> The negative sign shows that <MathFormula formula="vo" /> is inverted relative to <MathFormula formula="vi" />. During the positive half-cycle of <MathFormula formula="vi" />, collector current <MathFormula formula="iC" /> rises, increasing the drop <MathFormula formula="iC·RC" /> across <MathFormula formula="RC" />; because <MathFormula formula="vC = VCC − iC·RC" />, the output voltage <MathFormula formula="vo" /> swings negative. Meanwhile, the <MathFormula formula="(β + 1)·RE" /> term in the denominator (emitter degeneration) reduces gain magnitude but makes the gain much less sensitive to variations in <MathFormula formula="β" />.
                  </p>
                }
                />
              </div>

              {/* Part 5B: Input Voltage Calculation */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/25 p-3 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-sky-700 text-white text-[11px] font-mono font-bold">
                    5B
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
                    Input Voltage Calculation (<MathFormula formula="vi" />) &amp; Transfer Ratio (<MathFormula formula="vi / vs" />)
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  A real signal generator is not ideal—it has an internal source resistance <MathFormula formula="RS" /> in series with the source voltage <MathFormula formula="vs" />. Looking from the source, the entire amplifier input behaves like a single equivalent resistance <MathFormula formula="Rin" /> connected to AC ground.
                </p>

                <div className="rounded-lg bg-white border border-sky-200/80 p-2.5 shadow-xs">
                  <InputVoltageDividerSvg />
                </div>

                <DerivationBoard
                  heading="5B. Amplifier Input Voltage (vi)"
                  subtitle="Applying Ohm's law and the voltage-divider principle at the input loop"
                steps={[
                  {
                    label: "Apply Ohm's law",
                    equation: <Eq expr="vi = ii · Rin" />,
                    supportTitle: 'Equivalent input load',
                    supportNote: 'Amplifier input acts as equivalent resistance Rin.',
                  },
                  {
                    label: 'Substitute loop current',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="vi = (" />
                        <Frac num={<Eq expr="vs" />} den={<Eq expr="RS + Rin" />} />
                        <Eq expr=") · Rin" />
                      </span>
                    ),
                    supportTitle: 'KVL – Source loop',
                    supportEquations: [
                      <Eq key="a" expr="vs = ii·RS + ii·Rin" />,
                      <span key="b" className="inline-flex items-center">
                        <Eq expr="ii = " />
                        <Frac compact num={<Eq expr="vs" />} den={<Eq expr="RS + Rin" />} />
                      </span>,
                    ],
                  },
                  {
                    label: 'Rearrange into voltage divider',
                    equation: (
                      <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                        <Eq expr="vi = vs · " />
                        <Frac num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                      </span>
                    ),
                    supportTitle: 'Input transfer ratio',
                    supportEquations: [
                      <span key="a" className="inline-flex items-center">
                        <Frac compact num={<Eq expr="vi" />} den={<Eq expr="vs" />} />
                        <Eq expr=" = " />
                        <Frac compact num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                      </span>,
                    ],
                    supportNote: 'Finite source resistance RS attenuates input voltage vi.',
                  },
                ]}
                finalExpression={
                  <EqBox variant="final">
                    <span className="inline-flex items-center">
                      <Eq expr="vi = vs · " />
                      <Frac num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                    </span>
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    Part of the source voltage drops across <MathFormula formula="RS" /> before reaching the amplifier, so <MathFormula formula="vi < vs" /> whenever <MathFormula formula="RS > 0" />. This signal loss is called the <strong>input loading effect</strong>. To transfer nearly all of the input signal (<MathFormula formula="vi ≈ vs" />), we design the amplifier so that <MathFormula formula="Rin ≫ RS" />.
                  </p>
                }
                />
              </div>

              {/* Final Combined Overall Voltage Gain Result (Step 4 + Parts 5A & 5B) */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 space-y-2">
                <div className="text-xs font-mono font-bold text-[#102a4c] uppercase">
                  Combining Step 4 with Parts 5A &amp; 5B — Final Derived Expression (Overall Gain)
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Substituting <MathFormula formula="Av" /> (Part 5A) and <MathFormula formula="vi / vs = Rin / (RS + Rin)" /> (Part 5B) into the chain-rule relation from Step 4 yields the complete overall voltage gain:
                </p>
                <div className="w-full overflow-x-auto py-1">
                  <div className="w-fit mx-auto px-1">
                    <EqBox variant="final">
                      <span className="inline-flex items-center">
                        <Eq expr="Avs = Av · " />
                        <Frac num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                        <Eq expr=" = −" />
                        <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ + (β + 1)·RE" />} />
                        <Eq expr=" · " />
                        <Frac num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                      </span>
                    </EqBox>
                  </div>
                </div>
              </div>
            </StepBlock>

            {/* ==================== SEPARATE SECTION: SIMPLIFIED CASES ==================== */}
            <div className="rounded-xl border-2 border-[#1e3a5f]/25 bg-slate-50/70 px-3.5 py-3 sm:px-4 sm:py-3.5 space-y-3">
              <div className="border-b border-slate-200 pb-2">
                <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#102a4c] text-white mb-1">
                  Special Cases from the General Model
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#102a4c]">
                  Simplified Cases
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                  Every standard textbook common-emitter formula comes directly from the general equations derived in Steps 1–5 by setting <MathFormula formula="RE = 0" /> (bypassed emitter), <MathFormula formula="RS = 0" /> (ideal voltage source), or both equal to zero.
                </p>
              </div>

              {/* Case A: RE = 0 */}
              <div className="rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-indigo-700 text-white text-xs font-mono font-bold">
                    Case A
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
                    <MathFormula formula="RE = 0" /> (Emitter Bypassed by <MathFormula formula="CE" />, <MathFormula formula="RS" /> Retained)
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  When an emitter bypass capacitor <MathFormula formula="CE" /> is connected across the physical emitter resistor, <MathFormula formula="CE" /> acts as an AC short circuit at midband frequencies and places the <strong>Emitter directly at AC ground</strong>. Remember: setting <MathFormula formula="RE = 0" /> here describes the <em>AC equivalent circuit only</em>—the physical resistor <MathFormula formula="RE" /> stays in the circuit to maintain DC bias stability.
                </p>
                <div className="rounded-lg border border-indigo-100 bg-slate-50/50 p-2">
                  <CaseASimplifiedSvg />
                </div>
                <DerivationBoard
                  heading="Case A Simplification — RE = 0 (Bypassed Emitter)"
                  subtitle="Substituting RE = 0 into the general equations (while keeping RS)"
                  steps={[
                    {
                      label: 'Start from general base input resistance & set RE = 0',
                      equation: <Eq expr="Rib = rπ + (β + 1)·0 = rπ" />,
                      supportTitle: 'AC emitter bypass',
                      supportEquations: [<Eq key="a" expr="RE = 0   (via CE)" />],
                      supportNote: 'Bypass capacitor shorts emitter directly to AC ground.',
                    },
                    {
                      label: 'Carry Rib into total input resistance',
                      equation: <Eq expr="Rin = RB ∥ Rib = RB ∥ rπ" />,
                      supportTitle: 'Substitute Rib = rπ',
                      supportEquations: [<Eq key="a" expr="RB = R1 ∥ R2" />],
                    },
                    {
                      label: 'Start from general stage gain & set RE = 0',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="Av = −" />
                          <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ + (β + 1)·0" />} />
                          <Eq expr=" = −" />
                          <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ" />} />
                        </span>
                      ),
                      supportTitle: 'Zero emitter degeneration',
                      supportEquations: [<Eq key="a" expr="(β + 1)·RE = 0" />],
                    },
                    {
                      label: 'Substitute transconductance gm & R\'C',
                      equation: <Eq expr="Av = −gm·R'C = −gm·(RC ∥ RL)" />,
                      supportTitle: 'Transconductance identity',
                      supportEquations: [
                        <span key="a" className="inline-flex items-center">
                          <Eq expr="gm = " />
                          <Frac compact num={<Eq expr="β" />} den={<Eq expr="rπ" />} />
                        </span>,
                        <Eq key="b" expr="R'C = RC ∥ RL" />,
                      ],
                    },
                    {
                      label: 'Carry Av and Rin into overall voltage gain',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="Avs = Av · " />
                          <Frac num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                        </span>
                      ),
                      supportTitle: 'Source resistance retained',
                      supportEquations: [<Eq key="a" expr="RS ≠ 0" />],
                      supportNote: 'Input voltage divider across RS still applies.',
                    },
                  ]}
                  finalLabel="Final Derived Expressions"
                  finalExpression={
                    <>
                      <EqBox variant="final"><Eq expr="Rib = rπ" /></EqBox>
                      <EqBox variant="final"><Eq expr="Rin = RB ∥ rπ" /></EqBox>
                      <EqBox variant="final"><Eq expr="Av = −gm·(RC ∥ RL)" /></EqBox>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="Avs = Av · " />
                          <Frac num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                        </span>
                      </EqBox>
                    </>
                  }
                />
              </div>

              {/* Case B: RS = 0 */}
              <div className="rounded-xl border border-amber-200 bg-white px-3.5 py-2.5 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-amber-700 text-white text-xs font-mono font-bold">
                    Case B
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
                    <MathFormula formula="RS = 0" /> (Ideal Signal Source, <MathFormula formula="RE" /> Retained)
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  When the signal source is ideal (zero internal resistance, <MathFormula formula="RS = 0" />), there is no voltage drop across a source resistor, so the full source voltage reaches the amplifier input (<MathFormula formula="vi = vs" />). Because <MathFormula formula="RE" /> is <em>not</em> bypassed, <MathFormula formula="RE" /> remains in the input resistance and voltage gain expressions.
                </p>
                <div className="rounded-lg border border-amber-100 bg-slate-50/50 p-2">
                  <CaseBSimplifiedSvg />
                </div>
                <DerivationBoard
                  heading="Case B Simplification — RS = 0 (Ideal Signal Source)"
                  subtitle="Substituting RS = 0 into the general equations (keeping RE)"
                  steps={[
                    {
                      label: 'Start from general overall voltage gain',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="Avs = Av · " />
                          <Frac num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                        </span>
                      ),
                      supportTitle: 'General overall gain',
                      supportNote: 'General midband expression before setting RS = 0.',
                    },
                    {
                      label: 'Substitute RS = 0',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="Avs = Av · " />
                          <Frac num={<Eq expr="Rin" />} den={<Eq expr="0 + Rin" />} />
                        </span>
                      ),
                      supportTitle: 'Ideal voltage source',
                      supportEquations: [<Eq key="a" expr="RS = 0 Ω   ⇒   vi = vs" />],
                      supportNote: 'No source drop; full vs reaches the Base.',
                    },
                    {
                      label: 'Simplify input divider ratio',
                      equation: <Eq expr="Avs = Av · 1 = Av" />,
                      supportTitle: 'Unity transfer ratio',
                      supportEquations: [
                        <span key="a" className="inline-flex items-center">
                          <Frac compact num={<Eq expr="Rin" />} den={<Eq expr="Rin" />} />
                          <Eq expr=" = 1" />
                        </span>,
                      ],
                    },
                    {
                      label: 'Substitute general stage gain Av',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="Avs = Av = −" />
                          <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ + (β + 1)·RE" />} />
                        </span>
                      ),
                      supportTitle: 'Unbypassed emitter retained',
                      supportEquations: [
                        <Eq key="a" expr="RE ≠ 0   ,   R'C = RC ∥ RL" />,
                        <Eq key="b" expr="Rib = rπ + (β + 1)·RE" />,
                      ],
                      supportNote: 'Input resistances remain unchanged with RE unbypassed.',
                    },
                  ]}
                  finalLabel="Final Derived Expressions"
                  finalExpression={
                    <>
                      <EqBox variant="final"><Eq expr="vi = vs" /></EqBox>
                      <EqBox variant="final"><Eq expr="Rib = rπ + (β + 1)·RE" /></EqBox>
                      <EqBox variant="final"><Eq expr="Rin = RB ∥ Rib" /></EqBox>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="Avs = Av = −" />
                          <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ + (β + 1)·RE" />} />
                        </span>
                      </EqBox>
                    </>
                  }
                />
              </div>

              {/* Case C: RE = 0, RS = 0 */}
              <div className="rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-emerald-700 text-white text-xs font-mono font-bold">
                    Case C
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-[#102a4c]">
                    <MathFormula formula="RE = 0, RS = 0" /> (Bypassed Emitter &amp; Ideal Source)
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  When the emitter is AC-grounded through <MathFormula formula="CE" /> (<MathFormula formula="RE = 0" /> for AC) <strong>and</strong> the signal source is ideal (<MathFormula formula="RS = 0" />), we obtain the classic introductory common-emitter amplifier result with maximum midband voltage gain and no source-loading loss.
                </p>
                <div className="rounded-lg border border-emerald-100 bg-slate-50/50 p-2">
                  <CaseCSimplifiedSvg />
                </div>
                <DerivationBoard
                  heading="Case C Simplification — RE = 0 and RS = 0"
                  subtitle="Substituting both RE = 0 and RS = 0 into the general equations"
                  steps={[
                    {
                      label: 'Start from general overall voltage gain',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="Avs = −" />
                          <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ + (β + 1)·RE" />} />
                          <Eq expr=" · " />
                          <Frac num={<Eq expr="Rin" />} den={<Eq expr="RS + Rin" />} />
                        </span>
                      ),
                      supportTitle: 'General overall gain',
                      supportNote: 'Complete midband gain before applying simplifications.',
                    },
                    {
                      label: 'Substitute RS = 0',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="Avs = −" />
                          <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ + (β + 1)·RE" />} />
                          <Eq expr=" · " />
                          <Frac num={<Eq expr="Rin" />} den={<Eq expr="0 + Rin" />} />
                        </span>
                      ),
                      supportTitle: 'Ideal voltage source',
                      supportEquations: [<Eq key="a" expr="RS = 0 Ω   ⇒   vi = vs" />],
                    },
                    {
                      label: 'Simplify input divider to 1',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="Avs = Av = −" />
                          <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ + (β + 1)·RE" />} />
                        </span>
                      ),
                      supportTitle: 'No source-loading loss',
                      supportEquations: [
                        <span key="a" className="inline-flex items-center">
                          <Frac compact num={<Eq expr="Rin" />} den={<Eq expr="Rin" />} />
                          <Eq expr=" = 1" />
                        </span>,
                      ],
                    },
                    {
                      label: 'Substitute RE = 0',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="Avs = Av = −" />
                          <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ + 0" />} />
                          <Eq expr=" = −" />
                          <Frac num={<Eq expr="β·R'C" />} den={<Eq expr="rπ" />} />
                        </span>
                      ),
                      supportTitle: 'AC emitter bypass',
                      supportEquations: [
                        <Eq key="a" expr="RE = 0   (CE active)" />,
                        <Eq key="b" expr="Rib = rπ  ,   Rin = RB ∥ rπ" />,
                      ],
                    },
                    {
                      label: 'Substitute transconductance gm & R\'C',
                      equation: <Eq expr="Avs = Av = −gm·(RC ∥ RL)" />,
                      supportTitle: 'Classic CE gain identity',
                      supportEquations: [
                        <span key="a" className="inline-flex items-center">
                          <Eq expr="gm = " />
                          <Frac compact num={<Eq expr="β" />} den={<Eq expr="rπ" />} />
                        </span>,
                        <Eq key="b" expr="R'C = RC ∥ RL" />,
                      ],
                      supportNote: 'Maximum midband gain with zero input attenuation.',
                    },
                  ]}
                  finalLabel="Final Derived Expressions"
                  finalExpression={
                    <>
                      <EqBox variant="final"><Eq expr="Rib = rπ" /></EqBox>
                      <EqBox variant="final"><Eq expr="Rin = RB ∥ rπ" /></EqBox>
                      <EqBox variant="final"><Eq expr="vi = vs" /></EqBox>
                      <EqBox variant="final"><Eq expr="Av = Avs = −gm·(RC ∥ RL)" /></EqBox>
                    </>
                  }
                />
              </div>

              {/* Formula Comparison Table across General & Cases A, B, C */}
              <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 space-y-2.5 shadow-xs">
                <div className="text-xs font-mono font-bold text-[#102a4c] uppercase">
                  Summary Comparison of Formulas (General Case vs. Simplified Cases)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-[13.5px]">
                    <thead>
                      <tr className="bg-slate-100 text-slate-800 border-b border-slate-200">
                        <th className="py-2 px-3 font-semibold whitespace-nowrap">Case</th>
                        <th className="py-2 px-3 font-semibold whitespace-nowrap">AC Condition</th>
                        <th className="py-2 px-3 font-semibold whitespace-nowrap"><MathFormula formula="Rib" /></th>
                        <th className="py-2 px-3 font-semibold whitespace-nowrap"><MathFormula formula="Rin" /></th>
                        <th className="py-2 px-3 font-semibold whitespace-nowrap">Stage Gain <MathFormula formula="Av" /></th>
                        <th className="py-2 px-3 font-semibold whitespace-nowrap">Overall Gain <MathFormula formula="Avs" /></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-700">
                      <tr className="bg-slate-50/60">
                        <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">General</td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="RS ≠ 0, RE ≠ 0" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="rπ + (β+1)·RE" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="RB ∥ Rib" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="−(β·R'C) / [rπ+(β+1)·RE]" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="Av · [Rin / (RS+Rin)]" /></td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-indigo-900 whitespace-nowrap">Case A</td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="RE = 0" /> (<MathFormula formula="CE" /> on), <MathFormula formula="RS ≠ 0" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="rπ" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="RB ∥ rπ" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="−gm·(RC ∥ RL)" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="Av · [Rin / (RS+Rin)]" /></td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-amber-900 whitespace-nowrap">Case B</td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="RS = 0" />, <MathFormula formula="RE ≠ 0" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="rπ + (β+1)·RE" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="RB ∥ Rib" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="−(β·R'C) / [rπ+(β+1)·RE]" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="Av" /> (<MathFormula formula="vi = vs" />)</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-emerald-900 whitespace-nowrap">Case C</td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="RE = 0" /> (<MathFormula formula="CE" /> on), <MathFormula formula="RS = 0" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="rπ" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="RB ∥ rπ" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="−gm·(RC ∥ RL)" /></td>
                        <td className="py-2 px-3 whitespace-nowrap"><MathFormula formula="−gm·(RC ∥ RL)" /></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  In all four cases above (with <MathFormula formula="ro" /> neglected), the effective AC load is <MathFormula formula="R'C = RC ∥ RL" /> and the output resistance is <MathFormula formula="Rout ≈ RC" />.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: LOW-FREQUENCY CUTOFF (fL) ==================== */}
        {activeTab === 'low' && (
          <div className="space-y-3.5">
            {/* Full-Width Low-Frequency Equivalent Circuit Showcase */}
            <div className="rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-3 sm:px-4 sm:py-3 space-y-2">
              <div className="text-xs font-mono font-bold text-sky-900 inline-flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-sky-600" />
                LOW-FREQUENCY EQUIVALENT CIRCUIT (<MathFormula formula="CC1, CC2, CE" className="text-sky-900" /> ACTIVE)
              </div>
              <div className="rounded-lg bg-white border border-sky-200/80 p-2.5 sm:p-3 shadow-xs">
                <LowFreqEquivalentSvg />
              </div>
            </div>

            {/* Clean Classroom Low-Frequency Breakdown (A, B, C + Overall fL + Internal Caps) */}
            <div className="space-y-3">
              <StepBlock
                number="A"
                title={
                  <>
                    Input Coupling Capacitor (<MathFormula formula="CC1" className="text-slate-900 font-bold" />)
                  </>
                }
                accent="sky"
                compact
              >
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                  <li>Passes the input AC signal to the transistor.</li>
                  <li>Blocks DC from the signal source.</li>
                  <li>At low frequencies, its capacitive reactance increases.</li>
                  <li>Therefore, less input signal reaches the transistor.</li>
                </ul>
                <div className="space-y-2">
                  <div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                    role="tablist"
                    aria-label="Input coupling capacitor circuit view"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={lowFreqInputImageTab === 'thevenin'}
                      onClick={() => setLowFreqInputImageTab('thevenin')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors text-left cursor-pointer ${
                        lowFreqInputImageTab === 'thevenin'
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                          : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                      }`}
                    >
                      Thévenin Circuit Seen by{' '}
                      <MathFormula
                        formula="CC1"
                        className={lowFreqInputImageTab === 'thevenin' ? 'text-white' : 'text-slate-800'}
                      />
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={lowFreqInputImageTab === 'equivalent'}
                      onClick={() => setLowFreqInputImageTab('equivalent')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors text-left cursor-pointer ${
                        lowFreqInputImageTab === 'equivalent'
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                          : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                      }`}
                    >
                      Reference Circuit
                    </button>
                  </div>

                  <div className="rounded-lg border border-sky-200 bg-sky-50/40 p-2.5 sm:p-3">
                    {lowFreqInputImageTab === 'thevenin' ? (
                      <LowFreqTheveninInputSvg />
                    ) : (
                      <LowFreqEquivalentSvg />
                    )}
                  </div>
                </div>
                <DerivationBoard
                  heading={
                    <>
                      Input Corner Frequency (<MathFormula formula="fLi" className="text-[#102a4c] font-bold" />)
                    </>
                  }
                  subtitle={
                    <>
                      Continuous derivation of the lower cutoff frequency due to input coupling capacitor <MathFormula formula="CC1" className="text-slate-700" />
                    </>
                  }
                  steps={[
                    {
                      label: 'Initial lower cutoff-frequency expression',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fLi = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π RTh CC1" />} />
                        </span>
                      ),
                      supportTitle: 'First-order high-pass RC cutoff',
                      supportNote: 'First-order high-pass RC cutoff frequency.',
                    },
                    {
                      label: (
                        <>
                          Substitute Thévenin resistance <MathFormula formula="RTh" className="text-[#102a4c] font-bold" />
                        </>
                      ),
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fLi = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π (Rs + Rin) CC1" />} />
                        </span>
                      ),
                      supportTitle: 'Input-loop Thévenin resistance',
                      supportEquations: [<Eq key="a" expr="RTh = Rs + Rin" />],
                      supportNote: 'Source resistance and input resistance are in series.',
                    },
                    {
                      label: (
                        <>
                          Expand amplifier input resistance <MathFormula formula="Rin" className="text-[#102a4c] font-bold" />
                        </>
                      ),
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fLi = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π CC1 (Rs + (RB ∥ Rib))" />} />
                        </span>
                      ),
                      supportTitle: 'Parallel input combination',
                      supportEquations: [<Eq key="a" expr="Rin = RB ∥ Rib" />],
                      supportNote: 'Bias resistance and base input resistance are in parallel.',
                    },
                  ]}
                  finalExpression={
                    <EqBox variant="final">
                      <span className="inline-flex items-center">
                        <Eq expr="fLi = " />
                        <Frac num={<Eq expr="1" />} den={<Eq expr="2π CC1 (Rs + (RB ∥ Rib))" />} />
                      </span>
                    </EqBox>
                  }
                />
              </StepBlock>

              <StepBlock
                number="B"
                title={
                  <>
                    Output Coupling Capacitor (<MathFormula formula="CC2" className="text-slate-900 font-bold" />)
                  </>
                }
                accent="emerald"
                compact
              >
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                  <li>Transfers the amplified AC signal to the load.</li>
                  <li>Blocks DC from reaching the load.</li>
                  <li>At low frequencies, its reactance (<MathFormula formula="XC = 1 / (2πf·CC2)" />) increases.</li>
                  <li>Therefore, less output signal reaches the load.</li>
                </ul>
                <div className="space-y-2">
                  <div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                    role="tablist"
                    aria-label="Output coupling capacitor circuit view"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={lowFreqOutputImageTab === 'thevenin'}
                      onClick={() => setLowFreqOutputImageTab('thevenin')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors text-left cursor-pointer ${
                        lowFreqOutputImageTab === 'thevenin'
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                          : 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      Thévenin Circuit Seen by{' '}
                      <MathFormula
                        formula="CC2"
                        className={lowFreqOutputImageTab === 'thevenin' ? 'text-white' : 'text-slate-800'}
                      />
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={lowFreqOutputImageTab === 'equivalent'}
                      onClick={() => setLowFreqOutputImageTab('equivalent')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors text-left cursor-pointer ${
                        lowFreqOutputImageTab === 'equivalent'
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                          : 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      Reference Circuit
                    </button>
                  </div>

                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-2.5 sm:p-3">
                    {lowFreqOutputImageTab === 'thevenin' ? (
                      <LowFreqTheveninOutputSvg />
                    ) : (
                      <LowFreqEquivalentSvg />
                    )}
                  </div>
                </div>
                <DerivationBoard
                  heading={
                    <>
                      Output Corner Frequency (<MathFormula formula="fLo" className="text-[#102a4c] font-bold" />)
                    </>
                  }
                  subtitle={
                    <>
                      Continuous derivation of the lower cutoff frequency due to output coupling capacitor <MathFormula formula="CC2" className="text-slate-700" />
                    </>
                  }
                  steps={[
                    {
                      label: 'Initial lower cutoff-frequency expression',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fLo = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π RTh CC2" />} />
                        </span>
                      ),
                      supportTitle: 'First-order high-pass RC cutoff',
                      supportNote: 'First-order high-pass RC cutoff frequency.',
                    },
                    {
                      label: (
                        <>
                          Substitute output Thévenin resistance <MathFormula formula="RTh" className="text-[#102a4c] font-bold" />
                        </>
                      ),
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fLo = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π (Rout + RL) CC2" />} />
                        </span>
                      ),
                      supportTitle: 'Output-loop Thévenin resistance',
                      supportEquations: [<Eq key="a" expr="RTh = Rout + RL" />],
                      supportNote: 'Output resistance and load resistance are in series.',
                    },
                    {
                      label: (
                        <>
                          Substitute stage output resistance <MathFormula formula="Rout" className="text-[#102a4c] font-bold" />
                        </>
                      ),
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fLo ≈ " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π CC2 (RC + RL)" />} />
                        </span>
                      ),
                      supportTitle: 'Collector resistance approximation',
                      supportEquations: [<Eq key="a" expr="Rout ≈ RC" />],
                      supportNote: 'Collector resistor sets output resistance (neglecting ro).',
                    },
                  ]}
                  finalLabel="Final Derived Expressions"
                  finalExpression={
                    <>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="fLo = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π CC2 (Rout + RL)" />} />
                        </span>
                      </EqBox>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="fLo ≈ " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π CC2 (RC + RL)" />} />
                        </span>
                      </EqBox>
                    </>
                  }
                />
              </StepBlock>

              <StepBlock
                number="C"
                title={
                  <>
                    Emitter Bypass Capacitor (<MathFormula formula="CE" className="text-slate-900 font-bold" />)
                  </>
                }
                accent="amber"
                compact
              >
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                  <li>Provides a low-reactance path for AC signals around <MathFormula formula="RE" />.</li>
                  <li>At low frequencies, its reactance increases.</li>
                  <li>More AC signal develops across <MathFormula formula="RE" />.</li>
                  <li>Negative feedback increases and voltage gain decreases.</li>
                </ul>
                <div className="space-y-2">
                  <div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                    role="tablist"
                    aria-label="Emitter bypass capacitor circuit view"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={lowFreqEmitterImageTab === 'thevenin'}
                      onClick={() => setLowFreqEmitterImageTab('thevenin')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors text-left cursor-pointer ${
                        lowFreqEmitterImageTab === 'thevenin'
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                          : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
                      }`}
                    >
                      Thévenin Circuit Seen by{' '}
                      <MathFormula
                        formula="CE"
                        className={lowFreqEmitterImageTab === 'thevenin' ? 'text-white' : 'text-slate-800'}
                      />
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={lowFreqEmitterImageTab === 'equivalent'}
                      onClick={() => setLowFreqEmitterImageTab('equivalent')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors text-left cursor-pointer ${
                        lowFreqEmitterImageTab === 'equivalent'
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                          : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
                      }`}
                    >
                      Reference Circuit
                    </button>
                  </div>

                  <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-2.5 sm:p-3 space-y-2.5">
                    {lowFreqEmitterImageTab === 'thevenin' ? (
                      <>
                        <LowFreqTheveninEmitterSvg />
                        <div className="rounded-lg bg-white border border-amber-200/80 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 space-y-2">
                          <div className="font-mono text-[11px] font-bold text-amber-900 uppercase">
                            Emitter Reflection (<MathFormula formula="re" className="normal-case text-amber-900" />)
                          </div>
                          <p className="leading-relaxed">
                            <MathFormula formula="rπ" /> represents the small-signal resistance between the base and emitter, where the current flowing through it is the base current <MathFormula formula="ib" />. When we convert this resistance to an equivalent resistance viewed from the emitter, we must use the emitter current <MathFormula formula="ie = (β + 1)·ib" />. Therefore, the emitter-referred resistance becomes:
                          </p>
                          <div className="font-serif text-[15px] sm:text-[16px] text-slate-900 flex flex-wrap items-center gap-1.5 pt-0.5">
                            <MathFormula formula="re,equivalent" />
                            <span>=</span>
                            <Frac compact num={<Eq expr="vbe" />} den={<Eq expr="ie" />} />
                            <span>=</span>
                            <Frac compact num={<Eq expr="ib · rπ" />} den={<Eq expr="(β + 1) · ib" />} />
                            <span>=</span>
                            <Frac compact num={<Eq expr="rπ" />} den={<Eq expr="β + 1" />} />
                            <span>=</span>
                            <MathFormula formula="re" className="font-bold text-indigo-900" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <LowFreqEquivalentSvg />
                    )}
                  </div>
                </div>
                <DerivationBoard
                  heading={
                    <>
                      Emitter Bypass Corner Frequency (<MathFormula formula="fLE" className="text-[#102a4c] font-bold" />)
                    </>
                  }
                  subtitle={
                    <>
                      Continuous derivation of the lower cutoff frequency due to emitter bypass capacitor <MathFormula formula="CE" className="text-slate-700" />
                    </>
                  }
                  steps={[
                    {
                      label: 'Initial lower cutoff-frequency expression',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fLE = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π RTh CE" />} />
                        </span>
                      ),
                      supportTitle: 'First-order high-pass RC cutoff',
                      supportNote: 'First-order high-pass RC cutoff frequency.',
                    },
                    {
                      label: (
                        <>
                          Substitute emitter Thévenin resistance <MathFormula formula="RTh" className="text-[#102a4c] font-bold" />
                        </>
                      ),
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fLE = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π RCE CE" />} />
                        </span>
                      ),
                      supportTitle: 'Emitter Thévenin resistance',
                      supportEquations: [<Eq key="a" expr="RTh = RCE" />],
                      supportNote: 'Equivalent resistance seen across bypass capacitor CE.',
                    },
                    {
                      label: (
                        <>
                          Expand equivalent emitter resistance <MathFormula formula="RCE" className="text-[#102a4c] font-bold" />
                        </>
                      ),
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fLE = " />
                          <Frac
                            num={<Eq expr="1" />}
                            den={
                              <span className="inline-flex items-center">
                                <Eq expr="2π CE · (RE ∥ [ re + " />
                                <Frac compact num={<Eq expr="RS ∥ RB" />} den={<Eq expr="β + 1" />} />
                                <Eq expr=" ])" />
                              </span>
                            }
                          />
                        </span>
                      ),
                      supportTitle: 'Reflected base-loop resistance',
                      supportEquations: [
                        <span key="a" className="inline-flex items-center">
                          <Eq expr="RCE = RE ∥ [ re + " />
                          <Frac compact num={<Eq expr="RS ∥ RB" />} den={<Eq expr="β + 1" />} />
                          <Eq expr=" ]" />
                        </span>,
                        <span key="b" className="inline-flex items-center">
                          <Eq expr="re = " />
                          <Frac compact num={<Eq expr="rπ" />} den={<Eq expr="β + 1" />} />
                        </span>,
                      ],
                      supportNote: 'Small RCE requires larger CE for low fLE.',
                    },
                  ]}
                  finalLabel="Final Derived Expression"
                  finalExpression={
                    <EqBox variant="final">
                      <span className="inline-flex items-center">
                        <Eq expr="fLE = " />
                        <Frac num={<Eq expr="1" />} den={<Eq expr="2π CE RCE" />} />
                      </span>
                    </EqBox>
                  }
                  physicalInterpretation={
                    <p>
                      Here, <MathFormula formula="RCE" /> is the equivalent resistance seen by the emitter bypass capacitor (<MathFormula formula="RCE = RE ∥ [ re + (RS ∥ RB) / (β + 1) ]" />, where <MathFormula formula="RB = R1 ∥ R2" />).
                    </p>
                  }
                />
              </StepBlock>

              <StepBlock number="2" title="Overall Lower Cutoff Frequency (fL)" accent="indigo" compact>
                <p className="text-sm text-slate-700 leading-relaxed">
                  The three external capacitors combine to set the overall lower <MathFormula formula="−3 dB" /> cutoff frequency (dominated by whichever corner frequency is highest):
                </p>
                <DerivationBoard
                  heading="Overall Lower Cutoff Frequency (fL)"
                  subtitle="Combining the three external capacitor corner frequencies (fLi, fLo, fLE)"
                  steps={[
                    {
                      label: 'Root-sum-square pole combination',
                      equation: (
                        <KatexExpr latex="f_{\mathrm{L}} \approx \sqrt{f_{\mathrm{Li}}^{2} + f_{\mathrm{Lo}}^{2} + f_{\mathrm{LE}}^{2}}" />
                      ),
                      supportTitle: 'Active external-capacitor poles',
                      supportEquations: [
                        <Eq key="a" expr="CC1 → fLi  ,   CC2 → fLo  ,   CE → fLE" />,
                      ],
                      supportNote: 'Internal pF capacitances act as open circuits here.',
                    },
                    {
                      label: 'Identify dominant lower pole',
                      equation: <Eq expr="fL ≥ max(fLi, fLo, fLE)" />,
                      supportTitle: 'Dominant-pole behavior',
                      supportNote: 'Highest corner frequency dominates overall lower cutoff.',
                    },
                  ]}
                  finalExpression={
                    <EqBox variant="final">
                      <KatexExpr latex="f_{\mathrm{L}} \approx \sqrt{f_{\mathrm{Li}}^{2} + f_{\mathrm{Lo}}^{2} + f_{\mathrm{LE}}^{2}}" />
                    </EqBox>
                  }
                />
              </StepBlock>

              <StepBlock number="3" title="What About Internal Transistor Capacitances?" accent="slate" compact>
                <p className="text-sm text-slate-700 leading-relaxed">
                  The transistor has two important internal capacitances:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                  <li>
                    <MathFormula formula="Cπ" />: Base–emitter capacitance.
                  </li>
                  <li>
                    <MathFormula formula="Cµ" />: Base–collector capacitance.
                  </li>
                </ul>
                <p className="text-sm text-slate-700 leading-relaxed">
                  These capacitances are generally in the <strong>picofarad (pF)</strong> range. At low frequencies, their reactances (<MathFormula formula="XC = 1 / (2πf·C)" />) are <strong>very high</strong>, so they behave as <strong>open circuits</strong> and do not affect the low-frequency response.
                </p>
              </StepBlock>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: HIGH-FREQUENCY & MILLER EFFECT ==================== */}
        {activeTab === 'high' && (
          <div className="space-y-3.5">
            {/* Full-Width High-Frequency & Miller Transformation Showcase */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-3 sm:px-4 sm:py-3 space-y-2">
              <div className="text-xs font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-indigo-600" />
                HIGH-FREQUENCY MODEL &amp; MILLER SPLIT
              </div>
              <div className="rounded-lg bg-white border border-indigo-200/80 p-2.5 sm:p-3 shadow-xs">
                <HighFreqMillerSvg />
              </div>
            </div>

            {/* Clean Classroom High-Frequency Breakdown (A, B, C + Overall fH + External Caps) */}
            <div className="space-y-3">
              <StepBlock number="A" title="Base–Emitter Internal Capacitance (Cπ)" accent="sky" compact>
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                  <li>Exists internally across the base–emitter junction (in the picofarad, pF, range).</li>
                  <li>At high frequencies, its reactance (<MathFormula formula="XC = 1 / (2πf·Cπ)" />) decreases.</li>
                  <li>It shunts part of the high-frequency input AC signal to ground.</li>
                  <li>Therefore, less input voltage (<MathFormula formula="vπ" />) drives the transistor.</li>
                </ul>
              </StepBlock>

              <StepBlock number="B" title="Base–Collector Capacitance (Cµ) & Miller Effect" accent="amber" compact>
                <div className="space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  <p>
                    In a Common Emitter (CE) amplifier, the feedback capacitance <KatexExpr latex="C_\mu" className="text-[14px] sm:text-[15px]" /> connects the input and output terminals of the transistor.
                  </p>
                  <p>
                    Since the CE amplifier produces a 180° phase shift, the output voltage is opposite in phase to the input voltage.
                  </p>
                </div>
                <DerivationBoard
                  heading={
                    <>
                      Miller Input and Output Capacitances (<KatexExpr latex="C_{M,\mathrm{in}}" className="text-[14px] sm:text-[15px] text-[#102a4c]" /> and <KatexExpr latex="C_{M,\mathrm{out}}" className="text-[14px] sm:text-[15px] text-[#102a4c]" />)
                    </>
                  }
                  subtitle={
                    <>
                      Applying Miller&apos;s theorem to feedback capacitance <KatexExpr latex="C_\mu" className="text-[13px] text-slate-700" /> across an inverting Common Emitter (CE) stage
                    </>
                  }
                  steps={[
                    {
                      label: "Apply Miller's theorem",
                      equation: (
                        <div className="flex flex-col items-center gap-2 py-0.5">
                          <KatexExpr latex="C_{M,\mathrm{in}} = C_\mu(1 - A_{v,\mathrm{mid}})" />
                          <KatexExpr latex="C_{M,\mathrm{out}} = C_\mu\left(1 - \frac{1}{A_{v,\mathrm{mid}}}\right)" />
                        </div>
                      ),
                      supportTitle: "Miller's theorem equivalence",
                      supportNote: (
                        <span className="block space-y-1">
                          <span className="block">
                            Miller&apos;s theorem converts the feedback capacitor <KatexExpr latex="C_\mu" className="text-[13px]" /> into two equivalent capacitors:
                          </span>
                          <ul className="list-disc pl-4 space-y-0.5">
                            <li>One connected between input and ground.</li>
                            <li>Another connected between output and ground.</li>
                          </ul>
                        </span>
                      ),
                    },
                    {
                      label: 'Substitute the CE voltage gain',
                      equation: (
                        <div className="flex flex-col items-center gap-2.5 py-0.5">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-[11px] font-mono font-semibold uppercase tracking-wide text-slate-500">
                              Input capacitance
                            </span>
                            <EqBox>
                              <KatexExpr latex="C_{M,\mathrm{in}} = C_\mu(1 + |A_{v,\mathrm{mid}}|)" />
                            </EqBox>
                          </div>
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-[11px] font-mono font-semibold uppercase tracking-wide text-slate-500">
                              Output capacitance
                            </span>
                            <EqBox>
                              <KatexExpr latex="C_{M,\mathrm{out}} = C_\mu\left(1 + \frac{1}{|A_{v,\mathrm{mid}}|}\right)" />
                            </EqBox>
                          </div>
                        </div>
                      ),
                      supportTitle: 'Inverting CE voltage gain',
                      supportNote: 'For a CE amplifier, the voltage gain is negative:',
                      supportEquations: [
                        <KatexExpr key="a" latex="A_{v,\mathrm{mid}} = -|A_{v,\mathrm{mid}}|" className="text-[14px] sm:text-[15px]" />,
                      ],
                    },
                    {
                      label: 'Understand the high-gain condition',
                      equation: (
                        <div className="flex flex-col items-center gap-2.5 py-0.5">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-[11px] font-mono font-semibold uppercase tracking-wide text-slate-500">
                              Output capacitance becomes
                            </span>
                            <EqBox>
                              <KatexExpr latex="C_{M,\mathrm{out}} \approx C_\mu" />
                            </EqBox>
                          </div>
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-[11px] font-mono font-semibold uppercase tracking-wide text-slate-500">
                              Input capacitance becomes
                            </span>
                            <EqBox>
                              <KatexExpr latex="C_{M,\mathrm{in}} \approx C_\mu|A_{v,\mathrm{mid}}|" />
                            </EqBox>
                          </div>
                        </div>
                      ),
                      supportTitle: 'High-gain approximation',
                      supportNote: 'When the voltage gain is very high:',
                      supportEquations: [
                        <KatexExpr key="a" latex="|A_{v,\mathrm{mid}}| \gg 1" className="text-[14px] sm:text-[15px]" />,
                        <span key="b" className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                          <span>Therefore,</span>
                          <KatexExpr latex="\frac{1}{|A_{v,\mathrm{mid}}|} \approx 0" className="text-[14px] sm:text-[15px]" />
                        </span>,
                      ],
                    },
                  ]}
                  finalLabel="Final Derived Expressions"
                  finalExpression={
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <EqBox variant="final">
                        <KatexExpr latex="C_{M,\mathrm{in}} = C_\mu(1 + |A_{v,\mathrm{mid}}|) \approx C_\mu|A_{v,\mathrm{mid}}|" />
                      </EqBox>
                      <EqBox variant="final">
                        <KatexExpr latex="C_{M,\mathrm{out}} = C_\mu\left(1 + \frac{1}{|A_{v,\mathrm{mid}}|}\right) \approx C_\mu" />
                      </EqBox>
                    </div>
                  }
                />
              </StepBlock>

              <StepBlock
                number="C"
                title={
                  <>
                    Input High-Frequency Corner Frequency (<MathFormula formula="fHi" className="text-slate-900 font-bold" />)
                  </>
                }
                accent="sky"
                compact
              >
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                  <li>At high frequencies, external capacitors <MathFormula formula="CC1" />, <MathFormula formula="CC2" />, and <MathFormula formula="CE" /> act as short circuits.</li>
                  <li>Total input capacitance <MathFormula formula="CT,in = Cπ + CM,in" /> appears from the base node to AC ground.</li>
                  <li>Setting <MathFormula formula="vs = 0 V" /> places <MathFormula formula="RS" /> directly in parallel with <MathFormula formula="Rin = RB ∥ Rib" /> across <MathFormula formula="CT,in" />.</li>
                  <li>This forms a first-order low-pass RC network that rolls off gain at high frequencies.</li>
                </ul>
                <div className="space-y-2">
                  <div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                    role="tablist"
                    aria-label="Input high-frequency corner frequency circuit view"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={highFreqInputImageTab === 'thevenin'}
                      onClick={() => setHighFreqInputImageTab('thevenin')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors text-left cursor-pointer ${
                        highFreqInputImageTab === 'thevenin'
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                          : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                      }`}
                    >
                      Thévenin Circuit Seen by{' '}
                      <MathFormula
                        formula="CT,in"
                        className={highFreqInputImageTab === 'thevenin' ? 'text-white' : 'text-slate-800'}
                      />
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={highFreqInputImageTab === 'equivalent'}
                      onClick={() => setHighFreqInputImageTab('equivalent')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors text-left cursor-pointer ${
                        highFreqInputImageTab === 'equivalent'
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                          : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                      }`}
                    >
                      Reference Circuit
                    </button>
                  </div>

                  <div className="rounded-lg border border-sky-200 bg-sky-50/40 p-2.5 sm:p-3">
                    {highFreqInputImageTab === 'thevenin' ? (
                      <HighFreqTheveninInputSvg />
                    ) : (
                      <HighFreqMillerSvg />
                    )}
                  </div>
                </div>
                <DerivationBoard
                  heading={
                    <>
                      Input Corner Frequency (<MathFormula formula="fHi" className="text-[#102a4c] font-bold" />)
                    </>
                  }
                  subtitle={
                    <>
                      Continuous derivation of the upper cutoff frequency due to total input capacitance <MathFormula formula="CT,in = Cπ + CM,in" className="text-slate-700" />
                    </>
                  }
                  steps={[
                    {
                      label: 'Initial upper cutoff-frequency expression',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fHi = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π RTh CT,in" />} />
                        </span>
                      ),
                      supportTitle: 'First-order low-pass RC cutoff',
                      supportNote: 'First-order low-pass RC cutoff frequency seen across CT,in.',
                    },
                    {
                      label: (
                        <>
                          Substitute input Thévenin resistance <MathFormula formula="RTh" className="text-[#102a4c] font-bold" />
                        </>
                      ),
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fHi = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π (RS ∥ Rin) CT,in" />} />
                        </span>
                      ),
                      supportTitle: 'Input-node Thévenin resistance',
                      supportEquations: [
                        <Eq key="a" expr="RTh = R'sig = RS ∥ Rin" />,
                        <Eq key="b" expr="Rin = RB ∥ Rib = (R1 ∥ R2) ∥ rπ" />,
                      ],
                      supportNote: 'CC1 short and vs = 0 place RS and Rin in parallel.',
                    },
                    {
                      label: (
                        <>
                          Substitute total input capacitance <MathFormula formula="CT,in" className="text-[#102a4c] font-bold" />
                        </>
                      ),
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fHi = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π (RS ∥ Rin) (Cπ + CM,in)" />} />
                        </span>
                      ),
                      supportTitle: 'Parallel input capacitances',
                      supportEquations: [
                        <Eq key="a" expr="CT,in = Cπ + CM,in" />,
                        <Eq key="b" expr="CM,in = Cµ · (1 + |Avmid|)" />,
                      ],
                      supportNote: 'Miller multiplication enlarges CT,in and lowers fHi.',
                    },
                  ]}
                  finalLabel="Final Derived Expressions"
                  finalExpression={
                    <>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="fHi = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π (RS ∥ Rin) (Cπ + CM,in)" />} />
                        </span>
                      </EqBox>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="fHi = " />
                          <Frac
                            num={<Eq expr="1" />}
                            den={<Eq expr="2π (RS ∥ Rin) [ Cπ + Cµ · (1 + |Avmid|) ]" />}
                          />
                        </span>
                      </EqBox>
                    </>
                  }
                />
              </StepBlock>

              <StepBlock
                number="D"
                title={
                  <>
                    Output High-Frequency Corner Frequency (<MathFormula formula="fHo" className="text-slate-900 font-bold" />)
                  </>
                }
                accent="emerald"
                compact
              >
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                  <li>Setting <MathFormula formula="vs = 0 V" /> yields <MathFormula formula="vπ = 0 V" />, so the dependent current source <MathFormula formula="gm·vπ = 0" /> acts as an open circuit.</li>
                  <li>Output coupling capacitor <MathFormula formula="CC2" /> acts as an AC short, connecting <MathFormula formula="Rout" /> and <MathFormula formula="RL" /> directly in parallel.</li>
                  <li>Total output capacitance <MathFormula formula="CT,out = CM,out + Cstray" /> sits from the collector node to AC ground.</li>
                  <li>This forms a low-pass RC network at the output node with pole frequency <MathFormula formula="fHo" />.</li>
                </ul>
                <div className="space-y-2">
                  <div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                    role="tablist"
                    aria-label="Output high-frequency corner frequency circuit view"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={highFreqOutputImageTab === 'thevenin'}
                      onClick={() => setHighFreqOutputImageTab('thevenin')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors text-left cursor-pointer ${
                        highFreqOutputImageTab === 'thevenin'
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                          : 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      Thévenin Circuit Seen by{' '}
                      <MathFormula
                        formula="CT,out"
                        className={highFreqOutputImageTab === 'thevenin' ? 'text-white' : 'text-slate-800'}
                      />
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={highFreqOutputImageTab === 'equivalent'}
                      onClick={() => setHighFreqOutputImageTab('equivalent')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors text-left cursor-pointer ${
                        highFreqOutputImageTab === 'equivalent'
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                          : 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      Reference Circuit
                    </button>
                  </div>

                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-2.5 sm:p-3">
                    {highFreqOutputImageTab === 'thevenin' ? (
                      <HighFreqTheveninOutputSvg />
                    ) : (
                      <HighFreqMillerSvg />
                    )}
                  </div>
                </div>
                <DerivationBoard
                  heading={
                    <>
                      Output Corner Frequency (<MathFormula formula="fHo" className="text-[#102a4c] font-bold" />)
                    </>
                  }
                  subtitle={
                    <>
                      Continuous derivation of the upper cutoff frequency due to total output capacitance <MathFormula formula="CT,out = CM,out + Cstray" className="text-slate-700" />
                    </>
                  }
                  steps={[
                    {
                      label: 'Initial upper cutoff-frequency expression',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fHo = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π RTh CT,out" />} />
                        </span>
                      ),
                      supportTitle: 'First-order low-pass RC cutoff',
                      supportNote: 'First-order low-pass RC cutoff frequency seen across CT,out.',
                    },
                    {
                      label: (
                        <>
                          Substitute output Thévenin resistance <MathFormula formula="RTh" className="text-[#102a4c] font-bold" />
                        </>
                      ),
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fHo = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π (Rout ∥ RL) CT,out" />} />
                        </span>
                      ),
                      supportTitle: 'Output-node Thévenin resistance',
                      supportEquations: [<Eq key="a" expr="RTh = R'L = Rout ∥ RL" />],
                      supportNote: 'CC2 short and gm·vπ = 0 open place Rout and RL in parallel.',
                    },
                    {
                      label: (
                        <>
                          Substitute <MathFormula formula="Rout ≈ RC" className="text-[#102a4c] font-bold" /> and <MathFormula formula="CT,out" className="text-[#102a4c] font-bold" />
                        </>
                      ),
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fHo ≈ " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π (RC ∥ RL) (CM,out + Cstray)" />} />
                        </span>
                      ),
                      supportTitle: 'Collector load & output capacitances',
                      supportEquations: [
                        <Eq key="a" expr="Rout = RC ∥ ro ≈ RC" />,
                        <Eq key="b" expr="CT,out = CM,out + Cstray" />,
                        <Eq key="c" expr="CM,out ≈ Cµ" />,
                      ],
                      supportNote: 'CT,out is small (few pF), so fHo is normally much higher than fHi.',
                    },
                  ]}
                  finalLabel="Final Derived Expressions"
                  finalExpression={
                    <>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="fHo = " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π (Rout ∥ RL) (CM,out + Cstray)" />} />
                        </span>
                      </EqBox>
                      <EqBox variant="final">
                        <span className="inline-flex items-center">
                          <Eq expr="fHo ≈ " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π (RC ∥ RL) (Cµ + Cstray)" />} />
                        </span>
                      </EqBox>
                    </>
                  }
                />
              </StepBlock>

              <StepBlock number="2" title="Overall Upper Cutoff Frequency (fH)" accent="indigo" compact>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Because Miller multiplication makes <MathFormula formula="CM,in" /> very large, the input corner frequency <MathFormula formula="fHi" /> is usually much lower than <MathFormula formula="fHo" /> and dominates the overall upper <MathFormula formula="−3 dB" /> cutoff frequency:
                </p>
                <DerivationBoard
                  heading="Overall Upper Cutoff Frequency (fH)"
                  subtitle="Applying the dominant-pole approximation with Miller capacitance expanded"
                  steps={[
                    {
                      label: 'Dominant-pole condition',
                      equation: <Eq expr="fH ≈ fHi" />,
                      supportTitle: 'Input pole dominance',
                      supportEquations: [<Eq key="a" expr="CT,in ≫ CT,out   ⇒   fHi ≪ fHo" />],
                      supportNote: 'External caps act as short circuits at high frequencies.',
                    },
                    {
                      label: 'Substitute input corner frequency fHi',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fH ≈ " />
                          <Frac num={<Eq expr="1" />} den={<Eq expr="2π · (RS ∥ Rin) · (Cπ + CM,in)" />} />
                        </span>
                      ),
                      supportTitle: 'Input RC pole (Part C)',
                      supportEquations: [
                        <span key="a" className="inline-flex items-center">
                          <Eq expr="fHi = " />
                          <Frac compact num={<Eq expr="1" />} den={<Eq expr="2π · (RS ∥ Rin) · (Cπ + CM,in)" />} />
                        </span>,
                      ],
                    },
                    {
                      label: 'Expand Miller input capacitance',
                      equation: (
                        <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                          <Eq expr="fH ≈ " />
                          <Frac
                            num={<Eq expr="1" />}
                            den={<Eq expr="2π · (RS ∥ Rin) · [ Cπ + Cµ · (1 + |Avmid|) ]" />}
                          />
                        </span>
                      ),
                      supportTitle: 'Miller input capacitance',
                      supportEquations: [<Eq key="a" expr="CM,in = Cµ · (1 + |Avmid|)" />],
                      supportNote: 'Higher midband gain magnifies Cµ and lowers fH.',
                    },
                  ]}
                  finalExpression={
                    <EqBox variant="final">
                      <span className="inline-flex items-center">
                        <Eq expr="fH ≈ fHi = " />
                        <Frac
                          num={<Eq expr="1" />}
                          den={<Eq expr="2π · (RS ∥ Rin) · [ Cπ + Cµ · (1 + |Avmid|) ]" />}
                        />
                      </span>
                    </EqBox>
                  }
                />
              </StepBlock>

              <StepBlock number="3" title="What About External Coupling & Bypass Capacitors?" accent="slate" compact>
                <p className="text-sm text-slate-700 leading-relaxed">
                  The amplifier has three large external capacitors:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                  <li>
                    <MathFormula formula="CC1" />: Input coupling capacitor.
                  </li>
                  <li>
                    <MathFormula formula="CC2" />: Output coupling capacitor.
                  </li>
                  <li>
                    <MathFormula formula="CE" />: Emitter bypass capacitor.
                  </li>
                </ul>
                <p className="text-sm text-slate-700 leading-relaxed">
                  These capacitors are generally in the <strong>microfarad (µF)</strong> range. At high frequencies, their reactances (<MathFormula formula="XC = 1 / (2πf·C)" />) are <strong>very small (near 0 Ω)</strong>, so they behave as <strong>short circuits</strong> and do not cause high-frequency roll-off.
                </p>
              </StepBlock>

              <StepBlock number="Summary" title="RC-Coupled Amplifier" accent="indigo" compact>
                <p className="text-sm text-slate-700 leading-relaxed">
                  An RC-coupled amplifier is an electronic circuit used to amplify weak AC signals, particularly in audio applications.
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                  <li>It uses a transistor to amplify the input signal.</li>
                  <li>A coupling capacitor transfers the amplified AC signal to the next circuit while blocking DC.</li>
                  <li>It provides good voltage gain and a reasonably flat frequency response in the mid-frequency range.</li>
                  <li>It is simple, economical and widely used for voltage amplification.</li>
                  <li>However, a single stage provides limited voltage gain and cannot drive low-impedance loads effectively.</li>
                </ul>
              </StepBlock>
            </div>
          </div>
        )}

        {/* Bottom Sequential Navigation Strip */}
        <div
          className={`${
            activeTab === 'lab' ? '' : primaryMode === 'ac' ? 'pt-3 border-t border-slate-200' : 'pt-4 border-t border-slate-200'
          } flex items-center justify-between gap-3`}
        >
          {prevTab ? (
            <button
              type="button"
              onClick={() => selectFlowStep(prevTab.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous: {formatProseNotation(prevTab.shortLabel, 'nav-prev')}</span>
            </button>
          ) : (
            <div />
          )}

          <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">
            {primaryMode === 'dc'
              ? 'Part 1 of 3 · DC Analysis'
              : primaryMode === 'lab'
              ? 'Part 3 of 3 · Laboratory Exercise'
              : `Part 2 of 3 · AC Analysis (${AC_SUB_TABS.findIndex((s) => s.id === acSubTab) + 1}/${AC_SUB_TABS.length})`}
          </span>

          {nextTab ? (
            <button
              type="button"
              onClick={() => selectFlowStep(nextTab.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1e3a5f] hover:bg-[#142944] text-xs font-semibold text-white transition-colors"
            >
              <span>
                {primaryMode === 'dc' ? (
                  'Go to AC Analysis'
                ) : (
                  <>Next: {formatProseNotation(nextTab.shortLabel, 'nav-next')}</>
                )}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div />
          )}
        </div>
      </div>
    </section>
  );
};
