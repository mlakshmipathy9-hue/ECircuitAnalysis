import React, { useMemo, useState } from 'react';
import { LessonLabConfig } from '../types/lessonTopic';
import { KatexExpr } from './DerivationBoard';

const fmtFreq = (hz: number) =>
  hz >= 1e6
    ? `${(hz / 1e6).toFixed(3)} MHz`
    : hz >= 1e3
    ? `${(hz / 1e3).toFixed(2)} kHz`
    : `${hz.toFixed(1)} Hz`;

/* ---------------- 1. Feedback Topologies & Properties Lab ---------------- */
const FeedbackLab: React.FC<{ defaultTopology?: 'series-shunt' | 'series-series' | 'shunt-shunt' | 'shunt-series' }> = ({
  defaultTopology = 'series-shunt',
}) => {
  const [topology, setTopology] = useState(defaultTopology);
  const [A, setA] = useState(1000);
  const [betaPct, setBetaPct] = useState(2.0);
  const [fHKhz, setFHKhz] = useState(25);
  const [riKohm, setRiKohm] = useState(10);
  const [roOhm, setRoOhm] = useState(1000);

  const beta = betaPct / 100;
  const D = 1 + A * beta;
  const Af = A / D;
  const fHf = fHKhz * D;
  const seriesIn = topology.startsWith('series');
  const shuntOut = topology.endsWith('shunt');
  const Rif = seriesIn ? riKohm * D : riKohm / D;
  const Rof = shuntOut ? roOhm / D : roOhm * D;

  return (
    <div className="space-y-4 bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['series-shunt', 'Series–Shunt'],
            ['series-series', 'Series–Series'],
            ['shunt-shunt', 'Shunt–Shunt'],
            ['shunt-series', 'Shunt–Series'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTopology(id)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              topology === id
                ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-3.5">
          <label className="block space-y-1">
            <div className="flex justify-between text-xs text-slate-700">
              <span>Open-Loop Gain <KatexExpr latex="A" className="text-[12px]" /></span>
              <span className="font-mono font-semibold">{A}</span>
            </div>
            <input type="range" min={50} max={5000} step={50} value={A} onChange={(e) => setA(Number(e.target.value))} className="w-full eca-slider" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs text-slate-700">
              <span>Feedback Factor <KatexExpr latex="\beta" className="text-[12px]" /></span>
              <span className="font-mono font-semibold">{beta.toFixed(3)} ({betaPct.toFixed(1)}%)</span>
            </div>
            <input type="range" min={0.1} max={10} step={0.1} value={betaPct} onChange={(e) => setBetaPct(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs text-slate-700">
              <span>Open-Loop Cutoff <KatexExpr latex="f_H" className="text-[12px]" /></span>
              <span className="font-mono font-semibold">{fHKhz} kHz</span>
            </div>
            <input type="range" min={5} max={200} step={5} value={fHKhz} onChange={(e) => setFHKhz(Number(e.target.value))} className="w-full eca-slider" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-slate-600">
              Open-Loop <KatexExpr latex="R_i" className="text-[11.5px]" /> (kΩ)
              <input type="number" min={0.5} max={500} step={0.5} value={riKohm} onChange={(e) => setRiKohm(Math.max(0.5, Number(e.target.value) || 0.5))} className="mt-1 w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded bg-slate-50" />
            </label>
            <label className="block text-xs text-slate-600">
              Open-Loop <KatexExpr latex="R_o" className="text-[11.5px]" /> (Ω)
              <input type="number" min={10} max={50000} step={50} value={roOhm} onChange={(e) => setRoOhm(Math.max(10, Number(e.target.value) || 10))} className="mt-1 w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded bg-slate-50" />
            </label>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 content-start font-mono tabular-nums">
          <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 p-3">
            <dt className="text-[11px] font-sans text-indigo-900">Desensitivity <KatexExpr latex="D = 1+A\beta" className="text-[11px]" /></dt>
            <dd className="mt-1 text-xl font-bold text-indigo-950">{D.toFixed(1)}×</dd>
          </div>
          <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3">
            <dt className="text-[11px] font-sans text-emerald-900">Closed-Loop Gain <KatexExpr latex="A_f" className="text-[11px]" /></dt>
            <dd className="mt-1 text-xl font-bold text-emerald-900">{Af.toFixed(2)}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
            <dt className="text-[11px] font-sans text-slate-600">Extended Bandwidth <KatexExpr latex="f_{Hf}" className="text-[11px]" /></dt>
            <dd className="mt-1 text-base font-bold text-slate-900">{fmtFreq(fHf * 1000)}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
            <dt className="text-[11px] font-sans text-slate-600">Distortion Reduced</dt>
            <dd className="mt-1 text-base font-bold text-slate-900">{(100 / D).toFixed(1)}% left</dd>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
            <dt className="text-[11px] font-sans text-slate-600">Input <KatexExpr latex="R_{if}" className="text-[11px]" /> ({seriesIn ? '↑' : '↓'})</dt>
            <dd className="mt-1 text-sm font-bold text-slate-900">{Rif >= 1000 ? `${(Rif / 1000).toFixed(2)} MΩ` : `${Rif.toFixed(2)} kΩ`}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
            <dt className="text-[11px] font-sans text-slate-600">Output <KatexExpr latex="R_{of}" className="text-[11px]" /> ({shuntOut ? '↓' : '↑'})</dt>
            <dd className="mt-1 text-sm font-bold text-slate-900">{Rof >= 1000 ? `${(Rof / 1000).toFixed(2)} kΩ` : `${Rof.toFixed(1)} Ω`}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

/* ---------------- 2. Oscillator Lab ---------------- */
const OscillatorLab: React.FC<{
  defaultOsc?: 'rc-phase' | 'wien' | 'hartley' | 'colpitts' | 'relaxation' | 'crystal';
}> = ({ defaultOsc = 'wien' }) => {
  const [osc, setOsc] = useState(defaultOsc);
  const [rKohm, setRKohm] = useState(10);
  const [cNf, setCNf] = useState(10);
  const [betaPct, setBetaPct] = useState(50);
  const [l1Uh, setL1Uh] = useState(100);
  const [l2Uh, setL2Uh] = useState(50);
  const [c1Pf, setC1Pf] = useState(220);
  const [c2Pf, setC2Pf] = useState(470);
  const [fsMhz, setFsMhz] = useState(4.0);
  const [csFf, setCsFf] = useState(20); // fF
  const [cpPf, setCpPf] = useState(5);  // pF

  const { foHz, condText, extra } = useMemo(() => {
    if (osc === 'wien') {
      return {
        foHz: 1 / (2 * Math.PI * rKohm * 1e3 * cNf * 1e-9),
        condText: 'Non-inverting gain Av ≥ 3.0 (Rf = 2R1)',
        extra: 'β = 1/3 at 0° net phase shift',
      };
    }
    if (osc === 'rc-phase') {
      return {
        foHz: 1 / (2 * Math.PI * rKohm * 1e3 * cNf * 1e-9 * Math.sqrt(6)),
        condText: 'Inverting gain |Av| ≥ 29 (Rf ≥ 29R)',
        extra: '3 cascaded RC stages add 180° phase',
      };
    }
    if (osc === 'hartley') {
      const f = 1 / (2 * Math.PI * Math.sqrt((l1Uh + l2Uh) * 1e-6 * c1Pf * 1e-12));
      return {
        foHz: f,
        condText: `Startup gain |Av| ≥ L1/L2 = ${(l1Uh / l2Uh).toFixed(2)}`,
        extra: `Leq = ${l1Uh + l2Uh} µH (assuming M = 0)`,
      };
    }
    if (osc === 'colpitts') {
      const cEq = ((c1Pf * c2Pf) / (c1Pf + c2Pf)) * 1e-12;
      return {
        foHz: 1 / (2 * Math.PI * Math.sqrt(l1Uh * 1e-6 * cEq)),
        condText: `Startup gain |Av| ≥ C2/C1 = ${(c2Pf / c1Pf).toFixed(2)}`,
        extra: `Ceq = ${(cEq * 1e12).toFixed(1)} pF`,
      };
    }
    if (osc === 'relaxation') {
      const b = Math.min(0.95, Math.max(0.05, betaPct / 100));
      const T = 2 * (rKohm * 1e3) * (cNf * 1e-9) * Math.log((1 + b) / (1 - b));
      return {
        foHz: 1 / T,
        condText: `Feedback β = ${b.toFixed(2)} sets Schmitt window ±βVsat`,
        extra: `Period T = ${(T * 1000).toFixed(3)} ms`,
      };
    }
    const csPf = csFf / 1000;
    const fpMhz = fsMhz * Math.sqrt(1 + csPf / cpPf);
    return {
      foHz: fsMhz * 1e6,
      condText: `Parallel fp = ${fpMhz.toFixed(4)} MHz`,
      extra: `Inductive band Δf = ${((fpMhz - fsMhz) * 1000).toFixed(2)} kHz`,
    };
  }, [osc, rKohm, cNf, betaPct, l1Uh, l2Uh, c1Pf, c2Pf, fsMhz, csFf, cpPf]);

  return (
    <div className="space-y-4 bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['rc-phase', 'RC Phase-Shift'],
            ['wien', 'Wien-Bridge'],
            ['hartley', 'Hartley LC'],
            ['colpitts', 'Colpitts LC'],
            ['relaxation', 'Relaxation'],
            ['crystal', 'Crystal'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setOsc(id)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              osc === id
                ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <div className="space-y-3.5">
          {(osc === 'wien' || osc === 'rc-phase' || osc === 'relaxation') && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-700"><span>Resistance <KatexExpr latex="R" className="text-[12px]" /></span><span className="font-mono font-semibold">{rKohm} kΩ</span></div>
                <input type="range" min={1} max={100} value={rKohm} onChange={(e) => setRKohm(Number(e.target.value))} className="w-full eca-slider" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-700"><span>Capacitance <KatexExpr latex="C" className="text-[12px]" /></span><span className="font-mono font-semibold">{cNf} nF</span></div>
                <input type="range" min={1} max={200} value={cNf} onChange={(e) => setCNf(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
              </label>
              {osc === 'relaxation' && (
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs text-slate-700"><span>Hysteresis Ratio <KatexExpr latex="\beta" className="text-[12px]" /></span><span className="font-mono font-semibold">{(betaPct / 100).toFixed(2)}</span></div>
                  <input type="range" min={10} max={85} value={betaPct} onChange={(e) => setBetaPct(Number(e.target.value))} className="w-full eca-slider" />
                </label>
              )}
            </>
          )}
          {osc === 'hartley' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-700"><span><KatexExpr latex="L_1" className="text-[12px]" /></span><span className="font-mono font-semibold">{l1Uh} µH</span></div>
                <input type="range" min={10} max={500} step={5} value={l1Uh} onChange={(e) => setL1Uh(Number(e.target.value))} className="w-full eca-slider" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-700"><span><KatexExpr latex="L_2" className="text-[12px]" /></span><span className="font-mono font-semibold">{l2Uh} µH</span></div>
                <input type="range" min={10} max={500} step={5} value={l2Uh} onChange={(e) => setL2Uh(Number(e.target.value))} className="w-full eca-slider" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-700"><span>Tank <KatexExpr latex="C" className="text-[12px]" /></span><span className="font-mono font-semibold">{c1Pf} pF</span></div>
                <input type="range" min={20} max={1000} step={10} value={c1Pf} onChange={(e) => setC1Pf(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
              </label>
            </>
          )}
          {osc === 'colpitts' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-700"><span>Tank <KatexExpr latex="L" className="text-[12px]" /></span><span className="font-mono font-semibold">{l1Uh} µH</span></div>
                <input type="range" min={10} max={500} step={5} value={l1Uh} onChange={(e) => setL1Uh(Number(e.target.value))} className="w-full eca-slider" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-700"><span><KatexExpr latex="C_1" className="text-[12px]" /></span><span className="font-mono font-semibold">{c1Pf} pF</span></div>
                <input type="range" min={20} max={1000} step={10} value={c1Pf} onChange={(e) => setC1Pf(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-700"><span><KatexExpr latex="C_2" className="text-[12px]" /></span><span className="font-mono font-semibold">{c2Pf} pF</span></div>
                <input type="range" min={20} max={1000} step={10} value={c2Pf} onChange={(e) => setC2Pf(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
              </label>
            </>
          )}
          {osc === 'crystal' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-700"><span>Series Resonance <KatexExpr latex="f_s" className="text-[12px]" /></span><span className="font-mono font-semibold">{fsMhz.toFixed(2)} MHz</span></div>
                <input type="range" min={1} max={20} step={0.25} value={fsMhz} onChange={(e) => setFsMhz(Number(e.target.value))} className="w-full eca-slider" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-700"><span>Motional <KatexExpr latex="C_s" className="text-[12px]" /></span><span className="font-mono font-semibold">{csFf} fF</span></div>
                <input type="range" min={5} max={80} step={1} value={csFf} onChange={(e) => setCsFf(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-700"><span>Holder <KatexExpr latex="C_p" className="text-[12px]" /></span><span className="font-mono font-semibold">{cpPf} pF</span></div>
                <input type="range" min={1} max={20} step={0.5} value={cpPf} onChange={(e) => setCpPf(Number(e.target.value))} className="w-full eca-slider" />
              </label>
            </>
          )}
        </div>

        <dl className="grid grid-cols-1 gap-3 font-mono tabular-nums">
          <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 p-4">
            <dt className="text-xs font-sans text-indigo-900">Oscillation Frequency <KatexExpr latex="f_o" className="text-[12px]" /></dt>
            <dd className="mt-1 text-2xl font-bold text-indigo-950">{fmtFreq(foHz)}</dd>
          </div>
          <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3.5">
            <dt className="text-xs font-sans text-emerald-900">Startup / Mode Condition</dt>
            <dd className="mt-1 text-sm font-bold text-emerald-950">{condText}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
            <dt className="text-xs font-sans text-slate-600">Design Note</dt>
            <dd className="mt-0.5 text-xs font-semibold text-slate-800">{extra}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

/* ---------------- 3. Power Amplifier, D2 & Thermal Lab ---------------- */
const PowerAmpLab: React.FC<{
  defaultMode?: 'class-a-res' | 'class-a-xfmr' | 'class-b' | 'class-c' | 'd2' | 'thermal';
}> = ({ defaultMode = 'class-b' }) => {
  const [mode, setMode] = useState(defaultMode);
  const [vcc, setVcc] = useState(16);
  const [rL, setRL] = useState(8);
  const [swingPct, setSwingPct] = useState(80);
  const [iMax, setIMax] = useState(140);
  const [iMin, setIMin] = useState(20);
  const [iQ, setIQ] = useState(70);
  const [pD, setPD] = useState(12);
  const [thetaJc, setThetaJc] = useState(1.5);
  const [thetaSa, setThetaSa] = useState(4.0);
  const [tAmb, setTAmb] = useState(30);

  const maxPeakV = mode === 'class-a-res' ? vcc / 2 : vcc;
  const vPeak = (swingPct / 100) * maxPeakV;
  const pAc = (vPeak * vPeak) / (2 * rL);
  const pDc =
    mode === 'class-a-res'
      ? (vcc * vcc) / (2 * rL)
      : mode === 'class-a-xfmr'
      ? (vcc * vcc) / rL
      : mode === 'class-c'
      ? pAc / 0.88
      : (2 * vcc * vPeak) / (Math.PI * rL);
  const eff = pDc > 0 ? Math.min(100, (pAc / pDc) * 100) : 0;
  const d2Pct = iMax > iMin ? Math.abs(((0.5 * (iMax + iMin) - iQ) / (iMax - iMin)) * 100) : 0;
  const tJ = tAmb + pD * (thetaJc + 0.5 + thetaSa);

  return (
    <div className="space-y-4 bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['class-a-res', 'Class A (Series)'],
            ['class-a-xfmr', 'Class A (Xfmr)'],
            ['class-b', 'Class B / AB'],
            ['class-c', 'Class C (RF)'],
            ['d2', 'D2 Distortion'],
            ['thermal', 'Heatsink Thermal'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              mode === id
                ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'd2' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-3.5">
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span><KatexExpr latex="I_{\max}" className="text-[12px]" /></span><span className="font-mono font-semibold">{iMax} mA</span></div>
              <input type="range" min={80} max={250} value={iMax} onChange={(e) => setIMax(Number(e.target.value))} className="w-full eca-slider" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span><KatexExpr latex="I_Q" className="text-[12px]" /></span><span className="font-mono font-semibold">{iQ} mA</span></div>
              <input type="range" min={30} max={150} value={iQ} onChange={(e) => setIQ(Number(e.target.value))} className="w-full eca-slider" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span><KatexExpr latex="I_{\min}" className="text-[12px]" /></span><span className="font-mono font-semibold">{iMin} mA</span></div>
              <input type="range" min={0} max={60} value={iMin} onChange={(e) => setIMin(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
            </label>
          </div>
          <dl className="grid grid-cols-2 gap-3 content-start font-mono tabular-nums">
            <div className="rounded-lg bg-rose-50/70 border border-rose-200 p-4 col-span-2">
              <dt className="text-xs font-sans text-rose-900">Second Harmonic Distortion <KatexExpr latex="D_2" className="text-[12px]" /></dt>
              <dd className="mt-1 text-2xl font-bold text-rose-900">{d2Pct.toFixed(2)}%</dd>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <dt className="text-[11px] font-sans text-slate-600">DC Shift <KatexExpr latex="B_0" className="text-[11px]" /></dt>
              <dd className="mt-1 text-sm font-bold text-slate-900">{(0.5 * (iMax + iMin) - iQ).toFixed(1)} mA</dd>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <dt className="text-[11px] font-sans text-slate-600">Push-Pull <KatexExpr latex="D_2" className="text-[11px]" /></dt>
              <dd className="mt-1 text-sm font-bold text-emerald-700">0% (Canceled)</dd>
            </div>
          </dl>
        </div>
      ) : mode === 'thermal' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-3.5">
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span>Power Dissipated <KatexExpr latex="P_D" className="text-[12px]" /></span><span className="font-mono font-semibold">{pD} W</span></div>
              <input type="range" min={1} max={50} value={pD} onChange={(e) => setPD(Number(e.target.value))} className="w-full eca-slider" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span><KatexExpr latex="\theta_{JC}" className="text-[12px]" /></span><span className="font-mono font-semibold">{thetaJc.toFixed(1)} °C/W</span></div>
              <input type="range" min={0.5} max={5} step={0.1} value={thetaJc} onChange={(e) => setThetaJc(Number(e.target.value))} className="w-full eca-slider" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span>Heatsink <KatexExpr latex="\theta_{SA}" className="text-[12px]" /></span><span className="font-mono font-semibold">{thetaSa.toFixed(1)} °C/W</span></div>
              <input type="range" min={0.5} max={15} step={0.5} value={thetaSa} onChange={(e) => setThetaSa(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span>Ambient <KatexExpr latex="T_A" className="text-[12px]" /></span><span className="font-mono font-semibold">{tAmb} °C</span></div>
              <input type="range" min={20} max={60} value={tAmb} onChange={(e) => setTAmb(Number(e.target.value))} className="w-full eca-slider" />
            </label>
          </div>
          <dl className="grid grid-cols-1 gap-3 content-start font-mono tabular-nums">
            <div className={`rounded-lg border p-4 ${tJ > 150 ? 'bg-rose-50 border-rose-300' : 'bg-emerald-50/70 border-emerald-200'}`}>
              <dt className="text-xs font-sans text-slate-700">Junction Temperature <KatexExpr latex="T_J" className="text-[12px]" /> (Max 150 °C)</dt>
              <dd className={`mt-1 text-2xl font-bold ${tJ > 150 ? 'text-rose-800' : 'text-emerald-900'}`}>{tJ.toFixed(1)} °C {tJ > 150 ? '— OVERHEAT!' : '— Safe'}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <dt className="text-xs font-sans text-slate-600">Total Thermal Resistance (with θCS = 0.5 °C/W)</dt>
              <dd className="mt-1 text-base font-bold text-slate-900">{(thetaJc + 0.5 + thetaSa).toFixed(2)} °C/W</dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-3.5">
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span>Supply <KatexExpr latex="V_{CC}" className="text-[12px]" /></span><span className="font-mono font-semibold">{vcc} V</span></div>
              <input type="range" min={5} max={48} value={vcc} onChange={(e) => setVcc(Number(e.target.value))} className="w-full eca-slider" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span>Load <KatexExpr latex="R_L" className="text-[12px]" /></span><span className="font-mono font-semibold">{rL} Ω</span></div>
              <input type="range" min={4} max={64} step={2} value={rL} onChange={(e) => setRL(Number(e.target.value))} className="w-full eca-slider" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span>Swing (% of Max)</span><span className="font-mono font-semibold">{swingPct}% ({vPeak.toFixed(1)} V pk)</span></div>
              <input type="range" min={10} max={100} step={5} value={swingPct} onChange={(e) => setSwingPct(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
            </label>
          </div>
          <dl className="grid grid-cols-2 gap-3 content-start font-mono tabular-nums">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <dt className="text-[11px] font-sans text-slate-600">AC Load <KatexExpr latex="P_{AC}" className="text-[11px]" /></dt>
              <dd className="mt-1 text-lg font-bold text-indigo-800">{pAc.toFixed(2)} W</dd>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <dt className="text-[11px] font-sans text-slate-600">DC Supply <KatexExpr latex="P_{DC}" className="text-[11px]" /></dt>
              <dd className="mt-1 text-lg font-bold text-slate-900">{pDc.toFixed(2)} W</dd>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <dt className="text-[11px] font-sans text-slate-600">Heat <KatexExpr latex="P_D" className="text-[11px]" /></dt>
              <dd className="mt-1 text-lg font-bold text-rose-700">{Math.max(0, pDc - pAc).toFixed(2)} W</dd>
            </div>
            <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3">
              <dt className="text-[11px] font-sans text-emerald-900">Efficiency <KatexExpr latex="\eta" className="text-[11px]" /></dt>
              <dd className="mt-1 text-lg font-bold text-emerald-900">{eff.toFixed(1)}%</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
};

/* ---------------- 4. Tuned RF Amplifier Lab ---------------- */
const TunedAmpLab: React.FC<{ defaultMode?: 'single' | 'double' | 'compare' }> = ({
  defaultMode = 'single',
}) => {
  const [mode, setMode] = useState(defaultMode);
  const [lUh, setLUh] = useState(25);
  const [cPf, setCPf] = useState(100);
  const [qEff, setQEff] = useState(40);
  const [stages, setStages] = useState(2);
  const [kFactor, setKFactor] = useState(1.0); // ratio k / kc

  const frHz = 1 / (2 * Math.PI * Math.sqrt(lUh * 1e-6 * cPf * 1e-12));
  const bw1Hz = frHz / qEff;
  const bwSyncHz = bw1Hz * Math.sqrt(Math.pow(2, 1 / stages) - 1);
  const bwDoubleHz = bw1Hz * Math.SQRT2 * (kFactor > 0.7 ? Math.min(1.6, kFactor) : 0.9);

  return (
    <div className="space-y-4 bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['single', 'Single-Tuned'],
            ['double', 'Double-Tuned'],
            ['compare', 'Sync vs. Stagger'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              mode === id
                ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-3.5">
          <label className="block space-y-1">
            <div className="flex justify-between text-xs"><span>Tank <KatexExpr latex="L" className="text-[12px]" /></span><span className="font-mono font-semibold">{lUh} µH</span></div>
            <input type="range" min={1} max={200} value={lUh} onChange={(e) => setLUh(Number(e.target.value))} className="w-full eca-slider" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs"><span>Tank <KatexExpr latex="C" className="text-[12px]" /></span><span className="font-mono font-semibold">{cPf} pF</span></div>
            <input type="range" min={10} max={1000} step={5} value={cPf} onChange={(e) => setCPf(Number(e.target.value))} className="w-full eca-slider" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs"><span>Loaded <KatexExpr latex="Q_{\text{eff}}" className="text-[12px]" /></span><span className="font-mono font-semibold">{qEff}</span></div>
            <input type="range" min={5} max={150} value={qEff} onChange={(e) => setQEff(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
          </label>
          {mode === 'double' ? (
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span>Coupling Ratio <KatexExpr latex="k/k_c" className="text-[12px]" /></span><span className="font-mono font-semibold">{kFactor.toFixed(2)} ({kFactor < 0.95 ? 'Under' : kFactor <= 1.05 ? 'Critical' : 'Over'})</span></div>
              <input type="range" min={0.4} max={2.0} step={0.05} value={kFactor} onChange={(e) => setKFactor(Number(e.target.value))} className="w-full eca-slider" />
            </label>
          ) : (
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span>Cascaded Stages <KatexExpr latex="n" className="text-[12px]" /></span><span className="font-mono font-semibold">n = {stages}</span></div>
              <input type="range" min={1} max={5} value={stages} onChange={(e) => setStages(Number(e.target.value))} className="w-full eca-slider" />
            </label>
          )}
        </div>

        <dl className="grid grid-cols-2 gap-3 content-start font-mono tabular-nums">
          <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 p-3.5 col-span-2">
            <dt className="text-xs font-sans text-indigo-900">Resonant Frequency <KatexExpr latex="f_r" className="text-[12px]" /></dt>
            <dd className="mt-1 text-2xl font-bold text-indigo-950">{fmtFreq(frHz)}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
            <dt className="text-[11px] font-sans text-slate-600">Single-Stage BW</dt>
            <dd className="mt-1 text-base font-bold text-slate-900">{fmtFreq(bw1Hz)}</dd>
          </div>
          <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3">
            <dt className="text-[11px] font-sans text-emerald-900">
              {mode === 'double' ? 'Double-Tuned BW' : `${stages}-Stage Sync BW`}
            </dt>
            <dd className="mt-1 text-base font-bold text-emerald-900">
              {fmtFreq(mode === 'double' ? bwDoubleHz : bwSyncHz)}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

/* ---------------- 5. Multivibrator & Schmitt Trigger Lab ---------------- */
const MultivibratorLab: React.FC<{
  defaultMode?: 'astable' | 'monostable' | 'bistable' | 'schmitt';
}> = ({ defaultMode = 'astable' }) => {
  const [mode, setMode] = useState(defaultMode);
  const [r1, setR1] = useState(22);
  const [c1, setC1] = useState(47);
  const [r2, setR2] = useState(22);
  const [c2, setC2] = useState(47);
  const [vcc, setVcc] = useState(12);
  const [vUtp, setVUtp] = useState(6.2);
  const [vLtp, setVLtp] = useState(3.8);

  const t1Ms = Math.LN2 * r1 * 1e3 * c1 * 1e-9 * 1e3;
  const t2Ms = Math.LN2 * r2 * 1e3 * c2 * 1e-9 * 1e3;
  const T = t1Ms + t2Ms;
  const freq = T > 0 ? 1000 / T : 0;
  const duty = T > 0 ? (t1Ms / T) * 100 : 50;
  const vH = Math.max(0, vUtp - vLtp);

  return (
    <div className="space-y-4 bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['bistable', 'Bistable'],
            ['monostable', 'Monostable'],
            ['astable', 'Astable'],
            ['schmitt', 'Schmitt Trigger'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              mode === id
                ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'schmitt' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-3.5">
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span>Upper Trigger <KatexExpr latex="V_{\text{UTP}}" className="text-[12px]" /></span><span className="font-mono font-semibold">{vUtp.toFixed(1)} V</span></div>
              <input type="range" min={3} max={11} step={0.2} value={vUtp} onChange={(e) => setVUtp(Number(e.target.value))} className="w-full eca-slider" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span>Lower Trigger <KatexExpr latex="V_{\text{LTP}}" className="text-[12px]" /></span><span className="font-mono font-semibold">{vLtp.toFixed(1)} V</span></div>
              <input type="range" min={1} max={9} step={0.2} value={vLtp} onChange={(e) => setVLtp(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs"><span>Supply <KatexExpr latex="V_{CC}" className="text-[12px]" /></span><span className="font-mono font-semibold">{vcc} V</span></div>
              <input type="range" min={5} max={24} value={vcc} onChange={(e) => setVcc(Number(e.target.value))} className="w-full eca-slider" />
            </label>
          </div>
          <dl className="grid grid-cols-2 gap-3 content-start font-mono tabular-nums">
            <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 p-4 col-span-2">
              <dt className="text-xs font-sans text-indigo-900">Hysteresis Width <KatexExpr latex="V_H = V_{\text{UTP}} - V_{\text{LTP}}" className="text-[12px]" /></dt>
              <dd className="mt-1 text-2xl font-bold text-indigo-950">{vH.toFixed(2)} V</dd>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <dt className="text-[11px] font-sans text-slate-600">Noise Margin</dt>
              <dd className="mt-1 text-sm font-bold text-emerald-700">±{(vH / 2).toFixed(2)} V pk</dd>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <dt className="text-[11px] font-sans text-slate-600">Status</dt>
              <dd className="mt-1 text-sm font-bold text-slate-900">{vUtp > vLtp ? 'Valid Hysteresis' : 'Adjust VUTP > VLTP'}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <div className="flex justify-between text-xs"><span><KatexExpr latex="R_1" className="text-[12px]" /></span><span className="font-mono font-semibold">{r1} kΩ</span></div>
                <input type="range" min={2} max={100} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full eca-slider" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs"><span><KatexExpr latex="C_1" className="text-[12px]" /></span><span className="font-mono font-semibold">{c1} nF</span></div>
                <input type="range" min={5} max={220} value={c1} onChange={(e) => setC1(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
              </label>
            </div>
            {mode === 'astable' && (
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs"><span><KatexExpr latex="R_2" className="text-[12px]" /></span><span className="font-mono font-semibold">{r2} kΩ</span></div>
                  <input type="range" min={2} max={100} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="w-full eca-slider" />
                </label>
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs"><span><KatexExpr latex="C_2" className="text-[12px]" /></span><span className="font-mono font-semibold">{c2} nF</span></div>
                  <input type="range" min={5} max={220} value={c2} onChange={(e) => setC2(Number(e.target.value))} className="w-full eca-slider eca-slider-emerald" />
                </label>
              </div>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-3 content-start font-mono tabular-nums">
            {mode === 'bistable' ? (
              <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 p-4 col-span-2">
                <dt className="text-xs font-sans text-indigo-900">Bistable Operation</dt>
                <dd className="mt-1 text-sm font-bold text-indigo-950">2 Stable States (Set / Reset memory) — Commutating C speeds switching</dd>
              </div>
            ) : mode === 'monostable' ? (
              <>
                <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 p-4 col-span-2">
                  <dt className="text-xs font-sans text-indigo-900">Output Pulse Width <KatexExpr latex="T_p = 0.693 R_1 C_1" className="text-[12px]" /></dt>
                  <dd className="mt-1 text-2xl font-bold text-indigo-950">{t1Ms.toFixed(2)} ms</dd>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 p-3">
                  <dt className="text-[11px] font-sans text-indigo-900">Frequency</dt>
                  <dd className="mt-1 text-xl font-bold text-indigo-950">{fmtFreq(freq)}</dd>
                </div>
                <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3">
                  <dt className="text-[11px] font-sans text-emerald-900">Duty Cycle</dt>
                  <dd className="mt-1 text-xl font-bold text-emerald-900">{duty.toFixed(1)}%</dd>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                  <dt className="text-[11px] font-sans text-slate-600"><KatexExpr latex="T_1" className="text-[11px]" /> / <KatexExpr latex="T_2" className="text-[11px]" /></dt>
                  <dd className="mt-1 text-sm font-bold text-slate-900">{t1Ms.toFixed(2)} / {t2Ms.toFixed(2)} ms</dd>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                  <dt className="text-[11px] font-sans text-slate-600">Period <KatexExpr latex="T" className="text-[11px]" /></dt>
                  <dd className="mt-1 text-sm font-bold text-slate-900">{T.toFixed(2)} ms</dd>
                </div>
              </>
            )}
          </dl>
        </div>
      )}
    </div>
  );
};

export const Unit345Lab: React.FC<{ config: LessonLabConfig; heading: string }> = ({
  config,
}) => {
  switch (config.kind) {
    case 'feedback':
      return <FeedbackLab defaultTopology={config.defaultTopology} />;
    case 'oscillator':
      return <OscillatorLab defaultOsc={config.defaultOsc} />;
    case 'power-amp':
      return <PowerAmpLab defaultMode={config.defaultMode} />;
    case 'tuned-amp':
      return <TunedAmpLab defaultMode={config.defaultMode} />;
    case 'multivibrator':
      return <MultivibratorLab defaultMode={config.defaultMode} />;
  }
};
