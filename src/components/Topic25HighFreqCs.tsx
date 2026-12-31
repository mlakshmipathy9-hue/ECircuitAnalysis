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

interface Topic25HighFreqCsProps {
  onAskTutor: (prompt: string) => void;
}

type CsViewTab = 'full' | 'hybridpi' | 'miller';
type CsDerivTab = 'midband' | 'miller' | 'octc' | 'exact' | 'lab';
const CS_DERIV_STEPS: Exclude<CsDerivTab, 'lab'>[] = ['midband', 'miller', 'octc', 'exact'];

/* ============================================================================
 * 1. COMMON-SOURCE MOSFET HIGH-FREQUENCY CIRCUIT & MODEL VIEWS
 * ==========================================================================*/
const CsHighFreqCircuitSvg: React.FC<{ view: CsViewTab }> = ({ view }) => {
  if (view === 'full') {
    return (
      <svg
        viewBox="0 0 780 282"
        className="w-full h-auto block"
        role="img"
        aria-label="Full Common-Source MOSFET amplifier at high frequency with external coupling and bypass capacitors shorted and internal Cgs, Cgd, Cdb active"
      >
        <line x1="210" y1="26" x2="540" y2="26" stroke="#b91c1c" strokeWidth="2.4" />
        <text x="550" y="30" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('+VDD (AC GND)', 12)}
        </text>
        <line x1="26" y1="254" x2="740" y2="254" stroke="#334155" strokeWidth="2.4" />
        <text x="746" y="258" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          GND
        </text>

        {/* vs + Rsig + CC1 SHORT */}
        <circle cx="52" cy="144" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
        <path d="M 43 144 Q 47.5 137 52 144 T 61 144" fill="none" stroke="#4f46e5" strokeWidth="1.7" />
        <line x1="52" y1="159" x2="52" y2="254" stroke="#334155" strokeWidth="1.8" />
        <text x="52" y="120" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vs', 11.5)}
        </text>

        <line x1="52" y1="129" x2="52" y2="112" stroke="#4f46e5" strokeWidth="2" />
        <line x1="52" y1="112" x2="94" y2="112" stroke="#4f46e5" strokeWidth="2" />
        <rect x="94" y="102" width="44" height="20" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
        <text x="116" y="95" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Rsig', 11)}
        </text>

        <line x1="138" y1="112" x2="262" y2="112" stroke="#0284c7" strokeWidth="2.6" />
        <rect x="166" y="96" width="54" height="30" rx="6" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="193" y="88" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1 = SHORT', 9.5)}
        </text>

        {/* Gate Bias RG */}
        <circle cx="262" cy="112" r="3.6" fill="#0f172a" />
        <line x1="262" y1="112" x2="262" y2="152" stroke="#1e293b" strokeWidth="1.8" />
        <rect x="252" y="152" width="20" height="44" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="262" y1="196" x2="262" y2="254" stroke="#1e293b" strokeWidth="1.8" />
        <text x="244" y="178" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RG', 11.5)}
        </text>

        {/* MOSFET M1 + RD */}
        <line x1="262" y1="112" x2="352" y2="112" stroke="#1e293b" strokeWidth="2" />
        <line x1="392" y1="26" x2="392" y2="48" stroke="#1e293b" strokeWidth="2" />
        <rect x="382" y="48" width="20" height="40" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <text x="410" y="72" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RD', 11.5)}
        </text>
        <line x1="392" y1="88" x2="392" y2="108" stroke="#1e293b" strokeWidth="2" />

        <circle cx="372" cy="124" r="24" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <line x1="358" y1="112" x2="358" y2="136" stroke="#0f172a" strokeWidth="2.4" />
        <line x1="364" y1="109" x2="364" y2="139" stroke="#0f172a" strokeWidth="2.4" strokeDasharray="6 3" />
        <line x1="348" y1="112" x2="358" y2="112" stroke="#1e293b" strokeWidth="2" />
        <line x1="364" y1="112" x2="392" y2="112" stroke="#1e293b" strokeWidth="2" />
        <line x1="364" y1="136" x2="392" y2="136" stroke="#1e293b" strokeWidth="2" />
        <polygon points="376,132 376,140 368,136" fill="#0f172a" />

        {/* Internal Cgs, Cgd, Cdb Badges */}
        <rect x="284" y="130" width="58" height="20" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.3" />
        <text x="313" y="143" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cgs (G–S)', 9.5)}
        </text>
        <rect x="330" y="56" width="58" height="20" rx="4" fill="#ffe4e6" stroke="#e11d48" strokeWidth="1.3" />
        <text x="359" y="69" textAnchor="middle" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cgd (G–D)', 9.5)}
        </text>
        <rect x="404" y="108" width="58" height="20" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
        <text x="433" y="121" textAnchor="middle" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cdb (D–B)', 9.5)}
        </text>

        {/* RS + CS SHORTED */}
        <line x1="392" y1="144" x2="392" y2="178" stroke="#1e293b" strokeWidth="1.8" />
        <rect x="382" y="178" width="20" height="40" rx="3" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" strokeDasharray="3 3" />
        <line x1="392" y1="218" x2="392" y2="254" stroke="#1e293b" strokeWidth="1.8" />
        <text x="374" y="202" textAnchor="end" fill="#64748b" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RS', 10.5)}
        </text>
        <line x1="392" y1="160" x2="454" y2="160" stroke="#0284c7" strokeWidth="2.4" />
        <line x1="454" y1="160" x2="454" y2="254" stroke="#0284c7" strokeWidth="2.4" />
        <rect x="424" y="186" width="66" height="24" rx="5" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="457" y="202" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CS = SHORT', 9.5)}
        </text>

        {/* CC2 SHORT -> RL -> vo */}
        <circle cx="392" cy="96" r="3.6" fill="#059669" />
        <line x1="392" y1="96" x2="690" y2="96" stroke="#059669" strokeWidth="2.4" />
        <rect x="524" y="80" width="68" height="30" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="558" y="72" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2 = SHORT', 9.5)}
        </text>

        <circle cx="640" cy="96" r="3.6" fill="#059669" />
        <line x1="640" y1="96" x2="640" y2="152" stroke="#059669" strokeWidth="2" />
        <rect x="630" y="152" width="20" height="44" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
        <line x1="640" y1="196" x2="640" y2="254" stroke="#059669" strokeWidth="2" />
        <text x="658" y="178" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 11.5)}
        </text>
        <circle cx="690" cy="96" r="4.5" fill="#059669" />
        <text x="702" y="100" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 13)}
        </text>
      </svg>
    );
  }

  if (view === 'hybridpi') {
    return (
      <svg
        viewBox="0 0 780 262"
        className="w-full h-auto block"
        role="img"
        aria-label="High-frequency hybrid-pi equivalent circuit of the Common-Source MOSFET amplifier"
      >
        <line x1="26" y1="226" x2="744" y2="226" stroke="#1e293b" strokeWidth="2.4" />
        <text x="385" y="248" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          SOURCE / BODY AC GROUND (Csb SHORTED)
        </text>

        {/* v'sig + R'sig = Rsig || RG */}
        <circle cx="66" cy="158" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
        <path d="M 57 158 Q 61.5 151 66 158 T 75 158" fill="none" stroke="#4f46e5" strokeWidth="1.7" />
        <line x1="66" y1="173" x2="66" y2="226" stroke="#334155" strokeWidth="2" />
        <line x1="66" y1="143" x2="66" y2="96" stroke="#4f46e5" strokeWidth="2" />
        <text x="66" y="84" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("v'sig", 11.5)}
        </text>

        <line x1="66" y1="96" x2="112" y2="96" stroke="#1e293b" strokeWidth="2" />
        <rect x="112" y="85" width="70" height="22" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <text x="147" y="75" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'sig = Rsig∥RG", 11)}
        </text>
        <line x1="182" y1="96" x2="404" y2="96" stroke="#1e293b" strokeWidth="2.2" />

        {/* Gate G + Cgs (Open DC input, no rpi!) */}
        <circle cx="292" cy="96" r="4" fill="#0284c7" />
        <text x="292" y="82" textAnchor="middle" fill="#0369a1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          G (No rπ!)
        </text>
        <line x1="292" y1="96" x2="292" y2="140" stroke="#0284c7" strokeWidth="2.2" />
        <line x1="276" y1="140" x2="308" y2="140" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="276" y1="150" x2="308" y2="150" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="292" y1="150" x2="292" y2="226" stroke="#0284c7" strokeWidth="2.2" />
        <text x="268" y="150" textAnchor="end" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cgs', 12)}
        </text>
        <text x="316" y="148" fill="#0284c7" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vgs', 11)}
        </text>

        {/* Cgd bridging G to D */}
        <circle cx="378" cy="96" r="3.6" fill="#e11d48" />
        <line x1="378" y1="96" x2="378" y2="48" stroke="#e11d48" strokeWidth="2.2" />
        <line x1="378" y1="48" x2="454" y2="48" stroke="#e11d48" strokeWidth="2.2" />
        <line x1="454" y1="34" x2="454" y2="62" stroke="#e11d48" strokeWidth="3.4" />
        <line x1="466" y1="34" x2="466" y2="62" stroke="#e11d48" strokeWidth="3.4" />
        <line x1="466" y1="48" x2="544" y2="48" stroke="#e11d48" strokeWidth="2.2" />
        <line x1="544" y1="48" x2="544" y2="96" stroke="#e11d48" strokeWidth="2.2" />
        <text x="460" y="25" textAnchor="middle" fill="#be123c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cgd', 12)} (Bridging G to D)
        </text>

        {/* Drain node D: gm·vgs, R'L, Cdb */}
        <line x1="490" y1="96" x2="700" y2="96" stroke="#1e293b" strokeWidth="2.2" />
        <circle cx="508" cy="96" r="3.6" fill="#1e293b" />
        <line x1="508" y1="96" x2="508" y2="128" stroke="#1e293b" strokeWidth="2" />
        <polygon points="508,128 534,154 508,180 482,154" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
        <line x1="508" y1="142" x2="508" y2="168" stroke="#4f46e5" strokeWidth="1.8" />
        <polygon points="503,162 513,162 508,171" fill="#4f46e5" />
        <line x1="508" y1="180" x2="508" y2="226" stroke="#1e293b" strokeWidth="2" />
        <text x="476" y="158" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm·vgs', 11.5)}
        </text>

        <circle cx="598" cy="96" r="3.6" fill="#059669" />
        <line x1="598" y1="96" x2="598" y2="132" stroke="#059669" strokeWidth="2" />
        <rect x="588" y="132" width="20" height="44" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
        <line x1="598" y1="176" x2="598" y2="226" stroke="#059669" strokeWidth="2" />
        <text x="580" y="158" textAnchor="end" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'L", 11)}
        </text>

        {/* Cdb */}
        <circle cx="656" cy="96" r="3.6" fill="#d97706" />
        <line x1="656" y1="96" x2="656" y2="140" stroke="#d97706" strokeWidth="2" />
        <line x1="642" y1="140" x2="670" y2="140" stroke="#d97706" strokeWidth="3.2" />
        <line x1="642" y1="150" x2="670" y2="150" stroke="#d97706" strokeWidth="3.2" />
        <line x1="656" y1="150" x2="656" y2="226" stroke="#d97706" strokeWidth="2" />
        <text x="676" y="149" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cdb', 11.5)}
        </text>

        <circle cx="700" cy="96" r="4.5" fill="#059669" />
        <text x="712" y="100" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 13)}
        </text>
      </svg>
    );
  }

  // Miller Decoupled CS
  return (
    <svg
      viewBox="0 0 780 245"
      className="w-full h-auto block"
      role="img"
      aria-label="Miller-decoupled Common-Source MOSFET amplifier separating input pole and output pole"
    >
      <line x1="26" y1="210" x2="744" y2="210" stroke="#1e293b" strokeWidth="2.4" />
      <text x="385" y="232" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        SOURCE / SIGNAL AC GROUND (UNILATERAL INPUT &amp; OUTPUT)
      </text>

      {/* Left: Pure R'sig * Cin */}
      <circle cx="68" cy="144" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <path d="M 59 144 Q 63.5 137 68 144 T 77 144" fill="none" stroke="#4f46e5" strokeWidth="1.7" />
      <line x1="68" y1="159" x2="68" y2="210" stroke="#334155" strokeWidth="2" />
      <line x1="68" y1="129" x2="68" y2="86" stroke="#4f46e5" strokeWidth="2" />
      <line x1="68" y1="86" x2="112" y2="86" stroke="#1e293b" strokeWidth="2" />
      <rect x="112" y="75" width="76" height="22" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
      <text x="150" y="65" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("R'sig = Rsig∥RG", 11)}
      </text>
      <line x1="188" y1="86" x2="294" y2="86" stroke="#1e293b" strokeWidth="2.2" />

      <circle cx="294" cy="86" r="3.6" fill="#e11d48" />
      <line x1="294" y1="86" x2="294" y2="126" stroke="#e11d48" strokeWidth="2.4" />
      <line x1="278" y1="126" x2="310" y2="126" stroke="#e11d48" strokeWidth="3.4" />
      <line x1="278" y1="136" x2="310" y2="136" stroke="#e11d48" strokeWidth="3.4" />
      <line x1="294" y1="136" x2="294" y2="210" stroke="#e11d48" strokeWidth="2.4" />
      <text x="318" y="126" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("Cin = Cgs + Cgd(1+gmR'L)", 11)}
      </text>
      <text x="242" y="48" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("No rπ! Full R'sig drives Cin", 10.5)}
      </text>

      <line x1="428" y1="26" x2="428" y2="210" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5 4" />

      {/* Right: Output Pole R'L * (Cgd + Cdb) */}
      <line x1="484" y1="86" x2="700" y2="86" stroke="#059669" strokeWidth="2.2" />
      <circle cx="484" cy="86" r="3.6" fill="#1e293b" />
      <line x1="484" y1="86" x2="484" y2="118" stroke="#1e293b" strokeWidth="2" />
      <polygon points="484,118 508,142 484,166 460,142" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <line x1="484" y1="130" x2="484" y2="154" stroke="#4f46e5" strokeWidth="1.8" />
      <polygon points="479,148 489,148 484,157" fill="#4f46e5" />
      <line x1="484" y1="166" x2="484" y2="210" stroke="#1e293b" strokeWidth="2" />
      <text x="454" y="146" textAnchor="end" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('gm·vgs', 11)}
      </text>

      <circle cx="574" cy="86" r="3.6" fill="#059669" />
      <line x1="574" y1="86" x2="574" y2="122" stroke="#059669" strokeWidth="2" />
      <rect x="564" y="122" width="20" height="42" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
      <line x1="574" y1="164" x2="574" y2="210" stroke="#059669" strokeWidth="2" />
      <text x="556" y="147" textAnchor="end" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("R'L", 11)}
      </text>

      <circle cx="642" cy="86" r="3.6" fill="#059669" />
      <line x1="642" y1="86" x2="642" y2="126" stroke="#059669" strokeWidth="2" />
      <line x1="628" y1="126" x2="656" y2="126" stroke="#059669" strokeWidth="3.2" />
      <line x1="628" y1="136" x2="656" y2="136" stroke="#059669" strokeWidth="3.2" />
      <line x1="642" y1="136" x2="642" y2="210" stroke="#059669" strokeWidth="2" />
      <text x="662" y="135" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Cgd + Cdb', 10.5)}
      </text>

      <circle cx="700" cy="86" r="4.5" fill="#059669" />
      <text x="712" y="90" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 13)}
      </text>
    </svg>
  );
};

