import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Cpu,
  RotateCcw,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { MathFormula, renderSvgNotation } from './MathFormula';

type PrimaryAnalysisId = 'dc' | 'ac';
type AcSubTabId = 'midband' | 'low' | 'high';
type DerivationTabId = 'dc' | 'midband' | 'low' | 'high';

interface DerivationTabMeta {
  id: DerivationTabId;
  label: string;
  shortLabel: string;
}

const DERIVATION_FLOW: DerivationTabMeta[] = [
  { id: 'dc', label: '1. DC Analysis (Bias & Q-Point)', shortLabel: 'DC Analysis' },
  { id: 'midband', label: '2.1 Midband AC (Av, Ri, Ro)', shortLabel: 'AC · Midband' },
  { id: 'low', label: '2.2 Low-Frequency AC (fL)', shortLabel: 'AC · Low Freq (fL)' },
  { id: 'high', label: '2.3 High-Frequency AC (fH)', shortLabel: 'AC · High Freq (fH)' },
];

const AC_SUB_TABS: { id: AcSubTabId; label: string; shortLabel: string }[] = [
  { id: 'midband', label: '2.1 Midband AC (Av, Ri, Ro)', shortLabel: '2.1 Midband' },
  { id: 'low', label: '2.2 Low-Frequency AC (fL)', shortLabel: '2.2 Low Freq (fL)' },
  { id: 'high', label: '2.3 High-Frequency AC (fH & Miller)', shortLabel: '2.3 High Freq (fH)' },
];

export interface Topic5DerivationsProps {
  requestedMode?: { mode: PrimaryAnalysisId; nonce: number } | null;
}

interface StepBlockProps {
  number: string;
  title: string;
  accent?: 'slate' | 'indigo' | 'emerald' | 'amber' | 'sky';
  children: React.ReactNode;
}

