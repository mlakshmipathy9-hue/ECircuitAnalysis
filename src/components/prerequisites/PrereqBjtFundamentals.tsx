import React, { useState } from 'react';
import { MathFormula, renderSvgNotation } from '../MathFormula';
import {
  EquationGrid,
  FigureBox,
  ObservationsBox,
  SolvedExampleBox,
  SubtopicCard,
  SvgBjtNpn,
  SvgBjtPnp,
} from './PrereqShared';

export const PrereqBjtFundamentals: React.FC = () => {
  // Interactive current-flow & characteristic curve controls
  const [ibUa, setIbUa] = useState<number>(30); // µA
  const [beta, setBeta] = useState<number>(100);
  const [vceOp, setVceOp] = useState<number>(6); // V
  const [activeRegionView, setActiveRegionView] = useState<'cutoff' | 'active' | 'saturation'>('active');

  const alpha = beta / (beta + 1);
  const icMa = (beta * ibUa) / 1000;
  const ieMa = ((beta + 1) * ibUa) / 1000;

  // Input characteristic curve: IB (µA) vs VBE (V) using diode law IB = I_S0 * (exp(VBE/0.026) - 1) scaled so VBE=0.70V -> 30 µA
  const inputCurvePoints: string[] = [];
  const mapInX = (vbe: number) => 54 + (vbe / 0.9) * 280;
  const mapInY = (ib: number) => 190 - (Math.min(ib, 80) / 80) * 155;
  for (let k = 0; k <= 80; k++) {
    const v = (k / 80) * 0.78;
    const ib = 30 * Math.exp((v - 0.7) / 0.035);
    if (ib <= 82) {
      inputCurvePoints.push(`${mapInX(v).toFixed(1)},${mapInY(ib).toFixed(1)}`);
    }
  }
  const vbeAtIb = Math.max(0.55, Math.min(0.76, 0.7 + 0.035 * Math.log(Math.max(ibUa, 1) / 30)));

  // Output characteristic family: IC (mA) vs VCE (V) for IB = 0, 10, 20, 30, 40, 50 µA
  const mapOutX = (vce: number) => 54 + (vce / 12) * 290;
  const maxIcPlot = Math.max(8, Math.ceil((beta * 55) / 1000));
  const mapOutY = (ic: number) => 190 - (Math.min(ic, maxIcPlot) / maxIcPlot) * 155;

  const buildOutputTrace = (traceIbUa: number) => {
    const pts: string[] = [];
    const icBase = (beta * traceIbUa) / 1000;
    const va = 100; // Early voltage 100 V
    for (let k = 0; k <= 70; k++) {
      const vce = (k / 70) * 12;
      // Smooth physical saturation knee (1 - exp(-vce / 0.14)) * Early slope (1 + vce / VA)
      const satFactor = 1 - Math.exp(-vce / 0.14);
      const icVal = icBase * satFactor * (1 + vce / va);
      pts.push(`${mapOutX(vce).toFixed(1)},${mapOutY(icVal).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const opIcReal = icMa * (1 - Math.exp(-vceOp / 0.14)) * (1 + vceOp / 100);

  return (
    <div className="space-y-6">
      {/* 2.1 NPN & PNP Structures, Symbols & Terminal Voltages */}
      <SubtopicCard
        code="2.1"
        title="NPN and PNP Transistor Structures, Symbols & Terminal Diagrams"
        summary="A Bipolar Junction Transistor (BJT) is a three-terminal semiconductor device with two back-to-back p-n junctions: the Emitter–Base (E–B) junction and the Collector–Base (C–B) junction. The heavily doped Emitter injects carriers across a very thin, lightly doped Base into the Collector."
      >
        <EquationGrid
          equations={[
            { label: 'NPN Terminal KVL', formula: 'VCE = VCB + VBE' },
            { label: 'PNP Terminal KVL', formula: 'VEC = VEB + VBC' },
            { label: 'Forward Silicon Drop', formula: 'VBE(on) ≈ 0.7 V (NPN),   VEB(on) ≈ 0.7 V (PNP)' },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FigureBox
            figureNumber="Fig. 2.1a"
            title="NPN Physical Structure, Symbol & Terminal Voltages"
            badge="NPN (n+–p–n)"
            caption="The Emitter arrow points outward (from P-base to N-emitter), showing the direction of conventional emitter current IE. Positive VBE forward-biases the E–B junction."
          >
            <svg viewBox="0 0 380 215" className="w-full max-w-md h-auto" role="img" aria-label="NPN transistor physical structure and symbol">
              {/* Physical N-P-N bar on left */}
              <text x="100" y="20" textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Physical Structure
              </text>
              {/* N+ Emitter */}
              <rect x="26" y="54" width="52" height="74" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.8" />
              <text x="52" y="88" textAnchor="middle" fill="#1e3a8a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">N+</text>
              <text x="52" y="103" textAnchor="middle" fill="#1e40af" fontSize="9.5">Emitter</text>
              {/* P Base (thin) */}
              <rect x="78" y="54" width="32" height="74" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.8" />
              <text x="94" y="88" textAnchor="middle" fill="#991b1b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">P</text>
              <text x="94" y="103" textAnchor="middle" fill="#991b1b" fontSize="9">Base</text>
              {/* N Collector */}
              <rect x="110" y="54" width="64" height="74" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.8" />
              <text x="142" y="88" textAnchor="middle" fill="#0c4a6e" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">N</text>
              <text x="142" y="103" textAnchor="middle" fill="#0369a1" fontSize="9.5">Collector</text>

              {/* Terminal leads on bar */}
              <line x1="12" y1="91" x2="26" y2="91" stroke="#1e293b" strokeWidth="2" />
              <text x="8" y="84" fill="#0f172a" fontSize="11" fontWeight="700">E</text>
              <line x1="174" y1="91" x2="190" y2="91" stroke="#1e293b" strokeWidth="2" />
              <text x="184" y="84" fill="#0f172a" fontSize="11" fontWeight="700">C</text>
              <line x1="94" y1="128" x2="94" y2="156" stroke="#1e293b" strokeWidth="2" />
              <text x="102" y="156" fill="#0f172a" fontSize="11" fontWeight="700">B</text>
              <text x="78" y="46" textAnchor="middle" fill="#475569" fontSize="9" fontFamily="IBM Plex Mono, monospace">JEB</text>
              <text x="110" y="46" textAnchor="middle" fill="#475569" fontSize="9" fontFamily="IBM Plex Mono, monospace">JCB</text>

              {/* Divider */}
              <line x1="205" y1="24" x2="205" y2="198" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 3" />

              {/* IEEE Symbol + Terminal Voltages */}
              <text x="292" y="20" textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Symbol &amp; Voltages
              </text>
              <SvgBjtNpn cx={280} cy={104} showTerminals />
              {/* VCE bracket */}
              <path d="M 326 78 L 336 78 L 336 132 L 326 132" fill="none" stroke="#0369a1" strokeWidth="1.5" />
              <text x="342" y="84" fill="#0369a1" fontSize="10.5" fontWeight="700">+</text>
              <text x="342" y="109" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('VCE', 10.5)}</text>
              <text x="342" y="135" fill="#0369a1" fontSize="10.5" fontWeight="700">−</text>
              {/* VBE label */}
              <text x="234" y="120" fill="#b91c1c" fontSize="10" fontWeight="700">+ {renderSvgNotation('VBE', 10)}</text>
              <text x="268" y="144" fill="#b91c1c" fontSize="10" fontWeight="700">−</text>
              <text x="292" y="188" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                Arrow OUT = NPN
              </text>
            </svg>
          </FigureBox>

          <FigureBox
            figureNumber="Fig. 2.1b"
            title="PNP Physical Structure, Symbol & Terminal Voltages"
            badge="PNP (p+–n–p)"
            caption="The Emitter arrow points inward (from P-emitter into N-base). In normal active operation, the Emitter is at a higher potential than the Base (VEB ≈ 0.7 V) and Collector."
          >
            <svg viewBox="0 0 380 215" className="w-full max-w-md h-auto" role="img" aria-label="PNP transistor physical structure and symbol">
              <text x="100" y="20" textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Physical Structure
              </text>
              {/* P+ Emitter */}
              <rect x="26" y="54" width="52" height="74" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.8" />
              <text x="52" y="88" textAnchor="middle" fill="#991b1b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">P+</text>
              <text x="52" y="103" textAnchor="middle" fill="#991b1b" fontSize="9.5">Emitter</text>
              {/* N Base */}
              <rect x="78" y="54" width="32" height="74" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.8" />
              <text x="94" y="88" textAnchor="middle" fill="#1e3a8a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">N</text>
              <text x="94" y="103" textAnchor="middle" fill="#1e40af" fontSize="9">Base</text>
              {/* P Collector */}
              <rect x="110" y="54" width="64" height="74" fill="#fce7f3" stroke="#be185d" strokeWidth="1.8" />
              <text x="142" y="88" textAnchor="middle" fill="#9d174d" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">P</text>
              <text x="142" y="103" textAnchor="middle" fill="#be185d" fontSize="9.5">Collector</text>

              <line x1="12" y1="91" x2="26" y2="91" stroke="#1e293b" strokeWidth="2" />
              <text x="8" y="84" fill="#0f172a" fontSize="11" fontWeight="700">E</text>
              <line x1="174" y1="91" x2="190" y2="91" stroke="#1e293b" strokeWidth="2" />
              <text x="184" y="84" fill="#0f172a" fontSize="11" fontWeight="700">C</text>
              <line x1="94" y1="128" x2="94" y2="156" stroke="#1e293b" strokeWidth="2" />
              <text x="102" y="156" fill="#0f172a" fontSize="11" fontWeight="700">B</text>

              <line x1="205" y1="24" x2="205" y2="198" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 3" />

              <text x="292" y="20" textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Symbol &amp; Voltages
              </text>
              <SvgBjtPnp cx={280} cy={104} showTerminals />
              {/* VEC bracket */}
              <path d="M 326 78 L 336 78 L 336 132 L 326 132" fill="none" stroke="#0369a1" strokeWidth="1.5" />
              <text x="342" y="84" fill="#0369a1" fontSize="10.5" fontWeight="700">+</text>
              <text x="342" y="109" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('VEC', 10.5)}</text>
              <text x="342" y="135" fill="#0369a1" fontSize="10.5" fontWeight="700">−</text>
              <text x="230" y="76" fill="#b91c1c" fontSize="10" fontWeight="700">+ {renderSvgNotation('VEB', 10)}</text>
              <text x="236" y="122" fill="#b91c1c" fontSize="10" fontWeight="700">−</text>
              <text x="292" y="188" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                Arrow IN = PNP
              </text>
            </svg>
          </FigureBox>
        </div>
      </SubtopicCard>

      {/* 2.2 Transistor Current-Flow Diagrams */}
      <SubtopicCard
        code="2.2"
        title="BJT Current Relationships & Interactive Current-Flow Diagrams"
        summary="In the forward-active region, a small base current IB controls a much larger collector current IC = β·IB. By KCL applied to the transistor as a super-node, emitter current always equals IE = IB + IC."
      >
        <EquationGrid
          equations={[
            { label: 'KCL Current Sum', formula: 'IE = IB + IC' },
            { label: 'Common-Emitter Gain (β)', formula: 'IC = β · IB,   IE = (β + 1) · IB' },
            { label: 'Common-Base Gain (α)', formula: 'α = IC / IE = β / (β + 1) ≈ 0.99' },
          ]}
        />

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Base Current <MathFormula formula="IB" /></span>
              <span className="font-mono text-[#102a4c]">{ibUa} µA</span>
            </div>
            <input type="range" min={10} max={50} step={5} value={ibUa} onChange={(e) => setIbUa(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Current Gain <MathFormula formula="β" /></span>
              <span className="font-mono text-[#102a4c]">{beta}</span>
            </div>
            <input type="range" min={50} max={250} step={10} value={beta} onChange={(e) => setBeta(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <div className="rounded bg-white border border-slate-200 px-3 py-2 text-xs">
            <div className="text-slate-500"><MathFormula formula="IC = β·IB" /> &amp; <MathFormula formula="IE" /></div>
            <div className="font-mono font-bold text-[#102a4c]">{icMa.toFixed(2)} mA / {ieMa.toFixed(2)} mA</div>
          </div>
          <div className="rounded bg-white border border-slate-200 px-3 py-2 text-xs">
            <div className="text-slate-500">Current Ratio <MathFormula formula="α = β/(β+1)" /></div>
            <div className="font-mono font-bold text-emerald-800">{alpha.toFixed(4)}</div>
          </div>
        </div>

        <FigureBox
          figureNumber="Fig. 2.2"
          title="Conventional Current Directions in NPN vs. PNP Transistors"
          badge={`IB = ${ibUa} µA · IC = ${icMa.toFixed(2)} mA · IE = ${ieMa.toFixed(2)} mA`}
          caption="In an NPN transistor, IB and IC enter the device while IE exits. In a PNP transistor, IE enters the emitter while IB and IC exit. In both devices, IE = IB + IC strictly holds."
        >
          <svg viewBox="0 0 680 190" className="w-full max-w-3xl h-auto" role="img" aria-label="NPN and PNP current flow diagrams">
            {/* NPN side */}
            <rect x="8" y="8" width="320" height="174" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
            <text x="168" y="26" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              NPN Conventional Currents
            </text>
            <SvgBjtNpn cx={168} cy={98} showTerminals />
            {/* IB arrow into base */}
            <line x1="94" y1="98" x2="140" y2="98" stroke="#0369a1" strokeWidth="2.2" />
            <polygon points="122,93 134,98 122,103" fill="#0369a1" />
            <text x="90" y="92" textAnchor="end" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('IB', 10.5)} = {ibUa} µA
            </text>
            {/* IC arrow into collector */}
            <line x1="180" y1="40" x2="180" y2="74" stroke="#b91c1c" strokeWidth="2.2" />
            <polygon points="175,58 185,58 180,68" fill="#b91c1c" />
            <text x="192" y="58" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('IC', 10.5)} = {icMa.toFixed(2)} mA
            </text>
            {/* IE arrow out of emitter */}
            <line x1="180" y1="122" x2="180" y2="164" stroke="#047857" strokeWidth="2.2" />
            <polygon points="175,146 185,146 180,156" fill="#047857" />
            <text x="192" y="152" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('IE', 10.5)} = {ieMa.toFixed(2)} mA
            </text>

            {/* PNP side */}
            <rect x="352" y="8" width="320" height="174" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
            <text x="512" y="26" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              PNP Conventional Currents
            </text>
            <SvgBjtPnp cx={512} cy={98} showTerminals />
            {/* IB arrow OUT of base */}
            <line x1="438" y1="98" x2="484" y2="98" stroke="#0369a1" strokeWidth="2.2" />
            <polygon points="462,93 450,98 462,103" fill="#0369a1" />
            <text x="434" y="92" textAnchor="end" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('IB', 10.5)} = {ibUa} µA
            </text>
            {/* IE arrow INTO emitter (top) */}
            <line x1="524" y1="40" x2="524" y2="74" stroke="#047857" strokeWidth="2.2" />
            <polygon points="519,58 529,58 524,68" fill="#047857" />
            <text x="536" y="58" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('IE', 10.5)} = {ieMa.toFixed(2)} mA
            </text>
            {/* IC arrow OUT of collector (bottom) */}
            <line x1="524" y1="122" x2="524" y2="164" stroke="#b91c1c" strokeWidth="2.2" />
            <polygon points="519,146 529,146 524,156" fill="#b91c1c" />
            <text x="536" y="152" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('IC', 10.5)} = {icMa.toFixed(2)} mA
            </text>
          </svg>
        </FigureBox>
      </SubtopicCard>

      {/* 2.3 Operating Regions */}
      <SubtopicCard
        code="2.3"
        title="Operating Regions: Cutoff, Forward-Active & Saturation"
        summary="The bias polarity of the Emitter–Base (E–B) and Collector–Base (C–B) junctions determines whether a BJT behaves as an open switch (Cutoff), a linear amplifier (Forward-Active), or a closed switch (Saturation)."
      >
        <div className="flex flex-wrap gap-2">
          {(['cutoff', 'active', 'saturation'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setActiveRegionView(r)}
              className={`px-3.5 py-1.5 rounded border text-xs font-semibold transition-colors ${
                activeRegionView === r
                  ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {r === 'cutoff' ? 'Cutoff (OFF)' : r === 'active' ? 'Forward-Active (Amplifier)' : 'Saturation (ON)'}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="px-3.5 py-2.5 font-semibold">Operating Region</th>
                <th className="px-3.5 py-2.5 font-semibold">E–B Junction</th>
                <th className="px-3.5 py-2.5 font-semibold">C–B Junction</th>
                <th className="px-3.5 py-2.5 font-semibold">Electrical Conditions (NPN)</th>
                <th className="px-3.5 py-2.5 font-semibold">Primary ECA Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className={activeRegionView === 'cutoff' ? 'bg-amber-50/70' : ''}>
                <td className="px-3.5 py-2.5 font-bold text-slate-900">Cutoff</td>
                <td className="px-3.5 py-2.5 text-rose-700 font-semibold">Reverse Biased</td>
                <td className="px-3.5 py-2.5 text-rose-700 font-semibold">Reverse Biased</td>
                <td className="px-3.5 py-2.5"><MathFormula formula="VBE < 0.5 V,  IB = 0,  IC ≈ 0,  VCE ≈ VCC" /></td>
                <td className="px-3.5 py-2.5 text-slate-600">Open switch; clipping boundary on positive <MathFormula formula="VCE" /> swing</td>
              </tr>
              <tr className={activeRegionView === 'active' ? 'bg-emerald-50/70' : ''}>
                <td className="px-3.5 py-2.5 font-bold text-emerald-900">Forward-Active</td>
                <td className="px-3.5 py-2.5 text-emerald-700 font-semibold">Forward Biased</td>
                <td className="px-3.5 py-2.5 text-rose-700 font-semibold">Reverse Biased</td>
                <td className="px-3.5 py-2.5"><MathFormula formula="VBE ≈ 0.7 V,  IC = β·IB,  VCE > VCE(sat)" /></td>
                <td className="px-3.5 py-2.5 text-slate-700 font-semibold">Linear voltage/current amplification (CE, CB, CC)</td>
              </tr>
              <tr className={activeRegionView === 'saturation' ? 'bg-sky-50/70' : ''}>
                <td className="px-3.5 py-2.5 font-bold text-slate-900">Saturation</td>
                <td className="px-3.5 py-2.5 text-emerald-700 font-semibold">Forward Biased</td>
                <td className="px-3.5 py-2.5 text-emerald-700 font-semibold">Forward Biased</td>
                <td className="px-3.5 py-2.5"><MathFormula formula="VBE ≈ 0.7 V,  VCE(sat) ≈ 0.2 V,  IC < β·IB" /></td>
                <td className="px-3.5 py-2.5 text-slate-600">Closed switch; clipping boundary on negative <MathFormula formula="VCE" /> swing</td>
              </tr>
            </tbody>
          </table>
        </div>
      </SubtopicCard>

      {/* 2.4 Input & Output Characteristic Curves */}
      <SubtopicCard
        code="2.4"
        title="Common-Emitter Input (IB–VBE) and Output (IC–VCE) Characteristic Curves"
        summary="The input characteristic resembles a forward-biased p-n diode with a turn-on knee near 0.7 V. The output characteristics plot collector current IC versus VCE for constant steps of base current IB, revealing the Saturation, Active, and Cutoff regions."
      >
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Operating <MathFormula formula="VCE" /></span>
              <span className="font-mono text-[#102a4c]">{vceOp.toFixed(1)} V</span>
            </div>
            <input type="range" min={0.1} max={11.5} step={0.1} value={vceOp} onChange={(e) => setVceOp(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <div className="rounded bg-white border border-slate-200 px-3 py-2 text-xs flex items-center justify-between">
            <span className="text-slate-600">Operating Region at (<MathFormula formula="VCE" />={vceOp.toFixed(1)}V, <MathFormula formula="IB" />={ibUa}µA):</span>
            <span className={`font-mono font-bold px-2 py-0.5 rounded ${vceOp <= 0.3 ? 'bg-sky-100 text-sky-900' : 'bg-emerald-100 text-emerald-900'}`}>
              {vceOp <= 0.3 ? 'SATURATION' : 'FORWARD-ACTIVE'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FigureBox
            figureNumber="Fig. 2.4a"
            title="CE Input Characteristic Curve (IB vs. VBE)"
            badge={`VBE ≈ ${vbeAtIb.toFixed(2)} V`}
            caption="Base current remains negligible below 0.5 V and rises exponentially near the silicon turn-on voltage VBE(on) ≈ 0.7 V. Small changes in VBE produce large changes in IB."
          >
            <svg viewBox="0 0 365 220" className="w-full max-w-md h-auto" role="img" aria-label="BJT input characteristic curve IB versus VBE">
              {[0.2, 0.4, 0.6, 0.8].map((v) => (
                <g key={v}>
                  <line x1={mapInX(v)} y1="28" x2={mapInX(v)} y2="190" stroke="#e2e8f0" strokeWidth="1" />
                  <text x={mapInX(v)} y="204" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    {v.toFixed(1)}
                  </text>
                </g>
              ))}
              {[20, 40, 60, 80].map((ib) => (
                <g key={ib}>
                  <line x1="54" y1={mapInY(ib)} x2="334" y2={mapInY(ib)} stroke="#e2e8f0" strokeWidth="1" />
                  <text x="48" y={mapInY(ib) + 3} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    {ib}
                  </text>
                </g>
              ))}
              <line x1="54" y1="190" x2="344" y2="190" stroke="#334155" strokeWidth="2" />
              <line x1="54" y1="190" x2="54" y2="20" stroke="#334155" strokeWidth="2" />
              <text x="344" y="216" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('VBE (V)', 11)}
              </text>
              <text x="62" y="24" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('IB (µA)', 11)}
              </text>

              {/* Knee marker */}
              <line x1={mapInX(0.7)} y1="28" x2={mapInX(0.7)} y2="190" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
              <text x={mapInX(0.7) - 4} y="42" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                Knee ≈ 0.7 V
              </text>

              <polyline points={inputCurvePoints.join(' ')} fill="none" stroke="#0369a1" strokeWidth="2.8" />
              <circle cx={mapInX(vbeAtIb)} cy={mapInY(ibUa)} r="4.8" fill="#b91c1c" stroke="#ffffff" strokeWidth="1.8" />
              <text x={mapInX(vbeAtIb) - 10} y={mapInY(ibUa) - 8} textAnchor="end" fill="#991b1b" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                ({vbeAtIb.toFixed(2)}V, {ibUa}µA)
              </text>
            </svg>
          </FigureBox>

          <FigureBox
            figureNumber="Fig. 2.4b"
            title="CE Output Characteristic Curves (IC vs. VCE)"
            badge={`β = ${beta}`}
            caption="For VCE > 0.2 V (Active region), IC stays nearly flat and proportional to IB (IC ≈ β·IB), with a gentle upward Early-effect slope. Below 0.2 V lies Saturation; below IB = 0 lies Cutoff."
          >
            <svg viewBox="0 0 385 220" className="w-full max-w-md h-auto" role="img" aria-label="BJT output characteristic family IC versus VCE">
              {/* Saturation shaded strip */}
              <rect x="54" y="30" width="16" height="160" fill="#e0f2fe" />
              {/* Cutoff shaded strip */}
              <rect x="54" y="182" width="290" height="8" fill="#f1f5f9" />

              {[2, 4, 6, 8, 10, 12].map((v) => (
                <g key={v}>
                  <line x1={mapOutX(v)} y1="30" x2={mapOutX(v)} y2="190" stroke="#e2e8f0" strokeWidth="1" />
                  <text x={mapOutX(v)} y="204" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    {v}
                  </text>
                </g>
              ))}
              {[0, 0.25, 0.5, 0.75, 1].map((f, idx) => {
                const ic = f * maxIcPlot;
                return (
                  <g key={idx}>
                    <line x1="54" y1={mapOutY(ic)} x2="344" y2={mapOutY(ic)} stroke="#e2e8f0" strokeWidth="1" />
                    <text x="48" y={mapOutY(ic) + 3} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                      {ic.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              <line x1="54" y1="190" x2="352" y2="190" stroke="#334155" strokeWidth="2" />
              <line x1="54" y1="190" x2="54" y2="20" stroke="#334155" strokeWidth="2" />
              <text x="352" y="216" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('VCE (V)', 11)}
              </text>
              <text x="62" y="24" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('IC (mA)', 11)}
              </text>

              {/* Family of IB curves */}
              {[10, 20, 30, 40, 50].map((traceIb) => {
                const isSelected = traceIb === ibUa;
                const endIc = ((beta * traceIb) / 1000) * (1 + 12 / 100);
                return (
                  <g key={traceIb}>
                    <polyline
                      points={buildOutputTrace(traceIb)}
                      fill="none"
                      stroke={isSelected ? '#0369a1' : '#94a3b8'}
                      strokeWidth={isSelected ? 2.6 : 1.5}
                    />
                    {endIc <= maxIcPlot && (
                      <text
                        x="348"
                        y={mapOutY(endIc) + 3}
                        fill={isSelected ? '#0369a1' : '#64748b'}
                        fontSize="8.8"
                        fontWeight={isSelected ? '700' : '500'}
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {traceIb}µA
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Region annotations */}
              <text x="64" y="42" fill="#0369a1" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Sat.</text>
              <text x="195" y="42" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                FORWARD-ACTIVE REGION
              </text>
              <text x="195" y="187" textAnchor="middle" fill="#64748b" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Cutoff (IB = 0)
              </text>

              {/* Operating Point */}
              <circle cx={mapOutX(vceOp)} cy={mapOutY(opIcReal)} r="5" fill="#b91c1c" stroke="#ffffff" strokeWidth="1.8" />
            </svg>
          </FigureBox>
        </div>

        <SolvedExampleBox
          title="BJT Active-Region Currents"
          given="Silicon NPN transistor in active region with IB = 25 µA and β = 120"
          steps={[
            { label: 'Collector Current', expr: 'IC = β · IB = 120 × 25 µA = 3.00 mA' },
            { label: 'Emitter Current', expr: 'IE = IC + IB = 3.00 mA + 0.025 mA = 3.025 mA' },
            { label: 'Common-Base Gain', expr: 'α = β / (β + 1) = 120 / 121 = 0.9917' },
          ]}
          result="IC = 3.00 mA,  IE = 3.025 mA,  α = 0.9917"
        />

        <ObservationsBox
          items={[
            'For linear amplification in ECA, the BJT must remain strictly inside the Forward-Active region throughout the entire AC signal cycle.',
            'Because β varies significantly with temperature and manufacturing spread (often ±50%), bias circuits must be designed to keep ICQ insensitive to β.',
          ]}
        />
      </SubtopicCard>
    </div>
  );
};