export const Topic25HighFreqCs: React.FC<Topic25HighFreqCsProps> = ({
  onAskTutor,
}) => {
  const [csView, setCsView] = useState<CsViewTab>('hybridpi');
  const [derivTab, setDerivTab] = useState<CsDerivTab>('midband');

  // Interactive CS High-Frequency Lab Controls
  const [rSigKohm, setRSigKohm] = useState<number>(10);
  const [rGateMohm, setRGateMohm] = useState<number>(1.0);
  const [idMa, setIdMa] = useState<number>(1.5);
  const [vovV, setVovV] = useState<number>(0.25);
  const [cgsPf, setCgsPf] = useState<number>(2.0);
  const [cgdPf, setCgdPf] = useState<number>(0.5);
  const [cdbPf, setCdbPf] = useState<number>(0.8);
  const [rLPrimeKohm, setRLPrimeKohm] = useState<number>(5.0);

  const labCalc = useMemo(() => {
    const gm = (2 * (idMa * 1e-3)) / Math.max(0.05, vovV);
    const rSig = rSigKohm * 1e3;
    const rG = rGateMohm * 1e6;
    const rLPrime = rLPrimeKohm * 1e3;

    const rSigPrime = (rSig * rG) / (rSig + rG);
    const biasDivider = rG / (rSig + rG);
    const kv = gm * rLPrime;
    const amMag = biasDivider * kv;
    const amDb = 20 * Math.log10(Math.max(amMag, 1e-6));

    const cGs = cgsPf * 1e-12;
    const cGd = cgdPf * 1e-12;
    const cDb = cdbPf * 1e-12;

    // 1. Miller Approximation
    const cMillerIn = cGd * (1 + kv);
    const cInTotal = cGs + cMillerIn;
    const fHMiller = 1 / (2 * Math.PI * rSigPrime * cInTotal);

    // 2. OCTC Method (all 3 caps: Cgs, Cgd, Cdb)
    const tauGs0 = rSigPrime * cGs;
    const tauGd0 = (rSigPrime * (1 + kv) + rLPrime) * cGd;
    const tauDb0 = rLPrime * cDb;
    const b1 = tauGs0 + tauGd0 + tauDb0;
    const fHOctc = 1 / (2 * Math.PI * b1);

    // 3. Exact 2-Pole + RHP Zero Transfer Function
    const b2 = rSigPrime * rLPrime * (cGs * cGd + cGs * cDb + cGd * cDb);
    const disc = Math.max(0, b1 * b1 - 4 * b2);
    const fP1Exact = (b1 - Math.sqrt(disc)) / (2 * b2) / (2 * Math.PI);
    const fP2Exact = (b1 + Math.sqrt(disc)) / (2 * b2) / (2 * Math.PI);
    const fZ = gm / (2 * Math.PI * cGd);

    const exactMagSq = (f: number) => {
      const w = 2 * Math.PI * f;
      const wz = 2 * Math.PI * fZ;
      const num = 1 + (w / wz) * (w / wz);
      const re = 1 - b2 * w * w;
      const im = b1 * w;
      return num / (re * re + im * im);
    };

    let lo = 1e2;
    let hi = 5e10;
    for (let i = 0; i < 60; i++) {
      const mid = Math.sqrt(lo * hi);
      if (exactMagSq(mid) > 0.5) lo = mid;
      else hi = mid;
    }
    const fHExact = Math.sqrt(lo * hi);
    const gbw = amMag * fHExact;

    // Bode Plot (10 kHz .. 1 GHz, log10 f from 4 to 9)
    const x0 = 54;
    const wPlot = 516;
    const yTop = 24;
    const yBot = 176;
    const dbToY = (db: number) => {
      const clamped = Math.max(-40, Math.min(0, db));
      return yTop + (-clamped / 40) * (yBot - yTop);
    };
    const freqToX = (hz: number) =>
      Math.max(
        x0 + 3,
        Math.min(x0 + wPlot - 3, x0 + ((Math.log10(Math.max(1e4, hz)) - 4) / 5) * wPlot)
      );

    const exactPts: string[] = [];
    const millerPts: string[] = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const f = Math.pow(10, 4 + frac * 5);
      const dbExact = 10 * Math.log10(Math.max(exactMagSq(f), 1e-6));
      const ratioM = f / Math.max(1, fHMiller);
      const dbMiller = -10 * Math.log10(1 + ratioM * ratioM);
      exactPts.push(`${i === 0 ? 'M' : 'L'} ${(x0 + frac * wPlot).toFixed(1)} ${dbToY(dbExact).toFixed(1)}`);
      millerPts.push(`${i === 0 ? 'M' : 'L'} ${(x0 + frac * wPlot).toFixed(1)} ${dbToY(dbMiller).toFixed(1)}`);
    }

    return {
      gmMs: gm * 1e3,
      rSigPrime,
      amMag,
      amDb,
      cMillerInPf: cMillerIn * 1e12,
      tauGsNs: tauGs0 * 1e9,
      tauGdNs: tauGd0 * 1e9,
      tauDbNs: tauDb0 * 1e9,
      fHMiller,
      fHOctc,
      fHExact,
      fP1Exact,
      fP2Exact,
      fZ,
      gbw,
      exactPath: exactPts.join(' '),
      millerPath: millerPts.join(' '),
      minus3Y: dbToY(-3),
      fHExactX: freqToX(fHExact),
      fP2X: freqToX(fP2Exact),
    };
  }, [rSigKohm, rGateMohm, idMa, vovV, cgsPf, cgdPf, cdbPf, rLPrimeKohm]);

  const fmtFreq = (hz: number) =>
    hz >= 1e9
      ? `${(hz / 1e9).toFixed(2)} GHz`
      : hz >= 1e6
      ? `${(hz / 1e6).toFixed(2)} MHz`
      : `${(hz / 1e3).toFixed(1)} kHz`;

  return (
    <div className="space-y-6">
      {/* ==================== HERO HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
            2.5 High-Frequency Response of the CS Amplifier
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            Analyzing upper cutoff <MathFormula formula="fH" /> of a Common-Source MOSFET amplifier using <strong>Miller’s Theorem</strong>, <strong>Open-Circuit Time Constants (OCTCs)</strong> across <MathFormula formula="Cgs, Cgd, Cdb" />, and the <strong>exact two-pole + RHP zero</strong> model.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Derive the high-frequency response of a Common-Source MOSFET amplifier including Cgs, Cgd, and Cdb. Compare the Miller approximation, OCTC method, and exact 2-pole transfer function, and highlight how it differs from a BJT CE amplifier.'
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
          <strong className="text-[#102a4c]">High-frequency CS operation (compared with CE):</strong> Like the BJT CE amplifier, the Common-Source MOSFET stage has a large <em>inverting</em> gain (<KatexExpr latex="A_v = -g_m R'_L" className="text-[12.5px]" />), so the gate-drain capacitance <KatexExpr latex="C_{gd}" className="text-[12.5px]" /> undergoes strong Miller multiplication just like <KatexExpr latex="C_\mu" className="text-[12.5px]" />. However, the CS stage has <em>no</em> <KatexExpr latex="r_\pi" className="text-[12.5px]" /> or <KatexExpr latex="r_x" className="text-[12.5px]" /> loading the input—meaning the full source resistance <KatexExpr latex="R'_{\mathrm{sig}} = R_{\mathrm{sig}} \parallel R_G" className="text-[12.5px]" /> drives <KatexExpr latex="C_{\mathrm{in}}" className="text-[12.5px]" />—and includes the drain-body capacitance <KatexExpr latex="C_{db}" className="text-[12.5px]" /> at the output.
        </p>
        <p className="text-xs text-slate-600">
          <strong className="text-[#102a4c]">Symbols:</strong>{' '}
          <KatexExpr latex="R'_{\mathrm{sig}} = R_{\mathrm{sig}} \parallel R_G" className="text-[12px]" /> (effective gate drive resistance),{' '}
          <KatexExpr latex="R'_L = R_D \parallel R_L \parallel r_o" className="text-[12px]" /> (effective drain load),{' '}
          <KatexExpr latex="C_{gs}, C_{gd}, C_{db}" className="text-[12px]" /> (gate-source, gate-drain, drain-body capacitances),{' '}
          <KatexExpr latex="C_{M,\mathrm{in}}, C_{M,\mathrm{out}}" className="text-[12px]" /> (Miller input &amp; output capacitances), and{' '}
          <KatexExpr latex="\omega_Z = g_m/C_{gd}" className="text-[12px]" /> (right-half-plane zero).
        </p>
      </div>

      {/* ==================== SECTION 1: CIRCUIT REDUCTION VIEWS ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              1. High-Frequency CS Amplifier &amp; Equivalent Models
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Switch between the full CS circuit, the exact hybrid-π equivalent, and the unilateral Miller-split circuit.
            </p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-300 rounded-lg"
            role="tablist"
            aria-label="Select CS MOSFET schematic view"
          >
            {[
              { id: 'full' as CsViewTab, label: '1. Full CS Stage' },
              { id: 'hybridpi' as CsViewTab, label: '2. Exact Hybrid-π' },
              { id: 'miller' as CsViewTab, label: '3. Miller Decoupled' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={csView === t.id}
                onClick={() => setCsView(t.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  csView === t.id
                    ? 'bg-[#102a4c] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <CsHighFreqCircuitSvg view={csView} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
            <div className="space-y-1.5 lg:pr-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-600" />
                NO <MathFormula formula="rπ" /> LOADING (<MathFormula formula="R'sig = Rsig ∥ RG" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Unlike BJT CE where <MathFormula formula="rπ" /> shunts <MathFormula formula="Rsig" />, the insulated MOSFET gate leaves the full <MathFormula formula="R'sig ≈ Rsig" /> driving <MathFormula formula="Cin" />—making large <MathFormula formula="Rsig" /> hurt CS bandwidth strongly!
              </p>
            </div>

            <div className="space-y-1.5 lg:px-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-rose-600" />
                MILLER EFFECT ACROSS <MathFormula formula="Cgd" />
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Gate-drain overlap <MathFormula formula="Cgd" /> sits across inverting gain <MathFormula formula="−gmR'L" />, creating Miller input load <MathFormula formula="CM,in = Cgd(1 + gmR'L)" /> added to <MathFormula formula="Cgs" />.
              </p>
            </div>

            <div className="space-y-1.5 lg:pl-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-amber-600" />
                OUTPUT SHUNT (<MathFormula formula="Cgd + Cdb" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Drain-body depletion capacitance <MathFormula formula="Cdb" /> sits across <MathFormula formula="R'L" />. When <MathFormula formula="Rsig" /> is tiny (<MathFormula formula="Rsig ≈ 50 Ω" />), <MathFormula formula="R'L(Cgd + Cdb)" /> can exceed the input pole!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: DERIVATION BOARD ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Step-by-Step CS High-Frequency Derivations
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Work through midband gain, Miller approximation, all three OCTC terms (<MathFormula formula="Cgs, Cgd, Cdb" />), and the exact 2-pole transfer function, or open the{' '}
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
                    LABORATORY EXERCISE · CS EXACT 2-POLE VS MILLER
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {CS_DERIV_STEPS.indexOf(derivTab) + 1} OF 4 · {derivTab === 'midband' ? 'MIDBAND GAIN AM' : derivTab === 'miller' ? 'MILLER APPROXIMATION' : derivTab === 'octc' ? 'OCTC (Cgs, Cgd, Cdb)' : 'EXACT 2-POLE + ZERO'}
                  </>
                )}
              </div>
              {derivTab !== 'lab' && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = CS_DERIV_STEPS.indexOf(derivTab);
                    setDerivTab(CS_DERIV_STEPS[(idx + 1) % CS_DERIV_STEPS.length]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {derivTab === 'exact' ? 'Replay 1 → 4' : `Next Step (${CS_DERIV_STEPS.indexOf(derivTab) + 2}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="CS high-frequency derivation tabs or Laboratory Exercise"
            >
              {[
                { id: 'midband' as Exclude<CsDerivTab, 'lab'>, label: '1. Midband Gain AM' },
                { id: 'miller' as Exclude<CsDerivTab, 'lab'>, label: '2. Miller Approximation' },
                { id: 'octc' as Exclude<CsDerivTab, 'lab'>, label: '3. OCTC (Cgs, Cgd, Cdb)' },
                { id: 'exact' as Exclude<CsDerivTab, 'lab'>, label: '4. Exact 2-Pole + Zero' },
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

            {derivTab === 'midband' && (
              <DerivationBoard
                heading="Midband Overall Gain AM of the CS Amplifier"
                subtitle="Objective: Determine the reference midband gain AM with coupling/bypass capacitors shorted and internal Cgs, Cgd, Cdb open."
                steps={[
                  {
                    label: 'Form the Thévenin equivalent at the gate node G',
                    equation: (
                      <KatexExpr
                        latex="v'_{\mathrm{sig}} = v_s\frac{R_G}{R_{\mathrm{sig}} + R_G}, \qquad R'_{\mathrm{sig}} = R_{\mathrm{sig}} \parallel R_G"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'No rπ or rx loading',
                    supportNote:
                      'Because the insulated MOSFET gate draws zero low-frequency current (ig = 0), vgs = v′sig directly without further attenuation.',
                  },
                  {
                    label: 'Find drain output voltage vo across effective load R′L = RD ∥ RL ∥ ro',
                    equation: (
                      <KatexExpr
                        latex="v_o = -g_m v_{gs} R'_L \implies K = \frac{v_o}{v_{gs}} = -g_m R'_L"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Inverting stage gain K',
                    supportNote: 'Typically RG is MΩ-scale and Rsig is kΩ-scale, so RG/(Rsig + RG) ≈ 1.',
                  },
                ]}
                finalLabel="Final CS Midband Gain"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="A_M = -\frac{R_G}{R_{\mathrm{sig}} + R_G}\cdot g_m R'_L \approx -g_m R'_L"
                      className="text-[14.5px] sm:text-[15.5px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Compared with a CE stage at the same bias current, a MOSFET has smaller <KatexExpr latex="g_m" className="text-[12.5px]" />, yielding lower voltage gain—but also a smaller Miller multiplier <KatexExpr latex="(1 + g_m R'_L)" className="text-[12.5px]" />.
                  </p>
                }
              />
            )}

            {derivTab === 'miller' && (
              <DerivationBoard
                heading="Miller Capacitances, Input/Output Poles & CS fH"
                subtitle="Objective: Decouple bridging Cgd into input and output Miller capacitances to separate the input pole fP,in and output pole fP,out."
                steps={[
                  {
                    label: 'Apply Miller theorem using K = vo/vgs = −gmR′L',
                    equation: (
                      <KatexExpr
                        latex="C_{M,\mathrm{in}} = C_{gd}(1 + g_m R'_L), \qquad C_{M,\mathrm{out}} = C_{gd}\!\left(1 + \frac{1}{g_m R'_L}\right) \approx C_{gd}"
                        className="text-[12.5px] sm:text-[13.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Same Miller law as BJT CE',
                    supportNote:
                      'Even a small overlap capacitance Cgd = 0.3 pF multiplies to 6.3 pF when gm·R′L = 20.',
                  },
                  {
                    label: 'Compute total effective input capacitance Cin and output capacitance Cout',
                    equation: (
                      <KatexExpr
                        latex="C_{\mathrm{in}} = C_{gs} + C_{gd}(1 + g_m R'_L), \qquad C_{\mathrm{out}} = C_{M,\mathrm{out}} + C_{db} \approx C_{gd} + C_{db}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Output includes Cdb',
                    supportNote: 'Unlike the discrete CE model, the MOSFET drain-body depletion capacitance Cdb adds directly to the output node.',
                  },
                  {
                    label: 'Locate the input and output pole frequencies separately',
                    equation: (
                      <KatexExpr
                        latex="f_{P,\mathrm{in}} = \frac{1}{2\pi R'_{\mathrm{sig}} C_{\mathrm{in}}}, \qquad f_{P,\mathrm{out}} = \frac{1}{2\pi R'_L (C_{gd} + C_{db})}"
                        className="text-[13.5px] sm:text-[14.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Small Rsig shifts dominance',
                    supportNote:
                      'When Rsig is very small (e.g., 50 Ω–500 Ω), fP,out can drop close to or below fP,in—making Miller alone overestimate fH.',
                  },
                ]}
                finalLabel="Miller Upper Cutoff Estimate"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="f_{H,\mathrm{Miller}} \approx \frac{1}{2\pi\,R'_{\mathrm{sig}}\,[C_{gs} + C_{gd}(1 + g_m R'_L)]}"
                      className="text-[13.5px] sm:text-[14.5px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Because <KatexExpr latex="R'_{\mathrm{sig}}" className="text-[12.5px]" /> is not shunted by <KatexExpr latex="r_\pi" className="text-[12.5px]" />, driving a CS amplifier from a high-impedance source strongly degrades its upper cutoff frequency.
                  </p>
                }
              />
            )}

            {derivTab === 'octc' && (
              <DerivationBoard
                heading="Open-Circuit Time Constants for Cgs, Cgd, and Cdb"
                subtitle="Objective: Include both input Miller delay and drain-node capacitance Cdb to estimate fH accurately across all Rsig values."
                steps={[
                  {
                    label: 'Time constant of gate-source capacitance Cgs (Cgd, Cdb open)',
                    equation: (
                      <KatexExpr
                        latex="R_{gs0} = R'_{\mathrm{sig}} = R_{\mathrm{sig}} \parallel R_G \implies \tau_{gs0} = R'_{\mathrm{sig}} C_{gs}"
                        className="text-[13.5px] sm:text-[14.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Purely resistive gate loop',
                    supportNote: 'With Cgd and Cdb open, Cgs looks back into R′sig = Rsig ∥ RG.',
                  },
                  {
                    label: 'Time constant of bridging gate-drain capacitance Cgd (Cgs, Cdb open)',
                    equation: (
                      <KatexExpr
                        latex="R_{gd0} = R'_{\mathrm{sig}}(1 + g_m R'_L) + R'_L \implies \tau_{gd0} = R_{gd0} C_{gd}"
                        className="text-[13.5px] sm:text-[14.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Captures input & output Cgd',
                    supportNote: 'Expanding Rgd0·Cgd automatically recovers both R′sig·Cgd(1 + gmR′L) and R′L·Cgd.',
                  },
                  {
                    label: 'Time constant of drain-body capacitance Cdb (Cgs, Cgd open)',
                    equation: (
                      <KatexExpr
                        latex="R_{db0} = R'_L \implies \tau_{db0} = R'_L C_{db}"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'External load capacitance CL',
                    supportNote: 'Any capacitive load CL connected to the drain simply adds to Cdb: R′L(Cdb + CL).',
                  },
                ]}
                finalLabel="Complete CS OCTC Bandwidth Formula"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="b_1 = R'_{\mathrm{sig}}[C_{gs} + C_{gd}(1 + g_m R'_L)] + R'_L(C_{gd} + C_{db}) \implies f_{H,\mathrm{OCTC}} = \frac{1}{2\pi b_1}"
                      className="text-[12.5px] sm:text-[13.5px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Unlike the Miller formula, <KatexExpr latex="f_{H,\mathrm{OCTC}}" className="text-[12.5px]" /> stays accurate even when <KatexExpr latex="R_{\mathrm{sig}}" className="text-[12.5px]" /> is small because it explicitly retains the drain-node delay <KatexExpr latex="R'_L(C_{gd} + C_{db})" className="text-[12.5px]" />.
                  </p>
                }
              />
            )}

            {derivTab === 'exact' && (
              <div className="rounded-xl bg-white border border-indigo-200 p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#102a4c]">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  Exact Two-Pole + RHP Zero CS Transfer Function
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                    <div className="font-bold text-slate-900">1. Exact CS Frequency Response</div>
                    <div className="text-center py-1 overflow-x-auto">
                      <KatexExpr latex="H(s) = A_M \cdot \frac{1 - s/\omega_Z}{1 + b_1 s + b_2 s^2}" className="text-[14px] font-semibold" />
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      Right-half-plane transmission zero sits at <KatexExpr latex="\omega_Z = g_m / C_{gd}" className="text-[12px]" /> because high-frequency signal current feeds directly forward through <KatexExpr latex="C_{gd}" className="text-[12px]" />.
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                    <div className="font-bold text-slate-900">2. Quadratic Term Including <KatexExpr latex="C_{db}" className="text-[12px]" /></div>
                    <div className="text-center py-1 overflow-x-auto">
                      <KatexExpr latex="b_2 = R'_{\mathrm{sig}} R'_L (C_{gs} C_{gd} + C_{gs} C_{db} + C_{gd} C_{db})" className="text-[12.5px] font-semibold" />
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      The <KatexExpr latex="C_{gd}^2" className="text-[12px]" /> term cancels identically. Dominant pole <KatexExpr latex="\omega_{P1} \approx 1/b_1" className="text-[12px]" /> and second pole <KatexExpr latex="\omega_{P2} \approx b_1/b_2" className="text-[12px]" /> agree closely with OCTC when poles are well separated.
                    </p>
                  </div>
                </div>
              </div>
            )}
            {derivTab === 'lab' && (
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: CS Amplifier Exact 2-Pole vs Miller Bandwidth Lab
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Vary <MathFormula formula="Rsig, ID, Vov, Cgs, Cgd, Cdb" /> and <MathFormula formula="R'L" /> to see when input Miller delay dominates vs when the drain node (<MathFormula formula="Cdb + Cgd" />) limits <MathFormula formula="fH" />.
                  </p>
                </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-slate-600 uppercase">
                Midband Gain <MathFormula formula="|AM|" className="normal-case text-slate-700" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-slate-900 tabular-nums">
                {labCalc.amMag.toFixed(1)} V/V
              </div>
              <div className="text-[11px] font-mono text-slate-500">
                {labCalc.amDb.toFixed(1)} dB · GBW = {fmtFreq(labCalc.gbw)}
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-emerald-900 uppercase">
                Exact −3 dB <MathFormula formula="fH" className="normal-case text-emerald-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-emerald-950 tabular-nums">
                {fmtFreq(labCalc.fHExact)}
              </div>
              <div className="text-[11px] font-mono text-emerald-700">
                Exact 2-pole + zero
              </div>
            </div>

            <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-indigo-900 uppercase">
                OCTC <MathFormula formula="fH(OCTC)" className="normal-case text-indigo-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-indigo-950 tabular-nums">
                {fmtFreq(labCalc.fHOctc)}
              </div>
              <div className="text-[11px] font-mono text-indigo-700">
                τgs={labCalc.tauGsNs.toFixed(1)} · τgd={labCalc.tauGdNs.toFixed(1)} · τdb={labCalc.tauDbNs.toFixed(1)} ns
              </div>
            </div>

            <div className="rounded-xl bg-sky-50/70 border border-sky-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-sky-900 uppercase">
                Miller <MathFormula formula="fH(Miller)" className="normal-case text-sky-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-sky-950 tabular-nums">
                {fmtFreq(labCalc.fHMiller)}
              </div>
              <div className="text-[11px] font-mono text-sky-700">
                <MathFormula formula="CM,in" className="text-sky-700" /> = {labCalc.cMillerInPf.toFixed(1)} pF
              </div>
            </div>

            <div className="col-span-2 lg:col-span-1 rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-amber-900 uppercase">
                Second Pole &amp; Zero
              </div>
              <div className="mt-0.5 text-sm font-bold font-mono text-amber-950 tabular-nums">
                <MathFormula formula="fP2" className="text-amber-950" /> = {fmtFreq(labCalc.fP2Exact)}
              </div>
              <div className="text-[11px] font-mono text-amber-800">
                <MathFormula formula="fZ" className="text-amber-800" /> = {fmtFreq(labCalc.fZ)}
              </div>
            </div>
          </div>

          {/* CS High-Frequency Bode Plot */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
                CS HIGH-FREQUENCY BODE RESPONSE (SOLID = EXACT 2-POLE · DASHED = MILLER)
              </span>
              <span className="font-mono text-emerald-700 font-semibold">
                <MathFormula formula="fP1" className="text-emerald-700" /> = {fmtFreq(labCalc.fP1Exact)} ·{' '}
                <MathFormula formula="fP2" className="text-amber-700" /> = {fmtFreq(labCalc.fP2Exact)}
              </span>
            </div>

            <svg
              viewBox="0 0 595 214"
              className="w-full max-h-[250px] h-auto block mx-auto"
              role="img"
              aria-label="Common-Source MOSFET high-frequency Bode plot comparing exact 2-pole response against Miller single-pole curve"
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

              <line x1="54" y1={labCalc.minus3Y} x2="570" y2={labCalc.minus3Y} stroke="#dc2626" strokeWidth="1.2" strokeDasharray="4 3" />
              <text x="566" y={labCalc.minus3Y - 4} textAnchor="end" fill="#dc2626" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                −3 dB Cutoff
              </text>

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

              <line x1={labCalc.fP2X} y1="24" x2={labCalc.fP2X} y2="176" stroke="#d97706" strokeWidth="1.3" strokeDasharray="3 3" />
              <text x={Math.min(542, labCalc.fP2X - 4)} y="168" textAnchor="end" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('fP2', 9.5)} = {fmtFreq(labCalc.fP2Exact)}
              </text>

              <path
                d={labCalc.millerPath}
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />
              <path
                d={labCalc.exactPath}
                fill="none"
                stroke="#059669"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />

              <line x1={labCalc.fHExactX} y1={labCalc.minus3Y} x2={labCalc.fHExactX} y2="176" stroke="#059669" strokeWidth="1.6" strokeDasharray="3 2" />
              <circle cx={labCalc.fHExactX} cy={labCalc.minus3Y} r="4.8" fill="#059669" />
              <text x={Math.min(460, labCalc.fHExactX + 8)} y="54" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('fH', 10)} = {fmtFreq(labCalc.fHExact)}
              </text>

              <text x="570" y="208" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                Frequency f (Logarithmic Scale) →
              </text>
            </svg>
          </div>

          {/* Sliders */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-200/60">
              <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                CS MOSFET &amp; CIRCUIT CONTROLS
              </div>
              <span className="text-[11px] font-mono text-slate-600">
                gm = 2·ID/Vov = {labCalc.gmMs.toFixed(1)} mA/V · R&apos;sig = {(labCalc.rSigPrime / 1000).toFixed(2)} kΩ
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t25-rsig">Source <MathFormula formula="Rsig" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rSigKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t25-rsig"
                  type="range"
                  min={0.1}
                  max={50.0}
                  step={0.5}
                  value={rSigKohm}
                  onChange={(e) => setRSigKohm(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t25-rg">Gate Bias <MathFormula formula="RG" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rGateMohm.toFixed(1)} MΩ</span>
                </div>
                <input
                  id="t25-rg"
                  type="range"
                  min={0.1}
                  max={5.0}
                  step={0.1}
                  value={rGateMohm}
                  onChange={(e) => setRGateMohm(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t25-id">Drain Bias <MathFormula formula="ID" /></label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">{idMa.toFixed(1)} mA</span>
                </div>
                <input
                  id="t25-id"
                  type="range"
                  min={0.2}
                  max={5.0}
                  step={0.1}
                  value={idMa}
                  onChange={(e) => setIdMa(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t25-vov">Overdrive <MathFormula formula="Vov" /></label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">{vovV.toFixed(2)} V</span>
                </div>
                <input
                  id="t25-vov"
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
                  <label htmlFor="t25-cgs">Gate-Source <MathFormula formula="Cgs" /></label>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{cgsPf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t25-cgs"
                  type="range"
                  min={0.2}
                  max={10.0}
                  step={0.2}
                  value={cgsPf}
                  onChange={(e) => setCgsPf(parseFloat(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t25-cgd">Gate-Drain <MathFormula formula="Cgd" /></label>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">{cgdPf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t25-cgd"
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
                  <label htmlFor="t25-cdb">Drain-Body <MathFormula formula="Cdb" /></label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">{cdbPf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t25-cdb"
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
                  <label htmlFor="t25-rl">Effective Load <MathFormula formula="R'L" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{rLPrimeKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t25-rl"
                  type="range"
                  min={0.5}
                  max={15.0}
                  step={0.5}
                  value={rLPrimeKohm}
                  onChange={(e) => setRLPrimeKohm(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-slate-900 text-slate-100 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono text-amber-300 font-semibold">
              <ArrowRight className="w-3.5 h-3.5" />
              Test This in Lab:
            </span>
            <span className="text-slate-200">
              Slide <MathFormula formula="Rsig" className="text-amber-300" /> down to <MathFormula formula="0.1 kΩ" className="text-amber-300" />—watch <MathFormula formula="τdb" className="text-amber-300" /> overtake <MathFormula formula="τgd" className="text-amber-300" /> so the dashed Miller estimate diverges from the exact 2-pole <MathFormula formula="fH" className="text-amber-300" />!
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
