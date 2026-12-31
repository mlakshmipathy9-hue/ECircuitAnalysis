import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Cpu,
  Layers,
  SlidersHorizontal,
} from 'lucide-react';
import { MathFormula, renderSvgNotation } from './MathFormula';
import { DerivationBoard, Eq, EqBox, Frac, KatexExpr } from './DerivationBoard';

interface Topic21LowFreqCsCeProps {
  onAskTutor: (prompt: string) => void;
}

type AmpDeviceMode = 'cs' | 'ce';
type SctcPoleTab = 'cc1' | 'cc2' | 'bypass' | 'total' | 'lab';
const SCTC_STEPS: Exclude<SctcPoleTab, 'lab'>[] = ['cc1', 'cc2', 'bypass', 'total'];

/* ============================================================================
 * 1. FULL LOW-FREQUENCY SCHEMATIC (CS MOSFET OR CE BJT)
 * ==========================================================================*/
const LowFreqFullCircuitSvg: React.FC<{ mode: AmpDeviceMode }> = ({ mode }) => {
  const isCs = mode === 'cs';
  const biasLabel = isCs ? 'RG' : 'R1 ∥ R2';
  const drainColLabel = isCs ? 'RD' : 'RC';
  const srcEmResLabel = isCs ? 'RS' : 'RE';
  const bypassCapLabel = isCs ? 'CS' : 'CE';
  const devLabel = isCs ? 'M1 (CS)' : 'Q1 (CE)';
  const supplyLabel = isCs ? '+VDD' : '+VCC';

  return (
    <svg
      viewBox="0 0 780 282"
      className="w-full h-auto block"
      role="img"
      aria-label={`Low-frequency ${isCs ? 'Common-Source MOSFET' : 'Common-Emitter BJT'} amplifier highlighting coupling capacitors CC1, CC2 and bypass capacitor ${bypassCapLabel}`}
    >
      {/* +VDD / +VCC Rail */}
      <line x1="210" y1="26" x2="540" y2="26" stroke="#b91c1c" strokeWidth="2.4" />
      <text x="550" y="30" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(supplyLabel, 12)}
      </text>

      {/* Bottom GND Rail */}
      <line x1="26" y1="254" x2="740" y2="254" stroke="#334155" strokeWidth="2.4" />
      <text x="746" y="258" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        GND
      </text>

      {/* Source vs + Rsig + CC1 */}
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
      <line x1="138" y1="112" x2="176" y2="112" stroke="#4f46e5" strokeWidth="2" />

      {/* CC1 highlighted */}
      <rect x="166" y="84" width="38" height="54" rx="7" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="178" y1="95" x2="178" y2="129" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="190" y1="95" x2="190" y2="129" stroke="#0284c7" strokeWidth="3.2" />
      <text x="185" y="76" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('CC1', 12)}
      </text>
      <line x1="190" y1="112" x2="262" y2="112" stroke="#4f46e5" strokeWidth="2" />

      {/* Bias Network RG or R1||R2 */}
      {isCs ? (
        <>
          <circle cx="262" cy="112" r="3.6" fill="#0f172a" />
          <line x1="262" y1="112" x2="262" y2="152" stroke="#1e293b" strokeWidth="1.8" />
          <rect x="252" y="152" width="20" height="44" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <line x1="262" y1="196" x2="262" y2="254" stroke="#1e293b" strokeWidth="1.8" />
          <text x="244" y="178" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation(biasLabel, 11.5)}
          </text>
        </>
      ) : (
        <>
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
        </>
      )}

      {/* Transistor M1 or Q1 + RD/RC */}
      <line x1="262" y1="112" x2="352" y2="112" stroke="#1e293b" strokeWidth="2" />
      <line x1="392" y1="26" x2="392" y2="48" stroke="#1e293b" strokeWidth="2" />
      <rect x="382" y="48" width="20" height="40" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
      <text x="410" y="72" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(drainColLabel, 11.5)}
      </text>
      <line x1="392" y1="88" x2="392" y2="108" stroke="#1e293b" strokeWidth="2" />

      <circle cx="372" cy="124" r="24" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
      {isCs ? (
        <>
          {/* MOSFET symbol */}
          <line x1="358" y1="112" x2="358" y2="136" stroke="#0f172a" strokeWidth="2.4" />
          <line x1="364" y1="109" x2="364" y2="139" stroke="#0f172a" strokeWidth="2.4" strokeDasharray="6 3" />
          <line x1="348" y1="112" x2="358" y2="112" stroke="#1e293b" strokeWidth="2" />
          <line x1="364" y1="112" x2="392" y2="112" stroke="#1e293b" strokeWidth="2" />
          <line x1="364" y1="136" x2="392" y2="136" stroke="#1e293b" strokeWidth="2" />
          <polygon points="376,132 376,140 368,136" fill="#0f172a" />
        </>
      ) : (
        <>
          {/* BJT symbol */}
          <line x1="362" y1="109" x2="362" y2="139" stroke="#0f172a" strokeWidth="2.8" />
          <line x1="348" y1="112" x2="362" y2="118" stroke="#1e293b" strokeWidth="2" />
          <line x1="362" y1="116" x2="392" y2="104" stroke="#1e293b" strokeWidth="2" />
          <line x1="362" y1="132" x2="392" y2="144" stroke="#1e293b" strokeWidth="2" />
          <polygon points="384,137 391,144 381,144" fill="#0f172a" />
        </>
      )}
      <text x="342" y="98" textAnchor="end" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {devLabel}
      </text>

      {/* RS || CS or RE || CE */}
      <line x1="392" y1="144" x2="392" y2="178" stroke="#1e293b" strokeWidth="1.8" />
      <rect x="382" y="178" width="20" height="40" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
      <line x1="392" y1="218" x2="392" y2="254" stroke="#1e293b" strokeWidth="1.8" />
      <text x="374" y="202" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(srcEmResLabel, 11.5)}
      </text>

      {/* Bypass cap highlighted */}
      <rect x="434" y="168" width="64" height="66" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="392" y1="160" x2="454" y2="160" stroke="#d97706" strokeWidth="2" />
      <line x1="454" y1="160" x2="454" y2="195" stroke="#d97706" strokeWidth="2" />
      <line x1="440" y1="195" x2="468" y2="195" stroke="#d97706" strokeWidth="3.2" />
      <line x1="440" y1="207" x2="468" y2="207" stroke="#d97706" strokeWidth="3.2" />
      <line x1="454" y1="207" x2="454" y2="254" stroke="#d97706" strokeWidth="2" />
      <text x="476" y="205" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(bypassCapLabel, 12)}
      </text>

      {/* Output CC2 -> RL -> vo */}
      <circle cx="392" cy="96" r="3.6" fill="#059669" />
      <line x1="392" y1="96" x2="546" y2="96" stroke="#059669" strokeWidth="2.2" />

      <rect x="536" y="68" width="38" height="54" rx="7" fill="#d1fae5" stroke="#059669" strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="548" y1="79" x2="548" y2="113" stroke="#059669" strokeWidth="3.2" />
      <line x1="560" y1="79" x2="560" y2="113" stroke="#059669" strokeWidth="3.2" />
      <text x="555" y="60" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('CC2', 12)}
      </text>

      <line x1="560" y1="96" x2="690" y2="96" stroke="#059669" strokeWidth="2.2" />
      <circle cx="640" cy="96" r="3.6" fill="#059669" />
      <line x1="640" y1="96" x2="640" y2="152" stroke="#059669" strokeWidth="2" />
      <rect x="630" y="152" width="20" height="44" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
      <line x1="640" y1="196" x2="640" y2="254" stroke="#059669" strokeWidth="2" />
      <text x="658" y="178" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RL', 11.5)}
      </text>

      <circle cx="690" cy="96" r="4.5" fill="#059669" />
      <text x="702" y="100" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 13)}
      </text>
    </svg>
  );
};

