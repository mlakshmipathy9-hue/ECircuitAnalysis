import React, { useState } from 'react';
import { MathFormula, renderSvgNotation } from '../MathFormula';
import {
  EquationGrid,
  FigureBox,
  ObservationsBox,
  SolvedExampleBox,
  SubtopicCard,
  SvgBjtNpn,
  SvgGround,
  SvgNodeDot,
  SvgResistorH,
  SvgResistorV,
  SvgVoltageSource,
} from './PrereqShared';

interface BiasResult {
  vTh: number;
  rTh: number;
  ibUa: number;
  icMa: number;
  ieMa: number;
  vce: number;
  icSatMa: number;
  region: 'Active' | 'Saturation' | 'Cutoff';
}

function solveVoltageDividerBias(
  vcc: number,
  r1K: number,
  r2K: number,
  rcK: number,
  reK: number,
  beta: number,
): BiasResult {
  const vbe = 0.7;
  const vceSat = 0.2;
  const vTh = (vcc * r2K) / (r1K + r2K);
  const rTh = (r1K * r2K) / (r1K + r2K);
  const icSatMa = (vcc - vceSat) / (rcK + reK);

  if (vTh <= vbe) {
    return { vTh, rTh, ibUa: 0, icMa: 0, ieMa: 0, vce: vcc, icSatMa, region: 'Cutoff' };
  }

  const ibMa = (vTh - vbe) / (rTh + (beta + 1) * reK);
  const icActiveMa = beta * ibMa;
  const ieActiveMa = (beta + 1) * ibMa;
  const vceActive = vcc - icActiveMa * rcK - ieActiveMa * reK;

  if (vceActive <= vceSat) {
    return {
      vTh,
      rTh,
      ibUa: ibMa * 1000,
      icMa: icSatMa,
      ieMa: icSatMa + ibMa,
      vce: vceSat,
      icSatMa,
      region: 'Saturation',
    };
  }

  return {
    vTh,
    rTh,
    ibUa: ibMa * 1000,
    icMa: icActiveMa,
    ieMa: ieActiveMa,
    vce: vceActive,
    icSatMa,
    region: 'Active',
  };
}

