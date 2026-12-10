import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Cpu,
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
  { id: 'midband', label: '2.1 Midband AC (Ri, Ro, Avmid)', shortLabel: 'AC · Midband' },
  { id: 'low', label: '2.2 Low-Frequency AC (fL)', shortLabel: 'AC · Low Freq (fL)' },
  { id: 'high', label: '2.3 High-Frequency AC (fH)', shortLabel: 'AC · High Freq (fH)' },
];

const AC_SUB_TABS: { id: AcSubTabId; label: string; shortLabel: string }[] = [
  { id: 'midband', label: '2.1 Midband AC (Ri, Ro, Avmid)', shortLabel: '2.1 Midband' },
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
      border: 'border-indigo-200',
      bg: 'bg-indigo-50/45',
      badge: 'bg-indigo-600 text-white',
    },
    emerald: {
      border: 'border-emerald-200',
      bg: 'bg-emerald-50/45',
      badge: 'bg-emerald-700 text-white',
    },
    amber: {
      border: 'border-amber-200',
      bg: 'bg-amber-50/45',
      badge: 'bg-amber-600 text-white',
    },
    sky: {
      border: 'border-sky-200',
      bg: 'bg-sky-50/45',
      badge: 'bg-sky-700 text-white',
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
 * SVG 1D: SMALL-SIGNAL TANGENT SLOPE AT Q-POINT -> HYBRID-π PARAMETERS
 * ==========================================================================*/
const SmallSignalSlopeSvg: React.FC = () => (
  <svg
    viewBox="0 0 540 198"
    className="w-full h-auto block"
    role="img"
    aria-label="Exponential BJT collector current versus base-emitter voltage curve showing how a tiny AC signal v-pi moves along the tangent slope gm at the DC Q-point to form the hybrid-pi small-signal model"
  >
    {/* LEFT PANEL: EXPONENTIAL iC vs vBE CURVE */}
    <rect x="6" y="6" width="292" height="186" rx="9" fill="#ffffff" stroke="#c7d2fe" strokeWidth="1.3" />
    <text x="152" y="23" textAnchor="middle" fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      WHY DC {renderSvgNotation('IC', 9.5)} SETS AC {renderSvgNotation('gm', 9.5)} (TANGENT SLOPE AT Q)
    </text>

    {/* Axes */}
    <line x1="54" y1="158" x2="282" y2="158" stroke="#334155" strokeWidth="1.6" />
    <line x1="54" y1="34" x2="54" y2="158" stroke="#334155" strokeWidth="1.6" />
    <polygon points="50,38 58,38 54,30" fill="#334155" />
    <polygon points="278,154 278,162 286,158" fill="#334155" />
    <text x="46" y="42" textAnchor="end" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('iC', 9.5)}
    </text>
    <text x="278" y="173" textAnchor="end" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vBE', 9.5)}
    </text>

    {/* Exponential curve */}
    <path
      d="M 60 156 C 122 155, 162 138, 192 94 C 210 68, 224 48, 238 33"
      fill="none"
      stroke="#0f172a"
      strokeWidth="2.2"
    />

    {/* Tangent line at Q (192, 94) */}
    <line x1="154" y1="145" x2="234" y2="38" stroke="#4f46e5" strokeWidth="2" strokeDasharray="5 3" />

    {/* Dashed Q-point coordinates */}
    <line x1="54" y1="94" x2="192" y2="94" stroke="#d97706" strokeWidth="1.2" strokeDasharray="3 3" />
    <line x1="192" y1="94" x2="192" y2="158" stroke="#d97706" strokeWidth="1.2" strokeDasharray="3 3" />
    <text x="48" y="97" textAnchor="end" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IC', 9.5)}
    </text>
    <text x="192" y="172" textAnchor="middle" fill="#b45309" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VBE', 9)} (0.7 V)
    </text>

    {/* Small-signal rise/run triangle on tangent */}
    <line x1="192" y1="94" x2="215" y2="94" stroke="#0284c7" strokeWidth="2.2" />
    <line x1="215" y1="94" x2="215" y2="63" stroke="#059669" strokeWidth="2.2" />
    <text x="206" y="107" textAnchor="middle" fill="#0369a1" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vπ', 9)}
    </text>
    <text x="220" y="81" fill="#047857" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ic = gm·vπ', 9)}
    </text>

    {/* Q-Point Dot */}
    <circle cx="192" cy="94" r="4.6" fill="#d97706" stroke="#ffffff" strokeWidth="1.4" />
    <text x="183" y="85" textAnchor="end" fill="#92400e" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Q-Point
    </text>

    {/* Slope note */}
    <text x="64" y="56" fill="#4338ca" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Slope at Q:
    </text>
    <text x="64" y="69" fill="#312e81" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm = ic / vπ = IC / VT', 9.2)}
    </text>

    {/* RIGHT PANEL: RESULTING HYBRID-π AC MODEL */}
    <rect x="308" y="6" width="226" height="186" rx="9" fill="#eef2ff" fillOpacity="0.65" stroke="#a5b4fc" strokeWidth="1.3" />
    <text x="421" y="23" textAnchor="middle" fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      LINEAR AC HYBRID-π MODEL
    </text>

    {/* Emitter common rail */}
    <line x1="322" y1="156" x2="520" y2="156" stroke="#334155" strokeWidth="1.8" />
    <text x="421" y="170" textAnchor="middle" fill="#475569" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E)
    </text>

    {/* Base terminal -> rπ */}
    <circle cx="332" cy="64" r="3.4" fill="#4f46e5" />
    <text x="332" y="53" textAnchor="middle" fill="#4f46e5" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      B
    </text>
    <line x1="332" y1="64" x2="362" y2="64" stroke="#4f46e5" strokeWidth="1.8" />
    <line x1="362" y1="64" x2="362" y2="86" stroke="#4f46e5" strokeWidth="1.8" />
    <rect x="353" y="86" width="18" height="38" rx="3" fill="#ffffff" stroke="#4f46e5" strokeWidth="1.8" />
    <line x1="362" y1="124" x2="362" y2="156" stroke="#4f46e5" strokeWidth="1.8" />
    <text x="378" y="102" fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('rπ', 9.5)}
    </text>
    <text x="378" y="116" fill="#4f46e5" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +{renderSvgNotation('vπ', 8.8)}−
    </text>

    {/* Dependent current source gm·vπ */}
    <line x1="436" y1="64" x2="436" y2="84" stroke="#059669" strokeWidth="1.8" />
    <polygon points="436,84 452,104 436,124 420,104" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
    <line x1="436" y1="93" x2="436" y2="114" stroke="#059669" strokeWidth="1.8" />
    <polygon points="432,110 440,110 436,117" fill="#059669" />
    <line x1="436" y1="124" x2="436" y2="156" stroke="#059669" strokeWidth="1.8" />
    <text x="436" y="53" textAnchor="middle" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vπ', 9.5)}
    </text>

    {/* Collector bus + ro */}
    <line x1="436" y1="64" x2="512" y2="64" stroke="#059669" strokeWidth="1.8" />
    <line x1="484" y1="64" x2="484" y2="86" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 2" />
    <rect x="476" y="86" width="16" height="38" rx="3" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 2" />
    <line x1="484" y1="124" x2="484" y2="156" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 2" />
    <text x="498" y="109" fill="#475569" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ro', 9.2)}
    </text>
    <circle cx="512" cy="64" r="3.4" fill="#059669" />
    <text x="512" y="53" textAnchor="middle" fill="#059669" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      C
    </text>

    <text x="421" y="185" textAnchor="middle" fill="#4338ca" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      All 3 AC values come directly from DC {renderSvgNotation('IC', 8.5)}!
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2A: 3-STEP SUPERPOSITION TRANSFORMATION TO MIDBAND AC EQUIVALENT
 * ==========================================================================*/
const MidbandSuperpositionStepsSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 242"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Three-step Superposition transformation from the complete Common-Emitter amplifier circuit to the Midband AC Hybrid-pi equivalent circuit"
  >
    <rect x="0" y="0" width="760" height="242" rx="8" fill="#ffffff" />

    {/* ==================== PANEL 1: ORIGINAL CE CIRCUIT ==================== */}
    <rect x="8" y="8" width="224" height="226" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.6" />
    <text x="120" y="27" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      1. ORIGINAL CE AMPLIFIER
    </text>

    {/* +VCC Top Rail (crossed/annotated as 0V AC) */}
    <line x1="68" y1="52" x2="176" y2="52" stroke="#e11d48" strokeWidth="2.2" strokeDasharray="4 3" />
    <text x="122" y="45" textAnchor="middle" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('+VCC', 9.5)} → AC GND
    </text>

    {/* Ground rail panel 1 */}
    <line x1="20" y1="194" x2="220" y2="194" stroke="#1e293b" strokeWidth="2.2" />

    {/* vs + CC1 */}
    <circle cx="28" cy="112" r="9.5" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
    <path d="M 23 112 Q 25.5 107 28 112 T 33 112" fill="none" stroke="#4f46e5" strokeWidth="1.5" />
    <line x1="28" y1="121.5" x2="28" y2="194" stroke="#475569" strokeWidth="1.5" />
    <line x1="37.5" y1="112" x2="50" y2="112" stroke="#4f46e5" strokeWidth="1.8" />
    <line x1="50" y1="101" x2="50" y2="123" stroke="#0284c7" strokeWidth="2.8" />
    <line x1="57" y1="101" x2="57" y2="123" stroke="#0284c7" strokeWidth="2.8" />
    <text x="53" y="95" textAnchor="middle" fill="#0369a1" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC1', 9)}
    </text>
    <line x1="57" y1="112" x2="116" y2="112" stroke="#1e293b" strokeWidth="1.8" />

    {/* R1 & R2 */}
    <line x1="82" y1="52" x2="82" y2="62" stroke="#1e293b" strokeWidth="1.8" />
    <rect x="74" y="62" width="16" height="30" rx="3" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" />
    <line x1="82" y1="92" x2="82" y2="132" stroke="#1e293b" strokeWidth="1.8" />
    <text x="69" y="81" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1', 9.5)}
    </text>
    <rect x="74" y="132" width="16" height="32" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="82" y1="164" x2="82" y2="194" stroke="#1e293b" strokeWidth="1.8" />
    <text x="69" y="152" textAnchor="end" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R2', 9.5)}
    </text>

    {/* BJT Q1 */}
    <circle cx="128" cy="112" r="14" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="122" y1="103" x2="122" y2="121" stroke="#1e293b" strokeWidth="2.4" />
    <line x1="116" y1="112" x2="122" y2="112" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="122" y1="107" x2="144" y2="96" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="122" y1="117" x2="144" y2="128" stroke="#1e293b" strokeWidth="1.8" />
    <text x="115" y="137" textAnchor="middle" fill="#334155" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Q1', 9)}
    </text>

    {/* RC */}
    <line x1="144" y1="52" x2="144" y2="62" stroke="#1e293b" strokeWidth="1.8" />
    <rect x="136" y="62" width="16" height="28" rx="3" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" />
    <line x1="144" y1="90" x2="144" y2="96" stroke="#1e293b" strokeWidth="1.8" />
    <text x="157" y="80" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 9.5)}
    </text>

    {/* CC2 & RL */}
    <line x1="144" y1="96" x2="173" y2="96" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="173" y1="86" x2="173" y2="106" stroke="#0284c7" strokeWidth="2.8" />
    <line x1="180" y1="86" x2="180" y2="106" stroke="#0284c7" strokeWidth="2.8" />
    <text x="176" y="80" textAnchor="middle" fill="#0369a1" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC2', 9)}
    </text>
    <line x1="180" y1="96" x2="206" y2="96" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="206" y1="96" x2="206" y2="128" stroke="#1e293b" strokeWidth="1.8" />
    <rect x="198" y="128" width="16" height="34" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
    <line x1="206" y1="162" x2="206" y2="194" stroke="#1e293b" strokeWidth="1.8" />
    <text x="193" y="149" textAnchor="end" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RL', 9.5)}
    </text>

    {/* RE || CE */}
    <line x1="144" y1="128" x2="144" y2="136" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="130" y1="136" x2="162" y2="136" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="130" y1="136" x2="130" y2="146" stroke="#1e293b" strokeWidth="1.6" />
    <rect x="123" y="146" width="14" height="28" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.6" />
    <line x1="130" y1="174" x2="130" y2="194" stroke="#1e293b" strokeWidth="1.6" />
    <text x="119" y="164" textAnchor="end" fill="#0f172a" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE', 9)}
    </text>
    <line x1="162" y1="136" x2="162" y2="156" stroke="#d97706" strokeWidth="1.8" />
    <line x1="154" y1="156" x2="170" y2="156" stroke="#d97706" strokeWidth="2.6" />
    <line x1="154" y1="163" x2="170" y2="163" stroke="#d97706" strokeWidth="2.6" />
    <line x1="162" y1="163" x2="162" y2="194" stroke="#d97706" strokeWidth="1.8" />
    <text x="174" y="164" fill="#b45309" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CE', 9)}
    </text>

    <text x="120" y="218" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      DC &amp; AC active together
    </text>

    {/* ARROW 1 -> 2 */}
    <line x1="236" y1="120" x2="253" y2="120" stroke="#4f46e5" strokeWidth="2.6" />
    <polygon points="250,114 261,120 250,126" fill="#4f46e5" />

    {/* ==================== PANEL 2: GROUND +VCC & SHORT CAPS ==================== */}
    <rect x="264" y="8" width="234" height="226" rx="10" fill="#eef2ff" fillOpacity="0.45" stroke="#818cf8" strokeWidth="1.6" />
    <text x="381" y="27" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      2. GROUND +VCC &amp; SHORT CAPS
    </text>

    {/* Ground rail panel 2 */}
    <line x1="274" y1="194" x2="488" y2="194" stroke="#1e293b" strokeWidth="2.4" />

    {/* Input straight wire (CC1 shorted) */}
    <line x1="276" y1="96" x2="366" y2="96" stroke="#0284c7" strokeWidth="2.2" />
    <text x="292" y="87" textAnchor="middle" fill="#0369a1" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CC1', 8.8)}=wire
    </text>

    {/* R1 folded down beside R2 -> R1 || R2 */}
    <rect x="298" y="45" width="60" height="18" rx="4" fill="#ffe4e6" stroke="#fda4af" strokeWidth="1.2" />
    <text x="328" y="57" textAnchor="middle" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1 ∥ R2', 9.5)}
    </text>
    <line x1="312" y1="96" x2="312" y2="118" stroke="#e11d48" strokeWidth="1.8" />
    <rect x="304" y="118" width="16" height="40" rx="3" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" />
    <line x1="312" y1="158" x2="312" y2="194" stroke="#e11d48" strokeWidth="1.8" />
    <text x="299" y="142" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1', 9.5)}
    </text>

    <line x1="344" y1="96" x2="344" y2="118" stroke="#1e293b" strokeWidth="1.8" />
    <rect x="336" y="118" width="16" height="40" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="344" y1="158" x2="344" y2="194" stroke="#1e293b" strokeWidth="1.8" />
    <text x="357" y="142" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R2', 9.5)}
    </text>

    {/* BJT Q1 with Emitter shorted straight to GND */}
    <circle cx="384" cy="96" r="14" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="378" y1="87" x2="378" y2="105" stroke="#1e293b" strokeWidth="2.4" />
    <line x1="366" y1="96" x2="378" y2="96" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="378" y1="91" x2="400" y2="82" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="378" y1="101" x2="394" y2="114" stroke="#1e293b" strokeWidth="1.8" />
    {/* Emitter straight wire to GND */}
    <line x1="394" y1="114" x2="394" y2="194" stroke="#d97706" strokeWidth="2.4" />
    <rect x="365" y="166" width="58" height="16" rx="4" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.2" />
    <text x="394" y="177" textAnchor="middle" fill="#b45309" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CE', 8.5)}→GND
    </text>

    {/* Collector bus (CC2 shorted) -> RC folded down beside RL */}
    <line x1="400" y1="82" x2="472" y2="82" stroke="#059669" strokeWidth="2.2" />
    <rect x="422" y="45" width="60" height="18" rx="4" fill="#d1fae5" stroke="#6ee7b7" strokeWidth="1.2" />
    <text x="452" y="57" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC ∥ RL', 9.5)}
    </text>

    <line x1="432" y1="82" x2="432" y2="118" stroke="#e11d48" strokeWidth="1.8" />
    <rect x="424" y="118" width="16" height="40" rx="3" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" />
    <line x1="432" y1="158" x2="432" y2="194" stroke="#e11d48" strokeWidth="1.8" />
    <text x="420" y="142" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 9.5)}
    </text>

    <line x1="468" y1="82" x2="468" y2="118" stroke="#059669" strokeWidth="1.8" />
    <rect x="460" y="118" width="16" height="40" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
    <line x1="468" y1="158" x2="468" y2="194" stroke="#059669" strokeWidth="1.8" />
    <text x="480" y="142" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RL', 9.5)}
    </text>

    <text x="381" y="218" textAnchor="middle" fill="#3730a3" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Top ends of {renderSvgNotation('R1, RC', 9.5)} fold to GND
    </text>

    {/* ARROW 2 -> 3 */}
    <line x1="502" y1="120" x2="519" y2="120" stroke="#059669" strokeWidth="2.6" />
    <polygon points="516,114 527,120 516,126" fill="#059669" />

    {/* ==================== PANEL 3: REPLACE Q1 WITH HYBRID-π ==================== */}
    <rect x="530" y="8" width="222" height="226" rx="10" fill="#ecfdf5" fillOpacity="0.55" stroke="#34d399" strokeWidth="1.6" />
    <text x="641" y="27" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      3. DROP IN HYBRID-π MODEL
    </text>

    {/* Ground rail panel 3 */}
    <line x1="540" y1="194" x2="742" y2="194" stroke="#1e293b" strokeWidth="2.4" />

    {/* Base bus */}
    <line x1="544" y1="92" x2="606" y2="92" stroke="#4f46e5" strokeWidth="2.2" />
    {/* R1||R2 */}
    <line x1="564" y1="92" x2="564" y2="118" stroke="#1e293b" strokeWidth="1.8" />
    <rect x="556" y="118" width="16" height="40" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="564" y1="158" x2="564" y2="194" stroke="#1e293b" strokeWidth="1.8" />
    <text x="564" y="78" textAnchor="middle" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1∥R2', 9.5)}
    </text>

    {/* rπ */}
    <line x1="606" y1="92" x2="606" y2="118" stroke="#4f46e5" strokeWidth="2" />
    <rect x="598" y="118" width="16" height="40" rx="3" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
    <line x1="606" y1="158" x2="606" y2="194" stroke="#4f46e5" strokeWidth="2" />
    <text x="606" y="78" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('rπ', 10.5)}
    </text>

    {/* gm·vπ */}
    <line x1="658" y1="92" x2="658" y2="112" stroke="#059669" strokeWidth="2" />
    <polygon points="658,112 674,132 658,152 642,132" fill="#ffffff" stroke="#059669" strokeWidth="2" />
    <line x1="658" y1="121" x2="658" y2="142" stroke="#059669" strokeWidth="1.8" />
    <polygon points="654,138 662,138 658,146" fill="#059669" />
    <line x1="658" y1="152" x2="658" y2="194" stroke="#059669" strokeWidth="2" />
    <text x="658" y="78" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vπ', 10)}
    </text>

    {/* Collector bus -> RC||RL -> vo */}
    <line x1="658" y1="92" x2="736" y2="92" stroke="#059669" strokeWidth="2.2" />
    <line x1="708" y1="92" x2="708" y2="118" stroke="#059669" strokeWidth="1.8" />
    <rect x="700" y="118" width="16" height="40" rx="3" fill="#ffffff" stroke="#059669" strokeWidth="1.8" />
    <line x1="708" y1="158" x2="708" y2="194" stroke="#059669" strokeWidth="1.8" />
    <text x="708" y="78" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC∥RL', 9.5)}
    </text>
    <circle cx="736" cy="92" r="3.8" fill="#059669" />
    <text x="736" y="112" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo', 10.5)}
    </text>

    <text x="641" y="218" textAnchor="middle" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Ready to solve {renderSvgNotation('Ri, Ro, Avmid', 9.5)}!
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2B: MIDBAND AC HYBRID-π EQUIVALENT (BYPASSED vs UNBYPASSED TOGGLE)
 * ==========================================================================*/
