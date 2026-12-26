import React, { useMemo, useState } from 'react';
import { MathFormula, RichMathText, formatEngineeringNotation, renderSvgNotation } from './MathFormula';
import { Topic5Derivations, PrimaryAnalysisId } from './Topic5Derivations';
import { GuidedLabHost } from './guided-lab/GuidedLabHost';
import { Topic5DcBiasLab } from './Topic5DcBiasLab';
import { AcLabComputed, Topic5AcFreqLab } from './Topic5AcFreqLab';

interface Topic5RcCoupledBjtProps {
  onAskTutor: (prompt: string) => void;
}

type ComponentPartId = 'bias' | 'rc' | 're' | 'ce' | 'cc' | 'q1' | 'rl';

interface ComponentSpec {
  id: ComponentPartId;
  shortLabel: string;
  title: string;
  dcRole: string[];
  acRole: string[];
  ifRemoved: string[];
}

const COMPONENT_SPECS: ComponentSpec[] = [
  {
    id: 'bias',
    shortLabel: 'R1 & R2',
    title: 'Voltage-Divider Bias Resistors (`R1`, `R2`)',
    dcRole: [
      'Divide `+VCC` to set a fixed base voltage `VTh`.',
      'Keep `Q1` stable in the active region even if `β` varies.',
    ],
    acRole: [
      'Appear in parallel with the base (`R1 ∥ R2 ∥ rπ`).',
      'Help determine the stage’s AC input resistance `Rin`.',
    ],
    ifRemoved: [
      'Remove `R1` → base current stops (`Q1` cuts off).',
      'Remove `R2` → bias stability is lost (`Q1` saturates).',
    ],
  },
  {
    id: 'rc',
    shortLabel: 'RC',
    title: 'Collector Load Resistor (`RC`)',
    dcRole: [
      'Drops DC voltage to place `VCE` near `VCC / 2`.',
      'Allows equal positive and negative output swing.',
    ],
    acRole: [
      'Converts AC collector current (`gm · vπ`) into output voltage `vo`.',
      'Sets the stage’s AC output resistance (`Rout ≈ RC`).',
    ],
    ifRemoved: [
      'Shorted `RC` → collector stays at `+VCC` (`vo = 0`, zero gain).',
      'Too large `RC` → transistor enters saturation.',
    ],
  },
  {
    id: 're',
    shortLabel: 'RE',
    title: 'Emitter Stabilization Resistor (`RE`)',
    dcRole: [
      'Provides negative DC feedback against temperature drift.',
      'Keeps the Q-point steady if `IC` tries to rise.',
    ],
    acRole: [
      'Shorted out for midband AC when `CE` is connected.',
      'If unbypassed, lowers voltage gain but raises `Rin` and linearity.',
    ],
    ifRemoved: [
      'Thermal bias stabilization is lost.',
      'Q-point drifts strongly with temperature or `β` changes.',
    ],
  },
  {
    id: 'ce',
    shortLabel: 'CE',
    title: 'Emitter Bypass Capacitor (`CE`)',
    dcRole: [
      'Acts as an **open circuit** at DC (`0 Hz`).',
      'DC flows through `RE`, keeping the Q-point stable.',
    ],
    acRole: [
      'Acts as a **short circuit** at midband AC.',
      'Bypasses `RE`, reducing negative feedback and raising voltage gain.',
    ],
    ifRemoved: [
      'DC Q-point stays unchanged.',
      'AC flows through `RE`, so voltage gain drops sharply.',
    ],
  },
  {
    id: 'cc',
    shortLabel: 'CC1 & CC2',
    title: 'Coupling Capacitors (`CC1`, `CC2`)',
    dcRole: [
      'Block DC completely (`XC → ∞` at `0 Hz`).',
      'Protect `Q1`’s bias from the source and keep DC out of `RL`.',
    ],
    acRole: [
      'Pass midband AC signals freely (`XC ≈ 0 Ω`).',
      'Set the lower cutoff frequency `fL` at low frequencies.',
    ],
    ifRemoved: [
      'Shorted → DC couples into source/load and disrupts the bias point.',
      'Open → AC signal is blocked (`vo = 0`).',
    ],
  },
  {
    id: 'q1',
    shortLabel: 'Q1 (BJT)',
    title: 'Active NPN Transistor (`Q1`)',
    dcRole: [
      'Biased in the active region (`VBE ≈ 0.7 V`).',
      'DC collector current `IC` sets transconductance `gm = IC / VT`.',
    ],
    acRole: [
      'Amplifies small input signal (`ic = β · ib = gm · vπ`).',
      'Inverts the output phase by `180°`.',
    ],
    ifRemoved: [
      'Only passive resistors and capacitors remain.',
      'No voltage or power amplification can happen.',
    ],
  },
  {
    id: 'rl',
    shortLabel: 'RL',
    title: 'External AC Load Resistor (`RL`)',
    dcRole: [
      'Isolated from DC bias by `CC2`.',
      'Carries zero DC current and wastes zero DC power.',
    ],
    acRole: [
      'Acts in parallel with `RC` (`R\'L = RC ∥ RL`).',
      'Smaller `RL` lowers `R\'L` and reduces voltage gain.',
    ],
    ifRemoved: [
      'Gives maximum open-circuit gain (`Avo = −gm · RC`).',
      'Connecting a small `RL` loads down the output.',
    ],
  },
];