export const PrereqBjtBiasing: React.FC = () => {
  // Interactive Voltage-Divider Bias parameters
  const [vcc, setVcc] = useState<number>(12);
  const [r1, setR1] = useState<number>(33); // kΩ
  const [r2, setR2] = useState<number>(10); // kΩ
  const [rc, setRc] = useState<number>(3.3); // kΩ
  const [re, setRe] = useState<number>(1.0); // kΩ
  const [beta, setBeta] = useState<number>(100);
  const [showBetaShift, setShowBetaShift] = useState<boolean>(true);
  const [equivView, setEquivView] = useState<'dc' | 'thevenin'>('thevenin');

  const qMain = solveVoltageDividerBias(vcc, r1, r2, rc, re, beta);
  const qDoubleBeta = solveVoltageDividerBias(vcc, r1, r2, rc, re, beta * 2);

  // Load line endpoints using exact same DC output loop (IE ≈ IC)
  const icInterceptMa = vcc / (rc + re);
  const maxX = Math.max(12, Math.ceil(vcc / 2) * 2);
  const maxY = Math.max(4, Math.ceil(icInterceptMa * 1.15));
  const mapX = (v: number) => 56 + (Math.max(0, Math.min(v, maxX)) / maxX) * 320;
  const mapY = (i: number) => 204 - (Math.max(0, Math.min(i, maxY)) / maxY) * 168;

  // Fixed bias comparison with same initial ICQ to demonstrate β-drift
  const fixedIcAtBeta = qMain.icMa;
  const fixedIcAt2Beta = Math.min(vcc / rc, fixedIcAtBeta * 2);
  const vdShiftPct =
    qMain.icMa > 0 ? Math.abs(((qDoubleBeta.icMa - qMain.icMa) / qMain.icMa) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* 3.1 Fixed-Bias vs. Voltage-Divider Bias */}
      <SubtopicCard
        code="3.1"
        title="Fixed-Bias Circuit vs. Voltage-Divider Bias Circuit"
        summary="DC biasing establishes a steady Quiescent Point Q = (VCEQ, ICQ) inside the Forward-Active region. Fixed bias is simple but highly sensitive to β variations, whereas voltage-divider bias stabilizes ICQ against transistor spread and temperature drift."
      >
        <EquationGrid
          equations={[
            { label: 'Fixed-Bias Currents', formula: 'IB = (VCC − VBE) / RB,   IC = β · IB' },
            { label: 'Voltage-Divider Thévenin', formula: 'VTh = VCC · [ R2 / (R1 + R2) ],   RTh = R1 ∥ R2' },
            { label: 'Divider Stability Condition', formula: 'RTh ≤ 0.1 · β · RE  ⇒  ICQ ≈ (VTh − VBE) / RE' },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FigureBox
            figureNumber="Fig. 3.1a"
            title="Fixed-Bias (Base-Bias) Circuit"
            badge="β-Sensitive"
            caption="A single base resistor RB sets IB = (VCC − 0.7)/RB. Because IC = β·IB directly multiplies β, doubling β doubles IC and can push Q into Saturation."
          >
            <svg viewBox="0 0 340 225" className="w-full max-w-md h-auto" role="img" aria-label="Fixed-bias BJT circuit">
              {/* +VCC rail */}
              <line x1="90" y1="28" x2="235" y2="28" stroke="#102a4c" strokeWidth="2.4" />
              <circle cx="162" cy="28" r="3.5" fill="#102a4c" />
              <text x="162" y="18" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                +VCC
              </text>

              {/* RB branch */}
              <line x1="112" y1="28" x2="112" y2="56" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={112} cy={80} label="RB" labelSide="left" />
              <line x1="112" y1="104" x2="112" y2="140" stroke="#1e293b" strokeWidth="2" />
              <line x1="112" y1="140" x2="176" y2="140" stroke="#1e293b" strokeWidth="2" />
              <polygon points="146,136 156,140 146,144" fill="#0369a1" />
              <text x="148" y="131" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">IB</text>

              {/* RC branch */}
              <line x1="212" y1="28" x2="212" y2="56" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={212} cy={80} label="RC" labelSide="right" />
              <line x1="212" y1="104" x2="212" y2="116" stroke="#1e293b" strokeWidth="2" />
              <polygon points="208,107 216,107 212,115" fill="#b91c1c" />
              <text x="228" y="114" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">IC</text>

              {/* NPN BJT */}
              <SvgBjtNpn cx={200} cy={140} label="Q1" />
              {/* Emitter straight to ground */}
              <line x1="212" y1="164" x2="212" y2="190" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={212} y={190} />

              <text x="108" y="198" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                No RE feedback
              </text>
            </svg>
          </FigureBox>

          <FigureBox
            figureNumber="Fig. 3.1b"
            title="Voltage-Divider Bias Circuit"
            badge="β-Stabilized"
            caption="Resistors R1 and R2 fix the base voltage VB while emitter resistor RE introduces negative DC feedback: if IC tries to rise, VE rises, reducing VBE and holding ICQ steady."
          >
            <svg viewBox="0 0 340 230" className="w-full max-w-md h-auto" role="img" aria-label="Voltage-divider bias BJT circuit">
              {/* +VCC rail */}
              <line x1="90" y1="24" x2="235" y2="24" stroke="#102a4c" strokeWidth="2.4" />
              <circle cx="162" cy="24" r="3.5" fill="#102a4c" />
              <text x="162" y="15" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                +VCC ({vcc} V)
              </text>

              {/* R1 & R2 divider */}
              <line x1="112" y1="24" x2="112" y2="48" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={112} cy={72} label="R1" sublabel={`${r1}k`} labelSide="left" />
              <line x1="112" y1="96" x2="112" y2="140" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={112} cy={164} label="R2" sublabel={`${r2}k`} labelSide="left" />
              <line x1="112" y1="188" x2="112" y2="204" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={112} y={204} />

              {/* Base connection */}
              <line x1="112" y1="118" x2="176" y2="118" stroke="#1e293b" strokeWidth="2" />
              <SvgNodeDot x={112} y={118} />
              <text x="145" y="111" textAnchor="middle" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">IB</text>

              {/* RC */}
              <line x1="212" y1="24" x2="212" y2="44" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={212} cy={68} label="RC" sublabel={`${rc}k`} labelSide="right" />
              <line x1="212" y1="92" x2="212" y2="94" stroke="#1e293b" strokeWidth="2" />

              {/* NPN BJT */}
              <SvgBjtNpn cx={200} cy={118} label="Q1" />

              {/* RE */}
              <line x1="212" y1="142" x2="212" y2="146" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={212} cy={170} label="RE" sublabel={`${re}k`} labelSide="right" />
              <line x1="212" y1="194" x2="212" y2="204" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={212} y={204} />
            </svg>
          </FigureBox>
        </div>
      </SubtopicCard>

      {/* 3.2 DC Equivalent & Thévenin Equivalent */}
      <SubtopicCard
        code="3.2"
        title="DC Equivalent Circuit and Thévenin Equivalent Circuit"
        summary="At DC (f = 0 Hz), all coupling and bypass capacitors act as open circuits, isolating the signal source and load. Applying Thévenin's theorem to the R1–R2 divider converts the base network into VTh in series with RTh."
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEquivView('dc')}
            className={`px-3 py-1.5 rounded border text-xs font-semibold transition-colors ${
              equivView === 'dc' ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            1. Raw DC Equivalent (Open Caps)
          </button>
          <button
            type="button"
            onClick={() => setEquivView('thevenin')}
            className={`px-3 py-1.5 rounded border text-xs font-semibold transition-colors ${
              equivView === 'thevenin' ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            2. Thévenin DC Equivalent (KVL Loops)
          </button>
        </div>

        <FigureBox
          figureNumber={equivView === 'dc' ? 'Fig. 3.2a' : 'Fig. 3.2b'}
          title={
            equivView === 'dc'
              ? 'DC Equivalent Circuit (CC1, CC2, CE Open-Circuited)'
              : 'Thévenin DC Equivalent Circuit with Input & Output KVL Loops'
          }
          badge={`VTh = ${qMain.vTh.toFixed(2)} V · RTh = ${qMain.rTh.toFixed(2)} kΩ`}
          caption={
            equivView === 'dc'
              ? 'Opening CC1, CC2, and CE removes vs and RL completely and leaves RE unbypassed in the DC loop. Cutting just left of Base B prepares the Thévenin reduction.'
              : 'Loop 1 (Base–Emitter) gives IB = (VTh − VBE) / [RTh + (β + 1)·RE]. Loop 2 (Collector–Emitter) gives VCE = VCC − IC·RC − IE·RE.'
          }
        >
          {equivView === 'dc' ? (
            <svg viewBox="0 0 540 220" className="w-full max-w-2xl h-auto" role="img" aria-label="DC equivalent circuit with open capacitors">
              {/* Open CC1 indicator */}
              <text x="64" y="100" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('CC1', 10)} Open</text>
              <line x1="36" y1="112" x2="80" y2="112" stroke="#cbd5e1" strokeWidth="1.8" strokeDasharray="4 3" />
              <line x1="94" y1="112" x2="156" y2="112" stroke="#1e293b" strokeWidth="2" />
              <text x="87" y="116" textAnchor="middle" fill="#b91c1c" fontSize="13" fontWeight="700">×</text>

              {/* +VCC rail */}
              <line x1="140" y1="24" x2="360" y2="24" stroke="#102a4c" strokeWidth="2.4" />
              <text x="250" y="15" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                +{renderSvgNotation('VCC', 11.5)} = {vcc} V
              </text>

              {/* R1, R2 */}
              <line x1="166" y1="24" x2="166" y2="44" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={166} cy={68} label="R1" sublabel={`${r1}k`} labelSide="left" />
              <line x1="166" y1="92" x2="166" y2="136" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={166} cy={160} label="R2" sublabel={`${r2}k`} labelSide="left" />
              <line x1="166" y1="184" x2="166" y2="196" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={166} y={196} />
              <SvgNodeDot x={166} y={112} />

              {/* Thévenin Cut Line */}
              <line x1="226" y1="36" x2="226" y2="196" stroke="#4338ca" strokeWidth="1.5" strokeDasharray="5 4" />
              <text x="226" y="210" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Thévenin Cut
              </text>

              {/* Base wire */}
              <line x1="166" y1="112" x2="286" y2="112" stroke="#1e293b" strokeWidth="2" />

              {/* RC, Q1, RE */}
              <line x1="322" y1="24" x2="322" y2="44" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={322} cy={68} label="RC" sublabel={`${rc}k`} labelSide="right" />
              <line x1="322" y1="92" x2="322" y2="94" stroke="#1e293b" strokeWidth="2" />
              <SvgBjtNpn cx={310} cy={112} label="Q1" />
              <line x1="322" y1="136" x2="322" y2="140" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={322} cy={164} label="RE" sublabel={`${re}k`} labelSide="right" />
              <line x1="322" y1="188" x2="322" y2="196" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={322} y={196} />

              {/* Open CC2 and CE */}
              <line x1="322" y1="88" x2="418" y2="88" stroke="#1e293b" strokeWidth="1.8" />
              <text x="428" y="92" textAnchor="middle" fill="#b91c1c" fontSize="13" fontWeight="700">×</text>
              <line x1="438" y1="88" x2="486" y2="88" stroke="#cbd5e1" strokeWidth="1.8" strokeDasharray="4 3" />
              <text x="454" y="76" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('CC2', 10)} Open ({renderSvgNotation('RL', 10)} off)</text>

              <text x="430" y="168" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('CE', 10)} Open ({renderSvgNotation('RE', 10)} active)</text>
            </svg>
          ) : (
            <svg viewBox="0 0 540 225" className="w-full max-w-2xl h-auto" role="img" aria-label="Thevenin DC equivalent circuit with KVL loops">
              {/* +VCC top */}
              <line x1="316" y1="24" x2="372" y2="24" stroke="#102a4c" strokeWidth="2.4" />
              <text x="344" y="15" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                +{renderSvgNotation('VCC', 11.5)} = {vcc} V
              </text>

              {/* VTh & RTh input loop */}
              <line x1="94" y1="112" x2="146" y2="112" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorH cx={170} y={112} label="RTh" sublabel={`${qMain.rTh.toFixed(2)} kΩ`} />
              <line x1="194" y1="112" x2="308" y2="112" stroke="#1e293b" strokeWidth="2" />

              <line x1="94" y1="112" x2="94" y2="136" stroke="#1e293b" strokeWidth="2" />
              <SvgVoltageSource cx={94} cy={152} label="VTh" sublabel={`${qMain.vTh.toFixed(2)} V`} />
              <line x1="94" y1="168" x2="94" y2="198" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={94} y={198} />

              {/* IB arrow */}
              <polygon points="246,108 256,112 246,116" fill="#0369a1" />
              <text x="250" y="102" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                IB = {qMain.ibUa.toFixed(1)} µA
              </text>

              {/* RC, Q1, RE */}
              <line x1="344" y1="24" x2="344" y2="42" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={344} cy={66} label="RC" sublabel={`${rc} kΩ`} labelSide="right" />
              <line x1="344" y1="90" x2="344" y2="94" stroke="#1e293b" strokeWidth="2" />
              <SvgBjtNpn cx={332} cy={112} label="Q1" />
              <line x1="344" y1="136" x2="344" y2="142" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={344} cy={166} label="RE" sublabel={`${re} kΩ`} labelSide="right" />
              <line x1="344" y1="190" x2="344" y2="198" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={344} y={198} />

              {/* Loop 1 annotation */}
              <rect x="150" y="146" width="128" height="36" rx="6" fill="#eff6ff" stroke="#bfdbfe" />
              <text x="214" y="161" textAnchor="middle" fill="#1e3a8a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Loop 1 (Input KVL)
              </text>
              <text x="214" y="175" textAnchor="middle" fill="#1e40af" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                VTh−IB·RTh−0.7−IE·RE=0
              </text>

              {/* Loop 2 annotation */}
              <rect x="406" y="88" width="126" height="44" rx="6" fill="#ecfdf5" stroke="#a7f3d0" />
              <text x="469" y="105" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Loop 2 (Output KVL)
              </text>
              <text x="469" y="119" textAnchor="middle" fill="#047857" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                VCE = VCC − IC(RC+RE)
              </text>
            </svg>
          )}
        </FigureBox>
      </SubtopicCard>

      {/* 3.3 Interactive DC Load Line & Q-Point Movement */}
      <SubtopicCard
        code="3.3"
        title="DC Load-Line Graph, Q-Point Identification & Movement with Component Variations"
        summary="The DC load line plots all allowed combinations of VCE and IC imposed by the external resistors RC and RE. Its intersection with the transistor's active curve locates the DC operating point Q = (VCEQ, ICQ)."
      >
        <EquationGrid
          equations={[
            { label: 'DC Load-Line Equation', formula: 'IC = (VCC − VCE) / (RC + RE)' },
            { label: 'Cutoff & Saturation Points', formula: 'Cutoff: (VCC, 0)     Saturation: (0, VCC / (RC + RE))' },
            { label: 'Standard Q-Point Notation', formula: 'Q = (VCEQ, ICQ)   [Horizontal X = VCEQ, Vertical Y = ICQ]' },
          ]}
        />

        {/* Interactive Component Sliders */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700">
                <span><MathFormula formula="VCC" /></span>
                <span className="font-mono text-[#102a4c]">{vcc} V</span>
              </div>
              <input type="range" min={8} max={20} step={1} value={vcc} onChange={(e) => setVcc(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </label>
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700">
                <span><MathFormula formula="R1" /></span>
                <span className="font-mono text-[#102a4c]">{r1} kΩ</span>
              </div>
              <input type="range" min={15} max={68} step={1} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </label>
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700">
                <span><MathFormula formula="R2" /></span>
                <span className="font-mono text-[#102a4c]">{r2} kΩ</span>
              </div>
              <input type="range" min={4} max={22} step={1} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </label>
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700">
                <span><MathFormula formula="RC" /></span>
                <span className="font-mono text-[#102a4c]">{rc.toFixed(1)} kΩ</span>
              </div>
              <input type="range" min={1} max={6} step={0.1} value={rc} onChange={(e) => setRc(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </label>
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700">
                <span><MathFormula formula="RE" /></span>
                <span className="font-mono text-[#102a4c]">{re.toFixed(1)} kΩ</span>
              </div>
              <input type="range" min={0.4} max={3} step={0.1} value={re} onChange={(e) => setRe(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </label>
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700">
                <span>Transistor <MathFormula formula="β" /></span>
                <span className="font-mono text-[#102a4c]">{beta}</span>
              </div>
              <input type="range" min={50} max={250} step={10} value={beta} onChange={(e) => setBeta(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <div className="rounded bg-white border border-slate-200 px-3 py-2 text-xs">
              <div className="text-slate-500">Quiescent Point</div>
              <div className="font-mono font-bold text-[#102a4c]">
                Q = ({qMain.vce.toFixed(2)} V, {qMain.icMa.toFixed(2)} mA)
              </div>
            </div>
            <div className="rounded bg-white border border-slate-200 px-3 py-2 text-xs">
              <div className="text-slate-500">Operating Region</div>
              <div
                className={`font-mono font-bold ${
                  qMain.region === 'Active'
                    ? 'text-emerald-700'
                    : qMain.region === 'Saturation'
                      ? 'text-amber-700'
                      : 'text-rose-700'
                }`}
              >
                {qMain.region}
              </div>
            </div>
            <div className="rounded bg-white border border-slate-200 px-3 py-2 text-xs">
              <div className="text-slate-500">Load-Line Intercepts</div>
              <div className="font-mono font-semibold text-slate-800">
                Sat: {icInterceptMa.toFixed(2)} mA · Cut: {vcc} V
              </div>
            </div>
            <div className="rounded bg-white border border-slate-200 px-3 py-2 text-xs flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={showBetaShift}
                  onChange={(e) => setShowBetaShift(e.target.checked)}
                  className="accent-[#1e3a5f]"
                />
                Show 2×β Drift
              </label>
            </div>
          </div>
        </div>

        <FigureBox
          figureNumber="Fig. 3.3"
          title="Interactive DC Load Line & Q-Point Trajectory"
          badge={`Q = (${qMain.vce.toFixed(2)} V, ${qMain.icMa.toFixed(2)} mA)`}
          caption={`Horizontal axis is VCE (V) and vertical axis is IC (mA), so the operating point Q = (VCEQ, ICQ) = (${qMain.vce.toFixed(2)} V, ${qMain.icMa.toFixed(2)} mA) plots directly in (X, Y) order. Doubling β from ${beta} to ${beta * 2} shifts ICQ by only ${vdShiftPct.toFixed(1)}% in this voltage-divider circuit (compared to up to 100% / ${fixedIcAt2Beta.toFixed(2)} mA in fixed bias).`}
        >
          <svg viewBox="0 0 460 245" className="w-full max-w-2xl h-auto" role="img" aria-label="DC Load Line with Q-point, cutoff, and saturation points">
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((f, idx) => {
              const vx = f * maxX;
              const iy = f * maxY;
              return (
                <g key={idx}>
                  <line x1={mapX(vx)} y1="36" x2={mapX(vx)} y2="204" stroke="#e2e8f0" strokeWidth="1" />
                  <text x={mapX(vx)} y="218" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    {vx.toFixed(0)}
                  </text>
                  <line x1="56" y1={mapY(iy)} x2="376" y2={mapY(iy)} stroke="#e2e8f0" strokeWidth="1" />
                  <text x="48" y={mapY(iy) + 3} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    {iy.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1="56" y1="204" x2="394" y2="204" stroke="#334155" strokeWidth="2" />
            <line x1="56" y1="204" x2="56" y2="24" stroke="#334155" strokeWidth="2" />
            <text x="394" y="234" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('VCE (V)', 11.5)}
            </text>
            <text x="64" y="26" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('IC (mA)', 11.5)}
            </text>

            {/* DC Load Line */}
            <line
              x1={mapX(0)}
              y1={mapY(icInterceptMa)}
              x2={mapX(vcc)}
              y2={mapY(0)}
              stroke="#1e3a5f"
              strokeWidth="2.8"
            />

            {/* Saturation Point */}
            <circle cx={mapX(0)} cy={mapY(icInterceptMa)} r="4.5" fill="#0369a1" stroke="#ffffff" strokeWidth="1.5" />
            <text x={mapX(0) + 8} y={mapY(icInterceptMa) - 6} fill="#0369a1" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              Saturation (0 V, {icInterceptMa.toFixed(2)} mA)
            </text>

            {/* Cutoff Point */}
            <circle cx={mapX(vcc)} cy={mapY(0)} r="4.5" fill="#b91c1c" stroke="#ffffff" strokeWidth="1.5" />
            <text x={mapX(vcc)} y="194" textAnchor="middle" fill="#b91c1c" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              Cutoff ({vcc} V, 0)
            </text>

            {/* Optional 2*beta Q-point */}
            {showBetaShift && (
              <g>
                <circle
                  cx={mapX(qDoubleBeta.vce)}
                  cy={mapY(qDoubleBeta.icMa)}
                  r="4.5"
                  fill="#047857"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x={Math.min(mapX(qDoubleBeta.vce) + 10, 340)}
                  y={Math.max(mapY(qDoubleBeta.icMa) - 16, 48)}
                  fill="#047857"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Q' (β={beta * 2}): ({qDoubleBeta.icMa.toFixed(2)} mA, {qDoubleBeta.vce.toFixed(2)} V)
                </text>
              </g>
            )}

            {/* Main Q-point projections & dot */}
            <line x1={mapX(qMain.vce)} y1={mapY(qMain.icMa)} x2={mapX(qMain.vce)} y2="204" stroke="#4338ca" strokeWidth="1.3" strokeDasharray="4 3" />
            <line x1="56" y1={mapY(qMain.icMa)} x2={mapX(qMain.vce)} y2={mapY(qMain.icMa)} stroke="#4338ca" strokeWidth="1.3" strokeDasharray="4 3" />
            <circle cx={mapX(qMain.vce)} cy={mapY(qMain.icMa)} r="5.8" fill="#4338ca" stroke="#ffffff" strokeWidth="2" />
            <text
              x={Math.min(mapX(qMain.vce) + 10, 315)}
              y={mapY(qMain.icMa) + 4}
              fill="#312e81"
              fontSize="10.2"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              Q = ({qMain.vce.toFixed(2)} V, {qMain.icMa.toFixed(2)} mA)
            </text>
          </svg>
        </FigureBox>

        <SolvedExampleBox
          title="Voltage-Divider Q-Point & Load-Line Calculation"
          given="VCC = 12 V, R1 = 33 kΩ, R2 = 10 kΩ, RC = 3.3 kΩ, RE = 1.0 kΩ, β = 100, VBE = 0.7 V"
          steps={[
            { label: 'Thévenin Equivalent', expr: 'VTh = 12 · (10 / 43) = 2.79 V,   RTh = 33 ∥ 10 = 7.67 kΩ' },
            { label: 'Base Current', expr: 'IB = (2.79 − 0.7) / (7.67 + 101 × 1.0) = 19.2 µA' },
            { label: 'Collector & Emitter Currents', expr: 'ICQ = 100 × 19.2 µA = 1.92 mA,   IEQ = 1.94 mA' },
            { label: 'Collector–Emitter Voltage', expr: 'VCEQ = 12 − (1.92 × 3.3) − (1.94 × 1.0) = 3.72 V' },
            { label: 'Load-Line Intercepts', expr: 'IC(sat) = 12 / (3.3 + 1.0) = 2.79 mA,   VCE(cutoff) = 12 V' },
          ]}
          result="Q = (VCEQ, ICQ) = (3.72 V, 1.92 mA)   [Active Region]"
        />

        <ObservationsBox
          items={[
            'Centering Q near VCEQ ≈ VCC/2 maximizes symmetrical unclipped AC output voltage swing.',
            'Increasing R2 or reducing R1 raises VTh, moving the Q-point upward along the load line toward Saturation.',
            'Increasing RC steepens the load line downward (lowering IC(sat)) and pulls VCEQ toward Saturation.',
          ]}
        />
      </SubtopicCard>
    </div>
  );
};
