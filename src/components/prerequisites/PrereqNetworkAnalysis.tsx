import React, { useState } from 'react';
import { MathFormula, renderSvgNotation } from '../MathFormula';
import {
  EquationGrid,
  FigureBox,
  ObservationsBox,
  SolvedExampleBox,
  SubtopicCard,
  SvgCapacitorV,
  SvgGround,
  SvgNodeDot,
  SvgResistorH,
  SvgResistorV,
  SvgVoltageSource,
} from './PrereqShared';

export const PrereqNetworkAnalysis: React.FC = () => {
  // 1.1 Ohm's law interactive state
  const [ohmV, setOhmV] = useState<number>(6);
  const [ohmR, setOhmR] = useState<number>(2); // kΩ
  const ohmI = ohmV / ohmR; // mA
  const ohmP = ohmV * ohmI; // mW

  // 1.2 Series & Parallel interactive state
  const [spVs, setSpVs] = useState<number>(12);
  const [spR1, setSpR1] = useState<number>(2); // kΩ
  const [spR2, setSpR2] = useState<number>(4); // kΩ
  const rSeries = spR1 + spR2;
  const iSeries = spVs / rSeries; // mA
  const rParallel = (spR1 * spR2) / (spR1 + spR2);
  const iParallel = spVs / rParallel; // mA

  // 1.4 Voltage & Current divider interactive state
  const [divR1, setDivR1] = useState<number>(10); // kΩ
  const [divR2, setDivR2] = useState<number>(5); // kΩ
  const divVs = 12;
  const divIs = 6; // mA
  const divVout = (divVs * divR2) / (divR1 + divR2);
  const divI1 = (divIs * divR2) / (divR1 + divR2);
  const divI2 = (divIs * divR1) / (divR1 + divR2);

  // 1.5 Thévenin interactive state
  const [thVs, setThVs] = useState<number>(12);
  const [thR1, setThR1] = useState<number>(30); // kΩ
  const [thR2, setThR2] = useState<number>(10); // kΩ
  const [thRL, setThRL] = useState<number>(5); // kΩ
  const vTh = (thVs * thR2) / (thR1 + thR2);
  const rTh = (thR1 * thR2) / (thR1 + thR2);
  const iLoadTh = vTh / (rTh + thRL); // mA
  const vLoadTh = iLoadTh * thRL;

  // 1.6 RC Charging / Discharging interactive state
  const [rcMode, setRcMode] = useState<'charge' | 'discharge'>('charge');
  const [rcR, setRcR] = useState<number>(10); // kΩ
  const [rcC, setRcC] = useState<number>(10); // µF
  const rcVs = 10; // V
  const tauMs = rcR * rcC; // kΩ * µF = ms
  const iPeakMa = rcVs / rcR; // mA

  // 1.7 AC Sinusoidal interactive state
  const [acVm, setAcVm] = useState<number>(5); // V
  const [acFreq, setAcFreq] = useState<number>(1); // kHz
  const [acPhaseDeg, setAcPhaseDeg] = useState<number>(0); // deg
  const acVrms = acVm / Math.SQRT2;
  const acVpp = 2 * acVm;
  const acPeriodMs = 1 / acFreq; // ms

  // Build V-I line points for Ohm's law SVG (V: 0..12 V -> x: 52..332, I: 0..12 mA -> y: 196..26)
  const viMaxV = 12;
  const viMaxI = 12;
  const mapViX = (v: number) => 52 + (v / viMaxV) * 280;
  const mapViY = (i: number) => 196 - (Math.min(i, viMaxI) / viMaxI) * 170;
  const lineEndV = Math.min(viMaxV, viMaxI * ohmR);
  const lineEndI = lineEndV / ohmR;

  // Build exact RC exponential curve points over t = 0..5*tau (x: 56..346, y: 186..34)
  const rcVPoints: string[] = [];
  const rcIPoints: string[] = [];
  for (let k = 0; k <= 60; k++) {
    const tOverTau = (k / 60) * 5;
    const x = 56 + (tOverTau / 5) * 290;
    const vNorm = rcMode === 'charge' ? 1 - Math.exp(-tOverTau) : Math.exp(-tOverTau);
    const iNorm = Math.exp(-tOverTau);
    const yV = 186 - vNorm * 145;
    const yI = 186 - iNorm * 145;
    rcVPoints.push(`${x.toFixed(1)},${yV.toFixed(1)}`);
    rcIPoints.push(`${x.toFixed(1)},${yI.toFixed(1)}`);
  }

  // Build exact AC sinusoidal waveform points over t = 0..2 ms (x: 56..356, midY: 112)
  const acPoints: string[] = [];
  const acRefPoints: string[] = [];
  const tWindowMs = 2; // 2 ms fixed horizontal window
  const phaseRad = (acPhaseDeg * Math.PI) / 180;
  for (let k = 0; k <= 120; k++) {
    const tMs = (k / 120) * tWindowMs;
    const x = 56 + (tMs / tWindowMs) * 300;
    const vVal = acVm * Math.sin(2 * Math.PI * acFreq * tMs + phaseRad);
    const vRef = acVm * Math.sin(2 * Math.PI * acFreq * tMs);
    const y = 112 - (vVal / 10) * 76;
    const yRef = 112 - (vRef / 10) * 76;
    acPoints.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    acRefPoints.push(`${x.toFixed(1)},${yRef.toFixed(1)}`);
  }

  return (
    <div className="space-y-6">
      {/* 1.1 Ohm's Law */}
      <SubtopicCard
        code="1.1"
        title="Ohm's Law and Linear V–I Characteristic"
        summary="Ohm's Law states that the current through an ideal linear resistor is directly proportional to the applied voltage and inversely proportional to its resistance. It is the foundation for every DC bias drop and small-signal gain equation."
      >
        <EquationGrid
          equations={[
            { label: "Ohm's Law", formula: 'V = I · R' },
            { label: 'Current & Conductance', formula: 'I = V / R = G · V' },
            { label: 'Power Dissipated', formula: 'P = V · I = I^2 · R = V^2 / R' },
          ]}
        />

        {/* Interactive sliders */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Supply Voltage <MathFormula formula="V" /></span>
              <span className="font-mono text-[#102a4c]">{ohmV.toFixed(1)} V</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              step={0.5}
              value={ohmV}
              onChange={(e) => setOhmV(Number(e.target.value))}
              className="w-full accent-[#1e3a5f]"
            />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Resistance <MathFormula formula="R" /></span>
              <span className="font-mono text-[#102a4c]">{ohmR.toFixed(1)} kΩ</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={6}
              step={0.5}
              value={ohmR}
              onChange={(e) => setOhmR(Number(e.target.value))}
              className="w-full accent-[#1e3a5f]"
            />
          </label>
          <div className="rounded bg-white border border-slate-200 px-3 py-2 text-xs">
            <div className="text-slate-500">Current <MathFormula formula="I = V / R" /></div>
            <div className="font-mono font-bold text-sm text-[#102a4c]">{ohmI.toFixed(2)} mA</div>
          </div>
          <div className="rounded bg-white border border-slate-200 px-3 py-2 text-xs">
            <div className="text-slate-500">Power <MathFormula formula="P = V · I" /></div>
            <div className="font-mono font-bold text-sm text-emerald-800">{ohmP.toFixed(1)} mW</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FigureBox
            figureNumber="Fig. 1.1a"
            title="Ohm's Law Test Circuit"
            badge="Linear DC"
            caption="Conventional current I leaves the positive terminal of voltage source V, enters the positive-polarity terminal of resistor R (passive sign convention), and returns through ground."
          >
            <svg viewBox="0 0 360 220" className="w-full max-w-md h-auto" role="img" aria-label="Ohm's law circuit">
              {/* Closed loop wires */}
              <line x1="90" y1="54" x2="255" y2="54" stroke="#1e293b" strokeWidth="2" />
              <line x1="90" y1="54" x2="90" y2="94" stroke="#1e293b" strokeWidth="2" />
              <line x1="90" y1="126" x2="90" y2="174" stroke="#1e293b" strokeWidth="2" />
              <line x1="90" y1="174" x2="255" y2="174" stroke="#1e293b" strokeWidth="2" />
              <line x1="255" y1="54" x2="255" y2="86" stroke="#1e293b" strokeWidth="2" />
              <line x1="255" y1="134" x2="255" y2="174" stroke="#1e293b" strokeWidth="2" />

              <SvgVoltageSource cx={90} cy={110} label="V" sublabel={`${ohmV.toFixed(1)} V`} />
              <SvgResistorV x={255} cy={110} label="R" sublabel={`${ohmR.toFixed(1)} kΩ`} />
              <SvgGround x={172} y={174} />
              <SvgNodeDot x={172} y={174} />

              {/* Current arrow */}
              <line x1="145" y1="42" x2="200" y2="42" stroke="#b91c1c" strokeWidth="2" />
              <polygon points="200,38 210,42 200,46" fill="#b91c1c" />
              <text x="176" y="34" textAnchor="middle" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                I = {ohmI.toFixed(2)} mA
              </text>

              {/* Polarity across R */}
              <text x="235" y="84" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700">+</text>
              <text x="235" y="114" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('VR', 11)}
              </text>
              <text x="235" y="144" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700">−</text>
            </svg>
          </FigureBox>

          <FigureBox
            figureNumber="Fig. 1.1b"
            title="Linear V–I Characteristic Curve"
            badge={`Slope = 1/R = ${(1 / ohmR).toFixed(2)} mS`}
            caption="For a fixed resistance R, I versus V is a straight line through the origin with slope 1/R. Increasing R flattens the slope; decreasing R steepens it."
          >
            <svg viewBox="0 0 365 225" className="w-full max-w-md h-auto" role="img" aria-label="Linear V-I characteristic graph">
              {/* Grid */}
              {[2, 4, 6, 8, 10, 12].map((v) => (
                <g key={`v-${v}`}>
                  <line x1={mapViX(v)} y1="26" x2={mapViX(v)} y2="196" stroke="#e2e8f0" strokeWidth="1" />
                  <text x={mapViX(v)} y="210" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    {v}
                  </text>
                </g>
              ))}
              {[2, 4, 6, 8, 10, 12].map((i) => (
                <g key={`i-${i}`}>
                  <line x1="52" y1={mapViY(i)} x2="332" y2={mapViY(i)} stroke="#e2e8f0" strokeWidth="1" />
                  <text x="45" y={mapViY(i) + 3} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    {i}
                  </text>
                </g>
              ))}
              {/* Axes */}
              <line x1="52" y1="196" x2="342" y2="196" stroke="#334155" strokeWidth="2" />
              <line x1="52" y1="196" x2="52" y2="18" stroke="#334155" strokeWidth="2" />
              <text x="342" y="220" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                V (Volts)
              </text>
              <text x="60" y="22" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                I (mA)
              </text>

              {/* Reference faint line R = 2 kΩ */}
              <line x1={mapViX(0)} y1={mapViY(0)} x2={mapViX(12)} y2={mapViY(6)} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />

              {/* Active V-I straight line */}
              <line
                x1={mapViX(0)}
                y1={mapViY(0)}
                x2={mapViX(lineEndV)}
                y2={mapViY(lineEndI)}
                stroke="#0369a1"
                strokeWidth="2.8"
              />

              {/* Operating point */}
              {ohmI <= viMaxI && (
                <>
                  <line x1={mapViX(ohmV)} y1={mapViY(ohmI)} x2={mapViX(ohmV)} y2="196" stroke="#b91c1c" strokeWidth="1.2" strokeDasharray="3 3" />
                  <line x1="52" y1={mapViY(ohmI)} x2={mapViX(ohmV)} y2={mapViY(ohmI)} stroke="#b91c1c" strokeWidth="1.2" strokeDasharray="3 3" />
                  <circle cx={mapViX(ohmV)} cy={mapViY(ohmI)} r="5" fill="#b91c1c" stroke="#ffffff" strokeWidth="1.8" />
                  <text
                    x={Math.min(mapViX(ohmV) + 8, 255)}
                    y={Math.max(mapViY(ohmI) - 8, 36)}
                    fill="#991b1b"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    ({ohmV.toFixed(1)} V, {ohmI.toFixed(2)} mA)
                  </text>
                </>
              )}
            </svg>
          </FigureBox>
        </div>

        <SolvedExampleBox
          title="Resistor Current & Power"
          given="V = 9 V, R = 3 kΩ"
          steps={[
            { label: 'Compute Current', expr: 'I = V / R = 9 V / 3 kΩ = 3.0 mA' },
            { label: 'Compute Power', expr: 'P = V · I = 9 V × 3.0 mA = 27 mW', note: 'well within a standard 1/4 W (250 mW) resistor rating' },
          ]}
          result="I = 3.0 mA,  P = 27 mW"
        />
      </SubtopicCard>

      {/* 1.2 Series and Parallel Resistor Circuits */}
      <SubtopicCard
        code="1.2"
        title="Series and Parallel Resistor Combinations"
        summary="In a series branch, identical current flows through every resistor and voltages add. In parallel branches, identical voltage appears across every resistor and branch currents add."
      >
        <EquationGrid
          equations={[
            { label: 'Series Equivalent', formula: 'Req = R1 + R2' },
            { label: 'Parallel Equivalent', formula: 'Req = R1 ∥ R2 = (R1 · R2) / (R1 + R2)' },
            { label: 'Key Parallel Rule', formula: 'R1 ∥ R2 < min(R1, R2)' },
          ]}
        />

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Supply <MathFormula formula="Vs" /></span>
              <span className="font-mono text-[#102a4c]">{spVs} V</span>
            </div>
            <input type="range" min={5} max={24} step={1} value={spVs} onChange={(e) => setSpVs(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span><MathFormula formula="R1" /></span>
              <span className="font-mono text-[#102a4c]">{spR1} kΩ</span>
            </div>
            <input type="range" min={1} max={10} step={1} value={spR1} onChange={(e) => setSpR1(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span><MathFormula formula="R2" /></span>
              <span className="font-mono text-[#102a4c]">{spR2} kΩ</span>
            </div>
            <input type="range" min={1} max={10} step={1} value={spR2} onChange={(e) => setSpR2(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FigureBox
            figureNumber="Fig. 1.2a"
            title="Series Resistor Circuit"
            badge={`Req = ${rSeries.toFixed(1)} kΩ`}
            caption={`Same current I = ${iSeries.toFixed(2)} mA flows through R1 and R2; voltage splits as V1 = ${(iSeries * spR1).toFixed(2)} V and V2 = ${(iSeries * spR2).toFixed(2)} V.`}
          >
            <svg viewBox="0 0 360 200" className="w-full max-w-md h-auto" role="img" aria-label="Series resistor circuit">
              <line x1="78" y1="54" x2="126" y2="54" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorH cx={150} y={54} label="R1" sublabel={`${spR1} kΩ`} />
              <line x1="174" y1="54" x2="226" y2="54" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorH cx={250} y={54} label="R2" sublabel={`${spR2} kΩ`} />
              <line x1="274" y1="54" x2="310" y2="54" stroke="#1e293b" strokeWidth="2" />
              <line x1="310" y1="54" x2="310" y2="156" stroke="#1e293b" strokeWidth="2" />
              <line x1="78" y1="156" x2="310" y2="156" stroke="#1e293b" strokeWidth="2" />
              <line x1="78" y1="54" x2="78" y2="89" stroke="#1e293b" strokeWidth="2" />
              <line x1="78" y1="121" x2="78" y2="156" stroke="#1e293b" strokeWidth="2" />

              <SvgVoltageSource cx={78} cy={105} label="Vs" sublabel={`${spVs} V`} />
              <SvgGround x={194} y={156} />
              <SvgNodeDot x={194} y={156} />

              {/* Current arrow */}
              <line x1="178" y1="74" x2="215" y2="74" stroke="#b91c1c" strokeWidth="1.8" />
              <polygon points="215,70 223,74 215,78" fill="#b91c1c" />
              <text x="198" y="92" textAnchor="middle" fill="#b91c1c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                I = {iSeries.toFixed(2)} mA
              </text>
              <text x="150" y="114" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('V1', 10.5)} = {(iSeries * spR1).toFixed(2)} V
              </text>
              <text x="250" y="114" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('V2', 10.5)} = {(iSeries * spR2).toFixed(2)} V
              </text>
            </svg>
          </FigureBox>

          <FigureBox
            figureNumber="Fig. 1.2b"
            title="Parallel Resistor Circuit"
            badge={`Req = ${rParallel.toFixed(2)} kΩ`}
            caption={`Full voltage Vs = ${spVs} V appears across both branches; total current IT = I1 + I2 = ${(spVs / spR1).toFixed(2)} + ${(spVs / spR2).toFixed(2)} = ${iParallel.toFixed(2)} mA.`}
          >
            <svg viewBox="0 0 360 200" className="w-full max-w-md h-auto" role="img" aria-label="Parallel resistor circuit">
              <line x1="80" y1="48" x2="282" y2="48" stroke="#1e293b" strokeWidth="2" />
              <line x1="80" y1="158" x2="282" y2="158" stroke="#1e293b" strokeWidth="2" />
              <line x1="80" y1="48" x2="80" y2="87" stroke="#1e293b" strokeWidth="2" />
              <line x1="80" y1="119" x2="80" y2="158" stroke="#1e293b" strokeWidth="2" />

              {/* Branch 1 */}
              <line x1="186" y1="48" x2="186" y2="79" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={186} cy={103} label="R1" sublabel={`${spR1} kΩ`} labelSide="left" />
              <line x1="186" y1="127" x2="186" y2="158" stroke="#1e293b" strokeWidth="2" />
              <SvgNodeDot x={186} y={48} />
              <SvgNodeDot x={186} y={158} />

              {/* Branch 2 */}
              <line x1="282" y1="48" x2="282" y2="79" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={282} cy={103} label="R2" sublabel={`${spR2} kΩ`} labelSide="right" />
              <line x1="282" y1="127" x2="282" y2="158" stroke="#1e293b" strokeWidth="2" />

              <SvgVoltageSource cx={80} cy={103} label="Vs" sublabel={`${spVs} V`} />
              <SvgGround x={186} y={158} />

              {/* Total current arrow */}
              <line x1="108" y1="36" x2="148" y2="36" stroke="#b91c1c" strokeWidth="1.8" />
              <polygon points="148,32 156,36 148,40" fill="#b91c1c" />
              <text x="130" y="28" textAnchor="middle" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                IT = {iParallel.toFixed(2)} mA
              </text>
              <text x="186" y="72" textAnchor="end" dx="-8" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                I1={(spVs / spR1).toFixed(1)}mA
              </text>
              <text x="282" y="72" textAnchor="end" dx="-8" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                I2={(spVs / spR2).toFixed(1)}mA
              </text>
            </svg>
          </FigureBox>
        </div>
      </SubtopicCard>

      {/* 1.3 KCL and KVL */}
      <SubtopicCard
        code="1.3"
        title="Kirchhoff's Current Law (KCL) and Kirchhoff's Voltage Law (KVL)"
        summary="KCL enforces conservation of charge at any electrical node; KVL enforces conservation of energy around any closed loop. Together they form the exact equations used for BJT input/output DC bias loops."
      >
        <EquationGrid
          equations={[
            { label: 'KCL (Node Equation)', formula: 'Σ Iin = Σ Iout   ⇒   Iin = I1 + I2 + I3' },
            { label: 'KVL (Closed Loop)', formula: 'Σ V = 0   ⇒   Vs − VR1 − VR2 − VR3 = 0' },
            { label: 'BJT Application', formula: 'IE = IB + IC   (KCL at transistor)' },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FigureBox
            figureNumber="Fig. 1.3a"
            title="Kirchhoff's Current Law (KCL) at Node N"
            badge="ΣIin = ΣIout"
            caption="Total current entering node N equals the sum of all currents leaving node N. In an amplifier, this determines how input signal current divides between bias resistors and the transistor base."
          >
            <svg viewBox="0 0 360 190" className="w-full max-w-md h-auto" role="img" aria-label="KCL node diagram">
              {/* Incoming branch */}
              <line x1="42" y1="95" x2="176" y2="95" stroke="#1e293b" strokeWidth="2.4" />
              <polygon points="122,90 134,95 122,100" fill="#b91c1c" />
              <text x="98" y="82" textAnchor="middle" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('Iin = 10 mA', 12)}
              </text>

              {/* Outgoing branch 1 (top) */}
              <line x1="176" y1="95" x2="292" y2="38" stroke="#1e293b" strokeWidth="2.2" />
              <polygon points="244,56 256,55 249,65" fill="#047857" />
              <text x="300" y="42" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('I1 = 5 mA', 11.5)}
              </text>

              {/* Outgoing branch 2 (middle) */}
              <line x1="176" y1="95" x2="292" y2="95" stroke="#1e293b" strokeWidth="2.2" />
              <polygon points="244,90 256,95 244,100" fill="#047857" />
              <text x="300" y="99" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('I2 = 3 mA', 11.5)}
              </text>

              {/* Outgoing branch 3 (bottom) */}
              <line x1="176" y1="95" x2="292" y2="152" stroke="#1e293b" strokeWidth="2.2" />
              <polygon points="249,125 256,135 244,134" fill="#047857" />
              <text x="300" y="156" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('I3 = 2 mA', 11.5)}
              </text>

              {/* Central Node */}
              <circle cx="176" cy="95" r="7" fill="#102a4c" stroke="#ffffff" strokeWidth="2" />
              <text x="176" y="75" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Node N
              </text>
              <text x="180" y="178" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                10 mA = 5 mA + 3 mA + 2 mA
              </text>
            </svg>
          </FigureBox>

          <FigureBox
            figureNumber="Fig. 1.3b"
            title="Kirchhoff's Voltage Law (KVL) Closed Loop"
            badge="ΣV = 0"
            caption="Walking clockwise around the closed loop adds voltage rises (+Vs) and subtracts drops (−VR1, −VR2, −VR3), returning to zero net potential change."
          >
            <svg viewBox="0 0 360 190" className="w-full max-w-md h-auto" role="img" aria-label="KVL closed loop circuit">
              <line x1="76" y1="44" x2="156" y2="44" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorH cx={180} y={44} label="R1" />
              <line x1="204" y1="44" x2="292" y2="44" stroke="#1e293b" strokeWidth="2" />
              <line x1="292" y1="44" x2="292" y2="74" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={292} cy={98} label="R2" labelSide="right" />
              <line x1="292" y1="122" x2="292" y2="154" stroke="#1e293b" strokeWidth="2" />
              <line x1="204" y1="154" x2="292" y2="154" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorH cx={180} y={154} label="R3" labelPos="bottom" />
              <line x1="76" y1="154" x2="156" y2="154" stroke="#1e293b" strokeWidth="2" />
              <line x1="76" y1="44" x2="76" y2="82" stroke="#1e293b" strokeWidth="2" />
              <line x1="76" y1="114" x2="76" y2="154" stroke="#1e293b" strokeWidth="2" />

              <SvgVoltageSource cx={76} cy={98} label="Vs" sublabel="12 V" />
              <SvgGround x={76} y={154} />

              {/* Polarities */}
              <text x="150" y="38" fill="#0369a1" fontSize="11" fontWeight="700">+</text>
              <text x="210" y="38" fill="#0369a1" fontSize="11" fontWeight="700">−</text>
              <text x="180" y="66" textAnchor="middle" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">VR1 = 4 V</text>

              <text x="275" y="80" fill="#0369a1" fontSize="11" fontWeight="700">+</text>
              <text x="275" y="122" fill="#0369a1" fontSize="11" fontWeight="700">−</text>
              <text x="262" y="102" textAnchor="end" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">VR2 = 5 V</text>

              <text x="210" y="146" fill="#0369a1" fontSize="11" fontWeight="700">+</text>
              <text x="150" y="146" fill="#0369a1" fontSize="11" fontWeight="700">−</text>
              <text x="180" y="142" textAnchor="middle" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">VR3 = 3 V</text>

              {/* Clockwise KVL loop arrow */}
              <path d="M 142 108 A 28 20 0 1 1 196 108" fill="none" stroke="#b91c1c" strokeWidth="1.8" />
              <polygon points="193,103 200,111 191,111" fill="#b91c1c" />
              <text x="170" y="104" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                KVL Loop
              </text>
            </svg>
          </FigureBox>
        </div>

        <SolvedExampleBox
          title="KVL Loop Check"
          given="Vs = 12 V, VR1 = 4 V, VR2 = 5 V"
          steps={[
            { label: 'Apply KVL', expr: 'Vs − VR1 − VR2 − VR3 = 0' },
            { label: 'Solve for VR3', expr: 'VR3 = 12 V − 4 V − 5 V = 3 V' },
          ]}
          result="VR3 = 3.0 V  (Total drops = 4 + 5 + 3 = 12 V = Vs)"
        />
      </SubtopicCard>

      {/* 1.4 Voltage & Current Divider */}
      <SubtopicCard
        code="1.4"
        title="Voltage Divider and Current Divider Circuits"
        summary="Voltage dividers scale a source voltage down in proportion to resistance (used in BJT voltage-divider biasing and input loading); current dividers split a source current inversely with branch resistance."
      >
        <EquationGrid
          equations={[
            { label: 'Voltage Divider', formula: 'Vout = Vs · [ R2 / (R1 + R2) ]' },
            { label: 'Current Divider (Branch 1)', formula: 'I1 = Is · [ R2 / (R1 + R2) ]' },
            { label: 'Current Divider (Branch 2)', formula: 'I2 = Is · [ R1 / (R1 + R2) ]' },
          ]}
        />

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Resistor <MathFormula formula="R1" /></span>
              <span className="font-mono text-[#102a4c]">{divR1} kΩ</span>
            </div>
            <input type="range" min={1} max={20} step={1} value={divR1} onChange={(e) => setDivR1(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Resistor <MathFormula formula="R2" /></span>
              <span className="font-mono text-[#102a4c]">{divR2} kΩ</span>
            </div>
            <input type="range" min={1} max={20} step={1} value={divR2} onChange={(e) => setDivR2(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FigureBox
            figureNumber="Fig. 1.4a"
            title="Resistive Voltage Divider"
            badge={`Vout = ${divVout.toFixed(2)} V`}
            caption="With no load attached to the output node, the same current flows through R1 and R2, producing Vout = Vs · R2 / (R1 + R2)."
          >
            <svg viewBox="0 0 360 205" className="w-full max-w-md h-auto" role="img" aria-label="Voltage divider circuit">
              <line x1="88" y1="36" x2="210" y2="36" stroke="#1e293b" strokeWidth="2" />
              <line x1="88" y1="36" x2="88" y2="88" stroke="#1e293b" strokeWidth="2" />
              <line x1="88" y1="120" x2="88" y2="170" stroke="#1e293b" strokeWidth="2" />
              <line x1="88" y1="170" x2="292" y2="170" stroke="#1e293b" strokeWidth="2" />

              <line x1="210" y1="36" x2="210" y2="48" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={210} cy={72} label="R1" sublabel={`${divR1} kΩ`} labelSide="left" />
              <line x1="210" y1="96" x2="210" y2="112" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={210} cy={136} label="R2" sublabel={`${divR2} kΩ`} labelSide="left" />
              <line x1="210" y1="160" x2="210" y2="170" stroke="#1e293b" strokeWidth="2" />

              {/* Output tap */}
              <line x1="210" y1="104" x2="292" y2="104" stroke="#0369a1" strokeWidth="2" />
              <SvgNodeDot x={210} y={104} color="#0369a1" />
              <circle cx="294" cy="104" r="3.5" fill="#ffffff" stroke="#0369a1" strokeWidth="2" />
              <circle cx="294" cy="170" r="3.5" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />

              <SvgVoltageSource cx={88} cy={104} label="Vs" sublabel={`${divVs} V`} />
              <SvgGround x={210} y={170} />

              <text x="306" y="114" fill="#0369a1" fontSize="11" fontWeight="700">+</text>
              <text x="306" y="140" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('Vout', 11)}
              </text>
              <text x="306" y="154" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {divVout.toFixed(2)} V
              </text>
              <text x="306" y="170" fill="#0369a1" fontSize="11" fontWeight="700">−</text>
            </svg>
          </FigureBox>

          <FigureBox
            figureNumber="Fig. 1.4b"
            title="Current Divider Circuit"
            badge={`Is = ${divIs} mA`}
            caption="More current flows through the smaller resistor: I1 receives the opposite-resistor ratio R2 / (R1 + R2), while I2 receives R1 / (R1 + R2)."
          >
            <svg viewBox="0 0 360 205" className="w-full max-w-md h-auto" role="img" aria-label="Current divider circuit">
              <line x1="84" y1="42" x2="286" y2="42" stroke="#1e293b" strokeWidth="2" />
              <line x1="84" y1="166" x2="286" y2="166" stroke="#1e293b" strokeWidth="2" />
              <line x1="84" y1="42" x2="84" y2="88" stroke="#1e293b" strokeWidth="2" />
              <line x1="84" y1="120" x2="84" y2="166" stroke="#1e293b" strokeWidth="2" />

              {/* Independent current source */}
              <circle cx="84" cy="104" r="16" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <line x1="84" y1="113" x2="84" y2="96" stroke="#102a4c" strokeWidth="2" />
              <polygon points="80,99 88,99 84,92" fill="#102a4c" />
              <text x="62" y="102" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('Is', 11.5)}
              </text>
              <text x="62" y="115" textAnchor="end" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                {divIs} mA
              </text>

              {/* Branch R1 */}
              <line x1="190" y1="42" x2="190" y2="80" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={190} cy={104} label="R1" sublabel={`${divR1} kΩ`} labelSide="left" />
              <line x1="190" y1="128" x2="190" y2="166" stroke="#1e293b" strokeWidth="2" />
              <SvgNodeDot x={190} y={42} />
              <SvgNodeDot x={190} y={166} />
              <polygon points="186,65 194,65 190,73" fill="#047857" />
              <text x="176" y="64" textAnchor="end" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                I1={divI1.toFixed(2)}mA
              </text>

              {/* Branch R2 */}
              <line x1="286" y1="42" x2="286" y2="80" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={286} cy={104} label="R2" sublabel={`${divR2} kΩ`} labelSide="right" />
              <line x1="286" y1="128" x2="286" y2="166" stroke="#1e293b" strokeWidth="2" />
              <polygon points="282,65 290,65 286,73" fill="#047857" />
              <text x="272" y="64" textAnchor="end" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                I2={divI2.toFixed(2)}mA
              </text>

              <SvgGround x={190} y={166} />
            </svg>
          </FigureBox>
        </div>
      </SubtopicCard>

      {/* 1.5 Thévenin Equivalent Transformation */}
      <SubtopicCard
        code="1.5"
        title="Thévenin Equivalent Circuit Transformation"
        summary="Any linear two-terminal resistive network driving a load RL can be replaced by a single voltage source VTh in series with a single resistance RTh. This exact theorem simplifies voltage-divider BJT biasing into one input KVL loop."
      >
        <EquationGrid
          equations={[
            { label: 'Thévenin Voltage (Open-Circuit)', formula: 'VTh = Voc = Vs · [ R2 / (R1 + R2) ]' },
            { label: 'Thévenin Resistance (Vs = 0)', formula: 'RTh = R1 ∥ R2 = (R1 · R2) / (R1 + R2)' },
            { label: 'Load Current & Voltage', formula: 'IL = VTh / (RTh + RL),   VL = IL · RL' },
          ]}
        />

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span><MathFormula formula="Vs" /></span>
              <span className="font-mono text-[#102a4c]">{thVs} V</span>
            </div>
            <input type="range" min={6} max={20} step={1} value={thVs} onChange={(e) => setThVs(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span><MathFormula formula="R1" /></span>
              <span className="font-mono text-[#102a4c]">{thR1} kΩ</span>
            </div>
            <input type="range" min={10} max={60} step={5} value={thR1} onChange={(e) => setThR1(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span><MathFormula formula="R2" /></span>
              <span className="font-mono text-[#102a4c]">{thR2} kΩ</span>
            </div>
            <input type="range" min={5} max={30} step={5} value={thR2} onChange={(e) => setThR2(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Load <MathFormula formula="RL" /></span>
              <span className="font-mono text-[#102a4c]">{thRL} kΩ</span>
            </div>
            <input type="range" min={1} max={20} step={1} value={thRL} onChange={(e) => setThRL(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
        </div>

        <FigureBox
          figureNumber="Fig. 1.5"
          title="Three-Step Thévenin Equivalent Transformation"
          badge={`VTh = ${vTh.toFixed(2)} V, RTh = ${rTh.toFixed(2)} kΩ`}
          caption={`Step 1 removes RL at terminals A–B. Step 2 finds open-circuit voltage VTh = ${vTh.toFixed(2)} V and turns off Vs (short to ground) to find RTh = R1 ∥ R2 = ${rTh.toFixed(2)} kΩ. Step 3 reconnects RL to compute IL = ${iLoadTh.toFixed(3)} mA and VL = ${vLoadTh.toFixed(2)} V.`}
        >
          <svg viewBox="0 0 760 205" className="w-full h-auto" role="img" aria-label="Thevenin equivalent circuit transformation">
            {/* Panel 1: Original Circuit */}
            <rect x="6" y="8" width="224" height="190" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
            <text x="118" y="26" textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              1. Original Loaded Circuit
            </text>
            <line x1="42" y1="52" x2="188" y2="52" stroke="#1e293b" strokeWidth="1.8" />
            <line x1="42" y1="52" x2="42" y2="88" stroke="#1e293b" strokeWidth="1.8" />
            <line x1="42" y1="120" x2="42" y2="164" stroke="#1e293b" strokeWidth="1.8" />
            <line x1="42" y1="164" x2="188" y2="164" stroke="#1e293b" strokeWidth="1.8" />
            <SvgVoltageSource cx={42} cy={104} label="Vs" labelSide="right" />
            <SvgResistorH cx={94} y={52} label="R1" />
            <line x1="138" y1="52" x2="138" y2="80" stroke="#1e293b" strokeWidth="1.8" />
            <SvgResistorV x={138} cy={104} label="R2" labelSide="left" />
            <line x1="138" y1="128" x2="138" y2="164" stroke="#1e293b" strokeWidth="1.8" />
            <SvgNodeDot x={138} y={52} />
            <SvgNodeDot x={138} y={164} />
            {/* Cut dashed line */}
            <line x1="162" y1="40" x2="162" y2="176" stroke="#b91c1c" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="162" y="188" textAnchor="middle" fill="#b91c1c" fontSize="9.5" fontWeight="700">Cut A–B</text>
            <line x1="188" y1="52" x2="188" y2="80" stroke="#0369a1" strokeWidth="1.8" />
            <SvgResistorV x={188} cy={104} label="RL" labelSide="right" color="#0369a1" />
            <line x1="188" y1="128" x2="188" y2="164" stroke="#0369a1" strokeWidth="1.8" />
            <SvgGround x={138} y={164} />

            {/* Arrow 1->2 */}
            <line x1="234" y1="104" x2="256" y2="104" stroke="#1e3a5f" strokeWidth="2.2" />
            <polygon points="254,99 264,104 254,109" fill="#1e3a5f" />

            {/* Panel 2: Open-circuit & Deactivated source */}
            <rect x="268" y="8" width="224" height="190" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
            <text x="380" y="26" textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              2. Find VTh &amp; RTh (RL Removed)
            </text>
            <line x1="306" y1="56" x2="452" y2="56" stroke="#1e293b" strokeWidth="1.8" />
            <line x1="306" y1="56" x2="306" y2="148" stroke="#1e293b" strokeWidth="1.8" strokeDasharray="4 3" />
            <text x="306" y="106" textAnchor="middle" fill="#64748b" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              Short Vs
            </text>
            <text x="306" y="118" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono, monospace">
              for RTh
            </text>
            <line x1="306" y1="148" x2="452" y2="148" stroke="#1e293b" strokeWidth="1.8" />
            <SvgResistorH cx={358} y={56} label="R1" />
            <line x1="404" y1="56" x2="404" y2="78" stroke="#1e293b" strokeWidth="1.8" />
            <SvgResistorV x={404} cy={102} label="R2" labelSide="left" />
            <line x1="404" y1="126" x2="404" y2="148" stroke="#1e293b" strokeWidth="1.8" />
            <SvgNodeDot x={404} y={56} />
            <SvgNodeDot x={404} y={148} />
            <circle cx="452" cy="56" r="3.5" fill="#ffffff" stroke="#0369a1" strokeWidth="2" />
            <circle cx="452" cy="148" r="3.5" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
            <text x="462" y="60" fill="#0369a1" fontSize="10.5" fontWeight="700">A</text>
            <text x="462" y="152" fill="#1e293b" fontSize="10.5" fontWeight="700">B</text>
            <text x="452" y="102" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {vTh.toFixed(2)} V
            </text>
            <text x="380" y="182" textAnchor="middle" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              RTh = R1 ∥ R2 = {rTh.toFixed(2)} kΩ
            </text>

            {/* Arrow 2->3 */}
            <line x1="496" y1="104" x2="518" y2="104" stroke="#1e3a5f" strokeWidth="2.2" />
            <polygon points="516,99 526,104 516,109" fill="#1e3a5f" />

            {/* Panel 3: Final Thévenin Equivalent */}
            <rect x="530" y="8" width="224" height="190" rx="8" fill="#f0fdf4" stroke="#bbf7d0" />
            <text x="642" y="26" textAnchor="middle" fill="#166534" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              3. Thévenin Equivalent + RL
            </text>
            <line x1="572" y1="58" x2="604" y2="58" stroke="#1e293b" strokeWidth="1.8" />
            <SvgResistorH cx={628} y={58} label="RTh" sublabel={`${rTh.toFixed(1)}k`} />
            <line x1="652" y1="58" x2="698" y2="58" stroke="#1e293b" strokeWidth="1.8" />
            <line x1="572" y1="58" x2="572" y2="88" stroke="#1e293b" strokeWidth="1.8" />
            <line x1="572" y1="120" x2="572" y2="156" stroke="#1e293b" strokeWidth="1.8" />
            <line x1="572" y1="156" x2="698" y2="156" stroke="#1e293b" strokeWidth="1.8" />
            <SvgVoltageSource cx={572} cy={104} label="VTh" sublabel={`${vTh.toFixed(1)}V`} labelSide="right" />
            <line x1="698" y1="58" x2="698" y2="80" stroke="#0369a1" strokeWidth="1.8" />
            <SvgResistorV x={698} cy={104} label="RL" sublabel={`${thRL}k`} labelSide="right" color="#0369a1" />
            <line x1="698" y1="128" x2="698" y2="156" stroke="#0369a1" strokeWidth="1.8" />
            <SvgGround x={635} y={156} />
            <text x="642" y="188" textAnchor="middle" fill="#166534" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              IL = {iLoadTh.toFixed(2)} mA, VL = {vLoadTh.toFixed(2)} V
            </text>
          </svg>
        </FigureBox>
      </SubtopicCard>

      {/* 1.6 RC Charging & Discharging */}
      <SubtopicCard
        code="1.6"
        title="RC Charging and Discharging Circuits & Waveforms"
        summary="A capacitor opposes instantaneous changes in voltage. In an RC network, voltage charges or decays exponentially with time constant τ = R·C, directly governing coupling/bypass transients and cutoff frequencies."
      >
        <EquationGrid
          equations={[
            { label: 'Time Constant', formula: 'τ = R · C' },
            { label: 'Charging Voltage', formula: 'vC(t) = Vs · (1 − e^(−t/τ))' },
            { label: 'Discharging Voltage', formula: 'vC(t) = V0 · e^(−t/τ)' },
          ]}
        />

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
          <div className="inline-flex rounded border border-slate-300 bg-white p-0.5 self-start">
            <button
              type="button"
              onClick={() => setRcMode('charge')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                rcMode === 'charge' ? 'bg-[#1e3a5f] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Charging (Switch → A)
            </button>
            <button
              type="button"
              onClick={() => setRcMode('discharge')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                rcMode === 'discharge' ? 'bg-[#1e3a5f] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Discharging (Switch → B)
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700">
                <span><MathFormula formula="R" /></span>
                <span className="font-mono text-[#102a4c]">{rcR} kΩ</span>
              </div>
              <input type="range" min={1} max={50} step={1} value={rcR} onChange={(e) => setRcR(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </label>
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700">
                <span><MathFormula formula="C" /></span>
                <span className="font-mono text-[#102a4c]">{rcC} µF</span>
              </div>
              <input type="range" min={1} max={50} step={1} value={rcC} onChange={(e) => setRcC(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </label>
            <div className="rounded bg-white border border-slate-200 px-3 py-1.5 text-xs flex flex-col justify-center">
              <span className="text-slate-500">Time Constant <MathFormula formula="τ = R·C" /></span>
              <span className="font-mono font-bold text-[#102a4c]">{tauMs.toFixed(0)} ms (5τ = {(5 * tauMs).toFixed(0)} ms)</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FigureBox
            figureNumber="Fig. 1.6a"
            title={`RC ${rcMode === 'charge' ? 'Charging' : 'Discharging'} Circuit`}
            badge={`τ = ${tauMs} ms`}
            caption={
              rcMode === 'charge'
                ? `Switch closed to A connects Vs = 10 V through R = ${rcR} kΩ to C = ${rcC} µF. Initial charging current peaks at Vs/R = ${iPeakMa.toFixed(2)} mA and decays to zero as vC approaches 10 V.`
                : `Switch closed to B grounds the input side of R, allowing capacitor C (initially at 10 V) to discharge through R with time constant τ = ${tauMs} ms.`
            }
          >
            <svg viewBox="0 0 360 200" className="w-full max-w-md h-auto" role="img" aria-label="RC charging and discharging circuit">
              {/* Source branch */}
              <line x1="68" y1="54" x2="112" y2="54" stroke="#1e293b" strokeWidth="2" />
              <line x1="68" y1="54" x2="68" y2="88" stroke="#1e293b" strokeWidth="2" />
              <line x1="68" y1="120" x2="68" y2="164" stroke="#1e293b" strokeWidth="2" />
              <line x1="68" y1="164" x2="282" y2="164" stroke="#1e293b" strokeWidth="2" />
              <SvgVoltageSource cx={68} cy={104} label="Vs" sublabel="10 V" />

              {/* Switch terminals A (top) and B (ground path) */}
              <circle cx="114" cy="54" r="3.5" fill={rcMode === 'charge' ? '#047857' : '#ffffff'} stroke="#1e293b" strokeWidth="1.8" />
              <text x="114" y="42" textAnchor="middle" fill="#102a4c" fontSize="10.5" fontWeight="700">A</text>
              <line x1="114" y1="110" x2="114" y2="164" stroke="#1e293b" strokeWidth="1.8" />
              <circle cx="114" cy="108" r="3.5" fill={rcMode === 'discharge' ? '#b91c1c' : '#ffffff'} stroke="#1e293b" strokeWidth="1.8" />
              <text x="100" y="112" textAnchor="end" fill="#102a4c" fontSize="10.5" fontWeight="700">B</text>
              <SvgNodeDot x={114} y={164} />

              {/* Switch pole */}
              <circle cx="152" cy="76" r="3.5" fill="#102a4c" />
              <line
                x1="152"
                y1="76"
                x2={114}
                y2={rcMode === 'charge' ? 54 : 108}
                stroke={rcMode === 'charge' ? '#047857' : '#b91c1c'}
                strokeWidth="2.8"
              />

              {/* Resistor R & Capacitor C */}
              <line x1="152" y1="76" x2="180" y2="76" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorH cx={204} y={76} label="R" sublabel={`${rcR} kΩ`} />
              <line x1="228" y1="76" x2="282" y2="76" stroke="#1e293b" strokeWidth="2" />
              <line x1="282" y1="76" x2="282" y2="104" stroke="#1e293b" strokeWidth="2" />
              <SvgCapacitorV x={282} cy={120} label="C" />
              <text x="297" y="136" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                {rcC} µF
              </text>
              <line x1="282" y1="136" x2="282" y2="164" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={198} y={164} />

              {/* vC(t) label */}
              <text x="260" y="102" fill="#0369a1" fontSize="11" fontWeight="700">+</text>
              <text x="256" y="124" textAnchor="end" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                vC(t)
              </text>
              <text x="260" y="150" fill="#0369a1" fontSize="11" fontWeight="700">−</text>
            </svg>
          </FigureBox>

          <FigureBox
            figureNumber="Fig. 1.6b"
            title={`Exact ${rcMode === 'charge' ? 'Charging' : 'Discharging'} Waveforms (0 to 5τ)`}
            badge="vC(t) & iC(t)"
            caption={
              rcMode === 'charge'
                ? `At t = 1τ (${tauMs} ms), vC reaches 63.2% of Vs (6.32 V) while current drops to 36.8% of peak (${(0.368 * iPeakMa).toFixed(2)} mA). Steady state (99.3%) is reached by 5τ = ${5 * tauMs} ms.`
                : `At t = 1τ (${tauMs} ms), both capacitor voltage vC and discharge current magnitude |iC| decay to 36.8% of their initial values (3.68 V and ${(0.368 * iPeakMa).toFixed(2)} mA).`
            }
          >
            <svg viewBox="0 0 380 220" className="w-full max-w-md h-auto" role="img" aria-label="RC transient waveform">
              {/* Vertical tau grid */}
              {[1, 2, 3, 4, 5].map((k) => {
                const gx = 56 + (k / 5) * 290;
                return (
                  <g key={k}>
                    <line x1={gx} y1="30" x2={gx} y2="186" stroke="#e2e8f0" strokeWidth="1" />
                    <text x={gx} y="200" textAnchor="middle" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                      {k}τ
                    </text>
                    <text x={gx} y="212" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                      {k * tauMs}ms
                    </text>
                  </g>
                );
              })}
              {/* Horizontal level lines */}
              <line x1="56" y1="41" x2="346" y2="41" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 3" />
              <text x="50" y="45" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">100%</text>
              <line x1="56" y1={186 - 0.632 * 145} x2={56 + 58} y2={186 - 0.632 * 145} stroke="#0369a1" strokeWidth="1" strokeDasharray="3 3" />
              <text x="50" y={186 - 0.632 * 145 + 3} textAnchor="end" fill="#0369a1" fontSize="9" fontFamily="IBM Plex Mono, monospace">63.2%</text>
              <line x1="56" y1={186 - 0.368 * 145} x2={56 + 58} y2={186 - 0.368 * 145} stroke="#b91c1c" strokeWidth="1" strokeDasharray="3 3" />
              <text x="50" y={186 - 0.368 * 145 + 3} textAnchor="end" fill="#b91c1c" fontSize="9" fontFamily="IBM Plex Mono, monospace">36.8%</text>

              {/* Axes */}
              <line x1="56" y1="186" x2="356" y2="186" stroke="#334155" strokeWidth="2" />
              <line x1="56" y1="186" x2="56" y2="24" stroke="#334155" strokeWidth="2" />
              <text x="360" y="190" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">t</text>

              {/* Curves */}
              <polyline points={rcIPoints.join(' ')} fill="none" stroke="#b91c1c" strokeWidth="2" strokeDasharray="5 3" />
              <polyline points={rcVPoints.join(' ')} fill="none" stroke="#0369a1" strokeWidth="2.8" />

              {/* 1-tau marker dot */}
              <circle
                cx={56 + 58}
                cy={186 - (rcMode === 'charge' ? 0.632 : 0.368) * 145}
                r="4.5"
                fill="#0369a1"
                stroke="#ffffff"
                strokeWidth="1.5"
              />

              {/* Legend */}
              <line x1="214" y1="22" x2="234" y2="22" stroke="#0369a1" strokeWidth="2.8" />
              <text x="238" y="25" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">vC(t)</text>
              <line x1="284" y1="22" x2="304" y2="22" stroke="#b91c1c" strokeWidth="2" strokeDasharray="5 3" />
              <text x="308" y="25" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">|iC(t)|</text>
            </svg>
          </FigureBox>
        </div>

        <SolvedExampleBox
          title="RC Charging Time Constant"
          given="Vs = 10 V, R = 10 kΩ, C = 10 µF"
          steps={[
            { label: 'Time Constant', expr: 'τ = R · C = (10 × 10^3 Ω) · (10 × 10^−6 F) = 100 ms' },
            { label: 'Voltage at t = 100 ms (1τ)', expr: 'vC(τ) = 10 · (1 − e^−1) = 6.32 V' },
            { label: 'Capacitive Reactance at 1 kHz', expr: 'XC = 1 / (2π · 1000 · 10 µF) = 15.9 Ω', note: 'acts nearly as an AC short' },
          ]}
          result="τ = 100 ms,  vC(τ) = 6.32 V,  XC(1 kHz) = 15.9 Ω"
        />
      </SubtopicCard>

      {/* 1.7 AC Sinusoidal Waveforms */}
      <SubtopicCard
        code="1.7"
        title="AC Sinusoidal Waveforms: Amplitude, Frequency, Period & Phase"
        summary="Amplifiers process time-varying AC signals modeled as sinusoids v(t) = Vm·sin(2πft + φ). Knowing peak, peak-to-peak, RMS values, period, and phase shift is essential for interpreting amplifier gain and 180° phase inversion."
      >
        <EquationGrid
          equations={[
            { label: 'Instantaneous Sinusoid', formula: 'v(t) = Vm · sin(2πf·t + φ)' },
            { label: 'RMS & Peak-to-Peak', formula: 'Vrms = Vm / √2 ≈ 0.707 · Vm,   Vpp = 2 · Vm' },
            { label: 'Period & Angular Freq.', formula: 'T = 1 / f,   ω = 2πf' },
          ]}
        />

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Peak Amplitude <MathFormula formula="Vm" /></span>
              <span className="font-mono text-[#102a4c]">{acVm.toFixed(1)} V</span>
            </div>
            <input type="range" min={1} max={9} step={0.5} value={acVm} onChange={(e) => setAcVm(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Frequency <MathFormula formula="f" /></span>
              <span className="font-mono text-[#102a4c]">{acFreq.toFixed(1)} kHz (T = {acPeriodMs.toFixed(2)} ms)</span>
            </div>
            <input type="range" min={0.5} max={2.5} step={0.5} value={acFreq} onChange={(e) => setAcFreq(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Phase Shift <MathFormula formula="φ" /></span>
              <span className="font-mono text-[#102a4c]">{acPhaseDeg}°</span>
            </div>
            <input type="range" min={-180} max={180} step={30} value={acPhaseDeg} onChange={(e) => setAcPhaseDeg(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
        </div>

        <FigureBox
          figureNumber="Fig. 1.7"
          title="Time-Domain AC Sinusoidal Waveform"
          badge={`Vrms = ${acVrms.toFixed(2)} V · Vpp = ${acVpp.toFixed(1)} V`}
          caption={`Solid blue curve shows v(t) = ${acVm.toFixed(1)}·sin(2π·${acFreq.toFixed(1)}kHz·t ${acPhaseDeg >= 0 ? '+' : '−'} ${Math.abs(acPhaseDeg)}°). Dashed grey reference shows φ = 0°. Setting φ = 180° illustrates exact phase inversion produced by a Common-Emitter amplifier.`}
        >
          <svg viewBox="0 0 420 226" className="w-full max-w-xl h-auto" role="img" aria-label="AC sinusoidal waveform">
            {/* Horizontal grid */}
            {[-10, -5, 0, 5, 10].map((v) => {
              const y = 112 - (v / 10) * 76;
              return (
                <g key={v}>
                  <line x1="56" y1={y} x2="356" y2={y} stroke={v === 0 ? '#334155' : '#e2e8f0'} strokeWidth={v === 0 ? 1.8 : 1} />
                  <text x="48" y={y + 3} textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    {v > 0 ? `+${v}V` : `${v}V`}
                  </text>
                </g>
              );
            })}
            {/* Vertical time grid (0..2 ms) */}
            {[0, 0.5, 1.0, 1.5, 2.0].map((t) => {
              const x = 56 + (t / 2) * 300;
              return (
                <g key={t}>
                  <line x1={x} y1="28" x2={x} y2="196" stroke="#e2e8f0" strokeWidth="1" />
                  <text x={x} y="210" textAnchor="middle" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    {t.toFixed(1)} ms
                  </text>
                </g>
              );
            })}
            <line x1="56" y1="26" x2="56" y2="198" stroke="#334155" strokeWidth="2" />

            {/* Vrms dashed line */}
            <line
              x1="56"
              y1={112 - (acVrms / 10) * 76}
              x2="356"
              y2={112 - (acVrms / 10) * 76}
              stroke="#047857"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
            <text x="362" y={112 - (acVrms / 10) * 76 + 3} fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              Vrms={acVrms.toFixed(1)}V
            </text>

            {/* Reference 0-deg wave if phase != 0 */}
            {acPhaseDeg !== 0 && (
              <polyline points={acRefPoints.join(' ')} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
            )}

            {/* Main sine wave */}
            <polyline points={acPoints.join(' ')} fill="none" stroke="#0369a1" strokeWidth="2.8" />

            {/* Period bracket (when T <= 2 ms) */}
            {acPeriodMs <= 2 && (
              <g>
                <line x1="56" y1="24" x2={56 + (acPeriodMs / 2) * 300} y2="24" stroke="#b91c1c" strokeWidth="1.6" />
                <line x1="56" y1="20" x2="56" y2="28" stroke="#b91c1c" strokeWidth="1.6" />
                <line x1={56 + (acPeriodMs / 2) * 300} y1="20" x2={56 + (acPeriodMs / 2) * 300} y2="28" stroke="#b91c1c" strokeWidth="1.6" />
                <text
                  x={56 + (acPeriodMs / 4) * 300}
                  y="18"
                  textAnchor="middle"
                  fill="#b91c1c"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  T = {acPeriodMs.toFixed(2)} ms
                </text>
              </g>
            )}
          </svg>
        </FigureBox>

        <ObservationsBox
          items={[
            'Thévenin equivalent reduction turns the R1–R2 bias divider of a CE amplifier into a single VTh and RTh source.',
            'RC time constants directly determine the low-frequency cutoff fL = 1 / (2π·R·C) of coupling and bypass capacitors.',
            'A 180° phase shift on a sine wave flips every positive peak into a negative peak—this is the signature behavior of an inverting Common-Emitter stage.',
          ]}
        />
      </SubtopicCard>
    </div>
  );
};