/* ============================================================================
 * COMPLETE SINGLE-STAGE RC-COUPLED BJT AMPLIFIER SCHEMATIC (INTERACTIVE)
 * ==========================================================================*/
const FullRcBjtSchematicSvg: React.FC<{
  selectedPart: ComponentPartId;
  onSelectPart: (part: ComponentPartId) => void;
}> = ({ selectedPart, onSelectPart }) => {
  const isHi = (id: ComponentPartId) => selectedPart === id;
  const strokeFor = (id: ComponentPartId, base = '#334155') =>
    isHi(id) ? '#4f46e5' : base;
  const fillFor = (id: ComponentPartId, base = '#ffffff') =>
    isHi(id) ? '#eef2ff' : base;
  const weightFor = (id: ComponentPartId) => (isHi(id) ? 2.8 : 1.8);

  return (
    <svg
      viewBox="0 0 680 310"
      className="w-full h-auto block"
      role="img"
      aria-label="Complete single-stage voltage-divider biased Common-Emitter RC-coupled BJT amplifier schematic with clickable components"
    >
      {/* Top +VCC Rail */}
      <line x1="168" y1="24" x2="430" y2="24" stroke="#b91c1c" strokeWidth="2.4" />
      <text x="440" y="29" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +{renderSvgNotation('VCC', 12)}
      </text>

      {/* Bottom Ground Rail */}
      <line x1="40" y1="282" x2="640" y2="282" stroke="#334155" strokeWidth="2.2" />
      <line x1="330" y1="282" x2="330" y2="294" stroke="#334155" strokeWidth="2" />
      <line x1="316" y1="294" x2="344" y2="294" stroke="#334155" strokeWidth="2" />
      <line x1="322" y1="299" x2="338" y2="299" stroke="#334155" strokeWidth="1.8" />
      <line x1="327" y1="304" x2="333" y2="304" stroke="#334155" strokeWidth="1.6" />

      {/* Input Signal vs & Source Resistor RS */}
      <circle cx="52" cy="156" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
      <path d="M 43 156 Q 47.5 148 52 156 T 61 156" fill="none" stroke="#4f46e5" strokeWidth="1.8" />
      <line x1="52" y1="172" x2="52" y2="282" stroke="#334155" strokeWidth="1.6" />
      <text x="52" y="132" textAnchor="middle" fill="#4f46e5" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vs', 11.5)}
      </text>

      {/* Source Resistor RS */}
      <line x1="68" y1="156" x2="82" y2="156" stroke="#334155" strokeWidth="1.8" />
      <rect x="82" y="147" width="32" height="18" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
      <text x="98" y="139" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RS', 11)}
      </text>

      {/* Input Coupling Capacitor CC1 (Clickable) */}
      <g className="cursor-pointer" onClick={() => onSelectPart('cc')}>
        {isHi('cc') && (
          <rect x="122" y="130" width="52" height="52" rx="8" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.4" strokeDasharray="4 3" />
        )}
        <line x1="114" y1="156" x2="140" y2="156" stroke={strokeFor('cc')} strokeWidth={weightFor('cc')} />
        <line x1="140" y1="140" x2="140" y2="172" stroke={strokeFor('cc', '#0284c7')} strokeWidth="3.2" />
        <line x1="152" y1="140" x2="152" y2="172" stroke={strokeFor('cc', '#0284c7')} strokeWidth="3.2" />
        <line x1="152" y1="156" x2="196" y2="156" stroke={strokeFor('cc')} strokeWidth={weightFor('cc')} />
        <text x="146" y="126" textAnchor="middle" fill={strokeFor('cc', '#0369a1')} fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1', 11)}
        </text>
      </g>

      {/* Voltage Divider R1 & R2 (Clickable) */}
      <g className="cursor-pointer" onClick={() => onSelectPart('bias')}>
        {isHi('bias') && (
          <rect x="166" y="42" width="60" height="224" rx="9" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.4" strokeDasharray="4 3" />
        )}
        {/* R1 */}
        <line x1="196" y1="24" x2="196" y2="62" stroke={strokeFor('bias')} strokeWidth={weightFor('bias')} />
        <rect x="186" y="62" width="20" height="44" rx="3" fill={fillFor('bias')} stroke={strokeFor('bias')} strokeWidth={weightFor('bias')} />
        <text x="176" y="88" textAnchor="end" fill={strokeFor('bias')} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R1', 11.5)}
        </text>
        <line x1="196" y1="106" x2="196" y2="156" stroke={strokeFor('bias')} strokeWidth={weightFor('bias')} />

        {/* Base Node dot */}
        <circle cx="196" cy="156" r="4" fill="#0f172a" />

        {/* R2 */}
        <line x1="196" y1="156" x2="196" y2="196" stroke={strokeFor('bias')} strokeWidth={weightFor('bias')} />
        <rect x="186" y="196" width="20" height="44" rx="3" fill={fillFor('bias')} stroke={strokeFor('bias')} strokeWidth={weightFor('bias')} />
        <text x="176" y="222" textAnchor="end" fill={strokeFor('bias')} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2', 11.5)}
        </text>
        <line x1="196" y1="240" x2="196" y2="282" stroke={strokeFor('bias')} strokeWidth={weightFor('bias')} />
      </g>

      {/* Wire from Base node to Q1 */}
      <line x1="196" y1="156" x2="312" y2="156" stroke="#334155" strokeWidth="1.8" />
      <text x="255" y="149" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Base (B)
      </text>

      {/* Collector Resistor RC (Clickable) */}
      <g className="cursor-pointer" onClick={() => onSelectPart('rc')}>
        {isHi('rc') && (
          <rect x="336" y="42" width="60" height="78" rx="9" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.4" strokeDasharray="4 3" />
        )}
        <line x1="366" y1="24" x2="366" y2="56" stroke={strokeFor('rc')} strokeWidth={weightFor('rc')} />
        <rect x="356" y="56" width="20" height="46" rx="3" fill={fillFor('rc')} stroke={strokeFor('rc')} strokeWidth={weightFor('rc')} />
        <text x="386" y="83" fill={strokeFor('rc')} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC', 11.5)}
        </text>
        <line x1="366" y1="102" x2="366" y2="132" stroke={strokeFor('rc')} strokeWidth={weightFor('rc')} />
      </g>

      {/* BJT Q1 (Clickable) */}
      <g className="cursor-pointer" onClick={() => onSelectPart('q1')}>
        {isHi('q1') && (
          <circle cx="336" cy="156" r="42" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="4 3" />
        )}
        <circle cx="336" cy="156" r="30" fill={fillFor('q1')} stroke={strokeFor('q1')} strokeWidth={weightFor('q1')} />
        <line x1="322" y1="138" x2="322" y2="174" stroke="#0f172a" strokeWidth="3.2" />
        <line x1="306" y1="156" x2="322" y2="156" stroke="#334155" strokeWidth="1.8" />
        <line x1="322" y1="147" x2="366" y2="132" stroke="#334155" strokeWidth="2" />
        <line x1="322" y1="165" x2="366" y2="180" stroke="#334155" strokeWidth="2" />
        {/* NPN emitter arrow */}
        <polygon points="354,172 362,179 351,180" fill="#0f172a" />
        <text x="296" y="128" textAnchor="end" fill={strokeFor('q1', '#0f172a')} fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 12)}
        </text>
      </g>

      {/* Emitter Node */}
      <line x1="366" y1="180" x2="366" y2="202" stroke="#334155" strokeWidth="1.8" />
      <circle cx="366" cy="196" r="3.8" fill="#0f172a" />
      <text x="376" y="189" textAnchor="start" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Emitter (E)
      </text>

      {/* Emitter Resistor RE (Clickable) */}
      <g className="cursor-pointer" onClick={() => onSelectPart('re')}>
        {isHi('re') && (
          <rect x="336" y="200" width="60" height="72" rx="9" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.4" strokeDasharray="4 3" />
        )}
        <rect x="356" y="208" width="20" height="44" rx="3" fill={fillFor('re')} stroke={strokeFor('re')} strokeWidth={weightFor('re')} />
        <text x="348" y="234" textAnchor="end" fill={strokeFor('re')} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 11.5)}
        </text>
        <line x1="366" y1="252" x2="366" y2="282" stroke={strokeFor('re')} strokeWidth={weightFor('re')} />
      </g>

      {/* Emitter Bypass Capacitor CE (Clickable) */}
      <g className="cursor-pointer" onClick={() => onSelectPart('ce')}>
        {isHi('ce') && (
          <rect x="414" y="198" width="66" height="74" rx="9" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.4" strokeDasharray="4 3" />
        )}
        <line x1="366" y1="196" x2="444" y2="196" stroke={strokeFor('ce')} strokeWidth={weightFor('ce')} />
        <line x1="444" y1="196" x2="444" y2="226" stroke={strokeFor('ce')} strokeWidth={weightFor('ce')} />
        <line x1="428" y1="226" x2="460" y2="226" stroke={strokeFor('ce', '#059669')} strokeWidth="3.2" />
        <line x1="428" y1="238" x2="460" y2="238" stroke={strokeFor('ce', '#059669')} strokeWidth="3.2" />
        <line x1="444" y1="238" x2="444" y2="282" stroke={strokeFor('ce')} strokeWidth={weightFor('ce')} />
        <text x="466" y="236" fill={strokeFor('ce', '#047857')} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CE', 11.5)}
        </text>
      </g>

      {/* Collector Node & Output Coupling Capacitor CC2 (Clickable) */}
      <circle cx="366" cy="122" r="4" fill="#0f172a" />
      <text x="376" y="114" textAnchor="start" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Collector (C)
      </text>
      <g className="cursor-pointer" onClick={() => onSelectPart('cc')}>
        {isHi('cc') && (
          <rect x="444" y="96" width="56" height="52" rx="8" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.4" strokeDasharray="4 3" />
        )}
        <line x1="366" y1="122" x2="464" y2="122" stroke={strokeFor('cc')} strokeWidth={weightFor('cc')} />
        <line x1="464" y1="106" x2="464" y2="138" stroke={strokeFor('cc', '#0284c7')} strokeWidth="3.2" />
        <line x1="476" y1="106" x2="476" y2="138" stroke={strokeFor('cc', '#0284c7')} strokeWidth="3.2" />
        <line x1="476" y1="122" x2="564" y2="122" stroke={strokeFor('cc')} strokeWidth={weightFor('cc')} />
        <text x="470" y="94" textAnchor="middle" fill={strokeFor('cc', '#0369a1')} fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2', 11)}
        </text>
      </g>

      {/* Output Load RL (Clickable) */}
      <g className="cursor-pointer" onClick={() => onSelectPart('rl')}>
        {isHi('rl') && (
          <rect x="534" y="148" width="66" height="96" rx="9" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.4" strokeDasharray="4 3" />
        )}
        <circle cx="564" cy="122" r="4" fill="#059669" />
        <line x1="564" y1="122" x2="564" y2="164" stroke={strokeFor('rl')} strokeWidth={weightFor('rl')} />
        <rect x="554" y="164" width="20" height="46" rx="3" fill={fillFor('rl')} stroke={strokeFor('rl')} strokeWidth={weightFor('rl')} />
        <line x1="564" y1="210" x2="564" y2="282" stroke={strokeFor('rl')} strokeWidth={weightFor('rl')} />
        <text x="584" y="191" fill={strokeFor('rl')} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 11.5)}
        </text>
      </g>

      {/* Output vo terminal */}
      <line x1="564" y1="122" x2="624" y2="122" stroke="#059669" strokeWidth="2.2" />
      <polygon points="618,117 618,127 628,122" fill="#059669" />
      <text x="634" y="126" fill="#059669" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 12)}
      </text>
    </svg>
  );
};

