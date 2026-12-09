import React, { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Layers,
  MessageSquare,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
  Zap,
} from 'lucide-react';
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';

interface Topic5RcCoupledBjtProps {
  onAskTutor: (prompt: string) => void;
}

type ComponentPartId = 'bias' | 'rc' | 're' | 'ce' | 'cc' | 'q1' | 'rl';

interface ComponentSpec {
  id: ComponentPartId;
  shortLabel: string;
  title: string;
  dcRole: string;
  acRole: string;
  ifRemoved: string;
}

const COMPONENT_SPECS: ComponentSpec[] = [
  {
    id: 'bias',
    shortLabel: 'R1 & R2',
    title: 'Voltage-Divider Bias Resistors (`R1`, `R2`)',
    dcRole:
      'Form a stiff DC voltage divider from `+VCC` to set a stable base voltage `VTh = VCC · R2 / (R1 + R2)` so the transistor stays centered in the Active region regardless of `β` variations.',
    acRole:
      'Because `+VCC` is an AC ground, `R1` and `R2` appear in parallel with the transistor base (`R1 ∥ R2 ∥ rπ`), setting the stage’s AC input resistance `Ri`.',
    ifRemoved:
      'Removing `R1` cuts off base current (`ICQ = 0`); removing `R2` removes voltage-divider stabilization and pushes `Q1` toward saturation.',
  },
  {
    id: 'rc',
    shortLabel: 'RC',
    title: 'Collector Load Resistor (`RC`)',
    dcRole:
      'Drops DC collector voltage (`ICQ · RC`) to place `VCEQ` near `VCC / 2`, allowing maximum symmetrical positive and negative output voltage swing.',
    acRole:
      'Converts the amplified collector AC current (`gm · vπ`) into output voltage (`vo = −gm · vπ · (RC ∥ RL)`). Also sets the stage’s AC output resistance `Ro ≈ RC`.',
    ifRemoved:
      'If `RC` is shorted, the collector stays pinned at `+VCC` (`vo = 0`, zero voltage gain). If `RC` is too large, `Q1` saturates.',
  },
  {
    id: 're',
    shortLabel: 'RE',
    title: 'Emitter Stabilization Resistor (`RE`)',
    dcRole:
      'Provides negative DC feedback: if temperature rises and `ICQ` tries to increase, emitter voltage `VE = IEQ · RE` rises, shrinking `VBE` and automatically pulling `ICQ` back down.',
    acRole:
      'When bypassed by `CE`, `RE` is shorted out for midband AC signals. If left unbypassed, `RE` introduces emitter degeneration—lowering voltage gain but increasing `Ri` and improving linearity.',
    ifRemoved:
      'Removing `RE` eliminates thermal bias stabilization—making the Q-point drift sharply with temperature or transistor `β` spread.',
  },
  {
    id: 'ce',
    shortLabel: 'CE',
    title: 'Emitter Bypass Capacitor (`CE`)',
    dcRole:
      'Acts as an open circuit at DC (`XC → ∞`), allowing `RE` to perform full DC Q-point stabilization without interference.',
    acRole:
      'Acts as an AC short circuit (`XC ≈ 0 Ω`) across `RE` at midband frequencies, grounding the emitter for AC so the amplifier achieves full Common-Emitter voltage gain `Avmid = −gm · (RC ∥ RL)`.',
    ifRemoved:
      'DC Q-point stays completely unchanged, but AC midband voltage gain collapses from `−gm · R\'L` down to roughly `−R\'L / RE` (while `Ri` rises).',
  },
  {
    id: 'cc',
    shortLabel: 'CC1 & CC2',
    title: 'Input & Output Coupling Capacitors (`CC1`, `CC2`)',
    dcRole:
      'Block DC completely (`XC → ∞` at `0 Hz`): `CC1` stops the input source from disturbing `Q1`’s base bias, and `CC2` blocks the high DC collector voltage (`VCEQ`) from entering the load `RL`.',
    acRole:
      'Pass midband AC freely (`XC ≈ 0 Ω`). At very low frequencies, their growing reactance `XC = 1 / (2πf·C)` forms high-pass RC networks that set the lower cutoff frequency `fL`.',
    ifRemoved:
      'Shorting `CC1` or `CC2` lets DC flow into the source or load, destroying the Q-point. Opening them blocks all AC signal transfer (`vo = 0`).',
  },
  {
    id: 'q1',
    shortLabel: 'Q1 (BJT)',
    title: 'Active NPN Bipolar Junction Transistor (`Q1`)',
    dcRole:
      'Biased in the Forward-Active region (`VBE ≈ 0.7 V`, `VCEQ > 0.2 V`) with quiescent current `ICQ`, which directly controls small-signal transconductance `gm = ICQ / VT`.',
    acRole:
      'Provides current amplification (`ic = β · ib = gm · vπ`) with a `180°` phase inversion between base input voltage and collector output voltage.',
    ifRemoved:
      'Without an active transistor, only passive resistors and capacitors remain—making power amplification impossible.',
  },
  {
    id: 'rl',
    shortLabel: 'RL',
    title: 'External AC Load Resistor (`RL`)',
    dcRole:
      'Completely isolated from `Q1`’s DC bias current by `CC2`—carries zero DC current and dissipates zero DC standby power.',
    acRole:
      'Appears in parallel with `RC` for AC signals (`R\'L = RC ∥ RL`). A smaller `RL` pulls `R\'L` down and reduces the loaded midband voltage gain.',
    ifRemoved:
      'Removing `RL` gives the maximum unloaded open-circuit gain `Avo = −gm · RC`; connecting a small `RL` loads the collector down.',
  },
];