const StepBlock: React.FC<StepBlockProps> = ({
  number,
  title,
  accent = 'slate',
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
    <div className={`rounded-xl border ${s.border} ${s.bg} p-4 space-y-2.5`}>
      <div className="flex items-center gap-2.5">
        <span
          className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-mono font-bold shrink-0 ${s.badge}`}
        >
          {number}
        </span>
        <h4 className="text-sm font-bold text-slate-900 leading-snug">{title}</h4>
      </div>
      <div className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-2">
        {children}
      </div>
    </div>
  );
};

/* ============================================================================
 * SVG 1A: STAGE 1 — BASIC RC-COUPLED CIRCUIT WITH DC RULES APPLIED
 * ==========================================================================*/
const BasicCircuitDcRulesSvg: React.FC = () => (
  <svg
    viewBox="0 0 360 225"
    className="w-full h-auto block"
    role="img"
    aria-label="Basic RC-coupled BJT amplifier showing AC input vi set to zero and coupling/bypass capacitors CC1, CC2, and CE replaced by open circuits at DC"
  >
    {/* +VCC Rail */}
    <line x1="108" y1="22" x2="236" y2="22" stroke="#b91c1c" strokeWidth="2.2" />
    <text x="242" y="26" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +{renderSvgNotation('VCC', 10.5)}
    </text>

    {/* Ground Rail */}
    <line x1="16" y1="202" x2="344" y2="202" stroke="#334155" strokeWidth="2" />

    {/* Muted AC Source vi = 0 */}
    <circle cx="32" cy="118" r="11" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2" />
    <text x="32" y="100" textAnchor="middle" fill="#64748b" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi = 0', 9.2)}
    </text>
    <line x1="32" y1="129" x2="32" y2="202" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <line x1="43" y1="118" x2="62" y2="118" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />

    {/* CC1 OPEN (Red X) */}
    <line x1="62" y1="106" x2="62" y2="130" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="70" y1="106" x2="70" y2="130" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="57" y1="108" x2="75" y2="128" stroke="#dc2626" strokeWidth="1.8" />
    <line x1="75" y1="108" x2="57" y2="128" stroke="#dc2626" strokeWidth="1.8" />
    <text x="66" y="98" textAnchor="middle" fill="#dc2626" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC1', 9.2)}
    </text>
    <text x="66" y="144" textAnchor="middle" fill="#dc2626" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OPEN
    </text>
    <line x1="70" y1="118" x2="108" y2="118" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />

    {/* Active Voltage Divider R1 & R2 */}
    <line x1="108" y1="22" x2="108" y2="44" stroke="#0f172a" strokeWidth="1.9" />
    <rect x="100" y="44" width="16" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="93" y="66" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1', 10)}
    </text>
    <line x1="108" y1="80" x2="108" y2="118" stroke="#0f172a" strokeWidth="1.9" />
    <circle cx="108" cy="118" r="3.4" fill="#0f172a" />

    <line x1="108" y1="118" x2="108" y2="142" stroke="#0f172a" strokeWidth="1.9" />
    <rect x="100" y="142" width="16" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="93" y="164" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R2', 10)}
    </text>
    <line x1="108" y1="178" x2="108" y2="202" stroke="#0f172a" strokeWidth="1.9" />

    {/* Base Wire to Q1 */}
    <line x1="108" y1="118" x2="164" y2="118" stroke="#0f172a" strokeWidth="1.9" />

    {/* Active Q1 */}
    <circle cx="180" cy="118" r="20" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <line x1="171" y1="105" x2="171" y2="131" stroke="#0f172a" strokeWidth="2.8" />
    <line x1="164" y1="118" x2="171" y2="118" stroke="#0f172a" strokeWidth="1.9" />
    <line x1="171" y1="112" x2="202" y2="100" stroke="#0f172a" strokeWidth="1.9" />
    <line x1="171" y1="124" x2="202" y2="136" stroke="#0f172a" strokeWidth="1.9" />
    <polygon points="193,131 200,136 191,137" fill="#0f172a" />
    <text x="158" y="98" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Q1', 10)}
    </text>

    {/* Active RC */}
    <line x1="202" y1="22" x2="202" y2="38" stroke="#0f172a" strokeWidth="1.9" />
    <rect x="194" y="38" width="16" height="36" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="187" y="60" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 10)}
    </text>
    <line x1="202" y1="74" x2="202" y2="100" stroke="#0f172a" strokeWidth="1.9" />
    <circle cx="202" cy="88" r="3.4" fill="#0f172a" />

    {/* Active RE */}
    <line x1="202" y1="136" x2="202" y2="152" stroke="#0f172a" strokeWidth="1.9" />
    <circle cx="202" cy="144" r="3.2" fill="#0f172a" />
    <rect x="194" y="152" width="16" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.9" />
    <text x="187" y="172" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE', 10)}
    </text>
    <line x1="202" y1="184" x2="202" y2="202" stroke="#0f172a" strokeWidth="1.9" />

    {/* CE OPEN (Red X) */}
    <line x1="202" y1="144" x2="252" y2="144" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <line x1="252" y1="144" x2="252" y2="164" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <line x1="241" y1="164" x2="263" y2="164" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="241" y1="172" x2="263" y2="172" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="242" y1="160" x2="262" y2="176" stroke="#dc2626" strokeWidth="1.8" />
    <line x1="262" y1="160" x2="242" y2="176" stroke="#dc2626" strokeWidth="1.8" />
    <line x1="252" y1="172" x2="252" y2="202" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <text x="268" y="167" fill="#dc2626" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CE', 9.2)}
    </text>
    <text x="268" y="179" fill="#dc2626" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OPEN
    </text>

    {/* CC2 OPEN (Red X) */}
    <line x1="202" y1="88" x2="256" y2="88" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <line x1="256" y1="76" x2="256" y2="100" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="264" y1="76" x2="264" y2="100" stroke="#dc2626" strokeWidth="2.4" />
    <line x1="251" y1="78" x2="269" y2="98" stroke="#dc2626" strokeWidth="1.8" />
    <line x1="269" y1="78" x2="251" y2="98" stroke="#dc2626" strokeWidth="1.8" />
    <text x="260" y="68" textAnchor="middle" fill="#dc2626" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC2', 9.2)}
    </text>
    <text x="260" y="114" textAnchor="middle" fill="#dc2626" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OPEN
    </text>
    <line x1="264" y1="88" x2="318" y2="88" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />

    {/* Muted Disconnected Load RL */}
    <line x1="318" y1="88" x2="318" y2="118" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <rect x="310" y="118" width="16" height="38" rx="3" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <line x1="318" y1="156" x2="318" y2="202" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
    <text x="332" y="136" fill="#64748b" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RL', 9.2)}
    </text>
    <text x="332" y="148" fill="#64748b" fontSize="8" fontFamily="IBM Plex Mono, monospace">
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
 * SVG 2A-0: HOW THE MIDBAND AC EQUIVALENT CIRCUIT IS DERIVED (3 STAGES)
 * ==========================================================================*/
const MidbandCircuitDerivationSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 242"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Three-stage visual derivation from the original RC-coupled BJT amplifier to grounding VCC and shorting capacitors, and finally replacing the BJT with the Hybrid-pi model"
  >
    <rect x="0" y="0" width="760" height="242" rx="8" fill="#ffffff" />

    {/* ==================== STAGE 1: ORIGINAL CIRCUIT ==================== */}
    <rect x="8" y="8" width="224" height="226" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.6" />
    <text x="120" y="26" textAnchor="middle" fill="#0f172a" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      STAGE 1: ORIGINAL CIRCUIT
    </text>

    {/* +VCC Top Rail */}
    <line x1="68" y1="52" x2="176" y2="52" stroke="#e11d48" strokeWidth="2.2" strokeDasharray="4 3" />
    <text x="122" y="44" textAnchor="middle" fill="#be123c" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('+VCC', 9.3)} → AC GND
    </text>

    {/* Ground rail */}
    <line x1="20" y1="196" x2="220" y2="196" stroke="#1e293b" strokeWidth="2.2" />

    {/* vi + CC1 */}
    <circle cx="29" cy="112" r="9" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
    <path d="M 24 112 Q 26.5 107 29 112 T 34 112" fill="none" stroke="#4f46e5" strokeWidth="1.5" />
    <text x="29" y="96" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 9.5)}
    </text>
    <line x1="29" y1="121" x2="29" y2="196" stroke="#475569" strokeWidth="1.5" />
    <line x1="38" y1="112" x2="50" y2="112" stroke="#4f46e5" strokeWidth="1.8" />
    <line x1="50" y1="101" x2="50" y2="123" stroke="#0284c7" strokeWidth="2.8" />
    <line x1="57" y1="101" x2="57" y2="123" stroke="#0284c7" strokeWidth="2.8" />
    <text x="53" y="94" textAnchor="middle" fill="#0369a1" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC1', 8.8)}
    </text>
    <line x1="57" y1="112" x2="116" y2="112" stroke="#1e293b" strokeWidth="1.8" />

    {/* R1 & R2 */}
    <line x1="83" y1="52" x2="83" y2="62" stroke="#1e293b" strokeWidth="1.8" />
    <rect x="76" y="62" width="14" height="30" rx="3" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" />
    <line x1="83" y1="92" x2="83" y2="132" stroke="#1e293b" strokeWidth="1.8" />
    <text x="71" y="81" textAnchor="end" fill="#be123c" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1', 9.3)}
    </text>
    <rect x="76" y="132" width="14" height="30" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="83" y1="162" x2="83" y2="196" stroke="#1e293b" strokeWidth="1.8" />
    <text x="71" y="151" textAnchor="end" fill="#0f172a" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R2', 9.3)}
    </text>

    {/* BJT Q1 */}
    <circle cx="128" cy="112" r="14" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="122" y1="103" x2="122" y2="121" stroke="#1e293b" strokeWidth="2.4" />
    <line x1="116" y1="112" x2="122" y2="112" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="122" y1="107" x2="144" y2="96" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="122" y1="117" x2="144" y2="128" stroke="#1e293b" strokeWidth="1.8" />
    <text x="114" y="137" textAnchor="middle" fill="#334155" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Q1', 9)}
    </text>

    {/* RC */}
    <line x1="144" y1="52" x2="144" y2="62" stroke="#1e293b" strokeWidth="1.8" />
    <rect x="137" y="62" width="14" height="28" rx="3" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" />
    <line x1="144" y1="90" x2="144" y2="96" stroke="#1e293b" strokeWidth="1.8" />
    <text x="156" y="80" fill="#be123c" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 9.3)}
    </text>

    {/* CC2 & RL */}
    <line x1="144" y1="96" x2="173" y2="96" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="173" y1="86" x2="173" y2="106" stroke="#0284c7" strokeWidth="2.8" />
    <line x1="179" y1="86" x2="179" y2="106" stroke="#0284c7" strokeWidth="2.8" />
    <text x="176" y="80" textAnchor="middle" fill="#0369a1" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC2', 8.8)}
    </text>
    <line x1="179" y1="96" x2="205" y2="96" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="205" y1="96" x2="205" y2="128" stroke="#1e293b" strokeWidth="1.8" />
    <rect x="198" y="128" width="14" height="34" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
    <line x1="205" y1="162" x2="205" y2="196" stroke="#1e293b" strokeWidth="1.8" />
    <text x="193" y="149" textAnchor="end" fill="#047857" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RL', 9.3)}
    </text>

    {/* RE || CE */}
    <line x1="144" y1="128" x2="144" y2="136" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="130" y1="136" x2="162" y2="136" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="130" y1="136" x2="130" y2="146" stroke="#1e293b" strokeWidth="1.6" />
    <rect x="123" y="146" width="14" height="26" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.6" />
    <line x1="130" y1="172" x2="130" y2="196" stroke="#1e293b" strokeWidth="1.6" />
    <text x="118" y="163" textAnchor="end" fill="#0f172a" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE', 8.8)}
    </text>
    <line x1="162" y1="136" x2="162" y2="156" stroke="#d97706" strokeWidth="1.8" />
    <line x1="154" y1="156" x2="170" y2="156" stroke="#d97706" strokeWidth="2.6" />
    <line x1="154" y1="163" x2="170" y2="163" stroke="#d97706" strokeWidth="2.6" />
    <line x1="162" y1="163" x2="162" y2="196" stroke="#d97706" strokeWidth="1.8" />
    <text x="174" y="163" fill="#b45309" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CE', 8.8)}
    </text>

    <text x="120" y="220" textAnchor="middle" fill="#475569" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Complete RC-coupled stage
    </text>

    {/* ARROW 1 -> 2 */}
    <line x1="236" y1="120" x2="253" y2="120" stroke="#4f46e5" strokeWidth="2.6" />
    <polygon points="250,114 261,120 250,126" fill="#4f46e5" />

    {/* ==================== STAGE 2: GROUND +VCC & SHORT CAPS ==================== */}
    <rect x="264" y="8" width="232" height="226" rx="10" fill="#eef2ff" fillOpacity="0.45" stroke="#818cf8" strokeWidth="1.6" />
    <text x="380" y="26" textAnchor="middle" fill="#312e81" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      STAGE 2: GROUND +VCC &amp; SHORT CAPS
    </text>

    {/* Ground rail */}
    <line x1="274" y1="196" x2="486" y2="196" stroke="#1e293b" strokeWidth="2.4" />

    {/* Input straight wire (CC1 shorted) */}
    <circle cx="279" cy="96" r="3.5" fill="#4f46e5" />
    <text x="279" y="86" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 9.5)}
    </text>
    <line x1="279" y1="96" x2="366" y2="96" stroke="#0284c7" strokeWidth="2.2" />

    {/* R1 folded down beside R2 -> R1 || R2 */}
    <rect x="298" y="44" width="60" height="18" rx="4" fill="#ffe4e6" stroke="#fda4af" strokeWidth="1.2" />
    <text x="328" y="56" textAnchor="middle" fill="#be123c" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1 ∥ R2', 9.3)}
    </text>
    <line x1="311" y1="96" x2="311" y2="118" stroke="#e11d48" strokeWidth="1.8" />
    <rect x="304" y="118" width="14" height="38" rx="3" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" />
    <line x1="311" y1="156" x2="311" y2="196" stroke="#e11d48" strokeWidth="1.8" />
    <text x="299" y="141" textAnchor="end" fill="#be123c" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1', 9.3)}
    </text>

    <line x1="343" y1="96" x2="343" y2="118" stroke="#1e293b" strokeWidth="1.8" />
    <rect x="336" y="118" width="14" height="38" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="343" y1="156" x2="343" y2="196" stroke="#1e293b" strokeWidth="1.8" />
    <text x="355" y="141" fill="#0f172a" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R2', 9.3)}
    </text>

    {/* BJT Q1 with Emitter shorted straight to GND */}
    <circle cx="384" cy="96" r="14" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="378" y1="87" x2="378" y2="105" stroke="#1e293b" strokeWidth="2.4" />
    <line x1="366" y1="96" x2="378" y2="96" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="378" y1="91" x2="400" y2="82" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="378" y1="101" x2="394" y2="114" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="394" y1="114" x2="394" y2="196" stroke="#d97706" strokeWidth="2.4" />
    <rect x="366" y="165" width="56" height="16" rx="4" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.2" />
    <text x="394" y="176" textAnchor="middle" fill="#b45309" fontSize="8.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CE', 8.3)}→GND
    </text>

    {/* Collector bus -> RC folded down beside RL */}
    <line x1="400" y1="82" x2="470" y2="82" stroke="#059669" strokeWidth="2.2" />
    <rect x="422" y="44" width="60" height="18" rx="4" fill="#d1fae5" stroke="#6ee7b7" strokeWidth="1.2" />
    <text x="452" y="56" textAnchor="middle" fill="#047857" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC ∥ RL', 9.3)}
    </text>

    <line x1="432" y1="82" x2="432" y2="118" stroke="#e11d48" strokeWidth="1.8" />
    <rect x="425" y="118" width="14" height="38" rx="3" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" />
    <line x1="432" y1="156" x2="432" y2="196" stroke="#e11d48" strokeWidth="1.8" />
    <text x="420" y="141" textAnchor="end" fill="#be123c" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 9.3)}
    </text>

    <line x1="468" y1="82" x2="468" y2="118" stroke="#059669" strokeWidth="1.8" />
    <rect x="461" y="118" width="14" height="38" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
    <line x1="468" y1="156" x2="468" y2="196" stroke="#059669" strokeWidth="1.8" />
    <text x="480" y="141" fill="#047857" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RL', 9.3)}
    </text>

    <text x="380" y="220" textAnchor="middle" fill="#3730a3" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Top ends of {renderSvgNotation('R1, RC', 9.2)} fold to GND
    </text>

    {/* ARROW 2 -> 3 */}
    <line x1="500" y1="120" x2="517" y2="120" stroke="#059669" strokeWidth="2.6" />
    <polygon points="514,114 525,120 514,126" fill="#059669" />

    {/* ==================== STAGE 3: REPLACE Q1 WITH HYBRID-π ==================== */}
    <rect x="528" y="8" width="224" height="226" rx="10" fill="#ecfdf5" fillOpacity="0.55" stroke="#34d399" strokeWidth="1.6" />
    <text x="640" y="26" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      STAGE 3: REPLACE Q1 WITH HYBRID-π
    </text>

    {/* Ground rail */}
    <line x1="538" y1="196" x2="742" y2="196" stroke="#1e293b" strokeWidth="2.4" />

    {/* Base bus */}
    <circle cx="542" cy="96" r="3.5" fill="#4f46e5" />
    <text x="542" y="84" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 9.5)}
    </text>
    <line x1="542" y1="96" x2="613" y2="96" stroke="#4f46e5" strokeWidth="2.2" />

    {/* R1 || R2 */}
    <line x1="571" y1="96" x2="571" y2="118" stroke="#1e293b" strokeWidth="1.8" />
    <rect x="564" y="118" width="14" height="38" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="571" y1="156" x2="571" y2="196" stroke="#1e293b" strokeWidth="1.8" />
    <text x="571" y="76" textAnchor="middle" fill="#0f172a" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1∥R2', 9.3)}
    </text>

    {/* rπ */}
    <line x1="613" y1="96" x2="613" y2="118" stroke="#4f46e5" strokeWidth="2" />
    <rect x="606" y="118" width="14" height="38" rx="3" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
    <line x1="613" y1="156" x2="613" y2="196" stroke="#4f46e5" strokeWidth="2" />
    <text x="613" y="76" textAnchor="middle" fill="#312e81" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('rπ', 10.2)}
    </text>

    {/* gm·vπ */}
    <line x1="662" y1="96" x2="662" y2="114" stroke="#059669" strokeWidth="2" />
    <polygon points="662,114 677,133 662,152 647,133" fill="#ffffff" stroke="#059669" strokeWidth="2" />
    <line x1="662" y1="122" x2="662" y2="143" stroke="#059669" strokeWidth="1.8" />
    <polygon points="658,139 666,139 662,147" fill="#059669" />
    <line x1="662" y1="152" x2="662" y2="196" stroke="#059669" strokeWidth="2" />
    <text x="662" y="76" textAnchor="middle" fill="#065f46" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vπ', 9.8)}
    </text>

    {/* Collector bus -> RC||RL -> vo */}
    <line x1="662" y1="96" x2="738" y2="96" stroke="#059669" strokeWidth="2.2" />
    <line x1="710" y1="96" x2="710" y2="118" stroke="#059669" strokeWidth="1.8" />
    <rect x="703" y="118" width="14" height="38" rx="3" fill="#ffffff" stroke="#059669" strokeWidth="1.8" />
    <line x1="710" y1="156" x2="710" y2="196" stroke="#059669" strokeWidth="1.8" />
    <text x="710" y="76" textAnchor="middle" fill="#047857" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC∥RL', 9.3)}
    </text>
    <circle cx="738" cy="96" r="3.8" fill="#059669" />
    <text x="738" y="115" textAnchor="middle" fill="#047857" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo', 10.2)}
    </text>

    <text x="640" y="220" textAnchor="middle" fill="#065f46" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Midband AC Equivalent Circuit
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2A: CLEARLY LABELLED MIDBAND AC EQUIVALENT CIRCUIT (BJT HYBRID-π)
 * ==========================================================================*/
const MidbandAcEquivalentSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 282"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Midband AC equivalent circuit of the RC-coupled BJT amplifier showing input voltage vi continuously connected through parallel bias resistors R1 and R2 into Base B of the BJT Hybrid-pi model (r-pi and gm v-pi), Emitter E connected to AC ground, and Collector C connected through parallel RC and RL to output terminals vo"
  >
    <rect x="0" y="0" width="760" height="282" rx="8" fill="#ffffff" />

    {/* BJT Small-Signal Hybrid-π Background Box (drawn FIRST so all wires stay continuous on top) */}
    <rect x="274" y="20" width="234" height="204" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />
    <text x="391" y="39" textAnchor="middle" fill="#1e3a5f" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      BJT HYBRID-π MODEL
    </text>

    {/* Common AC Ground Rail + Standard Ground Symbol */}
    <line x1="56" y1="224" x2="706" y2="224" stroke="#1e293b" strokeWidth="2.6" />
    <line x1="391" y1="224" x2="391" y2="236" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="377" y1="236" x2="405" y2="236" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="382" y1="241" x2="400" y2="241" stroke="#1e293b" strokeWidth="2" />
    <line x1="387" y1="246" x2="395" y2="246" stroke="#1e293b" strokeWidth="1.8" />
    <text x="391" y="268" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      COMMON AC GROUND ({renderSvgNotation('+VCC → 0 V', 11)}, {renderSvgNotation('CC1 & CC2', 11)} shorted, {renderSvgNotation('RE', 11)} bypassed by {renderSvgNotation('CE', 11)})
    </text>

    {/* Continuous Input Bus: vi -> R1 -> R2 -> Base (B) */}
    <line x1="56" y1="82" x2="326" y2="82" stroke="#4f46e5" strokeWidth="2.6" />

    {/* AC Input Voltage Source vi */}
    <line x1="56" y1="82" x2="56" y2="134" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="56" cy="152" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
    <path d="M 46 152 Q 51 143 56 152 T 66 152" fill="none" stroke="#4f46e5" strokeWidth="2.2" />
    <line x1="56" y1="170" x2="56" y2="224" stroke="#1e293b" strokeWidth="2.2" />
    <text x="41" y="125" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +
    </text>
    <text x="29" y="157" textAnchor="end" fill="#4338ca" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 13.5)}
    </text>
    <text x="41" y="187" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      −
    </text>

    {/* Bias Resistor R1 (standard zig-zag) */}
    <circle cx="136" cy="82" r="3.6" fill="#4f46e5" />
    <line x1="136" y1="82" x2="136" y2="128" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 136 128 L 128 132 L 144 140 L 128 148 L 144 156 L 128 164 L 144 172 L 136 176"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="136" y1="176" x2="136" y2="224" stroke="#1e293b" strokeWidth="2.2" />
    <circle cx="136" cy="224" r="3.4" fill="#1e293b" />
    <text x="119" y="156" textAnchor="end" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1', 12.5)}
    </text>

    {/* Bias Resistor R2 (standard zig-zag) */}
    <circle cx="206" cy="82" r="3.6" fill="#4f46e5" />
    <line x1="206" y1="82" x2="206" y2="128" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 206 128 L 198 132 L 214 140 L 198 148 L 214 156 L 198 164 L 214 172 L 206 176"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="206" y1="176" x2="206" y2="224" stroke="#1e293b" strokeWidth="2.2" />
    <circle cx="206" cy="224" r="3.4" fill="#1e293b" />
    <text x="223" y="156" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R2', 12.5)}
    </text>

    {/* Base Current Arrow ib -> entering Base (B) */}
    <line x1="234" y1="70" x2="262" y2="70" stroke="#4f46e5" strokeWidth="2" />
    <polygon points="258,65 268,70 258,75" fill="#4f46e5" />
    <text x="249" y="61" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ib', 11)}
    </text>

    {/* Base Node B & rπ (standard zig-zag) */}
    <circle cx="326" cy="82" r="4.5" fill="#4f46e5" />
    <text x="326" y="66" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Base (B)
    </text>
    <line x1="326" y1="82" x2="326" y2="128" stroke="#4f46e5" strokeWidth="2.4" />
    <path
      d="M 326 128 L 318 132 L 334 140 L 318 148 L 334 156 L 318 164 L 334 172 L 326 176"
      fill="none"
      stroke="#4f46e5"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <line x1="326" y1="176" x2="326" y2="224" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="326" cy="224" r="3.6" fill="#1e293b" />
    <text x="309" y="156" textAnchor="end" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('rπ', 13)}
    </text>
    {/* Vertical + vπ - polarity across rπ */}
    <text x="348" y="124" textAnchor="middle" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +
    </text>
    <text x="348" y="156" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vπ', 12)}
    </text>
    <text x="348" y="188" textAnchor="middle" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      −
    </text>

    {/* Collector Node C & Dependent Current Source gm·vπ */}
    <circle cx="454" cy="82" r="4.5" fill="#059669" />
    <text x="454" y="66" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Collector (C)
    </text>
    <line x1="454" y1="82" x2="454" y2="122" stroke="#059669" strokeWidth="2.4" />
    <polygon points="454,122 480,152 454,182 428,152" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
    <line x1="454" y1="134" x2="454" y2="165" stroke="#059669" strokeWidth="2.4" />
    <polygon points="448,160 460,160 454,171" fill="#059669" />
    <line x1="454" y1="182" x2="454" y2="224" stroke="#059669" strokeWidth="2.4" />
    <circle cx="454" cy="224" r="3.6" fill="#1e293b" />
    <text x="421" y="156" textAnchor="end" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vπ', 12)}
    </text>

    {/* Emitter (E) Node Label cleanly centered in open space */}
    <circle cx="391" cy="224" r="3.6" fill="#1e293b" />
    <text x="391" y="212" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E)
    </text>

    {/* Continuous Output Bus: Collector (C) -> RC -> RL -> vo */}
    <line x1="454" y1="82" x2="706" y2="82" stroke="#059669" strokeWidth="2.6" />

    {/* Collector Resistor RC (standard zig-zag) */}
    <circle cx="562" cy="82" r="3.6" fill="#059669" />
    <line x1="562" y1="82" x2="562" y2="128" stroke="#1e293b" strokeWidth="2.2" />
    <path
      d="M 562 128 L 554 132 L 570 140 L 554 148 L 570 156 L 554 164 L 570 172 L 562 176"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="562" y1="176" x2="562" y2="224" stroke="#1e293b" strokeWidth="2.2" />
    <circle cx="562" cy="224" r="3.4" fill="#1e293b" />
    <text x="545" y="156" textAnchor="end" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 12.5)}
    </text>

    {/* Load Resistor RL (standard zig-zag) */}
    <circle cx="640" cy="82" r="3.6" fill="#059669" />
    <line x1="640" y1="82" x2="640" y2="128" stroke="#059669" strokeWidth="2.4" />
    <path
      d="M 640 128 L 632 132 L 648 140 L 632 148 L 648 156 L 632 164 L 648 172 L 640 176"
      fill="none"
      stroke="#059669"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <line x1="640" y1="176" x2="640" y2="224" stroke="#059669" strokeWidth="2.4" />
    <circle cx="640" cy="224" r="3.4" fill="#1e293b" />
    <text x="623" y="156" textAnchor="end" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RL', 12.5)}
    </text>

    {/* Output Terminals + vo - */}
    <circle cx="706" cy="82" r="4.8" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
    <circle cx="706" cy="224" r="4.8" fill="#ffffff" stroke="#1e293b" strokeWidth="2.4" />
    <text x="706" y="114" textAnchor="middle" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +
    </text>
    <text x="706" y="157" textAnchor="middle" fill="#047857" fontSize="14.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo', 14.5)}
    </text>
    <text x="706" y="200" textAnchor="middle" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      −
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2B: MIDBAND VOLTAGE GAIN OUTPUT LOOP & 180° PHASE REVERSAL
 * ==========================================================================*/
const MidbandGainCircuitSvg: React.FC = () => (
  <svg
    viewBox="0 0 720 228"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Output circuit showing dependent current source gm v-pi driving parallel combination RC and RL to produce inverted output voltage vo, alongside input and output waveforms illustrating 180-degree phase reversal"
  >
    <rect x="0" y="0" width="720" height="228" rx="8" fill="#ffffff" />

    {/* LEFT PANEL: OUTPUT CIRCUIT */}
    <rect x="8" y="8" width="386" height="212" rx="10" fill="#ecfdf5" fillOpacity="0.45" stroke="#34d399" strokeWidth="1.6" />
    <text x="201" y="28" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      1. COLLECTOR OUTPUT CIRCUIT
    </text>

    {/* Collector Top Bus */}
    <line x1="106" y1="68" x2="318" y2="68" stroke="#059669" strokeWidth="2.4" />
    <circle cx="318" cy="68" r="4.5" fill="#e11d48" />
    <text x="328" y="73" fill="#be123c" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo', 12.5)}
    </text>

    {/* Current arrow pointing left on top wire */}
    <line x1="178" y1="56" x2="216" y2="56" stroke="#e11d48" strokeWidth="2" />
    <polygon points="182,51 172,56 182,61" fill="#e11d48" />
    <text x="197" y="48" textAnchor="middle" fill="#be123c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ic = gm·vπ', 10)}
    </text>

    {/* Ground Rail */}
    <line x1="34" y1="184" x2="370" y2="184" stroke="#1e293b" strokeWidth="2.6" />
    <text x="201" y="206" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      AC GROUND (0 V)
    </text>

    {/* Dependent Current Source gm·vπ */}
    <line x1="106" y1="68" x2="106" y2="96" stroke="#059669" strokeWidth="2.2" />
    <polygon points="106,96 128,122 106,148 84,122" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <line x1="106" y1="107" x2="106" y2="135" stroke="#e11d48" strokeWidth="2.4" />
    <polygon points="100,130 112,130 106,141" fill="#e11d48" />
    <line x1="106" y1="148" x2="106" y2="184" stroke="#059669" strokeWidth="2.2" />
    <text x="76" y="120" textAnchor="end" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vπ', 11)}
    </text>
    <text x="76" y="136" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      (pulls ↓)
    </text>

    {/* Effective Load RC || RL */}
    <line x1="274" y1="68" x2="274" y2="96" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="262" y="96" width="24" height="54" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="274" y1="150" x2="274" y2="184" stroke="#1e293b" strokeWidth="2.2" />

    {/* Upward current arrow beside RC || RL */}
    <line x1="242" y1="148" x2="242" y2="102" stroke="#e11d48" strokeWidth="2.4" />
    <polygon points="236,107 248,107 242,96" fill="#e11d48" />
    <text x="233" y="122" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      flows ↑
    </text>
    <text x="233" y="136" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      from 0 V
    </text>

    {/* Polarity signs */}
    <text x="296" y="103" fill="#be123c" fontSize="14" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
      −
    </text>
    <text x="296" y="128" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC ∥ RL', 11)}
    </text>
    <text x="296" y="156" fill="#047857" fontSize="14" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
      +
    </text>

    {/* RIGHT PANEL: 180° PHASE REVERSAL WAVEFORMS */}
    <rect x="406" y="8" width="306" height="212" rx="10" fill="#eef2ff" fillOpacity="0.45" stroke="#818cf8" strokeWidth="1.6" />
    <text x="559" y="28" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      2. 180° PHASE REVERSAL
    </text>

    {/* Input sine wave vi */}
    <text x="424" y="54" fill="#4338ca" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Input {renderSvgNotation('vi', 10.5)} (small)
    </text>
    <line x1="424" y1="84" x2="692" y2="84" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
    <path
      d="M 434 84 Q 466 56 498 84 T 562 84 T 626 84 T 690 84"
      fill="none"
      stroke="#4f46e5"
      strokeWidth="2.4"
    />
    <text x="466" y="64" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +
    </text>
    <text x="530" y="102" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      −
    </text>

    {/* Output inverted sine wave vo */}
    <text x="424" y="128" fill="#be123c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Output {renderSvgNotation('vo', 10.5)} (amplified &amp; inverted)
    </text>
    <line x1="424" y1="164" x2="692" y2="164" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
    <path
      d="M 434 164 Q 466 202 498 164 T 562 164 T 626 164 T 690 164"
      fill="none"
      stroke="#e11d48"
      strokeWidth="2.6"
    />
    <text x="466" y="196" textAnchor="middle" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      −
    </text>
    <text x="530" y="142" textAnchor="middle" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +
    </text>

    <text x="559" y="211" textAnchor="middle" fill="#312e81" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 9.8)} positive (+) ⇒ {renderSvgNotation('vo', 9.8)} negative (−)
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2C: INPUT RESISTANCE CIRCUIT (Ri = R1 || R2 || rπ)
 * ==========================================================================*/
const InputResistanceSvg: React.FC = () => (
  <svg
    viewBox="0 0 420 246"
    className="w-full max-w-lg mx-auto h-auto block"
    role="img"
    aria-label="Simple AC input circuit showing input voltage vi, input current ii, look-in resistance Ri, and parallel branches R1, R2, and r-pi connected to AC ground"
  >
    <rect x="0" y="0" width="420" height="246" rx="8" fill="#ffffff" />

    <rect x="8" y="8" width="404" height="230" rx="10" fill="#eef2ff" fillOpacity="0.4" stroke="#818cf8" strokeWidth="1.6" />
    <text x="210" y="29" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      INPUT RESISTANCE CIRCUIT ({renderSvgNotation('Ri', 11.5)})
    </text>

    {/* AC Ground Rail */}
    <line x1="24" y1="198" x2="396" y2="198" stroke="#1e293b" strokeWidth="2.4" />

    {/* Input Bus */}
    <line x1="56" y1="84" x2="342" y2="84" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="56" cy="84" r="4.5" fill="#4f46e5" />
    <text x="45" y="88" textAnchor="end" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 12.5)}
    </text>

    {/* Total input current ii -> */}
    <line x1="70" y1="70" x2="112" y2="70" stroke="#4f46e5" strokeWidth="2" />
    <polygon points="108,65 118,70 108,75" fill="#4f46e5" />
    <text x="93" y="61" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ii', 11.5)}
    </text>

    {/* Look-in indicator Ri -> */}
    <line x1="58" y1="118" x2="100" y2="118" stroke="#4338ca" strokeWidth="2.2" />
    <polygon points="96,113 107,118 96,123" fill="#4338ca" />
    <text x="82" y="138" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Ri = vi / ii', 11)}
    </text>

    {/* Branch 1: R1 */}
    <line x1="172" y1="84" x2="172" y2="118" stroke="#1e293b" strokeWidth="2" />
    <rect x="162" y="118" width="20" height="46" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <line x1="172" y1="164" x2="172" y2="198" stroke="#1e293b" strokeWidth="2" />
    <text x="156" y="106" textAnchor="end" fill="#4f46e5" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓{renderSvgNotation('i1', 10.5)}
    </text>
    <text x="156" y="146" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1', 12)}
    </text>

    {/* Branch 2: R2 */}
    <line x1="256" y1="84" x2="256" y2="118" stroke="#1e293b" strokeWidth="2" />
    <rect x="246" y="118" width="20" height="46" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <line x1="256" y1="164" x2="256" y2="198" stroke="#1e293b" strokeWidth="2" />
    <text x="240" y="106" textAnchor="end" fill="#4f46e5" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓{renderSvgNotation('i2', 10.5)}
    </text>
    <text x="240" y="146" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R2', 12)}
    </text>

    {/* Branch 3: rπ */}
    <line x1="342" y1="84" x2="342" y2="118" stroke="#4f46e5" strokeWidth="2.2" />
    <rect x="332" y="118" width="20" height="46" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
    <line x1="342" y1="164" x2="342" y2="198" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="326" y="106" textAnchor="end" fill="#4f46e5" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓{renderSvgNotation('ib', 10.5)}
    </text>
    <text x="360" y="145" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('rπ', 12.5)}
    </text>

    <text x="210" y="224" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Ri = R1 ∥ R2 ∥ rπ', 11.5)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2D: OUTPUT RESISTANCE CIRCUIT (Ro = RC || ro ≈ RC)
 * ==========================================================================*/
const OutputResistanceSvg: React.FC = () => (
  <svg
    viewBox="0 0 432 248"
    className="w-full max-w-lg mx-auto h-auto block"
    role="img"
    aria-label="Output resistance test circuit showing AC input vi set to zero, dependent source gm v-pi open-circuited, load RL disconnected, and test source vx driving RC in parallel with ro"
  >
    <rect x="0" y="0" width="432" height="248" rx="8" fill="#ffffff" />

    <rect x="8" y="8" width="416" height="232" rx="10" fill="#ecfdf5" fillOpacity="0.45" stroke="#34d399" strokeWidth="1.6" />
    <text x="216" y="29" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OUTPUT RESISTANCE CIRCUIT ({renderSvgNotation('Ro', 11.5)})
    </text>

    {/* AC Ground Rail */}
    <line x1="22" y1="198" x2="408" y2="198" stroke="#1e293b" strokeWidth="2.4" />

    {/* Left sub-box: gm·vπ is OPEN */}
    <rect x="22" y="46" width="124" height="140" rx="8" fill="#fff1f2" fillOpacity="0.7" stroke="#fda4af" strokeWidth="1.4" strokeDasharray="4 3" />
    <text x="84" y="64" textAnchor="middle" fill="#be123c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Set {renderSvgNotation('vi = 0 V', 10)}
    </text>
    <text x="84" y="79" textAnchor="middle" fill="#be123c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ⇒ {renderSvgNotation('vπ = 0 V', 10)}
    </text>
    <polygon points="84,94 104,116 84,138 64,116" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="4 3" />
    <line x1="66" y1="98" x2="102" y2="134" stroke="#e11d48" strokeWidth="2" />
    <text x="84" y="158" textAnchor="middle" fill="#be123c" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vπ = 0 A', 9.8)}
    </text>
    <text x="84" y="173" textAnchor="middle" fill="#9f1239" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      (OPEN CIRCUIT)
    </text>

    {/* Collector Test Bus */}
    <line x1="176" y1="84" x2="386" y2="84" stroke="#059669" strokeWidth="2.4" />

    {/* ro (dashed, neglected) */}
    <line x1="198" y1="84" x2="198" y2="118" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
    <rect x="188" y="118" width="20" height="46" rx="4" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
    <line x1="198" y1="164" x2="198" y2="198" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
    <text x="198" y="64" textAnchor="middle" fill="#475569" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ro', 11.5)}
    </text>
    <text x="198" y="76" textAnchor="middle" fill="#64748b" fontSize="8.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      (very large)
    </text>

    {/* RC */}
    <line x1="270" y1="84" x2="270" y2="118" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="260" y="118" width="20" height="46" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="270" y1="164" x2="270" y2="198" stroke="#1e293b" strokeWidth="2.2" />
    <text x="270" y="70" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 12.5)}
    </text>

    {/* Look-back indicator <- Ro */}
    <line x1="304" y1="112" x2="340" y2="112" stroke="#0f766e" strokeWidth="2.2" />
    <polygon points="308,107 297,112 308,117" fill="#0f766e" />
    <text x="320" y="131" textAnchor="middle" fill="#0f766e" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ← {renderSvgNotation('Ro', 11.5)}
    </text>

    {/* Test current <- ix */}
    <line x1="322" y1="70" x2="362" y2="70" stroke="#059669" strokeWidth="2" />
    <polygon points="326,65 316,70 326,75" fill="#059669" />
    <text x="342" y="61" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ix', 11)}
    </text>
    <text x="382" y="54" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ({renderSvgNotation('RL', 9)} removed)
    </text>

    {/* Test Voltage Source vx */}
    <line x1="386" y1="84" x2="386" y2="126" stroke="#059669" strokeWidth="2.2" />
    <circle cx="386" cy="142" r="16" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <text x="386" y="139" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +
    </text>
    <text x="386" y="153" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      −
    </text>
    <line x1="386" y1="158" x2="386" y2="198" stroke="#059669" strokeWidth="2.2" />
    <text x="364" y="147" textAnchor="end" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vx', 12)}
    </text>

    <text x="216" y="226" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Ro = RC ∥ ro ≈ RC', 11)}   (neglecting {renderSvgNotation('ro', 11)})
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2E: CONCEPTUAL DIAGRAM — EMITTER BYPASS CAPACITOR (CE) REMOVED
 * ==========================================================================*/
const UnbypassedConceptSvg: React.FC = () => (
  <svg
    viewBox="0 0 560 184"
    className="w-full max-w-2xl mx-auto h-auto block"
    role="img"
    aria-label="Conceptual diagram showing the emitter resistor RE remaining in the AC path to ground when emitter bypass capacitor CE is removed, causing emitter degeneration that reduces voltage gain and increases input resistance"
  >
    <rect x="0" y="0" width="560" height="184" rx="8" fill="#ffffff" />

    {/* Left: Emitter Path without CE */}
    <rect x="8" y="8" width="262" height="168" rx="10" fill="#fffbeb" fillOpacity="0.55" stroke="#fbbf24" strokeWidth="1.6" />
    <text x="139" y="28" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      WHEN {renderSvgNotation('CE', 10.5)} IS REMOVED
    </text>

    {/* Emitter Node */}
    <circle cx="96" cy="54" r="4.5" fill="#d97706" />
    <text x="108" y="58" fill="#92400e" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E)
    </text>

    {/* RE in AC Path */}
    <line x1="96" y1="54" x2="96" y2="76" stroke="#d97706" strokeWidth="2.4" />
    <rect x="85" y="76" width="22" height="52" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="2.4" />
    <line x1="96" y1="128" x2="96" y2="152" stroke="#d97706" strokeWidth="2.4" />
    <text x="74" y="106" textAnchor="end" fill="#92400e" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE', 12)}
    </text>
    <text x="116" y="96" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓ AC emitter
    </text>
    <text x="116" y="110" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      current ({renderSvgNotation('ie', 10)})
    </text>
    <text x="116" y="125" fill="#b45309" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      opposes {renderSvgNotation('vi', 9.5)}
    </text>

    {/* Open/Removed CE branch */}
    <line x1="96" y1="62" x2="218" y2="62" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />
    <line x1="218" y1="62" x2="218" y2="90" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />
    <line x1="218" y1="124" x2="218" y2="152" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />
    <text x="218" y="106" textAnchor="middle" fill="#e11d48" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CE', 10)} removed
    </text>
    <text x="218" y="119" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      (no bypass)
    </text>

    {/* Ground rail */}
    <line x1="42" y1="152" x2="246" y2="152" stroke="#1e293b" strokeWidth="2.4" />
    <text x="144" y="168" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      AC GROUND
    </text>

    {/* Arrow */}
    <line x1="276" y1="92" x2="298" y2="92" stroke="#d97706" strokeWidth="2.6" />
    <polygon points="295,86 306,92 295,98" fill="#d97706" />

    {/* Right: Effects Card */}
    <rect x="312" y="8" width="240" height="168" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.6" />
    <text x="432" y="30" textAnchor="middle" fill="#102a4c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      EMITTER DEGENERATION
    </text>

    <rect x="328" y="46" width="208" height="48" rx="7" fill="#fff1f2" stroke="#fda4af" strokeWidth="1.3" />
    <text x="432" y="66" textAnchor="middle" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Voltage Gain ({renderSvgNotation('Av', 11)}) ↓
    </text>
    <text x="432" y="83" textAnchor="middle" fill="#881337" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      Decreases (more stable)
    </text>

    <rect x="328" y="108" width="208" height="48" rx="7" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.3" />
    <text x="432" y="128" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Input Resistance ({renderSvgNotation('Ri', 11)}) ↑
    </text>
    <text x="432" y="145" textAnchor="middle" fill="#064e3b" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      Increases (less loading)
    </text>
  </svg>
);

/* ============================================================================
 * SVG 3: LOW-FREQUENCY EQUIVALENT CIRCUIT (3 EXTERNAL HIGH-PASS POLES)
 * ==========================================================================*/
const LowFreqEquivalentSvg: React.FC = () => (
  <svg
    viewBox="0 0 740 296"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Low-frequency AC equivalent circuit highlighting the three external capacitor networks: input CC1, emitter bypass CE, and output CC2"
  >
    {/* Crisp White Background */}
    <rect x="0" y="0" width="740" height="296" rx="8" fill="#ffffff" />

    {/* Ground Bus */}
    <line x1="20" y1="252" x2="720" y2="252" stroke="#1e293b" strokeWidth="2.8" />

    {/* Highlight Box A: Input Coupling Capacitor fLi */}
    <rect x="66" y="40" width="184" height="202" rx="12" fill="#e0f2fe" fillOpacity="0.45" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="5 4" />
    <text x="158" y="27" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      A: {renderSvgNotation('fLi', 12)} ({renderSvgNotation('CC1', 12)})
    </text>

    {/* Highlight Box C: Emitter Bypass Capacitor fLE */}
    <rect x="276" y="154" width="188" height="90" rx="12" fill="#fef3c7" fillOpacity="0.55" stroke="#d97706" strokeWidth="1.8" strokeDasharray="5 4" />
    <text x="370" y="278" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      C: {renderSvgNotation('fLE', 12)} ({renderSvgNotation('CE', 12)} ∥ {renderSvgNotation('RE', 12)})
    </text>

    {/* Highlight Box B: Output Coupling Capacitor fLo */}
    <rect x="498" y="40" width="194" height="202" rx="12" fill="#ecfdf5" fillOpacity="0.55" stroke="#059669" strokeWidth="1.8" strokeDasharray="5 4" />
    <text x="595" y="27" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      B: {renderSvgNotation('fLo', 12)} ({renderSvgNotation('CC2', 12)})
    </text>

    {/* Source vs */}
    <circle cx="42" cy="166" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
    <path d="M 33 166 Q 37.5 158 42 166 T 51 166" fill="none" stroke="#4f46e5" strokeWidth="2" />
    <text x="42" y="140" textAnchor="middle" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vs', 12.5)}
    </text>
    <line x1="42" y1="182" x2="42" y2="252" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="42" y1="150" x2="42" y2="86" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="42" y1="86" x2="78" y2="86" stroke="#1e293b" strokeWidth="2.2" />

    {/* Rs */}
    <rect x="78" y="75" width="44" height="22" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <text x="100" y="64" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Rs', 12)}
    </text>
    <line x1="122" y1="86" x2="148" y2="86" stroke="#1e293b" strokeWidth="2.2" />

    {/* CC1 */}
    <line x1="148" y1="68" x2="148" y2="104" stroke="#0284c7" strokeWidth="3.6" />
    <line x1="160" y1="68" x2="160" y2="104" stroke="#0284c7" strokeWidth="3.6" />
    <text x="154" y="60" textAnchor="middle" fill="#0369a1" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC1', 12.5)}
    </text>
    <line x1="160" y1="86" x2="304" y2="86" stroke="#1e293b" strokeWidth="2.2" />

    {/* RB = R1 || R2 (label placed cleanly to the left of resistor body) */}
    <line x1="216" y1="86" x2="216" y2="130" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="205" y="130" width="22" height="52" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="216" y1="182" x2="216" y2="252" stroke="#1e293b" strokeWidth="2.2" />
    <text x="197" y="160" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1 ∥ R2', 11.5)}
    </text>

    {/* rπ */}
    <line x1="304" y1="86" x2="304" y2="104" stroke="#4f46e5" strokeWidth="2.2" />
    <rect x="293" y="104" width="22" height="44" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="323" y="130" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('rπ', 12.5)}
    </text>
    <line x1="304" y1="148" x2="304" y2="168" stroke="#4f46e5" strokeWidth="2.2" />

    {/* gm·vπ */}
    <line x1="430" y1="86" x2="430" y2="98" stroke="#059669" strokeWidth="2.2" />
    <polygon points="430,98 452,124 430,150 408,124" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <line x1="430" y1="110" x2="430" y2="136" stroke="#059669" strokeWidth="2.2" />
    <polygon points="425,132 435,132 430,141" fill="#059669" />
    <text x="430" y="70" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vπ', 12.5)}
    </text>
    <line x1="430" y1="150" x2="430" y2="168" stroke="#059669" strokeWidth="2.2" />

    {/* Shared Emitter Bus -> RE || CE */}
    <line x1="304" y1="168" x2="430" y2="168" stroke="#d97706" strokeWidth="2.6" />
    {/* RE */}
    <line x1="334" y1="168" x2="334" y2="186" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="323" y="186" width="22" height="44" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="334" y1="230" x2="334" y2="252" stroke="#1e293b" strokeWidth="2.2" />
    <text x="315" y="212" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE', 12)}
    </text>

    {/* CE */}
    <line x1="404" y1="168" x2="404" y2="201" stroke="#d97706" strokeWidth="2.4" />
    <line x1="388" y1="201" x2="420" y2="201" stroke="#d97706" strokeWidth="3.6" />
    <line x1="388" y1="213" x2="420" y2="213" stroke="#d97706" strokeWidth="3.6" />
    <line x1="404" y1="213" x2="404" y2="252" stroke="#d97706" strokeWidth="2.4" />
    <text x="428" y="212" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CE', 12)}
    </text>

    {/* Collector Bus to RC, CC2, RL */}
    <line x1="430" y1="86" x2="584" y2="86" stroke="#059669" strokeWidth="2.4" />

    {/* RC (label placed cleanly to the right of resistor body) */}
    <line x1="530" y1="86" x2="530" y2="130" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="519" y="130" width="22" height="52" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="530" y1="182" x2="530" y2="252" stroke="#1e293b" strokeWidth="2.2" />
    <text x="549" y="160" textAnchor="start" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 12)}
    </text>

    {/* CC2 */}
    <line x1="584" y1="68" x2="584" y2="104" stroke="#059669" strokeWidth="3.6" />
    <line x1="596" y1="68" x2="596" y2="104" stroke="#059669" strokeWidth="3.6" />
    <text x="590" y="60" textAnchor="middle" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC2', 12.5)}
    </text>
    <line x1="596" y1="86" x2="704" y2="86" stroke="#059669" strokeWidth="2.4" />

    {/* RL (label placed cleanly to the left of resistor body) */}
    <line x1="658" y1="86" x2="658" y2="130" stroke="#059669" strokeWidth="2.2" />
    <rect x="647" y="130" width="22" height="52" rx="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <line x1="658" y1="182" x2="658" y2="252" stroke="#059669" strokeWidth="2.2" />
    <text x="639" y="160" textAnchor="end" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RL', 12)}
    </text>

    {/* vo */}
    <circle cx="704" cy="86" r="4.8" fill="#059669" />
    <text x="714" y="91" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo', 13.5)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 4: HIGH-FREQUENCY HYBRID-π & MILLER'S THEOREM TRANSFORMATION
 * ==========================================================================*/
const HighFreqMillerSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 298"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="High-frequency hybrid-pi model showing base-collector capacitance C-mu split by Miller's Theorem into amplified input capacitance CM,in and output capacitance CM,out"
  >
    {/* Crisp White Background */}
    <rect x="0" y="0" width="760" height="298" rx="8" fill="#ffffff" />

    {/* LEFT PANEL: ORIGINAL BRIDGING Cµ */}
    <rect x="12" y="12" width="322" height="274" rx="12" fill="#fffbeb" fillOpacity="0.6" stroke="#f59e0b" strokeWidth="1.8" />
    <text x="173" y="36" textAnchor="middle" fill="#92400e" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      1. BRIDGING {renderSvgNotation('Cµ', 12)} (BASE TO COLLECTOR)
    </text>

    {/* Ground rail left */}
    <line x1="28" y1="246" x2="318" y2="246" stroke="#1e293b" strokeWidth="2.6" />

    {/* Base node */}
    <circle cx="94" cy="112" r="4.8" fill="#4f46e5" />
    <text x="80" y="106" textAnchor="end" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vπ', 12.5)}
    </text>

    {/* Cπ to ground (label cleanly to the left) */}
    <line x1="94" y1="112" x2="94" y2="166" stroke="#4f46e5" strokeWidth="2.2" />
    <line x1="78" y1="166" x2="110" y2="166" stroke="#4f46e5" strokeWidth="3.4" />
    <line x1="78" y1="178" x2="110" y2="178" stroke="#4f46e5" strokeWidth="3.4" />
    <line x1="94" y1="178" x2="94" y2="246" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="70" y="177" textAnchor="end" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Cπ', 12.5)}
    </text>

    {/* Bridging Cµ between Base (94,112) and Collector (264,112) */}
    <line x1="94" y1="112" x2="172" y2="112" stroke="#d97706" strokeWidth="2.4" />
    <line x1="172" y1="94" x2="172" y2="130" stroke="#d97706" strokeWidth="3.8" />
    <line x1="186" y1="94" x2="186" y2="130" stroke="#d97706" strokeWidth="3.8" />
    <line x1="186" y1="112" x2="264" y2="112" stroke="#d97706" strokeWidth="2.4" />
    <text x="179" y="82" textAnchor="middle" fill="#b45309" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Cµ', 13.5)}
    </text>
    <text x="179" y="149" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('iµ', 11.5)} →
    </text>
    <text x="179" y="168" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      Δv = {renderSvgNotation('vπ − vo', 11)}
    </text>

    {/* Collector node */}
    <circle cx="264" cy="112" r="4.8" fill="#059669" />
    <text x="276" y="106" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo', 12.5)}
    </text>
    <text x="256" y="65" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      = −|{renderSvgNotation('Avmid', 11)}|·{renderSvgNotation('vπ', 11)}
    </text>

    {/* Dependent source at collector */}
    <line x1="264" y1="112" x2="264" y2="142" stroke="#059669" strokeWidth="2.2" />
    <polygon points="264,142 284,166 264,190 244,166" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
    <line x1="264" y1="153" x2="264" y2="177" stroke="#059669" strokeWidth="2.2" />
    <polygon points="259,173 269,173 264,182" fill="#059669" />
    <line x1="264" y1="190" x2="264" y2="246" stroke="#059669" strokeWidth="2.2" />

    <text x="173" y="272" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC1, CC2, CE', 11)} = AC Shorts
    </text>

    {/* CENTER ARROW: MILLER'S THEOREM */}
    <line x1="342" y1="148" x2="386" y2="148" stroke="#4f46e5" strokeWidth="3" />
    <polygon points="382,141 396,148 382,155" fill="#4f46e5" />
    <text x="368" y="128" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Miller
    </text>
    <text x="368" y="174" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Split
    </text>

    {/* RIGHT PANEL: DECOUPLED MILLER EQUIVALENT */}
    <rect x="402" y="12" width="346" height="274" rx="12" fill="#eef2ff" fillOpacity="0.6" stroke="#818cf8" strokeWidth="1.8" />
    <text x="575" y="36" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      2. DECOUPLED LOW-PASS MODEL
    </text>

    {/* Ground rail right */}
    <line x1="418" y1="246" x2="732" y2="246" stroke="#1e293b" strokeWidth="2.6" />

    {/* R'sig driving input low-pass */}
    <line x1="420" y1="108" x2="436" y2="108" stroke="#4f46e5" strokeWidth="2.2" />
    <rect x="436" y="97" width="46" height="22" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <text x="459" y="86" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation("R'sig", 12)}
    </text>
    <line x1="482" y1="108" x2="568" y2="108" stroke="#4f46e5" strokeWidth="2.4" />

    {/* Cπ (label placed cleanly to the left of plates) */}
    <line x1="510" y1="108" x2="510" y2="166" stroke="#4f46e5" strokeWidth="2.2" />
    <line x1="496" y1="166" x2="524" y2="166" stroke="#4f46e5" strokeWidth="3.2" />
    <line x1="496" y1="178" x2="524" y2="178" stroke="#4f46e5" strokeWidth="3.2" />
    <line x1="510" y1="178" x2="510" y2="246" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="488" y="177" textAnchor="end" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Cπ', 12)}
    </text>

    {/* CM,in */}
    <line x1="568" y1="108" x2="568" y2="166" stroke="#d97706" strokeWidth="2.4" />
    <line x1="552" y1="166" x2="584" y2="166" stroke="#d97706" strokeWidth="3.8" />
    <line x1="552" y1="178" x2="584" y2="178" stroke="#d97706" strokeWidth="3.8" />
    <line x1="568" y1="178" x2="568" y2="246" stroke="#d97706" strokeWidth="2.4" />
    <text x="568" y="72" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CM,in', 12)}
    </text>
    <text x="568" y="89" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Cµ(1+|Avmid|)', 10.5)}
    </text>

    {/* Divider dashed line between Input & Output stage */}
    <line x1="616" y1="58" x2="616" y2="236" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />

    {/* Output side: CM,out || R'L */}
    <line x1="632" y1="108" x2="718" y2="108" stroke="#059669" strokeWidth="2.2" />
    <line x1="648" y1="108" x2="648" y2="166" stroke="#059669" strokeWidth="2.2" />
    <line x1="635" y1="166" x2="661" y2="166" stroke="#059669" strokeWidth="3.2" />
    <line x1="635" y1="178" x2="661" y2="178" stroke="#059669" strokeWidth="3.2" />
    <line x1="648" y1="178" x2="648" y2="246" stroke="#059669" strokeWidth="2.2" />
    <text x="676" y="86" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CM,out ≈ Cµ', 11)}
    </text>

    {/* R'L (label placed cleanly to the right of resistor body) */}
    <line x1="696" y1="108" x2="696" y2="144" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="686" y="144" width="20" height="48" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="696" y1="192" x2="696" y2="246" stroke="#1e293b" strokeWidth="2.2" />
    <text x="712" y="173" textAnchor="start" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation("R'L", 11.5)}
    </text>

    <text x="575" y="272" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Dominant Input Pole: {renderSvgNotation("fH = 1 / (2π · R'sig · CT,in)", 11.5)}
    </text>
  </svg>
);

export const Topic5Derivations: React.FC<Topic5DerivationsProps> = ({
  requestedMode,
}) => {
  const [primaryMode, setPrimaryMode] = useState<PrimaryAnalysisId>('dc');
  const [acSubTab, setAcSubTab] = useState<AcSubTabId>('midband');
  const [revealedDcStages, setRevealedDcStages] = useState<number>(1);

  React.useEffect(() => {
    if (!requestedMode) return;
    setPrimaryMode(requestedMode.mode);
    if (requestedMode.mode === 'ac') {
      setAcSubTab('midband');
    }
  }, [requestedMode]);

  const activeTab: DerivationTabId = primaryMode === 'dc' ? 'dc' : acSubTab;

  const selectFlowStep = (id: DerivationTabId) => {
    if (id === 'dc') {
      setPrimaryMode('dc');
    } else {
      setPrimaryMode('ac');
      setAcSubTab(id);
    }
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
      {/* Header + Primary 2-Part Switcher (DC Analysis vs AC Analysis) */}
      <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              2. Theory and Derivations: DC and AC Analysis
            </h3>
            <p className="mt-1 text-sm text-slate-600 max-w-3xl">
              Follow the complete two-part engineering analysis: first solve the <strong>DC Analysis</strong> (biasing &amp; Q-point), then perform the <strong>AC Analysis</strong> (midband small-signal gain, <MathFormula formula="Ri, Ro" />, and low/high cutoff frequencies <MathFormula formula="fL, fH" />).
            </p>
          </div>
        </div>

        {/* Primary 2-Tab Bar: DC Analysis | AC Analysis */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          role="tablist"
          aria-label="Topic 1.5 DC Analysis and AC Analysis"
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
              Midband AC (<MathFormula formula="Av, Ri, Ro" className={primaryMode === 'ac' ? 'text-white' : 'text-slate-600'} />) + Low (<MathFormula formula="fL" className={primaryMode === 'ac' ? 'text-white' : 'text-slate-600'} />) &amp; High (<MathFormula formula="fH" className={primaryMode === 'ac' ? 'text-white' : 'text-slate-600'} />) Frequency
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
              className="grid grid-cols-3 gap-2 flex-1"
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
                    <span className="hidden md:inline">{sub.label}</span>
                    <span className="md:hidden">{sub.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-6 space-y-6">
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
                    Set AC input <MathFormula formula="vi = 0" /> and replace <MathFormula formula="CC1, CC2, CE" /> with <strong>open circuits</strong> (<MathFormula formula="XC = ∞" />). Both <MathFormula formula="vi" /> and <MathFormula formula="RL" /> disconnect completely.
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
                          <MathFormula formula="vi" />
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
                  Because the basic amplifier contains both a DC supply (<MathFormula formula="+VCC" />) and an AC signal (<MathFormula formula="vi" />), apply the <strong>Superposition Theorem</strong> for the DC pass (<MathFormula formula="f = 0 Hz" />):
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700">
                  <li>
                    <strong>Rule 1 — Turn Off AC Input:</strong> Set the small-signal input voltage source <MathFormula formula="vi = 0 V" /> (replace with a short to ground).
                  </li>
                  <li>
                    <strong>Rule 2 — Open-Circuit All Capacitors:</strong> Capacitive reactance is <MathFormula formula="XC = 1 / (2πf·C)" />. At <MathFormula formula="f = 0 Hz" />, <MathFormula formula="XC → ∞ Ω" />, so <MathFormula formula="CC1" />, <MathFormula formula="CC2" />, and <MathFormula formula="CE" /> become <strong>open circuits</strong>.
                  </li>
                  <li>
                    <strong>Rule 3 — Erase Disconnected Branches:</strong> Opening <MathFormula formula="CC1" /> isolates the input source <MathFormula formula="vi" />; opening <MathFormula formula="CC2" /> isolates the external load <MathFormula formula="RL" /> (zero DC current flows in <MathFormula formula="RL" />); opening <MathFormula formula="CE" /> removes the bypass path so <MathFormula formula="RE" /> stays fully active in the DC circuit.
                  </li>
                </ul>
                <p className="text-xs text-slate-600 pt-0.5">
                  Result: Only the DC voltage-divider bias circuit (<MathFormula formula="+VCC, R1, R2, RC, RE, Q1" />) remains—shown in <strong>Stage B</strong> above.
                </p>
              </StepBlock>

              <StepBlock number="Step 2" title="Thévenin Reduction of the Base Voltage Divider (Stage B → Stage C)" accent="slate">
                <p>
                  To solve the input loop with a single equation, disconnect the transistor Base (<MathFormula formula="B" />) and replace the <MathFormula formula="R1–R2–VCC" /> divider on the left with its Thévenin voltage <MathFormula formula="VTh" /> (open-circuit voltage across <MathFormula formula="R2" />) and Thévenin resistance <MathFormula formula="RTh" /> (found by grounding <MathFormula formula="+VCC" />, putting <MathFormula formula="R1" /> in parallel with <MathFormula formula="R2" />):
                </p>
                <MathFormula
                  display
                  formula="VTh = VCC · [ R2 / (R1 + R2) ]     and     RTh = R1 ∥ R2 = (R1 · R2) / (R1 + R2)"
                />
              </StepBlock>

              <StepBlock number="Step 3" title="Input Loop Kirchhoff's Voltage Law (KVL) → Derive IB and IC" accent="slate">
                <p>
                  Tracing <strong>Loop 1</strong> in Stage C from <MathFormula formula="VTh" /> through <MathFormula formula="RTh" />, the forward-biased Base-Emitter junction (<MathFormula formula="VBE ≈ 0.7 V" /> for Silicon), and emitter resistor <MathFormula formula="RE" /> to ground:
                </p>
                <MathFormula display formula="VTh − IB · RTh − VBE − IE · RE = 0" />
                <p>
                  Since the emitter current equals <MathFormula formula="IE = IB + IC = (β + 1) · IB" />, substitute <MathFormula formula="IE" /> and collect the <MathFormula formula="IB" /> terms:
                </p>
                <MathFormula
                  display
                  formula="VTh − VBE = IB · [ RTh + (β + 1) · RE ]   ⇒   IB = (VTh − VBE) / [ RTh + (β + 1) · RE ]"
                />
                <p>
                  Now substitute <MathFormula formula="IB" /> into the collector current equation <MathFormula formula="IC = β · IB" />:
                </p>
                <MathFormula
                  display
                  formula="IC = β · IB = [ β · (VTh − VBE) ] / [ RTh + (β + 1) · RE ]"
                />
                <p>
                  If the voltage divider is designed so that <MathFormula formula="(β + 1) · RE ≫ RTh" /> (i.e., <MathFormula formula="RTh" /> is negligible in the denominator), the equation simplifies step by step:
                </p>
                <MathFormula
                  display
                  formula="IC ≈ [ β / (β + 1) ] · [ (VTh − VBE) / RE ]   ⇒   IC ≈ (VTh − VBE) / RE   (since β / (β + 1) ≈ 1)"
                />
                <p className="text-xs text-slate-600">
                  <strong>Why Voltage-Divider Bias Is Preferred:</strong> Because <MathFormula formula="β" /> cancels out completely when <MathFormula formula="RTh ≤ 0.1 · β · RE" /> (a stiff divider), <MathFormula formula="IC" /> stays rock-steady even if temperature changes or the transistor is replaced.
                </p>
              </StepBlock>

              <StepBlock number="Step 4" title="Output Loop KVL → Derive Collector-Emitter Voltage (VCE)" accent="slate">
                <p>
                  Tracing <strong>Loop 2</strong> in Stage C from <MathFormula formula="+VCC" /> down through <MathFormula formula="RC" />, across Collector-Emitter (<MathFormula formula="VCE" />), and through <MathFormula formula="RE" /> to ground (using <MathFormula formula="IE ≈ IC" /> for <MathFormula formula="β ≫ 1" />):
                </p>
                <MathFormula display formula="VCC − IC · RC − VCE − IE · RE = 0   ⇒   VCE ≈ VCC − IC · (RC + RE)" />
                <p className="text-xs text-slate-600">
                  <strong>Active-Region Verification:</strong> Confirm <MathFormula formula="VCE > VCE(sat) ≈ 0.2 V" /> (ideally near <MathFormula formula="VCC / 2" />) so both positive and negative AC swings stay unclipped.
                </p>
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
          <div className="space-y-4">
            {/* Step 1: AC Equivalent Circuit */}
            <StepBlock number="Step 1" title="AC Equivalent Circuit (Midband Region)" accent="indigo">
              <p>
                In AC analysis, we study how the amplifier enlarges a small AC input signal (<MathFormula formula="vi" />) to produce a larger AC output signal (<MathFormula formula="vo" />). The midband AC equivalent circuit is derived from the original amplifier step by step below.
              </p>

              <div className="rounded-lg bg-white border border-slate-200 p-3.5 sm:p-4 shadow-xs space-y-3">
                <div className="text-xs font-mono font-bold text-[#102a4c] uppercase">
                  How the Midband AC Equivalent Circuit Is Derived (Step by Step)
                </div>
                <MidbandCircuitDerivationSvg />
                <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    <strong>Start with the original RC-coupled amplifier (Stage 1):</strong> It contains the DC supply <MathFormula formula="+VCC" />, bias resistors <MathFormula formula="R1, R2, RC, RE" />, capacitors <MathFormula formula="CC1, CC2, CE" />, transistor <MathFormula formula="Q1" />, and load <MathFormula formula="RL" />.
                  </li>
                  <li>
                    <strong>Connect <MathFormula formula="+VCC" /> to AC ground (Stage 2):</strong> Because the top ends of <MathFormula formula="R1" /> and <MathFormula formula="RC" /> now go to AC ground, <MathFormula formula="R1" /> folds down in parallel with <MathFormula formula="R2" /> (<MathFormula formula="R1 ∥ R2" />) at the Base, and <MathFormula formula="RC" /> folds down in parallel with <MathFormula formula="RL" /> (<MathFormula formula="RC ∥ RL" />) at the Collector.
                  </li>
                  <li>
                    <strong>Short-circuit <MathFormula formula="CC1, CC2," /> and <MathFormula formula="CE" /> (Stage 2):</strong> Replacing <MathFormula formula="CC1" /> and <MathFormula formula="CC2" /> with wires connects <MathFormula formula="vi" /> straight to the Base and <MathFormula formula="RL" /> straight to the Collector. Shorting <MathFormula formula="CE" /> bypasses <MathFormula formula="RE" /> and ties the Emitter directly to AC ground.
                  </li>
                  <li>
                    <strong>Replace the BJT <MathFormula formula="Q1" /> with its Hybrid-π model (Stage 3):</strong> Place <MathFormula formula="rπ" /> between Base and Emitter (AC ground) and dependent current source <MathFormula formula="gm·vπ" /> between Collector and Emitter (AC ground) to get the complete circuit shown below.
                  </li>
                </ol>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed">
                <strong>Symbols in the AC Equivalent Circuit:</strong>{' '}
                <MathFormula formula="vi" /> = AC input voltage at Base;{' '}
                <MathFormula formula="vo" /> = AC output voltage at Collector;{' '}
                <MathFormula formula="R1, R2" /> = base voltage-divider resistors;{' '}
                <MathFormula formula="RC" /> = collector resistor;{' '}
                <MathFormula formula="RL" /> = external load resistor;{' '}
                <MathFormula formula="rπ" /> = small-signal base–emitter resistance of the BJT;{' '}
                <MathFormula formula="vπ" /> = AC voltage across <MathFormula formula="rπ" />;{' '}
                <MathFormula formula="gm" /> = transconductance of the BJT (<MathFormula formula="gm·vπ" /> is the AC collector current).
              </div>

              <div className="rounded-lg bg-white border border-indigo-200/80 p-3 sm:p-4 shadow-xs space-y-2">
                <div className="text-xs font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  MIDBAND AC EQUIVALENT CIRCUIT (HYBRID-π MODEL)
                </div>
                <MidbandAcEquivalentSvg />
              </div>
            </StepBlock>

            {/* Step 2: Midband Voltage Gain */}
            <StepBlock number="Step 2" title="Midband Voltage Gain (Av)" accent="emerald">
              <p>
                <strong>Meaning of Voltage Gain:</strong> Voltage gain (<MathFormula formula="Av" />) tells us how many times larger the AC output voltage (<MathFormula formula="vo" />) is compared to the AC input voltage (<MathFormula formula="vi" />). It is defined as:
              </p>
              <MathFormula display formula="Av = vo / vi" />

              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed">
                <strong>Symbols Used:</strong>{' '}
                <MathFormula formula="Av" /> = midband voltage gain;{' '}
                <MathFormula formula="vi" /> = AC input voltage;{' '}
                <MathFormula formula="vo" /> = AC output voltage;{' '}
                <MathFormula formula="vπ" /> = AC voltage across <MathFormula formula="rπ" />;{' '}
                <MathFormula formula="ic" /> = AC collector current;{' '}
                <MathFormula formula="gm = ICQ / VT" /> = transconductance (where <MathFormula formula="ICQ" /> is the DC collector current and <MathFormula formula="VT ≈ 25 mV" /> is the thermal voltage at room temperature);{' '}
                <MathFormula formula="RC ∥ RL" /> = parallel combination of collector resistor <MathFormula formula="RC" /> and load resistor <MathFormula formula="RL" />.
              </div>

              <div className="rounded-lg bg-white border border-emerald-200/80 p-3 shadow-xs">
                <MidbandGainCircuitSvg />
              </div>

              <div className="rounded-lg bg-white border border-emerald-200 p-4 space-y-2.5">
                <div className="text-xs font-mono font-bold text-emerald-900 uppercase">
                  Step-by-Step Derivation of <MathFormula formula="Av" className="text-emerald-900" />
                </div>
                <ol className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    <strong>Input side:</strong> Because <MathFormula formula="CE" /> connects the Emitter straight to AC ground, the full AC input voltage appears across <MathFormula formula="rπ" />:
                  </li>
                </ol>
                <MathFormula display formula="vπ = vi" />
                <ol start={2} className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    <strong>Collector current:</strong> The transistor produces an AC collector current proportional to <MathFormula formula="vπ" />:
                  </li>
                </ol>
                <MathFormula display formula="ic = gm · vπ = gm · vi" />
                <ol start={3} className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    <strong>Output voltage:</strong> At the collector, <MathFormula formula="RC" /> and <MathFormula formula="RL" /> are connected in parallel to AC ground, forming an effective AC load of <MathFormula formula="RC ∥ RL = (RC · RL) / (RC + RL)" />. The dependent current source pulls <MathFormula formula="ic" /> downward into ground, so current flows upward from ground (<MathFormula formula="0 V" />) through <MathFormula formula="RC ∥ RL" /> to the output node. By Ohm&apos;s law, this makes <MathFormula formula="vo" /> negative:
                  </li>
                </ol>
                <MathFormula display formula="vo = −ic · (RC ∥ RL) = −gm · vi · (RC ∥ RL)" />
                <ol start={4} className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    <strong>Divide by <MathFormula formula="vi" /> to get the midband voltage gain:</strong>
                  </li>
                </ol>
                <MathFormula display formula="Av = vo / vi = −gm · (RC ∥ RL)" />

                <p className="text-xs sm:text-sm text-slate-700 bg-amber-50/70 border border-amber-200 rounded-md px-3.5 py-2.5 leading-relaxed">
                  <strong>Meaning of the Negative Sign (180° Phase Reversal):</strong> The minus sign means the output waveform is inverted compared to the input waveform. When the input voltage <MathFormula formula="vi" /> increases (positive half-cycle), collector current <MathFormula formula="iC" /> increases, causing a larger voltage drop <MathFormula formula="iC · RC" /> across <MathFormula formula="RC" />. Since <MathFormula formula="vC = VCC − iC · RC" />, the output voltage <MathFormula formula="vo" /> drops (negative half-cycle). This is called a <strong>180° phase reversal</strong>.
                </p>
              </div>
            </StepBlock>

            {/* Step 3: Input Resistance */}
            <StepBlock number="Step 3" title="Input Resistance (Ri)" accent="indigo">
              <p>
                <strong>Meaning of Input Resistance:</strong> Input resistance (<MathFormula formula="Ri" />) is the total opposition the amplifier offers to the AC input signal. A higher input resistance draws less current from the signal source, which helps transfer more of the input signal into the amplifier.
              </p>

              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed">
                <strong>Symbols Used:</strong>{' '}
                <MathFormula formula="Ri" /> = total AC input resistance;{' '}
                <MathFormula formula="ii" /> = total AC input current entering the amplifier;{' '}
                <MathFormula formula="R1, R2" /> = voltage-divider bias resistors;{' '}
                <MathFormula formula="rπ = β / gm" /> = small-signal base–emitter resistance (where <MathFormula formula="β" /> is the AC current gain of the BJT);{' '}
                <MathFormula formula="i1, i2, ib" /> = AC currents flowing through <MathFormula formula="R1" />, <MathFormula formula="R2" />, and <MathFormula formula="rπ" />.
              </div>

              <div className="rounded-lg bg-white border border-indigo-200/80 p-3 shadow-xs">
                <InputResistanceSvg />
              </div>

              <div className="rounded-lg bg-white border border-indigo-200 p-4 space-y-2.5">
                <div className="text-xs font-mono font-bold text-indigo-900 uppercase">
                  Step-by-Step Derivation of <MathFormula formula="Ri" className="text-indigo-900" />
                </div>
                <ol className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    From the input circuit, <MathFormula formula="R1" />, <MathFormula formula="R2" />, and <MathFormula formula="rπ" /> are all connected between the input node (<MathFormula formula="vi" />) and AC ground. Therefore, these three resistances are in <strong>parallel</strong>.
                  </li>
                  <li>
                    Applying Kirchhoff&apos;s Current Law (KCL) at the input node, the total input current <MathFormula formula="ii" /> splits into three branch currents:
                  </li>
                </ol>
                <MathFormula display formula="ii = i1 + i2 + ib = (vi / R1) + (vi / R2) + (vi / rπ)" />
                <ol start={3} className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    Taking <MathFormula formula="vi" /> common and rearranging for <MathFormula formula="Ri = vi / ii" /> gives:
                  </li>
                </ol>
                <MathFormula display formula="1 / Ri = ii / vi = (1 / R1) + (1 / R2) + (1 / rπ)" />
                <MathFormula display formula="Ri = R1 ∥ R2 ∥ rπ" />
              </div>
            </StepBlock>

            {/* Step 4: Output Resistance */}
            <StepBlock number="Step 4" title="Output Resistance (Ro)" accent="emerald">
              <p>
                <strong>Meaning of Output Resistance:</strong> Output resistance (<MathFormula formula="Ro" />) is the effective internal resistance seen looking back into the amplifier&apos;s output terminals when the external load (<MathFormula formula="RL" />) is disconnected. A lower output resistance allows the amplifier to drive a load with less voltage drop.
              </p>

              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed">
                <strong>Symbols Used:</strong>{' '}
                <MathFormula formula="Ro" /> = AC output resistance of the amplifier;{' '}
                <MathFormula formula="vx" /> = AC test voltage applied at the output terminal;{' '}
                <MathFormula formula="ix" /> = AC test current flowing into the output terminal;{' '}
                <MathFormula formula="RC" /> = collector resistor;{' '}
                <MathFormula formula="ro" /> = internal output resistance of the BJT (between Collector and Emitter).
              </div>

              <div className="rounded-lg bg-white border border-emerald-200/80 p-3 shadow-xs">
                <OutputResistanceSvg />
              </div>

              <div className="rounded-lg bg-white border border-emerald-200 p-4 space-y-2.5">
                <div className="text-xs font-mono font-bold text-emerald-900 uppercase">
                  Step-by-Step Derivation of <MathFormula formula="Ro" className="text-emerald-900" />
                </div>
                <ol className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    <strong>Remove load and zero the input:</strong> Disconnect the external load <MathFormula formula="RL" /> and set the AC input voltage to zero (<MathFormula formula="vi = 0 V" />).
                  </li>
                  <li>
                    <strong>Turn off the dependent source:</strong> Since <MathFormula formula="vi = 0 V" />, we get <MathFormula formula="vπ = 0 V" />, which makes the dependent current source <MathFormula formula="gm · vπ = 0 A" /> (an <strong>open circuit</strong>).
                  </li>
                  <li>
                    <strong>Apply a test voltage <MathFormula formula="vx" /> at the output:</strong> The test current <MathFormula formula="ix" /> now flows only through <MathFormula formula="RC" /> and <MathFormula formula="ro" /> in parallel to AC ground:
                  </li>
                </ol>
                <MathFormula display formula="Ro = vx / ix = RC ∥ ro" />
                <ol start={4} className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    <strong>Assumption — Neglecting <MathFormula formula="ro" />:</strong> The BJT&apos;s internal output resistance <MathFormula formula="ro" /> is typically very large (<MathFormula formula="50 kΩ" /> to <MathFormula formula="100 kΩ" />) compared to <MathFormula formula="RC" /> (a few <MathFormula formula="kΩ" />). Because <MathFormula formula="ro ≫ RC" />, <MathFormula formula="ro" /> draws negligible current and can be neglected, simplifying <MathFormula formula="Ro" /> to:
                  </li>
                </ol>
                <MathFormula display formula="Ro ≈ RC" />
              </div>
            </StepBlock>

            {/* Step 5: Emitter Bypass Capacitor Removed (Conceptual Only) */}
            <StepBlock number="Step 5" title="Effect of Removing the Emitter Bypass Capacitor (CE)" accent="amber">
              <p>
                If the emitter bypass capacitor (<MathFormula formula="CE" />) is removed from the circuit, the emitter resistor (<MathFormula formula="RE" />) is no longer shorted to AC ground. As a result, the AC emitter current must flow through <MathFormula formula="RE" />.
              </p>

              <div className="rounded-lg bg-white border border-amber-200/80 p-3 shadow-xs">
                <UnbypassedConceptSvg />
              </div>

              <div className="rounded-lg bg-white border border-amber-200 p-4 space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <p>
                  The AC current through <MathFormula formula="RE" /> creates a small AC voltage across the emitter that opposes the applied input signal. This effect is called <strong>emitter degeneration</strong> (a form of negative feedback), and it produces two main changes:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Voltage gain (<MathFormula formula="Av" />) decreases:</strong> Because part of the input signal is used up across <MathFormula formula="RE" />, less voltage appears across the base–emitter junction, reducing the overall amplification (though the gain becomes more stable).
                  </li>
                  <li>
                    <strong>Input resistance (<MathFormula formula="Ri" />) increases:</strong> The opposing voltage across <MathFormula formula="RE" /> reduces the AC base current drawn from the input, making the amplifier look like a much higher resistance to the signal source.
                  </li>
                </ul>
              </div>
            </StepBlock>

            {/* Solved Numerical Example */}
            <StepBlock number="Example" title="Simple Solved Numerical Example (Av, Ri, and Ro)" accent="slate">
              <div className="rounded-lg bg-white border border-slate-200 p-4 space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <div className="rounded-md bg-slate-50 border border-slate-200 px-3.5 py-2.5">
                  <strong>Problem:</strong> An RC-coupled BJT amplifier (with emitter bypass capacitor <MathFormula formula="CE" /> connected) has a DC collector current <MathFormula formula="ICQ = 1 mA" />, AC current gain <MathFormula formula="β = 100" />, thermal voltage <MathFormula formula="VT = 25 mV" />, bias resistors <MathFormula formula="R1 = 30 kΩ" /> and <MathFormula formula="R2 = 15 kΩ" />, collector resistor <MathFormula formula="RC = 4 kΩ" />, and load resistor <MathFormula formula="RL = 4 kΩ" />. Neglecting transistor output resistance <MathFormula formula="ro" />, find the midband voltage gain (<MathFormula formula="Av" />), input resistance (<MathFormula formula="Ri" />), and output resistance (<MathFormula formula="Ro" />).
                </div>

                <div className="space-y-2.5">
                  <div>
                    <p className="font-semibold text-slate-900">1. Find BJT small-signal parameters (<MathFormula formula="gm" /> and <MathFormula formula="rπ" />):</p>
                    <MathFormula display formula="gm = ICQ / VT = (1 mA) / (25 mV) = 0.04 A/V = 40 mS" />
                    <MathFormula display formula="rπ = β / gm = 100 / (0.04 A/V) = 2500 Ω = 2.5 kΩ" />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900">2. Midband Voltage Gain (<MathFormula formula="Av" />):</p>
                    <MathFormula display formula="RC ∥ RL = (RC · RL) / (RC + RL) = (4 kΩ × 4 kΩ) / (4 kΩ + 4 kΩ) = 2 kΩ" />
                    <MathFormula display formula="Av = −gm · (RC ∥ RL) = −(40 mS) × (2 kΩ) = −80" />
                    <p className="text-xs text-slate-600">
                      The amplifier magnifies the AC input voltage by 80 times with a 180° phase reversal.
                    </p>
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900">3. Input Resistance (<MathFormula formula="Ri" />):</p>
                    <MathFormula display formula="R1 ∥ R2 = (30 kΩ × 15 kΩ) / (30 kΩ + 15 kΩ) = 10 kΩ" />
                    <MathFormula display formula="Ri = (R1 ∥ R2) ∥ rπ = (10 kΩ × 2.5 kΩ) / (10 kΩ + 2.5 kΩ) = 2 kΩ" />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900">4. Output Resistance (<MathFormula formula="Ro" />):</p>
                    <MathFormula display formula="Ro ≈ RC = 4 kΩ     (neglecting ro)" />
                  </div>
                </div>

                <div className="rounded-md bg-emerald-50/70 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-950">
                  Final Answers:{' '}
                  <MathFormula formula="Av = −80" className="text-emerald-950" />,{' '}
                  <MathFormula formula="Ri = 2 kΩ" className="text-emerald-950" />, and{' '}
                  <MathFormula formula="Ro ≈ 4 kΩ" className="text-emerald-950" />.
                </div>
              </div>
            </StepBlock>
          </div>
        )}

        {/* ==================== TAB 3: LOW-FREQUENCY CUTOFF (fL) ==================== */}
        {activeTab === 'low' && (
          <div className="space-y-6">
            {/* Full-Width Low-Frequency Equivalent Circuit Showcase */}
            <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4 sm:p-5 space-y-3">
              <div className="text-xs font-mono font-bold text-sky-900 inline-flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-sky-600" />
                LOW-FREQUENCY EQUIVALENT CIRCUIT (<MathFormula formula="CC1, CC2, CE" className="text-sky-900" /> ACTIVE)
              </div>
              <div className="rounded-lg bg-white border border-sky-200/80 p-3 sm:p-4 shadow-xs">
                <LowFreqEquivalentSvg />
              </div>
            </div>

            {/* Clean Classroom Low-Frequency Breakdown (A, B, C + Overall fL + Internal Caps) */}
            <div className="space-y-4">
              <StepBlock number="A" title="Input Coupling Capacitor (CC1)" accent="sky">
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  <li>Passes the input AC signal to the transistor.</li>
                  <li>Blocks DC from the signal source.</li>
                  <li>At low frequencies, its reactance (<MathFormula formula="XC = 1 / (2πf·CC1)" />) increases.</li>
                  <li>Therefore, less input signal reaches the transistor.</li>
                </ul>
                <p className="text-xs font-semibold text-slate-600 pt-1">
                  Its corner frequency is:
                </p>
                <div className="rounded-lg border-2 border-sky-300 bg-white px-4 py-2.5">
                  <MathFormula display formula="fLi = 1 / [ 2π · CC1 · (RS + Rin) ]" />
                </div>
              </StepBlock>

              <StepBlock number="B" title="Output Coupling Capacitor (CC2)" accent="emerald">
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  <li>Transfers the amplified AC signal to the load.</li>
                  <li>Blocks DC from reaching the load.</li>
                  <li>At low frequencies, its reactance (<MathFormula formula="XC = 1 / (2πf·CC2)" />) increases.</li>
                  <li>Therefore, less output signal reaches the load.</li>
                </ul>
                <p className="text-xs font-semibold text-slate-600 pt-1">
                  Its corner frequency is:
                </p>
                <div className="rounded-lg border-2 border-emerald-300 bg-white px-4 py-2.5">
                  <MathFormula display formula="fLo = 1 / [ 2π · CC2 · (Rout + RL) ]" />
                </div>
              </StepBlock>

              <StepBlock number="C" title="Emitter Bypass Capacitor (CE)" accent="amber">
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  <li>Provides a low-reactance path for AC signals around <MathFormula formula="RE" />.</li>
                  <li>At low frequencies, its reactance increases.</li>
                  <li>More AC signal develops across <MathFormula formula="RE" />.</li>
                  <li>Negative feedback increases and voltage gain decreases.</li>
                </ul>
                <p className="text-xs font-semibold text-slate-600 pt-1">
                  Its approximate corner frequency is:
                </p>
                <div className="rounded-lg border-2 border-amber-300 bg-white px-4 py-2.5">
                  <MathFormula display formula="fLE = 1 / ( 2π · CE · RCE )" />
                </div>
                <p className="text-xs sm:text-sm text-slate-600 pt-0.5">
                  Here, <MathFormula formula="RCE" /> is the equivalent resistance seen by the emitter bypass capacitor (<MathFormula formula="RCE = RE ∥ [ re + (RS ∥ R1 ∥ R2) / (β + 1) ]" />).
                </p>
              </StepBlock>

              <StepBlock number="2" title="Overall Lower Cutoff Frequency (fL)" accent="indigo">
                <p className="text-sm text-slate-700">
                  The three external capacitors combine to set the overall lower <MathFormula formula="−3 dB" /> cutoff frequency (dominated by whichever corner frequency is highest):
                </p>
                <div className="rounded-lg border-2 border-indigo-300 bg-white px-4 py-2.5">
                  <MathFormula display formula="fL ≈ √( fLi² + fLo² + fLE² )" />
                </div>
              </StepBlock>

              <StepBlock number="3" title="What About Internal Transistor Capacitances?" accent="slate">
                <p className="text-sm text-slate-700">
                  The transistor has two important internal capacitances:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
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
          <div className="space-y-6">
            {/* Full-Width High-Frequency & Miller Transformation Showcase */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 sm:p-5 space-y-3">
              <div className="text-xs font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-indigo-600" />
                HIGH-FREQUENCY MODEL &amp; MILLER SPLIT
              </div>
              <div className="rounded-lg bg-white border border-indigo-200/80 p-3 sm:p-4 shadow-xs">
                <HighFreqMillerSvg />
              </div>
            </div>

            {/* Clean Classroom High-Frequency Breakdown (A, B, C + Overall fH + External Caps) */}
            <div className="space-y-4">
              <StepBlock number="A" title="Base–Emitter Internal Capacitance (Cπ)" accent="sky">
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  <li>Exists internally across the base–emitter junction (in the picofarad, pF, range).</li>
                  <li>At high frequencies, its reactance (<MathFormula formula="XC = 1 / (2πf·Cπ)" />) decreases.</li>
                  <li>It shunts part of the high-frequency input AC signal to ground.</li>
                  <li>Therefore, less input voltage (<MathFormula formula="vπ" />) drives the transistor.</li>
                </ul>
              </StepBlock>

              <StepBlock number="B" title="Base–Collector Capacitance (Cµ) & Miller Effect" accent="amber">
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  <li>Connects between the base (input) and collector (output) terminals.</li>
                  <li>Because the Common-Emitter amplifier inverts and amplifies the signal (<MathFormula formula="Avmid = −|Avmid|" />), Miller&apos;s theorem splits <MathFormula formula="Cµ" /> into grounded input and output capacitances.</li>
                  <li>At the input side, <MathFormula formula="Cµ" /> is magnified by <MathFormula formula="(1 + |Avmid|)" />, making the effective input capacitance very large.</li>
                  <li>This magnified capacitance pulls the upper cutoff frequency <MathFormula formula="fH" /> downward.</li>
                </ul>
                <p className="text-xs font-semibold text-slate-600 pt-1">
                  Its Miller input and output capacitances are:
                </p>
                <div className="rounded-lg border-2 border-amber-300 bg-white px-4 py-2.5">
                  <MathFormula
                    display
                    formula="CM,in = Cµ · (1 + |Avmid|)     and     CM,out = Cµ · (1 + 1 / |Avmid|) ≈ Cµ"
                  />
                </div>
              </StepBlock>

              <StepBlock number="C" title="Input & Output High-Frequency Corner Frequencies (fHi, fHo)" accent="emerald">
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  <li>Total input capacitance <MathFormula formula="CT,in = Cπ + CM,in" /> appears across <MathFormula formula="R'sig = RS ∥ Rin" />.</li>
                  <li>Total output capacitance <MathFormula formula="CT,out = CM,out + Cstray" /> appears across <MathFormula formula="R'L = RC ∥ RL" />.</li>
                  <li>Both act as low-pass RC networks that attenuate high-frequency signals.</li>
                </ul>
                <p className="text-xs font-semibold text-slate-600 pt-1">
                  Their input and output corner frequencies are:
                </p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                  <div className="rounded-lg border-2 border-emerald-300 bg-white px-3.5 py-2.5">
                    <MathFormula display formula="fHi = 1 / [ 2π · (RS ∥ Rin) · (Cπ + CM,in) ]" />
                  </div>
                  <div className="rounded-lg border-2 border-emerald-300 bg-white px-3.5 py-2.5">
                    <MathFormula display formula="fHo = 1 / [ 2π · (RC ∥ RL) · (CM,out + Cstray) ]" />
                  </div>
                </div>
              </StepBlock>

              <StepBlock number="2" title="Overall Upper Cutoff Frequency (fH)" accent="indigo">
                <p className="text-sm text-slate-700">
                  Because Miller multiplication makes <MathFormula formula="CM,in" /> very large, the input corner frequency <MathFormula formula="fHi" /> is usually much lower than <MathFormula formula="fHo" /> and dominates the overall upper <MathFormula formula="−3 dB" /> cutoff frequency:
                </p>
                <div className="rounded-lg border-2 border-indigo-300 bg-white px-4 py-2.5">
                  <MathFormula
                    display
                    formula="fH ≈ fHi = 1 / [ 2π · (RS ∥ Rin) · ( Cπ + Cµ · (1 + |Avmid|) ) ]"
                  />
                </div>
              </StepBlock>

              <StepBlock number="3" title="What About External Coupling & Bypass Capacitors?" accent="slate">
                <p className="text-sm text-slate-700">
                  The amplifier has three large external capacitors:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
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
            </div>
          </div>
        )}

        {/* Bottom Sequential Navigation Strip */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
          {prevTab ? (
            <button
              type="button"
              onClick={() => selectFlowStep(prevTab.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous: {prevTab.shortLabel}</span>
            </button>
          ) : (
            <div />
          )}

          <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">
            {primaryMode === 'dc'
              ? 'Part 1 of 2 · DC Analysis'
              : `Part 2 of 2 · AC Analysis (${AC_SUB_TABS.findIndex((s) => s.id === acSubTab) + 1}/3)`}
          </span>

          {nextTab ? (
            <button
              type="button"
              onClick={() => selectFlowStep(nextTab.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1e3a5f] hover:bg-[#142944] text-xs font-semibold text-white transition-colors"
            >
              <span>Next: {nextTab.shortLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('t15-step3')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#102a4c] hover:bg-[#1b3f73] text-xs font-semibold text-white transition-colors"
            >
              <span>Go to Laboratory Exercise</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
