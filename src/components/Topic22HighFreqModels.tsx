import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Cpu,
  Layers,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { MathFormula, renderSvgNotation } from './MathFormula';
import { DerivationBoard, EqBox, KatexExpr } from './DerivationBoard';

interface Topic22HighFreqModelsProps {
  onAskTutor: (prompt: string) => void;
}

type DeviceType = 'mosfet' | 'bjt';
type DerivTab = 'mos' | 'bjt' | 'miller' | 'octc' | 'lab';
const DERIV_STEPS: Exclude<DerivTab, 'lab'>[] = ['mos', 'bjt', 'miller', 'octc'];

/* ============================================================================
 * 1. PHYSICAL ORIGINS + HIGH-FREQUENCY HYBRID-PI EQUIVALENT CIRCUIT SVG
 * ==========================================================================*/
const HighFreqDeviceAndModelSvg: React.FC<{ device: DeviceType }> = ({ device }) => {
  if (device === 'mosfet') {
    return (
      <svg
        viewBox="0 0 820 305"
        className="w-full h-auto block"
        role="img"
        aria-label="Physical origin of MOSFET internal capacitances Cgs, Cgd, Csb, Cdb and its high-frequency hybrid-pi equivalent circuit"
      >
        {/* Left Panel: Physical Cross-Section */}
        <rect x="8" y="8" width="360" height="288" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
        <text x="188" y="29" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          PHYSICAL STRUCTURE (SATURATION)
        </text>

        {/* p-substrate */}
        <rect x="34" y="138" width="308" height="114" rx="5" fill="#f8fafc" stroke="#475569" strokeWidth="1.6" />
        <text x="188" y="218" textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          p-type Substrate (Body B)
        </text>

        {/* Body terminal */}
        <line x1="188" y1="252" x2="188" y2="274" stroke="#334155" strokeWidth="2" />
        <text x="196" y="275" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          B (Body)
        </text>

        {/* n+ Source & n+ Drain wells */}
        <rect x="46" y="138" width="66" height="44" rx="4" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.6" />
        <text x="79" y="164" textAnchor="middle" fill="#1e40af" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          n+ (S)
        </text>
        <rect x="264" y="138" width="66" height="44" rx="4" fill="#d1fae5" stroke="#059669" strokeWidth="1.6" />
        <text x="297" y="164" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          n+ (D)
        </text>

        {/* Tapered Inversion Channel (pinched off at D) */}
        <polygon points="112,138 260,138 112,155" fill="#60a5fa" fillOpacity="0.6" stroke="#2563eb" strokeWidth="1.2" />
        <text x="176" y="156" textAnchor="middle" fill="#1e3a8a" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Channel (2/3 CoxWL)
        </text>

        {/* Gate Oxide + Polysilicon Gate with Lov overlaps */}
        <rect x="100" y="122" width="176" height="16" fill="#fef3c7" stroke="#d97706" strokeWidth="1.2" />
        <rect x="100" y="96" width="176" height="26" rx="3" fill="#1e293b" />
        <text x="188" y="113" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Gate (G) · Overlap Lov
        </text>

        {/* Terminal leads S, G, D */}
        <line x1="70" y1="138" x2="70" y2="74" stroke="#1e40af" strokeWidth="2" />
        <text x="70" y="66" textAnchor="middle" fill="#1e40af" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Source (S)
        </text>
        <line x1="188" y1="96" x2="188" y2="66" stroke="#0f172a" strokeWidth="2" />
        <text x="188" y="58" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Gate (G)
        </text>
        <line x1="306" y1="138" x2="306" y2="74" stroke="#047857" strokeWidth="2" />
        <text x="306" y="66" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Drain (D)
        </text>

        {/* Capacitor Badges */}
        <rect x="92" y="124" width="44" height="15" rx="3" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.2" />
        <text x="114" y="135" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cgs', 9.5)}
        </text>

        <rect x="240" y="124" width="44" height="15" rx="3" fill="#ffe4e6" stroke="#e11d48" strokeWidth="1.2" />
        <text x="262" y="135" textAnchor="middle" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cgd', 9.5)}
        </text>

        {/* Depletion Csb, Cdb */}
        <rect x="58" y="182" width="44" height="16" rx="3" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.1" />
        <text x="80" y="193" textAnchor="middle" fill="#334155" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Csb', 9)}
        </text>
        <rect x="274" y="182" width="44" height="16" rx="3" fill="#fef3c7" stroke="#d97706" strokeWidth="1.1" />
        <text x="296" y="193" textAnchor="middle" fill="#b45309" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cdb', 9)}
        </text>

        {/* Right Panel: High-Frequency Hybrid-Pi Model */}
        <rect x="382" y="8" width="430" height="288" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
        <text x="597" y="29" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          HIGH-FREQUENCY MOSFET HYBRID-π MODEL
        </text>

        {/* Gate wire -> Cgs -> Source bus */}
        <circle cx="424" cy="112" r="4.5" fill="#0f172a" />
        <text x="414" y="103" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          G
        </text>
        <line x1="424" y1="112" x2="548" y2="112" stroke="#1e293b" strokeWidth="2.2" />

        {/* Cgs vertical branch */}
        <circle cx="492" cy="112" r="3.5" fill="#0284c7" />
        <line x1="492" y1="112" x2="492" y2="152" stroke="#0284c7" strokeWidth="2.2" />
        <line x1="476" y1="152" x2="508" y2="152" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="476" y1="162" x2="508" y2="162" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="492" y1="162" x2="492" y2="232" stroke="#0284c7" strokeWidth="2.2" />
        <text x="466" y="162" textAnchor="end" fill="#0369a1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cgs', 11.5)}
        </text>
        <text x="518" y="156" fill="#0284c7" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +
        </text>
        <text x="518" y="176" fill="#0284c7" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vgs', 11)}
        </text>
        <text x="518" y="196" fill="#0284c7" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          −
        </text>

        {/* Cgd bridging G to D */}
        <circle cx="548" cy="112" r="3.5" fill="#e11d48" />
        <line x1="548" y1="112" x2="548" y2="66" stroke="#e11d48" strokeWidth="2" />
        <line x1="548" y1="66" x2="592" y2="66" stroke="#e11d48" strokeWidth="2" />
        <line x1="592" y1="52" x2="592" y2="80" stroke="#e11d48" strokeWidth="3.2" />
        <line x1="603" y1="52" x2="603" y2="80" stroke="#e11d48" strokeWidth="3.2" />
        <line x1="603" y1="66" x2="662" y2="66" stroke="#e11d48" strokeWidth="2" />
        <line x1="662" y1="66" x2="662" y2="112" stroke="#e11d48" strokeWidth="2" />
        <text x="598" y="45" textAnchor="middle" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cgd', 11.5)} (Miller Feedback)
        </text>

        {/* Dependent Current Source gm·vgs */}
        <circle cx="628" cy="112" r="3.5" fill="#1e293b" />
        <line x1="628" y1="112" x2="628" y2="142" stroke="#1e293b" strokeWidth="2" />
        <polygon points="628,142 652,166 628,190 604,166" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
        <line x1="628" y1="154" x2="628" y2="178" stroke="#4f46e5" strokeWidth="1.8" />
        <polygon points="623,172 633,172 628,181" fill="#4f46e5" />
        <line x1="628" y1="190" x2="628" y2="232" stroke="#1e293b" strokeWidth="2" />
        <text x="598" y="169" textAnchor="end" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm·vgs', 11)}
        </text>

        {/* ro */}
        <line x1="628" y1="112" x2="704" y2="112" stroke="#1e293b" strokeWidth="2" />
        <line x1="704" y1="112" x2="704" y2="142" stroke="#1e293b" strokeWidth="1.8" />
        <rect x="694" y="142" width="20" height="44" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="704" y1="186" x2="704" y2="232" stroke="#1e293b" strokeWidth="1.8" />
        <text x="688" y="168" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ro', 11)}
        </text>

        {/* Cdb */}
        <line x1="704" y1="112" x2="760" y2="112" stroke="#1e293b" strokeWidth="2" />
        <line x1="756" y1="112" x2="756" y2="152" stroke="#d97706" strokeWidth="2" />
        <line x1="742" y1="152" x2="770" y2="152" stroke="#d97706" strokeWidth="3.2" />
        <line x1="742" y1="162" x2="770" y2="162" stroke="#d97706" strokeWidth="3.2" />
        <line x1="756" y1="162" x2="756" y2="232" stroke="#d97706" strokeWidth="2" />
        <text x="776" y="162" fill="#b45309" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cdb', 11)}
        </text>

        {/* Drain Terminal */}
        <line x1="760" y1="112" x2="790" y2="112" stroke="#059669" strokeWidth="2.2" />
        <circle cx="790" cy="112" r="4.5" fill="#059669" />
        <text x="790" y="99" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          D
        </text>

        {/* Source Bottom Rail */}
        <line x1="424" y1="232" x2="790" y2="232" stroke="#1e293b" strokeWidth="2.4" />
        <text x="607" y="254" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Source / Body Common Node (S = B, Csb shorted)
        </text>
        <text x="607" y="277" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          Coupling &amp; bypass capacitors (CC1, CC2, CS) are AC shorts here
        </text>
      </svg>
    );
  }

  // BJT Cross-Section + High-Frequency Hybrid-Pi Model
  return (
    <svg
      viewBox="0 0 820 305"
      className="w-full h-auto block"
      role="img"
      aria-label="Physical origin of BJT internal capacitances Cpi = Cje + Cde and Cmu plus rx and its high-frequency hybrid-pi model"
    >
      {/* Left Panel: Physical NPN Junctions */}
      <rect x="8" y="8" width="360" height="288" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
      <text x="188" y="29" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        NPN PHYSICAL JUNCTIONS (ACTIVE MODE)
      </text>

      {/* n Collector */}
      <rect x="44" y="176" width="288" height="72" rx="5" fill="#d1fae5" stroke="#059669" strokeWidth="1.6" />
      <text x="188" y="220" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        n-type Collector (C)
      </text>

      {/* CB Reverse Depletion Zone (Cmu) */}
      <rect x="64" y="156" width="248" height="20" fill="#ffe4e6" stroke="#e11d48" strokeWidth="1.3" strokeDasharray="4 2" />
      <text x="188" y="170" textAnchor="middle" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        CB Depletion: {renderSvgNotation('Cµ = Cjc', 9.5)} (Reverse Biased)
      </text>

      {/* p Base */}
      <rect x="74" y="106" width="228" height="50" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
      <text x="188" y="136" textAnchor="middle" fill="#92400e" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        p-Base ({renderSvgNotation('rx', 10)} lateral + Stored Qn ⇒ {renderSvgNotation('Cde = τF·gm', 10)})
      </text>

      {/* EB Forward Depletion Zone + n+ Emitter */}
      <rect x="114" y="92" width="148" height="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.2" />
      <text x="188" y="102" textAnchor="middle" fill="#0369a1" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        EB Junction: {renderSvgNotation('Cje', 8.8)}
      </text>
      <rect x="122" y="58" width="132" height="34" rx="4" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.6" />
      <text x="188" y="79" textAnchor="middle" fill="#1e40af" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        n+ Emitter (E)
      </text>

      {/* Leads */}
      <line x1="188" y1="58" x2="188" y2="40" stroke="#1e40af" strokeWidth="2" />
      <text x="200" y="49" fill="#1e40af" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        E
      </text>
      <line x1="74" y1="131" x2="34" y2="131" stroke="#b45309" strokeWidth="2" />
      <text x="24" y="135" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        B
      </text>
      <line x1="188" y1="248" x2="188" y2="270" stroke="#047857" strokeWidth="2" />
      <text x="198" y="270" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        C
      </text>
      <text x="188" y="287" textAnchor="middle" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Total Base-Emitter: {renderSvgNotation('Cπ = Cje + Cde', 10)}
      </text>

      {/* Right Panel: Full BJT High-Frequency Hybrid-Pi Model */}
      <rect x="382" y="8" width="430" height="288" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
      <text x="597" y="29" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        HIGH-FREQUENCY BJT HYBRID-π MODEL
      </text>

      {/* B -> rx -> B' */}
      <circle cx="412" cy="112" r="4.5" fill="#0f172a" />
      <text x="412" y="99" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        B
      </text>
      <line x1="412" y1="112" x2="436" y2="112" stroke="#1e293b" strokeWidth="2" />
      <rect x="436" y="102" width="42" height="20" rx="3" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
      <text x="457" y="95" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('rx', 11)}
      </text>
      <line x1="478" y1="112" x2="578" y2="112" stroke="#1e293b" strokeWidth="2.2" />
      <circle cx="514" cy="112" r="3.8" fill="#4f46e5" />
      <text x="514" y="98" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        B&apos;
      </text>

      {/* rpi vertical branch */}
      <line x1="514" y1="112" x2="514" y2="146" stroke="#1e293b" strokeWidth="1.8" />
      <rect x="504" y="146" width="20" height="44" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
      <line x1="514" y1="190" x2="514" y2="232" stroke="#1e293b" strokeWidth="1.8" />
      <text x="496" y="172" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('rπ', 11.5)}
      </text>

      {/* Cpi parallel branch */}
      <circle cx="564" cy="112" r="3.5" fill="#0284c7" />
      <line x1="564" y1="112" x2="564" y2="152" stroke="#0284c7" strokeWidth="2.2" />
      <line x1="550" y1="152" x2="578" y2="152" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="550" y1="162" x2="578" y2="162" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="564" y1="162" x2="564" y2="232" stroke="#0284c7" strokeWidth="2.2" />
      <text x="546" y="162" textAnchor="end" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Cπ', 11)}
      </text>
      <text x="584" y="156" fill="#0284c7" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +
      </text>
      <text x="584" y="174" fill="#0284c7" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vπ', 10.5)}
      </text>
      <text x="584" y="192" fill="#0284c7" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        −
      </text>

      {/* Cmu bridging B' to C */}
      <line x1="564" y1="112" x2="564" y2="66" stroke="#e11d48" strokeWidth="2" />
      <line x1="564" y1="66" x2="622" y2="66" stroke="#e11d48" strokeWidth="2" />
      <line x1="622" y1="52" x2="622" y2="80" stroke="#e11d48" strokeWidth="3.2" />
      <line x1="633" y1="52" x2="633" y2="80" stroke="#e11d48" strokeWidth="3.2" />
      <line x1="633" y1="66" x2="692" y2="66" stroke="#e11d48" strokeWidth="2" />
      <line x1="692" y1="66" x2="692" y2="112" stroke="#e11d48" strokeWidth="2" />
      <text x="628" y="45" textAnchor="middle" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Cµ', 11.5)} (Bridges B&apos;–C)
      </text>

      {/* gm·vpi controlled current source */}
      <line x1="646" y1="112" x2="788" y2="112" stroke="#1e293b" strokeWidth="2" />
      <circle cx="660" cy="112" r="3.5" fill="#1e293b" />
      <line x1="660" y1="112" x2="660" y2="142" stroke="#1e293b" strokeWidth="2" />
      <polygon points="660,142 684,166 660,190 636,166" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <line x1="660" y1="154" x2="660" y2="178" stroke="#4f46e5" strokeWidth="1.8" />
      <polygon points="655,172 665,172 660,181" fill="#4f46e5" />
      <line x1="660" y1="190" x2="660" y2="232" stroke="#1e293b" strokeWidth="2" />
      <text x="632" y="169" textAnchor="end" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('gm·vπ', 11)}
      </text>

      {/* ro */}
      <line x1="736" y1="112" x2="736" y2="146" stroke="#1e293b" strokeWidth="1.8" />
      <rect x="726" y="146" width="20" height="44" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
      <line x1="736" y1="190" x2="736" y2="232" stroke="#1e293b" strokeWidth="1.8" />
      <text x="720" y="172" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ro', 11)}
      </text>

      {/* Collector Terminal */}
      <circle cx="788" cy="112" r="4.5" fill="#059669" />
      <text x="788" y="99" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        C
      </text>

      {/* Emitter Rail */}
      <line x1="412" y1="232" x2="788" y2="232" stroke="#1e293b" strokeWidth="2.4" />
      <text x="600" y="254" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Emitter Terminal (E)
      </text>
      <text x="600" y="277" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="IBM Plex Mono, monospace">
        Notice {renderSvgNotation('Cµ', 10)} connects inside {renderSvgNotation('rx', 10)} at internal node B&apos;
      </text>
    </svg>
  );
};

