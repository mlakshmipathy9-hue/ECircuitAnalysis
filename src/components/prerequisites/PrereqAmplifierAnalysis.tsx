import React, { useState } from 'react';
import { MathFormula, formatProseNotation, renderSvgNotation } from '../MathFormula';
import {
  EquationGrid,
  FigureBox,
  ObservationsBox,
  SolvedExampleBox,
  SubtopicCard,
  SvgBjtNpn,
  SvgCapacitorH,
  SvgCapacitorV,
  SvgGround,
  SvgNodeDot,
  SvgResistorH,
  SvgResistorV,
  SvgVoltageSource,
} from './PrereqShared';

export const PrereqAmplifierAnalysis: React.FC = () => {
  // Interactive DC vs AC equivalent switcher
  const [rcStageMode, setRcStageMode] = useState<'full' | 'dc' | 'ac'>('full');

  // Interactive 180-deg phase reversal & clipping simulator
  const [vinPeakMv, setVinPeakMv] = useState<number>(20); // mV
  const [gainMag, setGainMag] = useState<number>(120); // |Av|
  const [headroomV, setHeadroomV] = useState<number>(4.5); // max unclipped swing (V)

  const voutIdealPeak = (vinPeakMv / 1000) * gainMag; // V
  const isClipped = voutIdealPeak > headroomV;

  // Interactive Frequency Response (Bode magnitude) controls
  const [avMidDb, setAvMidDb] = useState<number>(40); // dB
  const [fLHz, setFLHz] = useState<number>(50); // Hz
  const [fHKHz, setFHKHz] = useState<number>(200); // kHz
  const fHHz = fHKHz * 1000;
  const bwHz = fHHz - fLHz;

  // Build input and output 180°-inverted sine waveforms over 2 full cycles (x: 52..372)
  const inWavePts: string[] = [];
  const outWavePts: string[] = [];
  const outIdealPts: string[] = [];
  for (let k = 0; k <= 120; k++) {
    const theta = (k / 120) * 4 * Math.PI;
    const x = 52 + (k / 120) * 320;
    const vinNorm = (vinPeakMv / 50) * Math.sin(theta);
    const yIn = 70 - vinNorm * 34;
    inWavePts.push(`${x.toFixed(1)},${yIn.toFixed(1)}`);

    // Output is inverted (-sin) and scaled to ±6 V vertical plot range around y=176
    const voutIdeal = -voutIdealPeak * Math.sin(theta);
    const voutClipped = Math.max(-headroomV, Math.min(headroomV, voutIdeal));
    const yOutIdeal = 176 - (Math.max(-6.5, Math.min(6.5, voutIdeal)) / 6.5) * 52;
    const yOut = 176 - (Math.max(-6.5, Math.min(6.5, voutClipped)) / 6.5) * 52;
    outIdealPts.push(`${x.toFixed(1)},${yOutIdeal.toFixed(1)}`);
    outWavePts.push(`${x.toFixed(1)},${yOut.toFixed(1)}`);
  }

  // Build exact 2-pole single-stage Bode magnitude curve over f = 1 Hz .. 10 MHz (7 decades)
  const mapFreqX = (f: number) => 58 + (Math.log10(Math.max(1, f)) / 7) * 364;
  const mapDbY = (db: number) => 206 - (Math.max(0, Math.min(db, 60)) / 60) * 168;
  const bodePts: string[] = [];
  for (let k = 0; k <= 140; k++) {
    const exp = (k / 140) * 7;
    const f = Math.pow(10, exp);
    // Exact magnitude response: |H(jf)| = Avmid / [sqrt(1 + (fL/f)^2) * sqrt(1 + (f/fH)^2)]
    const attenDb =
      10 * Math.log10(1 + Math.pow(fLHz / f, 2)) +
      10 * Math.log10(1 + Math.pow(f / fHHz, 2));
    const db = Math.max(0, avMidDb - attenDb);
    bodePts.push(`${mapFreqX(f).toFixed(1)},${mapDbY(db).toFixed(1)}`);
  }

  return (
    <div className="space-y-6">
      {/* 4.1 Two-Port Amplifier Block Diagram & Gain/Resistance Concepts */}
      <SubtopicCard
        code="4.1"
        title="Amplifier Block Diagram, Voltage Gain & Input/Output Resistance"
        summary="Any linear voltage amplifier can be modeled as a two-port network specified by three parameters: input resistance Ri, open-circuit voltage gain Avo, and output resistance Ro. Source resistance Rs and load resistance RL cause loading attenuation at the input and output."
      >
        <EquationGrid
          equations={[
            { label: 'Input Loading Divider', formula: 'vi = vs · [ Ri / (Rs + Ri) ]' },
            { label: 'Output Loading Divider', formula: 'vo = Avo · vi · [ RL / (Ro + RL) ]' },
            { label: 'Overall Voltage Gain', formula: 'Avs = vo / vs = [ Ri / (Rs + Ri) ] · Avo · [ RL / (Ro + RL) ]' },
          ]}
        />

        <FigureBox
          figureNumber="Fig. 4.1"
          title="Two-Port Linear Voltage Amplifier Model with Source and Load"
          badge="Ri, Avo, Ro"
          caption="For maximum voltage transfer from source to load, an ideal voltage amplifier requires very high input resistance (Ri ≫ Rs) and very low output resistance (Ro ≪ RL)."
        >
          <svg viewBox="0 0 680 205" className="w-full max-w-3xl h-auto" role="img" aria-label="Two-port voltage amplifier block diagram">
            {/* Dashed amplifier boundary */}
            <rect x="195" y="24" width="290" height="156" rx="8" fill="#f8fafc" stroke="#1e3a5f" strokeWidth="1.8" strokeDasharray="6 4" />
            <text x="340" y="42" textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              VOLTAGE AMPLIFIER (TWO-PORT MODEL)
            </text>

            {/* Input source + Rs */}
            <line x1="64" y1="68" x2="108" y2="68" stroke="#1e293b" strokeWidth="2" />
            <SvgResistorH cx={132} y={68} label="Rs" />
            <line x1="156" y1="68" x2="254" y2="68" stroke="#1e293b" strokeWidth="2" />
            <line x1="64" y1="68" x2="64" y2="96" stroke="#1e293b" strokeWidth="2" />
            <line x1="64" y1="128" x2="64" y2="156" stroke="#1e293b" strokeWidth="2" />
            <line x1="64" y1="156" x2="254" y2="156" stroke="#1e293b" strokeWidth="2" />
            <SvgVoltageSource cx={64} cy={112} ac label="vs" />

            {/* Input Resistance Ri */}
            <line x1="254" y1="68" x2="254" y2="88" stroke="#0369a1" strokeWidth="2" />
            <SvgResistorV x={254} cy={112} label="Ri" labelSide="right" color="#0369a1" />
            <line x1="254" y1="136" x2="254" y2="156" stroke="#0369a1" strokeWidth="2" />
            <text x="234" y="84" fill="#0369a1" fontSize="11" fontWeight="700">+</text>
            <text x="230" y="116" textAnchor="end" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">vi</text>
            <text x="234" y="148" fill="#0369a1" fontSize="11" fontWeight="700">−</text>

            {/* Dependent Voltage Source Avo * vi */}
            <polygon points="354,94 372,112 354,130 336,112" fill="#eef2ff" stroke="#4338ca" strokeWidth="2" />
            <text x="354" y="108" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700">+</text>
            <text x="354" y="124" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700">−</text>
            <text x="354" y="148" textAnchor="middle" fill="#4338ca" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('Avo·vi', 10.5)}
            </text>
            <line x1="354" y1="68" x2="354" y2="94" stroke="#1e293b" strokeWidth="2" />
            <line x1="354" y1="130" x2="354" y2="156" stroke="#1e293b" strokeWidth="2" />

            {/* Output Resistance Ro */}
            <line x1="354" y1="68" x2="394" y2="68" stroke="#1e293b" strokeWidth="2" />
            <SvgResistorH cx={418} y={68} label="Ro" color="#047857" />
            <line x1="442" y1="68" x2="574" y2="68" stroke="#1e293b" strokeWidth="2" />
            <line x1="354" y1="156" x2="574" y2="156" stroke="#1e293b" strokeWidth="2" />

            {/* Load RL */}
            <line x1="574" y1="68" x2="574" y2="88" stroke="#b91c1c" strokeWidth="2" />
            <SvgResistorV x={574} cy={112} label="RL" labelSide="right" color="#b91c1c" />
            <line x1="574" y1="136" x2="574" y2="156" stroke="#b91c1c" strokeWidth="2" />
            <text x="554" y="84" fill="#b91c1c" fontSize="11" fontWeight="700">+</text>
            <text x="550" y="116" textAnchor="end" fill="#b91c1c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">vo</text>
            <text x="554" y="148" fill="#b91c1c" fontSize="11" fontWeight="700">−</text>

            {/* Grounds */}
            <SvgGround x={156} y={156} />
            <SvgGround x={465} y={156} />
          </svg>
        </FigureBox>
      </SubtopicCard>

      {/* 4.2 CE, CB, CC Configurations */}
      <SubtopicCard
        code="4.2"
        title="Common-Emitter (CE), Common-Base (CB) and Common-Collector (CC) Circuits"
        summary="A three-terminal BJT can be connected in three single-stage topologies depending on which terminal is common to both input and output signals. Each configuration trades off voltage gain, current gain, input/output resistance, and phase."
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <FigureBox
            figureNumber="Fig. 4.2a"
            title="Common-Emitter (CE)"
            badge="High Av & Ai · 180°"
            caption="Input at Base, output at Collector, Emitter common. Provides high voltage gain, high current gain, and 180° phase inversion."
          >
            <svg viewBox="0 0 240 195" className="w-full h-auto" role="img" aria-label="Common-Emitter AC circuit">
              <text x="142" y="18" textAnchor="middle" fill="#102a4c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+{renderSvgNotation('VCC', 10.5)}</text>
              <line x1="142" y1="24" x2="142" y2="38" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={142} cy={62} label="RC" labelSide="left" />
              <line x1="142" y1="86" x2="142" y2="92" stroke="#1e293b" strokeWidth="2" />
              <SvgBjtNpn cx={130} cy={116} />
              <line x1="142" y1="140" x2="142" y2="164" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={142} y={164} />

              {/* Input at Base */}
              <line x1="46" y1="116" x2="106" y2="116" stroke="#0369a1" strokeWidth="2" />
              <circle cx="44" cy="116" r="3.5" fill="#ffffff" stroke="#0369a1" strokeWidth="2" />
              <text x="36" y="120" textAnchor="end" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('vi', 11)}</text>

              {/* Output at Collector */}
              <line x1="142" y1="90" x2="202" y2="90" stroke="#b91c1c" strokeWidth="2" />
              <SvgNodeDot x={142} y={90} color="#b91c1c" />
              <circle cx="204" cy="90" r="3.5" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
              <text x="212" y="94" fill="#b91c1c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('vo', 11)}</text>
            </svg>
          </FigureBox>

          <FigureBox
            figureNumber="Fig. 4.2b"
            title="Common-Base (CB)"
            badge="High Av · 0° · Low Ri"
            caption="Input at Emitter, output at Collector, Base at AC ground. Offers low input resistance, high voltage gain, non-inverting output, and wide high-frequency bandwidth."
          >
            <svg viewBox="0 0 240 195" className="w-full h-auto" role="img" aria-label="Common-Base AC circuit">
              <text x="142" y="18" textAnchor="middle" fill="#102a4c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+{renderSvgNotation('VCC', 10.5)}</text>
              <line x1="142" y1="24" x2="142" y2="38" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={142} cy={62} label="RC" labelSide="left" />
              <line x1="142" y1="86" x2="142" y2="92" stroke="#1e293b" strokeWidth="2" />
              <SvgBjtNpn cx={130} cy={116} />

              {/* Base grounded (AC common) */}
              <line x1="82" y1="116" x2="106" y2="116" stroke="#1e293b" strokeWidth="2" />
              <line x1="82" y1="116" x2="82" y2="164" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={82} y={164} />

              {/* Input at Emitter */}
              <line x1="142" y1="140" x2="142" y2="164" stroke="#0369a1" strokeWidth="2" />
              <line x1="142" y1="154" x2="196" y2="154" stroke="#0369a1" strokeWidth="2" />
              <circle cx="198" cy="154" r="3.5" fill="#ffffff" stroke="#0369a1" strokeWidth="2" />
              <text x="206" y="158" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('vi', 11)}</text>

              {/* Output at Collector */}
              <line x1="142" y1="90" x2="202" y2="90" stroke="#b91c1c" strokeWidth="2" />
              <SvgNodeDot x={142} y={90} color="#b91c1c" />
              <circle cx="204" cy="90" r="3.5" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
              <text x="212" y="94" fill="#b91c1c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('vo', 11)}</text>
            </svg>
          </FigureBox>

          <FigureBox
            figureNumber="Fig. 4.2c"
            title="Common-Collector (CC / Emitter Follower)"
            badge="Av ≈ 1 · High Ri · Low Ro"
            caption="Input at Base, output at Emitter, Collector tied to VCC (AC ground). Provides high input resistance, low output resistance, unity voltage gain, and 0° phase shift—ideal as a buffer."
          >
            <svg viewBox="0 0 240 195" className="w-full h-auto" role="img" aria-label="Common-Collector emitter follower circuit">
              <text x="142" y="22" textAnchor="middle" fill="#102a4c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+{renderSvgNotation('VCC', 10.5)} (AC GND)</text>
              <line x1="142" y1="30" x2="142" y2="62" stroke="#1e293b" strokeWidth="2" />
              <SvgBjtNpn cx={130} cy={86} />
              <line x1="142" y1="110" x2="142" y2="122" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={142} cy={146} label="RE" labelSide="left" />
              <line x1="142" y1="170" x2="142" y2="174" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={142} y={174} />

              {/* Input at Base */}
              <line x1="46" y1="86" x2="106" y2="86" stroke="#0369a1" strokeWidth="2" />
              <circle cx="44" cy="86" r="3.5" fill="#ffffff" stroke="#0369a1" strokeWidth="2" />
              <text x="36" y="90" textAnchor="end" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('vi', 11)}</text>

              {/* Output at Emitter */}
              <line x1="142" y1="116" x2="202" y2="116" stroke="#b91c1c" strokeWidth="2" />
              <SvgNodeDot x={142} y={116} color="#b91c1c" />
              <circle cx="204" cy="116" r="3.5" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
              <text x="212" y="120" fill="#b91c1c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('vo', 11)}</text>
            </svg>
          </FigureBox>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="px-3.5 py-2 font-semibold">Configuration</th>
                <th className="px-3.5 py-2 font-semibold">Voltage Gain (<MathFormula formula="Av" />)</th>
                <th className="px-3.5 py-2 font-semibold">Current Gain (<MathFormula formula="Ai" />)</th>
                <th className="px-3.5 py-2 font-semibold">Input Resistance (<MathFormula formula="Ri" />)</th>
                <th className="px-3.5 py-2 font-semibold">Output Resistance (<MathFormula formula="Ro" />)</th>
                <th className="px-3.5 py-2 font-semibold">Phase Shift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-3.5 py-2 font-bold text-[#102a4c]">Common-Emitter (CE)</td>
                <td className="px-3.5 py-2">High (inverting)</td>
                <td className="px-3.5 py-2">High (~<MathFormula formula="β" />)</td>
                <td className="px-3.5 py-2">Moderate (~1–5 kΩ)</td>
                <td className="px-3.5 py-2">Moderate (~<MathFormula formula="RC" />)</td>
                <td className="px-3.5 py-2 font-mono font-bold text-rose-700">180°</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-bold text-[#102a4c]">Common-Base (CB)</td>
                <td className="px-3.5 py-2">High (non-inverting)</td>
                <td className="px-3.5 py-2">≈ 1 (<MathFormula formula="α" />)</td>
                <td className="px-3.5 py-2">Very Low (~<MathFormula formula="re" />)</td>
                <td className="px-3.5 py-2">High (~<MathFormula formula="RC" />)</td>
                <td className="px-3.5 py-2 font-mono font-bold text-emerald-700">0°</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-bold text-[#102a4c]">Common-Collector (CC)</td>
                <td className="px-3.5 py-2">≈ 1 (buffer)</td>
                <td className="px-3.5 py-2">High (~<MathFormula formula="β + 1" />)</td>
                <td className="px-3.5 py-2">Very High</td>
                <td className="px-3.5 py-2">Very Low</td>
                <td className="px-3.5 py-2 font-mono font-bold text-emerald-700">0°</td>
              </tr>
            </tbody>
          </table>
        </div>
      </SubtopicCard>

      {/* 4.3 Complete Single-Stage RC-Coupled CE Amplifier + DC vs AC Equivalent Switcher */}
      <SubtopicCard
        code="4.3"
        title="Single-Stage RC-Coupled CE Amplifier: Complete, DC & AC Equivalent Circuits"
        summary="Coupling capacitors (CC1, CC2) block DC while passing midband AC signals; the emitter bypass capacitor (CE) shorts RE at midband AC to maximize voltage gain while keeping RE in the DC circuit for thermal bias stability."
      >
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'full' as const, label: 'Complete RC-Coupled CE Circuit' },
            { id: 'dc' as const, label: 'DC Equivalent (Caps Open)' },
            { id: 'ac' as const, label: 'Midband AC Equivalent (Caps Short, VCC → GND)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRcStageMode(tab.id)}
              className={`px-3 py-1.5 rounded border text-xs font-semibold transition-colors ${
                rcStageMode === tab.id
                  ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {formatProseNotation(tab.label, `rc-tab-${tab.id}`)}
            </button>
          ))}
        </div>

        <FigureBox
          figureNumber="Fig. 4.3"
          title={
            rcStageMode === 'full'
              ? 'Complete Single-Stage RC-Coupled Common-Emitter Amplifier'
              : rcStageMode === 'dc'
                ? 'DC Equivalent Circuit (f = 0 Hz: CC1, CC2, CE Open)'
                : 'Midband AC Equivalent Circuit (CC1, CC2, CE Shorted; +VCC at AC Ground)'
          }
          badge={rcStageMode === 'full' ? 'Complete Schematic' : rcStageMode === 'dc' ? 'DC Analysis' : 'AC Small-Signal'}
          caption={
            rcStageMode === 'full'
              ? 'Full stage with +VCC supply, R1–R2 divider bias, RC, RE, coupling capacitors CC1 and CC2, emitter bypass capacitor CE, AC source vs, and load RL.'
              : rcStageMode === 'dc'
                ? 'At DC, XC = ∞ opens all three capacitors, disconnecting vs and RL and leaving only the DC bias network (+VCC, R1, R2, RC, RE, Q1).'
                : 'At midband AC, XC ≈ 0 shorts CC1, CC2, and CE (grounding the emitter), and ideal DC supply +VCC becomes AC ground—putting R1 ∥ R2 at the input and RC ∥ RL at the output.'
          }
        >
          {rcStageMode === 'full' && (
            <svg viewBox="0 0 640 245" className="w-full max-w-3xl h-auto" role="img" aria-label="Complete RC-coupled CE BJT amplifier">
              {/* +VCC rail */}
              <line x1="210" y1="22" x2="392" y2="22" stroke="#102a4c" strokeWidth="2.4" />
              <circle cx="300" cy="22" r="3.5" fill="#102a4c" />
              <text x="300" y="14" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+{renderSvgNotation('VCC', 11.5)}</text>

              {/* Input source + CC1 */}
              <line x1="60" y1="122" x2="108" y2="122" stroke="#1e293b" strokeWidth="2" />
              <SvgCapacitorH cx={124} y={122} label="CC1" />
              <line x1="140" y1="122" x2="296" y2="122" stroke="#1e293b" strokeWidth="2" />
              <line x1="60" y1="122" x2="60" y2="146" stroke="#1e293b" strokeWidth="2" />
              <SvgVoltageSource cx={60} cy={162} ac label="vs" />
              <line x1="60" y1="178" x2="60" y2="214" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={60} y={214} />

              {/* R1 & R2 */}
              <line x1="226" y1="22" x2="226" y2="48" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={226} cy={72} label="R1" labelSide="left" />
              <line x1="226" y1="96" x2="226" y2="148" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={226} cy={172} label="R2" labelSide="left" />
              <line x1="226" y1="196" x2="226" y2="214" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={226} y={214} />
              <SvgNodeDot x={226} y={122} />

              {/* RC, Q1, RE */}
              <line x1="332" y1="22" x2="332" y2="42" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={332} cy={66} label="RC" labelSide="right" />
              <line x1="332" y1="90" x2="332" y2="98" stroke="#1e293b" strokeWidth="2" />
              <SvgBjtNpn cx={320} cy={122} label="Q1" />
              <line x1="332" y1="146" x2="332" y2="152" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={332} cy={176} label="RE" labelSide="left" />
              <line x1="332" y1="200" x2="332" y2="214" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={332} y={214} />

              {/* Bypass Capacitor CE in parallel with RE */}
              <line x1="332" y1="150" x2="412" y2="150" stroke="#0369a1" strokeWidth="2" />
              <SvgNodeDot x={332} y={150} color="#0369a1" />
              <line x1="412" y1="150" x2="412" y2="160" stroke="#0369a1" strokeWidth="2" />
              <SvgCapacitorV x={412} cy={176} label="CE" />
              <line x1="412" y1="192" x2="412" y2="214" stroke="#0369a1" strokeWidth="2" />
              <SvgGround x={412} y={214} color="#0369a1" />

              {/* Output CC2 + RL */}
              <line x1="332" y1="94" x2="452" y2="94" stroke="#1e293b" strokeWidth="2" />
              <SvgNodeDot x={332} y={94} />
              <SvgCapacitorH cx={468} y={94} label="CC2" />
              <line x1="484" y1="94" x2="554" y2="94" stroke="#1e293b" strokeWidth="2" />
              <line x1="554" y1="94" x2="554" y2="136" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={554} cy={160} label="RL" labelSide="right" color="#b91c1c" />
              <line x1="554" y1="184" x2="554" y2="214" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={554} y={214} />
              <circle cx="554" cy="94" r="3.5" fill="#b91c1c" />
              <text x="570" y="98" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('vo', 11.5)}</text>
            </svg>
          )}

          {rcStageMode === 'dc' && (
            <svg viewBox="0 0 640 245" className="w-full max-w-3xl h-auto" role="img" aria-label="DC equivalent of RC-coupled CE amplifier">
              <line x1="210" y1="22" x2="392" y2="22" stroke="#102a4c" strokeWidth="2.4" />
              <text x="300" y="14" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+{renderSvgNotation('VCC', 11.5)} (DC Active)</text>

              {/* Disconnected input */}
              <line x1="60" y1="122" x2="112" y2="122" stroke="#cbd5e1" strokeWidth="1.8" strokeDasharray="4 3" />
              <text x="126" y="114" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('CC1', 10)} Open</text>
              <text x="126" y="128" textAnchor="middle" fill="#b91c1c" fontSize="14" fontWeight="700">×</text>
              <line x1="142" y1="122" x2="296" y2="122" stroke="#1e293b" strokeWidth="2" />
              <text x="64" y="142" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('vs', 10)} = 0</text>

              {/* R1 & R2 */}
              <line x1="226" y1="22" x2="226" y2="48" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={226} cy={72} label="R1" labelSide="left" />
              <line x1="226" y1="96" x2="226" y2="148" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={226} cy={172} label="R2" labelSide="left" />
              <line x1="226" y1="196" x2="226" y2="214" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={226} y={214} />
              <SvgNodeDot x={226} y={122} />

              {/* RC, Q1, RE */}
              <line x1="332" y1="22" x2="332" y2="42" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={332} cy={66} label="RC" labelSide="right" />
              <line x1="332" y1="90" x2="332" y2="98" stroke="#1e293b" strokeWidth="2" />
              <SvgBjtNpn cx={320} cy={122} label="Q1" />
              <line x1="332" y1="146" x2="332" y2="152" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={332} cy={176} label="RE" labelSide="left" />
              <line x1="332" y1="200" x2="332" y2="214" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={332} y={214} />

              {/* Open CE & CC2 notes */}
              <text x="442" y="176" textAnchor="middle" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('CE', 10.5)} Open ({renderSvgNotation('RE', 10.5)} stays in DC)</text>
              <line x1="332" y1="94" x2="446" y2="94" stroke="#1e293b" strokeWidth="1.8" />
              <text x="462" y="99" textAnchor="middle" fill="#b91c1c" fontSize="14" fontWeight="700">×</text>
              <line x1="478" y1="94" x2="546" y2="94" stroke="#cbd5e1" strokeWidth="1.8" strokeDasharray="4 3" />
              <text x="498" y="80" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('CC2', 10)} Open ({renderSvgNotation('RL', 10)} removed)</text>
            </svg>
          )}

          {rcStageMode === 'ac' && (
            <svg viewBox="0 0 640 245" className="w-full max-w-3xl h-auto" role="img" aria-label="Midband AC equivalent of RC-coupled CE amplifier">
              {/* Input vs straight into Base (CC1 shorted) */}
              <line x1="60" y1="106" x2="296" y2="106" stroke="#0369a1" strokeWidth="2.2" />
              <text x="124" y="96" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('CC1', 9.5)} Shorted</text>
              <line x1="60" y1="106" x2="60" y2="132" stroke="#1e293b" strokeWidth="2" />
              <SvgVoltageSource cx={60} cy={148} ac label="vs" />
              <line x1="60" y1="164" x2="60" y2="202" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={60} y={202} />

              {/* R1 || R2 to AC ground */}
              <line x1="196" y1="106" x2="196" y2="128" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={196} cy={152} label="R1∥R2" labelSide="left" />
              <line x1="196" y1="176" x2="196" y2="202" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={196} y={202} />
              <SvgNodeDot x={196} y={106} />

              {/* Q1 with Emitter shorted directly to AC ground (CE shorted) */}
              <SvgBjtNpn cx={320} cy={106} label="Q1" />
              <line x1="332" y1="130" x2="332" y2="202" stroke="#047857" strokeWidth="2.2" />
              <SvgGround x={332} y={202} color="#047857" />
              <text x="342" y="168" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('CE', 9.8)} shorts {renderSvgNotation('RE', 9.8)}</text>
              <text x="342" y="180" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">to AC Ground</text>

              {/* Collector rail to RC (to AC GND) and RL (to AC GND) */}
              <line x1="332" y1="82" x2="332" y2="62" stroke="#1e293b" strokeWidth="2" />
              <line x1="332" y1="62" x2="544" y2="62" stroke="#1e293b" strokeWidth="2" />
              <text x="415" y="52" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('CC2', 9.5)} Shorted · +{renderSvgNotation('VCC', 9.5)} → AC GND</text>

              <line x1="454" y1="62" x2="454" y2="112" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={454} cy={136} label="RC" labelSide="left" />
              <line x1="454" y1="160" x2="454" y2="202" stroke="#1e293b" strokeWidth="2" />
              <SvgGround x={454} y={202} />
              <SvgNodeDot x={454} y={62} />

              <line x1="544" y1="62" x2="544" y2="112" stroke="#b91c1c" strokeWidth="2" />
              <SvgResistorV x={544} cy={136} label="RL" labelSide="right" color="#b91c1c" />
              <line x1="544" y1="160" x2="544" y2="202" stroke="#b91c1c" strokeWidth="2" />
              <SvgGround x={544} y={202} color="#b91c1c" />
              <circle cx="544" cy="62" r="3.5" fill="#b91c1c" />
              <text x="560" y="66" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('vo', 11.5)}</text>
            </svg>
          )}
        </FigureBox>
      </SubtopicCard>

      {/* 4.4 Input/Output Waveforms with 180° Phase Reversal */}
      <SubtopicCard
        code="4.4"
        title="Input & Output Waveforms: 180° Phase Reversal and Headroom Clipping"
        summary="In a Common-Emitter amplifier, a positive rise in input voltage vi increases IB and IC, which increases the voltage drop IC·RC across RC and pulls collector voltage vo downward. The AC output is therefore amplified and inverted by exactly 180°."
      >
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Input Peak <MathFormula formula="vi(pk)" /></span>
              <span className="font-mono text-[#102a4c]">{vinPeakMv} mV</span>
            </div>
            <input type="range" min={5} max={50} step={5} value={vinPeakMv} onChange={(e) => setVinPeakMv(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Voltage Gain <MathFormula formula="|Av|" /></span>
              <span className="font-mono text-[#102a4c]">{gainMag} V/V</span>
            </div>
            <input type="range" min={40} max={200} step={10} value={gainMag} onChange={(e) => setGainMag(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Q-Point Headroom</span>
              <span className="font-mono text-[#102a4c]">±{headroomV.toFixed(1)} V</span>
            </div>
            <input type="range" min={2.0} max={5.5} step={0.5} value={headroomV} onChange={(e) => setHeadroomV(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
        </div>

        <FigureBox
          figureNumber="Fig. 4.4"
          title="CE Amplifier Input vi(t) and 180°-Inverted Output vo(t)"
          badge={isClipped ? `CLIPPED at ±${headroomV.toFixed(1)} V` : `vo(pk) = ${voutIdealPeak.toFixed(2)} V (Linear)`}
          caption={`When vi(t) hits its positive peak (+${vinPeakMv} mV), vo(t) simultaneously hits its negative peak (−${Math.min(voutIdealPeak, headroomV).toFixed(2)} V), demonstrating 180° phase reversal. Increasing vi beyond ${(headroomV * 1000 / gainMag).toFixed(1)} mV drives the output into clipping.`}
        >
          <svg viewBox="0 0 430 250" className="w-full max-w-2xl h-auto" role="img" aria-label="Input and 180-degree phase-inverted output waveforms">
            {/* Top Axis: Input vi(t) */}
            <text x="52" y="24" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              Input Signal vi(t) — Peak = ±{vinPeakMv} mV
            </text>
            <line x1="52" y1="70" x2="378" y2="70" stroke="#64748b" strokeWidth="1.4" />
            <line x1="52" y1="34" x2="52" y2="106" stroke="#334155" strokeWidth="1.8" />
            <text x="46" y="73" textAnchor="end" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono, monospace">0</text>
            <polyline points={inWavePts.join(' ')} fill="none" stroke="#0369a1" strokeWidth="2.5" />

            {/* Vertical alignment dashed lines at positive/negative peaks */}
            <line x1="92" y1="34" x2="92" y2="232" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 3" />
            <line x1="172" y1="34" x2="172" y2="232" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 3" />
            <text x="92" y="118" textAnchor="middle" fill="#475569" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              +vi peak → −vo trough (180°)
            </text>

            {/* Bottom Axis: Output vo(t) */}
            <text x="52" y="136" fill={isClipped ? '#b91c1c' : '#047857'} fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              Output Signal vo(t) = −{gainMag}·vi(t) {isClipped ? '(CLIPPED!)' : '(Unclipped)'}
            </text>
            <line x1="52" y1="176" x2="378" y2="176" stroke="#64748b" strokeWidth="1.4" />
            <line x1="52" y1="124" x2="52" y2="232" stroke="#334155" strokeWidth="1.8" />
            <text x="46" y="179" textAnchor="end" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono, monospace">0 V</text>

            {/* Clipping headroom rails */}
            <line x1="52" y1={176 - (headroomV / 6.5) * 52} x2="372" y2={176 - (headroomV / 6.5) * 52} stroke="#b91c1c" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="52" y1={176 + (headroomV / 6.5) * 52} x2="372" y2={176 + (headroomV / 6.5) * 52} stroke="#b91c1c" strokeWidth="1" strokeDasharray="3 3" />
            <text x="376" y={176 - (headroomV / 6.5) * 52 + 3} fill="#b91c1c" fontSize="8.8" fontFamily="IBM Plex Mono, monospace">+{headroomV.toFixed(1)}V</text>
            <text x="376" y={176 + (headroomV / 6.5) * 52 + 3} fill="#b91c1c" fontSize="8.8" fontFamily="IBM Plex Mono, monospace">−{headroomV.toFixed(1)}V</text>

            {isClipped && (
              <polyline points={outIdealPts.join(' ')} fill="none" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="4 3" />
            )}
            <polyline points={outWavePts.join(' ')} fill="none" stroke={isClipped ? '#b91c1c' : '#047857'} strokeWidth="2.6" />
          </svg>
        </FigureBox>
      </SubtopicCard>

      {/* 4.5 Frequency Response Graph */}
      <SubtopicCard
        code="4.5"
        title="Amplifier Frequency Response: Lower Cutoff (fL), Upper Cutoff (fH) & Bandwidth"
        summary="An RC-coupled amplifier behaves like a bandpass filter. External coupling and bypass capacitors cause gain to roll off below fL (+20 dB/decade), internal transistor junction capacitances (Cπ, Cµ) cause roll-off above fH (−20 dB/decade), and the midband region lies flat in between."
      >
        <EquationGrid
          equations={[
            { label: 'Gain in Decibels', formula: 'Av(dB) = 20 · log10|Av|' },
            { label: 'Half-Power (−3 dB) Gain', formula: '|Av(fL)| = |Av(fH)| = 0.707 · |Avmid|' },
            { label: 'Amplifier Bandwidth', formula: 'BW = fH − fL ≈ fH   (when fH ≫ fL)' },
          ]}
        />

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Midband Gain <MathFormula formula="Avmid(dB)" /></span>
              <span className="font-mono text-[#102a4c]">{avMidDb} dB</span>
            </div>
            <input type="range" min={20} max={54} step={2} value={avMidDb} onChange={(e) => setAvMidDb(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Lower Cutoff <MathFormula formula="fL" /></span>
              <span className="font-mono text-[#102a4c]">{fLHz} Hz</span>
            </div>
            <input type="range" min={10} max={500} step={10} value={fLHz} onChange={(e) => setFLHz(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Upper Cutoff <MathFormula formula="fH" /></span>
              <span className="font-mono text-[#102a4c]">{fHKHz} kHz</span>
            </div>
            <input type="range" min={20} max={1000} step={20} value={fHKHz} onChange={(e) => setFHKHz(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
          </label>
        </div>

        <FigureBox
          figureNumber="Fig. 4.5"
          title="RC-Coupled Amplifier Frequency Response (Semi-Log Bode Magnitude Plot)"
          badge={`BW = ${(bwHz / 1000).toFixed(2)} kHz`}
          caption={`Midband gain stays flat at ${avMidDb} dB and drops by exactly 3 dB (to ${avMidDb - 3} dB, or 70.7% voltage amplitude) at fL = ${fLHz} Hz and fH = ${fHKHz} kHz.`}
        >
          <svg viewBox="0 0 470 245" className="w-full max-w-2xl h-auto" role="img" aria-label="Amplifier frequency response Bode magnitude plot">
            {/* Midband shaded region */}
            <rect
              x={mapFreqX(fLHz)}
              y="38"
              width={Math.max(0, mapFreqX(fHHz) - mapFreqX(fLHz))}
              height="168"
              fill="#ecfdf5"
              fillOpacity="0.65"
            />

            {/* Log frequency gridlines (1 Hz to 10 MHz) */}
            {[
              { exp: 0, label: '1Hz' },
              { exp: 1, label: '10Hz' },
              { exp: 2, label: '100Hz' },
              { exp: 3, label: '1kHz' },
              { exp: 4, label: '10kHz' },
              { exp: 5, label: '100kHz' },
              { exp: 6, label: '1MHz' },
              { exp: 7, label: '10MHz' },
            ].map((d) => {
              const gx = 58 + (d.exp / 7) * 364;
              return (
                <g key={d.exp}>
                  <line x1={gx} y1="38" x2={gx} y2="206" stroke="#e2e8f0" strokeWidth="1" />
                  <text x={gx} y="220" textAnchor="middle" fill="#64748b" fontSize="8.8" fontFamily="IBM Plex Mono, monospace">
                    {d.label}
                  </text>
                </g>
              );
            })}

            {/* Horizontal dB gridlines */}
            {[0, 10, 20, 30, 40, 50, 60].map((db) => (
              <g key={db}>
                <line x1="58" y1={mapDbY(db)} x2="422" y2={mapDbY(db)} stroke="#e2e8f0" strokeWidth="1" />
                <text x="50" y={mapDbY(db) + 3} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                  {db}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line x1="58" y1="206" x2="432" y2="206" stroke="#334155" strokeWidth="2" />
            <line x1="58" y1="206" x2="58" y2="26" stroke="#334155" strokeWidth="2" />
            <text x="432" y="236" textAnchor="end" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              Frequency f (log scale)
            </text>
            <text x="64" y="30" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              |{renderSvgNotation('Av', 10.5)}| (dB)
            </text>

            {/* -3 dB dashed horizontal reference */}
            <line x1="58" y1={mapDbY(avMidDb - 3)} x2="422" y2={mapDbY(avMidDb - 3)} stroke="#b91c1c" strokeWidth="1.2" strokeDasharray="4 3" />
            <text x="426" y={mapDbY(avMidDb - 3) + 3} fill="#b91c1c" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              −3 dB
            </text>

            {/* Exact Bode curve */}
            <polyline points={bodePts.join(' ')} fill="none" stroke="#1e3a5f" strokeWidth="2.8" />

            {/* fL and fH markers */}
            <line x1={mapFreqX(fLHz)} y1={mapDbY(avMidDb - 3)} x2={mapFreqX(fLHz)} y2="206" stroke="#0369a1" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx={mapFreqX(fLHz)} cy={mapDbY(avMidDb - 3)} r="4.5" fill="#0369a1" stroke="#ffffff" strokeWidth="1.5" />
            <text x={mapFreqX(fLHz)} y="201" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('fL', 9.5)}
            </text>

            <line x1={mapFreqX(fHHz)} y1={mapDbY(avMidDb - 3)} x2={mapFreqX(fHHz)} y2="206" stroke="#4338ca" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx={mapFreqX(fHHz)} cy={mapDbY(avMidDb - 3)} r="4.5" fill="#4338ca" stroke="#ffffff" strokeWidth="1.5" />
            <text x={mapFreqX(fHHz)} y="201" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('fH', 9.5)}
            </text>

            {/* Bandwidth arrow */}
            <line
              x1={mapFreqX(fLHz) + 4}
              y1={mapDbY(avMidDb) + 22}
              x2={mapFreqX(fHHz) - 4}
              y2={mapDbY(avMidDb) + 22}
              stroke="#047857"
              strokeWidth="1.8"
            />
            <text
              x={(mapFreqX(fLHz) + mapFreqX(fHHz)) / 2}
              y={mapDbY(avMidDb) + 17}
              textAnchor="middle"
              fill="#047857"
              fontSize="10"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              Midband BW = {renderSvgNotation('fH', 10)} − {renderSvgNotation('fL', 10)}
            </text>
          </svg>
        </FigureBox>

        <SolvedExampleBox
          title="Midband Gain in dB & Amplifier Bandwidth"
          given="|Avmid| = 100 V/V, fL = 50 Hz, fH = 200 kHz"
          steps={[
            { label: 'Midband Gain in dB', expr: 'Avmid(dB) = 20 · log10(100) = 40.0 dB' },
            { label: 'Gain at Cutoff Frequencies', expr: 'Av(fL) = Av(fH) = 40 − 3 = 37.0 dB   (|Av| = 70.7 V/V)' },
            { label: 'Bandwidth', expr: 'BW = fH − fL = 200,000 − 50 = 199.95 kHz ≈ 200 kHz' },
          ]}
          result="Avmid = 40 dB,  Cutoff Gain = 37 dB,  BW = 199.95 kHz"
        />

        <ObservationsBox
          items={[
            'Every single-stage CE amplifier uses CC1 and CC2 to protect its DC Q-point from source and load resistance.',
            'Removing bypass capacitor CE lowers voltage gain (gain stabilization via emitter degeneration) while raising input resistance Ri.',
          ]}
        />
      </SubtopicCard>
    </div>
  );
};