const MidbandHybridPiSvg: React.FC<{ unbypassed: boolean }> = ({ unbypassed }) => (
  <svg
    viewBox="0 0 740 286"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label={
      unbypassed
        ? 'Midband AC hybrid-pi equivalent circuit with unbypassed emitter resistor RE between emitter and AC ground'
        : 'Midband AC hybrid-pi equivalent circuit with emitter grounded via CE showing Ri, r-pi, gm v-pi, ro, RC, Ro, and RL'
    }
  >
    {/* Crisp White Background */}
    <rect x="0" y="0" width="740" height="286" rx="8" fill="#ffffff" />

    {/* AC Ground Rail */}
    <line x1="24" y1="242" x2="716" y2="242" stroke="#1e293b" strokeWidth="2.8" />
    <text x="370" y="268" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {unbypassed
        ? 'COMMON AC GROUND (+VCC Grounded; RE Remains in AC Path)'
        : 'COMMON AC GROUND (+VCC Grounded; Emitter Grounded via CE)'}
    </text>

    {/* Input Source vs + Rs */}
    <circle cx="52" cy="158" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
    <path d="M 42 158 Q 47 149 52 158 T 62 158" fill="none" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="52" y="130" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vs', 13)}
    </text>
    <line x1="52" y1="176" x2="52" y2="242" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="52" y1="140" x2="52" y2="74" stroke="#4f46e5" strokeWidth="2.4" />
    <line x1="52" y1="74" x2="86" y2="74" stroke="#4f46e5" strokeWidth="2.4" />

    {/* Rs */}
    <rect x="86" y="62" width="48" height="24" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <text x="110" y="51" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Rs', 12.5)}
    </text>
    <line x1="134" y1="74" x2="306" y2="74" stroke="#4f46e5" strokeWidth="2.6" />

    {/* Base Node vi & Ri Look-in Arrow */}
    <circle cx="166" cy="74" r="4.8" fill="#4f46e5" />
    <text x="166" y="51" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 13)}
    </text>
    <line x1="148" y1="100" x2="176" y2="100" stroke="#4f46e5" strokeWidth="2" />
    <polygon points="173,95 184,100 173,105" fill="#4f46e5" />
    <text x="166" y="120" textAnchor="middle" fill="#3730a3" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Ri', 11.5)} →
    </text>

    {/* R1 || R2 */}
    <line x1="228" y1="74" x2="228" y2="124" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="216" y="124" width="24" height="54" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="228" y1="178" x2="228" y2="242" stroke="#1e293b" strokeWidth="2.2" />
    <text x="228" y="51" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1 ∥ R2', 12)}
    </text>

    {/* rπ */}
    <line x1="306" y1="74" x2="306" y2="104" stroke="#4f46e5" strokeWidth="2.4" />
    <rect x="294" y="104" width="24" height="50" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
    <text x="328" y="124" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('rπ', 13)}
    </text>
    <text x="328" y="144" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +{renderSvgNotation('vπ', 12)}−
    </text>

    {/* Dependent Current Source gm·vπ */}
    <line x1="436" y1="74" x2="436" y2="96" stroke="#059669" strokeWidth="2.4" />
    <polygon points="436,96 462,126 436,156 410,126" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
    <line x1="436" y1="109" x2="436" y2="140" stroke="#059669" strokeWidth="2.4" />
    <polygon points="430,135 442,135 436,146" fill="#059669" />
    <text x="436" y="51" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vπ', 13)}
    </text>

    {/* Emitter branch: either direct to GND or via shared RE */}
    {unbypassed ? (
      <>
        <line x1="306" y1="154" x2="306" y2="174" stroke="#4f46e5" strokeWidth="2.4" />
        <line x1="436" y1="156" x2="436" y2="174" stroke="#059669" strokeWidth="2.4" />
        <line x1="306" y1="174" x2="436" y2="174" stroke="#d97706" strokeWidth="2.8" />
        <circle cx="371" cy="174" r="4.8" fill="#d97706" />
        <text x="371" y="164" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Emitter (E)
        </text>
        <line x1="371" y1="174" x2="371" y2="188" stroke="#d97706" strokeWidth="2.4" />
        <rect x="359" y="188" width="24" height="38" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="2.4" />
        <text x="392" y="212" fill="#92400e" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 12)} (Unbypassed)
        </text>
        <line x1="371" y1="226" x2="371" y2="242" stroke="#d97706" strokeWidth="2.4" />
      </>
    ) : (
      <>
        <line x1="306" y1="154" x2="306" y2="242" stroke="#4f46e5" strokeWidth="2.4" />
        <line x1="436" y1="156" x2="436" y2="242" stroke="#059669" strokeWidth="2.4" />
      </>
    )}

    {/* Collector Bus to ro, RC, RL */}
    <line x1="436" y1="74" x2="690" y2="74" stroke="#059669" strokeWidth="2.6" />

    {/* Optional ro (dashed/subtle) */}
    {!unbypassed && (
      <>
        <line x1="502" y1="74" x2="502" y2="124" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
        <rect x="492" y="124" width="20" height="54" rx="4" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
        <line x1="502" y1="178" x2="502" y2="242" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
        <text x="502" y="51" textAnchor="middle" fill="#475569" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ro', 12)}
        </text>
      </>
    )}

    {/* RC */}
    <line x1="562" y1="74" x2="562" y2="124" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="550" y="124" width="24" height="54" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="562" y1="178" x2="562" y2="242" stroke="#1e293b" strokeWidth="2.2" />
    <text x="562" y="51" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 12.5)}
    </text>

    {/* Ro Look-back marker */}
    <line x1="594" y1="100" x2="620" y2="100" stroke="#0f766e" strokeWidth="2" />
    <polygon points="597,95 586,100 597,105" fill="#0f766e" />
    <text x="606" y="120" textAnchor="middle" fill="#0f766e" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ← {renderSvgNotation('Ro', 11.5)}
    </text>

    {/* RL */}
    <line x1="650" y1="74" x2="650" y2="124" stroke="#059669" strokeWidth="2.4" />
    <rect x="638" y="124" width="24" height="54" rx="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
    <line x1="650" y1="178" x2="650" y2="242" stroke="#059669" strokeWidth="2.4" />
    <text x="650" y="51" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RL', 12.5)}
    </text>

    {/* Output node vo */}
    <circle cx="690" cy="74" r="5" fill="#059669" />
    <text x="702" y="79" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo', 14)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2C: SIDE-BY-SIDE DERIVATION OF INPUT RESISTANCE (Ri) & OUTPUT RESISTANCE (Ro)
 * ==========================================================================*/
const RiRoDerivationSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 258"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Side-by-side circuit diagrams showing how input current ii divides through R1, R2, and r-pi in parallel to give Ri, and how setting vs to zero opens gm v-pi so test voltage vt sees only RC in parallel with ro for Ro"
  >
    <rect x="0" y="0" width="760" height="258" rx="8" fill="#ffffff" />

    {/* ==================== LEFT PANEL: INPUT RESISTANCE Ri ==================== */}
    <rect x="8" y="8" width="364" height="242" rx="10" fill="#eef2ff" fillOpacity="0.4" stroke="#818cf8" strokeWidth="1.6" />
    <text x="190" y="29" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      PART A · INPUT RESISTANCE ({renderSvgNotation('Ri', 11.5)})
    </text>

    {/* AC Ground Rail Left */}
    <line x1="22" y1="206" x2="358" y2="206" stroke="#1e293b" strokeWidth="2.4" />

    {/* Base Input Bus */}
    <line x1="46" y1="86" x2="314" y2="86" stroke="#4f46e5" strokeWidth="2.4" />
    <circle cx="46" cy="86" r="4.5" fill="#4f46e5" />
    <text x="36" y="90" textAnchor="end" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 12)}
    </text>

    {/* Input current arrow ii -> */}
    <line x1="58" y1="72" x2="94" y2="72" stroke="#4f46e5" strokeWidth="2" />
    <polygon points="90,67 100,72 90,77" fill="#4f46e5" />
    <text x="78" y="63" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ii', 11)}
    </text>

    {/* Look-in indicator Ri -> */}
    <line x1="46" y1="116" x2="86" y2="116" stroke="#4338ca" strokeWidth="2" />
    <polygon points="82,111 93,116 82,121" fill="#4338ca" />
    <text x="68" y="136" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Ri = vi / ii', 11)}
    </text>

    {/* Branch 1: R1 */}
    <line x1="150" y1="86" x2="150" y2="122" stroke="#1e293b" strokeWidth="2" />
    <rect x="140" y="122" width="20" height="46" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <line x1="150" y1="168" x2="150" y2="206" stroke="#1e293b" strokeWidth="2" />
    <text x="134" y="109" textAnchor="end" fill="#4f46e5" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓{renderSvgNotation('i1', 10)}
    </text>
    <text x="134" y="150" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R1', 11.5)}
    </text>

    {/* Branch 2: R2 */}
    <line x1="230" y1="86" x2="230" y2="122" stroke="#1e293b" strokeWidth="2" />
    <rect x="220" y="122" width="20" height="46" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <line x1="230" y1="168" x2="230" y2="206" stroke="#1e293b" strokeWidth="2" />
    <text x="214" y="109" textAnchor="end" fill="#4f46e5" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓{renderSvgNotation('i2', 10)}
    </text>
    <text x="214" y="150" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('R2', 11.5)}
    </text>

    {/* Branch 3: rπ */}
    <line x1="314" y1="86" x2="314" y2="122" stroke="#4f46e5" strokeWidth="2.2" />
    <rect x="304" y="122" width="20" height="46" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
    <line x1="314" y1="168" x2="314" y2="206" stroke="#4f46e5" strokeWidth="2.2" />
    <text x="298" y="109" textAnchor="end" fill="#4f46e5" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓{renderSvgNotation('ib', 10)}
    </text>
    <text x="331" y="142" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('rπ', 12)}
    </text>
    <text x="331" y="158" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +{renderSvgNotation('vπ', 10)}−
    </text>

    <text x="190" y="233" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      3 parallel paths to GND ⇒ {renderSvgNotation('Ri = R1 ∥ R2 ∥ rπ', 11)}
    </text>

    {/* ==================== RIGHT PANEL: OUTPUT RESISTANCE Ro ==================== */}
    <rect x="384" y="8" width="368" height="242" rx="10" fill="#ecfdf5" fillOpacity="0.45" stroke="#34d399" strokeWidth="1.6" />
    <text x="568" y="29" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      PART B · OUTPUT RESISTANCE ({renderSvgNotation('Ro', 11.5)})
    </text>

    {/* AC Ground Rail Right */}
    <line x1="398" y1="206" x2="738" y2="206" stroke="#1e293b" strokeWidth="2.4" />

    {/* Left sub-box inside Panel B: Why gm·vπ becomes OPEN */}
    <rect x="398" y="46" width="114" height="148" rx="8" fill="#fff1f2" fillOpacity="0.7" stroke="#fda4af" strokeWidth="1.4" strokeDasharray="4 3" />
    <text x="455" y="64" textAnchor="middle" fill="#be123c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Set {renderSvgNotation('vs = 0 V', 10)}
    </text>
    <text x="455" y="80" textAnchor="middle" fill="#be123c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ⇒ {renderSvgNotation('vπ = 0 V', 10)}
    </text>

    {/* Disabled/Open dependent source diamond */}
    <polygon points="455,96 476,120 455,144 434,120" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="4 3" />
    <line x1="436" y1="100" x2="474" y2="140" stroke="#e11d48" strokeWidth="2" />
    <text x="455" y="164" textAnchor="middle" fill="#be123c" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vπ = 0 A', 9.8)}
    </text>
    <text x="455" y="180" textAnchor="middle" fill="#9f1239" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      (OPEN CIRCUIT)
    </text>

    {/* Collector Test Bus */}
    <line x1="536" y1="86" x2="720" y2="86" stroke="#059669" strokeWidth="2.4" />

    {/* ro (dashed) */}
    <line x1="556" y1="86" x2="556" y2="122" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
    <rect x="547" y="122" width="18" height="46" rx="4" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
    <line x1="556" y1="168" x2="556" y2="206" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
    <text x="556" y="72" textAnchor="middle" fill="#475569" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ro', 11.5)}
    </text>

    {/* RC */}
    <line x1="620" y1="86" x2="620" y2="122" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="610" y="122" width="20" height="46" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="620" y1="168" x2="620" y2="206" stroke="#1e293b" strokeWidth="2.2" />
    <text x="620" y="72" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 12)}
    </text>

    {/* Look-back indicator <- Ro */}
    <line x1="650" y1="112" x2="682" y2="112" stroke="#0f766e" strokeWidth="2" />
    <polygon points="654,107 643,112 654,117" fill="#0f766e" />
    <text x="664" y="131" textAnchor="middle" fill="#0f766e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ← {renderSvgNotation('Ro', 11)}
    </text>

    {/* Test current <- ix */}
    <line x1="666" y1="72" x2="702" y2="72" stroke="#059669" strokeWidth="2" />
    <polygon points="670,67 660,72 670,77" fill="#059669" />
    <text x="684" y="63" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('ix', 11)}
    </text>

    {/* RL removed tag */}
    <text x="716" y="54" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ({renderSvgNotation('RL', 9)} off)
    </text>

    {/* Test Voltage Source vx */}
    <line x1="720" y1="86" x2="720" y2="132" stroke="#059669" strokeWidth="2.2" />
    <circle cx="720" cy="148" r="16" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <text x="720" y="145" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      +
    </text>
    <text x="720" y="159" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      −
    </text>
    <line x1="720" y1="164" x2="720" y2="206" stroke="#059669" strokeWidth="2.2" />
    <text x="698" y="153" textAnchor="end" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vx', 12)}
    </text>

    <text x="568" y="233" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Ro = vx / ix = RC ∥ ro ≈ RC', 11)}
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2D: WHY vo IS NEGATIVE (CLOSED CURRENT LOOP + REAL-CIRCUIT CHECK)
 * ==========================================================================*/
const CollectorSignInversionSvg: React.FC = () => (
  <svg
    viewBox="0 0 740 236"
    className="w-full max-w-4xl mx-auto h-auto block"
    role="img"
    aria-label="Two-panel explanation showing why the output voltage vo is negative: first via the closed current loop where gm v-pi forces current upward through R'L from 0 V ground to vo, and second via the real circuit equation vC = VCC - iC RC"
  >
    <rect x="0" y="0" width="740" height="236" rx="8" fill="#ffffff" />

    {/* ==================== LEFT PANEL: CLOSED CURRENT LOOP ==================== */}
    <rect x="8" y="8" width="376" height="220" rx="10" fill="#ecfdf5" fillOpacity="0.45" stroke="#34d399" strokeWidth="1.6" />
    <text x="196" y="28" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      1. FOLLOW THE CLOSED CURRENT LOOP
    </text>

    {/* Top Collector Bus */}
    <line x1="98" y1="68" x2="294" y2="68" stroke="#059669" strokeWidth="2.4" />
    {/* Top return current arrow (pointing LEFT back into gm*vpi) */}
    <line x1="168" y1="56" x2="206" y2="56" stroke="#e11d48" strokeWidth="2" />
    <polygon points="172,51 162,56 172,61" fill="#e11d48" />
    <text x="187" y="48" textAnchor="middle" fill="#be123c" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vπ', 9.8)}
    </text>

    {/* Output node dot vo */}
    <circle cx="294" cy="68" r="4.5" fill="#e11d48" />
    <text x="304" y="72" fill="#be123c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo', 12)}
    </text>

    {/* Ground Bus (0 V) */}
    <line x1="36" y1="186" x2="358" y2="186" stroke="#1e293b" strokeWidth="2.6" />
    {/* Bottom current arrow (pointing RIGHT along ground) */}
    <line x1="164" y1="198" x2="204" y2="198" stroke="#e11d48" strokeWidth="2" />
    <polygon points="200,193 210,198 200,203" fill="#e11d48" />
    <text x="196" y="218" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      COMMON AC GROUND (0 V)
    </text>

    {/* Dependent Current Source gm·vπ (pulls DOWN) */}
    <line x1="98" y1="68" x2="98" y2="98" stroke="#059669" strokeWidth="2.2" />
    <polygon points="98,98 120,124 98,150 76,124" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <line x1="98" y1="109" x2="98" y2="137" stroke="#e11d48" strokeWidth="2.4" />
    <polygon points="92,132 104,132 98,143" fill="#e11d48" />
    <line x1="98" y1="150" x2="98" y2="186" stroke="#059669" strokeWidth="2.2" />
    <text x="68" y="120" textAnchor="end" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('gm·vπ', 10.5)}
    </text>
    <text x="68" y="136" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      (pulls ↓)
    </text>

    {/* Load R'L = RC || RL with UPWARD current and + / - polarity */}
    <line x1="264" y1="68" x2="264" y2="98" stroke="#1e293b" strokeWidth="2.2" />
    <rect x="252" y="98" width="24" height="54" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <line x1="264" y1="152" x2="264" y2="186" stroke="#1e293b" strokeWidth="2.2" />

    {/* Upward current arrow beside R'L */}
    <line x1="234" y1="150" x2="234" y2="104" stroke="#e11d48" strokeWidth="2.4" />
    <polygon points="228,109 240,109 234,98" fill="#e11d48" />
    <text x="225" y="124" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      flows ↑
    </text>
    <text x="225" y="138" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      through {renderSvgNotation("R'L", 9.5)}
    </text>

    {/* Polarity signs beside R'L: - at top (vo), + at bottom (0 V) */}
    <text x="288" y="104" fill="#be123c" fontSize="14" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
      −
    </text>
    <text x="303" y="102" fill="#be123c" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ({renderSvgNotation('vo', 9.8)} &lt; 0 V)
    </text>
    <text x="288" y="130" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation("R'L", 11.5)}
    </text>
    <text x="288" y="159" fill="#047857" fontSize="14" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
      +
    </text>
    <text x="303" y="157" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      (0 V end)
    </text>

    {/* ==================== RIGHT PANEL: REAL-CIRCUIT INTUITION ==================== */}
    <rect x="396" y="8" width="336" height="220" rx="10" fill="#fffbeb" fillOpacity="0.5" stroke="#fbbf24" strokeWidth="1.6" />
    <text x="564" y="28" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      2. REAL-CIRCUIT INTUITION (WHY IT DROPS)
    </text>

    {/* Mini real collector leg on the left of Panel 2 */}
    <circle cx="446" cy="54" r="3.5" fill="#b45309" />
    <text x="446" y="45" textAnchor="middle" fill="#92400e" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('+VCC', 9.8)}
    </text>
    <line x1="446" y1="54" x2="446" y2="66" stroke="#1e293b" strokeWidth="2" />
    <rect x="437" y="66" width="18" height="38" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <text x="431" y="89" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RC', 10)}
    </text>
    <line x1="446" y1="104" x2="446" y2="146" stroke="#1e293b" strokeWidth="2" />
    <text x="454" y="122" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      ↓{renderSvgNotation('iC', 9.5)}
    </text>
    <circle cx="446" cy="130" r="4" fill="#e11d48" />
    <text x="436" y="134" textAnchor="end" fill="#be123c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vC', 10.5)}
    </text>
    <circle cx="446" cy="162" r="15" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <text x="446" y="166" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Q1', 10)}
    </text>
    <line x1="446" y1="177" x2="446" y2="202" stroke="#1e293b" strokeWidth="2" />
    <line x1="432" y1="202" x2="460" y2="202" stroke="#1e293b" strokeWidth="2.4" />

    {/* 4-Step Cause-and-Effect Chain */}
    <rect x="494" y="44" width="224" height="30" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.2" />
    <text x="606" y="63" textAnchor="middle" fill="#312e81" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      1. Input {renderSvgNotation('vi', 10)} goes UP (+)
    </text>

    <text x="606" y="84" textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="700">↓</text>

    <rect x="494" y="88" width="224" height="30" rx="6" fill="#fef3c7" stroke="#fcd34d" strokeWidth="1.2" />
    <text x="606" y="107" textAnchor="middle" fill="#92400e" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      2. {renderSvgNotation('Q1', 10)} pulls MORE {renderSvgNotation('iC', 10)} downward
    </text>

    <text x="606" y="128" textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="700">↓</text>

    <rect x="494" y="132" width="224" height="30" rx="6" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.2" />
    <text x="606" y="151" textAnchor="middle" fill="#1e293b" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      3. Bigger voltage drop {renderSvgNotation('iC·RC', 10)}
    </text>

    <text x="606" y="172" textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="700">↓</text>

    <rect x="494" y="176" width="224" height="34" rx="6" fill="#ffe4e6" stroke="#fda4af" strokeWidth="1.4" />
    <text x="606" y="197" textAnchor="middle" fill="#be123c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      4. {renderSvgNotation('vC = VCC − iC·RC', 10)} drops (−)!
    </text>
  </svg>
);

