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

interface Topic24EmitterFollowerHfProps {
  onAskTutor: (prompt: string) => void;
}

type CcViewTab = 'full' | 'hybridpi';
type CcDerivTab = 'midband' | 'nomiller' | 'octc' | 'exact' | 'lab';
const CC_DERIV_STEPS: Exclude<CcDerivTab, 'lab'>[] = ['midband', 'nomiller', 'octc', 'exact'];

/* ============================================================================
 * 1. EMITTER FOLLOWER (CC) HIGH-FREQUENCY SCHEMATIC & HYBRID-PI MODEL SVGs
 * ==========================================================================*/
const CcHighFreqCircuitSvg: React.FC<{ view: CcViewTab }> = ({ view }) => {
  if (view === 'full') {
    return (
      <svg
        viewBox="0 0 780 282"
        className="w-full h-auto block"
        role="img"
        aria-label="Common-Collector Emitter Follower amplifier at high frequency with collector at AC ground and external coupling capacitors shorted"
      >
        {/* +VCC (AC GND) & Bottom GND */}
        <line x1="210" y1="26" x2="540" y2="26" stroke="#b91c1c" strokeWidth="2.4" />
        <text x="550" y="30" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('+VCC (Collector AC GND)', 12)}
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

        {/* Q1 Collector straight to +VCC (AC GND) */}
        <line x1="262" y1="112" x2="352" y2="112" stroke="#1e293b" strokeWidth="2" />
        <line x1="392" y1="26" x2="392" y2="108" stroke="#b91c1c" strokeWidth="2.4" />
        <text x="404" y="64" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          C tied to AC GND
        </text>

        <circle cx="372" cy="124" r="24" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <line x1="362" y1="109" x2="362" y2="139" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="348" y1="112" x2="362" y2="118" stroke="#1e293b" strokeWidth="2" />
        <line x1="362" y1="116" x2="392" y2="104" stroke="#1e293b" strokeWidth="2" />
        <line x1="362" y1="132" x2="392" y2="144" stroke="#1e293b" strokeWidth="2" />
        <polygon points="384,137 391,144 381,144" fill="#0f172a" />

        {/* Internal Cpi (B->E) & Cmu (B->GND) Badges */}
        <rect x="290" y="60" width="84" height="22" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.3" />
        <text x="332" y="74" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cµ: B′ → AC GND', 9.5)}
        </text>
        <rect x="290" y="138" width="70" height="22" rx="4" fill="#d1fae5" stroke="#059669" strokeWidth="1.3" />
        <text x="325" y="152" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cπ: B′ → E', 9.5)}
        </text>

        {/* Emitter Output: RE -> CC2 (SHORT) -> RL -> vo */}
        <line x1="392" y1="144" x2="392" y2="178" stroke="#1e293b" strokeWidth="2" />
        <circle cx="392" cy="162" r="4" fill="#059669" />
        <rect x="382" y="178" width="20" height="42" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="392" y1="220" x2="392" y2="254" stroke="#1e293b" strokeWidth="1.8" />
        <text x="372" y="203" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 11.5)}
        </text>

        {/* Output wire from Emitter E */}
        <line x1="392" y1="162" x2="690" y2="162" stroke="#059669" strokeWidth="2.4" />
        <rect x="494" y="146" width="68" height="30" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="528" y="138" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2 = SHORT', 9.5)}
        </text>

        <circle cx="630" cy="162" r="3.6" fill="#059669" />
        <line x1="630" y1="162" x2="630" y2="184" stroke="#059669" strokeWidth="2" />
        <rect x="620" y="184" width="20" height="40" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
        <line x1="630" y1="224" x2="630" y2="254" stroke="#059669" strokeWidth="2" />
        <text x="648" y="209" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 11.5)}
        </text>

        <circle cx="690" cy="162" r="4.5" fill="#059669" />
        <text x="702" y="166" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo (at E)', 12.5)}
        </text>
      </svg>
    );
  }

  // Exact Hybrid-Pi Small-Signal Circuit of Emitter Follower
  return (
    <svg
      viewBox="0 0 780 262"
      className="w-full h-auto block"
      role="img"
      aria-label="High-frequency hybrid-pi small-signal equivalent circuit of the Emitter Follower (CC)"
    >
      <line x1="26" y1="226" x2="744" y2="226" stroke="#1e293b" strokeWidth="2.4" />
      <text x="385" y="248" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        COLLECTOR &amp; SIGNAL AC GROUND
      </text>

      {/* v'sig + R'sig */}
      <circle cx="66" cy="158" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <path d="M 57 158 Q 61.5 151 66 158 T 75 158" fill="none" stroke="#4f46e5" strokeWidth="1.7" />
      <line x1="66" y1="173" x2="66" y2="226" stroke="#334155" strokeWidth="2" />
      <line x1="66" y1="143" x2="66" y2="76" stroke="#4f46e5" strokeWidth="2" />
      <text x="66" y="64" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("v'sig", 11.5)}
      </text>

      <line x1="66" y1="76" x2="108" y2="76" stroke="#1e293b" strokeWidth="2" />
      <rect x="108" y="65" width="76" height="22" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
      <text x="146" y="55" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("R'sig = (Rsig∥RB)+rx", 10.5)}
      </text>
      <line x1="184" y1="76" x2="432" y2="76" stroke="#1e293b" strokeWidth="2.2" />

      {/* Node B' & Cmu straight to AC GND */}
      <circle cx="236" cy="76" r="4" fill="#0284c7" />
      <text x="236" y="62" textAnchor="middle" fill="#0369a1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        B&apos;
      </text>
      <line x1="236" y1="76" x2="236" y2="132" stroke="#0284c7" strokeWidth="2.2" />
      <line x1="220" y1="132" x2="252" y2="132" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="220" y1="142" x2="252" y2="142" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="236" y1="142" x2="236" y2="226" stroke="#0284c7" strokeWidth="2.2" />
      <text x="214" y="142" textAnchor="end" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Cµ', 12)}
      </text>
      <text x="242" y="164" fill="#0369a1" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
        (Shunt to GND)
      </text>

      {/* rpi || Cpi bridging B' down to Emitter E (vo) */}
      <circle cx="332" cy="76" r="3.6" fill="#1e293b" />
      <line x1="332" y1="76" x2="332" y2="102" stroke="#1e293b" strokeWidth="1.8" />
      <rect x="322" y="102" width="20" height="38" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
      <line x1="332" y1="140" x2="332" y2="162" stroke="#1e293b" strokeWidth="1.8" />
      <text x="314" y="126" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('rπ', 11.5)}
      </text>

      <circle cx="432" cy="76" r="3.6" fill="#059669" />
      <line x1="432" y1="76" x2="432" y2="112" stroke="#059669" strokeWidth="2.2" />
      <line x1="416" y1="112" x2="448" y2="112" stroke="#059669" strokeWidth="3.2" />
      <line x1="416" y1="122" x2="448" y2="122" stroke="#059669" strokeWidth="3.2" />
      <line x1="432" y1="122" x2="432" y2="162" stroke="#059669" strokeWidth="2.2" />
      <text x="456" y="121" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Cπ (+ vπ −)', 11)}
      </text>

      {/* Horizontal Emitter Node E bus */}
      <line x1="332" y1="162" x2="686" y2="162" stroke="#059669" strokeWidth="2.4" />
      <circle cx="432" cy="162" r="4" fill="#059669" />
      <text x="432" y="182" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Emitter Node E (vo)
      </text>

      {/* Dependent Current Source gm·vpi flowing from C (AC GND) into E */}
      <line x1="538" y1="226" x2="538" y2="162" stroke="#1e293b" strokeWidth="2" />
      <polygon points="538,176 558,196 538,216 518,196" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <line x1="538" y1="208" x2="538" y2="184" stroke="#4f46e5" strokeWidth="1.8" />
      <polygon points="533,190 543,190 538,181" fill="#4f46e5" />
      <text x="510" y="200" textAnchor="end" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('gm·vπ (↑ into E)', 10.5)}
      </text>

      {/* R'L = RE || RL || ro from E to AC GND */}
      <circle cx="628" cy="162" r="3.6" fill="#059669" />
      <line x1="628" y1="162" x2="628" y2="174" stroke="#059669" strokeWidth="2" />
      <rect x="618" y="174" width="20" height="36" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
      <line x1="628" y1="210" x2="628" y2="226" stroke="#059669" strokeWidth="2" />
      <text x="646" y="196" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("R'L = RE∥RL∥ro", 10.5)}
      </text>

      <circle cx="686" cy="162" r="4.5" fill="#059669" />
      <text x="698" y="166" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 13)}
      </text>
    </svg>
  );
};