interface ConceptCheckQ {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

const TOPIC5_QUESTIONS: ConceptCheckQ[] = [
  {
    id: 'q1-re-ce-pair',
    prompt:
      'Why does a standard RC-coupled Common-Emitter BJT amplifier include BOTH an emitter resistor `RE` AND a parallel emitter bypass capacitor `CE`?',
    options: [
      { id: 'a', label: '`RE` blocks AC signals while `CE` blocks DC current.' },
      {
        id: 'b',
        label: '`RE` stabilizes the DC Q-point via negative feedback, while `CE` shorts `RE` for midband AC to preserve high voltage gain.',
      },
      { id: 'c', label: 'Both `RE` and `CE` act together to boost the upper cutoff frequency `fH`.' },
      { id: 'd', label: '`CE` sets the DC collector voltage `VCEQ` near `VCC / 2`.' },
    ],
    correctId: 'b',
    explanation:
      'At DC, `CE` is an open circuit so `RE` provides negative DC feedback to stabilize `ICQ`. At midband AC, `CE` is an AC short circuit across `RE` so the emitter is grounded for AC, preventing AC degeneration from dropping the voltage gain.',
  },
  {
    id: 'q2-gain-calc',
    prompt:
      'A bypassed RC-coupled BJT amplifier is biased at `ICQ = 1.3 mA` (`VT = 26 mV`), with `RC = 4 kΩ` and `RL = 4 kΩ`. Neglecting `ro`, what is its midband voltage gain `Avmid`?',
    options: [
      { id: 'a', label: '`Avmid = −200 V/V`' },
      { id: 'b', label: '`Avmid = −100 V/V` (`180°` inverted)' },
      { id: 'c', label: '`Avmid = +100 V/V` (in-phase)' },
      { id: 'd', label: '`Avmid = −50 V/V`' },
    ],
    correctId: 'b',
    explanation:
      'First compute `gm = ICQ / VT = 1.3 mA / 26 mV = 50 mA/V`. Next find the effective AC collector load `R\'L = RC ∥ RL = 4 kΩ ∥ 4 kΩ = 2 kΩ`. Therefore `Avmid = −gm · R\'L = −(50 mA/V)(2 kΩ) = −100 V/V` (minus sign denotes `180°` phase inversion).',
  },
  {
    id: 'q3-high-freq',
    prompt:
      'In an RC-coupled BJT amplifier, what physical mechanism causes the voltage gain to roll off in the **high-frequency region (`f > fH`)**?',
    options: [
      { id: 'a', label: 'Coupling capacitors `CC1` and `CC2` become open circuits.' },
      { id: 'b', label: 'The emitter bypass capacitor `CE` loses its DC voltage.' },
      {
        id: 'c',
        label: 'Internal BJT junction capacitances (`Cπ` and Miller-multiplied `Cµ`) and stray capacitances shunt high-frequency AC current to ground.',
      },
      { id: 'd', label: 'Bias resistors `R1` and `R2` increase in resistance with frequency.' },
    ],
    correctId: 'c',
    explanation:
      'At high frequencies, `CC1`, `CC2`, and `CE` are dead shorts—they do NOT cause high-frequency roll-off. Instead, tiny internal transistor capacitances (`Cπ` and Miller-magnified `Cµ`) develop low reactance and bypass the high-frequency signal to AC ground.',
  },
  {
    id: 'q4-open-ce',
    prompt:
      'During a lab experiment, the emitter bypass capacitor `CE` accidentally becomes open-circuited (disconnected). What happens to the amplifier?',
    options: [
      { id: 'a', label: 'The transistor goes into cutoff (`ICQ = 0`).' },
      {
        id: 'b',
        label: 'DC Q-point (`ICQ, VCEQ`) stays unchanged, midband AC gain `|Avmid|` drops sharply, and input resistance `Ri` increases.',
      },
      { id: 'c', label: 'Midband AC gain increases and phase shift changes from `180°` to `0°`.' },
      { id: 'd', label: 'DC supply current doubles and `RC` overheats.' },
    ],
    correctId: 'b',
    explanation:
      'Because `CE` is already an open circuit at DC, removing it has zero effect on `ICQ` or `VCEQ`. For AC, however, `RE` is now unbypassed—creating AC emitter degeneration that raises `Ri` toward `R1 ∥ R2 ∥ [rπ + (β+1)·RE]` and cuts voltage gain dramatically to `≈ −(RC ∥ RL) / RE`.',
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

      {/* Input Signal vi */}
      <circle cx="56" cy="156" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
      <path d="M 47 156 Q 51.5 148 56 156 T 65 156" fill="none" stroke="#4f46e5" strokeWidth="1.8" />
      <line x1="56" y1="172" x2="56" y2="282" stroke="#334155" strokeWidth="1.6" />
      <text x="56" y="132" textAnchor="middle" fill="#4f46e5" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vi', 11.5)}
      </text>

      {/* Input Coupling Capacitor CC1 (Clickable) */}
      <g className="cursor-pointer" onClick={() => onSelectPart('cc')}>
        {isHi('cc') && (
          <rect x="92" y="130" width="56" height="52" rx="8" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.4" strokeDasharray="4 3" />
        )}
        <line x1="72" y1="156" x2="112" y2="156" stroke={strokeFor('cc')} strokeWidth={weightFor('cc')} />
        <line x1="112" y1="140" x2="112" y2="172" stroke={strokeFor('cc', '#0284c7')} strokeWidth="3.2" />
        <line x1="124" y1="140" x2="124" y2="172" stroke={strokeFor('cc', '#0284c7')} strokeWidth="3.2" />
        <line x1="124" y1="156" x2="196" y2="156" stroke={strokeFor('cc')} strokeWidth={weightFor('cc')} />
        <text x="118" y="126" textAnchor="middle" fill={strokeFor('cc', '#0369a1')} fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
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
      <text x="255" y="149" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">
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

export const Topic5RcCoupledBjt: React.FC<Topic5RcCoupledBjtProps> = ({
  onAskTutor,
}) => {
  // Step 01: Selected component inspector
  const [selectedPart, setSelectedPart] = useState<ComponentPartId>('ce');

  // Step 02: DC vs AC Small-Signal Equivalent switcher
  const [analysisTab, setAnalysisTab] = useState<'dc' | 'ac'>('ac');

  // Step 03: Interactive RC-Coupled BJT Design & Frequency Response Lab
  const [icqMa, setIcqMa] = useState<number>(1.3); // mA -> gm = 50 mA/V at VT = 26 mV
  const [rcKohm, setRcKohm] = useState<number>(4.7); // kΩ
  const [rlKohm, setRlKohm] = useState<number>(4.7); // kΩ
  const [cc1Uf, setCc1Uf] = useState<number>(4.7); // µF
  const [ceBypassed, setCeBypassed] = useState<boolean>(true); // CE connected vs removed

  // Step 04: Concept Check state
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const activeComponent =
    COMPONENT_SPECS.find((c) => c.id === selectedPart) ?? COMPONENT_SPECS[0];

  // Live BJT small-signal & frequency-response physics
  const lab = useMemo(() => {
    const beta = 100;
    const vtMv = 26;
    const r1Kohm = 47;
    const r2Kohm = 10;
    const reKohm = 1.0;
    const rbKohm = (r1Kohm * r2Kohm) / (r1Kohm + r2Kohm); // 8.25 kΩ

    const gmMaPerV = icqMa / (vtMv / 1000); // mA/V
    const rpiKohm = beta / gmMaPerV; // kΩ

    const rlEffKohm = (rcKohm * rlKohm) / (rcKohm + rlKohm); // R'L = RC || RL

    // Input resistance Ri & midband voltage gain Avmid
    let riBaseKohm = rpiKohm;
    let avMag = gmMaPerV * rlEffKohm;
    if (!ceBypassed) {
      riBaseKohm = rpiKohm + (beta + 1) * reKohm;
      avMag = (gmMaPerV * rlEffKohm) / (1 + gmMaPerV * reKohm);
    }
    const riKohm = (rbKohm * riBaseKohm) / (rbKohm + riBaseKohm);
    const avDb = 20 * Math.log10(Math.max(avMag, 1e-4));

    // Lower cutoff fL dominated by input coupling network (Rs=600 Ω + Ri) with CC1
    const rsOhm = 600;
    const rInLoopOhm = rsOhm + riKohm * 1000;
    const fLInputHz = 1 / (2 * Math.PI * rInLoopOhm * (cc1Uf * 1e-6));
    // Output coupling cap CC2 = 4.7 µF with (RC + RL)
    const fLOutHz = 1 / (2 * Math.PI * (rcKohm + rlKohm) * 1000 * 4.7e-6);
    const fLHz = Math.sqrt(fLInputHz * fLInputHz + fLOutHz * fLOutHz);

    // High-frequency Miller cutoff fH (typical BJT Cπ = 12 pF, Cµ = 2 pF, Rsig' = Rs || Ri)
    const cPiPf = 12;
    const cMuPf = 2;
    const cMillerPf = cMuPf * (1 + avMag);
    const cTotalInPf = cPiPf + cMillerPf;
    const rSigEffOhm = (rsOhm * (riKohm * 1000)) / (rsOhm + riKohm * 1000);
    const fHHz = 1 / (2 * Math.PI * rSigEffOhm * (cTotalInPf * 1e-12));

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
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const logF = 0 + frac * 7; // 1 Hz to 10 MHz
      const f = Math.pow(10, logF);
      const low = 1 / Math.sqrt(1 + Math.pow(fLHz / f, 2));
      const high = 1 / Math.sqrt(1 + Math.pow(f / fHHz, 2));
      const db = avDb + 20 * Math.log10(Math.max(low * high, 1e-4));
      const x = x0 + frac * w;
      const y = dbToY(db);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }

    const fLX = Math.max(x0 + 4, Math.min(x0 + w - 4, x0 + (Math.log10(Math.max(1, fLHz)) / 7) * w));
    const fHX = Math.max(x0 + 4, Math.min(x0 + w - 4, x0 + (Math.log10(Math.max(1, fHHz)) / 7) * w));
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
      cMillerPf,
      bodePath: pts.join(' '),
      fLX,
      fHX,
      midY,
      minus3Y,
    };
  }, [icqMa, rcKohm, rlKohm, cc1Uf, ceBypassed]);

  const fmtFreq = (hz: number) =>
    hz >= 1e6
      ? `${(hz / 1e6).toFixed(2)} MHz`
      : hz >= 1e3
      ? `${(hz / 1e3).toFixed(1)} kHz`
      : `${hz.toFixed(1)} Hz`;

  const answeredCount = Object.keys(answers).length;
  const correctCount = TOPIC5_QUESTIONS.filter(
    (q) => answers[q.id] === q.correctId
  ).length;

  return (
    <div className="space-y-8">
      {/* ==================== PAGE HERO HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            1.5 RC Coupled Amplifier using BJT
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            Complete engineering analysis of the classic voltage-divider biased Common-Emitter RC-coupled BJT amplifier—from component roles and DC Q-point biasing to the hybrid-π midband model and 3-region frequency response.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Walk me step-by-step through the DC biasing, midband small-signal hybrid-π analysis, and low/mid/high frequency response of a single-stage RC-coupled Common-Emitter BJT amplifier.'
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors whitespace-nowrap shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          Ask AI Tutor about Topic 1.5
        </button>
      </div>

      {/* ==================== 4-STEP LECTURE FLOW STRIP ==================== */}
      <nav
        aria-label="Topic 1.5 classroom flow"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
      >
        {[
          { id: 't15-step1', step: 'STEP 1', title: 'Circuit & Component Roles' },
          { id: 't15-step2', step: 'STEP 2', title: 'DC vs. AC Hybrid-π Model' },
          { id: 't15-step3', step: 'STEP 3', title: 'Live Gain & Frequency Lab' },
          { id: 't15-step4', step: 'STEP 4', title: 'Classroom Concept Check' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              document
                .getElementById(item.id)
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="text-left rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors"
          >
            <div className="text-[11px] font-mono font-bold text-indigo-600">
              {item.step}
            </div>
            <div className="text-xs sm:text-sm font-semibold text-slate-900 mt-0.5 truncate">
              {item.title}
            </div>
          </button>
        ))}
      </nav>

      {/* ====================================================================
       * STEP 01: COMPLETE CIRCUIT & INTERACTIVE COMPONENT ROLE INSPECTOR
       * ==================================================================*/}
      <section id="t15-step1" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-4 bg-slate-50/80 border-b border-slate-200 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-0.5">
              STEP 01 · ANATOMY OF THE RC-COUPLED BJT AMPLIFIER
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Click Any Component to Inspect Its DC Role, AC Role &amp; Failure Impact
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Interactive Schematic Inspector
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
                className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold transition-colors ${
                  selectedPart === comp.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50'
                }`}
              >
                {comp.shortLabel}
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
                Tip: Click directly on any resistor, capacitor, or transistor in the diagram above.
              </p>
            </div>

            {/* Right: Inspector Card */}
            <div className="xl:col-span-5 space-y-3">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  <RichMathText text={activeComponent.title} inline />
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                  <div className="text-[10px] font-mono font-bold text-amber-700 uppercase">
                    DC Biasing Role (f = 0 Hz)
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <RichMathText text={activeComponent.dcRole} inline />
                  </p>
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                  <div className="text-[10px] font-mono font-bold text-indigo-700 uppercase">
                    Midband AC Signal Role
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <RichMathText text={activeComponent.acRole} inline />
                  </p>
                </div>

                <div className="rounded-lg bg-rose-50/70 border border-rose-200 p-3 space-y-1">
                  <div className="text-[10px] font-mono font-bold text-rose-800 uppercase">
                    What Happens If Removed / Faulty?
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                    <RichMathText text={activeComponent.ifRemoved} inline />
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: DC BIAS EQUIVALENT vs. MIDBAND AC HYBRID-π EQUIVALENT
       * ==================================================================*/}
      <section id="t15-step2" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
              STEP 02 · TWO-STEP ENGINEERING ANALYSIS (SUPERPOSITION)
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              DC Equivalent Circuit (Q-Point) vs. AC Hybrid-π Small-Signal Model
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Every BJT amplifier is analyzed in two clean passes: first find the DC operating point (<MathFormula formula="ICQ, VCEQ" />) with all capacitors open, then replace <MathFormula formula="Q1" /> with its hybrid-π model and ground <MathFormula formula="VCC" /> to compute midband <MathFormula formula="Ri, Ro" />, and <MathFormula formula="Avmid" />.
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg shrink-0 self-start lg:self-auto"
            role="tablist"
            aria-label="DC and AC equivalent circuit analysis"
          >
            <button
              type="button"
              role="tab"
              aria-selected={analysisTab === 'dc'}
              onClick={() => setAnalysisTab('dc')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                analysisTab === 'dc'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1. DC Equivalent (Caps Open)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={analysisTab === 'ac'}
              onClick={() => setAnalysisTab('ac')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                analysisTab === 'ac'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2. AC Hybrid-π (Caps Short)
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {analysisTab === 'dc' ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* DC Equivalent SVG */}
              <div className="xl:col-span-6 rounded-xl border border-amber-200 bg-amber-50/35 p-4 space-y-2">
                <div className="text-xs font-mono font-bold text-amber-900 inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-600" />
                  DC EQUIVALENT: <MathFormula formula="CC1, CC2, CE" className="text-amber-900" /> = OPEN CIRCUITS
                </div>

                <svg
                  viewBox="0 0 540 220"
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Thévenin DC equivalent circuit of voltage-divider biased BJT stage showing VTh, RTh, Q1, RC, RE, and VCC"
                >
                  {/* +VCC */}
                  <line x1="270" y1="22" x2="380" y2="22" stroke="#b91c1c" strokeWidth="2.2" />
                  <text x="388" y="26" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    +{renderSvgNotation('VCC', 11.5)}
                  </text>

                  {/* GND */}
                  <line x1="56" y1="196" x2="464" y2="196" stroke="#334155" strokeWidth="2" />

                  {/* Thévenin VTh + RTh */}
                  <circle cx="96" cy="144" r="18" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="96" y="148" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('VTh', 10.5)}
                  </text>
                  <line x1="96" y1="162" x2="96" y2="196" stroke="#334155" strokeWidth="1.8" />
                  <line x1="96" y1="126" x2="96" y2="108" stroke="#334155" strokeWidth="1.8" />
                  <line x1="96" y1="108" x2="148" y2="108" stroke="#334155" strokeWidth="1.8" />
                  <rect x="148" y="98" width="48" height="20" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
                  <text x="172" y="91" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('RTh = R1 ∥ R2', 10.5)}
                  </text>
                  <line x1="196" y1="108" x2="294" y2="108" stroke="#334155" strokeWidth="1.8" />
                  <text x="242" y="102" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('IBQ', 10)} →
                  </text>

                  {/* RC */}
                  <line x1="340" y1="22" x2="340" y2="44" stroke="#334155" strokeWidth="1.8" />
                  <rect x="330" y="44" width="20" height="36" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
                  <text x="358" y="66" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('RC', 10.5)}
                  </text>
                  <line x1="340" y1="80" x2="340" y2="92" stroke="#334155" strokeWidth="1.8" />
                  <text x="356" y="92" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    ↓ {renderSvgNotation('ICQ', 10)}
                  </text>

                  {/* Q1 */}
                  <circle cx="316" cy="108" r="24" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
                  <line x1="305" y1="94" x2="305" y2="122" stroke="#0f172a" strokeWidth="2.8" />
                  <line x1="292" y1="108" x2="305" y2="108" stroke="#334155" strokeWidth="1.8" />
                  <line x1="305" y1="101" x2="340" y2="90" stroke="#334155" strokeWidth="1.8" />
                  <line x1="305" y1="115" x2="340" y2="126" stroke="#334155" strokeWidth="1.8" />
                  <polygon points="331,120 338,126 329,127" fill="#0f172a" />

                  {/* RE */}
                  <line x1="340" y1="126" x2="340" y2="146" stroke="#334155" strokeWidth="1.8" />
                  <rect x="330" y="146" width="20" height="34" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
                  <text x="358" y="167" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('RE', 10.5)} ({renderSvgNotation('CE', 10)} Open)
                  </text>
                  <line x1="340" y1="180" x2="340" y2="196" stroke="#334155" strokeWidth="1.8" />
                </svg>
              </div>

              {/* DC Formulas */}
              <div className="xl:col-span-6 space-y-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                  <div className="text-sm font-bold text-slate-900">
                    4-Step DC Q-Point &amp; Small-Signal Parameter Extraction
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm">
                    <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap justify-between gap-2">
                      <span className="font-semibold text-slate-600">1. Base Thévenin:</span>
                      <MathFormula formula="VTh = VCC · R2 / (R1 + R2)   |   RTh = R1 ∥ R2" />
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap justify-between gap-2">
                      <span className="font-semibold text-slate-600">2. Base &amp; Collector Current:</span>
                      <MathFormula formula="IBQ = (VTh − VBE) / [RTh + (β + 1)·RE]   |   ICQ = β·IBQ" />
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap justify-between gap-2">
                      <span className="font-semibold text-slate-600">3. Collector-Emitter Voltage:</span>
                      <MathFormula formula="VCEQ = VCC − ICQ·(RC + RE)" />
                    </div>
                    <div className="rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-2 flex flex-wrap justify-between gap-2">
                      <span className="font-semibold text-indigo-800">4. Bridge to AC Model:</span>
                      <MathFormula formula="gm = ICQ / VT   |   rπ = β / gm   (VT ≈ 26 mV)" className="text-indigo-950" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* AC Hybrid-π SVG */}
              <div className="xl:col-span-6 rounded-xl border border-indigo-200 bg-indigo-50/35 p-4 space-y-2">
                <div className="text-xs font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                  MIDBAND AC HYBRID-π MODEL (<MathFormula formula="VCC" className="text-indigo-900" /> = AC GND, <MathFormula formula="CC1, CC2, CE" className="text-indigo-900" /> = SHORTS)
                </div>

                <svg
                  viewBox="0 0 580 210"
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Midband AC hybrid-pi equivalent circuit of a Common-Emitter RC-coupled BJT amplifier showing R1 parallel R2, r-pi, dependent current source gm times v-pi, RC, and RL"
                >
                  {/* Common Emitter / AC Ground Bus */}
                  <line x1="28" y1="176" x2="552" y2="176" stroke="#334155" strokeWidth="2.2" />
                  <text x="290" y="196" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    EMITTER (E) = COMMON AC GROUND (VIA {renderSvgNotation('CE', 10)})
                  </text>

                  {/* Input node vi */}
                  <circle cx="44" cy="72" r="4" fill="#4f46e5" />
                  <text x="44" y="60" textAnchor="middle" fill="#4f46e5" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('vi', 11.5)}
                  </text>
                  <line x1="44" y1="72" x2="210" y2="72" stroke="#4f46e5" strokeWidth="2" />

                  {/* RB = R1 || R2 */}
                  <line x1="114" y1="72" x2="114" y2="100" stroke="#334155" strokeWidth="1.8" />
                  <rect x="104" y="100" width="20" height="44" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
                  <line x1="114" y1="144" x2="114" y2="176" stroke="#334155" strokeWidth="1.8" />
                  <text x="114" y="54" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('R1 ∥ R2', 10)}
                  </text>

                  {/* rπ */}
                  <line x1="210" y1="72" x2="210" y2="100" stroke="#4f46e5" strokeWidth="2" />
                  <rect x="200" y="100" width="20" height="44" rx="3" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <line x1="210" y1="144" x2="210" y2="176" stroke="#4f46e5" strokeWidth="2" />
                  <text x="230" y="118" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('rπ', 11.5)}
                  </text>
                  <text x="230" y="136" fill="#4f46e5" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    + {renderSvgNotation('vπ', 10.5)} −
                  </text>

                  {/* Dependent Current Source gm·vπ (Diamond) */}
                  <line x1="340" y1="72" x2="340" y2="98" stroke="#059669" strokeWidth="2" />
                  <polygon points="340,98 362,124 340,150 318,124" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
                  {/* Downward current arrow */}
                  <line x1="340" y1="110" x2="340" y2="136" stroke="#059669" strokeWidth="2.2" />
                  <polygon points="335,131 345,131 340,140" fill="#059669" />
                  <line x1="340" y1="150" x2="340" y2="176" stroke="#059669" strokeWidth="2" />
                  <text x="340" y="56" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('gm·vπ', 11.5)}
                  </text>

                  {/* Collector bus to RC and RL */}
                  <line x1="340" y1="72" x2="538" y2="72" stroke="#059669" strokeWidth="2" />

                  {/* RC */}
                  <line x1="422" y1="72" x2="422" y2="100" stroke="#334155" strokeWidth="1.8" />
                  <rect x="412" y="100" width="20" height="44" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
                  <line x1="422" y1="144" x2="422" y2="176" stroke="#334155" strokeWidth="1.8" />
                  <text x="422" y="56" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('RC', 11)}
                  </text>

                  {/* RL */}
                  <line x1="494" y1="72" x2="494" y2="100" stroke="#059669" strokeWidth="1.8" />
                  <rect x="484" y="100" width="20" height="44" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
                  <line x1="494" y1="144" x2="494" y2="176" stroke="#059669" strokeWidth="1.8" />
                  <text x="494" y="56" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('RL', 11)}
                  </text>

                  {/* Output node vo */}
                  <circle cx="538" cy="72" r="4" fill="#059669" />
                  <text x="538" y="58" textAnchor="middle" fill="#059669" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {renderSvgNotation('vo', 11.5)}
                  </text>
                </svg>
              </div>

              {/* Midband AC Equations */}
              <div className="xl:col-span-6 space-y-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                  <div className="text-sm font-bold text-slate-900">
                    Midband Performance Equations (Bypassed vs. Unbypassed <MathFormula formula="RE" />)
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm">
                    <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap justify-between gap-2">
                      <span className="font-semibold text-slate-600">Input Resistance:</span>
                      <MathFormula formula="Ri = R1 ∥ R2 ∥ rπ" />
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap justify-between gap-2">
                      <span className="font-semibold text-slate-600">Output Resistance:</span>
                      <MathFormula formula="Ro = RC ∥ ro ≈ RC" />
                    </div>
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 flex flex-wrap justify-between gap-2">
                      <span className="font-semibold text-emerald-800">Bypassed Gain (<MathFormula formula="CE" className="text-emerald-900" /> in):</span>
                      <MathFormula formula="Avmid = −gm · (RC ∥ RL)" className="text-emerald-950" />
                    </div>
                    <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 flex flex-wrap justify-between gap-2">
                      <span className="font-semibold text-amber-800">Unbypassed (<MathFormula formula="CE" className="text-amber-900" /> out):</span>
                      <MathFormula formula="Avmid = −gm·(RC ∥ RL) / (1 + gm·RE) ≈ −(RC ∥ RL) / RE" className="text-amber-950" />
                    </div>
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900 text-slate-100 px-3.5 py-2.5 text-xs leading-relaxed">
                  <strong>Why the Minus Sign?</strong> Because <MathFormula formula="gm·vπ" className="text-white" /> pulls current <em>downward</em> out of the collector node, a positive rise in <MathFormula formula="vi" className="text-white" /> pushes <MathFormula formula="vo" className="text-white" /> downward—creating a <strong>180° phase inversion</strong>.
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
       * STEP 03: INTERACTIVE DESIGN & 3-REGION FREQUENCY RESPONSE BENCH
       * ==================================================================*/}
      <section id="t15-step3" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
              STEP 03 · INTERACTIVE DESIGN &amp; 3-REGION FREQUENCY RESPONSE BENCH
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Tune Bias Current, Load, Coupling Capacitor &amp; Bypass Switch Live
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Adjust the sliders below and toggle <MathFormula formula="CE" /> to watch midband gain, input resistance, lower cutoff <MathFormula formula="fL" />, and Miller-limited upper cutoff <MathFormula formula="fH" /> update in real time.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCeBypassed((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto ${
              ceBypassed
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Bypass Cap <MathFormula formula="CE" className={ceBypassed ? 'text-emerald-900' : 'text-amber-900'} />:{' '}
            <strong>{ceBypassed ? 'CONNECTED' : 'REMOVED (UNBYPASSED)'}</strong>
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Live Readout KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 p-3.5">
              <div className="text-[10px] font-mono font-bold text-indigo-700 uppercase">
                Midband Gain <MathFormula formula="|Avmid|" className="normal-case text-indigo-700" />
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-indigo-950 tabular-nums">
                {lab.avMag.toFixed(1)} V/V
              </div>
              <div className="text-[11px] font-mono text-indigo-700 mt-0.5">
                {lab.avDb.toFixed(1)} dB · 180° Inv.
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                Hybrid-π (<MathFormula formula="gm, rπ" className="normal-case text-slate-600" />)
              </div>
              <div className="mt-1 text-base font-bold font-mono text-slate-900 tabular-nums">
                {lab.gmMaPerV.toFixed(0)} mA/V
              </div>
              <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                <MathFormula formula="rπ" /> = {lab.rpiKohm.toFixed(2)} kΩ
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                Impedances (<MathFormula formula="Ri, Ro" className="normal-case text-slate-600" />)
              </div>
              <div className="mt-1 text-base font-bold font-mono text-slate-900 tabular-nums">
                {lab.riKohm.toFixed(2)} kΩ
              </div>
              <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                <MathFormula formula="Ro" /> ≈ {lab.roKohm.toFixed(1)} kΩ
              </div>
            </div>

            <div className="rounded-xl bg-sky-50/60 border border-sky-200 p-3.5">
              <div className="text-[10px] font-mono font-bold text-sky-800 uppercase">
                Lower Cutoff <MathFormula formula="fL" className="normal-case text-sky-800" />
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-sky-950 tabular-nums">
                {fmtFreq(lab.fLHz)}
              </div>
              <div className="text-[11px] font-mono text-sky-700 mt-0.5">
                Set by <MathFormula formula="CC1, CC2" className="text-sky-700" />
              </div>
            </div>

            <div className="rounded-xl bg-amber-50/60 border border-amber-200 p-3.5">
              <div className="text-[10px] font-mono font-bold text-amber-800 uppercase">
                Upper Cutoff <MathFormula formula="fH" className="normal-case text-amber-800" />
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-amber-950 tabular-nums">
                {fmtFreq(lab.fHHz)}
              </div>
              <div className="text-[11px] font-mono text-amber-800 mt-0.5">
                <MathFormula formula="CM,in" className="text-amber-800" /> = {lab.cMillerPf.toFixed(0)} pF
              </div>
            </div>
          </div>

          {/* Sliders + Live 3-Region Bode Graph */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Sliders */}
            <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-4">
              <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                CIRCUIT PARAMETERS (<MathFormula formula="β = 100" />, <MathFormula formula="RE = 1.0 kΩ" />)
              </div>

              <div className="space-y-3.5">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t15-icq">DC Bias Current <MathFormula formula="ICQ" /></label>
                    <span className="font-mono font-bold text-indigo-700 tabular-nums">{icqMa.toFixed(1)} mA</span>
                  </div>
                  <input
                    id="t15-icq"
                    type="range"
                    min={0.5}
                    max={4.0}
                    step={0.1}
                    value={icqMa}
                    onChange={(e) => setIcqMa(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t15-rc">Collector Resistor <MathFormula formula="RC" /></label>
                    <span className="font-mono font-bold text-slate-800 tabular-nums">{rcKohm.toFixed(1)} kΩ</span>
                  </div>
                  <input
                    id="t15-rc"
                    type="range"
                    min={1.0}
                    max={10.0}
                    step={0.1}
                    value={rcKohm}
                    onChange={(e) => setRcKohm(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t15-rl">External Load <MathFormula formula="RL" /></label>
                    <span className="font-mono font-bold text-emerald-700 tabular-nums">{rlKohm.toFixed(1)} kΩ</span>
                  </div>
                  <input
                    id="t15-rl"
                    type="range"
                    min={1.0}
                    max={20.0}
                    step={0.5}
                    value={rlKohm}
                    onChange={(e) => setRlKohm(parseFloat(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="t15-cc1">Input Coupling Cap <MathFormula formula="CC1" /></label>
                    <span className="font-mono font-bold text-sky-700 tabular-nums">{cc1Uf.toFixed(1)} µF</span>
                  </div>
                  <input
                    id="t15-cc1"
                    type="range"
                    min={0.5}
                    max={22}
                    step={0.5}
                    value={cc1Uf}
                    onChange={(e) => setCc1Uf(parseFloat(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-white border border-slate-200 px-3 py-2.5 text-xs text-slate-700 leading-relaxed">
                <strong>Notice Gain–Bandwidth Trade-Off:</strong> Increasing <MathFormula formula="ICQ" /> or <MathFormula formula="RC" /> raises midband gain <MathFormula formula="|Avmid|" />, which enlarges Miller capacitance <MathFormula formula="CM,in = Cµ(1 + |Avmid|)" /> and pulls <MathFormula formula="fH" /> lower!
              </div>
            </div>

            {/* Live 3-Region Bode Plot */}
            <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-indigo-600" />
                  3-REGION FREQUENCY RESPONSE (1 Hz TO 10 MHz)
                </span>
                <span className="font-mono text-indigo-700 font-semibold">
                  BW ≈ {fmtFreq(Math.max(0, lab.fHHz - lab.fLHz))}
                </span>
              </div>

              <svg
                viewBox="0 0 600 218"
                className="w-full h-auto block"
                role="img"
                aria-label="Live Bode frequency response plot of the single-stage RC-coupled BJT amplifier showing low-frequency roll-off, flat midband, and high-frequency Miller roll-off"
              >
                {/* Midband highlight zone between fL and fH */}
                <rect
                  x={lab.fLX}
                  y="24"
                  width={Math.max(4, lab.fHX - lab.fLX)}
                  height="154"
                  fill="#eef2ff"
                  opacity="0.7"
                />

                {/* Horizontal dB gridlines */}
                {[0, 15, 30, 45].map((db) => {
                  const y = 178 - (db / 55) * (178 - 30);
                  return (
                    <g key={db}>
                      <line x1="54" y1={y} x2="578" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                      <text x="46" y={y + 3.5} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                        {db} dB
                      </text>
                    </g>
                  );
                })}

                {/* -3 dB line */}
                <line x1="54" y1={lab.minus3Y} x2="578" y2={lab.minus3Y} stroke="#dc2626" strokeWidth="1.2" strokeDasharray="4 3" />

                {/* Frequency ticks */}
                {[
                  { log: 0, label: '1 Hz' },
                  { log: 1, label: '10 Hz' },
                  { log: 2, label: '100 Hz' },
                  { log: 3, label: '1 kHz' },
                  { log: 4, label: '10 kHz' },
                  { log: 5, label: '100 kHz' },
                  { log: 6, label: '1 MHz' },
                  { log: 7, label: '10 MHz' },
                ].map((t) => {
                  const x = 54 + (t.log / 7) * 524;
                  return (
                    <g key={t.label}>
                      <line x1={x} y1="24" x2={x} y2="178" stroke="#f1f5f9" strokeWidth="1" />
                      <text x={x} y="194" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                        {t.label}
                      </text>
                    </g>
                  );
                })}

                {/* Axes */}
                <line x1="54" y1="178" x2="578" y2="178" stroke="#334155" strokeWidth="1.8" />
                <line x1="54" y1="22" x2="54" y2="178" stroke="#334155" strokeWidth="1.8" />

                {/* Vertical drop lines at fL and fH */}
                <line x1={lab.fLX} y1={lab.minus3Y} x2={lab.fLX} y2="178" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="3 3" />
                <line x1={lab.fHX} y1={lab.minus3Y} x2={lab.fHX} y2="178" stroke="#d97706" strokeWidth="1.4" strokeDasharray="3 3" />

                {/* Bode magnitude curve */}
                <path d={lab.bodePath} fill="none" stroke="#4f46e5" strokeWidth="3.2" strokeLinejoin="round" />

                {/* Cutoff dots */}
                <circle cx={lab.fLX} cy={lab.minus3Y} r="4.5" fill="#0284c7" />
                <circle cx={lab.fHX} cy={lab.minus3Y} r="4.5" fill="#d97706" />

                {/* Midband region label */}
                <text
                  x={(lab.fLX + lab.fHX) / 2}
                  y={Math.max(38, lab.midY - 8)}
                  textAnchor="middle"
                  fill="#312e81"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  MIDBAND ({lab.avDb.toFixed(1)} dB)
                </text>

                <text x={lab.fLX + 6} y="168" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('fL', 9.5)}
                </text>
                <text x={lab.fHX - 6} y="168" textAnchor="end" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('fH', 9.5)}
                </text>

                <text x="578" y="211" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                  Frequency f (Logarithmic Scale) →
                </text>
              </svg>

              {/* 3-Region Dominant Physics Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] pt-1">
                <div className="rounded-lg bg-sky-50/70 border border-sky-200 px-3 py-2">
                  <div className="font-mono font-bold text-sky-800">1. LOW FREQ (<MathFormula formula="f < fL" className="text-sky-800" />)</div>
                  <p className="text-slate-700 mt-0.5 leading-snug">
                    External <MathFormula formula="CC1, CC2, CE" /> reactance rises → gain rolls off.
                  </p>
                </div>
                <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 px-3 py-2">
                  <div className="font-mono font-bold text-indigo-800">2. MIDBAND (<MathFormula formula="fL < f < fH" className="text-indigo-800" />)</div>
                  <p className="text-slate-700 mt-0.5 leading-snug">
                    External caps short, internal caps open → flat gain <MathFormula formula="Avmid" />.
                  </p>
                </div>
                <div className="rounded-lg bg-amber-50/70 border border-amber-200 px-3 py-2">
                  <div className="font-mono font-bold text-amber-800">3. HIGH FREQ (<MathFormula formula="f > fH" className="text-amber-800" />)</div>
                  <p className="text-slate-700 mt-0.5 leading-snug">
                    Internal <MathFormula formula="Cπ" /> &amp; Miller <MathFormula formula="Cµ" /> shunt signal → gain rolls off.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 04: TOPIC 1.5 CLASSROOM CONCEPT CHECK
       * ==================================================================*/}
      <section id="t15-step4" className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-0.5">
              STEP 04 · CLASSROOM WRAP-UP &amp; CONCEPT CHECK
            </p>
            <h3 className="text-lg font-bold text-slate-900">
              Topic 1.5 Mastery Check ({correctCount} / {TOPIC5_QUESTIONS.length} Correct)
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Poll the class on each question before selecting an option to reveal the step-by-step verification.
            </p>
          </div>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Check
            </button>
          )}
        </div>

        <div className="space-y-4">
          {TOPIC5_QUESTIONS.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctId;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3"
              >
                <div className="text-sm font-semibold text-slate-900 leading-relaxed">
                  <span className="font-mono text-indigo-600 mr-2">Q{idx + 1}.</span>
                  <RichMathText text={q.prompt} inline />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {q.options.map((opt) => {
                    const selected = chosen === opt.id;
                    const showRight = chosen && opt.id === q.correctId;
                    const showWrong = selected && opt.id !== q.correctId;

                    let btnStyle =
                      'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40';
                    if (showRight) {
                      btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                    } else if (showWrong) {
                      btnStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors flex items-start gap-2 ${btnStyle}`}
                      >
                        <span className="font-mono font-bold uppercase text-[11px] mt-0.5 shrink-0">
                          {opt.id})
                        </span>
                        <span className="leading-snug">
                          <RichMathText text={opt.label} inline />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {chosen && (
                  <div
                    className={`rounded-lg px-3.5 py-2.5 text-xs leading-relaxed flex items-start gap-2 ${
                      isCorrect
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-950'
                        : 'bg-rose-50 border border-rose-200 text-rose-950'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <strong>{isCorrect ? 'Correct! ' : 'Check again: '}</strong>
                      <RichMathText text={q.explanation} inline />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
