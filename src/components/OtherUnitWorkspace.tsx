import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CourseUnit, UnitId } from '../data/units';
import { MathFormula, RichMathText, formatProseNotation } from './MathFormula';
import { UnitQuizPanel } from './UnitQuizPanel';

interface OtherUnitWorkspaceProps {
  unit: CourseUnit;
  onAskTutorPrompt: (prompt: string) => void;
  onOpenUnit1: () => void;
  showQuiz?: boolean;
}

/* ---------------- Unit II: Frequency Response, fβ, fT & Miller Calculator ---------------- */
const FrequencyResponseCalculator: React.FC = () => {
  const [gmMs, setGmMs] = useState(50);       // mA/V
  const [beta0, setBeta0] = useState(100);
  const [cPiPf, setCPiPf] = useState(12);     // pF
  const [cMuPf, setCMuPf] = useState(1.5);    // pF
  const [rSigKohm, setRSigKohm] = useState(1.0); // kOhm
  const [rLoadKohm, setRLoadKohm] = useState(4.0); // kOhm

  const gm = gmMs * 1e-3;
  const rPiOhm = beta0 / gm;
  const rSigOhm = rSigKohm * 1e3;
  const rLoadOhm = rLoadKohm * 1e3;

  const cPi = cPiPf * 1e-12;
  const cMu = cMuPf * 1e-12;

  const fTHz = gm / (2 * Math.PI * (cPi + cMu));
  const fBetaHz = fTHz / beta0;

  const avMag = gm * rLoadOhm;
  const avDb = 20 * Math.log10(Math.max(avMag, 1e-6));
  const cMillerPf = cMuPf * (1 + avMag);
  const cInTotalPf = cPiPf + cMillerPf;

  const rThInOhm = (rSigOhm * rPiOhm) / (rSigOhm + rPiOhm);
  const fHHz = 1 / (2 * Math.PI * rThInOhm * (cInTotalPf * 1e-12));
  const gbwHz = avMag * fHHz;

  const fmtFreq = (hz: number) =>
    hz >= 1e9
      ? `${(hz / 1e9).toFixed(2)} GHz`
      : hz >= 1e6
      ? `${(hz / 1e6).toFixed(2)} MHz`
      : `${(hz / 1e3).toFixed(1)} kHz`;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <label htmlFor="fr-gm">Transconductance <MathFormula formula="gm" /></label>
            <span className="font-mono font-semibold">{gmMs} mA/V</span>
          </div>
          <input
            id="fr-gm"
            type="range"
            min={5}
            max={150}
            step={5}
            value={gmMs}
            onChange={(e) => setGmMs(Number(e.target.value))}
            className="w-full eca-slider"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <label htmlFor="fr-beta">Midband Current Gain <MathFormula formula="β0" /></label>
            <span className="font-mono font-semibold">{beta0}</span>
          </div>
          <input
            id="fr-beta"
            type="range"
            min={20}
            max={300}
            step={10}
            value={beta0}
            onChange={(e) => setBeta0(Number(e.target.value))}
            className="w-full eca-slider"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="fr-cpi"><MathFormula formula="Cπ" /></label>
              <span className="font-mono font-semibold">{cPiPf} pF</span>
            </div>
            <input
              id="fr-cpi"
              type="range"
              min={2}
              max={50}
              step={1}
              value={cPiPf}
              onChange={(e) => setCPiPf(Number(e.target.value))}
              className="w-full eca-slider eca-slider-emerald"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="fr-cmu"><MathFormula formula="Cµ" /></label>
              <span className="font-mono font-semibold">{cMuPf.toFixed(1)} pF</span>
            </div>
            <input
              id="fr-cmu"
              type="range"
              min={0.2}
              max={10}
              step={0.1}
              value={cMuPf}
              onChange={(e) => setCMuPf(Number(e.target.value))}
              className="w-full eca-slider eca-slider-emerald"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="fr-rsig"><MathFormula formula="Rsig" /></label>
              <span className="font-mono font-semibold">{rSigKohm.toFixed(1)} kΩ</span>
            </div>
            <input
              id="fr-rsig"
              type="range"
              min={0.1}
              max={10}
              step={0.1}
              value={rSigKohm}
              onChange={(e) => setRSigKohm(Number(e.target.value))}
              className="w-full eca-slider"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="fr-rl"><MathFormula formula="R'L" /></label>
              <span className="font-mono font-semibold">{rLoadKohm.toFixed(1)} kΩ</span>
            </div>
            <input
              id="fr-rl"
              type="range"
              min={0.5}
              max={15}
              step={0.5}
              value={rLoadKohm}
              onChange={(e) => setRLoadKohm(Number(e.target.value))}
              className="w-full eca-slider"
            />
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 content-start font-mono tabular-nums">
        <div className="rounded-lg bg-indigo-50/60 border border-indigo-200 p-3.5">
          <dt className="text-xs font-sans text-indigo-800">
            Transition Freq <MathFormula formula="fT" />
          </dt>
          <dd className="mt-1 text-xl font-bold text-indigo-950">{fmtFreq(fTHz)}</dd>
        </div>
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
          <dt className="text-xs font-sans text-slate-500">
            Beta Cutoff <MathFormula formula="fβ" />
          </dt>
          <dd className="mt-1 text-xl font-bold text-slate-900">{fmtFreq(fBetaHz)}</dd>
        </div>
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
          <dt className="text-xs font-sans text-slate-500">
            Miller Cap <MathFormula formula="CM,in" />
          </dt>
          <dd className="mt-1 text-lg font-bold text-rose-700">{cMillerPf.toFixed(1)} pF</dd>
          <div className="text-[11px] font-sans text-slate-500 mt-0.5">
            <MathFormula formula={`|Av0| = ${avMag.toFixed(0)}`} className="text-slate-600" /> ({avDb.toFixed(1)} dB)
          </div>
        </div>
        <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3.5">
          <dt className="text-xs font-sans text-emerald-800">
            Dominant Pole <MathFormula formula="fH" />
          </dt>
          <dd className="mt-1 text-lg font-bold text-emerald-900">{fmtFreq(fHHz)}</dd>
          <div className="text-[11px] font-sans text-emerald-800 mt-0.5">
            Gain-Bandwidth (GBW) = {fmtFreq(gbwHz)}
          </div>
        </div>
      </dl>
    </div>
  );
};

