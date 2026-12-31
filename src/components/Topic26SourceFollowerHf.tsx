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

interface Topic26SourceFollowerHfProps {
  onAskTutor: (prompt: string) => void;
}

type CdViewTab = 'full' | 'hybridpi';
type CdDerivTab = 'midband' | 'nomiller' | 'octc' | 'compare' | 'lab';
const CD_DERIV_STEPS: Exclude<CdDerivTab, 'lab'>[] = ['midband', 'nomiller', 'octc', 'compare'];

/* ============================================================================
 * 1. COMMON-DRAIN (SOURCE FOLLOWER) HIGH-FREQUENCY CIRCUIT & MODEL SVGs
 * ==========================================================================*/
const CdHighFreqCircuitSvg: React.FC<{ view: CdViewTab }> = ({ view }) => {
  if (view === 'full') {
    return (
      <svg
        viewBox="0 0 780 282"
        className="w-full h-auto block"
        role="img"
        aria-label="Common-Drain Source Follower MOSFET amplifier at high frequency with drain at AC ground and external coupling capacitors shorted"
      >
        <line x1="210" y1="26" x2="540" y2="26" stroke="#b91c1c" strokeWidth="2.4" />
        <text x="550" y="30" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('+VDD (Drain AC GND)', 12)}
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

        {/* RG Bias */}
        <circle cx="262" cy="112" r="3.6" fill="#0f172a" />
        <line x1="262" y1="112" x2="262" y2="152" stroke="#1e293b" strokeWidth="1.8" />
        <rect x="252" y="152" width="20" height="44" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="262" y1="196" x2="262" y2="254" stroke="#1e293b" strokeWidth="1.8" />
        <text x="244" y="178" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RG', 11.5)}
        </text>

        {/* M1 Drain straight to +VDD (AC GND) */}
        <line x1="262" y1="112" x2="352" y2="112" stroke="#1e293b" strokeWidth="2" />
        <line x1="392" y1="26" x2="392" y2="112" stroke="#b91c1c" strokeWidth="2.4" />
        <text x="404" y="64" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          D tied to AC GND
        </text>

        <circle cx="372" cy="124" r="24" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <line x1="358" y1="112" x2="358" y2="136" stroke="#0f172a" strokeWidth="2.4" />
        <line x1="364" y1="109" x2="364" y2="139" stroke="#0f172a" strokeWidth="2.4" strokeDasharray="6 3" />
        <line x1="348" y1="112" x2="358" y2="112" stroke="#1e293b" strokeWidth="2" />
        <line x1="364" y1="112" x2="392" y2="112" stroke="#1e293b" strokeWidth="2" />
        <line x1="364" y1="136" x2="392" y2="136" stroke="#1e293b" strokeWidth="2" />
        <polygon points="376,132 376,140 368,136" fill="#0f172a" />

        {/* Internal Cgd, Cgs, Csb Badges */}
        <rect x="280" y="60" width="96" height="22" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.3" />
        <text x="328" y="74" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cgd: G → AC GND', 9.5)}
        </text>
        <rect x="284" y="136" width="78" height="22" rx="4" fill="#d1fae5" stroke="#059669" strokeWidth="1.3" />
        <text x="323" y="150" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cgs: G → S', 9.5)}
        </text>

        {/* Source Output: RS -> CC2 (SHORT) -> RL -> vo */}
        <line x1="392" y1="136" x2="392" y2="178" stroke="#1e293b" strokeWidth="2" />
        <circle cx="392" cy="162" r="4" fill="#059669" />
        <rect x="382" y="178" width="20" height="42" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="392" y1="220" x2="392" y2="254" stroke="#1e293b" strokeWidth="1.8" />
        <text x="372" y="203" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RS', 11.5)}
        </text>

        <line x1="392" y1="162" x2="690" y2="162" stroke="#059669" strokeWidth="2.4" />
        <rect x="468" y="146" width="68" height="30" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="502" y="138" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2 = SHORT', 9.5)}
        </text>

        {/* Csb + CL shunt badge */}
        <rect x="556" y="192" width="56" height="22" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
        <text x="584" y="206" textAnchor="middle" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Csb + CL', 9.5)}
        </text>

        <circle cx="642" cy="162" r="3.6" fill="#059669" />
        <line x1="642" y1="162" x2="642" y2="184" stroke="#059669" strokeWidth="2" />
        <rect x="632" y="184" width="20" height="40" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
        <line x1="642" y1="224" x2="642" y2="254" stroke="#059669" strokeWidth="2" />
        <text x="660" y="209" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 11.5)}
        </text>

        <circle cx="690" cy="162" r="4.5" fill="#059669" />
        <text x="702" y="166" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo (at S)', 12.5)}
        </text>
      </svg>
    );
  }

  // Exact Hybrid-Pi Small-Signal Circuit of Source Follower
  return (
    <svg
      viewBox="0 0 780 262"
      className="w-full h-auto block"
      role="img"
      aria-label="High-frequency hybrid-pi small-signal equivalent circuit of the Source Follower (CD)"
    >
      <line x1="26" y1="226" x2="744" y2="226" stroke="#1e293b" strokeWidth="2.4" />
      <text x="385" y="248" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        DRAIN, BODY &amp; SIGNAL AC GROUND
      </text>

      {/* v'sig + R'sig = Rsig || RG */}
      <circle cx="66" cy="158" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <path d="M 57 158 Q 61.5 151 66 158 T 75 158" fill="none" stroke="#4f46e5" strokeWidth="1.7" />
      <line x1="66" y1="173" x2="66" y2="226" stroke="#334155" strokeWidth="2" />
      <line x1="66" y1="143" x2="66" y2="76" stroke="#4f46e5" strokeWidth="2" />
      <text x="66" y="64" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("v'sig", 11.5)}
      </text>

      <line x1="66" y1="76" x2="112" y2="76" stroke="#1e293b" strokeWidth="2" />
      <rect x="112" y="65" width="76" height="22" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
      <text x="150" y="55" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("R'sig = Rsig∥RG", 10.5)}
      </text>
      <line x1="188" y1="76" x2="408" y2="76" stroke="#1e293b" strokeWidth="2.2" />

      {/* Node G & Cgd straight to AC GND */}
      <circle cx="248" cy="76" r="4" fill="#0284c7" />
      <text x="248" y="62" textAnchor="middle" fill="#0369a1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        G (No rπ)
      </text>
      <line x1="248" y1="76" x2="248" y2="132" stroke="#0284c7" strokeWidth="2.2" />
      <line x1="232" y1="132" x2="264" y2="132" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="232" y1="142" x2="264" y2="142" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="248" y1="142" x2="248" y2="226" stroke="#0284c7" strokeWidth="2.2" />
      <text x="224" y="142" textAnchor="end" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Cgd', 12)}
      </text>
      <text x="254" y="164" fill="#0369a1" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
        (Shunt to GND)
      </text>

      {/* Cgs bridging G down to Source S (vo) */}
      <circle cx="408" cy="76" r="3.6" fill="#059669" />
      <line x1="408" y1="76" x2="408" y2="112" stroke="#059669" strokeWidth="2.2" />
      <line x1="392" y1="112" x2="424" y2="112" stroke="#059669" strokeWidth="3.2" />
      <line x1="392" y1="122" x2="424" y2="122" stroke="#059669" strokeWidth="3.2" />
      <line x1="408" y1="122" x2="408" y2="162" stroke="#059669" strokeWidth="2.2" />
      <text x="432" y="121" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Cgs (+ vgs −)', 11)}
      </text>

      {/* Source Node S bus */}
      <line x1="370" y1="162" x2="700" y2="162" stroke="#059669" strokeWidth="2.4" />
      <circle cx="408" cy="162" r="4" fill="#059669" />
      <text x="408" y="182" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Source Node S (vo)
      </text>

      {/* gm*vgs current source into S */}
      <line x1="518" y1="226" x2="518" y2="162" stroke="#1e293b" strokeWidth="2" />
      <polygon points="518,176 538,196 518,216 498,196" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <line x1="518" y1="208" x2="518" y2="184" stroke="#4f46e5" strokeWidth="1.8" />
      <polygon points="513,190 523,190 518,181" fill="#4f46e5" />
      <text x="492" y="200" textAnchor="end" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('gm·vgs', 11)}
      </text>

      {/* R'L and Cs = Csb + CL */}
      <circle cx="592" cy="162" r="3.6" fill="#059669" />
      <line x1="592" y1="162" x2="592" y2="174" stroke="#059669" strokeWidth="2" />
      <rect x="582" y="174" width="20" height="36" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
      <line x1="592" y1="210" x2="592" y2="226" stroke="#059669" strokeWidth="2" />
      <text x="576" y="196" textAnchor="end" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("R'L", 10.5)}
      </text>

      <circle cx="654" cy="162" r="3.6" fill="#d97706" />
      <line x1="654" y1="162" x2="654" y2="188" stroke="#d97706" strokeWidth="2" />
      <line x1="640" y1="188" x2="668" y2="188" stroke="#d97706" strokeWidth="3.2" />
      <line x1="640" y1="198" x2="668" y2="198" stroke="#d97706" strokeWidth="3.2" />
      <line x1="654" y1="198" x2="654" y2="226" stroke="#d97706" strokeWidth="2" />
      <text x="674" y="197" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Cs = Csb+CL', 10.5)}
      </text>

      <circle cx="700" cy="162" r="4.5" fill="#059669" />
      <text x="712" y="166" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 13)}
      </text>
    </svg>
  );
};

