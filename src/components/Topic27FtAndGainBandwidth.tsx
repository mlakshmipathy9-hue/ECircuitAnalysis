import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Cpu,
  Gauge,
  Layers,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import { MathFormula, renderSvgNotation } from './MathFormula';
import { DerivationBoard, EqBox, KatexExpr } from './DerivationBoard';

interface Topic27FtAndGainBandwidthProps {
  onAskTutor: (prompt: string) => void;
}

type TestViewTab = 'bjt' | 'mosfet';
type DerivTab = 'fbeta' | 'ft' | 'mosfet' | 'gbw' | 'lab';
const FT_DERIV_STEPS: Exclude<DerivTab, 'lab'>[] = ['fbeta', 'ft', 'mosfet', 'gbw'];

/* ============================================================================
 * 1. SHORT-CIRCUIT CURRENT GAIN TEST CIRCUIT SVGs (BJT & MOSFET)
 * ==========================================================================*/
const ShortCircuitTestSvg: React.FC<{ view: TestViewTab }> = ({ view }) => {
  if (view === 'bjt') {
    return (
      <svg
        viewBox="0 0 780 270"
        className="w-full h-auto block"
        role="img"
        aria-label="BJT short-circuit current gain hfe test circuit with collector AC shorted to emitter ground, placing Cpi and Cmu in parallel"
      >
        <line x1="36" y1="226" x2="736" y2="226" stroke="#1e293b" strokeWidth="2.4" />
        <text x="386" y="250" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          EMITTER &amp; AC OUTPUT SHORT-CIRCUIT GROUND (vce = 0)
        </text>

        {/* Input Base current source Ib */}
        <circle cx="88" cy="148" r="17" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
        <line x1="88" y1="158" x2="88" y2="136" stroke="#4f46e5" strokeWidth="1.8" />
        <polygon points="83,142 93,142 88,133" fill="#4f46e5" />
        <line x1="88" y1="165" x2="88" y2="226" stroke="#334155" strokeWidth="2" />
        <line x1="88" y1="131" x2="88" y2="76" stroke="#4f46e5" strokeWidth="2" />
        <line x1="88" y1="76" x2="420" y2="76" stroke="#1e293b" strokeWidth="2.2" />
        <text x="64" y="152" textAnchor="end" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Ib', 12)}
        </text>
        <polygon points="134,71 144,76 134,81" fill="#4f46e5" />
        <text x="139" y="62" textAnchor="middle" fill="#4338ca" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Ib →', 10.5)}
        </text>

        {/* Node B / B' */}
        <circle cx="206" cy="76" r="4" fill="#0284c7" />
        <text x="206" y="61" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Base B (vπ)
        </text>

        {/* r_pi shunt */}
        <line x1="206" y1="76" x2="206" y2="122" stroke="#1e293b" strokeWidth="2" />
        <rect x="195" y="122" width="22" height="52" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <line x1="206" y1="174" x2="206" y2="226" stroke="#1e293b" strokeWidth="2" />
        <text x="186" y="152" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('rπ', 11.5)}
        </text>

        {/* C_pi shunt */}
        <circle cx="304" cy="76" r="3.6" fill="#059669" />
        <line x1="304" y1="76" x2="304" y2="138" stroke="#059669" strokeWidth="2.2" />
        <line x1="286" y1="138" x2="322" y2="138" stroke="#059669" strokeWidth="3.2" />
        <line x1="286" y1="148" x2="322" y2="148" stroke="#059669" strokeWidth="3.2" />
        <line x1="304" y1="148" x2="304" y2="226" stroke="#059669" strokeWidth="2.2" />
        <text x="280" y="147" textAnchor="end" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cπ', 11.5)}
        </text>

        {/* C_mu bridging B to Collector C (now at AC GND!) */}
        <circle cx="420" cy="76" r="3.6" fill="#e11d48" />
        <line x1="420" y1="76" x2="482" y2="76" stroke="#e11d48" strokeWidth="2.2" />
        <line x1="482" y1="60" x2="482" y2="92" stroke="#e11d48" strokeWidth="3.2" />
        <line x1="492" y1="60" x2="492" y2="92" stroke="#e11d48" strokeWidth="3.2" />
        <line x1="492" y1="76" x2="554" y2="76" stroke="#e11d48" strokeWidth="2.2" />
        <text x="487" y="49" textAnchor="middle" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cµ (to AC GND)', 11)}
        </text>

        {/* Collector node & gm*v_pi */}
        <circle cx="554" cy="76" r="4.2" fill="#e11d48" />
        <text x="554" y="61" textAnchor="middle" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Collector C
        </text>

        <line x1="554" y1="76" x2="554" y2="118" stroke="#1e293b" strokeWidth="2" />
        <polygon points="554,118 576,144 554,170 532,144" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
        <line x1="554" y1="132" x2="554" y2="156" stroke="#4f46e5" strokeWidth="1.8" />
        <polygon points="549,150 559,150 554,159" fill="#4f46e5" />
        <line x1="554" y1="170" x2="554" y2="226" stroke="#1e293b" strokeWidth="2" />
        <text x="526" y="148" textAnchor="end" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm·vπ', 11)}
        </text>

        {/* AC Short Wire from C down to GND measuring Ic */}
        <line x1="554" y1="76" x2="674" y2="76" stroke="#059669" strokeWidth="2.8" />
        <line x1="674" y1="76" x2="674" y2="226" stroke="#059669" strokeWidth="2.8" />
        <polygon points="669,144 679,144 674,154" fill="#059669" />
        <rect x="616" y="128" width="118" height="36" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
        <text x="675" y="143" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC SHORT
        </text>
        <text x="675" y="157" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Ic (vce = 0)', 10)}
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 780 270"
      className="w-full h-auto block"
      role="img"
      aria-label="MOSFET short-circuit current gain fT test circuit with drain AC shorted to source ground, putting Cgs and Cgd in parallel"
    >
      <line x1="36" y1="226" x2="736" y2="226" stroke="#1e293b" strokeWidth="2.4" />
      <text x="386" y="250" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        SOURCE &amp; AC OUTPUT SHORT-CIRCUIT GROUND (vds = 0)
      </text>

      {/* Input Gate current source Ig */}
      <circle cx="96" cy="148" r="17" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <line x1="96" y1="158" x2="96" y2="136" stroke="#4f46e5" strokeWidth="1.8" />
      <polygon points="91,142 101,142 96,133" fill="#4f46e5" />
      <line x1="96" y1="165" x2="96" y2="226" stroke="#334155" strokeWidth="2" />
      <line x1="96" y1="131" x2="96" y2="76" stroke="#4f46e5" strokeWidth="2" />
      <line x1="96" y1="76" x2="420" y2="76" stroke="#1e293b" strokeWidth="2.2" />
      <text x="72" y="152" textAnchor="end" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ig', 12)}
      </text>

      {/* Open Gate Note (No rpi!) */}
      <rect x="148" y="118" width="116" height="48" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="4 3" />
      <text x="206" y="139" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Gate DC Open
      </text>
      <text x="206" y="155" textAnchor="middle" fill="#64748b" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('rπ → ∞ (fβ = 0)', 9.5)}
      </text>

      {/* Cgs shunt */}
      <circle cx="316" cy="76" r="3.6" fill="#059669" />
      <line x1="316" y1="76" x2="316" y2="138" stroke="#059669" strokeWidth="2.2" />
      <line x1="298" y1="138" x2="334" y2="138" stroke="#059669" strokeWidth="3.2" />
      <line x1="298" y1="148" x2="334" y2="148" stroke="#059669" strokeWidth="3.2" />
      <line x1="316" y1="148" x2="316" y2="226" stroke="#059669" strokeWidth="2.2" />
      <text x="292" y="147" textAnchor="end" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Cgs', 11.5)}
      </text>

      {/* Cgd bridging G to Drain D (AC GND) */}
      <circle cx="420" cy="76" r="3.6" fill="#e11d48" />
      <line x1="420" y1="76" x2="482" y2="76" stroke="#e11d48" strokeWidth="2.2" />
      <line x1="482" y1="60" x2="482" y2="92" stroke="#e11d48" strokeWidth="3.2" />
      <line x1="492" y1="60" x2="492" y2="92" stroke="#e11d48" strokeWidth="3.2" />
      <line x1="492" y1="76" x2="554" y2="76" stroke="#e11d48" strokeWidth="2.2" />
      <text x="487" y="49" textAnchor="middle" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Cgd (to AC GND)', 11)}
      </text>

      {/* Drain node & gm*vgs */}
      <circle cx="554" cy="76" r="4.2" fill="#e11d48" />
      <text x="554" y="61" textAnchor="middle" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Drain D
      </text>

      <line x1="554" y1="76" x2="554" y2="118" stroke="#1e293b" strokeWidth="2" />
      <polygon points="554,118 576,144 554,170 532,144" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <line x1="554" y1="132" x2="554" y2="156" stroke="#4f46e5" strokeWidth="1.8" />
      <polygon points="549,150 559,150 554,159" fill="#4f46e5" />
      <line x1="554" y1="170" x2="554" y2="226" stroke="#1e293b" strokeWidth="2" />
      <text x="526" y="148" textAnchor="end" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('gm·vgs', 11)}
      </text>

      {/* AC Short Wire from D down to GND measuring Id */}
      <line x1="554" y1="76" x2="674" y2="76" stroke="#059669" strokeWidth="2.8" />
      <line x1="674" y1="76" x2="674" y2="226" stroke="#059669" strokeWidth="2.8" />
      <polygon points="669,144 679,144 674,154" fill="#059669" />
      <rect x="616" y="128" width="118" height="36" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
      <text x="675" y="143" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        AC SHORT
      </text>
      <text x="675" y="157" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Id (vds = 0)', 10)}
      </text>
    </svg>
  );
};