/* ============================================================================
 * 2. SCTC THÉVENIN EQUIVALENT SVGs FOR EACH POLE
 * ==========================================================================*/
const SctcTheveninPoleSvg: React.FC<{ mode: AmpDeviceMode; tab: SctcPoleTab }> = ({
  mode,
  tab,
}) => {
  const isCs = mode === 'cs';

  if (tab === 'cc1') {
    const riLabel = isCs ? 'RG' : '(R1 ∥ R2) ∥ rπ';
    return (
      <svg
        viewBox="0 0 740 205"
        className="w-full h-auto block"
        role="img"
        aria-label="SCTC Thévenin circuit seen by input coupling capacitor CC1"
      >
        <line x1="30" y1="176" x2="710" y2="176" stroke="#1e293b" strokeWidth="2.4" />
        <text x="370" y="196" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC GROUND (vs = 0, {isCs ? 'CS' : 'CE'} &amp; CC2 SHORTED)
        </text>

        {/* Left Loop: GND -> Rsig -> CC1 */}
        <line x1="120" y1="176" x2="120" y2="82" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="120" y1="82" x2="175" y2="82" stroke="#1e293b" strokeWidth="2.2" />
        <rect x="175" y="70" width="70" height="24" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
        <text x="210" y="59" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Rsig', 12)}
        </text>
        <line x1="245" y1="82" x2="318" y2="82" stroke="#0284c7" strokeWidth="2.4" />

        {/* CC1 Port */}
        <rect x="308" y="42" width="64" height="72" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="5 3" />
        <line x1="332" y1="62" x2="332" y2="102" stroke="#0284c7" strokeWidth="3.4" />
        <line x1="346" y1="62" x2="346" y2="102" stroke="#0284c7" strokeWidth="3.4" />
        <text x="340" y="34" textAnchor="middle" fill="#0369a1" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1', 12.5)}
        </text>

        <line x1="346" y1="82" x2="462" y2="82" stroke="#4f46e5" strokeWidth="2.4" />
        {/* Amplifier Input Resistance */}
        <line x1="462" y1="82" x2="462" y2="104" stroke="#4f46e5" strokeWidth="2.2" />
        <rect x="442" y="104" width="40" height="48" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
        <line x1="462" y1="152" x2="462" y2="176" stroke="#4f46e5" strokeWidth="2.2" />
        <text x="492" y="132" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation(riLabel, 12)}
        </text>

        <text x="615" y="92" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation(isCs ? 'RTh1 = Rsig + RG' : 'RTh1 = Rsig + (RB ∥ rπ)', 12)}
        </text>
      </svg>
    );
  }

  if (tab === 'cc2') {
    const routLabel = isCs ? 'RD ∥ ro' : 'RC ∥ ro';
    return (
      <svg
        viewBox="0 0 740 205"
        className="w-full h-auto block"
        role="img"
        aria-label="SCTC Thévenin circuit seen by output coupling capacitor CC2"
      >
        <line x1="30" y1="176" x2="710" y2="176" stroke="#1e293b" strokeWidth="2.4" />
        <text x="370" y="196" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC GROUND (vs = 0 ⇒ gm·v = 0 OPEN; CC1 &amp; {isCs ? 'CS' : 'CE'} SHORTED)
        </text>

        {/* Left: Ro = RD||ro or RC||ro */}
        <line x1="180" y1="176" x2="180" y2="146" stroke="#1e293b" strokeWidth="2.2" />
        <rect x="160" y="98" width="40" height="48" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="180" y1="98" x2="180" y2="82" stroke="#1e293b" strokeWidth="2.2" />
        <text x="150" y="126" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation(routLabel, 12)}
        </text>

        <line x1="180" y1="82" x2="318" y2="82" stroke="#059669" strokeWidth="2.4" />
        <rect x="308" y="42" width="64" height="72" rx="8" fill="#d1fae5" stroke="#059669" strokeWidth="1.6" strokeDasharray="5 3" />
        <line x1="332" y1="62" x2="332" y2="102" stroke="#059669" strokeWidth="3.4" />
        <line x1="346" y1="62" x2="346" y2="102" stroke="#059669" strokeWidth="3.4" />
        <text x="340" y="34" textAnchor="middle" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2', 12.5)}
        </text>

        <line x1="346" y1="82" x2="462" y2="82" stroke="#059669" strokeWidth="2.4" />
        <line x1="462" y1="82" x2="462" y2="104" stroke="#059669" strokeWidth="2.2" />
        <rect x="442" y="104" width="40" height="48" rx="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
        <line x1="462" y1="152" x2="462" y2="176" stroke="#059669" strokeWidth="2.2" />
        <text x="492" y="132" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 12)}
        </text>

        <text x="615" y="92" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation(isCs ? 'RTh2 = (RD ∥ ro) + RL' : 'RTh2 = (RC ∥ ro) + RL', 12)}
        </text>
      </svg>
    );
  }

  // bypass or total
  const resName = isCs ? 'RS' : 'RE';
  const capName = isCs ? 'CS' : 'CE';
  const upLook = isCs ? '1 / gm' : 're + (Rsig ∥ RB)/(β + 1)';
  return (
    <svg
      viewBox="0 0 740 205"
      className="w-full h-auto block"
      role="img"
      aria-label={`SCTC Thévenin circuit seen by bypass capacitor ${capName}`}
    >
      <line x1="30" y1="176" x2="710" y2="176" stroke="#1e293b" strokeWidth="2.4" />
      <text x="370" y="196" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        AC GROUND (vs = 0, CC1 &amp; CC2 SHORTED)
      </text>

      {/* Looking into Source / Emitter */}
      <line x1="170" y1="176" x2="170" y2="146" stroke="#4f46e5" strokeWidth="2.2" />
      <rect x="148" y="98" width="44" height="48" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
      <line x1="170" y1="98" x2="170" y2="74" stroke="#4f46e5" strokeWidth="2.2" />
      <text x="170" y="54" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(upLook, 11.5)}
      </text>

      {/* Parallel RS or RE */}
      <line x1="170" y1="74" x2="340" y2="74" stroke="#d97706" strokeWidth="2.4" />
      <line x1="275" y1="74" x2="275" y2="98" stroke="#1e293b" strokeWidth="2.2" />
      <rect x="255" y="98" width="40" height="48" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
      <line x1="275" y1="146" x2="275" y2="176" stroke="#1e293b" strokeWidth="2.2" />
      <text x="245" y="126" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(resName, 12)}
      </text>

      {/* Bypass Capacitor */}
      <line x1="340" y1="74" x2="430" y2="74" stroke="#d97706" strokeWidth="2.4" />
      <rect x="400" y="92" width="60" height="58" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" strokeDasharray="5 3" />
      <line x1="430" y1="74" x2="430" y2="114" stroke="#d97706" strokeWidth="2.4" />
      <line x1="412" y1="114" x2="448" y2="114" stroke="#d97706" strokeWidth="3.4" />
      <line x1="412" y1="126" x2="448" y2="126" stroke="#d97706" strokeWidth="3.4" />
      <line x1="430" y1="126" x2="430" y2="176" stroke="#d97706" strokeWidth="2.4" />
      <text x="472" y="126" fill="#b45309" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(capName, 12.5)}
      </text>

      <text x="605" y="114" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation(isCs ? 'RTh3 = RS ∥ (1/gm)' : 'RTh3 = RE ∥ [re + R\'B/(β+1)]', 11.5)}
      </text>
    </svg>
  );
};