export const Topic24EmitterFollowerHf: React.FC<Topic24EmitterFollowerHfProps> = ({
  onAskTutor,
}) => {
  const [viewTab, setViewTab] = useState<CcViewTab>('hybridpi');
  const [derivTab, setDerivTab] = useState<CcDerivTab>('midband');

  // Interactive Emitter Follower vs CE Bandwidth Comparison Lab
  const [rSigOhm, setRSigOhm] = useState<number>(600);
  const [rBiasKohm, setRBiasKohm] = useState<number>(20);
  const [rxOhm, setRxOhm] = useState<number>(40);
  const [icMa, setIcMa] = useState<number>(1.5);
  const [beta0, setBeta0] = useState<number>(100);
  const [cPiPf, setCPiPf] = useState<number>(6.0);
  const [cMuPf, setCMuPf] = useState<number>(1.5);
  const [rLPrimeKohm, setRLPrimeKohm] = useState<number>(2.0);

  const labCalc = useMemo(() => {
    const vt = 0.026;
    const gm = (icMa * 1e-3) / vt;
    const rPi = beta0 / gm;
    const re = rPi / (beta0 + 1);
    const rBias = rBiasKohm * 1e3;
    const rLPrime = rLPrimeKohm * 1e3;

    const rSigParRb = (rSigOhm * rBias) / (rSigOhm + rBias);
    const rSigPrime = rSigParRb + rxOhm;
    const biasDivider = rBias / (rSigOhm + rBias);

    const cPi = cPiPf * 1e-12;
    const cMu = cMuPf * 1e-12;

    // 1. EMITTER FOLLOWER (CC)
    const rInBaseCC = rPi + (beta0 + 1) * rLPrime;
    const amCc = biasDivider * (((beta0 + 1) * rLPrime) / (rSigPrime + rInBaseCC));
    const amCcDb = 20 * Math.log10(Math.max(amCc, 1e-6));

    // OCTC resistances for CC
    const rMu0Cc = (rSigPrime * rInBaseCC) / (rSigPrime + rInBaseCC);
    const rPi0Cc = (rPi * (rSigPrime + rLPrime)) / (rSigPrime + rInBaseCC);

    const tauMuCc = rMu0Cc * cMu;
    const tauPiCc = rPi0Cc * cPi;
    const b1Cc = tauMuCc + tauPiCc;
    const fHOctcCc = 1 / (2 * Math.PI * b1Cc);

    // Exact 2-pole + LHP zero transfer function for CC
    const b2Cc = (rSigPrime * rLPrime * rPi * cMu * cPi) / (rSigPrime + rInBaseCC);
    const fZCc = 1 / (2 * Math.PI * re * cPi); // ≈ fT

    const exactCcMagSq = (f: number) => {
      const w = 2 * Math.PI * f;
      const wz = 2 * Math.PI * fZCc;
      const num = 1 + (w / wz) * (w / wz);
      const rePart = 1 - b2Cc * w * w;
      const imPart = b1Cc * w;
      return num / (rePart * rePart + imPart * imPart);
    };

    let lo = 1e4;
    let hi = 5e10;
    for (let i = 0; i < 60; i++) {
      const mid = Math.sqrt(lo * hi);
      if (exactCcMagSq(mid) > 0.5) lo = mid;
      else hi = mid;
    }
    const fHExactCc = Math.sqrt(lo * hi);

    // 2. REFERENCE CE AMPLIFIER WITH IDENTICAL TRANSISTOR & R'L
    const rIn0Ce = (rSigPrime * rPi) / (rSigPrime + rPi);
    const b1Ce = rIn0Ce * (cPi + cMu * (1 + gm * rLPrime)) + rLPrime * cMu;
    const b2Ce = rIn0Ce * rLPrime * cPi * cMu;
    const fZCe = gm / (2 * Math.PI * cMu);
    const exactCeMagSq = (f: number) => {
      const w = 2 * Math.PI * f;
      const wz = 2 * Math.PI * fZCe;
      const num = 1 + (w / wz) * (w / wz);
      const rePart = 1 - b2Ce * w * w;
      const imPart = b1Ce * w;
      return num / (rePart * rePart + imPart * imPart);
    };
    let loCe = 1e3;
    let hiCe = 5e10;
    for (let i = 0; i < 60; i++) {
      const mid = Math.sqrt(loCe * hiCe);
      if (exactCeMagSq(mid) > 0.5) loCe = mid;
      else hiCe = mid;
    }
    const fHExactCe = Math.sqrt(loCe * hiCe);
    const bwRatio = fHExactCc / Math.max(1, fHExactCe);

    // Bode curves (100 kHz .. 1 GHz, log10 f from 5 to 9)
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

    const ccPts: string[] = [];
    const cePts: string[] = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const f = Math.pow(10, 5 + frac * 4);
      const dbCc = 10 * Math.log10(Math.max(exactCcMagSq(f), 1e-6));
      const dbCe = 10 * Math.log10(Math.max(exactCeMagSq(f), 1e-6));
      ccPts.push(`${i === 0 ? 'M' : 'L'} ${(x0 + frac * wPlot).toFixed(1)} ${dbToY(dbCc).toFixed(1)}`);
      cePts.push(`${i === 0 ? 'M' : 'L'} ${(x0 + frac * wPlot).toFixed(1)} ${dbToY(dbCe).toFixed(1)}`);
    }

    return {
      gmMs: gm * 1e3,
      rPi,
      rInBaseCC,
      amCc,
      amCcDb,
      rMu0Cc,
      rPi0Cc,
      tauMuNs: tauMuCc * 1e9,
      tauPiNs: tauPiCc * 1e9,
      fHOctcCc,
      fHExactCc,
      fZCc,
      fHExactCe,
      bwRatio,
      ccPath: ccPts.join(' '),
      cePath: cePts.join(' '),
      zeroDbY: dbToY(0),
      minus3Y: dbToY(-3),
      fHCcX: freqToX(fHExactCc),
      fHCeX: freqToX(fHExactCe),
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
            2.4 High-Frequency Response of the Emitter Follower (CC)
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            Why the Common-Collector (Emitter Follower) achieves dramatically wider bandwidth than a Common-Emitter amplifier: grounding the collector eliminates Miller multiplication across <MathFormula formula="Cµ" />, while <MathFormula formula="Cπ" /> is bootstrapped across near-unity gain <MathFormula formula="Av ≈ +1" />.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Explain why the Emitter Follower (Common-Collector) has no Miller multiplication and achieves much wider bandwidth than a CE amplifier. Derive Rµ0, Rπ0, fH, and the LHP zero.'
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
          <strong className="text-[#102a4c]">Why the Emitter Follower (CC) is much faster than CE:</strong> In a Common-Collector stage, the collector connects directly to AC ground, so <KatexExpr latex="C_\mu" className="text-[12.5px]" /> experiences <strong>zero Miller multiplication</strong>. Meanwhile, the emitter tracks the base with non-inverting near-unity gain (<KatexExpr latex="A_v \approx +1" className="text-[12.5px]" />), keeping only a tiny AC voltage across <KatexExpr latex="C_\pi" className="text-[12.5px]" /> (bootstrapping). Consequently, its upper cutoff frequency <KatexExpr latex="f_H" className="text-[12.5px]" /> is typically <strong>10× to 50× wider</strong> than a comparable CE amplifier.
        </p>
        <p className="text-xs text-slate-600">
          <strong className="text-[#102a4c]">Symbols:</strong>{' '}
          <KatexExpr latex="R'_{\mathrm{sig}} = (R_{\mathrm{sig}} \parallel R_B) + r_x" className="text-[12px]" /> (source resistance at <KatexExpr latex="B'" className="text-[11.5px]" />),{' '}
          <KatexExpr latex="R'_L = R_E \parallel R_L \parallel r_o" className="text-[12px]" /> (effective emitter load),{' '}
          <KatexExpr latex="R_{ib}" className="text-[12px]" /> (input resistance into <KatexExpr latex="B'" className="text-[11.5px]" />),{' '}
          <KatexExpr latex="R_{\mu 0}, R_{\pi 0}" className="text-[12px]" /> (OCTC resistances across <KatexExpr latex="C_\mu, C_\pi" className="text-[11.5px]" />), and{' '}
          <KatexExpr latex="\omega_Z = g_m/C_\pi \approx 1/(r_e C_\pi)" className="text-[12px]" /> (left-half-plane zero).
        </p>
      </div>

      {/* ==================== SECTION 1: SCHEMATIC & HYBRID-PI ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              1. High-Frequency Emitter Follower &amp; Hybrid-π Model
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Toggle between the biased Common-Collector stage and its high-frequency hybrid-π small-signal equivalent.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-white border border-slate-300 rounded-lg"
            role="tablist"
            aria-label="Select Emitter Follower schematic view"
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
              1. Full CC Stage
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
              <CcHighFreqCircuitSvg view={viewTab} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
            <div className="space-y-1.5 lg:pr-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-600" />
                NO MILLER MULTIPLICATION (<MathFormula formula="Cµ" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Because the collector connects directly to <MathFormula formula="+VCC" /> (AC ground), <MathFormula formula="Cµ" /> shunts directly from <MathFormula formula="B'" /> to ground with zero gain multiplication!
              </p>
            </div>

            <div className="space-y-1.5 lg:px-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-emerald-600" />
                BOOTSTRAPPED <MathFormula formula="Cπ" /> (<MathFormula formula="Av ≈ +1" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Since emitter voltage <MathFormula formula="vo" /> follows <MathFormula formula="vb'" /> (<MathFormula formula="vo/vb' ≈ +0.98" />), very little AC voltage drops across <MathFormula formula="Cπ" />, shrinking its Miller effect to nearly zero.
              </p>
            </div>

            <div className="space-y-1.5 lg:pl-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-amber-600" />
                LHP ZERO AT <MathFormula formula="fZ ≈ fT" />
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Feedforward current through <MathFormula formula="Cπ" /> flows <em>in phase</em> with <MathFormula formula="gm·vπ" />, producing a left-half-plane zero at <MathFormula formula="ωZ = 1/(re·Cπ)" /> instead of a RHP zero.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: DERIVATION BOARD ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Emitter Follower High-Frequency Analysis &amp; OCTC Derivations
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step through midband follower gain, Miller bootstrapping of <MathFormula formula="Cπ" />, OCTC resistances <MathFormula formula="Rµ0, Rπ0" />, and the exact transfer function, or open the{' '}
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
                    LABORATORY EXERCISE · CC VS CE BODE COMPARISON
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {CC_DERIV_STEPS.indexOf(derivTab) + 1} OF 4 · {derivTab === 'midband' ? 'MIDBAND GAIN AM' : derivTab === 'nomiller' ? 'WHY MILLER VANISHES' : derivTab === 'octc' ? 'OCTC Rµ0 & Rπ0' : 'EXACT 2-POLE + LHP ZERO'}
                  </>
                )}
              </div>
              {derivTab !== 'lab' && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = CC_DERIV_STEPS.indexOf(derivTab);
                    setDerivTab(CC_DERIV_STEPS[(idx + 1) % CC_DERIV_STEPS.length]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {derivTab === 'exact' ? 'Replay 1 → 4' : `Next Step (${CC_DERIV_STEPS.indexOf(derivTab) + 2}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="Emitter Follower high-frequency derivations or Laboratory Exercise"
            >
              {[
                { id: 'midband' as Exclude<CcDerivTab, 'lab'>, label: '1. Midband Gain AM' },
                { id: 'nomiller' as Exclude<CcDerivTab, 'lab'>, label: '2. Why Miller Vanishes' },
                { id: 'octc' as Exclude<CcDerivTab, 'lab'>, label: '3. OCTC Rµ0 & Rπ0' },
                { id: 'exact' as Exclude<CcDerivTab, 'lab'>, label: '4. Exact 2-Pole + LHP Zero' },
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
                heading="Midband Gain AM & Impedances of the Emitter Follower"
                subtitle="Objective: Find the midband voltage gain, input resistance, and output resistance with external coupling caps shorted and Cπ, Cµ open."
                steps={[
                  {
                    label: 'Apply the emitter reflection rule to find input resistance Rib at node B′',
                    equation: (
                      <KatexExpr
                        latex="R_{ib} = r_\pi + (\beta_0 + 1)R'_L, \qquad R'_L = R_E \parallel R_L \parallel r_o"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'High input impedance',
                    supportNote:
                      'Because emitter current is (β0 + 1) times base current, R′L reflects into the base scaled up by (β0 + 1)—typically 100 kΩ to 500 kΩ.',
                  },
                  {
                    label: 'Apply voltage division from vs to B′ and then from B′ to emitter output vo',
                    equation: (
                      <KatexExpr
                        latex="A_M = \frac{v_o}{v_s} = \frac{R_B}{R_{\mathrm{sig}} + R_B}\cdot\frac{(\beta_0 + 1)R'_L}{R'_{\mathrm{sig}} + r_\pi + (\beta_0 + 1)R'_L}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Non-inverting near-unity gain',
                    supportNote: 'Since (β0 + 1)R′L usually dominates the denominator, AM ≈ +0.90 to +0.99 with 0° phase shift.',
                  },
                  {
                    label: 'Compute small-signal output resistance Ro looking back into the emitter',
                    equation: (
                      <KatexExpr
                        latex="R_o = R_E \parallel \left(r_e + \frac{R'_{\mathrm{sig}}}{\beta_0 + 1}\right)"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Low output impedance',
                    supportNote: 'Base-side source resistance divides down by (β0 + 1), making the Emitter Follower an excellent voltage buffer.',
                  },
                ]}
                finalLabel="Midband Emitter Follower Summary"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="R_i = R_B \parallel [r_\pi + (\beta_0 + 1)R'_L], \quad R_o \approx r_e + \frac{R'_{\mathrm{sig}}}{\beta_0 + 1}, \quad A_M \approx +1"
                      className="text-[13px] sm:text-[14px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> The Emitter Follower sacrifices voltage gain (<KatexExpr latex="A_M \approx +1" className="text-[12.5px]" />) to provide high input impedance, low output impedance, and wide bandwidth.
                  </p>
                }
              />
            )}

            {derivTab === 'nomiller' && (
              <DerivationBoard
                heading="Why Miller Multiplication Vanishes in an Emitter Follower"
                subtitle="Objective: Determine the effective input capacitance seen at B′ from both Cµ and Cπ compared with a CE amplifier."
                steps={[
                  {
                    label: 'Evaluate current through collector-base capacitance Cµ (collector is AC ground)',
                    equation: (
                      <KatexExpr
                        latex="I_\mu = s\,C_\mu\,(V_{b'} - 0) = s\,C_\mu V_{b'} \implies C_{M,\mu} = C_\mu"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Multiplier equals 1',
                    supportNote: 'Because the collector sits at 0 V AC, there is no inverting voltage swing across Cµ to magnify it.',
                  },
                  {
                    label: 'Evaluate current through Cπ using the stage gain Av = vo/vb′ ≈ gmR′L / (1 + gmR′L)',
                    equation: (
                      <KatexExpr
                        latex="I_\pi = s\,C_\pi(V_{b'} - V_o) = s\,C_\pi(1 - A_v)V_{b'} \approx s\left(\frac{C_\pi}{1 + g_m R'_L}\right)V_{b'}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Bootstrapping shrinks Cπ',
                    supportNote:
                      'If gm·R′L = 80 and Cπ = 6 pF, the effective input load from Cπ drops to only 6/81 = 0.074 pF!',
                  },
                ]}
                finalLabel="Effective Input Capacitance: CC vs. CE"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="C_{\mathrm{in}}(\mathrm{CC}) \approx C_\mu + \frac{C_\pi}{1 + g_m R'_L} \;\ll\; C_{\mathrm{in}}(\mathrm{CE}) = C_\pi + C_\mu(1 + g_m R'_L)"
                      className="text-[13px] sm:text-[14px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Unlike the inverting CE stage where <KatexExpr latex="C_\mu" className="text-[12.5px]" /> is multiplied by <KatexExpr latex="1 + g_m R'_L" className="text-[12.5px]" />, the non-inverting CC stage keeps <KatexExpr latex="C_\mu" className="text-[12.5px]" /> unmultiplied and shrinks <KatexExpr latex="C_\pi" className="text-[12.5px]" /> by the same factor.
                  </p>
                }
              />
            )}

            {derivTab === 'octc' && (
              <DerivationBoard
                heading="Open-Circuit Time Constants (Rµ0 and Rπ0)"
                subtitle="Objective: Derive the exact Thévenin resistance seen across Cµ and Cπ using KCL with the other capacitor open-circuited."
                steps={[
                  {
                    label: 'Resistance Rµ0 seen by Cµ (with Cπ open and vs = 0)',
                    equation: (
                      <KatexExpr
                        latex="R_{\mu 0} = R'_{\mathrm{sig}} \parallel \bigl[r_\pi + (\beta_0 + 1)R'_L\bigr] \approx R'_{\mathrm{sig}}"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Source-limited for high Rsig',
                    supportNote:
                      'Because rπ + (β0 + 1)R′L is much larger than R′sig, Cµ sees essentially R′sig = (Rsig ∥ RB) + rx.',
                  },
                  {
                    label: 'Apply test source vx across B′–E (with Cµ open) to derive Rπ0 via KCL',
                    equation: (
                      <KatexExpr
                        latex="g_m v_x = \frac{v_E}{R'_L} + \frac{v_{B'}}{R'_{\mathrm{sig}}},\;\; v_{B'} = v_E + v_x \implies \frac{v_{B'}}{R'_{\mathrm{sig}}} = v_x\frac{1 + g_m R'_L}{R'_{\mathrm{sig}} + R'_L}"
                        className="text-[12.5px] sm:text-[13.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Add current through rπ',
                    supportNote: 'Total test current is it = vx/rπ + vB′/R′sig, placing rπ in parallel with (R′sig + R′L)/(1 + gm·R′L).',
                  },
                  {
                    label: 'Simplify Rπ0 and form the overall OCTC upper cutoff frequency fH',
                    equation: (
                      <KatexExpr
                        latex="R_{\pi 0} = r_\pi \parallel \frac{R'_{\mathrm{sig}} + R'_L}{1 + g_m R'_L} \approx \frac{1}{g_m} + \frac{R'_{\mathrm{sig}}}{g_m R'_L} \quad (\text{when } g_m R'_L \gg 1,\; r_\pi \gg R_{\pi 0})"
                        className="text-[12px] sm:text-[13px] font-semibold"
                      />
                    ),
                    supportTitle: 'Only tens of ohms',
                    supportNote: 'Both R′sig and R′L are divided down by (1 + gm·R′L), keeping τπ0 = Rπ0·Cπ remarkably small.',
                  },
                ]}
                finalLabel="Final CC OCTC Bandwidth Expression"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="\tau_{\mathrm{CC}} = R_{\mu 0} C_\mu + R_{\pi 0} C_\pi \implies f_{H,\mathrm{OCTC}} = \frac{1}{2\pi\,(R_{\mu 0} C_\mu + R_{\pi 0} C_\pi)}"
                      className="text-[13.5px] sm:text-[14.5px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Because <KatexExpr latex="R_{\pi 0}" className="text-[12.5px]" /> is strongly reduced by emitter feedback, <KatexExpr latex="f_H" className="text-[12.5px]" /> in a practical Emitter Follower is typically dominated by <KatexExpr latex="R'_{\mathrm{sig}} C_\mu" className="text-[12.5px]" /> rather than <KatexExpr latex="C_\pi" className="text-[12.5px]" />.
                  </p>
                }
              />
            )}

            {derivTab === 'exact' && (
              <div className="rounded-xl bg-white border border-indigo-200 p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#102a4c]">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  Exact CC Two-Pole + LHP Zero Transfer Function
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                    <div className="font-bold text-slate-900">1. Exact Normalized Response</div>
                    <MathFormula
                      formula="H(s) = AM · (1 + s / ωZ) / (1 + b1·s + b2·s²)"
                      display
                    />
                    <p className="text-slate-600 leading-relaxed">
                      Here <MathFormula formula="ωZ = (gm + 1/rπ) / Cπ = 1 / (re·Cπ) ≈ ωT" /> is a <strong>Left-Half-Plane (LHP) zero</strong>, and <MathFormula formula="b1 = Rµ0·Cµ + Rπ0·Cπ" />.
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                    <div className="font-bold text-slate-900">2. Complex-Pole Possibility &amp; Input Stability</div>
                    <MathFormula
                      formula="b2 = (R'sig · R'L · rπ · Cµ · Cπ) / [rπ + R'sig + (β0 + 1)R'L]"
                      display
                    />
                    <p className="text-slate-600 leading-relaxed">
                      Because <MathFormula formula="Cπ" /> is not heavily Miller-separated from <MathFormula formula="Cµ" />, <MathFormula formula="b1²" /> can approach <MathFormula formula="4·b2" /> at large <MathFormula formula="Rsig" />, causing slight peaking before rolling off at <MathFormula formula="-20 dB/dec" /> (due to the LHP zero).
                    </p>
                  </div>
                </div>
              </div>
            )}
            {derivTab === 'lab' && (
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: Emitter Follower (CC) vs CE High-Frequency Bode Comparison
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Using the exact same BJT (<MathFormula formula="IC, β0, Cπ, Cµ" />), <MathFormula formula="Rsig" />, and <MathFormula formula="R'L" />, compare the Emitter Follower (solid emerald) against a CE amplifier (dashed rose).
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
                +{labCalc.amCc.toFixed(3)} V/V
              </div>
              <div className="text-[11px] font-mono text-slate-500">
                {labCalc.amCcDb.toFixed(2)} dB · Rib = {(labCalc.rInBaseCC / 1000).toFixed(0)} kΩ
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-emerald-900 uppercase">
                Exact CC <MathFormula formula="fH(CC)" className="normal-case text-emerald-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-emerald-950 tabular-nums">
                {fmtFreq(labCalc.fHExactCc)}
              </div>
              <div className="text-[11px] font-mono text-emerald-700">
                OCTC: {fmtFreq(labCalc.fHOctcCc)}
              </div>
            </div>

            <div className="rounded-xl bg-rose-50/70 border border-rose-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-rose-900 uppercase">
                Same-BJT CE <MathFormula formula="fH(CE)" className="normal-case text-rose-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-rose-950 tabular-nums">
                {fmtFreq(labCalc.fHExactCe)}
              </div>
              <div className="text-[11px] font-mono text-rose-700">
                CC is {labCalc.bwRatio.toFixed(1)}× wider
              </div>
            </div>

            <div className="rounded-xl bg-sky-50/70 border border-sky-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-sky-900 uppercase">
                OCTC <MathFormula formula="Rµ0 · Cµ" className="normal-case text-sky-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-sky-950 tabular-nums">
                {labCalc.tauMuNs.toFixed(2)} ns
              </div>
              <div className="text-[11px] font-mono text-sky-700">
                Rµ0 = {labCalc.rMu0Cc.toFixed(0)} Ω
              </div>
            </div>

            <div className="col-span-2 lg:col-span-1 rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-amber-900 uppercase">
                OCTC <MathFormula formula="Rπ0 · Cπ" className="normal-case text-amber-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-amber-950 tabular-nums">
                {labCalc.tauPiNs.toFixed(2)} ns
              </div>
              <div className="text-[11px] font-mono text-amber-800">
                Rπ0 = {labCalc.rPi0Cc.toFixed(1)} Ω · fZ = {fmtFreq(labCalc.fZCc)}
              </div>
            </div>
          </div>

          {/* Normalized Bode Plot: CC vs CE */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
                NORMALIZED GAIN ROLLOFF: EMITTER FOLLOWER (SOLID) VS CE AMPLIFIER (DASHED)
              </span>
              <span className="font-mono text-emerald-700 font-semibold">
                Bandwidth Advantage = {labCalc.bwRatio.toFixed(1)}×
              </span>
            </div>

            <svg
              viewBox="0 0 595 214"
              className="w-full max-h-[250px] h-auto block mx-auto"
              role="img"
              aria-label="Normalized high-frequency Bode comparison showing Emitter Follower bandwidth far exceeding Common-Emitter bandwidth"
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

              {/* CE Dashed Curve */}
              <path
                d={labCalc.cePath}
                fill="none"
                stroke="#e11d48"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />
              <circle cx={labCalc.fHCeX} cy={labCalc.minus3Y} r="4.2" fill="#e11d48" />
              <text x={Math.max(85, labCalc.fHCeX - 6)} y="66" textAnchor="end" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('fH(CE)', 9.5)} = {fmtFreq(labCalc.fHExactCe)}
              </text>

              {/* CC Solid Curve */}
              <path
                d={labCalc.ccPath}
                fill="none"
                stroke="#059669"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <line x1={labCalc.fHCcX} y1={labCalc.minus3Y} x2={labCalc.fHCcX} y2="176" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 2" />
              <circle cx={labCalc.fHCcX} cy={labCalc.minus3Y} r="4.8" fill="#059669" />
              <text x={Math.min(460, labCalc.fHCcX + 6)} y="54" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('fH(CC)', 10)} = {fmtFreq(labCalc.fHExactCc)}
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
                EMITTER FOLLOWER &amp; TRANSISTOR CONTROLS
              </div>
              <span className="text-[11px] font-mono text-slate-600">
                gm = {labCalc.gmMs.toFixed(1)} mA/V · rπ = {labCalc.rPi.toFixed(0)} Ω
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t24-rsig">Source <MathFormula formula="Rsig" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rSigOhm} Ω</span>
                </div>
                <input
                  id="t24-rsig"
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
                  <label htmlFor="t24-rb">Bias <MathFormula formula="RB = R1∥R2" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rBiasKohm} kΩ</span>
                </div>
                <input
                  id="t24-rb"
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
                  <label htmlFor="t24-rx">Spreading <MathFormula formula="rx" /></label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">{rxOhm} Ω</span>
                </div>
                <input
                  id="t24-rx"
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
                  <label htmlFor="t24-ic">Collector <MathFormula formula="IC" /></label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">{icMa.toFixed(1)} mA</span>
                </div>
                <input
                  id="t24-ic"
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
                  <label htmlFor="t24-beta">Beta <MathFormula formula="β0" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{beta0}</span>
                </div>
                <input
                  id="t24-beta"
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
                  <label htmlFor="t24-cpi">Base-Emitter <MathFormula formula="Cπ" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{cPiPf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t24-cpi"
                  type="range"
                  min={0.5}
                  max={20.0}
                  step={0.5}
                  value={cPiPf}
                  onChange={(e) => setCPiPf(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t24-cmu">Collector-Base <MathFormula formula="Cµ" /></label>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{cMuPf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t24-cmu"
                  type="range"
                  min={0.1}
                  max={5.0}
                  step={0.1}
                  value={cMuPf}
                  onChange={(e) => setCMuPf(parseFloat(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t24-rl">Emitter Load <MathFormula formula="R'L = RE∥RL" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{rLPrimeKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t24-rl"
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
              Why Followers Are Fast Buffers:
            </span>
            <span className="text-slate-200">
              Because <MathFormula formula="Rµ0 ≈ R'sig" /> (no Miller factor!) and <MathFormula formula="Rπ0" /> is only tens of ohms, an Emitter Follower maintains near-unity gain over a bandwidth an order of magnitude wider than a CE amplifier!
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
