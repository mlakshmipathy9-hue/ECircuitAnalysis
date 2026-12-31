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

interface Topic23HighFreqCeProps {
  onAskTutor: (prompt: string) => void;
}

type CeViewTab = 'full' | 'hybridpi' | 'miller';
type CeDerivTab = 'midband' | 'miller' | 'exact' | 'octc' | 'lab';
const CE_DERIV_STEPS: Exclude<CeDerivTab, 'lab'>[] = ['midband', 'miller', 'exact', 'octc'];

/* ============================================================================
 * 1. INTERACTIVE HIGH-FREQUENCY CE CIRCUIT VIEWS
 * ==========================================================================*/
const CeHighFreqCircuitSvg: React.FC<{ view: CeViewTab }> = ({ view }) => {
  if (view === 'full') {
    return (
      <svg
        viewBox="0 0 780 282"
        className="w-full h-auto block"
        role="img"
        aria-label="Full Common-Emitter BJT amplifier at high frequency with external capacitors shorted and internal Cpi, Cmu active"
      >
        {/* +VCC & GND Rails */}
        <line x1="210" y1="26" x2="540" y2="26" stroke="#b91c1c" strokeWidth="2.4" />
        <text x="550" y="30" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('+VCC (AC GND)', 12)}
        </text>
        <line x1="26" y1="254" x2="740" y2="254" stroke="#334155" strokeWidth="2.4" />
        <text x="746" y="258" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          GND
        </text>

        {/* vs + Rsig + CC1 SHORTED */}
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

        {/* CC1 as SHORT */}
        <line x1="138" y1="112" x2="262" y2="112" stroke="#0284c7" strokeWidth="2.6" />
        <rect x="166" y="96" width="54" height="30" rx="6" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="193" y="88" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1 = SHORT', 9.5)}
        </text>

        {/* R1 || R2 Bias Network */}
        <line x1="262" y1="26" x2="262" y2="48" stroke="#1e293b" strokeWidth="1.8" />
        <rect x="252" y="48" width="20" height="40" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="262" y1="88" x2="262" y2="152" stroke="#1e293b" strokeWidth="1.8" />
        <circle cx="262" cy="112" r="3.6" fill="#0f172a" />
        <rect x="252" y="152" width="20" height="40" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="262" y1="192" x2="262" y2="254" stroke="#1e293b" strokeWidth="1.8" />
        <text x="244" y="72" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R1', 11)}
        </text>
        <text x="244" y="176" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2', 11)}
        </text>

        {/* BJT Q1 + RC */}
        <line x1="262" y1="112" x2="352" y2="112" stroke="#1e293b" strokeWidth="2" />
        <line x1="392" y1="26" x2="392" y2="48" stroke="#1e293b" strokeWidth="2" />
        <rect x="382" y="48" width="20" height="40" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <text x="410" y="72" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC', 11.5)}
        </text>
        <line x1="392" y1="88" x2="392" y2="108" stroke="#1e293b" strokeWidth="2" />

        <circle cx="372" cy="124" r="24" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <line x1="362" y1="109" x2="362" y2="139" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="348" y1="112" x2="362" y2="118" stroke="#1e293b" strokeWidth="2" />
        <line x1="362" y1="116" x2="392" y2="104" stroke="#1e293b" strokeWidth="2" />
        <line x1="362" y1="132" x2="392" y2="144" stroke="#1e293b" strokeWidth="2" />
        <polygon points="384,137 391,144 381,144" fill="#0f172a" />

        {/* Internal Cpi & Cmu Callout Badges inside/near Q1 */}
        <rect x="292" y="132" width="52" height="20" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.3" />
        <text x="318" y="145" textAnchor="middle" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cπ', 10)} (BE)
        </text>
        <rect x="342" y="56" width="54" height="20" rx="4" fill="#ffe4e6" stroke="#e11d48" strokeWidth="1.3" />
        <text x="369" y="69" textAnchor="middle" fill="#be123c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cµ', 10)} (CB)
        </text>

        {/* RE + CE SHORTED */}
        <line x1="392" y1="144" x2="392" y2="178" stroke="#1e293b" strokeWidth="1.8" />
        <rect x="382" y="178" width="20" height="40" rx="3" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" strokeDasharray="3 3" />
        <line x1="392" y1="218" x2="392" y2="254" stroke="#1e293b" strokeWidth="1.8" />
        <text x="374" y="202" textAnchor="end" fill="#64748b" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 10.5)}
        </text>
        <line x1="392" y1="160" x2="454" y2="160" stroke="#0284c7" strokeWidth="2.4" />
        <line x1="454" y1="160" x2="454" y2="254" stroke="#0284c7" strokeWidth="2.4" />
        <rect x="424" y="186" width="66" height="24" rx="5" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="457" y="202" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CE = SHORT', 9.5)}
        </text>

        {/* CC2 SHORTED -> RL -> vo */}
        <circle cx="392" cy="96" r="3.6" fill="#059669" />
        <line x1="392" y1="96" x2="690" y2="96" stroke="#059669" strokeWidth="2.4" />
        <rect x="514" y="80" width="68" height="30" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="548" y="72" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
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
        aria-label="Exact high-frequency hybrid-pi small-signal equivalent circuit of the CE amplifier with Thevenin input"
      >
        <line x1="26" y1="226" x2="744" y2="226" stroke="#1e293b" strokeWidth="2.4" />
        <text x="385" y="248" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          EMITTER / SIGNAL AC GROUND
        </text>

        {/* v'sig + R'sig = (Rsig || RB) + rx */}
        <circle cx="66" cy="158" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
        <path d="M 57 158 Q 61.5 151 66 158 T 75 158" fill="none" stroke="#4f46e5" strokeWidth="1.7" />
        <line x1="66" y1="173" x2="66" y2="226" stroke="#334155" strokeWidth="2" />
        <line x1="66" y1="143" x2="66" y2="96" stroke="#4f46e5" strokeWidth="2" />
        <text x="66" y="84" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("v'sig", 11.5)}
        </text>

        <line x1="66" y1="96" x2="108" y2="96" stroke="#1e293b" strokeWidth="2" />
        <rect x="108" y="85" width="76" height="22" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
        <text x="146" y="75" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'sig = (Rsig∥RB)+rx", 10.5)}
        </text>
        <line x1="184" y1="96" x2="412" y2="96" stroke="#1e293b" strokeWidth="2.2" />

        {/* Node B' */}
        <circle cx="242" cy="96" r="4" fill="#4f46e5" />
        <text x="242" y="82" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          B&apos;
        </text>

        {/* rpi */}
        <line x1="242" y1="96" x2="242" y2="132" stroke="#1e293b" strokeWidth="1.8" />
        <rect x="232" y="132" width="20" height="44" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="242" y1="176" x2="242" y2="226" stroke="#1e293b" strokeWidth="1.8" />
        <text x="224" y="158" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('rπ', 11.5)}
        </text>

        {/* Cpi */}
        <circle cx="320" cy="96" r="3.6" fill="#0284c7" />
        <line x1="320" y1="96" x2="320" y2="140" stroke="#0284c7" strokeWidth="2.2" />
        <line x1="304" y1="140" x2="336" y2="140" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="304" y1="150" x2="336" y2="150" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="320" y1="150" x2="320" y2="226" stroke="#0284c7" strokeWidth="2.2" />
        <text x="296" y="150" textAnchor="end" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cπ', 12)}
        </text>
        <text x="342" y="148" fill="#0284c7" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vπ', 11)}
        </text>

        {/* Cmu bridging B' to C */}
        <circle cx="378" cy="96" r="3.6" fill="#e11d48" />
        <line x1="378" y1="96" x2="378" y2="48" stroke="#e11d48" strokeWidth="2.2" />
        <line x1="378" y1="48" x2="454" y2="48" stroke="#e11d48" strokeWidth="2.2" />
        <line x1="454" y1="34" x2="454" y2="62" stroke="#e11d48" strokeWidth="3.4" />
        <line x1="466" y1="34" x2="466" y2="62" stroke="#e11d48" strokeWidth="3.4" />
        <line x1="466" y1="48" x2="544" y2="48" stroke="#e11d48" strokeWidth="2.2" />
        <line x1="544" y1="48" x2="544" y2="96" stroke="#e11d48" strokeWidth="2.2" />
        <text x="460" y="25" textAnchor="middle" fill="#be123c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cµ', 12)} (Bridging B&apos; to C)
        </text>

        {/* Output node C: gm*vpi and R'L */}
        <line x1="490" y1="96" x2="690" y2="96" stroke="#1e293b" strokeWidth="2.2" />
        <circle cx="512" cy="96" r="3.6" fill="#1e293b" />
        <line x1="512" y1="96" x2="512" y2="128" stroke="#1e293b" strokeWidth="2" />
        <polygon points="512,128 538,154 512,180 486,154" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
        <line x1="512" y1="142" x2="512" y2="168" stroke="#4f46e5" strokeWidth="1.8" />
        <polygon points="507,162 517,162 512,171" fill="#4f46e5" />
        <line x1="512" y1="180" x2="512" y2="226" stroke="#1e293b" strokeWidth="2" />
        <text x="478" y="158" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm·vπ', 11.5)}
        </text>

        {/* R'L = ro || RC || RL */}
        <circle cx="620" cy="96" r="3.6" fill="#059669" />
        <line x1="620" y1="96" x2="620" y2="132" stroke="#059669" strokeWidth="2" />
        <rect x="610" y="132" width="20" height="44" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
        <line x1="620" y1="176" x2="620" y2="226" stroke="#059669" strokeWidth="2" />
        <text x="640" y="158" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'L = RC ∥ RL ∥ ro", 11)}
        </text>

        <circle cx="690" cy="96" r="4.5" fill="#059669" />
        <text x="702" y="100" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 13)}
        </text>
      </svg>
    );
  }

  // Miller-Decoupled Equivalent
  return (
    <svg
      viewBox="0 0 780 245"
      className="w-full h-auto block"
      role="img"
      aria-label="Miller-decoupled high-frequency CE amplifier splitting input Cin = Cpi + CM,in from output R'L || Cmu"
    >
      <line x1="26" y1="210" x2="744" y2="210" stroke="#1e293b" strokeWidth="2.4" />
      <text x="385" y="232" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        EMITTER / SIGNAL AC GROUND (UNILATERAL INPUT &amp; OUTPUT)
      </text>

      {/* Left: Input RC Low-Pass */}
      <circle cx="68" cy="144" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <path d="M 59 144 Q 63.5 137 68 144 T 77 144" fill="none" stroke="#4f46e5" strokeWidth="1.7" />
      <line x1="68" y1="159" x2="68" y2="210" stroke="#334155" strokeWidth="2" />
      <line x1="68" y1="129" x2="68" y2="86" stroke="#4f46e5" strokeWidth="2" />
      <line x1="68" y1="86" x2="112" y2="86" stroke="#1e293b" strokeWidth="2" />
      <rect x="112" y="75" width="60" height="22" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
      <text x="142" y="66" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("R'sig", 11)}
      </text>
      <line x1="172" y1="86" x2="346" y2="86" stroke="#1e293b" strokeWidth="2.2" />

      <circle cx="220" cy="86" r="3.6" fill="#1e293b" />
      <line x1="220" y1="86" x2="220" y2="122" stroke="#1e293b" strokeWidth="1.8" />
      <rect x="210" y="122" width="20" height="42" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
      <line x1="220" y1="164" x2="220" y2="210" stroke="#1e293b" strokeWidth="1.8" />
      <text x="202" y="147" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('rπ', 11.5)}
      </text>

      <circle cx="304" cy="86" r="3.6" fill="#e11d48" />
      <line x1="304" y1="86" x2="304" y2="126" stroke="#e11d48" strokeWidth="2.4" />
      <line x1="288" y1="126" x2="320" y2="126" stroke="#e11d48" strokeWidth="3.4" />
      <line x1="288" y1="136" x2="320" y2="136" stroke="#e11d48" strokeWidth="3.4" />
      <line x1="304" y1="136" x2="304" y2="210" stroke="#e11d48" strokeWidth="2.4" />
      <text x="328" y="126" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("Cin = Cπ + Cµ(1+gmR'L)", 11)}
      </text>
      <text x="292" y="54" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("Dominant Pole: Rin0 = R'sig ∥ rπ", 10.5)}
      </text>

      {/* Dashed isolation separator */}
      <line x1="428" y1="26" x2="428" y2="210" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5 4" />

      {/* Right: Output Pole */}
      <line x1="484" y1="86" x2="696" y2="86" stroke="#059669" strokeWidth="2.2" />
      <circle cx="484" cy="86" r="3.6" fill="#1e293b" />
      <line x1="484" y1="86" x2="484" y2="118" stroke="#1e293b" strokeWidth="2" />
      <polygon points="484,118 508,142 484,166 460,142" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <line x1="484" y1="130" x2="484" y2="154" stroke="#4f46e5" strokeWidth="1.8" />
      <polygon points="479,148 489,148 484,157" fill="#4f46e5" />
      <line x1="484" y1="166" x2="484" y2="210" stroke="#1e293b" strokeWidth="2" />
      <text x="454" y="146" textAnchor="end" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('gm·vπ', 11)}
      </text>

      <circle cx="580" cy="86" r="3.6" fill="#059669" />
      <line x1="580" y1="86" x2="580" y2="122" stroke="#059669" strokeWidth="2" />
      <rect x="570" y="122" width="20" height="42" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
      <line x1="580" y1="164" x2="580" y2="210" stroke="#059669" strokeWidth="2" />
      <text x="562" y="147" textAnchor="end" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("R'L", 11)}
      </text>

      <circle cx="648" cy="86" r="3.6" fill="#059669" />
      <line x1="648" y1="86" x2="648" y2="126" stroke="#059669" strokeWidth="2" />
      <line x1="634" y1="126" x2="662" y2="126" stroke="#059669" strokeWidth="3.2" />
      <line x1="634" y1="136" x2="662" y2="136" stroke="#059669" strokeWidth="3.2" />
      <line x1="648" y1="136" x2="648" y2="210" stroke="#059669" strokeWidth="2" />
      <text x="668" y="135" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('CM,out ≈ Cµ', 11)}
      </text>

      <circle cx="696" cy="86" r="4.5" fill="#059669" />
      <text x="708" y="90" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 13)}
      </text>
    </svg>
  );
};

