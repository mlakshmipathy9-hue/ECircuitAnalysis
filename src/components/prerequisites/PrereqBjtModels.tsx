import React, { useState } from 'react';
import { MathFormula, renderSvgNotation } from '../MathFormula';
import {
  EquationGrid,
  FigureBox,
  ObservationsBox,
  SolvedExampleBox,
  SubtopicCard,
  SvgDepCurrentSource,
  SvgNodeDot,
  SvgResistorH,
  SvgResistorV,
  SvgVoltageSource,
} from './PrereqShared';

export const PrereqBjtModels: React.FC = () => {
  // Interactive small-signal model parameters
  const [icqMa, setIcqMa] = useState<number>(1.3); // mA
  const [beta, setBeta] = useState<number>(100);
  const [vaVolt, setVaVolt] = useState<number>(100); // Early Voltage VA (V)
  const [includeRo, setIncludeRo] = useState<boolean>(true);
  const [smallModelTab, setSmallModelTab] = useState<'hybrid-pi' | 't-model' | 'h-param'>('hybrid-pi');

  const alpha = beta / (beta + 1);
  const gmMilliSiemens = icqMa / 0.026; // mA / V = mS (e.g., 1.3 mA / 26 mV = 50 mS)
  const rPiKOhm = beta / gmMilliSiemens; // kΩ (beta / mS = kΩ; e.g., 100 / 50 = 2.0 kΩ)
  const reOhm = (alpha / gmMilliSiemens) * 1000; // Ω (e.g., 0.99 / 0.05 = 19.8 Ω)
  const roKOhm = vaVolt / icqMa; // V / mA = kΩ (e.g., 100 / 1.3 = 76.9 kΩ)
  const hoeMicroS = 1000 / roKOhm; // µS (1 / kΩ = mS = 1000 µS)

  return (
    <div className="space-y-6">
      {/* 5.1 DC Active, Piecewise-Linear, Cutoff & Saturation Models */}
      <SubtopicCard
        code="5.1"
        title="DC Active, Piecewise-Linear, Cutoff and Saturation Equivalent Circuits"
        summary="Large-signal DC equivalent models replace the nonlinear semiconductor junctions with ideal diodes, constant voltage drops (0.7 V and 0.2 V), and dependent current sources so circuit KVL/KCL equations can be solved analytically."
      >
        <EquationGrid
          equations={[
            { label: 'Active DC Model', formula: 'VBE = 0.7 V,   IC = β · IB' },
            { label: 'Cutoff Model', formula: 'IB = 0,   IC = 0,   IE = 0   (Open Switches)' },
            { label: 'Saturation Model', formula: 'VBE(sat) ≈ 0.7 V,   VCE(sat) ≈ 0.2 V' },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FigureBox
            figureNumber="Fig. 5.1a"
            title="DC Equivalent Model (Forward-Active Region)"
            badge="VBE = 0.7 V · β·IB"
            caption="Base–Emitter is modeled as a constant 0.7 V drop (conducting diode), while Collector–Emitter acts as a current-controlled current source IC = β·IB."
          >
            <svg viewBox="0 0 360 200" className="w-full max-w-md h-auto" role="img" aria-label="DC equivalent active model of NPN BJT">
              {/* Base lead */}
              <circle cx="48" cy="72" r="3.5" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="36" y="76" textAnchor="end" fill="#102a4c" fontSize="11.5" fontWeight="700">B</text>
              <line x1="52" y1="72" x2="124" y2="72" stroke="#1e293b" strokeWidth="2" />
              <polygon points="88,68 98,72 88,76" fill="#0369a1" />
              <text x="90" y="62" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">IB</text>

              {/* 0.7 V Battery between B and E */}
              <line x1="124" y1="72" x2="124" y2="96" stroke="#1e293b" strokeWidth="2" />
              <SvgVoltageSource cx={124} cy={112} label="0.7 V" sublabel="VBE(on)" labelSide="left" />
              <line x1="124" y1="128" x2="124" y2="156" stroke="#1e293b" strokeWidth="2" />

              {/* Common Emitter bus */}
              <line x1="124" y1="156" x2="254" y2="156" stroke="#1e293b" strokeWidth="2" />
              <line x1="188" y1="156" x2="188" y2="180" stroke="#1e293b" strokeWidth="2" />
              <SvgNodeDot x={188} y={156} />
              <circle cx="188" cy="182" r="3.5" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="200" y="186" fill="#102a4c" fontSize="11.5" fontWeight="700">E (IE = IB + IC)</text>

              {/* Collector branch with beta*IB source */}
              <circle cx="312" cy="72" r="3.5" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="322" y="76" fill="#102a4c" fontSize="11.5" fontWeight="700">C</text>
              <line x1="254" y1="72" x2="308" y2="72" stroke="#1e293b" strokeWidth="2" />
              <polygon points="282,68 272,72 282,76" fill="#b91c1c" />
              <text x="282" y="62" textAnchor="middle" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">IC</text>

              <line x1="254" y1="72" x2="254" y2="94" stroke="#1e293b" strokeWidth="2" />
              <SvgDepCurrentSource cx={254} cy={112} dir="down" label="β·IB" labelSide="right" />
              <line x1="254" y1="130" x2="254" y2="156" stroke="#1e293b" strokeWidth="2" />
            </svg>
          </FigureBox>

          <FigureBox
            figureNumber="Fig. 5.1b"
            title="Large-Signal Piecewise-Linear (PWL) Model"
            badge="VBE(on) + rD"
            caption="Refines the constant-drop model by adding finite bulk/dynamic diode resistance rD in series with VBE(on), approximating the exponential IB–VBE curve with two straight segments."
          >
            <svg viewBox="0 0 380 200" className="w-full max-w-md h-auto" role="img" aria-label="Piecewise-linear BJT model and characteristic">
              {/* Left: Circuit */}
              <circle cx="34" cy="54" r="3.5" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="24" y="58" textAnchor="end" fill="#102a4c" fontSize="11" fontWeight="700">B</text>
              <line x1="38" y1="54" x2="62" y2="54" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorH cx={86} y={54} label="rD" />
              <line x1="110" y1="54" x2="128" y2="54" stroke="#1e293b" strokeWidth="2" />
              {/* Ideal diode symbol pointing down */}
              <line x1="128" y1="54" x2="128" y2="74" stroke="#1e293b" strokeWidth="2" />
              <polygon points="118,74 138,74 128,90" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.8" />
              <line x1="118" y1="90" x2="138" y2="90" stroke="#0369a1" strokeWidth="2.2" />
              <line x1="128" y1="90" x2="128" y2="104" stroke="#1e293b" strokeWidth="2" />
              {/* Battery VBE(on) */}
              <line x1="116" y1="104" x2="140" y2="104" stroke="#102a4c" strokeWidth="2.6" />
              <line x1="122" y1="111" x2="134" y2="111" stroke="#102a4c" strokeWidth="2.2" />
              <text x="145" y="111" fill="#102a4c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('VBE(on)', 9.5)}</text>
              <line x1="128" y1="111" x2="128" y2="158" stroke="#1e293b" strokeWidth="2" />
              <line x1="128" y1="158" x2="188" y2="158" stroke="#1e293b" strokeWidth="2" />
              <text x="158" y="176" textAnchor="middle" fill="#102a4c" fontSize="10.5" fontWeight="700">E</text>

              {/* Divider */}
              <line x1="205" y1="16" x2="205" y2="188" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 3" />

              {/* Right: PWL graph */}
              <line x1="232" y1="164" x2="364" y2="164" stroke="#334155" strokeWidth="1.8" />
              <line x1="232" y1="164" x2="232" y2="28" stroke="#334155" strokeWidth="1.8" />
              <text x="364" y="180" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('VBE', 10)}</text>
              <text x="238" y="34" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('IB', 10)}</text>
              {/* True exponential dashed */}
              <path d="M 232 163 C 278 163, 294 158, 308 130 C 320 105, 330 68, 338 34" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
              {/* Piecewise linear bold */}
              <polyline points="232,164 298,164 344,36" fill="none" stroke="#0369a1" strokeWidth="2.6" />
              <circle cx="298" cy="164" r="3.5" fill="#b91c1c" />
              <text x="298" y="178" textAnchor="middle" fill="#b91c1c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">0.7V</text>
              <text x="348" y="88" textAnchor="end" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Slope=1/{renderSvgNotation('rD', 9.5)}</text>
            </svg>
          </FigureBox>
        </div>

        {/* Cutoff & Saturation Equivalent Circuits */}
        <FigureBox
          figureNumber="Fig. 5.1c"
          title="Cutoff (OFF) and Saturation (ON) Large-Signal Equivalent Circuits"
          badge="Switching Limits"
          caption="Left: In Cutoff, both junctions are reverse-biased, so the transistor is modeled as open circuits with zero terminal currents. Right: In Saturation, both junctions are forward-biased, clamping VBE(sat) ≈ 0.7 V and VCE(sat) ≈ 0.2 V."
        >
          <svg viewBox="0 0 680 185" className="w-full max-w-3xl h-auto" role="img" aria-label="Cutoff and saturation equivalent circuits">
            {/* Cutoff box */}
            <rect x="10" y="10" width="318" height="165" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
            <text x="169" y="28" textAnchor="middle" fill="#991b1b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              Cutoff Equivalent (Open Switches)
            </text>
            <circle cx="58" cy="78" r="3.5" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
            <text x="46" y="82" textAnchor="end" fill="#102a4c" fontSize="11" fontWeight="700">B</text>
            <line x1="62" y1="78" x2="112" y2="78" stroke="#1e293b" strokeWidth="2" />
            <circle cx="115" cy="78" r="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.8" />
            <line x1="118" y1="76" x2="138" y2="62" stroke="#b91c1c" strokeWidth="2" />
            <circle cx="144" cy="78" r="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.8" />
            <line x1="144" y1="81" x2="144" y2="144" stroke="#1e293b" strokeWidth="2" />

            <circle cx="278" cy="78" r="3.5" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
            <text x="290" y="82" fill="#102a4c" fontSize="11" fontWeight="700">C</text>
            <line x1="224" y1="78" x2="274" y2="78" stroke="#1e293b" strokeWidth="2" />
            <circle cx="224" cy="81" r="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.8" />
            <line x1="224" y1="84" x2="240" y2="108" stroke="#b91c1c" strokeWidth="2" />
            <circle cx="224" cy="116" r="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.8" />
            <line x1="224" y1="119" x2="224" y2="144" stroke="#1e293b" strokeWidth="2" />

            <line x1="144" y1="144" x2="224" y2="144" stroke="#1e293b" strokeWidth="2" />
            <SvgNodeDot x={184} y={144} />
            <line x1="184" y1="144" x2="184" y2="158" stroke="#1e293b" strokeWidth="2" />
            <text x="196" y="162" fill="#102a4c" fontSize="11" fontWeight="700">E (IB = IC = IE = 0)</text>

            {/* Saturation box */}
            <rect x="352" y="10" width="318" height="165" rx="8" fill="#f0f9ff" stroke="#bae6fd" />
            <text x="511" y="28" textAnchor="middle" fill="#0369a1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              Saturation Equivalent (Clamped Voltages)
            </text>
            <circle cx="400" cy="68" r="3.5" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
            <text x="388" y="72" textAnchor="end" fill="#102a4c" fontSize="11" fontWeight="700">B</text>
            <line x1="404" y1="68" x2="462" y2="68" stroke="#1e293b" strokeWidth="2" />
            <line x1="462" y1="68" x2="462" y2="88" stroke="#1e293b" strokeWidth="2" />
            <SvgVoltageSource cx={462} cy={104} label="0.7 V" sublabel="VBE(sat)" labelSide="left" />
            <line x1="462" y1="120" x2="462" y2="144" stroke="#1e293b" strokeWidth="2" />

            <circle cx="622" cy="68" r="3.5" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
            <text x="634" y="72" fill="#102a4c" fontSize="11" fontWeight="700">C</text>
            <line x1="566" y1="68" x2="618" y2="68" stroke="#1e293b" strokeWidth="2" />
            <line x1="566" y1="68" x2="566" y2="88" stroke="#1e293b" strokeWidth="2" />
            <SvgVoltageSource cx={566} cy={104} label="0.2 V" sublabel="VCE(sat)" labelSide="right" />
            <line x1="566" y1="120" x2="566" y2="144" stroke="#1e293b" strokeWidth="2" />

            <line x1="462" y1="144" x2="566" y2="144" stroke="#1e293b" strokeWidth="2" />
            <SvgNodeDot x={514} y={144} />
            <line x1="514" y1="144" x2="514" y2="158" stroke="#1e293b" strokeWidth="2" />
            <text x="526" y="162" fill="#102a4c" fontSize="11" fontWeight="700">E (IC &lt; β·IB)</text>
          </svg>
        </FigureBox>
      </SubtopicCard>

      {/* 5.2 Ebers-Moll Model */}
      <SubtopicCard
        code="5.2"
        title="The Ebers–Moll Large-Signal BJT Model"
        summary="The Ebers–Moll model is the exact physics-based large-signal circuit valid across ALL four operating modes (Forward-Active, Reverse-Active, Saturation, and Cutoff). It represents the BJT using two back-to-back junction diodes (DF, DR) coupled by two dependent current sources (αR·IR and αF·IF)."
      >
        <EquationGrid
          equations={[
            { label: 'Emitter Current', formula: 'IE = IF − αR · IR' },
            { label: 'Collector Current', formula: 'IC = αF · IF − IR' },
            { label: 'Diode Currents & Reciprocity', formula: 'IF = IES(e^(VBE/VT) − 1),   IR = ICS(e^(VBC/VT) − 1),   αF·IES = αR·ICS = IS' },
          ]}
        />

        <FigureBox
          figureNumber="Fig. 5.2"
          title="Exact NPN Ebers–Moll Equivalent Circuit"
          badge="Valid in All 4 Regions"
          caption="Forward diode DF (B→E) injects current IF and feeds collector source αF·IF (C→B). Reverse diode DR (B→C) injects current IR and feeds emitter source αR·IR (E→B). In Forward-Active mode (VBC < 0), IR ≈ 0, simplifying directly to IC = αF·IF = IS·e^(VBE/VT)."
        >
          <svg viewBox="0 0 640 230" className="w-full max-w-3xl h-auto" role="img" aria-label="NPN Ebers-Moll equivalent circuit">
            {/* Emitter terminal on Left (x=48, y=98) */}
            <circle cx="48" cy="98" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
            <text x="36" y="102" textAnchor="end" fill="#102a4c" fontSize="12" fontWeight="700">E</text>
            <line x1="52" y1="98" x2="112" y2="98" stroke="#1e293b" strokeWidth="2.2" />
            {/* IE arrow flowing OUT of Emitter (leftward) */}
            <polygon points="74,93 62,98 74,103" fill="#047857" />
            <text x="80" y="86" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              IE = IF − αR·IR
            </text>

            {/* Left parallel branch: Top = dependent source alpha_R * I_R (pointing E -> B, rightward); Bottom = diode D_F (pointing B -> E, leftward) */}
            <SvgNodeDot x={112} y={98} />
            <line x1="112" y1="54" x2="112" y2="142" stroke="#1e293b" strokeWidth="2" />
            <line x1="278" y1="54" x2="278" y2="142" stroke="#1e293b" strokeWidth="2" />
            <SvgNodeDot x={278} y={98} />

            {/* Top left: alpha_R * I_R diamond source pointing RIGHT (E -> B) */}
            <line x1="112" y1="54" x2="177" y2="54" stroke="#4338ca" strokeWidth="2" />
            <polygon points="195,38 213,54 195,70 177,54" fill="#eef2ff" stroke="#4338ca" strokeWidth="2" />
            <line x1="186" y1="54" x2="204" y2="54" stroke="#4338ca" strokeWidth="2" />
            <polygon points="200,50 208,54 200,58" fill="#4338ca" />
            <line x1="213" y1="54" x2="278" y2="54" stroke="#4338ca" strokeWidth="2" />
            <text x="195" y="28" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('αR · IR', 11)}
            </text>

            {/* Bottom left: Forward Diode DF pointing LEFT (B anode -> E cathode) */}
            <line x1="112" y1="142" x2="184" y2="142" stroke="#0369a1" strokeWidth="2" />
            <line x1="184" y1="130" x2="184" y2="154" stroke="#0369a1" strokeWidth="2.4" />
            <polygon points="206,130 206,154 184,142" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
            <line x1="206" y1="142" x2="278" y2="142" stroke="#0369a1" strokeWidth="2" />
            <text x="195" y="170" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              DF (IF: B → E)
            </text>

            {/* Center Base Bus */}
            <line x1="278" y1="98" x2="362" y2="98" stroke="#1e293b" strokeWidth="2.4" />
            <SvgNodeDot x={320} y={98} />
            <line x1="320" y1="98" x2="320" y2="196" stroke="#1e293b" strokeWidth="2.2" />
            <polygon points="315,176 325,176 320,164" fill="#0369a1" />
            <circle cx="320" cy="200" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
            <text x="334" y="204" fill="#102a4c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              B (IB = IE − IC)
            </text>

            {/* Right parallel branch: Top = dependent source alpha_F * I_F (pointing C -> B, leftward); Bottom = diode D_R (pointing B -> C, rightward) */}
            <SvgNodeDot x={362} y={98} />
            <line x1="362" y1="54" x2="362" y2="142" stroke="#1e293b" strokeWidth="2" />
            <line x1="528" y1="54" x2="528" y2="142" stroke="#1e293b" strokeWidth="2" />
            <SvgNodeDot x={528} y={98} />

            {/* Top right: alpha_F * I_F diamond source pointing LEFT (C -> B) */}
            <line x1="362" y1="54" x2="427" y2="54" stroke="#4338ca" strokeWidth="2" />
            <polygon points="445,38 463,54 445,70 427,54" fill="#eef2ff" stroke="#4338ca" strokeWidth="2" />
            <line x1="436" y1="54" x2="454" y2="54" stroke="#4338ca" strokeWidth="2" />
            <polygon points="440,50 432,54 440,58" fill="#4338ca" />
            <line x1="463" y1="54" x2="528" y2="54" stroke="#4338ca" strokeWidth="2" />
            <text x="445" y="28" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {renderSvgNotation('αF · IF', 11)}
            </text>

            {/* Bottom right: Reverse Diode DR pointing RIGHT (B anode -> C cathode) */}
            <line x1="362" y1="142" x2="434" y2="142" stroke="#0369a1" strokeWidth="2" />
            <polygon points="434,130 434,154 456,142" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
            <line x1="456" y1="130" x2="456" y2="154" stroke="#0369a1" strokeWidth="2.4" />
            <line x1="456" y1="142" x2="528" y2="142" stroke="#0369a1" strokeWidth="2" />
            <text x="445" y="170" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              DR (IR: B → C)
            </text>

            {/* Collector terminal on Right */}
            <line x1="528" y1="98" x2="588" y2="98" stroke="#1e293b" strokeWidth="2.2" />
            <circle cx="592" cy="98" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
            <text x="604" y="102" fill="#102a4c" fontSize="12" fontWeight="700">C</text>
            {/* IC arrow flowing INTO Collector (leftward) */}
            <polygon points="566,93 554,98 566,103" fill="#b91c1c" />
            <text x="562" y="86" textAnchor="middle" fill="#b91c1c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              IC = αF·IF − IR
            </text>
          </svg>
        </FigureBox>
      </SubtopicCard>

      {/* 5.3 Small-Signal Models: Hybrid-π, T-Model, h-Parameter */}
      <SubtopicCard
        code="5.3"
        title="Small-Signal Linear Models: Hybrid-π, T-Equivalent & h-Parameter Models"
        summary="Around a fixed DC Q-point (VCEQ, ICQ), small AC variations (vbe ≪ 26 mV) see a linear network. Hybrid-π is preferred for CE/multistage/high-frequency analysis, the T-model simplifies CB and unbypassed-RE circuits, and h-parameters match manufacturer datasheets."
      >
        <EquationGrid
          equations={[
            { label: 'Transconductance', formula: 'gm = ICQ / VT   (VT ≈ 26 mV at 300 K)' },
            { label: 'Hybrid-π & T Resistances', formula: 'rπ = β / gm,   re = α / gm = VT / IEQ,   ro = VA / ICQ' },
            { label: 'h-Parameter Conversion', formula: 'hie = rπ,   hfe = β,   hoe = 1 / ro,   hre ≈ 0' },
          ]}
        />

        {/* Interactive Q-point to Small-Signal Parameter Calculator */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700">
                <span>DC Collector Current <MathFormula formula="ICQ" /></span>
                <span className="font-mono text-[#102a4c]">{icqMa.toFixed(2)} mA</span>
              </div>
              <input type="range" min={0.2} max={5.0} step={0.1} value={icqMa} onChange={(e) => setIcqMa(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </label>
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700">
                <span>Small-Signal <MathFormula formula="β" /> (<MathFormula formula="hfe" />)</span>
                <span className="font-mono text-[#102a4c]">{beta}</span>
              </div>
              <input type="range" min={50} max={250} step={10} value={beta} onChange={(e) => setBeta(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </label>
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-700">
                <span>Early Voltage <MathFormula formula="VA" /></span>
                <span className="font-mono text-[#102a4c]">{vaVolt} V</span>
              </div>
              <input type="range" min={40} max={200} step={10} value={vaVolt} onChange={(e) => setVaVolt(Number(e.target.value))} className="w-full accent-[#1e3a5f]" />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
            <div className="rounded bg-white border border-slate-200 px-2.5 py-1.5">
              <div className="text-slate-500"><MathFormula formula="gm" /></div>
              <div className="font-mono font-bold text-[#102a4c]">{gmMilliSiemens.toFixed(1)} mS</div>
            </div>
            <div className="rounded bg-white border border-slate-200 px-2.5 py-1.5">
              <div className="text-slate-500"><MathFormula formula="rπ = hie" /></div>
              <div className="font-mono font-bold text-[#102a4c]">{rPiKOhm.toFixed(2)} kΩ</div>
            </div>
            <div className="rounded bg-white border border-slate-200 px-2.5 py-1.5">
              <div className="text-slate-500"><MathFormula formula="re" /> (T-Model)</div>
              <div className="font-mono font-bold text-[#102a4c]">{reOhm.toFixed(1)} Ω</div>
            </div>
            <div className="rounded bg-white border border-slate-200 px-2.5 py-1.5">
              <div className="text-slate-500"><MathFormula formula="ro = 1/hoe" /></div>
              <div className="font-mono font-bold text-[#102a4c]">{roKOhm.toFixed(1)} kΩ</div>
            </div>
            <div className="rounded bg-white border border-slate-200 px-2.5 py-1.5 flex items-center">
              <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={includeRo}
                  onChange={(e) => setIncludeRo(e.target.checked)}
                  className="accent-[#1e3a5f]"
                />
                Include <MathFormula formula="ro" />
              </label>
            </div>
          </div>
        </div>

        {/* Model Selector Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'hybrid-pi' as const, label: 'Hybrid-π Model (rπ, gm·vπ, ro)' },
            { id: 't-model' as const, label: 'T-Equivalent Model (re, α·ie, ro)' },
            { id: 'h-param' as const, label: 'h-Parameter Model (hie, hre, hfe, hoe)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSmallModelTab(tab.id)}
              className={`px-3.5 py-1.5 rounded border text-xs font-semibold transition-colors ${
                smallModelTab === tab.id
                  ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <FigureBox
          figureNumber="Fig. 5.3"
          title={
            smallModelTab === 'hybrid-pi'
              ? 'BJT Hybrid-π Small-Signal Equivalent Circuit'
              : smallModelTab === 't-model'
                ? 'BJT T-Equivalent Small-Signal Circuit'
                : 'BJT Common-Emitter h-Parameter Small-Signal Circuit'
          }
          badge={
            smallModelTab === 'hybrid-pi'
              ? `rπ = ${rPiKOhm.toFixed(2)} kΩ · gm = ${gmMilliSiemens.toFixed(1)} mS`
              : smallModelTab === 't-model'
                ? `re = ${reOhm.toFixed(1)} Ω · α = ${alpha.toFixed(3)}`
                : `hie = ${rPiKOhm.toFixed(2)} kΩ · hfe = ${beta} · hoe = ${hoeMicroS.toFixed(1)} µS`
          }
          caption={
            smallModelTab === 'hybrid-pi'
              ? `Input AC voltage vπ drops across rπ = ${rPiKOhm.toFixed(2)} kΩ between Base and Emitter, controlling the collector current source gm·vπ (= β·ib). Optional output resistance ro = ${roKOhm.toFixed(1)} kΩ models the Early effect.`
              : smallModelTab === 't-model'
                ? `Emitter resistance re = ${reOhm.toFixed(1)} Ω sits directly in the emitter leg, while the collector draws α·ie (= gm·vbe) downward into the base–emitter node—ideal for Common-Base and unbypassed-RE stages.`
                : `Two-port hybrid model: input port uses series impedance hie and reverse-feedback voltage hre·vce; output port uses current gain source hfe·ib in parallel with output conductance hoe = 1/ro.`
          }
        >
          {smallModelTab === 'hybrid-pi' && (
            <svg viewBox="0 0 560 210" className="w-full max-w-2xl h-auto" role="img" aria-label="Hybrid-pi small-signal BJT model">
              {/* Base terminal */}
              <circle cx="54" cy="64" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="42" y="68" textAnchor="end" fill="#102a4c" fontSize="12" fontWeight="700">B</text>
              <line x1="58" y1="64" x2="170" y2="64" stroke="#1e293b" strokeWidth="2" />
              <polygon points="108,60 118,64 108,68" fill="#0369a1" />
              <text x="112" y="54" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">ib</text>

              {/* r_pi between B and E */}
              <line x1="170" y1="64" x2="170" y2="88" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={170} cy={112} label="rπ" sublabel={`${rPiKOhm.toFixed(2)}kΩ`} labelSide="right" />
              <line x1="170" y1="136" x2="170" y2="164" stroke="#1e293b" strokeWidth="2" />

              {/* v_pi polarity */}
              <text x="148" y="84" textAnchor="end" fill="#0369a1" fontSize="11.5" fontWeight="700">+</text>
              <text x="148" y="116" textAnchor="end" fill="#0369a1" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('vπ', 11.5)}
              </text>
              <text x="148" y="148" textAnchor="end" fill="#0369a1" fontSize="11.5" fontWeight="700">−</text>

              {/* Emitter bottom rail */}
              <line x1="170" y1="164" x2={includeRo ? 430 : 326} y2="164" stroke="#1e293b" strokeWidth="2" />
              <line x1="278" y1="164" x2="278" y2="188" stroke="#1e293b" strokeWidth="2" />
              <SvgNodeDot x={278} y={164} />
              <circle cx="278" cy="192" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="290" y="196" fill="#102a4c" fontSize="12" fontWeight="700">E</text>

              {/* Dependent current source gm*v_pi */}
              <line x1="326" y1="64" x2="326" y2="94" stroke="#1e293b" strokeWidth="2" />
              <SvgDepCurrentSource cx={326} cy={112} dir="down" label="gm·vπ" labelSide="left" />
              <text x="304" y="130" textAnchor="end" fill="#6366f1" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                (= β·ib)
              </text>
              <line x1="326" y1="130" x2="326" y2="164" stroke="#1e293b" strokeWidth="2" />

              {/* Optional ro */}
              {includeRo && (
                <>
                  <line x1="430" y1="64" x2="430" y2="88" stroke="#047857" strokeWidth="2" />
                  <SvgResistorV x={430} cy={112} label="ro" sublabel={`${roKOhm.toFixed(1)}kΩ`} labelSide="right" color="#047857" />
                  <line x1="430" y1="136" x2="430" y2="164" stroke="#047857" strokeWidth="2" />
                  <SvgNodeDot x={430} y={64} />
                  <SvgNodeDot x={430} y={164} />
                </>
              )}

              {/* Collector rail & terminal */}
              <line x1="326" y1="64" x2="504" y2="64" stroke="#1e293b" strokeWidth="2" />
              <circle cx="508" cy="64" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="520" y="68" fill="#102a4c" fontSize="12" fontWeight="700">C</text>
              <polygon points="484,60 474,64 484,68" fill="#b91c1c" />
              <text x="480" y="54" textAnchor="middle" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">ic</text>
            </svg>
          )}

          {smallModelTab === 't-model' && (
            <svg viewBox="0 0 560 225" className="w-full max-w-2xl h-auto" role="img" aria-label="T-equivalent small-signal BJT model">
              {/* Base terminal on left */}
              <circle cx="88" cy="112" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="76" y="116" textAnchor="end" fill="#102a4c" fontSize="12" fontWeight="700">B</text>
              <line x1="92" y1="112" x2="262" y2="112" stroke="#1e293b" strokeWidth="2.2" />
              <SvgNodeDot x={262} y={112} />
              <polygon points="164,108 174,112 164,116" fill="#0369a1" />
              <text x="168" y="102" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">ib</text>

              {/* Collector branch on top */}
              <line x1="262" y1="24" x2="262" y2="48" stroke="#1e293b" strokeWidth="2" />
              <SvgDepCurrentSource cx={262} cy={66} dir="down" label="α·ie" labelSide="left" />
              <line x1="262" y1="84" x2="262" y2="112" stroke="#1e293b" strokeWidth="2" />
              <circle cx="262" cy="20" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="276" y="24" fill="#102a4c" fontSize="12" fontWeight="700">C</text>

              {/* Emitter branch on bottom with re */}
              <line x1="262" y1="112" x2="262" y2="132" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorV x={262} cy={156} label="re" sublabel={`${reOhm.toFixed(1)} Ω`} labelSide="left" />
              <line x1="262" y1="180" x2="262" y2="202" stroke="#1e293b" strokeWidth="2" />
              <circle cx="262" cy="206" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="276" y="210" fill="#102a4c" fontSize="12" fontWeight="700">E</text>
              <polygon points="258,188 266,188 262,197" fill="#047857" />
              <text x="246" y="196" textAnchor="end" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">ie</text>

              {/* Optional ro in parallel C–E */}
              {includeRo && (
                <>
                  <line x1="262" y1="24" x2="394" y2="24" stroke="#047857" strokeWidth="2" />
                  <line x1="394" y1="24" x2="394" y2="88" stroke="#047857" strokeWidth="2" />
                  <SvgResistorV x={394} cy={112} label="ro" sublabel={`${roKOhm.toFixed(1)}kΩ`} labelSide="right" color="#047857" />
                  <line x1="394" y1="136" x2="394" y2="202" stroke="#047857" strokeWidth="2" />
                  <line x1="262" y1="202" x2="394" y2="202" stroke="#047857" strokeWidth="2" />
                  <SvgNodeDot x={262} y={24} color="#047857" />
                  <SvgNodeDot x={262} y={202} color="#047857" />
                </>
              )}
            </svg>
          )}

          {smallModelTab === 'h-param' && (
            <svg viewBox="0 0 580 210" className="w-full max-w-2xl h-auto" role="img" aria-label="h-parameter small-signal BJT model">
              {/* Input port: Base -> hie -> hre*vce -> Emitter */}
              <circle cx="52" cy="64" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="40" y="68" textAnchor="end" fill="#102a4c" fontSize="12" fontWeight="700">B</text>
              <line x1="56" y1="64" x2="108" y2="64" stroke="#1e293b" strokeWidth="2" />
              <SvgResistorH cx={132} y={64} label="hie" sublabel={`${rPiKOhm.toFixed(2)}kΩ`} />
              <line x1="156" y1="64" x2="208" y2="64" stroke="#1e293b" strokeWidth="2" />

              {/* Reverse feedback voltage source hre*vce */}
              <line x1="208" y1="64" x2="208" y2="94" stroke="#1e293b" strokeWidth="2" />
              <polygon points="208,94 224,112 208,130 192,112" fill="#fff7ed" stroke="#c2410c" strokeWidth="2" />
              <text x="208" y="108" textAnchor="middle" fill="#c2410c" fontSize="10" fontWeight="700">+</text>
              <text x="208" y="124" textAnchor="middle" fill="#c2410c" fontSize="10" fontWeight="700">−</text>
              <text x="184" y="116" textAnchor="end" fill="#c2410c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('hre·vce', 10.5)}
              </text>
              <line x1="208" y1="130" x2="208" y2="164" stroke="#1e293b" strokeWidth="2" />

              {/* Common Emitter rail */}
              <line x1="56" y1="164" x2="520" y2="164" stroke="#1e293b" strokeWidth="2" />
              <SvgNodeDot x={294} y={164} />
              <line x1="294" y1="164" x2="294" y2="188" stroke="#1e293b" strokeWidth="2" />
              <circle cx="294" cy="192" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="306" y="196" fill="#102a4c" fontSize="12" fontWeight="700">E (Common)</text>

              {/* Output port: hfe*ib || 1/hoe */}
              <line x1="348" y1="64" x2="520" y2="64" stroke="#1e293b" strokeWidth="2" />
              <line x1="348" y1="64" x2="348" y2="94" stroke="#1e293b" strokeWidth="2" />
              <SvgDepCurrentSource cx={348} cy={112} dir="down" label="hfe·ib" labelSide="left" />
              <line x1="348" y1="130" x2="348" y2="164" stroke="#1e293b" strokeWidth="2" />

              {includeRo && (
                <>
                  <line x1="448" y1="64" x2="448" y2="88" stroke="#047857" strokeWidth="2" />
                  <SvgResistorV x={448} cy={112} label="1/hoe" sublabel={`${roKOhm.toFixed(1)}kΩ`} labelSide="right" color="#047857" />
                  <line x1="448" y1="136" x2="448" y2="164" stroke="#047857" strokeWidth="2" />
                  <SvgNodeDot x={448} y={64} />
                  <SvgNodeDot x={448} y={164} />
                </>
              )}

              <circle cx="524" cy="64" r="4" fill="#ffffff" stroke="#102a4c" strokeWidth="2" />
              <text x="536" y="68" fill="#102a4c" fontSize="12" fontWeight="700">C</text>
            </svg>
          )}
        </FigureBox>

        <SolvedExampleBox
          title="Converting DC Q-Point into Small-Signal Model Parameters"
          given="ICQ = 1.3 mA, β = 100, VA = 100 V, VT = 26 mV"
          steps={[
            { label: 'Transconductance (gm)', expr: 'gm = ICQ / VT = 1.3 mA / 26 mV = 50.0 mS' },
            { label: 'Input Resistance (rπ = hie)', expr: 'rπ = β / gm = 100 / 50 mS = 2.00 kΩ' },
            { label: 'Emitter T-Resistance (re)', expr: 're = α / gm = (100/101) / 50 mS = 19.8 Ω' },
            { label: 'Output Resistance (ro = 1/hoe)', expr: 'ro = VA / ICQ = 100 V / 1.3 mA = 76.9 kΩ   (hoe = 13.0 µS)' },
          ]}
          result="gm = 50.0 mS,  rπ = hie = 2.00 kΩ,  re = 19.8 Ω,  ro = 76.9 kΩ"
        />
      </SubtopicCard>

      {/* 5.4 Large-Signal vs Small-Signal Comparison */}
      <SubtopicCard
        code="5.4"
        title="Comparison of Large-Signal and Small-Signal Models"
        summary="Every electronic circuit analysis problem uses large-signal and small-signal models in sequence: large-signal modeling finds the DC Q-point on the nonlinear characteristic, and small-signal modeling linearizes the device along the tangent line at Q."
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-5">
            <FigureBox
              figureNumber="Fig. 5.4"
              title="Large-Signal Nonlinear Curve vs. Small-Signal Tangent"
              badge="Slope = gm"
              caption="Around the DC Q-point (VBEQ, ICQ), a tiny AC excursion Δvbe < 10 mV stays on the straight tangent line of slope gm = dIC/dVBE = ICQ/VT."
            >
              <svg viewBox="0 0 360 235" className="w-full h-auto" role="img" aria-label="Large-signal curve versus small-signal tangent line">
                <line x1="46" y1="202" x2="338" y2="202" stroke="#334155" strokeWidth="2" />
                <line x1="46" y1="202" x2="46" y2="20" stroke="#334155" strokeWidth="2" />
                <text x="338" y="220" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('vBE (Input)', 11)}
                </text>
                <text x="54" y="26" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('iC (Output)', 11)}
                </text>

                {/* Nonlinear exponential curve */}
                <path d="M 50 200 C 128 200, 178 194, 214 148 C 248 106, 272 68, 290 28" fill="none" stroke="#0369a1" strokeWidth="2.8" />
                {/* Linear zone circle */}
                <circle cx="232" cy="122" r="32" fill="#eef2ff" fillOpacity="0.7" stroke="#4338ca" strokeWidth="1.5" strokeDasharray="4 3" />
                {/* Tangent line */}
                <line x1="196" y1="170" x2="268" y2="74" stroke="#4338ca" strokeWidth="2.5" />
                {/* Q-point projections */}
                <line x1="232" y1="122" x2="232" y2="202" stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="3 3" />
                <line x1="46" y1="122" x2="232" y2="122" stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="3 3" />
                <circle cx="232" cy="122" r="5" fill="#4338ca" stroke="#ffffff" strokeWidth="1.8" />

                <text x="232" y="216" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('VBEQ', 10)}</text>
                <text x="40" y="126" textAnchor="end" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('ICQ', 10)}</text>
                <text x="120" y="72" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Large-Signal Curve</text>
                <text x="272" y="124" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Q-Point</text>
                <text x="272" y="138" fill="#4338ca" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">Tangent = {renderSvgNotation('gm', 9.5)}</text>
              </svg>
            </FigureBox>
          </div>

          <div className="lg:col-span-7 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th className="px-3.5 py-2.5 font-semibold">Aspect</th>
                  <th className="px-3.5 py-2.5 font-semibold text-[#102a4c]">Large-Signal Models</th>
                  <th className="px-3.5 py-2.5 font-semibold text-indigo-900">Small-Signal Models</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-3.5 py-2.5 font-semibold text-slate-800">Examples</td>
                  <td className="px-3.5 py-2.5 text-slate-700">Ebers–Moll, Piecewise-Linear, DC Active/Cutoff/Sat</td>
                  <td className="px-3.5 py-2.5 text-slate-700">Hybrid-π, T-Model, h-Parameter</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2.5 font-semibold text-slate-800">Signal Amplitude</td>
                  <td className="px-3.5 py-2.5 text-slate-700">Full DC levels and large voltage swings (volts)</td>
                  <td className="px-3.5 py-2.5 text-slate-700">Small AC variations around Q (<MathFormula formula="vbe < 5–10 mV" />)</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2.5 font-semibold text-slate-800">Mathematical Form</td>
                  <td className="px-3.5 py-2.5 text-slate-700">Nonlinear exponential or piecewise-linear equations</td>
                  <td className="px-3.5 py-2.5 text-slate-700">Linear circuit elements (<MathFormula formula="rπ, re, ro, gm" />)</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2.5 font-semibold text-slate-800">Operating Regions</td>
                  <td className="px-3.5 py-2.5 text-slate-700">Valid across Cutoff, Active, and Saturation</td>
                  <td className="px-3.5 py-2.5 text-slate-700">Strictly inside Forward-Active region near Q</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2.5 font-semibold text-slate-800">Primary ECA Use</td>
                  <td className="px-3.5 py-2.5 text-slate-700">DC biasing, Q-point verification, power/switching stages</td>
                  <td className="px-3.5 py-2.5 text-slate-700">Midband <MathFormula formula="Av, Ri, Ro" />, feedback &amp; frequency response</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <ObservationsBox
          items={[
            'The Hybrid-π, T-equivalent, and h-parameter models are mathematically identical at midband—choose the one that makes circuit algebra cleanest for the topology at hand.',
            'Because gm = ICQ / VT, every small-signal AC parameter depends directly on first completing an accurate DC bias analysis.',
          ]}
        />
      </SubtopicCard>
    </div>
  );
};