export const Topic27FtAndGainBandwidth: React.FC<Topic27FtAndGainBandwidthProps> = ({
  onAskTutor,
}) => {
  const [testView, setTestView] = useState<TestViewTab>('bjt');
  const [derivTab, setDerivTab] = useState<DerivTab>('fbeta');

  // Interactive Lab State: BJT f_beta, f_T & Amplifier Gain-Bandwidth Product (GBW)
  const [icMa, setIcMa] = useState<number>(1.5);
  const [beta0, setBeta0] = useState<number>(120);
  const [tauFPs, setTauFPs] = useState<number>(25); // ps
  const [cjePf, setCjePf] = useState<number>(1.8);
  const [cmuPf, setCmuPf] = useState<number>(0.6);
  const [rSigKohm, setRSigKohm] = useState<number>(1.0);
  const [rLPrimeKohm, setRLPrimeKohm] = useState<number>(3.0);
  const [cLoadPf, setCLoadPf] = useState<number>(1.5);

  const labCalc = useMemo(() => {
    const vt = 0.026;
    const ic = icMa * 1e-3;
    const gm = ic / vt; // A/V
    const rPi = beta0 / gm;

    const cDe = tauFPs * 1e-12 * gm;
    const cJe = cjePf * 1e-12;
    const cPi = cDe + cJe;
    const cMu = cmuPf * 1e-12;

    // 1. fT and f_beta
    const fT = gm / (2 * Math.PI * (cPi + cMu));
    const fBeta = fT / beta0;

    // 2. Single-stage CE Amplifier GBW Trade-off (with nominal R'L, 0.5*R'L, 2*R'L)
    const rSig = rSigKohm * 1e3;
    const cL = cLoadPf * 1e-12;

    const evalCeStage = (rL: number) => {
      const am = (rPi / (rSig + rPi)) * gm * rL;
      const rIn = (rSig * rPi) / (rSig + rPi);
      const cMiller = cMu * (1 + gm * rL);
      const b1 = rIn * (cPi + cMiller) + rL * (cMu + cL);
      const fH = 1 / (2 * Math.PI * b1);
      const gbw = am * fH;
      return { am, cMillerPf: cMiller * 1e12, fH, gbw };
    };

    const nom = evalCeStage(rLPrimeKohm * 1e3);
    const lowLoad = evalCeStage(0.5 * rLPrimeKohm * 1e3);
    const highLoad = evalCeStage(2.0 * rLPrimeKohm * 1e3);

    // Left Plot: |hfe(f)| in dB from 100 kHz (10^5) to 10 GHz (10^10)
    const x0 = 52;
    const wPlot = 468;
    const yTop = 22;
    const yBot = 178;

    const dbToYLeft = (db: number) => {
      const clamped = Math.max(-10, Math.min(54, db));
      return yTop + ((54 - clamped) / 64) * (yBot - yTop);
    };
    const freqToXLeft = (hz: number) =>
      Math.max(
        x0 + 2,
        Math.min(x0 + wPlot - 2, x0 + ((Math.log10(Math.max(1e5, hz)) - 5) / 5) * wPlot)
      );

    const hfePts: string[] = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const f = Math.pow(10, 5 + frac * 5);
      const mag = beta0 / Math.sqrt(1 + (f / fBeta) * (f / fBeta));
      const db = 20 * Math.log10(Math.max(1e-3, mag));
      hfePts.push(
        `${i === 0 ? 'M' : 'L'} ${(x0 + frac * wPlot).toFixed(1)} ${dbToYLeft(db).toFixed(1)}`
      );
    }

    // Right Plot: |Av(f)| GBW Trade-off from 10 kHz (10^4) to 1 GHz (10^9)
    const dbToYRight = (db: number) => {
      const clamped = Math.max(0, Math.min(60, db));
      return yTop + ((60 - clamped) / 60) * (yBot - yTop);
    };
    const freqToXRight = (hz: number) =>
      Math.max(
        x0 + 2,
        Math.min(x0 + wPlot - 2, x0 + ((Math.log10(Math.max(1e4, hz)) - 4) / 5) * wPlot)
      );

    const buildAvCurve = (am: number, fH: number) => {
      const pts: string[] = [];
      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const f = Math.pow(10, 4 + frac * 5);
        const mag = am / Math.sqrt(1 + (f / fH) * (f / fH));
        const db = 20 * Math.log10(Math.max(1e-3, mag));
        pts.push(
          `${i === 0 ? 'M' : 'L'} ${(x0 + frac * wPlot).toFixed(1)} ${dbToYRight(db).toFixed(1)}`
        );
      }
      return pts.join(' ');
    };

    return {
      gmMs: gm * 1e3,
      rPiOhm: rPi,
      cDePf: cDe * 1e12,
      cPiPf: cPi * 1e12,
      fT,
      fBeta,
      nom,
      lowLoad,
      highLoad,
      betaDb: 20 * Math.log10(beta0),
      hfePath: hfePts.join(' '),
      zeroDbYLeft: dbToYLeft(0),
      minus3BetaYLeft: dbToYLeft(20 * Math.log10(beta0) - 3),
      fBetaX: freqToXLeft(fBeta),
      fTX: freqToXLeft(fT),
      avNomPath: buildAvCurve(nom.am, nom.fH),
      avLowPath: buildAvCurve(lowLoad.am, lowLoad.fH),
      avHighPath: buildAvCurve(highLoad.am, highLoad.fH),
      fHNomX: freqToXRight(nom.fH),
      gbwX: freqToXRight(nom.gbw),
      zeroDbYRight: dbToYRight(0),
      nomMinus3Y: dbToYRight(20 * Math.log10(Math.max(1, nom.am)) - 3),
    };
  }, [icMa, beta0, tauFPs, cjePf, cmuPf, rSigKohm, rLPrimeKohm, cLoadPf]);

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
            2.7 fβ, fT and Gain-Bandwidth Product
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            How short-circuit current gain <MathFormula formula="|hfe(jω)|" /> rolls off from <MathFormula formula="β0" /> at <MathFormula formula="fβ" /> down to unity at the transition frequency <MathFormula formula="fT" />, and why <MathFormula formula="GBW = |Av0| · fH" /> governs the gain-versus-bandwidth trade-off.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Derive fβ and fT from the BJT short-circuit current gain hfe(jω), explain how fT varies with collector bias current IC, and derive the Gain-Bandwidth Product (GBW) trade-off in single-stage amplifiers.'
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
          <strong className="text-[#102a4c]">Physical meaning of high-frequency speed metrics:</strong> To compare transistors independently of external load resistors, engineers short the output to AC ground (eliminating Miller multiplication) and measure the short-circuit current gain <KatexExpr latex="|h_{fe}(jf)|" className="text-[12.5px]" />. In a BJT, this gain stays flat at <KatexExpr latex="\beta_0" className="text-[12.5px]" /> until the <strong>beta cutoff frequency</strong> <KatexExpr latex="f_\beta" className="text-[12.5px]" />, then falls at −20 dB/decade until it reaches unity (0 dB) at the <strong>transition frequency</strong> <KatexExpr latex="f_T" className="text-[12.5px]" />. In a complete amplifier stage, the <strong>Gain-Bandwidth Product</strong> (<KatexExpr latex="\mathrm{GBW} = |A_{v0}| f_H" className="text-[12.5px]" />) captures the fundamental trade-off between voltage gain and bandwidth.
        </p>
        <p className="text-xs text-slate-600">
          <strong className="text-[#102a4c]">Symbols:</strong>{' '}
          <KatexExpr latex="\beta_0 = h_{fe0} = g_m r_\pi" className="text-[12px]" /> (low-frequency current gain),{' '}
          <KatexExpr latex="f_\beta" className="text-[12px]" /> (−3 dB corner of <KatexExpr latex="|h_{fe}|" className="text-[11.5px]" />),{' '}
          <KatexExpr latex="f_T" className="text-[12px]" /> (unity current-gain frequency),{' '}
          <KatexExpr latex="\tau_F" className="text-[12px]" /> (base transit time),{' '}
          <KatexExpr latex="V_{ov}" className="text-[12px]" /> (MOSFET overdrive voltage),{' '}
          <KatexExpr latex="L" className="text-[12px]" /> (channel length), and{' '}
          <KatexExpr latex="\mathrm{GBW} = |A_{v0}| f_H" className="text-[12px]" /> (voltage amplifier gain-bandwidth product).
        </p>
      </div>

      {/* ==================== SECTION 1: SHORT-CIRCUIT TEST CIRCUIT ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              1. Short-Circuit Current-Gain Test Circuit (<MathFormula formula="fβ" /> &amp; <MathFormula formula="fT" />)
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Shorting the output port to AC ground eliminates Miller multiplication and isolates intrinsic transistor speed.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-white border border-slate-300 rounded-lg"
            role="tablist"
            aria-label="Select transistor short-circuit fT test circuit"
          >
            <button
              type="button"
              role="tab"
              aria-selected={testView === 'bjt'}
              onClick={() => setTestView('bjt')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                testView === 'bjt'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              1. BJT Test (vce = 0)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={testView === 'mosfet'}
              onClick={() => setTestView('mosfet')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                testView === 'mosfet'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              2. MOSFET Test (vds = 0)
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <ShortCircuitTestSvg view={testView} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
            <div className="space-y-1.5 lg:pr-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-sky-600" />
                BETA CUTOFF <MathFormula formula="fβ" /> (BJT ONLY)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                The <MathFormula formula="-3 dB" /> corner frequency of <MathFormula formula="|hfe(jω)|" />, where reactance of <MathFormula formula="Cπ + Cµ" /> equals <MathFormula formula="rπ" />: <MathFormula formula="fβ = 1 / [2π·rπ·(Cπ + Cµ)]" />.
              </p>
            </div>

            <div className="space-y-1.5 lg:px-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                TRANSITION FREQUENCY <MathFormula formula="fT" />
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                The frequency where short-circuit current gain falls to unity (<MathFormula formula="|Ic/Ib| = 1" /> or <MathFormula formula="0 dB" />): <MathFormula formula="fT = β0·fβ = gm / [2π(Cπ + Cµ)]" />.
              </p>
            </div>

            <div className="space-y-1.5 lg:pl-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-600" />
                GAIN-BANDWIDTH PRODUCT
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                For a dominant-pole voltage amplifier, <MathFormula formula="GBW = |Av0| · fH" /> stays roughly constant as load <MathFormula formula="R'L" /> varies: doubling gain halves bandwidth.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: DERIVATION BOARD ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Derivations: <MathFormula formula="fβ" />, <MathFormula formula="fT" />, MOSFET <MathFormula formula="L^2" /> Scaling &amp; Gain-Bandwidth Product
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step from the BJT short-circuit hybrid-π equations to <MathFormula formula="fT" /> vs. bias current and amplifier <MathFormula formula="GBW" /> trade-offs, or open the{' '}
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
                    LABORATORY EXERCISE · fβ, fT &amp; GBW SIMULATOR
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {FT_DERIV_STEPS.indexOf(derivTab) + 1} OF 4 · {derivTab === 'fbeta' ? 'BJT hfe(s) & fβ' : derivTab === 'ft' ? 'TRANSITION FREQ fT' : derivTab === 'mosfet' ? 'MOSFET fT & L²' : 'GBW TRADE-OFF'}
                  </>
                )}
              </div>
              {derivTab !== 'lab' && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = FT_DERIV_STEPS.indexOf(derivTab);
                    setDerivTab(FT_DERIV_STEPS[(idx + 1) % FT_DERIV_STEPS.length]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {derivTab === 'gbw' ? 'Replay 1 → 4' : `Next Step (${FT_DERIV_STEPS.indexOf(derivTab) + 2}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="f_beta, f_T and GBW derivations or Laboratory Exercise"
            >
              {[
                { id: 'fbeta' as Exclude<DerivTab, 'lab'>, label: '1. BJT hfe(s) & fβ' },
                { id: 'ft' as Exclude<DerivTab, 'lab'>, label: '2. Transition Freq fT' },
                { id: 'mosfet' as Exclude<DerivTab, 'lab'>, label: '3. MOSFET fT & L²' },
                { id: 'gbw' as Exclude<DerivTab, 'lab'>, label: '4. GBW Trade-Off' },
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

            {derivTab === 'fbeta' && (
              <DerivationBoard
                heading="Deriving BJT Short-Circuit Current Gain hfe(s) and Beta Cutoff fβ"
                subtitle="Objective: Find the frequency fβ where short-circuit current gain drops 3 dB below β0, with collector AC-shorted to emitter (vce = 0)."
                steps={[
                  {
                    label: 'Compute base voltage vπ across rπ ∥ Cπ ∥ Cµ (since vce = 0 puts Cµ to ground)',
                    equation: (
                      <KatexExpr
                        latex="v_\pi = I_b \cdot \frac{r_\pi}{1 + s\,r_\pi(C_\pi + C_\mu)}"
                        className="text-[14.5px] sm:text-[15.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Zero collector swing removes Miller effect',
                    supportNote:
                      'Because vce = 0 across the AC short, Cµ connects directly from Base B to AC ground in parallel with Cπ.',
                  },
                  {
                    label: 'Write the short-circuit collector current Ic leaving the collector terminal',
                    equation: (
                      <KatexExpr
                        latex="I_c = (g_m - s C_\mu)v_\pi \approx g_m v_\pi \qquad (\omega \ll g_m / C_\mu)"
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Feedforward term is negligible below fT',
                    supportNote:
                      'Even up to f = fT, Cµ ≪ gm/ωT whenever Cπ > Cµ, so Ic ≈ gm·vπ remains highly accurate.',
                  },
                  {
                    label: 'Divide Ic by Ib and substitute β0 = gm·rπ',
                    equation: (
                      <KatexExpr
                        latex="h_{fe}(s) = \frac{I_c}{I_b} = \frac{g_m r_\pi}{1 + s\,r_\pi(C_\pi + C_\mu)} = \frac{\beta_0}{1 + s/\omega_\beta}, \qquad \omega_\beta = \frac{1}{r_\pi(C_\pi + C_\mu)}"
                        className="text-[12.5px] sm:text-[13.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Single-pole current-gain rolloff',
                    supportNote:
                      'At ω = ωβ, |hfe| drops to β0/√2 (−3 dB) and then decreases at −20 dB/decade.',
                  },
                ]}
                finalLabel="Beta Cutoff Frequency fβ"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="f_\beta = \frac{1}{2\pi\,r_\pi(C_\pi + C_\mu)} = \frac{g_m}{2\pi\,\beta_0(C_\pi + C_\mu)}"
                      className="text-[14px] sm:text-[15px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> <KatexExpr latex="f_\beta" className="text-[12.5px]" /> marks the upper edge of the BJT&apos;s useful constant-<KatexExpr latex="\beta_0" className="text-[12.5px]" /> band; above <KatexExpr latex="f_\beta" className="text-[12.5px]" />, the reactance of <KatexExpr latex="C_\pi + C_\mu" className="text-[12.5px]" /> falls below <KatexExpr latex="r_\pi" className="text-[12.5px]" /> and shunts input base current away from the active junction.
                  </p>
                }
              />
            )}

            {derivTab === 'ft' && (
              <DerivationBoard
                heading="Transition Frequency fT, Relation to fβ & Bias-Current Dependence"
                subtitle="Objective: Determine fT where |hfe(jfT)| = 1, establish fT = β0·fβ, and explain how fT varies with IC."
                steps={[
                  {
                    label: 'Evaluate |hfe(jω)| in the −20 dB/decade rolloff region (ω ≫ ωβ)',
                    equation: (
                      <KatexExpr
                        latex="|h_{fe}(j\omega)| = \frac{\beta_0}{\sqrt{1 + (\omega/\omega_\beta)^2}} \approx \frac{\beta_0}{\omega/\omega_\beta} = \frac{g_m}{\omega(C_\pi + C_\mu)}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'β0 cancels out!',
                    supportNote:
                      'Above fβ, current gain depends strictly on gm and total capacitance—not on β0.',
                  },
                  {
                    label: 'Set |hfe(jωT)| = 1 and solve for fT = ωT / (2π)',
                    equation: (
                      <KatexExpr
                        latex="1 = \frac{g_m}{2\pi f_T(C_\pi + C_\mu)} \implies f_T = \beta_0 f_\beta = \frac{g_m}{2\pi(C_\pi + C_\mu)}"
                        className="text-[13.5px] sm:text-[14.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Fundamental identity: fT = β0·fβ',
                    supportNote:
                      'At any frequency f between fβ and fT, the product |hfe(jf)| · f remains constant and equals fT.',
                  },
                  {
                    label: 'Substitute gm = IC/VT and Cπ = Cje + τF·gm to show IC dependence',
                    equation: (
                      <KatexExpr
                        latex="f_T = \frac{I_C / V_T}{2\pi\,[\tau_F(I_C/V_T) + C_{je} + C_\mu]} \;\xrightarrow{\text{mid } I_C}\; \frac{1}{2\pi\tau_F}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Three IC regimes',
                    supportNote:
                      'Low IC: fT rises linearly with IC (junction caps fixed). Mid IC: plateaus near 1/(2π·τF). Very high IC: drops due to Kirk effect (base pushout).',
                  },
                ]}
                finalLabel="BJT Transition Frequency Identity"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="f_T = \beta_0 f_\beta = \frac{g_m}{2\pi(C_\pi + C_\mu)} \;\le\; \frac{1}{2\pi\tau_F}"
                      className="text-[14px] sm:text-[15px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> <KatexExpr latex="f_T" className="text-[12.5px]" /> represents the maximum theoretical frequency at which a BJT can still provide current gain greater than 1; practical amplifiers operate well below <KatexExpr latex="f_T" className="text-[12.5px]" /> (typically <KatexExpr latex="f \le f_T/5" className="text-[12.5px]" /> to <KatexExpr latex="f_T/10" className="text-[12.5px]" />).
                  </p>
                }
              />
            )}

            {derivTab === 'mosfet' && (
              <DerivationBoard
                heading="MOSFET Transition Frequency fT & Channel-Length (1/L²) Scaling"
                subtitle="Objective: Derive fT for a saturation-mode MOSFET and explain why shorter channel lengths dramatically raise RF speed."
                steps={[
                  {
                    label: 'Compute short-circuit current gain |Id / Ig| with drain AC-shorted (vds = 0)',
                    equation: (
                      <KatexExpr
                        latex="I_g = s(C_{gs} + C_{gd})v_{gs}, \quad I_d \approx g_m v_{gs} \implies \left|\frac{I_d}{I_g}\right| = \frac{g_m}{\omega(C_{gs} + C_{gd})}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'No flat DC current-gain plateau',
                    supportNote:
                      'Because an ideal MOSFET gate draws zero DC current (rπ → ∞), its low-frequency current gain is infinite (fβ → 0) and rolls off at −20 dB/decade everywhere.',
                  },
                  {
                    label: 'Set |Id/Ig| = 1 and substitute long-channel gm and Cgs (neglecting Cgd)',
                    equation: (
                      <KatexExpr
                        latex="g_m = \mu_n C_{ox}\frac{W}{L}V_{ov}, \quad C_{gs} \approx \frac{2}{3}WLC_{ox} \implies f_T \approx \frac{3\mu_n V_{ov}}{4\pi L^2}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Aggressive CMOS scaling',
                    supportNote:
                      'Halving channel length L quadruples long-channel fT (and doubles it under short-channel velocity saturation). Raising overdrive Vov also increases fT.',
                  },
                ]}
                finalLabel="MOSFET Transition Frequency Formula"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex="f_T(\mathrm{MOSFET}) = \frac{g_m}{2\pi(C_{gs} + C_{gd})} \approx \frac{3\mu_n V_{ov}}{4\pi L^2}"
                      className="text-[13.5px] sm:text-[14.5px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Reducing channel length <KatexExpr latex="L" className="text-[12.5px]" /> simultaneously raises <KatexExpr latex="g_m" className="text-[12.5px]" /> and lowers <KatexExpr latex="C_{gs}" className="text-[12.5px]" />, pushing modern sub-micron MOSFET <KatexExpr latex="f_T" className="text-[12.5px]" /> well into the tens or hundreds of gigahertz.
                  </p>
                }
              />
            )}

            {derivTab === 'gbw' && (
              <div className="rounded-xl bg-white border border-indigo-200 p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#102a4c]">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  Gain-Bandwidth Product (GBW) Trade-Off &amp; Device Comparison
                </div>

                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2.5 text-center overflow-x-auto">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wide text-slate-500 mb-0.5">Output-Pole Limited Amplifier</div>
                    <KatexExpr latex="\mathrm{GBW} = |A_{v0}|\cdot f_H = (g_m R'_L)\cdot\frac{1}{2\pi R'_L C_{\mathrm{total}}} = \frac{g_m}{2\pi C_{\mathrm{total}}}" className="text-[13.5px] font-semibold" />
                  </div>
                  <div className="border-t border-slate-200 pt-2">
                    <div className="text-[11px] font-mono uppercase tracking-wide text-slate-500 mb-0.5">Miller Input-Pole Dominated Amplifier (CM,in ≈ gm·R′L·Cµ)</div>
                    <KatexExpr latex="\mathrm{GBW} \approx \frac{g_m R'_L}{2\pi R'_{\mathrm{sig}}(g_m R'_L C_\mu)} = \frac{1}{2\pi R'_{\mathrm{sig}} C_\mu}" className="text-[13.5px] font-semibold" />
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Whether limited by output capacitance <KatexExpr latex="C_{\mathrm{total}}" className="text-[12.5px]" /> or Miller capacitance <KatexExpr latex="C_{M,\mathrm{in}}" className="text-[12.5px]" />, varying the load resistance <KatexExpr latex="R'_L" className="text-[12.5px]" /> raises midband gain <KatexExpr latex="|A_{v0}|" className="text-[12.5px]" /> while lowering <KatexExpr latex="f_H" className="text-[12.5px]" /> proportionally—keeping <KatexExpr latex="\mathrm{GBW}" className="text-[12.5px]" /> constant for a fixed bias point. Do not confuse the <em>device</em> current-gain product (<KatexExpr latex="f_T = \beta_0 f_\beta" className="text-[12.5px]" />) with the <em>circuit</em> voltage-gain product (<KatexExpr latex="\mathrm{GBW} = |A_{v0}| f_H" className="text-[12.5px]" />), though <KatexExpr latex="f_T" className="text-[12.5px]" /> sets the upper ceiling on both.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                    <thead className="bg-slate-100 text-[#102a4c] font-semibold">
                      <tr>
                        <th className="px-3 py-2 border-b border-slate-200">Metric</th>
                        <th className="px-3 py-2 border-b border-slate-200">BJT (Hybrid-π)</th>
                        <th className="px-3 py-2 border-b border-slate-200">MOSFET (Hybrid-π)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                      <tr>
                        <td className="px-3 py-2 font-semibold text-slate-900">DC Current Gain</td>
                        <td className="px-3 py-2"><KatexExpr latex="\beta_0 = g_m r_\pi" className="text-[12px]" /> (finite)</td>
                        <td className="px-3 py-2"><KatexExpr latex="\infty" className="text-[12px]" /> (<KatexExpr latex="r_\pi \to \infty" className="text-[11.5px]" />)</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-semibold text-slate-900">Current-Gain Pole <KatexExpr latex="f_\beta" className="text-[11.5px]" /></td>
                        <td className="px-3 py-2"><KatexExpr latex="\frac{1}{2\pi r_\pi(C_\pi + C_\mu)} = \frac{f_T}{\beta_0}" className="text-[12px]" /></td>
                        <td className="px-3 py-2"><KatexExpr latex="0\text{ Hz}" className="text-[12px]" /> (pure −20 dB/dec rolloff)</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-semibold text-slate-900">Transition Frequency <KatexExpr latex="f_T" className="text-[11.5px]" /></td>
                        <td className="px-3 py-2"><KatexExpr latex="\frac{g_m}{2\pi(C_\pi + C_\mu)}" className="text-[12px]" /></td>
                        <td className="px-3 py-2"><KatexExpr latex="\frac{g_m}{2\pi(C_{gs} + C_{gd})}" className="text-[12px]" /></td>
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-semibold text-slate-900">Max Stage <MathFormula formula="GBW" /></td>
                        <td className="px-3 py-2" colSpan={2}>
                          Bounded by <MathFormula formula="fT" /> when <MathFormula formula="Rsig → 0" />, or <MathFormula formula="1 / (2π·Rsig·Cµ)" /> under Miller dominance
                        </td>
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
                    Laboratory Exercise: <MathFormula formula="fβ" />, <MathFormula formula="fT" /> &amp; Gain-Bandwidth Product Simulator
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Vary bias current <MathFormula formula="IC" />, current gain <MathFormula formula="β0" />, transit time <MathFormula formula="τF" />, and load <MathFormula formula="R'L" /> to watch <MathFormula formula="fβ" /> move independently of <MathFormula formula="fT" /> while <MathFormula formula="|Av0| · fH" /> stays locked on the constant-GBW envelope.
                  </p>
                </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-slate-600 uppercase">
                Small-Signal <MathFormula formula="gm, rπ" className="normal-case text-slate-700" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-slate-900 tabular-nums">
                {labCalc.gmMs.toFixed(1)} mA/V
              </div>
              <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                rπ = {(labCalc.rPiOhm / 1e3).toFixed(2)} kΩ · Cπ = {labCalc.cPiPf.toFixed(2)} pF
              </div>
            </div>

            <div className="rounded-xl bg-sky-50/70 border border-sky-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-sky-900 uppercase">
                Beta Cutoff <MathFormula formula="fβ = fT / β0" className="normal-case text-sky-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-sky-950 tabular-nums">
                {fmtFreq(labCalc.fBeta)}
              </div>
              <div className="text-[11px] font-mono text-sky-700 tabular-nums">
                β0 = {beta0} ({labCalc.betaDb.toFixed(1)} dB)
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-emerald-900 uppercase">
                Transition Freq <MathFormula formula="fT" className="normal-case text-emerald-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-emerald-950 tabular-nums">
                {fmtFreq(labCalc.fT)}
              </div>
              <div className="text-[11px] font-mono text-emerald-700 tabular-nums">
                Cap: 1/(2πτF) = {fmtFreq(1 / (2 * Math.PI * tauFPs * 1e-12))}
              </div>
            </div>

            <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-indigo-900 uppercase">
                Stage Gain &amp; <MathFormula formula="fH" className="normal-case text-indigo-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-indigo-950 tabular-nums">
                {labCalc.nom.am.toFixed(1)} V/V · {fmtFreq(labCalc.nom.fH)}
              </div>
              <div className="text-[11px] font-mono text-indigo-700 tabular-nums">
                CM,in = {labCalc.nom.cMillerPf.toFixed(1)} pF
              </div>
            </div>

            <div className="col-span-2 lg:col-span-1 rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-amber-900 uppercase">
                Stage <MathFormula formula="GBW = |Av0|·fH" className="normal-case text-amber-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-amber-950 tabular-nums">
                {fmtFreq(labCalc.nom.gbw)}
              </div>
              <div className="text-[11px] font-mono text-amber-800 tabular-nums">
                At 2× R&apos;L: {fmtFreq(labCalc.highLoad.gbw)}
              </div>
            </div>
          </div>

          {/* Side-by-Side Plots: |hfe(f)| and Voltage-Gain GBW Trade-Off */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left Chart: |hfe(f)| Bode */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-sky-600" />
                  SHORT-CIRCUIT CURRENT GAIN |hfe(f)|
                </span>
                <span className="font-mono text-emerald-700 font-semibold tabular-nums">
                  0 dB at fT = {fmtFreq(labCalc.fT)}
                </span>
              </div>

              <svg
                viewBox="0 0 545 212"
                className="w-full h-auto block"
                role="img"
                aria-label="Short-circuit current gain magnitude hfe vs frequency showing f_beta and f_T"
              >
                {[0, 15, 30, 45].map((db) => {
                  const y = 22 + ((54 - db) / 64) * (178 - 22);
                  return (
                    <g key={db}>
                      <line x1="52" y1={y} x2="520" y2={y} stroke={db === 0 ? '#94a3b8' : '#e2e8f0'} strokeWidth={db === 0 ? '1.3' : '1'} strokeDasharray={db === 0 ? '4 3' : undefined} />
                      <text x="44" y={y + 3.5} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                        {db} dB
                      </text>
                    </g>
                  );
                })}

                {[
                  { log: 5, label: '100 k' },
                  { log: 6, label: '1 M' },
                  { log: 7, label: '10 M' },
                  { log: 8, label: '100 M' },
                  { log: 9, label: '1 G' },
                  { log: 10, label: '10 G' },
                ].map((t) => {
                  const x = 52 + ((t.log - 5) / 5) * 468;
                  return (
                    <g key={t.label}>
                      <line x1={x} y1="22" x2={x} y2="178" stroke="#f1f5f9" strokeWidth="1" />
                      <text x={x} y="193" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                        {t.label}
                      </text>
                    </g>
                  );
                })}

                <line x1="52" y1="178" x2="520" y2="178" stroke="#334155" strokeWidth="1.8" />
                <line x1="52" y1="22" x2="52" y2="178" stroke="#334155" strokeWidth="1.8" />

                <path
                  d={labCalc.hfePath}
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />

                {/* f_beta marker */}
                <line x1={labCalc.fBetaX} y1={labCalc.minus3BetaYLeft} x2={labCalc.fBetaX} y2="178" stroke="#0284c7" strokeWidth="1.3" strokeDasharray="3 2" />
                <circle cx={labCalc.fBetaX} cy={labCalc.minus3BetaYLeft} r="4.5" fill="#0284c7" />
                <text x={Math.min(410, labCalc.fBetaX + 6)} y={Math.max(34, labCalc.minus3BetaYLeft - 8)} fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('fβ', 9.5)} = {fmtFreq(labCalc.fBeta)}
                </text>

                {/* f_T marker at 0 dB */}
                <circle cx={labCalc.fTX} cy={labCalc.zeroDbYLeft} r="4.8" fill="#059669" />
                <text x={Math.max(150, labCalc.fTX - 8)} y={labCalc.zeroDbYLeft - 9} textAnchor="end" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('fT', 10)} = {fmtFreq(labCalc.fT)} (0 dB)
                </text>

                <text x="520" y="207" textAnchor="end" fill="#475569" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                  Frequency f (Hz) →
                </text>
              </svg>
            </div>

            {/* Right Chart: Voltage Gain GBW Trade-Off */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
                  VOLTAGE GAIN |Av(f)| GBW TRADE-OFF
                </span>
                <span className="font-mono text-amber-700 font-semibold tabular-nums">
                  GBW = {fmtFreq(labCalc.nom.gbw)}
                </span>
              </div>

              <svg
                viewBox="0 0 545 212"
                className="w-full h-auto block"
                role="img"
                aria-label="Voltage gain vs frequency showing how varying load resistance R'L trades gain against bandwidth along a constant Gain-Bandwidth Product slope"
              >
                {[0, 15, 30, 45, 60].map((db) => {
                  const y = 22 + ((60 - db) / 60) * (178 - 22);
                  return (
                    <g key={db}>
                      <line x1="52" y1={y} x2="520" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                      <text x="44" y={y + 3.5} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                        {db} dB
                      </text>
                    </g>
                  );
                })}

                {[
                  { log: 4, label: '10 k' },
                  { log: 5, label: '100 k' },
                  { log: 6, label: '1 M' },
                  { log: 7, label: '10 M' },
                  { log: 8, label: '100 M' },
                  { log: 9, label: '1 G' },
                ].map((t) => {
                  const x = 52 + ((t.log - 4) / 5) * 468;
                  return (
                    <g key={t.label}>
                      <line x1={x} y1="22" x2={x} y2="178" stroke="#f1f5f9" strokeWidth="1" />
                      <text x={x} y="193" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                        {t.label}
                      </text>
                    </g>
                  );
                })}

                <line x1="52" y1="178" x2="520" y2="178" stroke="#334155" strokeWidth="1.8" />
                <line x1="52" y1="22" x2="52" y2="178" stroke="#334155" strokeWidth="1.8" />

                {/* 0.5*R'L and 2*R'L comparison curves */}
                <path
                  d={labCalc.avLowPath}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                />
                <path
                  d={labCalc.avHighPath}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                />
                {/* Nominal R'L */}
                <path
                  d={labCalc.avNomPath}
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />

                <circle cx={labCalc.fHNomX} cy={labCalc.nomMinus3Y} r="4.5" fill="#4f46e5" />
                <text x={Math.min(410, labCalc.fHNomX + 6)} y={Math.max(36, labCalc.nomMinus3Y - 6)} fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation("R'L", 9.5)}: {labCalc.nom.am.toFixed(0)} V/V @ {fmtFreq(labCalc.nom.fH)}
                </text>

                <circle cx={labCalc.gbwX} cy={labCalc.zeroDbYRight} r="4.5" fill="#d97706" />
                <text x={Math.max(170, labCalc.gbwX - 8)} y={labCalc.zeroDbYRight - 9} textAnchor="end" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  0 dB ≈ GBW ({fmtFreq(labCalc.nom.gbw)})
                </text>

                <text x="520" y="207" textAnchor="end" fill="#475569" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                  Dashed: 0.5×R&apos;L (slate) &amp; 2×R&apos;L (amber) →
                </text>
              </svg>
            </div>
          </div>

          {/* Sliders */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-200/60">
              <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                DEVICE &amp; STAGE PARAMETERS
              </div>
              <span className="text-[11px] font-mono text-slate-600 tabular-nums">
                Cde = τF·gm = {labCalc.cDePf.toFixed(2)} pF · Cje = {cjePf.toFixed(1)} pF
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t27-ic">Bias Current <MathFormula formula="IC" /></label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">{icMa.toFixed(1)} mA</span>
                </div>
                <input
                  id="t27-ic"
                  type="range"
                  min={0.1}
                  max={12.0}
                  step={0.1}
                  value={icMa}
                  onChange={(e) => setIcMa(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t27-beta">Current Gain <MathFormula formula="β0" /></label>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{beta0}</span>
                </div>
                <input
                  id="t27-beta"
                  type="range"
                  min={40}
                  max={300}
                  step={10}
                  value={beta0}
                  onChange={(e) => setBeta0(parseFloat(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t27-tauf">Transit Time <MathFormula formula="τF" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{tauFPs} ps</span>
                </div>
                <input
                  id="t27-tauf"
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={tauFPs}
                  onChange={(e) => setTauFPs(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t27-cje">Junction Cap <MathFormula formula="Cje" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{cjePf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t27-cje"
                  type="range"
                  min={0.2}
                  max={4.0}
                  step={0.2}
                  value={cjePf}
                  onChange={(e) => setCjePf(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t27-cmu">Miller Cap <MathFormula formula="Cµ" /></label>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">{cmuPf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t27-cmu"
                  type="range"
                  min={0.1}
                  max={2.0}
                  step={0.1}
                  value={cmuPf}
                  onChange={(e) => setCmuPf(parseFloat(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t27-rsig">Source <MathFormula formula="Rsig" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rSigKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t27-rsig"
                  type="range"
                  min={0.1}
                  max={5.0}
                  step={0.1}
                  value={rSigKohm}
                  onChange={(e) => setRSigKohm(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t27-rl">Load <MathFormula formula="R'L" /></label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">{rLPrimeKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t27-rl"
                  type="range"
                  min={0.5}
                  max={10.0}
                  step={0.5}
                  value={rLPrimeKohm}
                  onChange={(e) => setRLPrimeKohm(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t27-cl">Output Load <MathFormula formula="CL" /></label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">{cLoadPf.toFixed(1)} pF</span>
                </div>
                <input
                  id="t27-cl"
                  type="range"
                  min={0.2}
                  max={8.0}
                  step={0.2}
                  value={cLoadPf}
                  onChange={(e) => setCLoadPf(parseFloat(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-slate-900 text-slate-100 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono text-amber-300 font-semibold">
              <ArrowRight className="w-3.5 h-3.5" />
              Key Design Invariant:
            </span>
            <span className="text-slate-200">
              Try sliding <MathFormula formula="β0" /> from 50 to 250: <MathFormula formula="fβ" /> drops 5× while <MathFormula formula="fT" /> stays fixed! Then slide <MathFormula formula="R'L" /> to see <MathFormula formula="|Av0|" /> and <MathFormula formula="fH" /> trade inversely along the constant <MathFormula formula="GBW" /> boundary.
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