export const Topic23HighFreqCe: React.FC<Topic23HighFreqCeProps> = ({
  onAskTutor,
}) => {
  const [ceView, setCeView] = useState<CeViewTab>('hybridpi');
  const [derivTab, setDerivTab] = useState<CeDerivTab>('midband');

  // Interactive High-Frequency CE Lab Controls
  const [rSigOhm, setRSigOhm] = useState<number>(500);
  const [rBiasKohm, setRBiasKohm] = useState<number>(20);
  const [rxOhm, setRxOhm] = useState<number>(40);
  const [icMa, setIcMa] = useState<number>(1.5);
  const [beta0, setBeta0] = useState<number>(100);
  const [cPiPf, setCPiPf] = useState<number>(4.0);
  const [cMuPf, setCMuPf] = useState<number>(1.0);
  const [rLPrimeKohm, setRLPrimeKohm] = useState<number>(3.0);

  const labCalc = useMemo(() => {
    const vt = 0.026;
    const gm = (icMa * 1e-3) / vt; // A/V
    const rPi = beta0 / gm; // Ohm
    const rBias = rBiasKohm * 1e3;
    const rLPrime = rLPrimeKohm * 1e3;

    // Input Thevenin seen by B'
    const rSigParRb = (rSigOhm * rBias) / (rSigOhm + rBias);
    const rSigPrime = rSigParRb + rxOhm;
    const rIn0 = (rSigPrime * rPi) / (rSigPrime + rPi);

    // Midband overall gain |AM| = [RB/(Rsig+RB)] * [rPi/(R'sig + rPi)] * gm * R'L
    const biasDivider = rBias / (rSigOhm + rBias);
    const baseDivider = rPi / (rSigPrime + rPi);
    const kv = gm * rLPrime;
    const amMag = biasDivider * baseDivider * kv;
    const amDb = 20 * Math.log10(Math.max(amMag, 1e-6));

    // Capacitances in Farads
    const cPi = cPiPf * 1e-12;
    const cMu = cMuPf * 1e-12;

    // 1. Miller Approximation
    const cMillerIn = cMu * (1 + kv);
    const cInTotal = cPi + cMillerIn;
    const tauMiller = rIn0 * cInTotal;
    const fHMiller = 1 / (2 * Math.PI * tauMiller);

    // 2. OCTC Method (exact b1 = R_in0*Cpi + [R_in0*(1+gm*R'L) + R'L]*Cmu)
    const tauPi0 = rIn0 * cPi;
    const rMu0 = rIn0 * (1 + kv) + rLPrime;
    const tauMu0 = rMu0 * cMu;
    const b1 = tauPi0 + tauMu0;
    const fHOctc = 1 / (2 * Math.PI * b1);

    // 3. Exact 2-pole + RHP zero quadratic: D(s) = 1 + b1*s + b2*s^2
    const b2 = rIn0 * rLPrime * cPi * cMu;
    const disc = Math.max(0, b1 * b1 - 4 * b2);
    const s1 = (b1 - Math.sqrt(disc)) / (2 * b2); // rad/s of dominant pole p1
    const s2 = (b1 + Math.sqrt(disc)) / (2 * b2); // rad/s of second pole p2
    const fP1Exact = s1 / (2 * Math.PI);
    const fP2Exact = s2 / (2 * Math.PI);
    const fZ = gm / (2 * Math.PI * cMu);

    // Normalized exact |H(j2pi*f)|^2
    const exactMagSq = (f: number) => {
      const w = 2 * Math.PI * f;
      const wz = 2 * Math.PI * fZ;
      const num = 1 + (w / wz) * (w / wz);
      const re = 1 - b2 * w * w;
      const im = b1 * w;
      return num / (re * re + im * im);
    };

    // Solve exact -3 dB cutoff fHExact by bisection
    let lo = 1e3;
    let hi = 1e11;
    for (let i = 0; i < 60; i++) {
      const mid = Math.sqrt(lo * hi);
      if (exactMagSq(mid) > 0.5) lo = mid;
      else hi = mid;
    }
    const fHExact = Math.sqrt(lo * hi);
    const octcErrorPct = ((fHExact - fHOctc) / Math.max(1, fHExact)) * 100;

    // Bode SVG path (100 kHz to 1 GHz, log10 f from 5 to 9)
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
        Math.min(x0 + wPlot - 3, x0 + ((Math.log10(Math.max(1e5, hz)) - 5) / 4) * wPlot)
      );

    const exactPts: string[] = [];
    const millerPts: string[] = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const f = Math.pow(10, 5 + frac * 4);
      const dbExact = 10 * Math.log10(Math.max(exactMagSq(f), 1e-6));
      const ratioM = f / Math.max(1, fHMiller);
      const dbMiller = -10 * Math.log10(1 + ratioM * ratioM);
      exactPts.push(`${i === 0 ? 'M' : 'L'} ${(x0 + frac * wPlot).toFixed(1)} ${dbToY(dbExact).toFixed(1)}`);
      millerPts.push(`${i === 0 ? 'M' : 'L'} ${(x0 + frac * wPlot).toFixed(1)} ${dbToY(dbMiller).toFixed(1)}`);
    }

    return {
      gmMs: gm * 1e3,
      rPi,
      rIn0,
      amMag,
      amDb,
      kv,
      cMillerInPf: cMillerIn * 1e12,
      fHMiller,
      fHOctc,
      fHExact,
      fP1Exact,
      fP2Exact,
      fZ,
      octcErrorPct,
      exactPath: exactPts.join(' '),
      millerPath: millerPts.join(' '),
      minus3Y: dbToY(-3),
      fHExactX: freqToX(fHExact),
      fP2X: freqToX(fP2Exact),
    };
  }, [rSigOhm, rBiasKohm, rxOhm, icMa, beta0, cPiPf, cMuPf, rLPrimeKohm]);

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
            2.3 High-Frequency Response of the CE Amplifier
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            Deriving the upper cutoff frequency <MathFormula formula="fH" /> of a Common-Emitter BJT stage using the <strong>Miller approximation</strong>, the <strong>Open-Circuit Time-Constant (OCTC)</strong> method, and the <strong>exact two-pole transfer function</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Derive the high-frequency response of a Common-Emitter BJT amplifier: compare the Miller approximation, the OCTC method, and the exact 2-pole + RHP zero transfer function, and explain why fP1 usually dominates fH.'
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
          <strong className="text-[#102a4c]">High-frequency CE operation:</strong> Above midband, all external coupling and bypass capacitors act as AC shorts, leaving the internal BJT capacitances <KatexExpr latex="C_\pi" className="text-[12.5px]" /> and <KatexExpr latex="C_\mu" className="text-[12.5px]" /> active. Because the Common-Emitter stage has a large <em>inverting</em> voltage gain (<KatexExpr latex="A_v = -g_m R'_L" className="text-[12.5px]" />), the feedback capacitance <KatexExpr latex="C_\mu" className="text-[12.5px]" /> is strongly magnified at the input by the Miller effect, making the input pole dominate the upper cutoff frequency <KatexExpr latex="f_H" className="text-[12.5px]" />.
        </p>
        <p className="text-xs text-slate-600">
          <strong className="text-[#102a4c]">Symbols:</strong>{' '}
          <KatexExpr latex="R'_{\mathrm{sig}} = (R_{\mathrm{sig}} \parallel R_B) + r_x" className="text-[12px]" /> (effective source resistance at <KatexExpr latex="B'" className="text-[11.5px]" />),{' '}
          <KatexExpr latex="R_{\mathrm{in}0} = R'_{\mathrm{sig}} \parallel r_\pi" className="text-[12px]" /> (resistance across <KatexExpr latex="C_\pi" className="text-[11.5px]" />),{' '}
          <KatexExpr latex="R'_L = R_C \parallel R_L \parallel r_o" className="text-[12px]" /> (effective collector load),{' '}
          <KatexExpr latex="C_{M,\mathrm{in}}, C_{M,\mathrm{out}}" className="text-[12px]" /> (Miller input &amp; output capacitances),{' '}
          <KatexExpr latex="f_{P,\mathrm{in}}, f_{P,\mathrm{out}}" className="text-[12px]" /> (input &amp; output poles), and{' '}
          <KatexExpr latex="f_Z" className="text-[12px]" /> (right-half-plane zero).
        </p>
      </div>

      {/* ==================== SECTION 1: CIRCUIT REDUCTION VIEWS ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              1. High-Frequency CE Equivalent Circuit &amp; Miller Simplification
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Follow the reduction from the full biased CE stage to the Thévenin hybrid-π model and the unilateral Miller equivalent.
            </p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-300 rounded-lg"
            role="tablist"
            aria-label="Select high-frequency CE schematic view"
          >
            {[
              { id: 'full' as CeViewTab, label: '1. Full CE Stage' },
              { id: 'hybridpi' as CeViewTab, label: '2. Exact Hybrid-π' },
              { id: 'miller' as CeViewTab, label: '3. Miller Decoupled' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={ceView === t.id}
                onClick={() => setCeView(t.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  ceView === t.id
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
              <CeHighFreqCircuitSvg view={ceView} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
            <div className="space-y-1.5 lg:pr-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                INPUT THÉVENIN (<MathFormula formula="R'sig, Rin0" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Collapse <MathFormula formula="vs, Rsig, RB" /> and base spreading <MathFormula formula="rx" /> into <MathFormula formula="R'sig = (Rsig ∥ RB) + rx" />, giving <MathFormula formula="Rin0 = R'sig ∥ rπ" /> at node <MathFormula formula="B'" />.
              </p>
            </div>

            <div className="space-y-1.5 lg:px-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-rose-600" />
                DOMINANT MILLER CAPACITANCE
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Collector feedback <MathFormula formula="Cµ" /> sees stage gain <MathFormula formula="−gmR'L" />, creating input Miller load <MathFormula formula="CM,in = Cµ(1 + gmR'L)" /> that swamps <MathFormula formula="Cπ" />.
              </p>
            </div>

            <div className="space-y-1.5 lg:pl-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-emerald-600" />
                SECOND POLE &amp; RHP ZERO
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                At much higher frequencies (<MathFormula formula="fP2, fZ ≫ fP1" />), feedforward current through <MathFormula formula="Cµ" /> creates a RHP zero at <MathFormula formula="ωZ = gm/Cµ" /> and a second pole <MathFormula formula="ωP2" />.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: DERIVATION BOARD ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Three Analytical Methods for CE High-Frequency Cutoff <MathFormula formula="fH" />
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step through midband gain, the quick Miller estimate, the exact two-pole transfer function, and OCTC verification, or switch to the{' '}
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
                    LABORATORY EXERCISE · MILLER VS OCTC VS EXACT 2-POLE CE BANDWIDTH
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {CE_DERIV_STEPS.indexOf(derivTab) + 1} OF 4 · {derivTab === 'midband' ? 'MIDBAND GAIN AM' : derivTab === 'miller' ? 'MILLER APPROXIMATION' : derivTab === 'exact' ? 'EXACT 2-POLE + ZERO' : 'OCTC VERIFICATION'}
                  </>
                )}
              </div>
              {derivTab !== 'lab' && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = CE_DERIV_STEPS.indexOf(derivTab);
                    setDerivTab(CE_DERIV_STEPS[(idx + 1) % CE_DERIV_STEPS.length]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {derivTab === 'octc' ? 'Replay 1 → 4' : `Next Step (${CE_DERIV_STEPS.indexOf(derivTab) + 2}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="CE high-frequency derivation tabs or open Laboratory Exercise"
            >
              {[
                { id: 'midband' as Exclude<CeDerivTab, 'lab'>, label: '1. Midband Gain AM' },
                { id: 'miller' as Exclude<CeDerivTab, 'lab'>, label: '2. Miller Approximation' },
                { id: 'exact' as Exclude<CeDerivTab, 'lab'>, label: '3. Exact 2-Pole + Zero' },
                { id: 'octc' as Exclude<CeDerivTab, 'lab'>, label: '4. OCTC Verification' },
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
                heading="Midband Overall Voltage Gain AM"
                subtitle="Objective: Establish the reference midband gain AM with coupling/bypass capacitors shorted and internal Cπ, Cµ open."
                steps={[
                  {
                    label: 'Form the Thévenin equivalent at the internal base node B′',
                    equation: (
                      <KatexExpr
                        latex="v'_{\mathrm{sig}} = v_s\frac{R_B}{R_{\mathrm{sig}} + R_B}, \qquad R'_{\mathrm{sig}} = (R_{\mathrm{sig}} \parallel R_B) + r_x"
                        className="text-[13.5px] sm:text-[14.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Position of rx',
                    supportNote:
                      'Base-spreading resistance rx lies between external base B and active node B′, so it adds in series with (Rsig ∥ RB).',
                  },
                  {
                    label: 'Apply voltage division from v′sig across R′sig and rπ to find vπ',
                    equation: (
                      <KatexExpr
                        latex="\frac{v_\pi}{v'_{\mathrm{sig}}} = \frac{r_\pi}{R'_{\mathrm{sig}} + r_\pi}, \qquad R_{\mathrm{in}0} = R'_{\mathrm{sig}} \parallel r_\pi"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Input pole resistance Rin0',
                    supportNote: 'Zeroing v′sig places R′sig and rπ in parallel across the input capacitance at node B′.',
                  },
                  {
                    label: 'Compute the collector output voltage across R′L = RC ∥ RL ∥ ro',
                    equation: (
                      <KatexExpr
                        latex="v_o = -g_m v_\pi R'_L \implies K = \frac{v_o}{v_\pi} = -g_m R'_L"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Internal inverting gain K',
                    supportNote: 'Because Cµ bridges B′ to C, this internal gain K = −gm·R′L sets the Miller multiplication factor.',
                  },
                ]}
                finalLabel="Final Overall Midband Gain"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="A_M = \frac{v_o}{v_s} = -\frac{R_B}{R_{\mathrm{sig}} + R_B}\cdot\frac{r_\pi}{R'_{\mathrm{sig}} + r_\pi}\cdot g_m R'_L"
                      className="text-[14px] sm:text-[15px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> The negative sign confirms the 180° phase inversion between base and collector. This large inverting gain is what drives the Miller effect in the next step.
                  </p>
                }
              />
            )}

            {derivTab === 'miller' && (
              <DerivationBoard
                heading="Method 1: Miller Capacitances, Input/Output Poles & fH"
                subtitle="Objective: Decouple Cµ into equivalent input and output shunt capacitances to locate the input pole fP,in and output pole fP,out."
                steps={[
                  {
                    label: 'Apply Miller theorem using the internal inverting gain K = vo/vπ ≈ −gmR′L',
                    equation: (
                      <KatexExpr
                        latex="C_{M,\mathrm{in}} = C_\mu(1 - K) = C_\mu(1 + g_m R'_L), \qquad C_{M,\mathrm{out}} = C_\mu\!\left(1 - \frac{1}{K}\right) = C_\mu\!\left(1 + \frac{1}{g_m R'_L}\right) \approx C_\mu"
                        className="text-[12px] sm:text-[13px] font-semibold"
                      />
                    ),
                    supportTitle: 'Why K = vo/vπ (not vo/vs)',
                    supportNote:
                      'Cµ connects between internal node B′ (voltage vπ) and collector C (voltage vo), so its multiplier uses the gain directly across its terminals.',
                  },
                  {
                    label: 'Compute total effective input and output capacitances',
                    equation: (
                      <KatexExpr
                        latex="C_{\mathrm{in}} = C_\pi + C_{M,\mathrm{in}} = C_\pi + C_\mu(1 + g_m R'_L), \qquad C_{\mathrm{out}} = C_{M,\mathrm{out}} \approx C_\mu"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Miller magnification',
                    supportNote: 'When gm·R′L = 100 and Cµ = 1 pF, CM,in = 101 pF—completely dwarfing Cπ.',
                  },
                  {
                    label: 'Calculate the input pole frequency fP,in and output pole frequency fP,out',
                    equation: (
                      <KatexExpr
                        latex="f_{P,\mathrm{in}} = \frac{1}{2\pi R_{\mathrm{in}0} C_{\mathrm{in}}}, \qquad f_{P,\mathrm{out}} = \frac{1}{2\pi R'_L C_{\mathrm{out}}} \approx \frac{1}{2\pi R'_L C_\mu}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Input pole dominates',
                    supportNote: 'Because Cin is heavily magnified by (1 + gm·R′L), fP,in is almost always much lower than fP,out and sets the upper cutoff frequency fH.',
                  },
                ]}
                finalLabel="Miller Upper Cutoff Frequency"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="f_H \approx f_{P,\mathrm{in}} = \frac{1}{2\pi\,(R'_{\mathrm{sig}}\parallel r_\pi)\,[C_\pi + C_\mu(1 + g_m R'_L)]}"
                      className="text-[13.5px] sm:text-[14.5px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Reducing either <KatexExpr latex="R'_{\mathrm{sig}}" className="text-[12.5px]" />, <KatexExpr latex="C_\mu" className="text-[12.5px]" />, or voltage gain <KatexExpr latex="g_m R'_L" className="text-[12.5px]" /> directly increases <KatexExpr latex="f_H" className="text-[12.5px]" />. Miller slightly overestimates <KatexExpr latex="f_H" className="text-[12.5px]" /> whenever <KatexExpr latex="R'_L C_\mu" className="text-[12.5px]" /> is comparable to the input time constant.
                  </p>
                }
              />
            )}

            {derivTab === 'exact' && (
              <DerivationBoard
                heading="Method 2: Exact Nodal KCL Transfer Function (2 Poles + 1 RHP Zero)"
                subtitle="Objective: Solve KCL at nodes B′ and C simultaneously without decoupling Cµ to reveal pole splitting and the RHP zero."
                steps={[
                  {
                    label: 'Write the exact high-frequency transfer ratio H(s) = Vo(s) / Vs(s)',
                    equation: (
                      <KatexExpr
                        latex="H(s) = A_M \cdot \frac{1 - s/\omega_Z}{1 + b_1 s + b_2 s^2}, \qquad \omega_Z = \frac{g_m}{C_\mu}"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Right-half-plane (RHP) zero',
                    supportNote: 'At very high frequency, feedforward current through Cµ opposes the inverting current gm·vπ, placing a zero on the positive real s-axis at ωZ = +gm/Cµ.',
                  },
                  {
                    label: 'Collect the exact denominator coefficients b1 and b2',
                    equation: (
                      <KatexExpr
                        latex="b_1 = R_{\mathrm{in}0}[C_\pi + C_\mu(1 + g_m R'_L)] + R'_L C_\mu, \qquad b_2 = R_{\mathrm{in}0} R'_L C_\pi C_\mu"
                        className="text-[12.5px] sm:text-[13.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Exact cancellation of Cµ²',
                    supportNote: 'When expanding the determinant of the 2×2 nodal admittance matrix, the s²·Cµ² terms cancel identically, leaving only Cπ·Cµ.',
                  },
                  {
                    label: 'Factor using dominant-pole separation (ωP2 ≫ ωP1) and divide b1 / b2 term by term',
                    equation: (
                      <KatexExpr
                        latex="\omega_{P1} \approx \frac{1}{b_1}, \qquad \omega_{P2} \approx \frac{b_1}{b_2} = \frac{g_m}{C_\pi} + \frac{1}{R'_L}\!\left(\frac{1}{C_\mu} + \frac{1}{C_\pi}\right) + \frac{1}{R_{\mathrm{in}0} C_\pi} \approx \frac{g_m}{C_\pi}"
                        className="text-[12px] sm:text-[13px] font-semibold"
                      />
                    ),
                    supportTitle: 'Pole splitting effect',
                    supportNote: 'Coupling through Cµ pulls ωP1 down sharply (Miller effect) while pushing ωP2 upward near the device transition frequency ωT = gm/(Cπ + Cµ).',
                  },
                ]}
                finalLabel="Exact CE Poles & RHP Zero"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="f_{P1} \approx \frac{1}{2\pi b_1} \;\ll\; f_{P2} \approx \frac{b_1}{2\pi b_2}, \qquad f_Z = \frac{g_m}{2\pi C_\mu}"
                      className="text-[13.5px] sm:text-[14.5px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Note that <KatexExpr latex="b_1" className="text-[12.5px]" /> matches the Miller input time constant plus the extra output term <KatexExpr latex="R'_L C_\mu" className="text-[12.5px]" />, which is why the exact dominant pole is slightly lower than the Miller approximation.
                  </p>
                }
              />
            )}

            {derivTab === 'octc' && (
              <div className="rounded-xl bg-white border border-indigo-200 p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#102a4c]">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  Method 3: Open-Circuit Time Constants (<KatexExpr latex="f_{H,\mathrm{OCTC}}" className="text-[15px]" />)
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                    <div className="font-bold text-slate-900">1. Resistance Seen by Each Capacitor</div>
                    <div className="text-center py-1 space-y-1 overflow-x-auto">
                      <div><KatexExpr latex="R_{\pi 0} = R_{\mathrm{in}0} = R'_{\mathrm{sig}} \parallel r_\pi" className="text-[13.5px] font-semibold" /></div>
                      <div><KatexExpr latex="R_{\mu 0} = R_{\mathrm{in}0}(1 + g_m R'_L) + R'_L" className="text-[13.5px] font-semibold" /></div>
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      Summing <KatexExpr latex="R_{\pi 0} C_\pi + R_{\mu 0} C_\mu" className="text-[12px]" /> reproduces the exact coefficient <KatexExpr latex="b_1" className="text-[12px]" /> of the transfer function denominator.
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                    <div className="font-bold text-slate-900">2. OCTC Bandwidth Formula</div>
                    <MathFormula formula="fH(OCTC) = 1 / [ 2π · (τπ0 + τµ0) ] = 1 / (2π · b1)" display />
                    <p className="text-slate-600 leading-relaxed">
                      Because pole splitting pushes <MathFormula formula="fP2" /> and <MathFormula formula="fZ" /> far above <MathFormula formula="fP1" />, <MathFormula formula="fH(OCTC)" /> typically matches exact <MathFormula formula="-3 dB" /> bandwidth within <strong>1–3%</strong>!
                    </p>
                  </div>
                </div>
              </div>
            )}

            {derivTab === 'lab' && (
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: Miller vs OCTC vs Exact 2-Pole CE Bandwidth
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Adjust <MathFormula formula="Rsig, IC, Cπ, Cµ" /> and <MathFormula formula="R'L" /> to compare the Miller estimate, OCTC <MathFormula formula="fH" />, and the exact 2-pole + RHP zero <MathFormula formula="-3 dB" /> cutoff.
                  </p>
                </div>

                <div className="p-4 sm:p-5 space-y-5">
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
                {labCalc.amDb.toFixed(1)} dB · <MathFormula formula="CM,in" /> = {labCalc.cMillerInPf.toFixed(0)} pF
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
                Error: {Math.abs(labCalc.octcErrorPct).toFixed(1)}%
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
                Omits <MathFormula formula="R'L·Cµ" />
              </div>
            </div>

            <div className="col-span-2 lg:col-span-1 rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-amber-900 uppercase">
                High Pole &amp; Zero
              </div>
              <div className="mt-0.5 text-sm font-bold font-mono text-amber-950 tabular-nums">
                <MathFormula formula="fP2" className="text-amber-950" /> = {fmtFreq(labCalc.fP2Exact)}
              </div>
              <div className="text-[11px] font-mono text-amber-800">
                <MathFormula formula="fZ" className="text-amber-800" /> = {fmtFreq(labCalc.fZ)}
              </div>
            </div>
          </div>

          {/* High-Frequency CE Bode Magnitude Plot */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
                HIGH-FREQUENCY BODE RESPONSE (SOLID = EXACT 2-POLE · DASHED = MILLER)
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
              aria-label="Common-Emitter high-frequency Bode plot comparing exact 2-pole plus zero response against single-pole Miller approximation"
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

              {/* -3 dB Cutoff */}
              <line x1="54" y1={labCalc.minus3Y} x2="570" y2={labCalc.minus3Y} stroke="#dc2626" strokeWidth="1.2" strokeDasharray="4 3" />
              <text x="566" y={labCalc.minus3Y - 4} textAnchor="end" fill="#dc2626" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                −3 dB Cutoff
              </text>

              {/* Log frequency ticks: 100 kHz .. 1 GHz */}
              {[
                { log: 5, label: '100 kHz' },
                { log: 6, label: '1 MHz' },
                { log: 7, label: '10 MHz' },
                { log: 8, label: '100 MHz' },
                { log: 9, label: '1 GHz' },
              ].map((t) => {
                const x = 54 + ((t.log - 5) / 4) * 516;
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

              {/* Second Pole fP2 marker */}
              <line x1={labCalc.fP2X} y1="24" x2={labCalc.fP2X} y2="176" stroke="#d97706" strokeWidth="1.3" strokeDasharray="3 3" />
              <text x={Math.min(542, labCalc.fP2X - 4)} y="168" textAnchor="end" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('fP2', 9.5)} = {fmtFreq(labCalc.fP2Exact)}
              </text>

              {/* Miller Dashed Curve */}
              <path
                d={labCalc.millerPath}
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />

              {/* Exact Solid Curve */}
              <path
                d={labCalc.exactPath}
                fill="none"
                stroke="#059669"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />

              {/* Exact fH marker */}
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
                CE CIRCUIT &amp; HYBRID-π CONTROLS
              </div>
              <span className="text-[11px] font-mono text-slate-600">
                gm = {labCalc.gmMs.toFixed(1)} mA/V · rπ = {labCalc.rPi.toFixed(0)} Ω · Rin0 = {labCalc.rIn0.toFixed(0)} Ω
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t23-rsig">Source <MathFormula formula="Rsig" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rSigOhm} Ω</span>
                </div>
                <input
                  id="t23-rsig"
                  type="range"
                  min={50}
                  max={5000}
                  step={50}
                  value={rSigOhm}
                  onChange={(e) => setRSigOhm(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t23-rbias">Bias <MathFormula formula="RB = R1∥R2" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rBiasKohm} kΩ</span>
                </div>
                <input
                  id="t23-rbias"
                  type="range"
                  min={5}
                  max={100}
                  step={1}
                  value={rBiasKohm}
                  onChange={(e) => setRBiasKohm(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t23-rx">Spreading <MathFormula formula="rx" /></label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">{rxOhm} Ω</span>
                </div>
                <input
                  id="t23-rx"
                  type="range"
                  min={0}
                  max={150}
                  step={5}
                  value={rxOhm}
                  onChange={(e) => setRxOhm(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t23-ic">Collector <MathFormula formula="IC" /></label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">{icMa.toFixed(1)} mA</span>
                </div>
                <input
                  id="t23-ic"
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
                  <label htmlFor="t23-beta">Beta <MathFormula formula="β0" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{beta0}</span>
                </div>
                <input
                  id="t23-beta"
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
                  <label htmlFor="t23-cpi">Input <MathFormula formula="Cπ" /></label>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{cPiPf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t23-cpi"
                  type="range"
                  min={0.5}
                  max={20.0}
                  step={0.5}
                  value={cPiPf}
                  onChange={(e) => setCPiPf(parseFloat(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t23-cmu">Feedback <MathFormula formula="Cµ" /></label>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">{cMuPf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t23-cmu"
                  type="range"
                  min={0.1}
                  max={5.0}
                  step={0.1}
                  value={cMuPf}
                  onChange={(e) => setCMuPf(parseFloat(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t23-rl">Load <MathFormula formula="R'L = RC∥RL" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{rLPrimeKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t23-rl"
                  type="range"
                  min={0.5}
                  max={12.0}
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
              Design Tradeoff:
            </span>
            <span className="text-slate-200">
              Lowering <MathFormula formula="Rsig" /> or <MathFormula formula="R'L" /> widens <MathFormula formula="fH" />, while inserting a Common-Base stage (<strong>Cascode</strong>) cuts Miller <MathFormula formula="CM,in" /> from <MathFormula formula="Cµ(1+gmR'L)" /> down to just <MathFormula formula="2·Cµ" />!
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