/* ============================================================================
 * 2. MILLER EQUIVALENT VISUALIZATION SVG
 * ==========================================================================*/
const MillerBridgeSplitSvg: React.FC<{ device: DeviceType }> = ({ device }) => {
  const isMos = device === 'mosfet';
  const bridgeCap = isMos ? 'Cgd' : 'Cµ';
  const ctrlNode = isMos ? 'G' : "B'";
  const outNode = isMos ? 'D' : 'C';
  const gainTerm = isMos ? 'gm·R\'L' : 'gm·R\'L';

  return (
    <svg
      viewBox="0 0 760 185"
      className="w-full h-auto block"
      role="img"
      aria-label={`Miller Theorem splitting bridging capacitance ${bridgeCap} into CM,in and CM,out`}
    >
      {/* Left: Coupled Bridging Cap */}
      <rect x="12" y="14" width="320" height="156" rx="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" />
      <text x="172" y="34" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        COUPLED BRIDGE ({renderSvgNotation(`Av = vo/v1 = −${gainTerm}`, 11)})
      </text>

      <line x1="56" y1="146" x2="294" y2="146" stroke="#334155" strokeWidth="2" />
      <circle cx="88" cy="76" r="4" fill="#0284c7" />
      <text x="76" y="80" textAnchor="end" fill="#0369a1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {ctrlNode}
      </text>
      <line x1="88" y1="76" x2="156" y2="76" stroke="#e11d48" strokeWidth="2.2" />
      <line x1="156" y1="62" x2="156" y2="90" stroke="#e11d48" strokeWidth="3.2" />
      <line x1="168" y1="62" x2="168" y2="90" stroke="#e11d48" strokeWidth="3.2" />
      <line x1="168" y1="76" x2="248" y2="76" stroke="#e11d48" strokeWidth="2.2" />
      <circle cx="248" cy="76" r="4" fill="#059669" />
      <text x="260" y="80" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {outNode}
      </text>
      <text x="162" y="54" textAnchor="middle" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(bridgeCap, 11.5)}
      </text>
      <text x="172" y="122" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">
        Current i = jω·{renderSvgNotation(bridgeCap, 10)}·(v1 − Av·v1)
      </text>

      {/* Arrow */}
      <line x1="342" y1="92" x2="386" y2="92" stroke="#4f46e5" strokeWidth="2.6" />
      <polygon points="384,86 396,92 384,98" fill="#4f46e5" />
      <text x="369" y="79" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        MILLER
      </text>

      {/* Right: Decoupled Input + Output Shunt Caps */}
      <rect x="406" y="14" width="342" height="156" rx="9" fill="#eef2ff" fillOpacity="0.45" stroke="#818cf8" strokeWidth="1.4" />
      <text x="577" y="34" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        DECOUPLED INPUT &amp; OUTPUT EQUIVALENT
      </text>

      <line x1="436" y1="146" x2="720" y2="146" stroke="#334155" strokeWidth="2" />

      {/* Input CM,in */}
      <line x1="454" y1="76" x2="494" y2="76" stroke="#0284c7" strokeWidth="2.2" />
      <circle cx="454" cy="76" r="4" fill="#0284c7" />
      <text x="444" y="80" textAnchor="end" fill="#0369a1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {ctrlNode}
      </text>
      <line x1="494" y1="76" x2="494" y2="104" stroke="#e11d48" strokeWidth="2" />
      <line x1="478" y1="104" x2="510" y2="104" stroke="#e11d48" strokeWidth="3.2" />
      <line x1="478" y1="114" x2="510" y2="114" stroke="#e11d48" strokeWidth="3.2" />
      <line x1="494" y1="114" x2="494" y2="146" stroke="#e11d48" strokeWidth="2" />
      <text x="516" y="102" fill="#be123c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(`CM,in = ${bridgeCap}(1 + ${gainTerm})`, 10.5)}
      </text>

      {/* Output CM,out */}
      <line x1="646" y1="76" x2="696" y2="76" stroke="#059669" strokeWidth="2.2" />
      <circle cx="696" cy="76" r="4" fill="#059669" />
      <text x="708" y="80" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {outNode}
      </text>
      <line x1="658" y1="76" x2="658" y2="104" stroke="#059669" strokeWidth="2" />
      <line x1="644" y1="104" x2="672" y2="104" stroke="#059669" strokeWidth="3.2" />
      <line x1="644" y1="114" x2="672" y2="114" stroke="#059669" strokeWidth="3.2" />
      <line x1="658" y1="114" x2="658" y2="146" stroke="#059669" strokeWidth="2" />
      <text x="676" y="132" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(`CM,out ≈ ${bridgeCap}`, 10)}
      </text>
    </svg>
  );
};