/* ============================================================================
 * 2-PANEL SIMPLE VISUAL: WORKING OF EMITTER BYPASS CAPACITOR (CE)
 * ==========================================================================*/
const RoleOfCeVisualSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 278"
    className="w-full h-auto block"
    role="img"
    aria-label="Simple two-panel diagram showing working of CE: open circuit at DC so DC current flows through RE, and short circuit at midband AC so AC current bypasses RE through CE"
  >
    {/* ==================== PANEL 1: AT DC ==================== */}
    <rect x="8" y="8" width="360" height="262" rx="14" fill="#fffbeb" stroke="#f59e0b" strokeWidth="2" />
    <rect x="8" y="8" width="360" height="38" rx="14" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
    <text x="188" y="32" textAnchor="middle" fill="#92400e" fontSize="13.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
      AT DC: {renderSvgNotation('CE', 13.5)} = OPEN CIRCUIT
    </text>

    {/* Emitter Node E */}
    <text x="188" y="68" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E)
    </text>
    <line x1="188" y1="76" x2="188" y2="98" stroke="#334155" strokeWidth="2.4" />
    <circle cx="188" cy="98" r="4.5" fill="#0f172a" />

    {/* Horizontal branch */}
    <line x1="126" y1="98" x2="250" y2="98" stroke="#334155" strokeWidth="2.4" />

    {/* Left branch: RE carrying DC */}
    <line x1="126" y1="98" x2="126" y2="128" stroke="#d97706" strokeWidth="3.2" />
    <rect x="108" y="128" width="36" height="58" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="2.6" />
    <text x="126" y="162" textAnchor="middle" fill="#92400e" fontSize="14" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE', 14)}
    </text>
    <line x1="126" y1="186" x2="126" y2="226" stroke="#d97706" strokeWidth="3.2" />

    {/* Bold Amber DC arrow */}
    <line x1="82" y1="114" x2="82" y2="202" stroke="#d97706" strokeWidth="3.2" />
    <polygon points="75,198 89,198 82,211" fill="#d97706" />
    <text x="72" y="152" textAnchor="end" fill="#b45309" fontSize="11.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
      DC
    </text>
    <text x="72" y="168" textAnchor="end" fill="#b45309" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('IE', 12)}
    </text>

    {/* Right branch: CE = Open Circuit */}
    <line x1="250" y1="98" x2="250" y2="136" stroke="#94a3b8" strokeWidth="2.2" strokeDasharray="5 4" />
    <circle cx="250" cy="136" r="4" fill="#ffffff" stroke="#dc2626" strokeWidth="2.2" />
    <line x1="250" y1="136" x2="272" y2="170" stroke="#dc2626" strokeWidth="2.6" />
    <circle cx="250" cy="180" r="4" fill="#ffffff" stroke="#dc2626" strokeWidth="2.2" />
    <line x1="250" y1="180" x2="250" y2="226" stroke="#94a3b8" strokeWidth="2.2" strokeDasharray="5 4" />
    <text x="284" y="153" fill="#dc2626" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('CE', 12.5)}
    </text>
    <text x="284" y="170" fill="#dc2626" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      OPEN
    </text>

    {/* Ground bar */}
    <line x1="100" y1="226" x2="276" y2="226" stroke="#334155" strokeWidth="2.4" />
    <line x1="188" y1="226" x2="188" y2="238" stroke="#334155" strokeWidth="2.2" />
    <line x1="172" y1="238" x2="204" y2="238" stroke="#334155" strokeWidth="2.2" />
    <line x1="178" y1="244" x2="198" y2="244" stroke="#334155" strokeWidth="1.8" />
    <text x="188" y="261" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">
      DC flows through {renderSvgNotation('RE', 11)} → Q-point stays stable
    </text>

    {/* ==================== PANEL 2: AT MIDBAND AC ==================== */}
    <rect x="392" y="8" width="360" height="262" rx="14" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
    <rect x="392" y="8" width="360" height="38" rx="14" fill="#d1fae5" stroke="#10b981" strokeWidth="1.5" />
    <text x="572" y="32" textAnchor="middle" fill="#065f46" fontSize="13.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
      AT MIDBAND AC: {renderSvgNotation('CE', 13.5)} ≈ SHORT
    </text>

    {/* Emitter Node E */}
    <text x="572" y="68" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Emitter (E)
    </text>
    <line x1="572" y1="76" x2="572" y2="98" stroke="#059669" strokeWidth="2.8" />
    <circle cx="572" cy="98" r="4.5" fill="#059669" />

    {/* Horizontal branch */}
    <line x1="506" y1="98" x2="634" y2="98" stroke="#334155" strokeWidth="2.2" />

    {/* Left branch: RE bypassed */}
    <line x1="506" y1="98" x2="506" y2="128" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="4 4" />
    <rect x="488" y="128" width="36" height="58" rx="5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="4 3" />
    <text x="506" y="162" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('RE', 14)}
    </text>
    <line x1="506" y1="186" x2="506" y2="226" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="4 4" />
    <text x="506" y="210" textAnchor="middle" fill="#64748b" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      Bypassed
    </text>

    {/* Right branch: CE = Short Circuit */}
    <line x1="572" y1="98" x2="634" y2="98" stroke="#059669" strokeWidth="3.6" />
    <line x1="634" y1="98" x2="634" y2="226" stroke="#059669" strokeWidth="4.2" />

    {/* Bold Green AC bypass arrow */}
    <line x1="664" y1="114" x2="664" y2="202" stroke="#059669" strokeWidth="3.2" />
    <polygon points="657,198 671,198 664,211" fill="#059669" />
    <text x="676" y="152" fill="#047857" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
      AC {renderSvgNotation('ie', 12)}
    </text>
    <text x="676" y="169" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
      SHORT
    </text>

    {/* Ground bar */}
    <line x1="484" y1="226" x2="662" y2="226" stroke="#059669" strokeWidth="2.6" />
    <line x1="572" y1="226" x2="572" y2="238" stroke="#059669" strokeWidth="2.2" />
    <line x1="556" y1="238" x2="588" y2="238" stroke="#059669" strokeWidth="2.2" />
    <line x1="562" y1="244" x2="582" y2="244" stroke="#059669" strokeWidth="1.8" />
    <text x="572" y="261" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">
      AC bypasses {renderSvgNotation('RE', 11)} → Voltage gain increases
    </text>
  </svg>
);