export const Topic21LowFreqCsCe: React.FC<Topic21LowFreqCsCeProps> = ({
  onAskTutor,
}) => {
  const [deviceMode, setDeviceMode] = useState<AmpDeviceMode>('cs');
  const [sctcTab, setSctcTab] = useState<SctcPoleTab>('cc1');

  // Interactive Low-Frequency Lab State
  const [labMode, setLabMode] = useState<AmpDeviceMode>('cs');
  const [cc1Uf, setCc1Uf] = useState<number>(1.0);
  const [cc2Uf, setCc2Uf] = useState<number>(2.2);
  const [cBypassUf, setCBypassUf] = useState<number>(47);
  const [rSigKohm, setRSigKohm] = useState<number>(10);
  const [rBiasKohm, setRBiasKohm] = useState<number>(100); // RG (CS) or RB = R1||R2 (CE)
  const [rLoadKohm, setRLoadKohm] = useState<number>(10);
  const [rDrainColKohm, setRDrainColKohm] = useState<number>(4.7);
  const [rDegKohm, setRDegKohm] = useState<number>(1.0); // RS or RE

  const labCalc = useMemo(() => {
    const cc1 = cc1Uf * 1e-6;
    const cc2 = cc2Uf * 1e-6;
    const cb = cBypassUf * 1e-6;
    const rSig = rSigKohm * 1e3;
    const rBias = rBiasKohm * 1e3;
    const rL = rLoadKohm * 1e3;
    const rDC = rDrainColKohm * 1e3;
    const rDeg = rDegKohm * 1e3;

    // Representative device small-signal parameters
    const isCs = labMode === 'cs';
    const gm = isCs ? 4e-3 : 40e-3; // 4 mA/V (MOSFET) or 40 mA/V (BJT IC≈1 mA)
    const beta = 100;
    const rPi = beta / gm; // 2.5 kOhm for BJT

    const rInAmp = isCs ? rBias : (rBias * rPi) / (rBias + rPi);
    const rTh1 = rSig + rInAmp;
    const fP1 = 1 / (2 * Math.PI * rTh1 * cc1);

    const rTh2 = rDC + rL;
    const fP2 = 1 / (2 * Math.PI * rTh2 * cc2);

    const rBPrime = (rSig * rBias) / (rSig + rBias);
    const rUpSourceEmitter = isCs
      ? 1 / gm
      : 1 / gm + rBPrime / (beta + 1);
    const rTh3 = (rDeg * rUpSourceEmitter) / (rDeg + rUpSourceEmitter);
    const fP3 = 1 / (2 * Math.PI * rTh3 * cb);
    const fZ = 1 / (2 * Math.PI * rDeg * cb);

    // SCTC estimate & exact -3 dB frequency via bisection
    const fLSctc = fP1 + fP2 + fP3;
    const magSq = (f: number) => {
      const h1 = (f * f) / (f * f + fP1 * fP1);
      const h2 = (f * f) / (f * f + fP2 * fP2);
      const h3 = (f * f + fZ * fZ) / (f * f + fP3 * fP3);
      return h1 * h2 * h3;
    };

    let lo = 0.05;
    let hi = 50000;
    for (let i = 0; i < 48; i++) {
      const mid = Math.sqrt(lo * hi);
      if (magSq(mid) < 0.5) lo = mid;
      else hi = mid;
    }
    const fLExact = Math.sqrt(lo * hi);

    const poles = [
      { name: 'CC1 (Input)', f: fP1 },
      { name: 'CC2 (Output)', f: fP2 },
      { name: isCs ? 'CS (Bypass)' : 'CE (Bypass)', f: fP3 },
    ];
    const dominant = poles.reduce((a, b) => (b.f > a.f ? b : a), poles[0]);

    // Bode magnitude path from 0.1 Hz (log=-1) to 10 kHz (log=4), 0 dB down to -40 dB
    const x0 = 54;
    const w = 524;
    const yTop = 26;
    const yBot = 178;
    const dbToY = (db: number) => {
      const clamped = Math.max(-40, Math.min(0, db));
      return yTop + (-clamped / 40) * (yBot - yTop);
    };
    const freqToX = (hz: number) =>
      Math.max(x0 + 3, Math.min(x0 + w - 3, x0 + ((Math.log10(Math.max(0.1, hz)) + 1) / 5) * w));

    const pts: string[] = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const f = Math.pow(10, -1 + frac * 5);
      const db = 10 * Math.log10(Math.max(magSq(f), 1e-6));
      pts.push(`${i === 0 ? 'M' : 'L'} ${(x0 + frac * w).toFixed(1)} ${dbToY(db).toFixed(1)}`);
    }

    return {
      rTh1,
      rTh2,
      rTh3,
      fP1,
      fP2,
      fP3,
      fZ,
      fLSctc,
      fLExact,
      dominant,
      bodePath: pts.join(' '),
      minus3Y: dbToY(-3),
      fLX: freqToX(fLExact),
      fP1X: freqToX(fP1),
      fP2X: freqToX(fP2),
      fP3X: freqToX(fP3),
    };
  }, [labMode, cc1Uf, cc2Uf, cBypassUf, rSigKohm, rBiasKohm, rLoadKohm, rDrainColKohm, rDegKohm]);

  const fmtHz = (hz: number) =>
    hz >= 1000 ? `${(hz / 1000).toFixed(2)} kHz` : `${hz.toFixed(1)} Hz`;

  const fmtOhm = (ohm: number) =>
    ohm >= 1000 ? `${(ohm / 1000).toFixed(2)} kΩ` : `${ohm.toFixed(0)} Ω`;

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HERO HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
            2.1 Low-Frequency Response of the CS and CE Amplifiers
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            How external coupling (<MathFormula formula="CC1, CC2" />) and source/emitter bypass (<MathFormula formula="CS, CE" />) capacitors introduce high-pass poles below midband, and how the <strong>Short-Circuit Time-Constant (SCTC)</strong> method determines the lower cutoff frequency <MathFormula formula="fL" />.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Explain the Short-Circuit Time-Constant (SCTC) method for finding the lower cutoff frequency fL in both Common-Source MOSFET and Common-Emitter BJT amplifiers, and show why the bypass capacitor CS/CE usually dominates fL.'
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
          <strong className="text-[#102a4c]">Physical principle:</strong> External coupling capacitors (<KatexExpr latex="C_{C1}, C_{C2}" className="text-[12.5px]" />) isolate DC bias from the signal source and load, while the bypass capacitor (<KatexExpr latex="C_S" className="text-[12.5px]" /> or <KatexExpr latex="C_E" className="text-[12.5px]" />) shorts the degeneration resistor at midband to maximize gain. As signal frequency falls, capacitive reactance <KatexExpr latex="X_C = \frac{1}{2\pi f C}" className="text-[12.5px]" /> increases, attenuating the signal and reducing feedback cancellation—creating the low-frequency rolloff below <KatexExpr latex="f_L" className="text-[12.5px]" />.
        </p>
        <p className="text-xs text-slate-600">
          <strong className="text-[#102a4c]">Symbols:</strong>{' '}
          <KatexExpr latex="R_{\mathrm{sig}}" className="text-[12px]" /> (source resistance),{' '}
          <KatexExpr latex="R_G, R_B" className="text-[12px]" /> (gate / equivalent base bias resistance, <KatexExpr latex="R_B = R_1 \parallel R_2" className="text-[12px]" />),{' '}
          <KatexExpr latex="R_D, R_C" className="text-[12px]" /> (drain / collector resistor),{' '}
          <KatexExpr latex="R_S, R_E" className="text-[12px]" /> (source / emitter bias resistor),{' '}
          <KatexExpr latex="R_L" className="text-[12px]" /> (load resistor),{' '}
          <KatexExpr latex="r_o" className="text-[12px]" /> (output resistance),{' '}
          <KatexExpr latex="r_\pi, r_e" className="text-[12px]" /> (BJT base and emitter resistances),{' '}
          <KatexExpr latex="g_m" className="text-[12px]" /> (transconductance),{' '}
          <KatexExpr latex="f_{P1}, f_{P2}, f_{P3}" className="text-[12px]" /> (individual capacitor poles), and{' '}
          <KatexExpr latex="f_L" className="text-[12px]" /> (overall −3 dB lower cutoff frequency).
        </p>
      </div>

      {/* ==================== SECTION 1: CS VS CE LOW-FREQUENCY SCHEMATIC ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              1. External Capacitors That Limit Low-Frequency Gain
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Switch between Common-Source (MOSFET) and Common-Emitter (BJT) stages to compare the three high-pass capacitor networks.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-white border border-slate-300 rounded-lg"
            role="tablist"
            aria-label="Select amplifier topology"
          >
            <button
              type="button"
              role="tab"
              aria-selected={deviceMode === 'cs'}
              onClick={() => setDeviceMode('cs')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                deviceMode === 'cs'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Common-Source (MOSFET)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={deviceMode === 'ce'}
              onClick={() => setDeviceMode('ce')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                deviceMode === 'ce'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Common-Emitter (BJT)
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <LowFreqFullCircuitSvg mode={deviceMode} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
            <div className="space-y-1.5 lg:pr-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                INPUT COUPLING (<MathFormula formula="CC1" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Blocks DC between <MathFormula formula="vs" /> and the {deviceMode === 'cs' ? 'gate' : 'base'}. At low frequencies, <MathFormula formula="XC1 = 1/(2πfCC1)" /> grows large and forms a high-pass divider with <MathFormula formula={deviceMode === 'cs' ? 'Rsig + RG' : 'Rsig + (RB ∥ rπ)'} />.
              </p>
            </div>

            <div className="space-y-1.5 lg:px-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-600" />
                OUTPUT COUPLING (<MathFormula formula="CC2" />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Blocks DC from reaching <MathFormula formula="RL" />. Below its pole <MathFormula formula="fP2" />, <MathFormula formula="CC2" /> drops AC signal across <MathFormula formula={deviceMode === 'cs' ? '(RD ∥ ro) + RL' : '(RC ∥ ro) + RL'} />.
              </p>
            </div>

            <div className="space-y-1.5 lg:pl-5">
              <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                BYPASS CAPACITOR (<MathFormula formula={deviceMode === 'cs' ? 'CS' : 'CE'} />)
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Shorts <MathFormula formula={deviceMode === 'cs' ? 'RS' : 'RE'} /> at midband, but opens below <MathFormula formula="fP3" />—reintroducing negative degeneration feedback and usually creating the <strong>dominant pole</strong>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: SCTC DERIVATIONS & THÉVENIN CIRCUITS ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Short-Circuit Time-Constant (SCTC) Pole &amp; Zero Derivations
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Find each capacitor’s pole by setting <MathFormula formula="vs = 0" /> and replacing all other large coupling/bypass capacitors with short circuits (<MathFormula formula="XC ≈ 0" />), or switch to the{' '}
            <strong className="font-semibold text-slate-800">Laboratory Exercise</strong> tab.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                {sctcTab === 'lab' ? (
                  <>
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    LABORATORY EXERCISE · LOW-FREQUENCY POLES &amp; BODE RESPONSE
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {SCTC_STEPS.indexOf(sctcTab) + 1} OF 4 · {sctcTab === 'cc1' ? 'INPUT POLE (CC1)' : sctcTab === 'cc2' ? 'OUTPUT POLE (CC2)' : sctcTab === 'bypass' ? `BYPASS POLE (${deviceMode === 'cs' ? 'CS' : 'CE'})` : 'OVERALL fL FORMULA'}
                  </>
                )}
              </div>
              {sctcTab !== 'lab' && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = SCTC_STEPS.indexOf(sctcTab);
                    setSctcTab(SCTC_STEPS[(idx + 1) % SCTC_STEPS.length]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {sctcTab === 'total' ? 'Replay 1 → 4' : `Next Step (${SCTC_STEPS.indexOf(sctcTab) + 2}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 5-Tab Switcher (4 Pole Derivations + Laboratory Exercise) */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="SCTC pole derivations or open Laboratory Exercise"
            >
              {[
                { id: 'cc1' as Exclude<SctcPoleTab, 'lab'>, label: '1. Input Pole (CC1)' },
                { id: 'cc2' as Exclude<SctcPoleTab, 'lab'>, label: '2. Output Pole (CC2)' },
                {
                  id: 'bypass' as Exclude<SctcPoleTab, 'lab'>,
                  label: `3. Bypass Pole (${deviceMode === 'cs' ? 'CS' : 'CE'})`,
                },
                { id: 'total' as Exclude<SctcPoleTab, 'lab'>, label: '4. Overall fL Formula' },
              ].map((tab) => {
                const active = sctcTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSctcTab(tab.id)}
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
                aria-selected={sctcTab === 'lab'}
                onClick={() => setSctcTab('lab')}
                className={`col-span-2 sm:col-span-1 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center inline-flex items-center justify-center gap-1.5 ${
                  sctcTab === 'lab'
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                Laboratory Exercise
              </button>
            </div>

            {sctcTab !== 'total' && sctcTab !== 'lab' && (
              <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                <div className="max-w-5xl mx-auto">
                  <SctcTheveninPoleSvg mode={deviceMode} tab={sctcTab} />
                </div>
              </div>
            )}

            {sctcTab === 'cc1' && (
              <DerivationBoard
                heading={`Input Coupling Pole fP1 (${deviceMode === 'cs' ? 'Common-Source' : 'Common-Emitter'})`}
                subtitle="Objective: Determine the high-pass pole frequency created by CC1 while CC2 and the bypass capacitor are AC-shorted (midband assumption)."
                steps={[
                  {
                    label: 'Identify the amplifier input resistance Ri looking into the gate or base',
                    equation: (
                      <KatexExpr
                        latex={
                          deviceMode === 'cs'
                            ? 'R_i = R_G'
                            : 'R_i = R_B \\parallel r_\\pi \\quad (R_B = R_1 \\parallel R_2)'
                        }
                        className="text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: deviceMode === 'cs' ? 'Insulated MOSFET gate' : 'AC-grounded emitter',
                    supportNote:
                      deviceMode === 'cs'
                        ? 'Because the MOSFET gate draws zero low-frequency current (ig = 0), the source branch does not affect Ri.'
                        : 'With CE treated as an AC short, the emitter connects to ground, placing rπ directly in parallel with RB.',
                  },
                  {
                    label: 'Zero the independent source (vs = 0) and apply Thévenin resistance across CC1',
                    equation: (
                      <KatexExpr
                        latex={
                          deviceMode === 'cs'
                            ? 'R_{\\mathrm{Th}1} = R_{\\mathrm{sig}} + R_i = R_{\\mathrm{sig}} + R_G'
                            : 'R_{\\mathrm{Th}1} = R_{\\mathrm{sig}} + R_i = R_{\\mathrm{sig}} + (R_B \\parallel r_\\pi)'
                        }
                        className="text-[14.5px] sm:text-[15.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Series RC high-pass loop',
                    supportNote: 'Looking across CC1 terminals, Rsig connects to ground on the source side and Ri connects to ground on the amplifier side, placing them in series.',
                  },
                  {
                    label: 'Write the input voltage-divider transfer ratio in the s-domain',
                    equation: (
                      <KatexExpr
                        latex="\frac{V_i(s)}{V_s(s)} = \frac{R_i}{R_{\mathrm{sig}} + R_i + \frac{1}{sC_{C1}}} = \frac{R_i}{R_{\mathrm{sig}} + R_i}\cdot\frac{s}{s + \frac{1}{R_{\mathrm{Th}1}C_{C1}}}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'First-order high-pass factor',
                    supportNote: 'The factor s/(s + ωP1) introduces a zero at DC (s = 0) and a real pole at ωP1 = 1/(RTh1·CC1).',
                  },
                  {
                    label: 'Convert angular pole frequency ωP1 to Hertz (fP1 = ωP1 / 2π)',
                    equation: (
                      <KatexExpr
                        latex="f_{P1} = \frac{\omega_{P1}}{2\pi} = \frac{1}{2\pi R_{\mathrm{Th}1} C_{C1}}"
                        className="text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: '−3 dB condition',
                    supportNote: 'At f = fP1, capacitive reactance XC1 equals RTh1, dropping the input-stage voltage gain by 3 dB (to 0.707 of midband).',
                  },
                ]}
                finalLabel="Final Input Coupling Pole Frequency"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex={
                        deviceMode === 'cs'
                          ? 'f_{P1} = \\frac{1}{2\\pi\\,(R_{\\mathrm{sig}} + R_G)\\,C_{C1}}'
                          : 'f_{P1} = \\frac{1}{2\\pi\\,[R_{\\mathrm{sig}} + (R_B \\parallel r_\\pi)]\\,C_{C1}}'
                      }
                      className="text-[14.5px] sm:text-[15.5px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Because <KatexExpr latex="R_G" className="text-[12.5px]" /> in a CS amplifier is typically much larger than <KatexExpr latex="R_B \parallel r_\pi" className="text-[12.5px]" /> in a CE stage, the CS amplifier achieves the same low <KatexExpr latex="f_{P1}" className="text-[12.5px]" /> with a much smaller coupling capacitor <KatexExpr latex="C_{C1}" className="text-[12.5px]" />.
                  </p>
                }
              />
            )}

            {sctcTab === 'cc2' && (
              <DerivationBoard
                heading={`Output Coupling Pole fP2 (${deviceMode === 'cs' ? 'Common-Source' : 'Common-Emitter'})`}
                subtitle="Objective: Determine the high-pass pole frequency created by CC2 while CC1 and the bypass capacitor are AC-shorted."
                steps={[
                  {
                    label: 'Null the independent source (vs = 0) to find the amplifier output resistance Ro',
                    equation: (
                      <KatexExpr
                        latex={
                          deviceMode === 'cs'
                            ? 'v_s = 0 \\Rightarrow v_{gs} = 0 \\Rightarrow g_m v_{gs} = 0 \\quad \\therefore\\; R_o = R_D \\parallel r_o'
                            : 'v_s = 0 \\Rightarrow v_\\pi = 0 \\Rightarrow g_m v_\\pi = 0 \\quad \\therefore\\; R_o = R_C \\parallel r_o'
                        }
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Dependent source turns off',
                    supportNote: 'With zero input excitation, the controlled current source becomes an open circuit, leaving only the drain/collector resistor in parallel with ro.',
                  },
                  {
                    label: 'Sum resistances on both sides of CC2 to find RTh2',
                    equation: (
                      <KatexExpr
                        latex={
                          deviceMode === 'cs'
                            ? 'R_{\\mathrm{Th}2} = R_o + R_L = (R_D \\parallel r_o) + R_L \\approx R_D + R_L'
                            : 'R_{\\mathrm{Th}2} = R_o + R_L = (R_C \\parallel r_o) + R_L \\approx R_C + R_L'
                        }
                        className="text-[13.5px] sm:text-[14.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Output RC high-pass loop',
                    supportNote: 'When ro ≫ RD (or RC), the parallel combination simplifies closely to RD + RL (or RC + RL).',
                  },
                  {
                    label: 'Apply voltage division across CC2 and RL to form the transfer factor',
                    equation: (
                      <KatexExpr
                        latex="\frac{V_o(s)}{V_{oc}(s)} = \frac{R_L}{R_o + R_L + \frac{1}{sC_{C2}}} = \frac{R_L}{R_o + R_L}\cdot\frac{s}{s + \frac{1}{R_{\mathrm{Th}2}C_{C2}}}"
                        className="text-[13px] sm:text-[14px] font-semibold"
                      />
                    ),
                    supportTitle: 'Pole condition',
                    supportNote: 'The denominator vanishes at s = −ωP2 = −1/(RTh2·CC2), where Voc is the open-circuit drain/collector signal voltage.',
                  },
                ]}
                finalLabel="Final Output Coupling Pole Frequency"
                finalExpression={
                  <EqBox variant="final">
                    <KatexExpr
                      latex={
                        deviceMode === 'cs'
                          ? 'f_{P2} = \\frac{1}{2\\pi\\,[(R_D \\parallel r_o) + R_L]\\,C_{C2}}'
                          : 'f_{P2} = \\frac{1}{2\\pi\\,[(R_C \\parallel r_o) + R_L]\\,C_{C2}}'
                      }
                      className="text-[14.5px] sm:text-[15.5px] font-bold text-[#102a4c]"
                    />
                  </EqBox>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Output coupling capacitor <KatexExpr latex="C_{C2}" className="text-[12.5px]" /> blocks the DC drain/collector voltage from <KatexExpr latex="R_L" className="text-[12.5px]" />. Driving a small load resistance reduces <KatexExpr latex="R_{\mathrm{Th}2}" className="text-[12.5px]" />, pushing <KatexExpr latex="f_{P2}" className="text-[12.5px]" /> upward unless a larger <KatexExpr latex="C_{C2}" className="text-[12.5px]" /> is used.
                  </p>
                }
              />
            )}

            {sctcTab === 'bypass' && (
              <DerivationBoard
                heading={`Bypass Pole fP3 & Zero fZ (${deviceMode === 'cs' ? 'CS' : 'CE'})`}
                subtitle="Objective: Derive the dominant pole fP3 and transmission zero fZ produced by the bypass capacitor with CC1 and CC2 shorted."
                steps={[
                  {
                    label: `Apply a test voltage at the ${deviceMode === 'cs' ? 'source' : 'emitter'} to find resistance looking up into the transistor`,
                    equation: (
                      <KatexExpr
                        latex={
                          deviceMode === 'cs'
                            ? 'R_{\\mathrm{up}} = \\frac{1}{g_m} \\quad (r_o \\to \\infty)'
                            : 'R_{\\mathrm{up}} = r_e + \\frac{R_{\\mathrm{sig}} \\parallel R_B}{\\beta + 1}'
                        }
                        className="text-[14.5px] sm:text-[15.5px] font-semibold"
                      />
                    ),
                    supportTitle: deviceMode === 'cs' ? 'Source impedance rule' : 'Emitter reflection rule',
                    supportNote:
                      deviceMode === 'cs'
                        ? 'Neglecting ro, the resistance looking into the MOSFET source is 1/gm and is unaffected by Rsig or RG.'
                        : 'Any resistance connected in the base circuit reflects into the emitter divided by (β + 1), adding in series with re.',
                  },
                  {
                    label: `Combine Rup in parallel with ${deviceMode === 'cs' ? 'RS' : 'RE'} to get RTh3`,
                    equation: (
                      <KatexExpr
                        latex={
                          deviceMode === 'cs'
                            ? 'R_{\\mathrm{Th}3} = R_S \\parallel \\frac{1}{g_m}'
                            : 'R_{\\mathrm{Th}3} = R_E \\parallel \\left(r_e + \\frac{R_{\\mathrm{sig}} \\parallel R_B}{\\beta + 1}\\right)'
                        }
                        className="text-[14px] sm:text-[15px] font-semibold"
                      />
                    ),
                    supportTitle: 'Smallest Thévenin resistance',
                    supportNote: 'Since 1/gm (or re) is typically only 25 Ω to 250 Ω, RTh3 is much smaller than RTh1 and RTh2, requiring the largest capacitor to keep fP3 low.',
                  },
                  {
                    label: `Include the parallel impedance Z${deviceMode === 'cs' ? 'S' : 'E'}(s) in the stage gain to locate both fZ and fP3`,
                    equation: (
                      <KatexExpr
                        latex={
                          deviceMode === 'cs'
                            ? 'Z_S(s) = \\frac{R_S}{1 + sR_S C_S} \\implies \\frac{g_m}{1 + g_m Z_S(s)} = g_m\\,\\frac{s + \\frac{1}{R_S C_S}}{s + \\frac{1 + g_m R_S}{R_S C_S}}'
                            : 'Z_E(s) = \\frac{R_E}{1 + sR_E C_E} \\implies \\frac{\\alpha}{r_e + Z_E(s)} = \\frac{\\alpha}{r_e}\\,\\frac{s + \\frac{1}{R_E C_E}}{s + \\frac{1}{R_{\\mathrm{Th}3} C_E}}'
                        }
                        className="text-[12.5px] sm:text-[13.5px] font-semibold"
                      />
                    ),
                    supportTitle: 'Pole-zero pair (fZ < fP3)',
                    supportNote: 'Numerator zero occurs where s = −1/(RS·CS) (or −1/(RE·CE)), while denominator pole occurs at s = −1/(RTh3·CB).',
                  },
                ]}
                finalLabel="Final Bypass Pole & Zero Frequencies"
                finalExpression={
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <EqBox variant="final">
                      <KatexExpr
                        latex={
                          deviceMode === 'cs'
                            ? 'f_{P3} = \\frac{1}{2\\pi\\,[R_S \\parallel (1/g_m)]\\,C_S}'
                            : 'f_{P3} = \\frac{1}{2\\pi\\,[R_E \\parallel (r_e + R\'_B/(\\beta+1))]\\,C_E}'
                        }
                        className="text-[13.5px] sm:text-[14.5px] font-bold text-[#102a4c]"
                      />
                    </EqBox>
                    <EqBox variant="final">
                      <KatexExpr
                        latex={
                          deviceMode === 'cs'
                            ? 'f_Z = \\frac{1}{2\\pi R_S C_S}'
                            : 'f_Z = \\frac{1}{2\\pi R_E C_E}'
                        }
                        className="text-[13.5px] sm:text-[14.5px] font-bold text-[#102a4c]"
                      />
                    </EqBox>
                  </div>
                }
                physicalInterpretation={
                  <p>
                    <strong>Physical significance:</strong> Below <KatexExpr latex="f_{P3}" className="text-[12.5px]" />, the bypass capacitor stops shorting <KatexExpr latex={deviceMode === 'cs' ? 'R_S' : 'R_E'} className="text-[12.5px]" />, reintroducing negative feedback and dropping the gain toward its unbypassed floor at <KatexExpr latex="f_Z" className="text-[12.5px]" />. Because <KatexExpr latex="R_{\mathrm{Th}3}" className="text-[12.5px]" /> is so small, <KatexExpr latex="f_{P3}" className="text-[12.5px]" /> usually sets the dominant lower cutoff frequency.
                  </p>
                }
              />
            )}

            {sctcTab === 'total' && (
              <div className="space-y-4">
                <DerivationBoard
                  heading="Combining Individual Poles into the Overall Lower Cutoff Frequency fL"
                  subtitle="Objective: Distinguish each capacitor's individual pole (fP1, fP2, fP3) from the amplifier's overall −3 dB cutoff frequency fL."
                  steps={[
                    {
                      label: 'Multiply the three high-pass factors together (assuming widely separated poles)',
                      equation: (
                        <KatexExpr
                          latex="A_L(s) = A_M \cdot \frac{s}{s + \omega_{P1}} \cdot \frac{s}{s + \omega_{P2}} \cdot \frac{s + \omega_Z}{s + \omega_{P3}}"
                          className="text-[13.5px] sm:text-[14.5px] font-semibold"
                        />
                      ),
                      supportTitle: 'AM = midband voltage gain',
                      supportNote: 'Each capacitor creates its own pole frequency; fL is the single frequency where the combined magnitude |AL(j2πfL)| drops to |AM|/√2 (−3 dB).',
                    },
                    {
                      label: 'Apply the Short-Circuit Time-Constant (SCTC) estimate',
                      equation: (
                        <KatexExpr
                          latex="\omega_L \approx \omega_{P1} + \omega_{P2} + \omega_{P3} = \sum_{i=1}^{3} \frac{1}{R_{\mathrm{Th}i}\,C_i}"
                          className="text-[14px] sm:text-[15px] font-semibold"
                        />
                      ),
                      supportTitle: 'Safe upper bound',
                      supportNote: 'SCTC ignores zeros and slightly overestimates fL when poles are close together, making it conservative for design.',
                    },
                    {
                      label: 'Check the dominant-pole simplification',
                      equation: (
                        <KatexExpr
                          latex="\text{If } f_{P3} \ge 4\,f_{P1},\;4\,f_{P2} \quad\text{and}\quad f_Z \ll f_{P3} \implies f_L \approx f_{P3}"
                          className="text-[13px] sm:text-[14px] font-semibold"
                        />
                      ),
                      supportTitle: 'Individual pole vs. overall fL',
                      supportNote: 'If two poles are equal (e.g., fP1 = fP2 = f0), the −3 dB drop occurs HIGHER than f0: fL ≈ 1.55·f0 (not f0!).',
                    },
                  ]}
                  finalLabel="Overall Lower Cutoff Frequency Approximations"
                  finalExpression={
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      <EqBox variant="final">
                        <KatexExpr
                          latex="f_L \approx f_{P1} + f_{P2} + f_{P3} = \frac{1}{2\pi}\sum\frac{1}{R_{\mathrm{Th}i}\,C_i}"
                          className="text-[13.5px] sm:text-[14.5px] font-bold text-[#102a4c]"
                        />
                      </EqBox>
                      <EqBox variant="final">
                        <KatexExpr
                          latex="f_L \approx \sqrt{f_{P1}^2 + f_{P2}^2 + f_{P3}^2}"
                          className="text-[13.5px] sm:text-[14.5px] font-bold text-[#102a4c]"
                        />
                      </EqBox>
                    </div>
                  }
                  physicalInterpretation={
                    <p>
                      <strong>Physical significance:</strong> Never confuse an individual capacitor pole with <KatexExpr latex="f_L" className="text-[12.5px]" /> unless that pole is at least 4× higher than the others. In practical design, make the bypass capacitor (<KatexExpr latex={deviceMode === 'cs' ? 'C_S' : 'C_E'} className="text-[12.5px]" />) largest so that <KatexExpr latex="f_{P3}" className="text-[12.5px]" /> contributes ~80% of target <KatexExpr latex="f_L" className="text-[12.5px]" /> while <KatexExpr latex="f_{P1}, f_{P2} \le f_L / 10" className="text-[12.5px]" />.
                    </p>
                  }
                />

                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 text-[#102a4c] font-semibold">
                      <tr className="border-b border-slate-200">
                        <th className="px-3.5 py-2">Parameter</th>
                        <th className="px-3.5 py-2">Common-Source (MOSFET)</th>
                        <th className="px-3.5 py-2">Common-Emitter (BJT)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-700">
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-slate-900">Input resistance <KatexExpr latex="R_{\mathrm{Th}1}" className="text-[11.5px]" /></td>
                        <td className="px-3.5 py-2"><KatexExpr latex="R_{\mathrm{sig}} + R_G" className="text-[12px]" /> (very large)</td>
                        <td className="px-3.5 py-2"><KatexExpr latex="R_{\mathrm{sig}} + (R_B \parallel r_\pi)" className="text-[12px]" /> (smaller due to <KatexExpr latex="r_\pi" className="text-[11.5px]" />)</td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-slate-900">Output resistance <KatexExpr latex="R_{\mathrm{Th}2}" className="text-[11.5px]" /></td>
                        <td className="px-3.5 py-2"><KatexExpr latex="(R_D \parallel r_o) + R_L" className="text-[12px]" /></td>
                        <td className="px-3.5 py-2"><KatexExpr latex="(R_C \parallel r_o) + R_L" className="text-[12px]" /></td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-slate-900">Bypass resistance <KatexExpr latex="R_{\mathrm{Th}3}" className="text-[11.5px]" /></td>
                        <td className="px-3.5 py-2"><KatexExpr latex="R_S \parallel (1/g_m)" className="text-[12px]" /></td>
                        <td className="px-3.5 py-2"><KatexExpr latex="R_E \parallel [r_e + (R_{\mathrm{sig}} \parallel R_B)/(\beta + 1)]" className="text-[12px]" /></td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-slate-900">Typical dominant cap</td>
                        <td className="px-3.5 py-2"><KatexExpr latex="C_S" className="text-[12px]" /> (largest value needed)</td>
                        <td className="px-3.5 py-2"><KatexExpr latex="C_E" className="text-[12px]" /> (often 47–220 µF)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {sctcTab === 'lab' && (
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                      Laboratory Exercise: Low-Frequency Poles &amp; Bode Response
                    </h4>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                      Adjust <MathFormula formula="CC1, CC2" />, and <MathFormula formula={labMode === 'cs' ? 'CS' : 'CE'} /> below to see how the bypass capacitor dominates <MathFormula formula="fL" /> and shapes the low-frequency rolloff.
                    </p>
                  </div>

          <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-300 rounded-lg">
            <button
              type="button"
              onClick={() => setLabMode('cs')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                labMode === 'cs'
                  ? 'bg-[#1e3a5f] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              MOSFET (CS)
            </button>
            <button
              type="button"
              onClick={() => setLabMode('ce')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                labMode === 'ce'
                  ? 'bg-[#1e3a5f] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              BJT (CE)
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="rounded-xl bg-sky-50/70 border border-sky-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-sky-900 uppercase">
                Input Pole <MathFormula formula="fP1" className="normal-case text-sky-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-sky-950 tabular-nums">
                {fmtHz(labCalc.fP1)}
              </div>
              <div className="text-[11px] font-mono text-sky-700">
                <MathFormula formula="RTh1" className="text-sky-700" /> = {fmtOhm(labCalc.rTh1)}
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-emerald-900 uppercase">
                Output Pole <MathFormula formula="fP2" className="normal-case text-emerald-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-emerald-950 tabular-nums">
                {fmtHz(labCalc.fP2)}
              </div>
              <div className="text-[11px] font-mono text-emerald-700">
                <MathFormula formula="RTh2" className="text-emerald-700" /> = {fmtOhm(labCalc.rTh2)}
              </div>
            </div>

            <div className="rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-amber-900 uppercase">
                Bypass Pole <MathFormula formula="fP3" className="normal-case text-amber-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-amber-950 tabular-nums">
                {fmtHz(labCalc.fP3)}
              </div>
              <div className="text-[11px] font-mono text-amber-800">
                <MathFormula formula="RTh3" className="text-amber-800" /> = {fmtOhm(labCalc.rTh3)}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-slate-600 uppercase">
                Bypass Zero <MathFormula formula="fZ" className="normal-case text-slate-700" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-slate-900 tabular-nums">
                {fmtHz(labCalc.fZ)}
              </div>
              <div className="text-[11px] font-mono text-slate-500">
                Gain shelf below <MathFormula formula="fZ" className="text-slate-600" />
              </div>
            </div>

            <div className="col-span-2 lg:col-span-1 rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-indigo-900 uppercase">
                Exact −3 dB <MathFormula formula="fL" className="normal-case text-indigo-900" />
              </div>
              <div className="mt-0.5 text-base font-bold font-mono text-indigo-950 tabular-nums">
                {fmtHz(labCalc.fLExact)}
              </div>
              <div className="text-[11px] font-mono text-indigo-700 truncate">
                Dom: {labCalc.dominant.name}
              </div>
            </div>
          </div>

          {/* Low-Frequency Bode Magnitude SVG */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-600" />
                LOW-FREQUENCY BODE RESPONSE ({labMode === 'cs' ? 'COMMON-SOURCE MOSFET' : 'COMMON-EMITTER BJT'})
              </span>
              <span className="font-mono text-indigo-700 font-semibold">
                SCTC Sum <MathFormula formula="fP1+fP2+fP3" className="text-indigo-700" /> = {fmtHz(labCalc.fLSctc)}
              </span>
            </div>

            <svg
              viewBox="0 0 600 218"
              className="w-full max-h-[250px] h-auto block mx-auto"
              role="img"
              aria-label="Low-frequency Bode magnitude plot showing poles fP1, fP2, fP3 and overall -3 dB lower cutoff frequency fL"
            >
              {[0, -10, -20, -30, -40].map((db) => {
                const y = 26 + (-db / 40) * (178 - 26);
                return (
                  <g key={db}>
                    <line x1="54" y1={y} x2="578" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                    <text x="46" y={y + 3.5} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                      {db} dB
                    </text>
                  </g>
                );
              })}

              {/* -3 dB cutoff line */}
              <line x1="54" y1={labCalc.minus3Y} x2="578" y2={labCalc.minus3Y} stroke="#dc2626" strokeWidth="1.2" strokeDasharray="4 3" />
              <text x="574" y={labCalc.minus3Y - 4} textAnchor="end" fill="#dc2626" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                −3 dB Cutoff
              </text>

              {/* Log frequency ticks: 0.1 Hz .. 10 kHz */}
              {[
                { log: -1, label: '0.1 Hz' },
                { log: 0, label: '1 Hz' },
                { log: 1, label: '10 Hz' },
                { log: 2, label: '100 Hz' },
                { log: 3, label: '1 kHz' },
                { log: 4, label: '10 kHz' },
              ].map((t) => {
                const x = 54 + ((t.log + 1) / 5) * 524;
                return (
                  <g key={t.label}>
                    <line x1={x} y1="24" x2={x} y2="178" stroke="#f1f5f9" strokeWidth="1" />
                    <text x={x} y="194" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                      {t.label}
                    </text>
                  </g>
                );
              })}

              {/* Axes */}
              <line x1="54" y1="178" x2="578" y2="178" stroke="#334155" strokeWidth="1.8" />
              <line x1="54" y1="24" x2="54" y2="178" stroke="#334155" strokeWidth="1.8" />

              {/* Individual pole vertical markers */}
              <line x1={labCalc.fP1X} y1="26" x2={labCalc.fP1X} y2="178" stroke="#0284c7" strokeWidth="1.2" strokeDasharray="3 3" />
              <line x1={labCalc.fP2X} y1="26" x2={labCalc.fP2X} y2="178" stroke="#059669" strokeWidth="1.2" strokeDasharray="3 3" />
              <line x1={labCalc.fP3X} y1="26" x2={labCalc.fP3X} y2="178" stroke="#d97706" strokeWidth="1.2" strokeDasharray="3 3" />

              {/* Response Curve */}
              <path
                d={labCalc.bodePath}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />

              {/* Exact fL marker */}
              <line x1={labCalc.fLX} y1={labCalc.minus3Y} x2={labCalc.fLX} y2="178" stroke="#4f46e5" strokeWidth="1.6" strokeDasharray="3 2" />
              <circle cx={labCalc.fLX} cy={labCalc.minus3Y} r="4.8" fill="#4f46e5" />
              <text x={labCalc.fLX + 6} y="168" fill="#312e81" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('fL', 10)} = {fmtHz(labCalc.fLExact)}
              </text>

              <text x="578" y="210" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                Frequency f (Logarithmic Scale) →
              </text>
            </svg>
          </div>

          {/* Sliders */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-200/60">
              <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                CAPACITOR &amp; CIRCUIT CONTROLS
              </div>
              <span className="text-[11px] font-mono text-slate-600">
                {labMode === 'cs' ? 'gm = 4 mA/V' : 'gm = 40 mA/V, β = 100 (rπ = 2.5 kΩ)'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t21-cc1">Input <MathFormula formula="CC1" /></label>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{cc1Uf.toFixed(1)} µF</span>
                </div>
                <input
                  id="t21-cc1"
                  type="range"
                  min={0.1}
                  max={10.0}
                  step={0.1}
                  value={cc1Uf}
                  onChange={(e) => setCc1Uf(parseFloat(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t21-cc2">Output <MathFormula formula="CC2" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{cc2Uf.toFixed(1)} µF</span>
                </div>
                <input
                  id="t21-cc2"
                  type="range"
                  min={0.1}
                  max={22.0}
                  step={0.1}
                  value={cc2Uf}
                  onChange={(e) => setCc2Uf(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t21-cb">Bypass <MathFormula formula={labMode === 'cs' ? 'CS' : 'CE'} /></label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">{cBypassUf} µF</span>
                </div>
                <input
                  id="t21-cb"
                  type="range"
                  min={1}
                  max={220}
                  step={1}
                  value={cBypassUf}
                  onChange={(e) => setCBypassUf(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t21-rsig">Source <MathFormula formula="Rsig" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rSigKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t21-rsig"
                  type="range"
                  min={0.5}
                  max={50.0}
                  step={0.5}
                  value={rSigKohm}
                  onChange={(e) => setRSigKohm(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t21-rbias">{labMode === 'cs' ? 'Gate' : 'Base'} <MathFormula formula={labMode === 'cs' ? 'RG' : 'RB'} /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rBiasKohm} kΩ</span>
                </div>
                <input
                  id="t21-rbias"
                  type="range"
                  min={5}
                  max={500}
                  step={5}
                  value={rBiasKohm}
                  onChange={(e) => setRBiasKohm(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t21-rdc">{labMode === 'cs' ? 'Drain' : 'Collector'} <MathFormula formula={labMode === 'cs' ? 'RD' : 'RC'} /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rDrainColKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t21-rdc"
                  type="range"
                  min={1.0}
                  max={20.0}
                  step={0.1}
                  value={rDrainColKohm}
                  onChange={(e) => setRDrainColKohm(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t21-rl">Load <MathFormula formula="RL" /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rLoadKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t21-rl"
                  type="range"
                  min={1.0}
                  max={50.0}
                  step={0.5}
                  value={rLoadKohm}
                  onChange={(e) => setRLoadKohm(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t21-rdeg">{labMode === 'cs' ? 'Source' : 'Emitter'} <MathFormula formula={labMode === 'cs' ? 'RS' : 'RE'} /></label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{rDegKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="t21-rdeg"
                  type="range"
                  min={0.2}
                  max={5.0}
                  step={0.1}
                  value={rDegKohm}
                  onChange={(e) => setRDegKohm(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-slate-900 text-slate-100 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono text-amber-300 font-semibold">
              <ArrowRight className="w-3.5 h-3.5" />
              Design Rule of Thumb:
            </span>
            <span className="text-slate-200">
              Set the dominant bypass pole (<MathFormula formula="fP3" className="text-amber-300" />) to ~<MathFormula formula="80%" className="text-amber-300" /> of target <MathFormula formula="fL" />, and make <MathFormula formula="fP1, fP2 ≤ fL / 10" className="text-amber-300" />.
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