export const Topic22HighFreqModels: React.FC<Topic22HighFreqModelsProps> = ({
  onAskTutor,
}) => {
  const [deviceView, setDeviceView] = useState<DeviceType>('mosfet');
  const [derivTab, setDerivTab] = useState<DerivTab>('mos');

  // Interactive High-Frequency Device & OCTC Lab State
  const [labDevice, setLabDevice] = useState<DeviceType>('bjt');

  // BJT HF parameters
  const [icMa, setIcMa] = useState<number>(1.0);
  const [tauFPs, setTauFPs] = useState<number>(25); // ps
  const [cjePf, setCjePf] = useState<number>(2.0);
  const [cmuPf, setCmuPf] = useState<number>(1.2);
  const [rxOhm, setRxOhm] = useState<number>(50);
  const [beta0, setBeta0] = useState<number>(100);

  // MOSFET HF parameters
  const [idMa, setIdMa] = useState<number>(1.5);
  const [vovV, setVovV] = useState<number>(0.25);
  const [cgsPf, setCgsPf] = useState<number>(2.5);
  const [cgdPf, setCgdPf] = useState<number>(0.6);
  const [cdbPf, setCdbPf] = useState<number>(0.8);

  // Shared circuit environment
  const [rSigKohm, setRSigKohm] = useState<number>(1.0);
  const [rLoadPrimeKohm, setRLoadPrimeKohm] = useState<number>(4.0); // RC||RL or RD||RL

  const labCalc = useMemo(() => {
    const rSig = rSigKohm * 1e3;
    const rLPrime = rLoadPrimeKohm * 1e3;

    if (labDevice === 'bjt') {
      const vt = 0.026;
      const gm = (icMa * 1e-3) / vt; // A/V
      const rPi = beta0 / gm;

      // Cpi = Cde + Cje = tauF * gm + Cje
      const cDe = tauFPs * 1e-12 * gm;
      const cJe = cjePf * 1e-12;
      const cPi = cDe + cJe;
      const cMu = cmuPf * 1e-12;

      const fT = gm / (2 * Math.PI * (cPi + cMu));
      const fBeta = fT / beta0;

      // Input Thevenin seen by Cpi (and B' node): (Rsig + rx) || rpi
      const rSigEff = rSig + rxOhm;
      const rIn0 = (rSigEff * rPi) / (rSigEff + rPi);

      const avMidMag = (rPi / (rSigEff + rPi)) * gm * rLPrime;
      const kvStage = gm * rLPrime; // gain from B' to C
      const cMillerIn = cMu * (1 + kvStage);

      // Exact OCTC time constants
      const tauPi = rIn0 * cPi;
      const rMu0 = rIn0 * (1 + kvStage) + rLPrime;
      const tauMu = rMu0 * cMu;
      const tauTotal = tauPi + tauMu;
      const fH = 1 / (2 * Math.PI * tauTotal);
      const gbw = avMidMag * fH;

      const tauInMiller = rIn0 * (cPi + cMillerIn);
      const tauOut = rLPrime * cMu;

      return {
        gmMs: gm * 1e3,
        rPiOhm: rPi,
        cDePf: cDe * 1e12,
        cInDevicePf: cPi * 1e12,
        cBridgePf: cMu * 1e12,
        cOutCapPf: 0,
        cMillerInPf: cMillerIn * 1e12,
        avMidMag,
        kvStage,
        rIn0,
        fT,
        fBeta,
        tauInNs: tauInMiller * 1e9,
        tauOutNs: tauOut * 1e9,
        tauTotalNs: tauTotal * 1e9,
        fH,
        gbw,
      };
    }

    // MOSFET mode: gm = 2 * ID / Vov
    const gm = (2 * (idMa * 1e-3)) / Math.max(0.05, vovV);
    const cGs = cgsPf * 1e-12;
    const cGd = cgdPf * 1e-12;
    const cDb = cdbPf * 1e-12;

    const fT = gm / (2 * Math.PI * (cGs + cGd));
    const rIn0 = rSig; // assuming RG >> Rsig
    const kvStage = gm * rLPrime;
    const avMidMag = kvStage; // gate divider ~ 1 when RG >> Rsig
    const cMillerIn = cGd * (1 + kvStage);

    // OCTC time constants for Cgs, Cgd, Cdb
    const tauGs = rIn0 * cGs;
    const rGd0 = rIn0 * (1 + kvStage) + rLPrime;
    const tauGd = rGd0 * cGd;
    const tauDb = rLPrime * cDb;
    const tauTotal = tauGs + tauGd + tauDb;
    const fH = 1 / (2 * Math.PI * tauTotal);
    const gbw = avMidMag * fH;

    const tauInMiller = rIn0 * (cGs + cMillerIn);
    const tauOut = rLPrime * (cGd + cDb);

    return {
      gmMs: gm * 1e3,
      rPiOhm: Infinity,
      cDePf: 0,
      cInDevicePf: cGs * 1e12,
      cBridgePf: cGd * 1e12,
      cOutCapPf: cDb * 1e12,
      cMillerInPf: cMillerIn * 1e12,
      avMidMag,
      kvStage,
      rIn0,
      fT,
      fBeta: 0,
      tauInNs: tauInMiller * 1e9,
      tauOutNs: tauOut * 1e9,
      tauTotalNs: tauTotal * 1e9,
      fH,
      gbw,
    };
  }, [
    labDevice,
    icMa,
    tauFPs,
    cjePf,
    cmuPf,
    rxOhm,
    beta0,
    idMa,
    vovV,
    cgsPf,
    cgdPf,
    cdbPf,
    rSigKohm,
    rLoadPrimeKohm,
  ]);

  // Bode high-frequency rolloff curve (10 kHz .. 1 GHz, log f from 4 to 9)
  const bodeSvgData = useMemo(() => {
    const x0 = 54;
    const w = 516;
    const yTop = 24;
    const yBot = 176;

    const dbToY = (db: number) => {
      const clamped = Math.max(-40, Math.min(0, db));
      return yTop + (-clamped / 40) * (yBot - yTop);
    };
    const freqToX = (hz: number) =>
      Math.max(
        x0 + 3,
        Math.min(x0 + w - 3, x0 + ((Math.log10(Math.max(1e4, hz)) - 4) / 5) * w)
      );

    const pts: string[] = [];
    const steps = 150;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const f = Math.pow(10, 4 + frac * 5);
      // Dominant high-frequency rolloff model using OCTC fH
      const ratio = f / Math.max(1, labCalc.fH);
      const db = -10 * Math.log10(1 + ratio * ratio);
      pts.push(
        `${i === 0 ? 'M' : 'L'} ${(x0 + frac * w).toFixed(1)} ${dbToY(db).toFixed(1)}`
      );
    }

    return {
      path: pts.join(' '),
      minus3Y: dbToY(-3),
      fHX: freqToX(labCalc.fH),
      fTX: freqToX(labCalc.fT),
    };
  }, [labCalc.fH, labCalc.fT]);

  const fmtFreq = (hz: number) =>
    hz >= 1e9
      ? `${(hz / 1e9).toFixed(2)} GHz`
      : hz >= 1e6
      ? `${(hz / 1e6).toFixed(2)} MHz`
      : `${(hz / 1e3).toFixed(1)} kHz`;

  const tauInShare =
    labCalc.tauTotalNs > 0
      ? Math.min(100, (labCalc.tauInNs / labCalc.tauTotalNs) * 100)
      : 0;
  const tauOutShare = Math.max(0, 100 - tauInShare);

  return (
    <div className="space-y-6">
      {/* ==================== HERO HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
            2.2 Internal Capacitive Effects &amp; High-Frequency Models (MOSFET &amp; BJT)
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            How picofarad-scale physical oxide and pn-junction capacitances inside transistors shunt high-frequency signals, transform the midband model into the <strong>high-frequency hybrid-π model</strong>, and create the upper cutoff pole <MathFormula formula="fH" />.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Compare the physical origins of all internal capacitances in a MOSFET (Cgs, Cgd, Csb, Cdb) and a BJT (Cπ = Cje + Cde, Cµ, rx), and explain how Cgd/Cµ limits high-frequency bandwidth via the Miller effect.'
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] hover:bg-[#e1ebf7] rounded transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
        >
          ECA Help
        </button>
      </div>

      {/* ==================== PHYSICAL OVERVIEW & SYMBOLS ==================== */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-5 py-3.5 space-y-2 text-xs sm:text-[13.5px] text-slate-700 leading-relaxed">
        <p>
          <strong className="text-[#102a4c]">Why internal capacitances matter at high frequency:</strong> Inside every MOSFET and BJT, picofarad-scale oxide and pn-junction capacitances act as open circuits at low and midband frequencies (<KatexExpr latex="X_C = \frac{1}{2\pi f C} \gg R" className="text-[12.5px]" />). As signal frequency increases into the megahertz range, <KatexExpr latex="X_C" className="text-[12.5px]" /> drops low enough to shunt signal current to AC ground and couple output signals back to the input via the <strong>Miller effect</strong>—causing gain to roll off above <KatexExpr latex="f_H" className="text-[12.5px]" />.
        </p>
        <p className="text-xs text-slate-600">
          <strong className="text-[#102a4c]">Symbols:</strong>{' '}
          MOSFET: <KatexExpr latex="C_{gs}, C_{gd}" className="text-[12px]" /> (gate-source / gate-drain),{' '}
          <KatexExpr latex="C_{sb}, C_{db}" className="text-[12px]" /> (source-body / drain-body),{' '}
          <KatexExpr latex="C_{ox}" className="text-[12px]" /> (oxide capacitance/area),{' '}
          <KatexExpr latex="L_{ov}" className="text-[12px]" /> (overlap length).{' '}
          BJT: <KatexExpr latex="C_\pi = C_{je} + C_{de}" className="text-[12px]" /> (base-emitter),{' '}
          <KatexExpr latex="C_\mu" className="text-[12px]" /> (base-collector),{' '}
          <KatexExpr latex="r_x" className="text-[12px]" /> (base spreading resistance),{' '}
          <KatexExpr latex="\tau_F" className="text-[12px]" /> (base transit time),{' '}
          <KatexExpr latex="f_T, f_\beta" className="text-[12px]" /> (transition &amp; beta cutoff frequencies).
        </p>
      </div>

      {/* ==================== SECTION 1: PHYSICAL ORIGINS & HYBRID-PI SCHEMATICS ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              1. Physical Device Capacitances &amp; High-Frequency Hybrid-π Model
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Switch between MOSFET and BJT to inspect where each parasitic capacitance originates physically and how it sits inside the small-signal equivalent circuit.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-white border border-slate-300 rounded-lg"
            role="tablist"
            aria-label="Select semiconductor device"
          >
            <button
              type="button"
              role="tab"
              aria-selected={deviceView === 'mosfet'}
              onClick={() => setDeviceView('mosfet')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                deviceView === 'mosfet'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              MOSFET Hybrid-π
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={deviceView === 'bjt'}
              onClick={() => setDeviceView('bjt')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                deviceView === 'bjt'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              BJT Hybrid-π
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <HighFreqDeviceAndModelSvg device={deviceView} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
            <div className="space-y-1.5 lg:pr-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                {deviceView === 'mosfet' ? (
                  <>GATE-SOURCE (<MathFormula formula="Cgs" />)</>
                ) : (
                  <>BASE-EMITTER (<MathFormula formula="Cπ = Cje + Cde" />)</>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {deviceView === 'mosfet' ? (
                  <>
                    Dominated by the tapered inversion-layer oxide capacitance <MathFormula formula="(2/3)WLCox" /> plus overlap <MathFormula formula="WLovCox" />. Shunts the input directly across <MathFormula formula="vgs" />.
                  </>
                ) : (
                  <>
                    Combines forward-biased EB depletion (<MathFormula formula="Cje" />) with minority-carrier base storage diffusion (<MathFormula formula="Cde = τF·gm" />), which grows linearly with <MathFormula formula="IC" />.
                  </>
                )}
              </p>
            </div>

            <div className="space-y-1.5 lg:px-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-rose-600" />
                {deviceView === 'mosfet' ? (
                  <>GATE-DRAIN OVERLAP (<MathFormula formula="Cgd" />)</>
                ) : (
                  <>BASE-COLLECTOR (<MathFormula formula="Cµ = Cjc" />)</>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {deviceView === 'mosfet' ? (
                  <>
                    Formed by gate-to-drain overlap <MathFormula formula="WLovCox" />. Even though <MathFormula formula="Cgd" /> is small (<MathFormula formula="0.1–2 pF" />), inverting gain magnifies it into <MathFormula formula="Cgd(1 + gmR'L)" />!
                  </>
                ) : (
                  <>
                    Reverse-biased collector-base junction depletion capacitance (<MathFormula formula="0.2–3 pF" />). Bridges <MathFormula formula="B'" /> and <MathFormula formula="C" />, creating the dominant Miller input capacitance.
                  </>
                )}
              </p>
            </div>

            <div className="space-y-1.5 lg:pl-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-amber-600" />
                {deviceView === 'mosfet' ? (
                  <>JUNCTION CAPS (<MathFormula formula="Csb, Cdb" />)</>
                ) : (
                  <>BASE RESISTANCE (<MathFormula formula="rx" />)</>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {deviceView === 'mosfet' ? (
                  <>
                    Reverse-biased body pn-junction capacitances. If Source connects to Body, <MathFormula formula="Csb" /> shorts out and <MathFormula formula="Cdb" /> adds directly in parallel with <MathFormula formula="RD ∥ RL" />.
                  </>
                ) : (
                  <>
                    Lateral base-spreading resistance (<MathFormula formula="10–100 Ω" />) from terminal <MathFormula formula="B" /> to active base <MathFormula formula="B'" />. Negligible at midband, it sets a floor on <MathFormula formula="RTh" /> at high frequencies.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: EQUATIONS, MILLER & OCTC DERIVATIONS ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Governing Model Equations, Miller Split &amp; OCTC Method
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step through the physical capacitance formulas for MOSFETs and BJTs, see how Miller’s Theorem and Open-Circuit Time Constants predict <MathFormula formula="fH" />, or switch to the{' '}
            <strong className="font-semibold text-slate-800">Laboratory Exercise</strong> tab.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                {derivTab === 'lab' ? (
                  <>
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    LABORATORY EXERCISE · INTERNAL CAPACITANCES, fT &amp; OCTC fH
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {DERIV_STEPS.indexOf(derivTab) + 1} OF 4 · {derivTab === 'mos' ? 'MOSFET CAPACITANCES' : derivTab === 'bjt' ? 'BJT (Cπ, Cµ, rx)' : derivTab === 'miller' ? 'MILLER SPLITTING' : 'OCTC & COMPARISON'}
                  </>
                )}
              </div>
              {derivTab !== 'lab' && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = DERIV_STEPS.indexOf(derivTab);
                    setDerivTab(DERIV_STEPS[(idx + 1) % DERIV_STEPS.length]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {derivTab === 'octc' ? 'Replay 1 → 4' : `Next Step (${DERIV_STEPS.indexOf(derivTab) + 2}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="High-frequency model derivations or open Laboratory Exercise"
            >
              {[
                { id: 'mos' as Exclude<DerivTab, 'lab'>, label: '1. MOSFET Capacitances' },
                { id: 'bjt' as Exclude<DerivTab, 'lab'>, label: '2. BJT (Cπ, Cµ, rx)' },
                { id: 'miller' as Exclude<DerivTab, 'lab'>, label: '3. Miller Splitting' },
                { id: 'octc' as Exclude<DerivTab, 'lab'>, label: '4. OCTC & Comparison' },
              ].map((tab) => {
                const active = derivTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setDerivTab(tab.id)}
                    className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center ${
                      active
                        ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              <button
                type="button"
                role="tab"
                aria-selected={derivTab === 'lab'}
                onClick={() => setDerivTab('lab')}
                className={`col-span-2 sm:col-span-1 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center inline-flex items-center justify-center gap-1.5 ${
                  derivTab === 'lab'
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                Laboratory Exercise
              </button>
            </div>

            {derivTab === 'mos' && (
              <DerivationBoard
                heading="MOSFET Internal Capacitances in Saturation"
                subtitle="Objective: Quantify the physical oxide and reverse-biased pn-junction capacitances that form the MOSFET high-frequency hybrid-π model."
                steps={[
                  {
                    label: 'Gate-source capacitance Cgs (channel oxide plus overlap)',
                    equation: (
                      <KatexExpr
                        latex="C_{gs} = \frac{2}{3} W L C_{ox} + W L_{ov} C_{ox}"
                        className="text-[14.5px] sm:text-[15.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Why the factor 2/3 appears',
                    supportNote:
                      'In saturation, the inversion channel is thick at the source and pinched off at the drain; integrating charge across the tapered channel assigns (2/3)·W·L·Cox to the source terminal.',
                  },
                  {
                    label: 'Gate-drain capacitance Cgd (pure overlap in saturation)',
                    equation: (
                      <KatexExpr
                        latex="C_{gd} = C_{ov} = W L_{ov} C_{ox}"
                        className="text-[14.5px] sm:text-[15.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Feedback bridge capacitor',
                    supportNote:
                      'Pinch-off disconnects the drain from the inversion channel, leaving only physical gate-to-drain overlap Lov. Despite its small value (0.1–2 pF), Cgd triggers Miller multiplication.',
                  },
                  {
                    label: 'Drain-body and source-body depletion capacitances',
                    equation: (
                      <KatexExpr
                        latex="C_{db} = \frac{C_{db0}}{\sqrt{1 + V_{DB}/V_0}}, \qquad C_{sb} = \frac{C_{sb0}}{\sqrt{1 + V_{SB}/V_0}}"
                        className="text-[13.5px] sm:text-[14.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Reverse-biased pn junctions',
                    supportNote:
                      'Depletion capacitance decreases as reverse bias increases. When Source is tied directly to Body (VSB = 0), Csb is shorted out and only Cdb loads the drain node.',
                  },
                ]}
                finalLabel="MOSFET Unity-Gain Transition Frequency"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="f_T = \frac{g_m}{2\pi\,(C_{gs} + C_{gd})}"
                      className="text-[15px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Unlike the BJT, the MOSFET gate remains insulated at low frequency (<KatexExpr latex="r_\pi \to \infty" className="text-[12.5px]" />), so its high-frequency model contains <em>no</em> <KatexExpr latex="r_x" className="text-[12.5px]" /> or <KatexExpr latex="r_\pi" className="text-[12.5px]" />—making <KatexExpr latex="C_{gs}" className="text-[12.5px]" /> and <KatexExpr latex="C_{gd}" className="text-[12.5px]" /> the primary speed limiters.
                  </p>
                }
              />
            )}

            {derivTab === 'bjt' && (
              <DerivationBoard
                heading="BJT High-Frequency Hybrid-π Model Parameters"
                subtitle="Objective: Relate physical carrier storage and depletion regions inside the forward-active BJT to Cπ, Cµ, rx, fβ, and fT."
                steps={[
                  {
                    label: 'Base-charging (diffusion) capacitance Cde proportional to IC',
                    equation: (
                      <KatexExpr
                        latex="Q_B = \tau_F I_C \implies C_{de} = \frac{dQ_B}{dv_{BE}} = \tau_F \frac{dI_C}{dv_{BE}} = \tau_F g_m = \tau_F \frac{I_C}{V_T}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Base transit time τF (10–100 ps)',
                    supportNote:
                      'τF is the average time minority carriers take to cross the neutral base. Increasing bias current IC raises stored charge QB, increasing Cde linearly.',
                  },
                  {
                    label: 'Total base-emitter (Cπ) and base-collector (Cµ) capacitances',
                    equation: (
                      <KatexExpr
                        latex="C_\pi = C_{de} + C_{je}, \qquad C_\mu = \frac{C_{\mu 0}}{(1 + V_{CB}/V_0)^m}"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Typical magnitudes at IC = 1 mA',
                    supportNote:
                      'Cje (1–4 pF) is the forward-biased EB junction depletion capacitance; Cµ (0.3–2 pF) is the reverse-biased CB depletion capacitance spanning B′ to C.',
                  },
                  {
                    label: 'Short-circuit current gain β(s) using gm·rπ = β0',
                    equation: (
                      <KatexExpr
                        latex="\beta(s) = \frac{I_c}{I_b} = \frac{\beta_0}{1 + s\,r_\pi(C_\pi + C_\mu)} \implies \omega_\beta = \frac{1}{r_\pi(C_\pi + C_\mu)}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Finite input resistance rπ + rx',
                    supportNote:
                      'Lateral base-spreading resistance rx (10–100 Ω) sits between external terminal B and internal active node B′ and sets a floor on input time constant.',
                  },
                ]}
                finalLabel="BJT Transition Frequency & Beta Cutoff"
                finalExpression={
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <EqBox variant="final">
                      <KatexExpr
                        latex="f_T = \frac{g_m}{2\pi\,(C_\pi + C_\mu)}"
                        className="text-[14.5px] font-bold text-[#102a4c]"
                      />
                    </EqBox>
                    <EqBox variant="final">
                      <KatexExpr
                        latex="f_\beta = \frac{f_T}{\beta_0} = \frac{1}{2\pi\,r_\pi(C_\pi + C_\mu)}"
                        className="text-[14.5px] font-bold text-[#102a4c]"
                      />
                    </EqBox>
                  </div>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> At <KatexExpr latex="f = f_\beta" className="text-[12.5px]" />, <KatexExpr latex="|\beta(jf)|" className="text-[12.5px]" /> drops by 3 dB and then rolls off at −20 dB/decade until reaching unity (0 dB) at <KatexExpr latex="f_T" className="text-[12.5px]" />.
                  </p>
                }
              />
            )}

            {derivTab === 'miller' && (
              <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <MillerBridgeSplitSvg device={deviceView} />
                </div>

                <DerivationBoard
                  heading={`Miller Theorem Applied to ${deviceView === 'mosfet' ? 'Cgd' : 'Cµ'}`}
                  subtitle="Objective: Split the feedback capacitor bridging input and output into equivalent shunt capacitances to AC ground."
                  steps={[
                    {
                      label: 'Write the AC current entering from the input node into the bridging capacitor',
                      equation: (
                        <KatexExpr
                          latex={
                            deviceView === 'mosfet'
                              ? 'I_{gd} = j\\omega C_{gd}(V_{gs} - V_o) = j\\omega C_{gd}(1 - A_v)\\,V_{gs}'
                              : 'I_\\mu = j\\omega C_\\mu(V_\\pi - V_o) = j\\omega C_\\mu(1 - A_v)\\,V_\\pi'
                          }
                          className="text-[13.5px] sm:text-[14.5px] font-semibold"
                        />
                      ),
                      supportTitle: 'Voltage across the capacitor',
                      supportNote:
                        'When the internal voltage gain Av = Vo/Vi is inverting (Av = −gm·R′L < 0), the two plates move in opposite directions, multiplying the voltage difference by (1 + gm·R′L).',
                    },
                    {
                      label: 'Identify the equivalent input and output shunt Miller capacitances',
                      equation: (
                        <KatexExpr
                          latex={
                            deviceView === 'mosfet'
                              ? 'C_{M,\\mathrm{in}} = C_{gd}(1 + g_m R\'_L), \\qquad C_{M,\\mathrm{out}} = C_{gd}\\!\\left(1 + \\frac{1}{g_m R\'_L}\\right) \\approx C_{gd}'
                              : 'C_{M,\\mathrm{in}} = C_\\mu(1 + g_m R\'_L), \\qquad C_{M,\\mathrm{out}} = C_\\mu\\!\\left(1 + \\frac{1}{g_m R\'_L}\\right) \\approx C_\\mu'
                          }
                          className="text-[12.5px] sm:text-[13.5px] font-semibold"
                        />
                      ),
                      supportTitle: 'Input multiplied, output unchanged',
                      supportNote:
                        'At the output side, Io = jωCf(Vo − Vi) = jωCf(1 − 1/Av)Vo. Because |Av| ≫ 1, 1 − 1/Av ≈ 1 so CM,out ≈ Cf.',
                    },
                    {
                      label: 'Sum the input shunt capacitance with the native input capacitance',
                      equation: (
                        <KatexExpr
                          latex={
                            deviceView === 'mosfet'
                              ? 'C_{\\mathrm{in}} = C_{gs} + C_{M,\\mathrm{in}} = C_{gs} + C_{gd}(1 + g_m R\'_L)'
                              : 'C_{\\mathrm{in}} = C_\\pi + C_{M,\\mathrm{in}} = C_\\pi + C_\\mu(1 + g_m R\'_L)'
                          }
                          className="text-[14px] sm:text-[15px] font-semibold"
                        />
                      ),
                      supportTitle: 'Scope of Miller approximation',
                      supportNote:
                        'Miller splitting accurately predicts the dominant pole but hides the high-frequency right-half-plane zero at ωZ = gm/Cf.',
                    },
                  ]}
                  finalLabel="Miller-Approximated Upper Cutoff Frequency"
                  finalExpression={
                    <EqBox variant="final">
                      <KatexExpr
                        latex={
                          deviceView === 'mosfet'
                            ? 'f_H \\approx \\frac{1}{2\\pi\\,R_{\\mathrm{Th,in}}\\,[C_{gs} + C_{gd}(1 + g_m R\'_L)]}'
                            : 'f_H \\approx \\frac{1}{2\\pi\\,[((R_{\\mathrm{sig}}\\parallel R_B)+r_x)\\parallel r_\\pi]\\,[C_\\pi + C_\\mu(1 + g_m R\'_L)]}'
                        }
                        className="text-[13px] sm:text-[14px] font-bold text-[#102a4c]"
                      />
                    </EqBox>
                  }
                  physicalInterpretation={
                    <p>
                      <strong>Physical significance:</strong> Even a 1 pF feedback capacitance in an amplifier with voltage gain −50 behaves like a <strong>51 pF</strong> capacitor at the input, severely limiting high-frequency bandwidth unless a cascode or follower topology is used.
                    </p>
                  }
                />
              </div>
            )}

            {derivTab === 'octc' && (
              <div className="space-y-4">
                <div className="rounded-xl bg-white border border-indigo-200 p-5 space-y-4">
                  <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#102a4c]">
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    Open-Circuit Time-Constant (OCTC) Method for <KatexExpr latex="f_H" className="text-[15px]" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                      <div className="font-bold text-slate-900">1. Exact OCTC Algorithm</div>
                      <div className="text-center py-1 overflow-x-auto">
                        <KatexExpr latex="f_H \approx \frac{1}{2\pi \sum_i R_{i0}\,C_i}" className="text-[14.5px] font-semibold" />
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        Set all independent sources to zero (<KatexExpr latex="v_s = 0" className="text-[12px]" />). For each internal capacitor <KatexExpr latex="C_i" className="text-[12px]" />, replace all <strong>other</strong> internal capacitors with <strong>open circuits</strong> and find the resistance <KatexExpr latex="R_{i0}" className="text-[12px]" /> seen across <KatexExpr latex="C_i" />.
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                      <div className="font-bold text-slate-900">2. Exact Resistance Across Bridging Cap</div>
                      <div className="text-center py-1 overflow-x-auto">
                        <KatexExpr latex="R_{\mu 0} = R'_{\mathrm{in}0}(1 + g_m R'_L) + R'_L" className="text-[14px] font-semibold" />
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        The product <KatexExpr latex="R_{\mu 0} C_\mu" className="text-[12px]" /> automatically captures <em>both</em> the Miller input term <KatexExpr latex="R'_{\mathrm{in}0} C_\mu(1 + g_m R'_L)" className="text-[12px]" /> and the output term <KatexExpr latex="R'_L C_\mu" className="text-[12px]" />.
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                      <thead className="bg-slate-100 text-[#102a4c] font-semibold">
                        <tr>
                          <th className="px-3 py-2 border-b border-slate-200">Parameter</th>
                          <th className="px-3 py-2 border-b border-slate-200">MOSFET Hybrid-π</th>
                          <th className="px-3 py-2 border-b border-slate-200">BJT Hybrid-π</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                        <tr>
                          <td className="px-3 py-2 font-semibold text-slate-900">Input Capacitance</td>
                          <td className="px-3 py-2"><KatexExpr latex="C_{gs} = \frac{2}{3}WLC_{ox} + WL_{ov}C_{ox}" className="text-[12px]" /></td>
                          <td className="px-3 py-2"><KatexExpr latex="C_\pi = C_{je} + \tau_F g_m" className="text-[12px]" /></td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 font-semibold text-slate-900">Miller Bridge Cap</td>
                          <td className="px-3 py-2"><KatexExpr latex="C_{gd} = WL_{ov}C_{ox}" className="text-[12px]" /></td>
                          <td className="px-3 py-2"><KatexExpr latex="C_\mu = C_{jc}" className="text-[12px]" /> (collector–base depletion)</td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 font-semibold text-slate-900">Output Junction Cap</td>
                          <td className="px-3 py-2"><KatexExpr latex="C_{db}" className="text-[12px]" /> (drain–body depletion)</td>
                          <td className="px-3 py-2">Neglected (<KatexExpr latex="C_{cs}" className="text-[12px]" /> in IC BJTs)</td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 font-semibold text-slate-900">Input Resistance</td>
                          <td className="px-3 py-2"><KatexExpr latex="R_i \approx \infty" className="text-[12px]" /> (or <KatexExpr latex="R_G" className="text-[12px]" />)</td>
                          <td className="px-3 py-2"><KatexExpr latex="r_x + r_\pi" className="text-[12px]" /> where <KatexExpr latex="r_\pi = \beta_0 / g_m" className="text-[12px]" /></td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 font-semibold text-slate-900">Transition Freq <KatexExpr latex="f_T" className="text-[11.5px]" /></td>
                          <td className="px-3 py-2"><KatexExpr latex="\frac{g_m}{2\pi(C_{gs}+C_{gd})}" className="text-[12px]" /> (<KatexExpr latex="f_\beta = 0" className="text-[11.5px]" />)</td>
                          <td className="px-3 py-2"><KatexExpr latex="\frac{g_m}{2\pi(C_\pi+C_\mu)}" className="text-[12px]" /> (<KatexExpr latex="f_\beta = f_T/\beta_0" className="text-[11.5px]" />)</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {derivTab === 'lab' && (
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                      Laboratory Exercise: Internal Capacitances, <MathFormula formula="fT" /> &amp; OCTC <MathFormula formula="fH" />
                    </h4>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                      Vary bias current (<MathFormula formula="IC" /> / <MathFormula formula="ID" />), internal device capacitances, and <MathFormula formula="R'L" /> to watch <MathFormula formula="Cde" />, Miller multiplication, <MathFormula formula="fT" />, and <MathFormula formula="fH" /> shift live.
                    </p>
                  </div>

          <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-300 rounded-lg">
            <button
              type="button"
              onClick={() => setLabDevice('bjt')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                labDevice === 'bjt'
                  ? 'bg-[#1e3a5f] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              BJT Hybrid-π Lab
            </button>
            <button
              type="button"
              onClick={() => setLabDevice('mosfet')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                labDevice === 'mosfet'
                  ? 'bg-[#1e3a5f] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              MOSFET Hybrid-π Lab
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="rounded-xl bg-sky-50/70 border border-sky-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-sky-900 uppercase">
                {labDevice === 'bjt' ? (
                  <>Total <MathFormula formula="Cπ" className="normal-case text-sky-900" /></>
                ) : (
                  <>Gate <MathFormula formula="Cgs" className="normal-case text-sky-900" /></>
                )}
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-sky-950 tabular-nums">
                {labCalc.cInDevicePf.toFixed(2)} pF
              </div>
              <div className="text-[11px] font-mono text-sky-700">
                {labDevice === 'bjt'
                  ? `Cde=${labCalc.cDePf.toFixed(2)} + Cje=${cjePf.toFixed(1)}`
                  : `gm = ${labCalc.gmMs.toFixed(1)} mA/V`}
              </div>
            </div>

            <div className="rounded-xl bg-rose-50/70 border border-rose-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-rose-900 uppercase">
                Miller <MathFormula formula="CM,in" className="normal-case text-rose-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-rose-950 tabular-nums">
                {labCalc.cMillerInPf.toFixed(1)} pF
              </div>
              <div className="text-[11px] font-mono text-rose-700">
                Gain ×{(1 + labCalc.kvStage).toFixed(0)} across{' '}
                <MathFormula formula={labDevice === 'bjt' ? 'Cµ' : 'Cgd'} className="text-rose-700" />
              </div>
            </div>

            <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-indigo-900 uppercase">
                Device <MathFormula formula="fT" className="normal-case text-indigo-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-indigo-950 tabular-nums">
                {fmtFreq(labCalc.fT)}
              </div>
              <div className="text-[11px] font-mono text-indigo-700">
                {labDevice === 'bjt' ? (
                  <>
                    <MathFormula formula="fβ" className="text-indigo-700" /> = {fmtFreq(labCalc.fBeta)}
                  </>
                ) : (
                  <>2·ID/Vov = {labCalc.gmMs.toFixed(1)} mA/V</>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-emerald-900 uppercase">
                Cutoff <MathFormula formula="fH" className="normal-case text-emerald-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-emerald-950 tabular-nums">
                {fmtFreq(labCalc.fH)}
              </div>
              <div className="text-[11px] font-mono text-emerald-700">
                <MathFormula formula="Στi" className="text-emerald-700" /> = {labCalc.tauTotalNs.toFixed(1)} ns
              </div>
            </div>

            <div className="col-span-2 lg:col-span-1 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-slate-600 uppercase">
                Midband <MathFormula formula="|Av0|" className="normal-case text-slate-700" /> &amp; GBW
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-slate-900 tabular-nums">
                {labCalc.avMidMag.toFixed(1)} V/V
              </div>
              <div className="text-[11px] font-mono text-slate-500">
                GBW = {fmtFreq(labCalc.gbw)}
              </div>
            </div>
          </div>

          {/* High-Frequency Bode Plot + OCTC Time-Constant Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-indigo-600" />
                  HIGH-FREQUENCY BODE MAGNITUDE ({labDevice === 'bjt' ? 'BJT CE STAGE' : 'MOSFET CS STAGE'})
                </span>
                <span className="font-mono text-emerald-700 font-semibold">
                  <MathFormula formula="fH" className="text-emerald-700" /> = {fmtFreq(labCalc.fH)} ·{' '}
                  <MathFormula formula="fT" className="text-indigo-700" /> = {fmtFreq(labCalc.fT)}
                </span>
              </div>

              <svg
                viewBox="0 0 595 214"
                className="w-full max-h-[240px] h-auto block mx-auto"
                role="img"
                aria-label="High-frequency Bode magnitude plot showing -3 dB cutoff fH and device fT"
              >
                {[0, -10, -20, -30, -40].map((db) => {
                  const y = 24 + (-db / 40) * (176 - 24);
                  return (
                    <g key={db}>
                      <line x1="54" y1={y} x2="570" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                      <text x="46" y={y + 3.5} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                        {db} dB
                      </text>
                    </g>
                  );
                })}

                {/* -3 dB line */}
                <line x1="54" y1={bodeSvgData.minus3Y} x2="570" y2={bodeSvgData.minus3Y} stroke="#dc2626" strokeWidth="1.2" strokeDasharray="4 3" />
                <text x="566" y={bodeSvgData.minus3Y - 4} textAnchor="end" fill="#dc2626" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  −3 dB Cutoff
                </text>

                {/* Log frequency ticks: 10 kHz .. 1 GHz */}
                {[
                  { log: 4, label: '10 kHz' },
                  { log: 5, label: '100 kHz' },
                  { log: 6, label: '1 MHz' },
                  { log: 7, label: '10 MHz' },
                  { log: 8, label: '100 MHz' },
                  { log: 9, label: '1 GHz' },
                ].map((t) => {
                  const x = 54 + ((t.log - 4) / 5) * 516;
                  return (
                    <g key={t.label}>
                      <line x1={x} y1="22" x2={x} y2="176" stroke="#f1f5f9" strokeWidth="1" />
                      <text x={x} y="192" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                        {t.label}
                      </text>
                    </g>
                  );
                })}

                <line x1="54" y1="176" x2="570" y2="176" stroke="#334155" strokeWidth="1.8" />
                <line x1="54" y1="22" x2="54" y2="176" stroke="#334155" strokeWidth="1.8" />

                {/* fT Marker */}
                <line x1={bodeSvgData.fTX} y1="24" x2={bodeSvgData.fTX} y2="176" stroke="#6366f1" strokeWidth="1.4" strokeDasharray="4 3" />
                <text x={Math.min(542, bodeSvgData.fTX - 4)} y="168" textAnchor="end" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('fT', 9.5)} = {fmtFreq(labCalc.fT)}
                </text>

                {/* Response Curve */}
                <path
                  d={bodeSvgData.path}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />

                {/* fH Marker */}
                <line x1={bodeSvgData.fHX} y1={bodeSvgData.minus3Y} x2={bodeSvgData.fHX} y2="176" stroke="#059669" strokeWidth="1.6" strokeDasharray="3 2" />
                <circle cx={bodeSvgData.fHX} cy={bodeSvgData.minus3Y} r="4.8" fill="#059669" />
                <text x={Math.min(460, bodeSvgData.fHX + 8)} y="54" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('fH', 10)} = {fmtFreq(labCalc.fH)}
                </text>

                <text x="570" y="208" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                  Frequency f (Logarithmic Scale) →
                </text>
              </svg>
            </div>

            {/* OCTC Dominance Bar Breakdown */}
            <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-mono font-bold text-[#102a4c]">
                  OCTC DOMINANCE SHARE
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Comparing the input Miller time constant <MathFormula formula="τin = Rin0·(Cin + CM,in)" /> against the output time constant <MathFormula formula="τout = R'L·Cout" />.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="font-semibold text-rose-700">Input + Miller (τin)</span>
                    <span className="font-bold text-rose-900 tabular-nums">
                      {labCalc.tauInNs.toFixed(2)} ns ({tauInShare.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-rose-600 rounded-full transition-all"
                      style={{ width: `${tauInShare}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="font-semibold text-amber-700">Output Node (τout)</span>
                    <span className="font-bold text-amber-900 tabular-nums">
                      {labCalc.tauOutNs.toFixed(2)} ns ({tauOutShare.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all"
                      style={{ width: `${tauOutShare}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-white border border-slate-200 p-3 text-xs text-slate-700 leading-snug">
                <MathFormula formula={labDevice === 'bjt' ? 'Rin0 = (Rsig + rx) ∥ rπ' : 'Rin0 = Rsig'} className="font-semibold text-[#102a4c]" />{' '}
                = {labCalc.rIn0 >= 1000 ? `${(labCalc.rIn0 / 1000).toFixed(2)} kΩ` : `${labCalc.rIn0.toFixed(0)} Ω`}. Because <MathFormula formula="CM,in" /> scales with <MathFormula formula="gm·R'L" />, <MathFormula formula="τin" /> nearly always dominates!
              </div>
            </div>
          </div>

          {/* Sliders */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-200/60">
              <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                DEVICE PHYSICS &amp; BIAS CONTROLS
              </div>
              <span className="text-[11px] font-mono text-slate-600">
                {labDevice === 'bjt'
                  ? `VT = 26 mV · rπ = ${labCalc.rPiOhm.toFixed(0)} Ω`
                  : `MOSFET Saturation: gm = 2·ID / Vov = ${labCalc.gmMs.toFixed(1)} mA/V`}
              </span>
            </div>

            {labDevice === 'bjt' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-ic">Collector Bias <MathFormula formula="IC" /></label>
                    <span className="font-mono font-bold text-indigo-700 tabular-nums">{icMa.toFixed(1)} mA</span>
                  </div>
                  <input
                    id="t22-ic"
                    type="range"
                    min={0.2}
                    max={5.0}
                    step={0.1}
                    value={icMa}
                    onChange={(e) => setIcMa(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-tauf">Transit Time <MathFormula formula="τF" /></label>
                    <span className="font-mono font-bold text-sky-700 tabular-nums">{tauFPs} ps</span>
                  </div>
                  <input
                    id="t22-tauf"
                    type="range"
                    min={5}
                    max={100}
                    step={1}
                    value={tauFPs}
                    onChange={(e) => setTauFPs(parseInt(e.target.value, 10))}
                    className="w-full accent-sky-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-cje">EB Depletion <MathFormula formula="Cje" /></label>
                    <span className="font-mono font-bold text-sky-700 tabular-nums">{cjePf.toFixed(1)} pF</span>
                  </div>
                  <input
                    id="t22-cje"
                    type="range"
                    min={0.2}
                    max={8.0}
                    step={0.1}
                    value={cjePf}
                    onChange={(e) => setCjePf(parseFloat(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-cmu">CB Depletion <MathFormula formula="Cµ" /></label>
                    <span className="font-mono font-bold text-rose-700 tabular-nums">{cmuPf.toFixed(1)} pF</span>
                  </div>
                  <input
                    id="t22-cmu"
                    type="range"
                    min={0.1}
                    max={5.0}
                    step={0.1}
                    value={cmuPf}
                    onChange={(e) => setCmuPf(parseFloat(e.target.value))}
                    className="w-full accent-rose-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-rx">Base Spreading <MathFormula formula="rx" /></label>
                    <span className="font-mono font-bold text-amber-700 tabular-nums">{rxOhm} Ω</span>
                  </div>
                  <input
                    id="t22-rx"
                    type="range"
                    min={10}
                    max={200}
                    step={5}
                    value={rxOhm}
                    onChange={(e) => setRxOhm(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-beta">Current Gain <MathFormula formula="β0" /></label>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">{beta0}</span>
                  </div>
                  <input
                    id="t22-beta"
                    type="range"
                    min={40}
                    max={250}
                    step={10}
                    value={beta0}
                    onChange={(e) => setBeta0(parseInt(e.target.value, 10))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-rsig">Source <MathFormula formula="Rsig" /></label>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">{rSigKohm.toFixed(1)} kΩ</span>
                  </div>
                  <input
                    id="t22-rsig"
                    type="range"
                    min={0.1}
                    max={10.0}
                    step={0.1}
                    value={rSigKohm}
                    onChange={(e) => setRSigKohm(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-rl">Effective Load <MathFormula formula="R'L" /></label>
                    <span className="font-mono font-bold text-emerald-700 tabular-nums">{rLoadPrimeKohm.toFixed(1)} kΩ</span>
                  </div>
                  <input
                    id="t22-rl"
                    type="range"
                    min={0.5}
                    max={15.0}
                    step={0.5}
                    value={rLoadPrimeKohm}
                    onChange={(e) => setRLoadPrimeKohm(parseFloat(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-id">Drain Current <MathFormula formula="ID" /></label>
                    <span className="font-mono font-bold text-indigo-700 tabular-nums">{idMa.toFixed(1)} mA</span>
                  </div>
                  <input
                    id="t22-id"
                    type="range"
                    min={0.2}
                    max={6.0}
                    step={0.1}
                    value={idMa}
                    onChange={(e) => setIdMa(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-vov">Overdrive <MathFormula formula="Vov" /></label>
                    <span className="font-mono font-bold text-indigo-700 tabular-nums">{vovV.toFixed(2)} V</span>
                  </div>
                  <input
                    id="t22-vov"
                    type="range"
                    min={0.1}
                    max={1.0}
                    step={0.05}
                    value={vovV}
                    onChange={(e) => setVovV(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-cgs">Gate-Source <MathFormula formula="Cgs" /></label>
                    <span className="font-mono font-bold text-sky-700 tabular-nums">{cgsPf.toFixed(1)} pF</span>
                  </div>
                  <input
                    id="t22-cgs"
                    type="range"
                    min={0.2}
                    max={10.0}
                    step={0.1}
                    value={cgsPf}
                    onChange={(e) => setCgsPf(parseFloat(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-cgd">Gate-Drain <MathFormula formula="Cgd" /></label>
                    <span className="font-mono font-bold text-rose-700 tabular-nums">{cgdPf.toFixed(1)} pF</span>
                  </div>
                  <input
                    id="t22-cgd"
                    type="range"
                    min={0.1}
                    max={4.0}
                    step={0.1}
                    value={cgdPf}
                    onChange={(e) => setCgdPf(parseFloat(e.target.value))}
                    className="w-full accent-rose-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-cdb">Drain-Body <MathFormula formula="Cdb" /></label>
                    <span className="font-mono font-bold text-amber-700 tabular-nums">{cdbPf.toFixed(1)} pF</span>
                  </div>
                  <input
                    id="t22-cdb"
                    type="range"
                    min={0.1}
                    max={5.0}
                    step={0.1}
                    value={cdbPf}
                    onChange={(e) => setCdbPf(parseFloat(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-rsig-m">Source <MathFormula formula="Rsig" /></label>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">{rSigKohm.toFixed(1)} kΩ</span>
                  </div>
                  <input
                    id="t22-rsig-m"
                    type="range"
                    min={0.1}
                    max={10.0}
                    step={0.1}
                    value={rSigKohm}
                    onChange={(e) => setRSigKohm(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t22-rl-m">Effective Load <MathFormula formula="R'L" /></label>
                    <span className="font-mono font-bold text-emerald-700 tabular-nums">{rLoadPrimeKohm.toFixed(1)} kΩ</span>
                  </div>
                  <input
                    id="t22-rl-m"
                    type="range"
                    min={0.5}
                    max={15.0}
                    step={0.5}
                    value={rLoadPrimeKohm}
                    onChange={(e) => setRLoadPrimeKohm(parseFloat(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="rounded-lg bg-slate-900 text-slate-100 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono text-amber-300 font-semibold">
              <ArrowRight className="w-3.5 h-3.5" />
              Key Insight:
            </span>
            <span className="text-slate-200">
              {labDevice === 'bjt' ? (
                <>
                  Try raising <MathFormula formula="IC" className="text-amber-300" />: at low currents <MathFormula formula="fT" className="text-amber-300" /> improves because <MathFormula formula="gm" className="text-amber-300" /> rises faster than <MathFormula formula="Cje+Cµ" />, until <MathFormula formula="Cde = τF·gm" className="text-amber-300" /> saturates <MathFormula formula="fT" className="text-amber-300" /> at <MathFormula formula="1/(2πτF)" />!
                </>
              ) : (
                <>
                  Reducing <MathFormula formula="Vov" className="text-amber-300" /> for fixed <MathFormula formula="ID" className="text-amber-300" /> raises <MathFormula formula="gm" className="text-amber-300" /> and <MathFormula formula="fT" className="text-amber-300" />, while larger <MathFormula formula="R'L" className="text-amber-300" /> increases Miller <MathFormula formula="CM,in" className="text-amber-300" /> and lowers <MathFormula formula="fH" className="text-amber-300" />.
                </>
              )}
            </span>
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