/* ============================================================================
 * SVG 2E: TWO-STAGE GAIN CHAIN — INPUT DIVIDER (vs -> vi) THEN AMPLIFIER (vi -> vo)
 * ==========================================================================*/
const InputDividerAvsSvg: React.FC = () => (
  <svg
    viewBox="0 0 680 176"
    className="w-full max-w-3xl mx-auto h-auto block"
    role="img"
    aria-label="Two-stage signal path showing how source voltage vs divides across Rs and Ri to produce base voltage vi, which the amplifier then multiplies by Avmid to produce output voltage vo"
  >
    <rect x="0" y="0" width="680" height="176" rx="8" fill="#ffffff" />

    {/* ==================== LEFT PANEL: INPUT VOLTAGE DIVIDER ==================== */}
    <rect x="8" y="8" width="336" height="160" rx="10" fill="#eef2ff" fillOpacity="0.45" stroke="#818cf8" strokeWidth="1.5" />
    <text x="176" y="27" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      1. INPUT VOLTAGE DIVIDER ({renderSvgNotation('vs → vi', 10.5)})
    </text>

    {/* Ground rail */}
    <line x1="24" y1="136" x2="210" y2="136" stroke="#1e293b" strokeWidth="2.2" />

    {/* Source vs */}
    <circle cx="52" cy="96" r="14" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
    <path d="M 44 96 Q 48 89 52 96 T 60 96" fill="none" stroke="#4f46e5" strokeWidth="1.8" />
    <text x="32" y="100" textAnchor="end" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vs', 11.5)}
    </text>
    <line x1="52" y1="110" x2="52" y2="136" stroke="#1e293b" strokeWidth="2" />
    <line x1="52" y1="82" x2="52" y2="58" stroke="#4f46e5" strokeWidth="2" />
    <line x1="52" y1="58" x2="84" y2="58" stroke="#4f46e5" strokeWidth="2" />

    {/* Rs */}
    <rect x="84" y="48" width="44" height="20" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <text x="106" y="42" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Rs', 11)}
    </text>
    <line x1="128" y1="58" x2="196" y2="58" stroke="#4f46e5" strokeWidth="2.2" />

    {/* Ri */}
    <line x1="176" y1="58" x2="176" y2="76" stroke="#4f46e5" strokeWidth="2" />
    <rect x="166" y="76" width="20" height="40" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
    <line x1="176" y1="116" x2="176" y2="136" stroke="#4f46e5" strokeWidth="2" />
    <text x="158" y="100" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('Ri', 11.5)}
    </text>

    {/* vi Node */}
    <circle cx="196" cy="58" r="4" fill="#4f46e5" />
    <text x="206" y="62" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 11.5)} (Base)
    </text>

    {/* Clean divider ratio badge */}
    <rect x="206" y="82" width="128" height="44" rx="7" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.4" />
    <text x="270" y="99" textAnchor="middle" fill="#4338ca" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Divider fraction:
    </text>
    <text x="270" y="116" textAnchor="middle" fill="#1e1b4b" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi / vs = Ri / (Rs+Ri)', 10.2)}
    </text>

    <text x="176" y="156" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Part of {renderSvgNotation('vs', 9.5)} drops across {renderSvgNotation('Rs', 9.5)}; {renderSvgNotation('vi', 9.5)} reaches the Base
    </text>

    {/* CENTER ARROW */}
    <line x1="348" y1="88" x2="367" y2="88" stroke="#059669" strokeWidth="2.8" />
    <polygon points="364,82 376,88 364,94" fill="#059669" />

    {/* ==================== RIGHT PANEL: AMPLIFIER STAGE ==================== */}
    <rect x="380" y="8" width="292" height="160" rx="10" fill="#ecfdf5" fillOpacity="0.5" stroke="#34d399" strokeWidth="1.5" />
    <text x="526" y="27" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      2. AMPLIFIER MULTIPLIES {renderSvgNotation('vi → vo', 10.5)}
    </text>

    {/* Input arrow vi */}
    <line x1="392" y1="88" x2="438" y2="88" stroke="#4f46e5" strokeWidth="2.4" />
    <polygon points="434,83 444,88 434,93" fill="#4f46e5" />
    <text x="415" y="77" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vi', 11.5)}
    </text>

    {/* Amplifier Gain Block */}
    <rect x="444" y="58" width="152" height="60" rx="9" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
    <text x="520" y="82" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      × {renderSvgNotation('Avmid', 12.5)}
    </text>
    <text x="520" y="103" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      = {renderSvgNotation('−gm · (RC ∥ RL)', 10.5)}
    </text>

    {/* Output arrow vo */}
    <line x1="596" y1="88" x2="640" y2="88" stroke="#059669" strokeWidth="2.4" />
    <polygon points="636,83 646,88 636,93" fill="#059669" />
    <text x="655" y="92" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('vo', 12)}
    </text>

    <text x="526" y="148" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Multiply both: {renderSvgNotation('Avs = (vi / vs) · (vo / vi)', 10)}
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
  const [showUnbypassedDiagram, setShowUnbypassedDiagram] = useState<boolean>(false);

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
      <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
              STEP 02 · DC ANALYSIS &amp; AC ANALYSIS
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              DC Analysis and AC Analysis of the RC-Coupled BJT Amplifier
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
                ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                : 'bg-white text-slate-800 border-slate-200 hover:border-amber-300 hover:bg-amber-50/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm sm:text-base font-bold">
                1. DC Analysis
              </span>
              <span
                className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                  primaryMode === 'dc'
                    ? 'bg-amber-700/80 text-amber-50'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                f = 0 Hz
              </span>
            </div>
            <p
              className={`mt-0.5 text-xs ${
                primaryMode === 'dc' ? 'text-amber-50' : 'text-slate-500'
              }`}
            >
              DC equivalent circuit, Thévenin bias (<MathFormula formula="VTh, RTh" className={primaryMode === 'dc' ? 'text-white' : 'text-slate-600'} />), and Q-point (<MathFormula formula="ICQ, VCEQ" className={primaryMode === 'dc' ? 'text-white' : 'text-slate-600'} />)
            </p>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={primaryMode === 'ac'}
            onClick={() => setPrimaryMode('ac')}
            className={`px-4 py-3 rounded-xl border-2 text-left transition-colors ${
              primaryMode === 'ac'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-white text-slate-800 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm sm:text-base font-bold">
                2. AC Analysis
              </span>
              <span
                className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                  primaryMode === 'ac'
                    ? 'bg-indigo-700/80 text-indigo-50'
                    : 'bg-indigo-100 text-indigo-800'
                }`}
              >
                Small-Signal
              </span>
            </div>
            <p
              className={`mt-0.5 text-xs ${
                primaryMode === 'ac' ? 'text-indigo-50' : 'text-slate-500'
              }`}
            >
              Midband Hybrid-π (<MathFormula formula="Ri, Ro, Avmid, Avs" className={primaryMode === 'ac' ? 'text-white' : 'text-slate-600'} />) + Low (<MathFormula formula="fL" className={primaryMode === 'ac' ? 'text-white' : 'text-slate-600'} />) &amp; High (<MathFormula formula="fH" className={primaryMode === 'ac' ? 'text-white' : 'text-slate-600'} />) Frequency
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
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-indigo-600 text-white shrink-0">
                    1.1
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900">
                    What is the Q-Point?
                  </h4>
                </div>
                <div className="inline-flex items-center gap-2 rounded-lg bg-white border border-indigo-200 px-3 py-1.5 text-sm font-semibold text-indigo-950 self-start sm:self-auto">
                  <MathFormula formula="Q = (ICQ, VCEQ)" />
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                The <strong>Quiescent Point (Q-point)</strong>—also called the <em>quiet</em> or <em>no-signal</em> operating point—is the steady Direct Current (DC) operating point of a transistor when <strong>no Alternating Current (AC) input signal</strong> is applied (<MathFormula formula="vi = 0" />). It is represented by the coordinate pair{' '}
                <MathFormula formula="Q = (ICQ, VCEQ)" /> on the Common-Emitter (CE) output characteristics, where{' '}
                <MathFormula formula="ICQ" /> is the steady DC collector current and{' '}
                <MathFormula formula="VCEQ" /> is the steady DC collector–emitter voltage (written simply as{' '}
                <MathFormula formula="IC" /> and <MathFormula formula="VCE" /> in the bias steps below).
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

            {/* Full-Width 3-Stage Visual Transformation from Basic Circuit -> DC Equivalent */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/35 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs font-mono font-bold text-amber-900 inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-600" />
                  1.2 HOW THE DC EQUIVALENT CIRCUIT IS DERIVED FROM THE BASIC AMPLIFIER (3 STAGES)
                </div>
                <span className="text-[11px] font-mono text-amber-800">
                  Superposition at <MathFormula formula="f = 0 Hz" className="text-amber-900" />
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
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

                {/* Stage 2 */}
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

                {/* Stage 3 */}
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
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left (7 cols): Complete 5-Step DC Derivation */}
              <div className="xl:col-span-7 space-y-3.5">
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
                      Combining <MathFormula formula="IC" /> from Step 3 and <MathFormula formula="VCE" /> from Step 4 gives the transistor&apos;s quiescent point (e.g., <MathFormula formula="Q = (1.3 mA, 4.6 V)" /> for the lab defaults).
                    </p>
                  </div>
                  <div className="rounded-lg bg-white border border-emerald-300 px-3.5 py-2 text-sm sm:text-base font-bold text-emerald-950 shrink-0 self-start sm:self-center">
                    <MathFormula formula="Q = (ICQ, VCEQ)" />
                  </div>
                </div>

                <StepBlock number="Step 5" title="Convert DC Current (IC) into AC Model Values (gm, rπ, ro)" accent="indigo">
                  <p>
                    Before we analyze the AC signal in Tab 2, we replace the transistor with <strong>3 simple AC numbers</strong>. Think of DC current <MathFormula formula="IC" /> as setting the &ldquo;sensitivity&rdquo; of the transistor: higher <MathFormula formula="IC" /> puts the transistor on a steeper part of its curve, making it amplify AC signals more strongly.
                  </p>

                  <div className="rounded-lg bg-white border border-indigo-200/80 p-2.5">
                    <SmallSignalSlopeSvg />
                  </div>

                  <div className="space-y-2.5 pt-1">
                    {/* 1. gm */}
                    <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                      <div className="text-xs font-bold text-indigo-900">
                        1. Transconductance (<MathFormula formula="gm" className="text-indigo-900" />) — Signal amplification strength
                      </div>
                      <p className="text-xs text-slate-700">
                        Tells you how much AC output current (<MathFormula formula="ic" />) you get for a small AC input voltage (<MathFormula formula="vπ" />). Simply divide DC current <MathFormula formula="IC" /> by the room-temperature constant <MathFormula formula="VT = 26 mV" />:
                      </p>
                      <MathFormula display formula="gm = IC / VT     (gives  ic = gm · vπ)" />
                    </div>

                    {/* 2. rπ */}
                    <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                      <div className="text-xs font-bold text-indigo-900">
                        2. Base Input Resistance (<MathFormula formula="rπ" className="text-indigo-900" />) — AC resistance seen at the Base
                      </div>
                      <p className="text-xs text-slate-700">
                        Since AC input resistance is <MathFormula formula="vπ / ib" /> and <MathFormula formula="ib = ic / β = (gm · vπ) / β" />, <MathFormula formula="vπ" /> cancels out leaving:
                      </p>
                      <MathFormula display formula="rπ = β / gm" />
                    </div>

                    {/* 3. ro */}
                    <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                      <div className="text-xs font-bold text-indigo-900">
                        3. Internal Output Resistance (<MathFormula formula="ro" className="text-indigo-900" />) — Usually ignored in basic calculations
                      </div>
                      <p className="text-xs text-slate-700">
                        Found by dividing the transistor&apos;s Early Voltage <MathFormula formula="VA" /> (typically <MathFormula formula="50 V–100 V" />) by <MathFormula formula="IC" />:
                      </p>
                      <MathFormula display formula="ro = VA / IC     (very large, 50 kΩ–100 kΩ ≫ RC, so RC ∥ ro ≈ RC)" />
                    </div>
                  </div>
                </StepBlock>
              </div>

              {/* Right (5 cols): Component Fate Summary + Worked Numerical Check */}
              <div className="xl:col-span-5 space-y-4">
                <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-mono font-bold text-slate-800 uppercase">
                    What Happens to Each Part at DC (f = 0 Hz)?
                  </div>
                  <div className="divide-y divide-slate-200 text-xs">
                    <div className="p-3 flex items-start justify-between gap-3">
                      <span className="font-mono font-bold text-slate-900 shrink-0">
                        <MathFormula formula="vi" />
                      </span>
                      <span className="text-slate-600 text-right">
                        Zeroed (<MathFormula formula="0 V" />) &amp; isolated by open <MathFormula formula="CC1" />
                      </span>
                    </div>
                    <div className="p-3 flex items-start justify-between gap-3">
                      <span className="font-mono font-bold text-rose-700 shrink-0">
                        <MathFormula formula="CC1, CC2" className="text-rose-700" />
                      </span>
                      <span className="text-slate-600 text-right">
                        <strong>Open circuits</strong> (<MathFormula formula="XC = ∞" />); disconnect source &amp; <MathFormula formula="RL" />
                      </span>
                    </div>
                    <div className="p-3 flex items-start justify-between gap-3">
                      <span className="font-mono font-bold text-rose-700 shrink-0">
                        <MathFormula formula="CE" className="text-rose-700" />
                      </span>
                      <span className="text-slate-600 text-right">
                        <strong>Open circuit</strong>; leaves <MathFormula formula="RE" /> active for DC stability
                      </span>
                    </div>
                    <div className="p-3 flex items-start justify-between gap-3">
                      <span className="font-mono font-bold text-slate-500 shrink-0">
                        <MathFormula formula="RL" className="text-slate-500" />
                      </span>
                      <span className="text-slate-600 text-right">
                        Removed from DC circuit (carries <MathFormula formula="0 mA" /> DC)
                      </span>
                    </div>
                    <div className="p-3 flex items-start justify-between gap-3 bg-amber-50/40">
                      <span className="font-mono font-bold text-amber-900 shrink-0">
                        <MathFormula formula="R1, R2, +VCC" className="text-amber-900" />
                      </span>
                      <span className="text-slate-700 text-right">
                        Reduced via Thévenin into <MathFormula formula="VTh" /> &amp; <MathFormula formula="RTh" />
                      </span>
                    </div>
                    <div className="p-3 flex items-start justify-between gap-3 bg-emerald-50/40">
                      <span className="font-mono font-bold text-emerald-900 shrink-0">
                        <MathFormula formula="Q1, RC, RE" className="text-emerald-900" />
                      </span>
                      <span className="text-slate-700 text-right">
                        Remain intact to set Q-point (<MathFormula formula="IC, VCE" />)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: MIDBAND AC HYBRID-π ==================== */}
        {activeTab === 'midband' && (
          <div className="space-y-6">
            {/* Full-Width Midband Hybrid-π Circuit Showcase */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  MIDBAND AC HYBRID-π EQUIVALENT CIRCUIT
                </div>
                <div className="inline-flex items-center rounded-md bg-white border border-indigo-200 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowUnbypassedDiagram(false)}
                    className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                      !showUnbypassedDiagram
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    CE In (Bypassed)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUnbypassedDiagram(true)}
                    className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                      showUnbypassedDiagram
                        ? 'bg-amber-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    CE Out (Unbypassed)
                  </button>
                </div>
              </div>

              <div className="rounded-lg bg-white border border-indigo-200/80 p-3 sm:p-4 shadow-xs">
                <MidbandHybridPiSvg unbypassed={showUnbypassedDiagram} />
              </div>
            </div>

            {/* Step-by-Step Midband Derivations */}
            <div className="space-y-3.5">
                <StepBlock number="Step 1" title="Construct the Midband AC Equivalent Circuit (Superposition)" accent="slate">
                  <p>
                    An amplifier has two sources running at once: the <strong>DC power supply</strong> (<MathFormula formula="+VCC" />) and the <strong>AC input signal</strong> (<MathFormula formula="vs" />). Using the <strong>Superposition Theorem</strong>, we analyze one source at a time: Tab 1 found the DC bias with AC off; now we find the AC amplification in the midband region (<MathFormula formula="fL ≪ f ≪ fH" />) by turning the DC supply off and applying four simple rules:
                  </p>

                  {/* 3-Step Visual Transformation Diagram */}
                  <div className="rounded-lg bg-white border border-slate-200 p-3 shadow-xs">
                    <MidbandSuperpositionStepsSvg />
                  </div>

                  {/* Clear 4-Rule Breakdown */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div className="rounded-lg bg-white border border-rose-200/80 p-3.5 space-y-1">
                      <div className="text-xs font-bold text-rose-800">
                        Rule 1 · Turn Off DC Supply (<MathFormula formula="+VCC → 0 V" className="text-rose-800" /> AC Ground)
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        A constant DC battery has <strong>zero AC voltage change</strong> (<MathFormula formula="ΔV = 0" />), so for AC signals the <MathFormula formula="+VCC" /> rail acts just like Ground. Any resistor connected to <MathFormula formula="+VCC" /> (<MathFormula formula="R1" /> and <MathFormula formula="RC" />) simply folds down to AC Ground—putting <MathFormula formula="R1 ∥ R2" /> at the Base and <MathFormula formula="RC ∥ RL" /> at the Collector.
                      </p>
                    </div>

                    <div className="rounded-lg bg-white border border-sky-200/80 p-3.5 space-y-1">
                      <div className="text-xs font-bold text-sky-900">
                        Rule 2 · Short Large External Capacitors (<MathFormula formula="CC1, CC2, CE" className="text-sky-900" />)
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        In the midband, microfarad (<MathFormula formula="µF" />) capacitors have near-zero reactance (<MathFormula formula="XC = 1 / (2πfC) ≈ 0 Ω" />), so they behave like <strong>plain wires (AC shorts)</strong>: <MathFormula formula="CC1" /> feeds <MathFormula formula="vs" /> into the Base, <MathFormula formula="CC2" /> links the Collector to <MathFormula formula="RL" />, and <MathFormula formula="CE" /> shorts the Emitter directly to AC Ground (bypassing <MathFormula formula="RE" />).
                      </p>
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-1">
                      <div className="text-xs font-bold text-slate-800">
                        Rule 3 · Open Tiny Internal Capacitances (<MathFormula formula="Cπ, Cµ" />)
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        The transistor&apos;s internal junction capacitances are only a few picofarads (<MathFormula formula="pF" />). At midband frequencies their reactance is huge (hundreds of <MathFormula formula="kΩ" /> to <MathFormula formula="MΩ" />), so virtually zero AC current leaks through them—treat them as <strong>open circuits</strong>.
                      </p>
                    </div>

                    <div className="rounded-lg bg-white border border-emerald-200/80 p-3.5 space-y-1">
                      <div className="text-xs font-bold text-emerald-900">
                        Rule 4 · Replace BJT (<MathFormula formula="Q1" className="text-emerald-900" />) with Hybrid-π Model
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        Swap the transistor symbol for its linear AC model using the DC values from Tab 1: place input resistance <MathFormula formula="rπ" /> from <strong>Base to Emitter</strong>, and dependent current source <MathFormula formula="gm·vπ" /> (in parallel with <MathFormula formula="ro" />) from <strong>Collector to Emitter</strong>.
                      </p>
                    </div>
                  </div>
                </StepBlock>

                <StepBlock number="Step 2" title="Derive Input Resistance (Ri) and Output Resistance (Ro)" accent="indigo">
                  <p>
                    Input resistance (<MathFormula formula="Ri" />) tells us how much load the amplifier puts on the signal source, while output resistance (<MathFormula formula="Ro" />) tells us how strongly the amplifier can drive an external load (<MathFormula formula="RL" />). Let&apos;s derive both step by step using the Midband Hybrid-π circuit:
                  </p>

                  {/* Visual Side-by-Side Ri & Ro Derivation Diagram */}
                  <div className="rounded-lg bg-white border border-indigo-200/80 p-3 shadow-xs">
                    <RiRoDerivationSvg />
                  </div>

                  {/* Part A: Input Resistance Ri */}
                  <div className="rounded-lg bg-white border border-indigo-200 p-4 space-y-2.5">
                    <div className="text-xs font-mono font-bold text-indigo-900 uppercase">
                      Part A · Input Resistance (<MathFormula formula="Ri" className="text-indigo-900" />) — Looking into the Base
                    </div>
                    <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-700 leading-relaxed">
                      <li>
                        <strong>Locate the input port:</strong> Stand right at the Base terminal (after <MathFormula formula="Rs" />) where input voltage <MathFormula formula="vi" /> and input current <MathFormula formula="ii" /> enter the amplifier. Because bypass capacitor <MathFormula formula="CE" /> shorts the Emitter directly to AC ground, the full input voltage appears across <MathFormula formula="rπ" /> (<MathFormula formula="vπ = vi" />).
                      </li>
                      <li>
                        <strong>Write Kirchhoff&apos;s Current Law (KCL) at the Base node:</strong> The incoming current <MathFormula formula="ii" /> splits into <strong>three parallel branches</strong>—<MathFormula formula="R1" />, <MathFormula formula="R2" />, and <MathFormula formula="rπ" />—all connected between the Base node and Common AC Ground:
                      </li>
                    </ol>
                    <MathFormula
                      display
                      formula="ii = i1 + i2 + ib = (vi / R1) + (vi / R2) + (vi / rπ)"
                    />
                    <p className="text-xs text-slate-700 leading-relaxed">
                      <strong>3. Solve for <MathFormula formula="Ri = vi / ii" />:</strong> Factor out <MathFormula formula="vi" /> and divide both sides by <MathFormula formula="vi" /> to get the parallel combination:
                    </p>
                    <MathFormula
                      display
                      formula="1 / Ri = ii / vi = (1 / R1) + (1 / R2) + (1 / rπ)   ⇒   Ri = R1 ∥ R2 ∥ rπ"
                    />
                    <p className="text-xs text-slate-600 bg-indigo-50/50 border border-indigo-100 rounded-md px-3 py-2">
                      <strong>Why it matters:</strong> Parallel resistors always give a result smaller than the smallest branch, so <MathFormula formula="Ri" /> is usually limited by <MathFormula formula="rπ" /> (typically <MathFormula formula="1 kΩ–3 kΩ" />). A higher <MathFormula formula="Ri" /> prevents source resistance <MathFormula formula="Rs" /> from wasting input signal in the <MathFormula formula="Ri / (Rs + Ri)" /> divider.
                    </p>
                  </div>

                  {/* Part B: Output Resistance Ro */}
                  <div className="rounded-lg bg-white border border-emerald-200 p-4 space-y-2.5">
                    <div className="text-xs font-mono font-bold text-emerald-900 uppercase">
                      Part B · Output Resistance (<MathFormula formula="Ro" className="text-emerald-900" />) — Looking back into the Collector
                    </div>
                    <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-700 leading-relaxed">
                      <li>
                        <strong>Set up the Thévenin output test:</strong> First <strong>disconnect external load <MathFormula formula="RL" /></strong> (we want the amplifier&apos;s own internal output resistance, not the load). Next, <strong>turn off the independent input source</strong> (<MathFormula formula="vs = 0 V" />, a short to ground), and connect an imaginary test voltage <MathFormula formula="vx" /> at the collector terminal to measure test current <MathFormula formula="ix" /> (<MathFormula formula="Ro = vx / ix" />).
                      </li>
                      <li>
                        <strong>Check what happens to <MathFormula formula="gm·vπ" />:</strong> With <MathFormula formula="vs = 0 V" />, no voltage drives the Base side, so the voltage across <MathFormula formula="rπ" /> drops to zero (<MathFormula formula="vπ = 0 V" />). That forces the dependent current source to zero (<MathFormula formula="gm·vπ = gm · 0 = 0 A" />). Zero current means an <strong>open circuit</strong>—the controlled source completely vanishes!
                      </li>
                      <li>
                        <strong>Write KCL for test current <MathFormula formula="ix" /> at the Collector node:</strong> With <MathFormula formula="gm·vπ" /> open and <MathFormula formula="RL" /> removed, test current <MathFormula formula="ix" /> only flows down through <MathFormula formula="ro" /> and <MathFormula formula="RC" /> in parallel to AC Ground:
                      </li>
                    </ol>
                    <MathFormula
                      display
                      formula="ix = (vx / ro) + (vx / RC)   ⇒   Ro = vx / ix = RC ∥ ro"
                    />
                    <p className="text-xs text-slate-700 leading-relaxed">
                      <strong>4. Practical simplification:</strong> Because the transistor&apos;s internal output resistance <MathFormula formula="ro" /> is very large (<MathFormula formula="50 kΩ–100 kΩ" />) compared to <MathFormula formula="RC" /> (<MathFormula formula="2 kΩ–5 kΩ" />), <MathFormula formula="ro" /> draws almost no current and can usually be ignored:
                    </p>
                    <MathFormula display formula="Ro = RC ∥ ro ≈ RC     (when ro ≫ RC)" />
                    <p className="text-xs text-slate-600 bg-emerald-50/50 border border-emerald-100 rounded-md px-3 py-2">
                      <strong>Why it matters:</strong> Lower <MathFormula formula="Ro" /> is better for a voltage amplifier. When <MathFormula formula="Ro ≪ RL" />, almost all of the amplified collector voltage reaches the load <MathFormula formula="RL" /> instead of being lost internally across <MathFormula formula="RC" />.
                    </p>
                  </div>
                </StepBlock>

                <StepBlock number="Step 3" title="Derive Midband Voltage Gain (Avmid) — Case A: Bypassed RE (CE Connected)" accent="emerald">
                  <p>
                    At the collector output node, <MathFormula formula="RC" />, <MathFormula formula="ro" />, and external load <MathFormula formula="RL" /> all connect from the collector down to AC ground in parallel. Combine them into one effective AC load resistor <MathFormula formula="R'L = RC ∥ ro ∥ RL ≈ RC ∥ RL" />.
                  </p>

                  {/* Visual Two-Panel Explanation of the Minus Sign */}
                  <div className="rounded-lg bg-white border border-emerald-200/80 p-3 shadow-xs">
                    <CollectorSignInversionSvg />
                  </div>

                  {/* Step-by-Step Why vo is Negative */}
                  <div className="rounded-lg bg-white border border-emerald-200 p-4 space-y-2.5">
                    <div className="text-xs font-mono font-bold text-emerald-900 uppercase">
                      Why Does <MathFormula formula="vo" className="text-emerald-900" /> Have a Minus Sign? (Two Easy Ways to See It)
                    </div>
                    <ol className="list-decimal pl-4 space-y-2 text-xs text-slate-700 leading-relaxed">
                      <li>
                        <strong>Way 1 — Follow the current loop (Ohm&apos;s Law):</strong> Current must flow in a closed circle. Because the source <MathFormula formula="gm·vπ" /> pushes current <strong>downward</strong> into Ground (<MathFormula formula="0 V" />), that exact same current must travel along Ground and flow <strong>upward</strong> through <MathFormula formula="R'L" /> back to the collector. In any resistor, current always flows from the <strong>higher-voltage (<MathFormula formula="+" />) end to the lower-voltage (<MathFormula formula="−" />) end</strong>. Since current enters the bottom of <MathFormula formula="R'L" /> (<MathFormula formula="0 V" />) and exits the top (<MathFormula formula="vo" />), the top terminal <MathFormula formula="vo" /> must be <strong>below <MathFormula formula="0 V" /> (negative)</strong>!
                      </li>
                      <li>
                        <strong>Way 2 — Quick 1-line KCL proof at the collector node:</strong> Sum the two currents <em>leaving</em> the collector node downward (one through <MathFormula formula="gm·vπ" />, one downward through <MathFormula formula="R'L" /> equal to <MathFormula formula="vo / R'L" />) and set them to zero:
                      </li>
                    </ol>
                    <MathFormula
                      display
                      formula="gm · vπ + (vo / R'L) = 0   ⇒   vo / R'L = −(gm · vπ)   ⇒   vo = −(gm · vπ) · R'L"
                    />
                    <p className="text-xs text-slate-600 bg-amber-50/60 border border-amber-200/70 rounded-md px-3 py-2 leading-relaxed">
                      <strong>Real-Circuit Sanity Check:</strong> In the actual amplifier, <MathFormula formula="vC = VCC − iC · RC" />. When input <MathFormula formula="vi" /> rises, the transistor turns on harder and pulls <strong>more</strong> collector current <MathFormula formula="iC" />, creating a bigger voltage drop across <MathFormula formula="RC" /> and pulling collector voltage <MathFormula formula="vC" /> <strong>downward</strong>—an exact <strong>180° phase inversion</strong>.
                    </p>
                  </div>

                  {/* Part 1: Amplifier Gain Avmid = vo / vi */}
                  <div className="rounded-lg bg-white border border-emerald-200 p-4 space-y-2">
                    <div className="text-xs font-mono font-bold text-emerald-900 uppercase">
                      Part 1 · Amplifier Midband Gain (<MathFormula formula="Avmid = vo / vi" className="text-emerald-900" />) — From Base to Output
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      Because bypass capacitor <MathFormula formula="CE" /> shorts the Emitter directly to AC ground, the voltage across <MathFormula formula="rπ" /> equals the Base input voltage (<MathFormula formula="vπ = vi" />). Substitute <MathFormula formula="vπ = vi" /> and <MathFormula formula="R'L ≈ RC ∥ RL" /> into <MathFormula formula="vo = −(gm · vπ) · R'L" />, then divide both sides by <MathFormula formula="vi" />:
                    </p>
                    <MathFormula
                      display
                      formula="vo = −gm · vi · (RC ∥ RL)   ⇒   Avmid = vo / vi = −gm · (RC ∥ RL)"
                    />
                  </div>

                  {/* Part 2: Overall Gain Avs = vo / vs */}
                  <div className="rounded-lg bg-white border border-indigo-200 p-4 space-y-2.5">
                    <div className="text-xs font-mono font-bold text-indigo-900 uppercase">
                      Part 2 · Overall Voltage Gain (<MathFormula formula="Avs = vo / vs" className="text-indigo-900" />) — Including Source Resistance <MathFormula formula="Rs" className="text-indigo-900" />
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      A real signal generator (<MathFormula formula="vs" />) has internal resistance <MathFormula formula="Rs" />, so not all of <MathFormula formula="vs" /> reaches the Base (<MathFormula formula="vi" />). Look at the two-step signal path below:
                    </p>
                    <div className="rounded-lg bg-slate-50/70 border border-indigo-100 p-2.5">
                      <InputDividerAvsSvg />
                    </div>
                    <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-700 leading-relaxed">
                      <li>
                        <strong>Step A (Input Voltage Divider):</strong> <MathFormula formula="Rs" /> and amplifier input resistance <MathFormula formula="Ri" /> form a simple two-resistor voltage divider, so the fraction of <MathFormula formula="vs" /> that actually arrives at the Base is <MathFormula formula="vi / vs = Ri / (Rs + Ri)" />.
                      </li>
                      <li>
                        <strong>Step B (Multiply the two stages together):</strong> The amplifier then multiplies that surviving Base voltage <MathFormula formula="vi" /> by <MathFormula formula="Avmid" /> to produce <MathFormula formula="vo" />:
                      </li>
                    </ol>
                    <MathFormula
                      display
                      formula="Avs = vo / vs = (vi / vs) · (vo / vi) = [ Ri / (Rs + Ri) ] · Avmid"
                    />
                    <p className="text-xs text-slate-600 bg-indigo-50/50 border border-indigo-100 rounded-md px-3 py-2 leading-relaxed">
                      <strong>Simple Numbers Example:</strong> If <MathFormula formula="Rs = 1 kΩ" />, <MathFormula formula="Ri = 3 kΩ" />, and <MathFormula formula="Avmid = −100" />, then <MathFormula formula="Ri / (Rs + Ri) = 3 / (1 + 3) = 0.75" /> (75% of <MathFormula formula="vs" /> reaches the Base). Multiplying by <MathFormula formula="Avmid" /> gives overall gain <MathFormula formula="Avs = 0.75 × (−100) = −75" />.
                    </p>
                  </div>
                </StepBlock>

                <StepBlock number="Step 4" title="Derive Gain & Input Resistance — Case B: Unbypassed RE (CE Removed)" accent="amber">
                  <div className="rounded-lg bg-amber-50/70 border border-amber-200 px-3.5 py-2 text-xs text-slate-800 leading-relaxed">
                    <strong>Without <MathFormula formula="CE" />:</strong> AC emitter current flows through <MathFormula formula="RE" />, developing an AC voltage across <MathFormula formula="RE" />. This introduces AC negative feedback, which lowers voltage gain while increasing input resistance <MathFormula formula="Ri" />.
                  </div>
                  <p>
                    Writing KVL around the base-emitter input loop with <MathFormula formula="vπ = ib · rπ" /> and <MathFormula formula="ie = (β + 1) · ib" />:
                  </p>
                  <MathFormula
                    display
                    formula="vi = vπ + ie · RE = ib · rπ + (β + 1)·ib · RE = ib · [ rπ + (β + 1)·RE ]"
                  />
                  <p>
                    Therefore, looking into the base terminal, emitter resistance is multiplied by <MathFormula formula="(β + 1)" /> (the <strong>resistance reflection rule</strong>), boosting input resistance dramatically:
                  </p>
                  <MathFormula
                    display
                    formula="Rib = vi / ib = rπ + (β + 1)·RE   ⇒   Ri = R1 ∥ R2 ∥ [ rπ + (β + 1)·RE ]"
                  />
                  <p>
                    Rewriting the same KVL using <MathFormula formula="ie ≈ ic = gm · vπ" /> gives <MathFormula formula="vi = vπ · (1 + gm · RE)" />, so <MathFormula formula="vπ = vi / (1 + gm · RE)" />. Substituting this into <MathFormula formula="vo = −gm · vπ · R'L" /> yields:
                  </p>
                  <MathFormula
                    display
                    formula="Avmid = vo / vi = −[ gm · (RC ∥ RL) ] / (1 + gm · RE) ≈ −(RC ∥ RL) / RE   (for gm·RE ≫ 1)"
                  />
                  <p className="text-xs text-slate-600">
                    <strong>Engineering Trade-Off:</strong> Leaving <MathFormula formula="RE" /> unbypassed cuts gain sharply, but boosts <MathFormula formula="Ri" />, improves linearity (less distortion), and locks gain to a stable resistor ratio <MathFormula formula="−R'L / RE" /> independent of <MathFormula formula="β" />!
                  </p>
                </StepBlock>
            </div>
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white transition-colors"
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white transition-colors"
            >
              <span>Verify Live in Step 03 Lab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