export const Topic5RcCoupledBjt: React.FC<Topic5RcCoupledBjtProps> = ({
  onAskTutor,
}) => {
  // Step 01: Selected component inspector
  const [selectedPart, setSelectedPart] = useState<ComponentPartId>('bias');

  // Active primary tab in Step 02 (1. DC Analysis | 2. AC Analysis | 3. Laboratory Exercise)
  const [analysisMode, setAnalysisMode] = useState<PrimaryAnalysisId>('dc');

  // Step 03: Two-tab Laboratory Exercise ('dc' = DC Analysis, 'ac' = AC Analysis)
  const [labSubTab, setLabSubTab] = useState<'dc' | 'ac'>('dc');

  // Step 03B: Interactive RC-Coupled BJT Frequency Response Lab
  const [icqMa, setIcqMa] = useState<number>(1.3); // mA -> gm = 50 mA/V at VT = 26 mV
  const [rcKohm, setRcKohm] = useState<number>(4.7); // kΩ
  const [rlKohm, setRlKohm] = useState<number>(4.7); // kΩ
  const [cc1Uf, setCc1Uf] = useState<number>(4.7); // µF
  const [cc2Uf, setCc2Uf] = useState<number>(4.7); // µF
  const [ceUf, setCeUf] = useState<number>(100); // µF
  const [acReKohm, setAcReKohm] = useState<number>(1.0); // kΩ
  const [acBeta, setAcBeta] = useState<number>(100);
  const [vinMv, setVinMv] = useState<number>(10); // mV peak
  const [freqLog, setFreqLog] = useState<number>(3.0); // 10^3 = 1 kHz midband
  const [ceBypassed, setCeBypassed] = useState<boolean>(true); // CE connected vs removed

  const activeComponent =
    COMPONENT_SPECS.find((c) => c.id === selectedPart) ?? COMPONENT_SPECS[0];

  // Live BJT small-signal & frequency-response physics (exact RC pole/zero transfer model)
  const lab: AcLabComputed = useMemo(() => {
    const vtMv = 26;
    const r1Kohm = 47;
    const r2Kohm = 10;
    const rbKohm = (r1Kohm * r2Kohm) / (r1Kohm + r2Kohm); // 8.25 kΩ

    const gmMaPerV = icqMa / (vtMv / 1000); // mA/V
    const rpiKohm = acBeta / gmMaPerV; // kΩ

    const rlEffKohm = (rcKohm * rlKohm) / (rcKohm + rlKohm); // R'L = RC || RL

    // Input resistance Ri & midband voltage gain Avmid
    let riBaseKohm = rpiKohm;
    let avMag = gmMaPerV * rlEffKohm;
    if (!ceBypassed) {
      riBaseKohm = rpiKohm + (acBeta + 1) * acReKohm;
      avMag = (gmMaPerV * rlEffKohm) / (1 + gmMaPerV * acReKohm);
    }
    const riKohm = (rbKohm * riBaseKohm) / (rbKohm + riBaseKohm);
    const avDb = 20 * Math.log10(Math.max(avMag, 1e-4));

    // Low-frequency poles: CC1, CC2, and CE
    const rsOhm = 600;
    const rInLoopOhm = rsOhm + riKohm * 1000;
    const fLiHz = 1 / (2 * Math.PI * rInLoopOhm * (cc1Uf * 1e-6));
    const fLoHz = 1 / (2 * Math.PI * (rcKohm + rlKohm) * 1000 * (cc2Uf * 1e-6));

    const rbOhm = rbKohm * 1000;
    const rSigBaseParallel = (rsOhm * rbOhm) / (rsOhm + rbOhm);
    const reOhm = acReKohm * 1000;
    const rpiOhm = rpiKohm * 1000;
    const rEmitterLookingIn = (rpiOhm + rSigBaseParallel) / (acBeta + 1);
    const rThEOhm = (reOhm * rEmitterLookingIn) / (reOhm + rEmitterLookingIn);
    const fLeHz = ceBypassed ? 1 / (2 * Math.PI * rThEOhm * (ceUf * 1e-6)) : 0;
    const fZeHz = ceBypassed ? 1 / (2 * Math.PI * reOhm * (ceUf * 1e-6)) : 0;

    // High-frequency poles: Miller input capacitance & output capacitance
    const cPiPf = 12;
    const cMuPf = 2;
    const cStrayPf = 4;
    const cMillerPf = cMuPf * (1 + avMag);
    const cTotalInPf = cPiPf + cMillerPf;
    const rSigEffOhm = (rsOhm * (riKohm * 1000)) / (rsOhm + riKohm * 1000);
    const fHiHz = 1 / (2 * Math.PI * rSigEffOhm * (cTotalInPf * 1e-12));
    const cOutPf = cMuPf * (1 + 1 / Math.max(avMag, 0.1)) + cStrayPf;
    const fHoHz = 1 / (2 * Math.PI * (rlEffKohm * 1000) * (cOutPf * 1e-12));

    const evalLowMag = (f: number) => {
      const h1 = f / Math.sqrt(f * f + fLiHz * fLiHz);
      const h2 = f / Math.sqrt(f * f + fLoHz * fLoHz);
      const hE =
        ceBypassed && fLeHz > 0 && fZeHz > 0
          ? (fZeHz / fLeHz) * Math.sqrt((1 + Math.pow(f / fZeHz, 2)) / (1 + Math.pow(f / fLeHz, 2)))
          : 1;
      return h1 * h2 * hE;
    };

    const evalHighMag = (f: number) => {
      const hIn = 1 / Math.sqrt(1 + Math.pow(f / fHiHz, 2));
      const hOut = 1 / Math.sqrt(1 + Math.pow(f / fHoHz, 2));
      return hIn * hOut;
    };

    // Exact -3 dB lower cutoff fL by binary search on log10(f)
    let loL = -1;
    let hiL = 4.5;
    const target = 1 / Math.SQRT2;
    for (let iter = 0; iter < 32; iter++) {
      const mid = (loL + hiL) / 2;
      if (evalLowMag(Math.pow(10, mid)) < target) loL = mid;
      else hiL = mid;
    }
    const fLHz = Math.pow(10, (loL + hiL) / 2);

    // Exact -3 dB upper cutoff fH by binary search on log10(f)
    let loH = 3.5;
    let hiH = 8.5;
    for (let iter = 0; iter < 32; iter++) {
      const mid = (loH + hiH) / 2;
      if (evalHighMag(Math.pow(10, mid)) > target) loH = mid;
      else hiH = mid;
    }
    const fHHz = Math.pow(10, (loH + hiH) / 2);
    const bwHz = Math.max(0, fHHz - fLHz);

    // Live evaluated response at user's chosen frequency
    const currentFreqHz = Math.pow(10, freqLog);
    const currentRel = evalLowMag(currentFreqHz) * evalHighMag(currentFreqHz);
    const currentAvMag = avMag * currentRel;
    const currentAvDb = avDb + 20 * Math.log10(Math.max(currentRel, 1e-4));
    const voPeakMv = vinMv * currentAvMag;
    const isClipped = voPeakMv > 4600; // VCEQ ≈ 4.6 V swing limit on 12 V supply

    // Bode magnitude path (1 Hz [0] to 10 MHz [7])
    const x0 = 54;
    const w = 524;
    const yTop = 30;
    const yBot = 178;
    const maxDb = 55;
    const steps = 160;

    const dbToY = (db: number) => {
      const clamped = Math.max(0, Math.min(maxDb, db));
      return yBot - (clamped / maxDb) * (yBot - yTop);
    };

    const pts: string[] = [];
    const points: { x: number; y: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const logF = 0 + frac * 7; // 1 Hz to 10 MHz
      const f = Math.pow(10, logF);
      const db = avDb + 20 * Math.log10(Math.max(evalLowMag(f) * evalHighMag(f), 1e-4));
      const x = x0 + frac * w;
      const y = dbToY(db);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      points.push({ x, y });
    }

    const fLX = Math.max(x0 + 4, Math.min(x0 + w - 4, x0 + (Math.log10(Math.max(1, fLHz)) / 7) * w));
    const fHX = Math.max(x0 + 4, Math.min(x0 + w - 4, x0 + (Math.log10(Math.max(1, fHHz)) / 7) * w));
    const fCursorX = Math.max(x0, Math.min(x0 + w, x0 + (freqLog / 7) * w));
    const fCursorY = dbToY(currentAvDb);
    const midY = dbToY(avDb);
    const minus3Y = dbToY(avDb - 3);

    return {
      gmMaPerV,
      rpiKohm,
      rlEffKohm,
      riKohm,
      roKohm: rcKohm,
      avMag,
      avDb,
      fLHz,
      fHHz,
      fLiHz,
      fLoHz,
      fLeHz,
      fHiHz,
      fHoHz,
      bwHz,
      cMillerPf,
      currentFreqHz,
      currentAvMag,
      currentAvDb,
      voPeakMv,
      isClipped,
      bodePath: pts.join(' '),
      fLX,
      fHX,
      fCursorX,
      fCursorY,
      midY,
      minus3Y,
      points,
    };
  }, [icqMa, rcKohm, rlKohm, cc1Uf, cc2Uf, ceUf, acReKohm, acBeta, vinMv, freqLog, ceBypassed]);

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HERO HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
            1.5 RC Coupled Amplifier using BJT
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            Complete <strong>DC Analysis</strong> and <strong>AC Analysis</strong> of the voltage-divider biased Common-Emitter RC-coupled BJT amplifier—from component roles and DC Q-point biasing to small-signal AC gain, input/output resistance, and frequency response.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Walk me step-by-step through the DC Analysis (biasing & Q-point) and AC Analysis (midband small-signal hybrid-π model and low/high frequency response) of a single-stage RC-coupled Common-Emitter BJT amplifier.'
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] rounded hover:bg-[#e1ebf7] transition-colors whitespace-nowrap shrink-0"
        >
          ECA Help
        </button>
      </div>

      {/* ====================================================================
       * STEP 01: COMPLETE CIRCUIT & COMPONENT ROLE INSPECTOR
       * ==================================================================*/}
      <section id="t15-step1" className="bg-white rounded border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              1. Circuit Diagram and Component Roles
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              DC role, AC role, and circuit behavior for each element of the RC-coupled BJT amplifier.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Select a component below
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Component Quick-Select Bar */}
          <div className="flex flex-wrap gap-2">
            {COMPONENT_SPECS.map((comp) => (
              <button
                key={comp.id}
                type="button"
                onClick={() => setSelectedPart(comp.id)}
                className={`px-3 py-1.5 rounded border text-xs font-mono font-semibold transition-colors ${
                  selectedPart === comp.id
                    ? 'bg-[#102a4c] text-white border-[#102a4c]'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-[#1b3f73] hover:bg-[#eef3f9]'
                }`}
              >
                {formatEngineeringNotation(comp.shortLabel, `comp-btn-${comp.id}`)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left: Interactive Schematic */}
            <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <FullRcBjtSchematicSvg
                selectedPart={selectedPart}
                onSelectPart={setSelectedPart}
              />
              <p className="mt-2 text-[11px] font-mono text-slate-500 text-center">
                Select any resistor, capacitor, or transistor in the schematic to inspect its function.
              </p>
            </div>

            {/* Right: Inspector Card */}
            <div className="xl:col-span-5 space-y-3">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-2.5">
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  <RichMathText text={activeComponent.title} inline />
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                  <div className="text-[11px] font-mono font-bold text-amber-700 uppercase">
                    At DC (f = 0 Hz)
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                    {activeComponent.dcRole.map((point) => (
                      <li key={point}>
                        <RichMathText text={point} inline />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                  <div className="text-[11px] font-mono font-bold text-indigo-700 uppercase">
                    At Midband AC
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                    {activeComponent.acRole.map((point) => (
                      <li key={point}>
                        <RichMathText text={point} inline />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg bg-rose-50/70 border border-rose-200 p-3 space-y-1">
                  <div className="text-[11px] font-mono font-bold text-rose-800 uppercase">
                    If Removed / Faulty
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-800 leading-snug">
                    {activeComponent.ifRemoved.map((point) => (
                      <li key={point}>
                        <RichMathText text={point} inline />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* ==================== SIMPLE WORKING OF CE SUMMARY (ONLY WHEN CE SELECTED) ==================== */}
          {selectedPart === 'ce' && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/35 p-4 sm:p-5 space-y-4">
              <div>
                <div className="text-[11px] font-mono font-bold text-emerald-800 uppercase tracking-wide">
                  Role &amp; Working of Emitter Bypass Capacitor (<MathFormula formula="CE" className="text-emerald-800" />)
                </div>
                <h4 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                  Working of <MathFormula formula="CE" /> (At DC vs. At Midband AC)
                </h4>
              </div>

              {/* Clean 2-Panel Visual Diagram */}
              <div className="rounded-xl bg-white border border-emerald-200/80 p-3">
                <RoleOfCeVisualSvg />
              </div>

              {/* Two Simple Side-by-Side Bullet Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-white border border-amber-200 p-4 space-y-2">
                  <div className="text-xs font-mono font-bold text-amber-800 uppercase">
                    At DC:
                  </div>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                    <li>
                      Capacitor <MathFormula formula="CE" /> behaves as an <strong>open circuit</strong>.
                    </li>
                    <li>
                      DC current flows through <MathFormula formula="RE" />.
                    </li>
                    <li>
                      <MathFormula formula="RE" /> provides thermal and bias stability.
                    </li>
                    <li>
                      The <strong>Q-point remains stable</strong>.
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl bg-white border border-emerald-200 p-4 space-y-2">
                  <div className="text-xs font-mono font-bold text-emerald-800 uppercase">
                    At midband AC frequencies:
                  </div>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                    <li>
                      Capacitor <MathFormula formula="CE" /> behaves approximately as a <strong>short circuit</strong>.
                    </li>
                    <li>
                      AC current bypasses the emitter resistor through <MathFormula formula="CE" />.
                    </li>
                    <li>
                      AC voltage developed across <MathFormula formula="RE" /> is reduced.
                    </li>
                    <li>
                      Negative feedback decreases.
                    </li>
                    <li>
                      <strong>Voltage gain increases.</strong>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: DC ANALYSIS & AC ANALYSIS (STEP-BY-STEP DERIVATIONS)
       * ==================================================================*/}
      <Topic5Derivations
        requestedMode={null}
        onPrimaryModeChange={setAnalysisMode}
      />

      {/* ====================================================================
       * STEP 03: INTERACTIVE DESIGN & 3-REGION FREQUENCY RESPONSE BENCH
       * Appears only when primary tab "3. Laboratory Exercise" is active.
       * Kept mounted with hidden toggle so student readings & progress persist
       * when switching back to DC/AC Analysis to review equations.
       * ==================================================================*/}
      <div className={analysisMode === 'lab' ? 'block' : 'hidden'}>
      <GuidedLabHost
        topicId="1.5"
        liveReadings={{
          avMag: lab.avMag,
          avDb: lab.avDb,
          gmMaPerV: lab.gmMaPerV,
          rpiKohm: lab.rpiKohm,
          riKohm: lab.riKohm,
          roKohm: lab.roKohm,
          fLHz: lab.fLHz,
          fHHz: lab.fHHz,
          bwHz: Math.max(0, lab.fHHz - lab.fLHz),
          cMillerPf: lab.cMillerPf,
        }}
        liveParams={{
          icqMa,
          rcKohm,
          rlKohm,
          cc1Uf,
          ceBypassed,
        }}
        circuitDiagramNode={
          <FullRcBjtSchematicSvg
            selectedPart={selectedPart}
            onSelectPart={setSelectedPart}
          />
        }
        onResetToInitial={() => {
          setIcqMa(1.3);
          setRcKohm(4.7);
          setRlKohm(4.7);
          setCc1Uf(4.7);
          setCc2Uf(4.7);
          setCeUf(100);
          setAcReKohm(1.0);
          setAcBeta(100);
          setVinMv(10);
          setFreqLog(3.0);
          setCeBypassed(true);
        }}
      >
      <section id="t15-step3" className="bg-white rounded border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              3. Laboratory Exercise: RC-Coupled Common-Emitter Amplifier
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Investigate <strong>DC Analysis</strong> (Fixed Bias &amp; Voltage Divider Q-point, DC load line, stability) and <strong>AC Analysis</strong> (coupling/bypass capacitors, logarithmic frequency sweep, and interstage loading).
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Two-Tab Laboratory Switcher: DC Analysis | AC Analysis */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200"
            role="tablist"
            aria-label="Laboratory Exercise Analysis Tabs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={labSubTab === 'dc'}
              onClick={() => setLabSubTab('dc')}
              className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                labSubTab === 'dc'
                  ? 'bg-[#1e3a5f] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-white hover:text-slate-900'
              }`}
            >
              DC Analysis — Biasing &amp; Q-Point
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={labSubTab === 'ac'}
              onClick={() => setLabSubTab('ac')}
              className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                labSubTab === 'ac'
                  ? 'bg-[#1e3a5f] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-white hover:text-slate-900'
              }`}
            >
              AC Analysis — Frequency Response
            </button>
          </div>

          {labSubTab === 'dc' ? (
            <Topic5DcBiasLab />
          ) : (
            <Topic5AcFreqLab
              icqMa={icqMa}
              setIcqMa={setIcqMa}
              rcKohm={rcKohm}
              setRcKohm={setRcKohm}
              rlKohm={rlKohm}
              setRlKohm={setRlKohm}
              cc1Uf={cc1Uf}
              setCc1Uf={setCc1Uf}
              cc2Uf={cc2Uf}
              setCc2Uf={setCc2Uf}
              ceUf={ceUf}
              setCeUf={setCeUf}
              reKohm={acReKohm}
              setReKohm={setAcReKohm}
              beta={acBeta}
              setBeta={setAcBeta}
              vinMv={vinMv}
              setVinMv={setVinMv}
              freqLog={freqLog}
              setFreqLog={setFreqLog}
              ceBypassed={ceBypassed}
              setCeBypassed={setCeBypassed}
              lab={lab}
              onResetDefaults={() => {
                setIcqMa(1.3);
                setRcKohm(4.7);
                setRlKohm(4.7);
                setCc1Uf(4.7);
                setCc2Uf(4.7);
                setCeUf(100);
                setAcReKohm(1.0);
                setAcBeta(100);
                setVinMv(10);
                setFreqLog(3.0);
                setCeBypassed(true);
              }}
            />
          )}
        </div>
      </section>
      </GuidedLabHost>
      </div>
    </div>
  );
};