export const Topic26SourceFollowerHf: React.FC<Topic26SourceFollowerHfProps> = ({
  onAskTutor,
}) => {
  const [viewTab, setViewTab] = useState<CdViewTab>('hybridpi');
  const [derivTab, setDerivTab] = useState<CdDerivTab>('midband');

  // Interactive Source Follower (CD) vs CS MOSFET Bandwidth Lab
  const [rSigKohm, setRSigKohm] = useState<number>(5.0);
  const [rGateMohm, setRGateMohm] = useState<number>(1.0);
  const [idMa, setIdMa] = useState<number>(2.0);
  const [vovV, setVovV] = useState<number>(0.25);
  const [cgsPf, setCgsPf] = useState<number>(2.5);
  const [cgdPf, setCgdPf] = useState<number>(0.6);
  const [cSourcePf, setCSourcePf] = useState<number>(1.2); // Csb + CL
  const [rLPrimeKohm, setRLPrimeKohm] = useState<number>(2.5);

  const labCalc = useMemo(() => {
    const gm = (2 * (idMa * 1e-3)) / Math.max(0.05, vovV);
    const rSig = rSigKohm * 1e3;
    const rG = rGateMohm * 1e6;
    const rLPrime = rLPrimeKohm * 1e3;

    const rSigPrime = (rSig * rG) / (rSig + rG);
    const biasDivider = rG / (rSig + rG);

    const cGs = cgsPf * 1e-12;
    const cGd = cgdPf * 1e-12;
    const cS = cSourcePf * 1e-12;

    // 1. SOURCE FOLLOWER (CD)
    const amCd = biasDivider * ((gm * rLPrime) / (1 + gm * rLPrime));
    const amCdDb = 20 * Math.log10(Math.max(amCd, 1e-6));

    // OCTC resistances for CD
    const rGd0 = rSigPrime;
    const rGs0 = (rSigPrime + rLPrime) / (1 + gm * rLPrime);
    const rS0 = rLPrime / (1 + gm * rLPrime); // R'L || (1/gm)

    const tauGd = rGd0 * cGd;
    const tauGs = rGs0 * cGs;
    const tauS = rS0 * cS;
    const b1Cd = tauGd + tauGs + tauS;
    const fHOctcCd = 1 / (2 * Math.PI * b1Cd);

    // Exact 2-pole + LHP zero for CD
    const b2Cd =
      ((rSigPrime * rLPrime) / (1 + gm * rLPrime)) *
      (cGd * cGs + cGd * cS + cGs * cS);
    const fZCd = gm / (2 * Math.PI * cGs);

    const exactCdMagSq = (f: number) => {
      const w = 2 * Math.PI * f;
      const wz = 2 * Math.PI * fZCd;
      const num = 1 + (w / wz) * (w / wz);
      const re = 1 - b2Cd * w * w;
      const im = b1Cd * w;
      return num / (re * re + im * im);
    };

    let lo = 1e3;
    let hi = 5e10;
    for (let i = 0; i < 60; i++) {
      const mid = Math.sqrt(lo * hi);
      if (exactCdMagSq(mid) > 0.5) lo = mid;
      else hi = mid;
    }
    const fHExactCd = Math.sqrt(lo * hi);

    // 2. SAME-MOSFET COMMON-SOURCE (CS) COMPARISON
    const b1Cs = rSigPrime * (cGs + cGd * (1 + gm * rLPrime)) + rLPrime * (cGd + cS);
    const b2Cs = rSigPrime * rLPrime * (cGs * cGd + cGs * cS + cGd * cS);
    const fZCs = gm / (2 * Math.PI * cGd);

    const exactCsMagSq = (f: number) => {
      const w = 2 * Math.PI * f;
      const wz = 2 * Math.PI * fZCs;
      const num = 1 + (w / wz) * (w / wz);
      const re = 1 - b2Cs * w * w;
      const im = b1Cs * w;
      return num / (re * re + im * im);
    };
    let loCs = 1e2;
    let hiCs = 5e10;
    for (let i = 0; i < 60; i++) {
      const mid = Math.sqrt(loCs * hiCs);
      if (exactCsMagSq(mid) > 0.5) loCs = mid;
      else hiCs = mid;
    }
    const fHExactCs = Math.sqrt(loCs * hiCs);
    const bwRatio = fHExactCd / Math.max(1, fHExactCs);

    // Bode Plot (100 kHz .. 1 GHz, log10 f from 5 to 9)
    const x0 = 54;
    const wPlot = 516;
    const yTop = 24;
    const yBot = 176;
    const dbToY = (db: number) => {
      const clamped = Math.max(-40, Math.min(4, db));
      return yTop + ((4 - clamped) / 44) * (yBot - yTop);
    };
    const freqToX = (hz: number) =>
      Math.max(
        x0 + 3,
        Math.min(x0 + wPlot - 3, x0 + ((Math.log10(Math.max(1e5, hz)) - 5) / 4) * wPlot)
      );

    const cdPts: string[] = [];
    const csPts: string[] = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const f = Math.pow(10, 5 + frac * 4);
      const dbCd = 10 * Math.log10(Math.max(exactCdMagSq(f), 1e-6));
      const dbCs = 10 * Math.log10(Math.max(exactCsMagSq(f), 1e-6));
      cdPts.push(`${i === 0 ? 'M' : 'L'} ${(x0 + frac * wPlot).toFixed(1)} ${dbToY(dbCd).toFixed(1)}`);
      csPts.push(`${i === 0 ? 'M' : 'L'} ${(x0 + frac * wPlot).toFixed(1)} ${dbToY(dbCs).toFixed(1)}`);
    }

    return {
      gmMs: gm * 1e3,
      rOutOhm: 1 / gm,
      amCd,
      amCdDb,
      rGd0,
      rGs0,
      rS0,
      tauGdNs: tauGd * 1e9,
      tauGsNs: tauGs * 1e9,
      tauSNs: tauS * 1e9,
      fHOctcCd,
      fHExactCd,
      fZCd,
      fHExactCs,
      bwRatio,
      cdPath: cdPts.join(' '),
      csPath: csPts.join(' '),
      minus3Y: dbToY(-3),
      fHCdX: freqToX(fHExactCd),
      fHCsX: freqToX(fHExactCs),
    };
  }, [rSigKohm, rGateMohm, idMa, vovV, cgsPf, cgdPf, cSourcePf, rLPrimeKohm]);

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
            2.6 High-Frequency Response of the CD (Source Follower)
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            How tying the MOSFET drain to AC ground removes Miller multiplication on <MathFormula formula="Cgd" />, bootstraps <MathFormula formula="Cgs" /> across near-unity gain, and lets <MathFormula formula="Csb + CL" /> see the low source resistance <MathFormula formula="1/gm ∥ R'L" />.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Derive the high-frequency OCTC resistances Rgd0, Rgs0, and Rs0 for a Common-Drain MOSFET Source Follower, compare it with an Emitter Follower (CC) and Common-Source (CS) stage, and explain why its bandwidth is so wide.'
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
          <strong className="text-[#102a4c]">Effect of non-inverting gain on Miller capacitance:</strong> Because the Common-Drain (Source Follower) drain connects directly to AC ground, <KatexExpr latex="C_{gd}" className="text-[12.5px]" /> experiences <strong>no Miller multiplication</strong>. Furthermore, the source follows the gate with <em>non-inverting</em> gain (<KatexExpr latex="0 < A_v < 1" className="text-[12.5px]" />), so the factor <KatexExpr latex="(1 - A_v)" className="text-[12.5px]" /> is much smaller than 1—<em>shrinking</em> the effective input capacitance contributed by <KatexExpr latex="C_{gs}" className="text-[12.5px]" /> instead of multiplying it!
        </p>
        <p className="text-xs text-slate-600">
          <strong className="text-[#102a4c]">Symbols:</strong>{' '}
          <KatexExpr latex="R'_{\mathrm{sig}} = R_{\mathrm{sig}} \parallel R_G" className="text-[12px]" /> (gate drive resistance),{' '}
          <KatexExpr latex="R'_L = R_S \parallel R_L \parallel r_o" className="text-[12px]" /> (effective source load),{' '}
          <KatexExpr latex="C_s = C_{sb} + C_L" className="text-[12px]" /> (total source-to-ground capacitance),{' '}
          <KatexExpr latex="R_{gd0}, R_{gs0}, R_{s0}" className="text-[12px]" /> (OCTC resistances across <KatexExpr latex="C_{gd}, C_{gs}, C_s" className="text-[11.5px]" />), and{' '}
          <KatexExpr latex="\omega_Z = g_m/C_{gs} \approx \omega_T" className="text-[12px]" /> (left-half-plane zero).
        </p>
      </div>

      {/* ==================== SECTION 1: SCHEMATIC & HYBRID-PI ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              1. High-Frequency Source Follower (CD) &amp; Hybrid-π Model
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Inspect the Common-Drain stage with drain grounded at AC and its hybrid-π small-signal equivalent.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-white border border-slate-300 rounded-lg"
            role="tablist"
            aria-label="Select Source Follower schematic view"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewTab === 'full'}
              onClick={() => setViewTab('full')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                viewTab === 'full'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              1. Full CD Stage
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewTab === 'hybridpi'}
              onClick={() => setViewTab('hybridpi')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                viewTab === 'hybridpi'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              2. Hybrid-π Model
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <CdHighFreqCircuitSvg view={viewTab} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
            <div className="space-y-1.5 lg:pr-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-600" />
                ZERO MILLER ON <MathFormula formula="Cgd" />
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                With drain <MathFormula formula="D" /> at <MathFormula formula="+VDD" /> (AC ground), <MathFormula formula="Cgd" /> shunts directly from Gate <MathFormula formula="G" /> to ground, seeing only <MathFormula formula="R'sig = Rsig ∥ RG" />.
              </p>
            </div>

            <div className="space-y-1.5 lg:px-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-emerald-600" />
                BOOTSTRAPPED <MathFormula formula="Cgs" /> (<MathFormula formula="1 − Av" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Source voltage tracks gate voltage (<MathFormula formula="Av ≈ gmR'L/(1+gmR'L)" />), dividing <MathFormula formula="Cgs" />’s effective input loading down by <MathFormula formula="(1 + gmR'L)" />!
              </p>
            </div>

            <div className="space-y-1.5 lg:pl-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-amber-600" />
                LOW OUTPUT RESISTANCE (<MathFormula formula="1/gm ∥ R'L" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Because the MOSFET source looks back into <MathFormula formula="1/gm" />, load and body capacitances (<MathFormula formula="Csb + CL" />) see <MathFormula formula="1/gm ∥ R'L" /> rather than large <MathFormula formula="R'L" />.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: DERIVATION BOARD ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Source Follower (CD) Equations, OCTC Delays &amp; CC vs CD Comparison
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step through midband follower gain, Miller cancellation on <MathFormula formula="Cgd" /> and <MathFormula formula="Cgs" />, all three OCTC terms, and how CD compares with BJT CC, or open the{' '}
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
                    LABORATORY EXERCISE · CD VS CS BANDWIDTH LAB
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {CD_DERIV_STEPS.indexOf(derivTab) + 1} OF 4 · {derivTab === 'midband' ? 'MIDBAND GAIN AM' : derivTab === 'nomiller' ? 'WHY MILLER VANISHES' : derivTab === 'octc' ? 'OCTC (Rgd0, Rgs0, Rs0)' : 'EXACT MODEL & CC VS CD'}
                  </>
                )}
              </div>
              {derivTab !== 'lab' && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = CD_DERIV_STEPS.indexOf(derivTab);
                    setDerivTab(CD_DERIV_STEPS[(idx + 1) % CD_DERIV_STEPS.length]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {derivTab === 'compare' ? 'Replay 1 → 4' : `Next Step (${CD_DERIV_STEPS.indexOf(derivTab) + 2}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="Source Follower high-frequency derivations or Laboratory Exercise"
            >
              {[
                { id: 'midband' as Exclude<CdDerivTab, 'lab'>, label: '1. Midband Gain AM' },
                { id: 'nomiller' as Exclude<CdDerivTab, 'lab'>, label: '2. Why Miller Vanishes' },
                { id: 'octc' as Exclude<CdDerivTab, 'lab'>, label: '3. OCTC (Rgd0, Rgs0, Rs0)' },
                { id: 'compare' as Exclude<CdDerivTab, 'lab'>, label: '4. Exact Model & CC vs CD' },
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
                heading="Midband Gain AM & Output Resistance of the Source Follower"
                subtitle="Objective: Determine the non-inverting midband voltage gain and output resistance with external coupling caps shorted."
                steps={[
                  {
                    label: 'Relate gate-source voltage vgs and output voltage vo using KVL and KCL',
                    equation: (
                      <KatexExpr
                        latex="v_{gs} = v_g - v_o, \qquad \frac{v_o}{R'_L} = g_m(v_g - v_o) \implies \frac{v_o}{v_g} = \frac{g_m R'_L}{1 + g_m R'_L}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Slightly less than +1',
                    supportNote:
                      'Because MOSFET gm is smaller than BJT gm at the same bias current, CD gain (+0.75 to +0.92) is slightly below CC (+0.98) unless R′L is large.',
                  },
                  {
                    label: 'Include the input gate divider RG / (Rsig + RG) to find overall AM',
                    equation: (
                      <KatexExpr
                        latex="A_M = \frac{v_o}{v_s} = \frac{R_G}{R_{\mathrm{sig}} + R_G}\cdot\frac{g_m R'_L}{1 + g_m R'_L}"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Body effect (gmb) note',
                    supportNote:
                      'If Body is tied to AC ground rather than Source, gmb adds in parallel with gm at the output node, slightly reducing gain and Ro.',
                  },
                ]}
                finalLabel="Midband Impedance Summary"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="R_i = R_G, \qquad R_o = R'_L \parallel \frac{1}{g_m} \approx \frac{1}{g_m}, \qquad A_M \approx \frac{g_m R'_L}{1 + g_m R'_L}"
                      className="text-[13px] sm:text-[14px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Unlike the Emitter Follower whose <KatexExpr latex="R_o" className="text-[12.5px]" /> depends on <KatexExpr latex="R'_{\mathrm{sig}}" className="text-[12.5px]" />, the MOSFET Source Follower maintains <KatexExpr latex="R_o \approx 1/g_m" className="text-[12.5px]" /> independently of source resistance.
                  </p>
                }
              />
            )}

            {derivTab === 'nomiller' && (
              <DerivationBoard
                heading="Effect of Non-Inverting Gain on Miller Capacitance"
                subtitle="Objective: Show why Cgd sees zero multiplication and why Cgs is effectively reduced (bootstrapped) at the gate."
                steps={[
                  {
                    label: 'Gate-drain capacitance Cgd shunts directly to AC ground (D = +VDD)',
                    equation: (
                      <KatexExpr
                        latex="I_{gd} = s\,C_{gd}(V_g - 0) = s\,C_{gd} V_g \implies C_{M,gd} = C_{gd}"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Zero Miller gain factor',
                    supportNote: 'Since the drain voltage stays constant at AC ground, Cgd adds only its own physical capacitance to the gate node.',
                  },
                  {
                    label: 'Evaluate current through Cgs using non-inverting stage gain Av = gmR′L/(1 + gmR′L)',
                    equation: (
                      <KatexExpr
                        latex="I_{gs} = s\,C_{gs}(V_g - V_o) = s\,C_{gs}(1 - A_v)V_g = s\left(\frac{C_{gs}}{1 + g_m R'_L}\right)V_g"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Non-inverting gain shrinks Cgs',
                    supportNote: 'Because vo rises in phase with vg, only the fraction 1/(1 + gm·R′L) of the input signal appears across Cgs.',
                  },
                ]}
                finalLabel="Effective Input Capacitance: CD vs. CS"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="C_{\mathrm{in}}(\mathrm{CD}) \approx C_{gd} + \frac{C_{gs}}{1 + g_m R'_L} \;\ll\; C_{\mathrm{in}}(\mathrm{CS}) = C_{gs} + C_{gd}(1 + g_m R'_L)"
                      className="text-[13px] sm:text-[14px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> The positive, near-unity voltage gain transforms the Miller factor <KatexExpr latex="(1 - A_v)" className="text-[12.5px]" /> from a large multiplier (in CS) into a small fraction (in CD), producing dramatically lower input capacitance and wider bandwidth.
                  </p>
                }
              />
            )}

            {derivTab === 'octc' && (
              <DerivationBoard
                heading="Open-Circuit Time Constants for Cgd, Cgs, and Cs (= Csb + CL)"
                subtitle="Objective: Compute the exact Thévenin resistance across each internal capacitance with the others open-circuited."
                steps={[
                  {
                    label: 'Resistance Rgd0 seen by Cgd (Cgs and Cs open)',
                    equation: (
                      <KatexExpr
                        latex="R_{gd0} = R'_{\mathrm{sig}} = R_{\mathrm{sig}} \parallel R_G \implies \tau_{gd0} = R'_{\mathrm{sig}} C_{gd}"
                        className="text-[13.5px] sm:text-[14.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Exact due to ig = 0',
                    supportNote: 'With Cgs open, looking right into the MOSFET gate is an open circuit, leaving pure R′sig.',
                  },
                  {
                    label: 'Resistance Rgs0 seen by Cgs (same KCL derivation as CC with rπ → ∞)',
                    equation: (
                      <KatexExpr
                        latex="R_{gs0} = \frac{R'_{\mathrm{sig}} + R'_L}{1 + g_m R'_L} \implies \tau_{gs0} = R_{gs0} C_{gs}"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Source feedback reduces Rgs0',
                    supportNote: 'Dividing by (1 + gm·R′L) keeps Rgs0 small even when R′sig is several kΩ.',
                  },
                  {
                    label: 'Resistance Rs0 seen by source capacitance Cs = Csb + CL (Cgd, Cgs open)',
                    equation: (
                      <KatexExpr
                        latex="R_{s0} = R'_L \parallel \frac{1}{g_m} = \frac{R'_L}{1 + g_m R'_L} \implies \tau_{s0} = R_{s0} C_s"
                        className="text-[13.5px] sm:text-[14.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Fast capacitive load driving',
                    supportNote: 'An external load capacitor CL is driven through low impedance 1/gm instead of large R′L.',
                  },
                ]}
                finalLabel="Source Follower OCTC Bandwidth"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="b_1 = R'_{\mathrm{sig}} C_{gd} + \frac{(R'_{\mathrm{sig}} + R'_L)C_{gs} + R'_L C_s}{1 + g_m R'_L} \implies f_{H,\mathrm{OCTC}} = \frac{1}{2\pi b_1}"
                      className="text-[12.5px] sm:text-[13.5px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> All three open-circuit time constants stay very small—making the Source Follower ideal as a wideband output buffer between high-gain stages and capacitive loads.
                  </p>
                }
              />
            )}

            {derivTab === 'compare' && (
              <div className="rounded-xl bg-white border border-indigo-200 p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#102a4c]">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  Exact CD Transfer Function &amp; Emitter vs Source Follower Comparison
                </div>

                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs sm:text-sm text-center overflow-x-auto">
                  <div>
                    <KatexExpr latex="H(s) = A_M \cdot \frac{1 + s/\omega_Z}{1 + b_1 s + b_2 s^2}, \qquad \omega_Z = \frac{g_m}{C_{gs}} \approx \omega_T \;\text{(LHP zero)}" className="text-[13.5px] font-semibold" />
                  </div>
                  <div>
                    <KatexExpr latex="b_2 = \frac{R'_{\mathrm{sig}} R'_L}{1 + g_m R'_L}\,(C_{gd} C_{gs} + C_{gd} C_s + C_{gs} C_s)" className="text-[13px] font-semibold" />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                    <thead className="bg-slate-100 text-[#102a4c] font-mono">
                      <tr>
                        <th className="px-3 py-2 border-b border-slate-200">Property</th>
                        <th className="px-3 py-2 border-b border-slate-200">Emitter Follower (BJT CC)</th>
                        <th className="px-3 py-2 border-b border-slate-200">Source Follower (MOSFET CD)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                      <tr>
                        <td className="px-3 py-2 font-semibold text-slate-900">Input Resistance <MathFormula formula="Ri" /></td>
                        <td className="px-3 py-2"><MathFormula formula="RB ∥ [rπ + (β0+1)R'L]" /></td>
                        <td className="px-3 py-2"><MathFormula formula="RG" /> (Gate draws zero DC/midband current)</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-semibold text-slate-900">Output Resistance <MathFormula formula="Ro" /></td>
                        <td className="px-3 py-2"><MathFormula formula="re + R'sig/(β0+1)" /> (depends on <MathFormula formula="Rsig" />)</td>
                        <td className="px-3 py-2"><MathFormula formula="1/gm" /> (independent of <MathFormula formula="Rsig" />!)</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-semibold text-slate-900">Grounded Cap Resistance</td>
                        <td className="px-3 py-2"><MathFormula formula="Rµ0 = R'sig ∥ [rπ + (β0+1)R'L]" /></td>
                        <td className="px-3 py-2"><MathFormula formula="Rgd0 = R'sig = Rsig ∥ RG" /></td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-semibold text-slate-900">Bootstrapped Cap <MathFormula formula="R0" /></td>
                        <td className="px-3 py-2"><MathFormula formula="Rπ0 = rπ ∥ [(R'sig+R'L)/(1+gmR'L)]" /></td>
                        <td className="px-3 py-2"><MathFormula formula="Rgs0 = (R'sig+R'L)/(1+gmR'L)" /></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {derivTab === 'lab' && (
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: Source Follower (CD) vs CS MOSFET Bandwidth Lab
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Compare the Source Follower (solid emerald) against a Common-Source stage (dashed rose) using identical MOSFET parameters (<MathFormula formula="ID, Vov, Cgs, Cgd, Csb+CL" />) and <MathFormula formula="Rsig, R'L" />.
                  </p>
                </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-slate-600 uppercase">
                Follower Gain <MathFormula formula="AM" className="normal-case text-slate-700" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-slate-900 tabular-nums">
                +{labCalc.amCd.toFixed(3)} V/V
              </div>
              <div className="text-[11px] font-mono text-slate-500">
                {labCalc.amCdDb.toFixed(2)} dB · Ro = {labCalc.rOutOhm.toFixed(0)} Ω
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-emerald-900 uppercase">
                Exact CD <MathFormula formula="fH(CD)" className="normal-case text-emerald-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-emerald-950 tabular-nums">
                {fmtFreq(labCalc.fHExactCd)}
              </div>
              <div className="text-[11px] font-mono text-emerald-700">
                OCTC: {fmtFreq(labCalc.fHOctcCd)}
              </div>
            </div>

            <div className="rounded-xl bg-rose-50/70 border border-rose-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-rose-900 uppercase">
                Same-FET CS <MathFormula formula="fH(CS)" className="normal-case text-rose-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-rose-950 tabular-nums">
                {fmtFreq(labCalc.fHExactCs)}
              </div>
              <div className="text-[11px] font-mono text-rose-700">
                CD is {labCalc.bwRatio.toFixed(1)}× wider
              </div>
            </div>

            <div className="rounded-xl bg-sky-50/70 border border-sky-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-sky-900 uppercase">
                Input <MathFormula formula="τgd0 + τgs0" className="normal-case text-sky-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-sky-950 tabular-nums">
                {(labCalc.tauGdNs + labCalc.tauGsNs).toFixed(2)} ns
              </div>
              <div className="text-[11px] font-mono text-sky-700">
                τgd={labCalc.tauGdNs.toFixed(2)} · τgs={labCalc.tauGsNs.toFixed(2)} ns
              </div>
            </div>

            <div className="col-span-2 lg:col-span-1 rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-amber-900 uppercase">
                Source <MathFormula formula="τs0" className="normal-case text-amber-900" /> &amp; Zero
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-amber-950 tabular-nums">
                {labCalc.tauSNs.toFixed(3)} ns
              </div>
              <div className="text-[11px] font-mono text-amber-800">
                Rs0={labCalc.rS0.toFixed(0)} Ω · fZ={fmtFreq(labCalc.fZCd)}
              </div>
            </div>
          </div>

          {/* Normalized Bode Plot: CD vs CS */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
                NORMALIZED GAIN ROLLOFF: SOURCE FOLLOWER CD (SOLID) VS CS (DASHED)
              </span>
              <span className="font-mono text-emerald-700 font-semibold">
                Bandwidth Advantage = {labCalc.bwRatio.toFixed(1)}×
              </span>
            </div>

            <svg
              viewBox="0 0 595 214"
              className="w-full max-h-[250px] h-auto block mx-auto"
              role="img"
              aria-label="Normalized high-frequency Bode comparison showing Source Follower CD bandwidth far wider than Common-Source CS"
            >
              {[0, -10, -20, -30, -40].map((db) => {
                const y = 24 + ((4 - db) / 44) * (176 - 24);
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

              <path
                d={labCalc.csPath}
                fill="none"
                stroke="#e11d48"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />
              <circle cx={labCalc.fHCsX} cy={labCalc.minus3Y} r="4.2" fill="#e11d48" />
              <text x={Math.max(85, labCalc.fHCsX - 6)} y="66" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('fH(CS)', 9.5)} = {fmtFreq(labCalc.fHExactCs)}
              </text>

              <path
                d={labCalc.cdPath}
                fill="none"
                stroke="#059669"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <line x1={labCalc.fHCdX} y1={labCalc.minus3Y} x2={labCalc.fHCdX} y2="176" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 2" />
              <circle cx={labCalc.fHCdX} cy={labCalc.minus3Y} r="4.8" fill="#059669" />
              <text x={Math.min(460, labCalc.fHCdX + 6)} y="54" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('fH(CD)', 10)} = {fmtFreq(labCalc.fHExactCd)}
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
                SOURCE FOLLOWER &amp; MOSFET CONTROLS
              </div>
              <span className="text-[11px] font-mono text-slate-600">
                gm = {labCalc.gmMs.toFixed(1)} mA/V · Rgs0 = {labCalc.rGs0.toFixed(0)} Ω
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t26-rsig">Source <MathFormula formula="Rsig" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rSigKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t26-rsig"
                  type="range"
                  min={0.1}
                  max={25.0}
                  step={0.5}
                  value={rSigKohm}
                  onChange={(e) => setRSigKohm(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t26-rg">Gate Bias <MathFormula formula="RG" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rGateMohm.toFixed(1)} MΩ</span>
                </div>
                <input
                  id="t26-rg"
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
                  <label htmlFor="t26-id">Drain Bias <MathFormula formula="ID" /></label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">{idMa.toFixed(1)} mA</span>
                </div>
                <input
                  id="t26-id"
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
                  <label htmlFor="t26-vov">Overdrive <MathFormula formula="Vov" /></label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">{vovV.toFixed(2)} V</span>
                </div>
                <input
                  id="t26-vov"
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
                  <label htmlFor="t26-cgs">Gate-Source <MathFormula formula="Cgs" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{cgsPf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t26-cgs"
                  type="range"
                  min={0.2}
                  max={10.0}
                  step={0.2}
                  value={cgsPf}
                  onChange={(e) => setCgsPf(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t26-cgd">Gate-Drain <MathFormula formula="Cgd" /></label>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{cgdPf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t26-cgd"
                  type="range"
                  min={0.1}
                  max={4.0}
                  step={0.1}
                  value={cgdPf}
                  onChange={(e) => setCgdPf(parseFloat(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t26-cs">Source Cap <MathFormula formula="Csb + CL" /></label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">{cSourcePf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t26-cs"
                  type="range"
                  min={0.2}
                  max={10.0}
                  step={0.2}
                  value={cSourcePf}
                  onChange={(e) => setCSourcePf(parseFloat(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t26-rl">Source Load <MathFormula formula="R'L = RS∥RL" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{rLPrimeKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t26-rl"
                  type="range"
                  min={0.2}
                  max={10.0}
                  step={0.2}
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
              Practical Output Buffer Rule:
            </span>
            <span className="text-slate-200">
              Because <MathFormula formula="Rs0 = 1/gm ∥ R'L" />, a Source Follower drives capacitive loads (<MathFormula formula="Csb + CL" />) quickly, while keeping <MathFormula formula="Cgd" /> unmultiplied at the gate!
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