/* ---------------- Unit III: Feedback Amplifiers + Oscillators Dual Lab ---------------- */
type FeedbackTopology = 'series-shunt' | 'series-series' | 'shunt-shunt' | 'shunt-series';
type OscType = 'wien' | 'rc-phase' | 'hartley' | 'colpitts';

const FeedbackOscillatorLab: React.FC = () => {
  const [subTab, setSubTab] = useState<'feedback' | 'oscillator'>('feedback');

  // Feedback state
  const [topology, setTopology] = useState<FeedbackTopology>('series-shunt');
  const [openGain, setOpenGain] = useState(1000);
  const [betaPct, setBetaPct] = useState(2.0);
  const [fHKhz, setFHKhz] = useState(25);
  const [riKohm, setRiKohm] = useState(10);
  const [roOhm, setRoOhm] = useState(1000);

  // Oscillator state
  const [oscType, setOscType] = useState<OscType>('wien');
  const [rKohm, setRKohm] = useState(10);
  const [cNf, setCNf] = useState(10);
  const [l1Uh, setL1Uh] = useState(100);
  const [l2Uh, setL2Uh] = useState(50);
  const [c1Pf, setC1Pf] = useState(220);
  const [c2Pf, setC2Pf] = useState(470);

  const beta = betaPct / 100;
  const desensitivity = 1 + openGain * beta;
  const closedGain = openGain / desensitivity;
  const closedGainDb = 20 * Math.log10(Math.max(closedGain, 1e-6));
  const fHfKhz = fHKhz * desensitivity;
  const isSeriesInput = topology === 'series-shunt' || topology === 'series-series';
  const isShuntOutput = topology === 'series-shunt' || topology === 'shunt-shunt';
  const rifKohm = isSeriesInput ? riKohm * desensitivity : riKohm / desensitivity;
  const rofOhm = isShuntOutput ? roOhm / desensitivity : roOhm * desensitivity;

  let foHz = 0;
  let minGainLabel = '';
  if (oscType === 'wien') {
    foHz = 1 / (2 * Math.PI * (rKohm * 1e3) * (cNf * 1e-9));
    minGainLabel = 'Av ≥ 3.0 (Non-Inverting)';
  } else if (oscType === 'rc-phase') {
    foHz = 1 / (2 * Math.PI * (rKohm * 1e3) * (cNf * 1e-9) * Math.sqrt(6));
    minGainLabel = '|Av| ≥ 29 (Inverting)';
  } else if (oscType === 'hartley') {
    foHz = 1 / (2 * Math.PI * Math.sqrt((l1Uh + l2Uh) * 1e-6 * c1Pf * 1e-12));
    minGainLabel = `|Av| ≥ L1/L2 = ${(l1Uh / l2Uh).toFixed(2)}`;
  } else {
    const cEq = ((c1Pf * c2Pf) / (c1Pf + c2Pf)) * 1e-12;
    foHz = 1 / (2 * Math.PI * Math.sqrt(l1Uh * 1e-6 * cEq));
    minGainLabel = `|Av| ≥ C2/C1 = ${(c2Pf / c1Pf).toFixed(2)}`;
  }

  const fmtOsc = (hz: number) =>
    hz >= 1e6
      ? `${(hz / 1e6).toFixed(3)} MHz`
      : hz >= 1e3
      ? `${(hz / 1e3).toFixed(2)} kHz`
      : `${hz.toFixed(1)} Hz`;

  return (
    <div className="space-y-5">
      {/* Sub-mode switcher */}
      <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
        <button
          type="button"
          onClick={() => setSubTab('feedback')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            subTab === 'feedback'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Feedback Amplifiers
        </button>
        <button
          type="button"
          onClick={() => setSubTab('oscillator')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            subTab === 'oscillator'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Oscillators (RC / LC)
        </button>
      </div>

      {subTab === 'feedback' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['series-shunt', 'Series-Shunt'],
                ['series-series', 'Series-Series'],
                ['shunt-shunt', 'Shunt-Shunt'],
                ['shunt-series', 'Shunt-Series'],
              ] as [FeedbackTopology, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTopology(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  topology === id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="fb-A">Open-Loop Gain <MathFormula formula="A" /></label>
                  <span className="font-mono font-semibold">{openGain} V/V</span>
                </div>
                <input
                  id="fb-A"
                  type="range"
                  min={50}
                  max={5000}
                  step={50}
                  value={openGain}
                  onChange={(e) => setOpenGain(Number(e.target.value))}
                  className="w-full eca-slider"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="fb-beta">Feedback Factor <MathFormula formula="β" /></label>
                  <span className="font-mono font-semibold">{beta.toFixed(3)} ({betaPct.toFixed(1)}%)</span>
                </div>
                <input
                  id="fb-beta"
                  type="range"
                  min={0.1}
                  max={10}
                  step={0.1}
                  value={betaPct}
                  onChange={(e) => setBetaPct(Number(e.target.value))}
                  className="w-full eca-slider eca-slider-emerald"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="fb-fh">Open-Loop Cutoff <MathFormula formula="fH" /></label>
                  <span className="font-mono font-semibold">{fHKhz} kHz</span>
                </div>
                <input
                  id="fb-fh"
                  type="range"
                  min={5}
                  max={200}
                  step={5}
                  value={fHKhz}
                  onChange={(e) => setFHKhz(Number(e.target.value))}
                  className="w-full eca-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label htmlFor="fb-ri" className="block text-xs text-slate-600 mb-1">
                    Open-loop <MathFormula formula="Ri" /> (kΩ)
                  </label>
                  <input
                    id="fb-ri"
                    type="number"
                    min={0.5}
                    max={500}
                    step={0.5}
                    value={riKohm}
                    onChange={(e) => setRiKohm(Math.max(0.5, Number(e.target.value) || 0.5))}
                    className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
                <div>
                  <label htmlFor="fb-ro" className="block text-xs text-slate-600 mb-1">
                    Open-loop <MathFormula formula="Ro" /> (Ω)
                  </label>
                  <input
                    id="fb-ro"
                    type="number"
                    min={10}
                    max={50000}
                    step={50}
                    value={roOhm}
                    onChange={(e) => setRoOhm(Math.max(10, Number(e.target.value) || 10))}
                    className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 content-start font-mono tabular-nums">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                <dt className="text-xs font-sans text-slate-500">
                  Desensitivity (<MathFormula formula="1 + Aβ" className="text-slate-600" />)
                </dt>
                <dd className="mt-1 text-xl font-bold text-indigo-700">{desensitivity.toFixed(1)}×</dd>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                <dt className="text-xs font-sans text-slate-500">
                  Closed-Loop Gain <MathFormula formula="Af" className="text-slate-600" />
                </dt>
                <dd className="mt-1 text-xl font-bold text-emerald-700">
                  {closedGain.toFixed(2)}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    ({closedGainDb.toFixed(1)} dB)
                  </span>
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                <dt className="text-xs font-sans text-slate-500">
                  Extended Cutoff <MathFormula formula="fHf" className="text-slate-600" />
                </dt>
                <dd className="mt-1 text-lg font-bold text-slate-900">
                  {fHfKhz >= 1000 ? `${(fHfKhz / 1000).toFixed(2)} MHz` : `${fHfKhz.toFixed(0)} kHz`}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                <dt className="text-xs font-sans text-slate-500">
                  <MathFormula formula={isSeriesInput ? 'Rif ↑' : 'Rif ↓'} className="text-slate-600" /> ·{' '}
                  <MathFormula formula={isShuntOutput ? 'Rof ↓' : 'Rof ↑'} className="text-slate-600" />
                </dt>
                <dd className="mt-1 text-xs font-semibold text-slate-900 space-y-0.5">
                  <div>
                    <MathFormula
                      formula={`Rif = ${rifKohm >= 1000 ? `${(rifKohm / 1000).toFixed(2)} MΩ` : `${rifKohm.toFixed(2)} kΩ`}`}
                    />
                  </div>
                  <div>
                    <MathFormula
                      formula={`Rof = ${rofOhm >= 1000 ? `${(rofOhm / 1000).toFixed(2)} kΩ` : `${rofOhm.toFixed(1)} Ω`}`}
                    />
                  </div>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['wien', 'Wien-Bridge (RC)'],
                ['rc-phase', 'Phase-Shift (3-RC)'],
                ['hartley', 'Hartley (LC)'],
                ['colpitts', 'Colpitts (LC)'],
              ] as [OscType, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setOscType(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  oscType === id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-4">
              {oscType === 'wien' || oscType === 'rc-phase' ? (
                <>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <label htmlFor="osc-r">Resistance <MathFormula formula="R" /></label>
                      <span className="font-mono font-semibold">{rKohm} kΩ</span>
                    </div>
                    <input
                      id="osc-r"
                      type="range"
                      min={1}
                      max={100}
                      step={1}
                      value={rKohm}
                      onChange={(e) => setRKohm(Number(e.target.value))}
                      className="w-full eca-slider"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <label htmlFor="osc-c">Capacitance <MathFormula formula="C" /></label>
                      <span className="font-mono font-semibold">{cNf} nF</span>
                    </div>
                    <input
                      id="osc-c"
                      type="range"
                      min={1}
                      max={200}
                      step={1}
                      value={cNf}
                      onChange={(e) => setCNf(Number(e.target.value))}
                      className="w-full eca-slider eca-slider-emerald"
                    />
                  </div>
                </>
              ) : oscType === 'hartley' ? (
                <>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <label htmlFor="osc-l1">Inductor <MathFormula formula="L1" /></label>
                      <span className="font-mono font-semibold">{l1Uh} µH</span>
                    </div>
                    <input
                      id="osc-l1"
                      type="range"
                      min={10}
                      max={500}
                      step={5}
                      value={l1Uh}
                      onChange={(e) => setL1Uh(Number(e.target.value))}
                      className="w-full eca-slider"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <label htmlFor="osc-l2">Inductor <MathFormula formula="L2" /></label>
                      <span className="font-mono font-semibold">{l2Uh} µH</span>
                    </div>
                    <input
                      id="osc-l2"
                      type="range"
                      min={10}
                      max={500}
                      step={5}
                      value={l2Uh}
                      onChange={(e) => setL2Uh(Number(e.target.value))}
                      className="w-full eca-slider"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <label htmlFor="osc-c1h">Tank Capacitor <MathFormula formula="C" /></label>
                      <span className="font-mono font-semibold">{c1Pf} pF</span>
                    </div>
                    <input
                      id="osc-c1h"
                      type="range"
                      min={20}
                      max={1000}
                      step={10}
                      value={c1Pf}
                      onChange={(e) => setC1Pf(Number(e.target.value))}
                      className="w-full eca-slider eca-slider-emerald"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <label htmlFor="osc-lc">Tank Inductor <MathFormula formula="L" /></label>
                      <span className="font-mono font-semibold">{l1Uh} µH</span>
                    </div>
                    <input
                      id="osc-lc"
                      type="range"
                      min={10}
                      max={500}
                      step={5}
                      value={l1Uh}
                      onChange={(e) => setL1Uh(Number(e.target.value))}
                      className="w-full eca-slider"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <label htmlFor="osc-c1">Capacitor <MathFormula formula="C1" /></label>
                      <span className="font-mono font-semibold">{c1Pf} pF</span>
                    </div>
                    <input
                      id="osc-c1"
                      type="range"
                      min={20}
                      max={1000}
                      step={10}
                      value={c1Pf}
                      onChange={(e) => setC1Pf(Number(e.target.value))}
                      className="w-full eca-slider eca-slider-emerald"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <label htmlFor="osc-c2">Capacitor <MathFormula formula="C2" /></label>
                      <span className="font-mono font-semibold">{c2Pf} pF</span>
                    </div>
                    <input
                      id="osc-c2"
                      type="range"
                      min={20}
                      max={1000}
                      step={10}
                      value={c2Pf}
                      onChange={(e) => setC2Pf(Number(e.target.value))}
                      className="w-full eca-slider eca-slider-emerald"
                    />
                  </div>
                </>
              )}
            </div>

            <dl className="grid grid-cols-1 gap-3 content-start font-mono tabular-nums">
              <div className="rounded-lg bg-indigo-50/60 border border-indigo-200 p-4">
                <dt className="text-xs font-sans font-medium text-indigo-800">
                  Oscillation Frequency <MathFormula formula="fo" />
                </dt>
                <dd className="mt-1 text-2xl font-bold text-indigo-950">{fmtOsc(foHz)}</dd>
              </div>
              <div className="rounded-lg bg-emerald-50/60 border border-emerald-200 p-4">
                <dt className="text-xs font-sans font-medium text-emerald-800">
                  Barkhausen Startup Gain Condition
                </dt>
                <dd className="mt-1 text-base font-bold text-emerald-950">
                  <MathFormula formula={minGainLabel} className="text-emerald-950 font-bold" />
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- Unit IV: Power Amplifier Efficiency Calculator ---------------- */
type AmpClass = 'class-a-res' | 'class-a-xfmr' | 'class-b';

const PowerAmpCalculator: React.FC = () => {
  const [ampClass, setAmpClass] = useState<AmpClass>('class-b');
  const [vcc, setVcc] = useState(15);
  const [rL, setRL] = useState(8);
  const [swingPct, setSwingPct] = useState(80);

  const maxPeakV = ampClass === 'class-a-res' ? vcc / 2 : vcc;
  const vPeak = (swingPct / 100) * maxPeakV;
  const pAc = (vPeak * vPeak) / (2 * rL);

  let pDc = 0;
  let maxTheoryEff = 78.5;
  if (ampClass === 'class-a-res') {
    pDc = (vcc * vcc) / (2 * rL);
    maxTheoryEff = 25.0;
  } else if (ampClass === 'class-a-xfmr') {
    pDc = (vcc * vcc) / rL;
    maxTheoryEff = 50.0;
  } else {
    pDc = (2 * vcc * vPeak) / (Math.PI * rL);
    maxTheoryEff = 78.5;
  }

  const pDiss = Math.max(0, pDc - pAc);
  const effPct = pDc > 0 ? (pAc / pDc) * 100 : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['class-a-res', 'Class A (Series-Fed)'],
            ['class-a-xfmr', 'Class A (Transformer)'],
            ['class-b', 'Class B Complementary Symmetry'],
          ] as [AmpClass, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setAmpClass(id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              ampClass === id
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-4">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="pa-vcc">Supply Voltage <MathFormula formula="VCC" /></label>
              <span className="font-mono font-semibold">{vcc} V</span>
            </div>
            <input
              id="pa-vcc"
              type="range"
              min={5}
              max={48}
              step={1}
              value={vcc}
              onChange={(e) => setVcc(Number(e.target.value))}
              className="w-full eca-slider"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="pa-rl">Load Resistance <MathFormula formula="RL" /></label>
              <span className="font-mono font-semibold">{rL} Ω</span>
            </div>
            <input
              id="pa-rl"
              type="range"
              min={4}
              max={64}
              step={2}
              value={rL}
              onChange={(e) => setRL(Number(e.target.value))}
              className="w-full eca-slider"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="pa-swing">Signal Swing (% of Max <MathFormula formula="Vm" />)</label>
              <span className="font-mono font-semibold">{swingPct}% ({vPeak.toFixed(1)} V pk)</span>
            </div>
            <input
              id="pa-swing"
              type="range"
              min={5}
              max={100}
              step={5}
              value={swingPct}
              onChange={(e) => setSwingPct(Number(e.target.value))}
              className="w-full eca-slider eca-slider-emerald"
            />
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 content-start font-mono tabular-nums">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
            <dt className="text-xs font-sans text-slate-500">
              AC Load Power <MathFormula formula="PAC" className="text-slate-600" />
            </dt>
            <dd className="mt-1 text-xl font-bold text-indigo-700">{pAc.toFixed(2)} W</dd>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
            <dt className="text-xs font-sans text-slate-500">
              DC Supply Power <MathFormula formula="PDC" className="text-slate-600" />
            </dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">{pDc.toFixed(2)} W</dd>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
            <dt className="text-xs font-sans text-slate-500">
              Transistor Heat <MathFormula formula="PD" className="text-slate-600" />
            </dt>
            <dd className="mt-1 text-lg font-bold text-rose-700">{pDiss.toFixed(2)} W</dd>
          </div>
          <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3.5">
            <dt className="text-xs font-sans text-emerald-800">
              Efficiency <MathFormula formula="η" className="text-emerald-900" /> (Max {maxTheoryEff}%)
            </dt>
            <dd className="mt-1 text-xl font-bold text-emerald-800">{effPct.toFixed(1)}%</dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

/* ---------------- Unit V: Tuned Amplifiers + Multivibrators Dual Lab ---------------- */
const TunedMultivibratorLab: React.FC = () => {
  const [subTab, setSubTab] = useState<'tuned' | 'multivibrator'>('tuned');

  // Tuned amplifier state
  const [lUh, setLUh] = useState(25);
  const [cPf, setCPf] = useState(100);
  const [qEff, setQEff] = useState(40);
  const [stages, setStages] = useState(2);

  // Astable multivibrator state
  const [r1Kohm, setR1Kohm] = useState(22);
  const [c1Nf, setC1Nf] = useState(47);
  const [r2Kohm, setR2Kohm] = useState(22);
  const [c2Nf, setC2Nf] = useState(47);

  const frHz = 1 / (2 * Math.PI * Math.sqrt(lUh * 1e-6 * cPf * 1e-12));
  const bw1Hz = frHz / qEff;
  const shrink = Math.sqrt(Math.pow(2, 1 / stages) - 1);
  const bwnHz = bw1Hz * shrink;

  const t1Ms = Math.LN2 * (r1Kohm * 1e3) * (c1Nf * 1e-9) * 1e3;
  const t2Ms = Math.LN2 * (r2Kohm * 1e3) * (c2Nf * 1e-9) * 1e3;
  const periodMs = t1Ms + t2Ms;
  const astableFreqHz = periodMs > 0 ? 1000 / periodMs : 0;
  const dutyCyclePct = periodMs > 0 ? (t1Ms / periodMs) * 100 : 50;

  const fmtFreq = (hz: number) =>
    hz >= 1e6
      ? `${(hz / 1e6).toFixed(3)} MHz`
      : hz >= 1e3
      ? `${(hz / 1e3).toFixed(2)} kHz`
      : `${hz.toFixed(1)} Hz`;

  return (
    <div className="space-y-5">
      <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
        <button
          type="button"
          onClick={() => setSubTab('tuned')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            subTab === 'tuned'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Tuned RF Amplifiers
        </button>
        <button
          type="button"
          onClick={() => setSubTab('multivibrator')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            subTab === 'multivibrator'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Transistor Multivibrator Timing
        </button>
      </div>

      {subTab === 'tuned' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <label htmlFor="ta-l">Tank Inductance <MathFormula formula="L" /></label>
                <span className="font-mono font-semibold">{lUh} µH</span>
              </div>
              <input
                id="ta-l"
                type="range"
                min={1}
                max={200}
                step={1}
                value={lUh}
                onChange={(e) => setLUh(Number(e.target.value))}
                className="w-full eca-slider"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <label htmlFor="ta-c">Tank Capacitance <MathFormula formula="C" /></label>
                <span className="font-mono font-semibold">{cPf} pF</span>
              </div>
              <input
                id="ta-c"
                type="range"
                min={10}
                max={1000}
                step={5}
                value={cPf}
                onChange={(e) => setCPf(Number(e.target.value))}
                className="w-full eca-slider"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <label htmlFor="ta-q">Loaded Quality Factor <MathFormula formula="Qeff" /></label>
                <span className="font-mono font-semibold">{qEff}</span>
              </div>
              <input
                id="ta-q"
                type="range"
                min={5}
                max={150}
                step={1}
                value={qEff}
                onChange={(e) => setQEff(Number(e.target.value))}
                className="w-full eca-slider eca-slider-emerald"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <label htmlFor="ta-n">Synchronous Tuned Stages <MathFormula formula="n" /></label>
                <span className="font-mono font-semibold">n = {stages}</span>
              </div>
              <input
                id="ta-n"
                type="range"
                min={1}
                max={5}
                step={1}
                value={stages}
                onChange={(e) => setStages(Number(e.target.value))}
                className="w-full eca-slider eca-slider-emerald"
              />
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 content-start font-mono tabular-nums">
            <div className="rounded-lg bg-indigo-50/60 border border-indigo-200 p-4 sm:col-span-2">
              <dt className="text-xs font-sans font-medium text-indigo-800">
                Resonant Frequency <MathFormula formula="fr = 1 / (2π√(L·C))" />
              </dt>
              <dd className="mt-1 text-2xl font-bold text-indigo-950">{fmtFreq(frHz)}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
              <dt className="text-xs font-sans text-slate-500">Single-Stage BW</dt>
              <dd className="mt-1 text-lg font-bold text-slate-900">{fmtFreq(bw1Hz)}</dd>
            </div>
            <div className="rounded-lg bg-emerald-50/60 border border-emerald-200 p-3.5">
              <dt className="text-xs font-sans text-emerald-800">{stages}-Stage Synchronous BW</dt>
              <dd className="mt-1 text-lg font-bold text-emerald-900">{fmtFreq(bwnHz)}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="mv-r1"><MathFormula formula="R1" /></label>
                  <span className="font-mono font-semibold">{r1Kohm} kΩ</span>
                </div>
                <input
                  id="mv-r1"
                  type="range"
                  min={2}
                  max={100}
                  step={1}
                  value={r1Kohm}
                  onChange={(e) => setR1Kohm(Number(e.target.value))}
                  className="w-full eca-slider"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="mv-c1"><MathFormula formula="C1" /></label>
                  <span className="font-mono font-semibold">{c1Nf} nF</span>
                </div>
                <input
                  id="mv-c1"
                  type="range"
                  min={5}
                  max={220}
                  step={1}
                  value={c1Nf}
                  onChange={(e) => setC1Nf(Number(e.target.value))}
                  className="w-full eca-slider eca-slider-emerald"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="mv-r2"><MathFormula formula="R2" /></label>
                  <span className="font-mono font-semibold">{r2Kohm} kΩ</span>
                </div>
                <input
                  id="mv-r2"
                  type="range"
                  min={2}
                  max={100}
                  step={1}
                  value={r2Kohm}
                  onChange={(e) => setR2Kohm(Number(e.target.value))}
                  className="w-full eca-slider"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="mv-c2"><MathFormula formula="C2" /></label>
                  <span className="font-mono font-semibold">{c2Nf} nF</span>
                </div>
                <input
                  id="mv-c2"
                  type="range"
                  min={5}
                  max={220}
                  step={1}
                  value={c2Nf}
                  onChange={(e) => setC2Nf(Number(e.target.value))}
                  className="w-full eca-slider eca-slider-emerald"
                />
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 content-start font-mono tabular-nums">
            <div className="rounded-lg bg-indigo-50/60 border border-indigo-200 p-3.5">
              <dt className="text-xs font-sans text-indigo-800">Astable Frequency</dt>
              <dd className="mt-1 text-xl font-bold text-indigo-950">{fmtFreq(astableFreqHz)}</dd>
            </div>
            <div className="rounded-lg bg-emerald-50/60 border border-emerald-200 p-3.5">
              <dt className="text-xs font-sans text-emerald-800">
                Duty Cycle (<MathFormula formula="T1 / T" className="text-emerald-900" />)
              </dt>
              <dd className="mt-1 text-xl font-bold text-emerald-900">{dutyCyclePct.toFixed(1)}%</dd>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
              <dt className="text-xs font-sans text-slate-500">
                Pulse <MathFormula formula="T1" className="text-slate-600" /> (Monostable <MathFormula formula="Tp" className="text-slate-600" />)
              </dt>
              <dd className="mt-1 text-base font-bold text-slate-900">{t1Ms.toFixed(2)} ms</dd>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
              <dt className="text-xs font-sans text-slate-500">
                Total Period <MathFormula formula="T = T1 + T2" className="text-slate-600" />
              </dt>
              <dd className="mt-1 text-base font-bold text-slate-900">{periodMs.toFixed(2)} ms</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
};

const CALCULATOR_TITLE: Record<Exclude<UnitId, 'unit-1'>, string> = {
  'unit-2': 'Laboratory Exercise: High-Frequency Hybrid-π, Miller & fT / fβ',
  'unit-3': 'Laboratory Exercise: Feedback Topologies & Oscillators',
  'unit-4': 'Laboratory Exercise: Power Amplifier Efficiency & Dissipation',
  'unit-5': 'Laboratory Exercise: Tuned RF Amplifiers & Multivibrator Timing',
};

export const OtherUnitWorkspace: React.FC<OtherUnitWorkspaceProps> = ({
  unit,
  onAskTutorPrompt,
  onOpenUnit1,
  showQuiz = true,
}) => {
  if (unit.id === 'unit-1') return null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
            {unit.code}: {unit.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            {formatProseNotation(unit.subtitle, 'ou-sub')}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenUnit1}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#102a4c] bg-white border border-slate-300 rounded hover:bg-slate-50 transition-colors self-start lg:self-auto whitespace-nowrap shrink-0"
        >
          Open Unit 1
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Laboratory Exercise */}
      <section className="bg-white rounded border border-slate-300 p-5 sm:p-6 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h3 className="text-base font-bold text-[#102a4c]">
            {unit.id === 'unit-2' ? (
              <>
                Laboratory Exercise: High-Frequency Hybrid-π, Miller &amp; <MathFormula formula="fT" /> / <MathFormula formula="fβ" />
              </>
            ) : (
              CALCULATOR_TITLE[unit.id]
            )}
          </h3>
        </div>

        {unit.id === 'unit-2' && <FrequencyResponseCalculator />}
        {unit.id === 'unit-3' && <FeedbackOscillatorLab />}
        {unit.id === 'unit-4' && <PowerAmpCalculator />}
        {unit.id === 'unit-5' && <TunedMultivibratorLab />}
      </section>

      {/* Summary Equations */}
      <section className="rounded bg-slate-50 border border-slate-300 p-5 sm:p-6">
        <h3 className="text-sm font-bold text-[#102a4c] mb-3">
          Summary of Governing Equations
        </h3>
        <div className="space-y-2">
          {unit.keyFormulas.map((eq, idx) => (
            <MathFormula key={idx} formula={eq} display={true} />
          ))}
        </div>
      </section>

      {/* Theory Notes & Practice Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {unit.notes.map((note, idx) => (
            <article
              key={idx}
              className="bg-white rounded border border-slate-300 p-5 sm:p-6 space-y-2"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="text-xs font-mono font-semibold text-[#1b3f73] shrink-0">
                  0{idx + 1}
                </span>
                <h3 className="text-base font-bold text-[#102a4c]">
                  {formatProseNotation(note.heading, `ou-nh-${idx}`)}
                </h3>
              </div>
              <div className="text-sm text-slate-700 leading-relaxed">
                <RichMathText text={note.body} />
              </div>
            </article>
          ))}
        </div>

        <aside className="lg:col-span-4 bg-white rounded border border-slate-300 p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#102a4c]">
            ECA Help — {unit.code}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Select a question below to work through {unit.title} derivations step by step.
          </p>
          <div className="space-y-2 pt-1">
            {unit.tutorPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => onAskTutorPrompt(prompt)}
                className="w-full text-left px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-[#eef3f9] hover:text-[#102a4c] border border-slate-200 hover:border-[#1b3f73] rounded transition-colors"
              >
                {formatProseNotation(prompt, `ou-tp-${prompt.slice(0, 12)}`)}
              </button>
            ))}
          </div>
        </aside>
      </div>

      {/* End-of-Unit Overall Assessment Quiz (15 MCQs) */}
      {showQuiz && (
        <UnitQuizPanel
          key={`quiz-${unit.id}`}
          unitId={unit.id}
          unitCode={unit.code}
          unitTitle={unit.title}
          onAskTutor={onAskTutorPrompt}
        />
      )}
    </div>
  );
};
