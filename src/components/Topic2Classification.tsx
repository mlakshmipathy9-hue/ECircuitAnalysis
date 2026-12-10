import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  CheckCircle2,
  Cpu,
  Layers,
  MessageSquare,
  Pause,
  Play,
  Radio,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';

interface Topic2ClassificationProps {
  onAskTutor: (prompt: string) => void;
}

/* ============================================================================
 * 01. FOUR FUNDAMENTAL AMPLIFIER TYPES (SEDRA & SMITH CANONICAL TWO-PORTS)
 * ==========================================================================*/
type AmpTypeId = 'voltage' | 'current' | 'transconductance' | 'transresistance';

interface AmpTypeSpec {
  id: AmpTypeId;
  name: string;
  controlledSource: string;
  inputQty: string;
  outputQty: string;
  gainFormula: string;
  gainUnit: string;
  idealRi: string;
  idealRo: string;
  loadingFormula: string;
  whyIdeal: string;
  example: string;
  inputSourceKind: 'voltage' | 'current';
  outputSourceKind: 'voltage' | 'current';
  dependentLabel: string;
}

const FOUR_AMP_TYPES: AmpTypeSpec[] = [
  {
    id: 'voltage',
    name: 'Voltage Amplifier',
    controlledSource: 'VCVS',
    inputQty: 'Voltage (`vi`)',
    outputQty: 'Voltage (`vo`)',
    gainFormula: 'Av = vo / vi',
    gainUnit: 'V/V (unitless)',
    idealRi: '∞ (Open)',
    idealRo: '0 Ω (Short)',
    loadingFormula: 'vL / vs = [Ri/(Rs+Ri)] · Avo · [RL/(Ro+RL)]',
    whyIdeal:
      'Infinite `Ri` draws zero input current so all of `vs` appears across the input; zero `Ro` prevents any internal output voltage drop across `RL`.',
    example: 'Audio preamplifiers, op-amp voltage gain stages, instrumentation amplifiers',
    inputSourceKind: 'voltage',
    outputSourceKind: 'voltage',
    dependentLabel: 'Avo·vi',
  },
  {
    id: 'current',
    name: 'Current Amplifier',
    controlledSource: 'CCCS',
    inputQty: 'Current (`ii`)',
    outputQty: 'Current (`io`)',
    gainFormula: 'Ai = io / ii',
    gainUnit: 'A/A (unitless)',
    idealRi: '0 Ω (Short)',
    idealRo: '∞ (Open)',
    loadingFormula: 'iL / isig = [Rs/(Rs+Ri)] · Ais · [Ro/(Ro+RL)]',
    whyIdeal:
      'Zero `Ri` captures 100% of the Norton source current `isig`; infinite `Ro` forces 100% of the amplified output current into the load `RL`.',
    example: 'Current mirrors, BJT Common-Base / current-conveyor stages, analog sensor interfaces',
    inputSourceKind: 'current',
    outputSourceKind: 'current',
    dependentLabel: 'Ais·ii',
  },
  {
    id: 'transconductance',
    name: 'Transconductance Amplifier',
    controlledSource: 'VCCS',
    inputQty: 'Voltage (`vi`)',
    outputQty: 'Current (`io`)',
    gainFormula: 'Gm = io / vi',
    gainUnit: 'A/V (S or mA/V)',
    idealRi: '∞ (Open)',
    idealRo: '∞ (Open)',
    loadingFormula: 'iL / vs = [Ri/(Rs+Ri)] · Gm · [Ro/(Ro+RL)]',
    whyIdeal:
      'Senses input voltage without loading the source (`Ri → ∞`) and delivers a load-independent output current (`Ro → ∞`).',
    example: 'Operational Transconductance Amplifiers (OTAs), BJT/MOSFET differential pairs, LED current drivers',
    inputSourceKind: 'voltage',
    outputSourceKind: 'current',
    dependentLabel: 'Gm·vi',
  },
  {
    id: 'transresistance',
    name: 'Transresistance Amplifier',
    controlledSource: 'CCVS',
    inputQty: 'Current (`ii`)',
    outputQty: 'Voltage (`vo`)',
    gainFormula: 'Rm = vo / ii',
    gainUnit: 'V/A (Ω)',
    idealRi: '0 Ω (Short)',
    idealRo: '0 Ω (Short)',
    loadingFormula: 'vL / isig = [Rs/(Rs+Ri)] · Rm · [RL/(Ro+RL)]',
    whyIdeal:
      'Zero `Ri` absorbs all tiny sensor current `isig` into the input; zero `Ro` holds the output voltage steady across any load `RL`.',
    example: 'Optical fiber photodiode receivers (Transimpedance Amplifiers — TIA), shunt-shunt feedback amps',
    inputSourceKind: 'current',
    outputSourceKind: 'voltage',
    dependentLabel: 'Rm·ii',
  },
];

/* ============================================================================
 * 02. CONDUCTION ANGLE & OPERATING CLASSES (CLASS A, B, AB, C)
 * ==========================================================================*/
type AmpClassId = 'A' | 'AB' | 'B' | 'C';

interface AmpClassSpec {
  id: AmpClassId;
  name: string;
  defaultAngle: number;
  angleRange: string;
  qPoint: string;
  maxEfficiency: string;
  distortion: string;
  application: string;
  explanation: string;
}

const AMP_CLASSES: AmpClassSpec[] = [
  {
    id: 'A',
    name: 'Class A',
    defaultAngle: 360,
    angleRange: '360° (Full Cycle)',
    qPoint: 'Center of Active Load Line',
    maxEfficiency: '25% (RC) / 50% (Transformer)',
    distortion: 'Lowest (High Linearity)',
    application: 'Small-signal voltage stages & hi-fi preamps',
    explanation:
      'Transistor conducts continuously for the entire 360° AC cycle. Signal fidelity is excellent, but continuous DC current flows even with zero input signal—wasting power as heat.',
  },
  {
    id: 'AB',
    name: 'Class AB',
    defaultAngle: 220,
    angleRange: '180° < θ < 360°',
    qPoint: 'Slightly above Cutoff',
    maxEfficiency: '50% – 78.5%',
    distortion: 'Very Low (Eliminates Crossover)',
    application: 'Hi-fi audio power amplifiers & op-amp outputs',
    explanation:
      'Biased just above cutoff with a tiny quiescent trickle current. In push-pull pairs, each transistor conducts slightly more than half a cycle, removing Class B crossover distortion while keeping high efficiency.',
  },
  {
    id: 'B',
    name: 'Class B',
    defaultAngle: 180,
    angleRange: '180° (Half Cycle)',
    qPoint: 'Exactly at Cutoff (`ICQ = 0`)',
    maxEfficiency: '78.5% (π / 4)',
    distortion: 'Moderate (Crossover Distortion)',
    application: 'Complementary push-pull output stages',
    explanation:
      'Biased right at cutoff so zero DC power is burned at idle. A single transistor conducts only during the positive half-cycle (180°), so two complementary transistors are paired to rebuild the full sine wave.',
  },
  {
    id: 'C',
    name: 'Class C',
    defaultAngle: 110,
    angleRange: '< 180° (Brief Pulses)',
    qPoint: 'Deep Below Cutoff',
    maxEfficiency: '> 85% (Up to ~90%+)',
    distortion: 'Severe (Non-linear Pulses)',
    application: 'RF tuned transmitters & narrowband carriers',
    explanation:
      'Biased well below cutoff so collector current flows only in short, sharp bursts near the positive signal peaks. Unusable for audio, but an LC tank circuit rings out a clean sine wave at the RF carrier frequency.',
  },
];

/* ============================================================================
 * 03. MULTI-AXIS TAXONOMY (STAGES, ACTIVE DEVICE, FREQUENCY, SIGNAL, COUPLING, CONFIG)
 * ==========================================================================*/
type TaxonomyAxis =
  | 'stages'
  | 'device'
  | 'frequency'
  | 'signal'
  | 'coupling'
  | 'configuration';

interface ActiveDeviceSpec {
  id: string;
  name: string;
  shortTag: string;
  controlType: string;
  inputZ: string;
  gainChar: string;
  strengths: string;
  applications: string;
  accent: string;
}

const ACTIVE_DEVICE_CLASSES: ActiveDeviceSpec[] = [
  {
    id: 'bjt',
    name: 'BJT Amplifier (NPN / PNP)',
    shortTag: 'Bipolar Junction',
    controlType: 'Current-Controlled (`ic = β·ib`)',
    inputZ: 'Low to Moderate (`Ri ≈ rπ` ~ kΩ)',
    gainChar: 'Very high `gm = IC / VT` & high voltage gain',
    strengths:
      'High transconductance per mA of bias current, excellent linearity in differential pairs, and strong current drive.',
    applications:
      'Discrete audio preamps/power amps, low-noise RF stages, Cascode & Darlington cascades.',
    accent: 'border-indigo-200 bg-indigo-50/40',
  },
  {
    id: 'jfet',
    name: 'JFET Amplifier (n-Ch / p-Ch)',
    shortTag: 'Junction FET',
    controlType: 'Voltage-Controlled (`id = gm·vgs`)',
    inputZ: 'Very High (`Ri ≈ 10^8 – 10^10 Ω`)',
    gainChar: 'Moderate `gm`, square-law transfer curve',
    strengths:
      'Reverse-biased gate junction draws virtually zero input current, offering ultra-low flicker noise and minimal source loading.',
    applications:
      'Condenser microphones, guitar pickups, pH/biomedical probes, high-impedance buffer inputs.',
    accent: 'border-sky-200 bg-sky-50/40',
  },
  {
    id: 'mosfet',
    name: 'MOSFET Amplifier (NMOS / PMOS / CMOS)',
    shortTag: 'Insulated-Gate FET',
    controlType: 'Voltage-Controlled (`vgs` across oxide)',
    inputZ: 'Ultra-High (`Ri → ∞` at DC, `ig = 0`)',
    gainChar: 'Scalable `gm` via W/L ratio',
    strengths:
      'Insulated gate oxide eliminates DC gate current; scales down to nanometers for dense analog/mixed-signal ICs and high-efficiency switching power amps.',
    applications:
      'CMOS analog ICs, active-load differential pairs, Class D audio & high-power RF stages.',
    accent: 'border-emerald-200 bg-emerald-50/40',
  },
  {
    id: 'opamp',
    name: 'Operational Amplifier / Linear IC',
    shortTag: 'Monolithic IC',
    controlType: 'Differential Voltage (`vo = Aol·vid`)',
    inputZ: 'Very High (MΩ for BJT, TΩ for FET-input)',
    gainChar: 'Huge open-loop gain (`Aol ≈ 10^5 – 10^6`)',
    strengths:
      'Integrates multiple matched stages (differential input, gain, push-pull output) on one chip so external feedback resistors set exact closed-loop gain.',
    applications:
      'Active filters, instrumentation amplifiers, precision sensor conditioning, signal integrators.',
    accent: 'border-violet-200 bg-violet-50/40',
  },
  {
    id: 'specialty',
    name: 'BiCMOS, Vacuum Tube & GaAs / GaN FET',
    shortTag: 'Hybrid & Specialty',
    controlType: 'Voltage / Hybrid Control',
    inputZ: 'Ultra-High (FET / Grid Input)',
    gainChar: 'High speed (`fT > 50 GHz`) or high voltage',
    strengths:
      'BiCMOS pairs MOSFET high `Ri` with BJT high `gm`; GaAs/GaN HEMTs handle GHz microwave power; Vacuum Tubes (triode/pentode) offer soft clipping & high-voltage ruggedness.',
    applications:
      '5G/radar microwave LNAs (GaAs/GaN), high-speed mixed-signal ICs (BiCMOS), guitar & hi-fi tube amps.',
    accent: 'border-amber-200 bg-amber-50/40',
  },
];

interface StageCompareRow {
  criterion: string;
  singleStage: string;
  multistage: string;
}

const STAGE_COMPARISON_ROWS: StageCompareRow[] = [
  {
    criterion: 'Active Devices',
    singleStage: '1 transistor (BJT or FET) with a single bias and load network.',
    multistage: '2 or more transistor stages connected in cascade through coupling networks.',
  },
  {
    criterion: 'Voltage Gain Scaling',
    singleStage: 'Limited (`|Av| ≈ 20–150`) by single-device transconductance and supply rail.',
    multistage: 'Linear gains multiply (`Av(total) = Av1 · Av2 · ··· · Avn`) and dB gains add (`Av(total, dB)`).',
  },
  {
    criterion: 'Impedance Matching',
    singleStage: 'Cannot optimize both high `Ri` and low `Ro` simultaneously with one stage.',
    multistage: 'Each stage specializes: high-`Ri` input buffer → high-`Av` gain stage → low-`Ro` output driver.',
  },
  {
    criterion: 'Inter-Stage Loading',
    singleStage: 'None between stages (only source `Rs` and external load `RL` load the stage).',
    multistage: 'Next stage input `Ri2` loads previous stage output (`R\'L1 = RC1 ∥ Ri2`).',
  },
  {
    criterion: 'Bandwidth (`fL` to `fH`)',
    singleStage: 'Wider single-stage bandwidth (`BW1 = fH1 − fL1`).',
    multistage: 'Shrinks with stage count: `fH(n) = fH1 · √(2^(1/n) − 1)` and `fL(n) = fL1 / √(2^(1/n) − 1)`.',
  },
  {
    criterion: 'Phase & Applications',
    singleStage: '180° inversion (CE); simple preamps and impedance buffers.',
    multistage: 'Cumulative `n × 180°` (even = 0° in-phase, odd = 180°); audio consoles, RF receivers, op-amps.',
  },
];

interface FreqBandSpec {
  id: string;
  label: string;
  range: string;
  widthPct: number;
  coupling: string;
  applications: string;
  notes: string;
}

const FREQUENCY_BANDS: FreqBandSpec[] = [
  {
    id: 'dc',
    label: 'DC / Direct',
    range: '0 Hz – few kHz',
    widthPct: 14,
    coupling: 'Direct-Coupled (No CC)',
    applications: 'Instrumentation, thermocouples, strain gauges, op-amp input stages',
    notes: 'Must omit series coupling capacitors so steady DC and ultra-slowly varying signals pass without attenuation.',
  },
  {
    id: 'audio',
    label: 'Audio (AF)',
    range: '20 Hz – 20 kHz',
    widthPct: 18,
    coupling: 'RC or Transformer Coupled',
    applications: 'Microphones, studio consoles, headphones, loudspeaker drivers',
    notes: 'Covers human hearing range; RC coupling is standard for flat gain across the entire 3-decade audio band.',
  },
  {
    id: 'video',
    label: 'Video / Wideband',
    range: 'DC – 10+ MHz',
    widthPct: 18,
    coupling: 'Direct / RC + Cascode',
    applications: 'Oscilloscope vertical amps, camera/display video drivers, pulse amplifiers',
    notes: 'Requires flat magnitude and linear phase over many decades; uses Cascode stages to suppress Miller capacitance `Cµ`.',
  },
  {
    id: 'if',
    label: 'Intermediate (IF)',
    range: '455 kHz / 10.7 MHz',
    widthPct: 16,
    coupling: 'LC Double-Tuned',
    applications: 'AM (455 kHz) and FM (10.7 MHz) superheterodyne radio receivers',
    notes: 'Narrowband high-Q tuned stages that provide most of a receiver’s selectivity and gain at one fixed frequency.',
  },
  {
    id: 'rf',
    label: 'Radio Freq (RF)',
    range: '30 kHz – 300 MHz',
    widthPct: 18,
    coupling: 'LC Tuned / Transformer',
    applications: 'Broadcast receivers, wireless transceivers, antenna low-noise amplifiers (LNAs)',
    notes: 'Selects one narrow carrier channel while rejecting adjacent stations; impedance matched to `50 Ω` antennas.',
  },
  {
    id: 'uhf',
    label: 'UHF / Microwave',
    range: '300 MHz – 30+ GHz',
    widthPct: 16,
    coupling: 'Microstrip / Transmission Line',
    applications: '5G cellular, Wi-Fi, radar, satellite downlinks',
    notes: 'Lumped resistors and wires behave like distributed transmission lines; designed with S-parameters and Smith charts.',
  },
];

interface ParameterClassificationRow {
  num: string;
  parameter: string;
  types: string[];
  note?: string;
  basis: string;
  sectionId: string;
  axis?: TaxonomyAxis;
}

const PARAMETER_CLASSIFICATION_ROWS: ParameterClassificationRow[] = [
  {
    num: '01',
    parameter: 'Quantity Amplified',
    types: ['Voltage', 'Current', 'Power'],
    note: 'Two-port models also include Transconductance & Transresistance',
    basis: 'Whether voltage, current, or output power is primarily boosted.',
    sectionId: 't12-sec1',
  },
  {
    num: '02',
    parameter: 'Frequency Range',
    types: ['DC', 'AF (Audio)', 'IF', 'RF', 'Video (Wideband)'],
    note: 'Also extends to UHF / Microwave (300 MHz – 30+ GHz)',
    basis: 'The frequency band the amplifier is designed to amplify cleanly.',
    sectionId: 't12-sec3',
    axis: 'frequency',
  },
  {
    num: '03',
    parameter: 'BJT Configuration',
    types: ['CE (Common-Emitter)', 'CB (Common-Base)', 'CC (Common-Collector)'],
    basis: 'Which transistor terminal is shared (AC ground) between input and output.',
    sectionId: 't12-sec3',
    axis: 'configuration',
  },
  {
    num: '04',
    parameter: 'Operating Class',
    types: ['Class A', 'Class B', 'Class AB', 'Class C', 'Class D'],
    basis: 'Q-point conduction angle θ (360° down to < 180°) or Class D PWM switching.',
    sectionId: 't12-sec2',
  },
  {
    num: '05',
    parameter: 'Coupling Method',
    types: ['RC', 'Transformer', 'Direct', 'LC (Tuned)'],
    basis: 'How the AC signal passes between stages while managing DC bias.',
    sectionId: 't12-sec3',
    axis: 'coupling',
  },
  {
    num: '06',
    parameter: 'Number of Stages',
    types: ['Single-Stage', 'Multistage'],
    basis: 'Whether one transistor stage or multiple cascaded stages are used.',
    sectionId: 't12-sec3',
    axis: 'stages',
  },
  {
    num: '07',
    parameter: 'Signal Level',
    types: ['Small-Signal', 'Large-Signal'],
    basis: 'Whether input swing stays small & linear (mV) or drives high power (V / W).',
    sectionId: 't12-sec3',
    axis: 'signal',
  },
  {
    num: '08',
    parameter: 'Active Device Used',
    types: ['BJT', 'JFET', 'MOSFET', 'Op-Amp (IC)'],
    basis: 'The amplifying semiconductor or IC element used inside the stage.',
    sectionId: 't12-sec3',
    axis: 'device',
  },
];

/* ============================================================================
 * 04. TOPIC 1.2 MINI CONCEPT CHECK QUESTIONS
 * ==========================================================================*/
interface MiniQuestion {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctId: string;
  explanation: string;
}

const TOPIC2_QUESTIONS: MiniQuestion[] = [
  {
    id: 't12-q1',
    prompt:
      'A photodiode generates a tiny output current proportional to light intensity, and we want a clean output voltage proportional to that current. Which amplifier type is required, and what are its ideal `Ri` and `Ro`?',
    options: [
      { id: 'a', text: 'Voltage amplifier (`Ri = ∞`, `Ro = 0`)' },
      { id: 'b', text: 'Transresistance amplifier (`Ri = 0`, `Ro = 0`)' },
      { id: 'c', text: 'Transconductance amplifier (`Ri = ∞`, `Ro = ∞`)' },
      { id: 'd', text: 'Current amplifier (`Ri = 0`, `Ro = ∞`)' },
    ],
    correctId: 'b',
    explanation:
      'Converting an input **current** (`ii`) into an output **voltage** (`vo`) defines a **Transresistance (Transimpedance) Amplifier** (`Rm = vo / ii`). Ideal `Ri = 0 Ω` captures 100% of the photodiode current, and ideal `Ro = 0 Ω` delivers the full voltage to any load.',
  },
  {
    id: 't12-q2',
    prompt:
      'Which amplifier operating class conducts for slightly more than `180°` (between `180°` and `360°`) to eliminate crossover distortion while maintaining much higher efficiency than Class A?',
    options: [
      { id: 'a', text: 'Class A' },
      { id: 'b', text: 'Class B' },
      { id: 'c', text: 'Class AB' },
      { id: 'd', text: 'Class C' },
    ],
    correctId: 'c',
    explanation:
      '**Class AB** biases each transistor slightly above cutoff (`180° < θ < 360°`), supplying a small quiescent current that bridges the `0.7 V` base–emitter dead zone and eliminates Class B crossover distortion without Class A’s heavy standby heat loss.',
  },
  {
    id: 't12-q3',
    prompt:
      'Why is a Class C amplifier (`θ < 180°`) suited for RF transmitters but unusable for high-fidelity audio amplification?',
    options: [
      { id: 'a', text: 'Class C has lower efficiency than Class A.' },
      { id: 'b', text: 'Class C outputs brief nonlinear current pulses that require a narrowband LC tuned tank to reconstruct a single-frequency RF sine wave.' },
      { id: 'c', text: 'Class C cannot amplify frequencies above 20 kHz.' },
      { id: 'd', text: 'Class C always has unity voltage gain.' },
    ],
    correctId: 'b',
    explanation:
      'Because Class C conducts for less than half a cycle (`θ < 180°`), its collector current is a stream of sharp pulses rich in harmonics. An **LC tuned circuit** filters out harmonics at a single RF carrier frequency, whereas audio spans `20 Hz – 20 kHz` and would suffer severe distortion.',
  },
];

/* ============================================================================
 * SVG HELPER PATHS FOR IEEE RESISTORS
 * ==========================================================================*/
function vRes(cx: number, yTop: number, yBottom: number): string {
  const len = yBottom - yTop;
  const lead = len * 0.16;
  const start = yTop + lead;
  const body = len - 2 * lead;
  const step = body / 6;
  const amp = 7;
  return [
    `M ${cx} ${yTop}`,
    `L ${cx} ${start}`,
    `L ${cx + amp} ${start + step * 0.5}`,
    `L ${cx - amp} ${start + step * 1.5}`,
    `L ${cx + amp} ${start + step * 2.5}`,
    `L ${cx - amp} ${start + step * 3.5}`,
    `L ${cx + amp} ${start + step * 4.5}`,
    `L ${cx - amp} ${start + step * 5.5}`,
    `L ${cx} ${start + body}`,
    `L ${cx} ${yBottom}`,
  ].join(' ');
}

function hRes(xLeft: number, xRight: number, cy: number): string {
  const len = xRight - xLeft;
  const lead = len * 0.16;
  const start = xLeft + lead;
  const body = len - 2 * lead;
  const step = body / 6;
  const amp = 6.5;
  return [
    `M ${xLeft} ${cy}`,
    `L ${start} ${cy}`,
    `L ${start + step * 0.5} ${cy - amp}`,
    `L ${start + step * 1.5} ${cy + amp}`,
    `L ${start + step * 2.5} ${cy - amp}`,
    `L ${start + step * 3.5} ${cy + amp}`,
    `L ${start + step * 4.5} ${cy - amp}`,
    `L ${start + step * 5.5} ${cy + amp}`,
    `L ${start + body} ${cy}`,
    `L ${xRight} ${cy}`,
  ].join(' ');
}

function classifyFromAngle(thetaDeg: number): AmpClassSpec {
  if (thetaDeg >= 355) return AMP_CLASSES[0]; // A
  if (thetaDeg > 185) return AMP_CLASSES[1]; // AB
  if (thetaDeg >= 175) return AMP_CLASSES[2]; // B
  return AMP_CLASSES[3]; // C
}

/* ============================================================================
 * SIGNAL-STRENGTH CE OUTPUT CHARACTERISTICS + INPUT/OUTPUT WAVEFORMS SVG
 * ==========================================================================*/
const SignalStrengthCeGraph: React.FC<{
  mode: 'small' | 'large';
  phaseDeg: number;
}> = ({ mode, phaseDeg }) => {
  const isSmall = mode === 'small';
  const accent = isSmall ? '#4f46e5' : '#d97706';
  const accentDark = isSmall ? '#3730a3' : '#92400e';
  const accentSoft = isSmall ? '#eef2ff' : '#fffbeb';

  // Coordinate mapping for CE Output Characteristics (Top-Left)
  // VCE: 0..10 V -> x = 52..302 (25 px/V)
  // IC : 0..10 mA -> y = 212..52 (16 px/mA)
  const vToX = (v: number) => 52 + v * 25;
  const iToY = (mA: number) => 212 - mA * 16;

  // Operating point Q at (VCE = 5 V, IC = 5 mA, IB = 50 µA)
  const vQ = 5.0;
  const iQ = 5.0;
  const swing = isSmall ? 0.9 : 4.0; // ±0.9 mA/V (small) vs ±4.0 mA/V (large)

  // Point A = positive input peak (up-left on load line), Point B = negative input trough (down-right)
  const vA = vQ - swing;
  const iA = iQ + swing;
  const vB = vQ + swing;
  const iB = iQ - swing;

  const xQ = vToX(vQ);
  const yQ = iToY(iQ);
  const xA = vToX(vA);
  const yA = iToY(iA);
  const xB = vToX(vB);
  const yB = iToY(iB);

  // Generate 5 realistic BJT CE output characteristic curves (IB = 10, 30, 50, 70, 90 µA)
  const ibCurves = [10, 30, 50, 70, 90].map((ibUa) => {
    const icNom = ibUa / 10; // β ≈ 100 -> 1, 3, 5, 7, 9 mA
    const pts: string[] = [];
    for (let step = 0; step <= 44; step++) {
      const vce = (step / 44) * 10.2;
      const knee = 1 - Math.exp(-vce / 0.32);
      const early = 1 + 0.012 * (vce - 5);
      const icVal = Math.max(0, Math.min(10.6, icNom * knee * early));
      pts.push(`${step === 0 ? 'M' : 'L'} ${vToX(vce).toFixed(1)} ${iToY(icVal).toFixed(1)}`);
    }
    const endIc = Math.min(10.6, icNom * (1 + 0.012 * 5.2));
    return {
      ibUa,
      path: pts.join(' '),
      labelY: iToY(endIc) - 4,
    };
  });

  // 1.5 cycles (0 .. 3π) for synchronized waveforms:
  // Peak A at phi = π/2 (frac = 1/6), Trough B at phi = 3π/2 (frac = 1/2)
  const icWavePath = (() => {
    const pts: string[] = [];
    const x0 = 368;
    const w = 148;
    for (let k = 0; k <= 90; k++) {
      const frac = k / 90;
      const phi = frac * 3 * Math.PI;
      const raw = Math.sin(phi);
      // Slight realistic saturation/cutoff rounding on large signal
      const shaped = isSmall ? raw : Math.tanh(raw * 1.15) / Math.tanh(1.15);
      const icVal = iQ + swing * shaped;
      const x = x0 + frac * w;
      const y = iToY(icVal);
      pts.push(`${k === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  })();

  const vceWavePath = (() => {
    const pts: string[] = [];
    const y0 = 270;
    const h = 96;
    for (let k = 0; k <= 90; k++) {
      const frac = k / 90;
      const phi = frac * 3 * Math.PI;
      const raw = Math.sin(phi);
      const shaped = isSmall ? raw : Math.tanh(raw * 1.15) / Math.tanh(1.15);
      // 180° inverted: when iB/iC rise (+), vCE drops (-)
      const vceVal = vQ - swing * shaped;
      const x = vToX(vceVal);
      const y = y0 + frac * h;
      pts.push(`${k === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  })();

  const ibWavePath = (() => {
    const pts: string[] = [];
    const x0 = 368;
    const w = 148;
    const yMid = 320;
    const ampPx = isSmall ? 8 : 34; // ±9 µA vs ±40 µA
    for (let k = 0; k <= 90; k++) {
      const frac = k / 90;
      const phi = frac * 3 * Math.PI;
      const x = x0 + frac * w;
      const y = yMid - ampPx * Math.sin(phi);
      pts.push(`${k === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  })();

  // Synchronized static markers (A at frac = 1/6, B at frac = 1/2)
  const xWaveA = 368 + (1 / 6) * 148; // 392.7
  const xWaveB = 368 + (1 / 2) * 148; // 442.0
  const yVceA = 270 + (1 / 6) * 96; // 286.0
  const yVceB = 270 + (1 / 2) * 96; // 318.0
  const ibAmpPx = isSmall ? 8 : 34;
  const yIbA = 320 - ibAmpPx;
  const yIbB = 320 + ibAmpPx;

  // Live interactive phase-angle tracking (0°..540° = 1.5 cycles)
  const clampedPhase = Math.max(0, Math.min(540, phaseDeg));
  const fracNow = clampedPhase / 540;
  const phiNow = (clampedPhase * Math.PI) / 180;
  const rawNow = Math.sin(phiNow);
  const shapedNow = isSmall ? rawNow : Math.tanh(rawNow * 1.15) / Math.tanh(1.15);

  const ibDeltaUa = (isSmall ? 9 : 40) * rawNow;
  const ibNowUa = 50 + ibDeltaUa;
  const icNowMa = iQ + swing * shapedNow;
  const vceNowV = vQ - swing * shapedNow;

  const xNow = vToX(vceNowV);
  const yNow = iToY(icNowMa);
  const xWaveNow = 368 + fracNow * 148;
  const yVceNow = 270 + fracNow * 96;
  const yIbNow = 320 - ibAmpPx * rawNow;

  const dirIb = Math.abs(rawNow) < 0.08 ? '•' : rawNow > 0 ? '↑' : '↓';
  const dirIc = dirIb;
  const dirVce = Math.abs(rawNow) < 0.08 ? '•' : rawNow > 0 ? '↓' : '↑';

  return (
    <div className="rounded-xl bg-white border border-slate-200/90 p-3 space-y-2.5">
      <svg
        viewBox="0 0 540 392"
        className="w-full h-auto block"
        role="img"
        aria-label={`${isSmall ? 'Small-signal' : 'Large-signal'} Common-Emitter output characteristics showing load line, Q-point, input base current waveform iB, output collector current waveform iC, and 180-degree inverted collector-emitter voltage waveform vCE`}
      >
        {/* ==================== TOP-LEFT: CE OUTPUT CHARACTERISTICS ==================== */}
        <text x="180" y="17" textAnchor="middle" fill="#1e293b" fontSize="10.2" fontWeight="700">
          CE Output Characteristics ({renderSvgNotation('IC', 10.2)} vs. {renderSvgNotation('VCE', 10.2)})
        </text>

        {/* Saturation Region Shading */}
        <rect x="52" y="38" width="18" height="174" fill="#ffe4e6" opacity="0.8" />
        <text
          x="61"
          y="124"
          textAnchor="middle"
          fill="#be123c"
          fontSize="7.5"
          fontWeight="700"
          transform="rotate(-90 61 124)"
        >
          Saturation
        </text>

        {/* Cutoff Region Shading */}
        <rect x="52" y="203" width="256" height="9" fill="#f1f5f9" />
        <text x="276" y="210" textAnchor="end" fill="#64748b" fontSize="7.3" fontWeight="700">
          Cutoff ({renderSvgNotation('IB', 7.3)} = 0)
        </text>

        {/* Subtle Grid */}
        {[2, 5, 8, 10].map((mA) => (
          <g key={`ic-${mA}`}>
            <line x1="52" y1={iToY(mA)} x2="306" y2={iToY(mA)} stroke="#f1f5f9" strokeWidth="1" />
            <text x="46" y={iToY(mA) + 3} textAnchor="end" fill="#64748b" fontSize="8.2" fontFamily="IBM Plex Mono, monospace">
              {mA}
            </text>
          </g>
        ))}
        {[2, 5, 8, 10].map((v) => (
          <g key={`vce-${v}`}>
            <line x1={vToX(v)} y1="38" x2={vToX(v)} y2="212" stroke="#f1f5f9" strokeWidth="1" />
            <text x={vToX(v)} y="224" textAnchor="middle" fill="#64748b" fontSize="8.2" fontFamily="IBM Plex Mono, monospace">
              {v === 10 ? '10V' : `${v}`}
            </text>
          </g>
        ))}

        {/* Axes */}
        <line x1="52" y1="212" x2="316" y2="212" stroke="#334155" strokeWidth="1.6" />
        <polygon points="315,209 321,212 315,215" fill="#334155" />
        <line x1="52" y1="212" x2="52" y2="33" stroke="#334155" strokeWidth="1.6" />
        <polygon points="49,34 52,28 55,34" fill="#334155" />
        <text x="16" y="124" textAnchor="middle" fill="#334155" fontSize="9.2" fontWeight="700" transform="rotate(-90 16 124)">
          {renderSvgNotation('IC', 9.2)} (mA)
        </text>
        <text x="320" y="224" textAnchor="end" fill="#334155" fontSize="8.5" fontWeight="700">
          {renderSvgNotation('VCE', 8.5)} (V)
        </text>

        {/* Family of CE Base-Current Curves */}
        {ibCurves.map((c) => (
          <g key={c.ibUa}>
            <path
              d={c.path}
              fill="none"
              stroke={c.ibUa === 50 ? '#64748b' : '#94a3b8'}
              strokeWidth={c.ibUa === 50 ? 1.4 : 1.1}
            />
            <text
              x="306"
              y={c.labelY}
              textAnchor="end"
              fill={c.ibUa === 50 ? '#334155' : '#64748b'}
              fontSize="7.4"
              fontWeight={c.ibUa === 50 ? 700 : 600}
              fontFamily="IBM Plex Mono, monospace"
            >
              {c.ibUa}µA
            </text>
          </g>
        ))}

        {/* DC / AC Load Line */}
        <line x1={vToX(0)} y1={iToY(10)} x2={vToX(10)} y2={iToY(0)} stroke="#1e293b" strokeWidth="1.6" />
        <text x="56" y="45" fill="#334155" fontSize="7.5" fontWeight="700">
          Load Line
        </text>

        {/* Linear Patch Highlight Ring (Small-Signal) vs Full-Line Highlight (Large-Signal) */}
        {isSmall && (
          <circle
            cx={xQ}
            cy={yQ}
            r="26"
            fill="#eef2ff"
            fillOpacity="0.65"
            stroke="#6366f1"
            strokeWidth="1.1"
            strokeDasharray="3 2"
          />
        )}
        <line x1={xA} y1={yA} x2={xB} y2={yB} stroke={accent} strokeWidth="4.2" strokeLinecap="round" />

        {/* Horizontal Projection Lines to Output iC(t) */}
        <line x1={xA} y1={yA} x2={xWaveA} y2={yA} stroke={accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.75" />
        <line x1={xQ} y1={yQ} x2="516" y2={yQ} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
        <line x1={xB} y1={yB} x2={xWaveB} y2={yB} stroke={accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.75" />

        {/* Vertical Projection Lines down to Output vCE(t) */}
        <line x1={xA} y1={yA} x2={xA} y2={yVceA} stroke={accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.75" />
        <line x1={xQ} y1={yQ} x2={xQ} y2="366" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
        <line x1={xB} y1={yB} x2={xB} y2={yVceB} stroke={accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.75" />

        {/* Q, A, B Markers on Load Line */}
        <circle cx={xQ} cy={yQ} r="4" fill="#0f172a" />
        <text x={xQ + 8} y={yQ - 6} fill="#0f172a" fontSize="9.2" fontWeight="800">Q</text>

        <circle cx={xA} cy={yA} r="3.6" fill={accent} stroke="#ffffff" strokeWidth="1.2" />
        <text x={xA - 8} y={yA - 5} textAnchor="end" fill={accentDark} fontSize="8.8" fontWeight="800">A</text>

        <circle cx={xB} cy={yB} r="3.6" fill={accent} stroke="#ffffff" strokeWidth="1.2" />
        <text x={xB + 8} y={yB + 10} fill={accentDark} fontSize="8.8" fontWeight="800">B</text>

        {/* Swing Callout Tag inside CE Graph */}
        <rect x="196" y="42" width="106" height="24" rx="5" fill={accentSoft} stroke={accent} strokeWidth="0.9" />
        <text x="249" y="52.5" textAnchor="middle" fill={accentDark} fontSize="7.7" fontWeight="700">
          {isSmall ? 'Tiny Linear Region' : 'Full Load-Line Swing'}
        </text>
        <text x="249" y="62.5" textAnchor="middle" fill="#475569" fontSize="7.3" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ΔIC', 7.3)} = {isSmall ? '±0.9 mA' : '±4.0 mA'}
        </text>

        {/* ==================== TOP-RIGHT: OUTPUT CURRENT iC(t) ==================== */}
        <rect x="352" y="28" width="178" height="194" rx="8" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1" />
        <text x="441" y="17" textAnchor="middle" fill="#0f766e" fontSize="10" fontWeight="700">
          Output Current {renderSvgNotation('ic', 10)}(t)
        </text>

        {/* iC Axes */}
        <line x1="368" y1="212" x2="520" y2="212" stroke="#475569" strokeWidth="1.3" />
        <line x1="368" y1="212" x2="368" y2="38" stroke="#475569" strokeWidth="1.3" />
        <text x="520" y="207" textAnchor="end" fill="#64748b" fontSize="8" fontFamily="IBM Plex Mono, monospace">t →</text>
        <text x="374" y={yQ - 4} fill="#64748b" fontSize="7.5" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IC', 7.5)}=5mA
        </text>

        {/* iC Waveform */}
        <path d={icWavePath} fill="none" stroke="#0f766e" strokeWidth="2.3" />
        <circle cx={xWaveA} cy={yA} r="3.2" fill={accent} />
        <text x={xWaveA} y={yA - 6} textAnchor="middle" fill={accentDark} fontSize="8.2" fontWeight="800">A</text>
        <circle cx={xWaveB} cy={yB} r="3.2" fill={accent} />
        <text x={xWaveB} y={yB + 11} textAnchor="middle" fill={accentDark} fontSize="8.2" fontWeight="800">B</text>

        {/* ==================== BOTTOM-LEFT: OUTPUT VOLTAGE vCE(t) ==================== */}
        <rect x="46" y="242" width="270" height="140" rx="8" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1" />
        <text x="181" y="257" textAnchor="middle" fill="#be123c" fontSize="9.8" fontWeight="700">
          Output Voltage {renderSvgNotation('vce', 9.8)}(t) — 180° Inverted
        </text>

        {/* Vertical Time Axis at Q-point */}
        <line x1={xQ} y1="266" x2={xQ} y2="368" stroke="#475569" strokeWidth="1.3" />
        <polygon points={`${xQ - 3},366 ${xQ},372 ${xQ + 3},366`} fill="#475569" />
        <text x={xQ + 7} y="373" fill="#64748b" fontSize="8" fontFamily="IBM Plex Mono, monospace">t ↓</text>
        <text x="54" y="374" fill="#64748b" fontSize="7.4" fontFamily="IBM Plex Mono, monospace">
          {isSmall ? 'Swing: 4.1–5.9 V' : 'Swing: 1.0–9.0 V'}
        </text>

        {/* vCE Waveform */}
        <path d={vceWavePath} fill="none" stroke="#be123c" strokeWidth="2.3" />
        <circle cx={xA} cy={yVceA} r="3.2" fill={accent} />
        <text x={xA - 8} y={yVceA + 3} textAnchor="end" fill={accentDark} fontSize="8.2" fontWeight="800">A</text>
        <circle cx={xB} cy={yVceB} r="3.2" fill={accent} />
        <text x={xB + 8} y={yVceB + 3} fill={accentDark} fontSize="8.2" fontWeight="800">B</text>

        {/* ==================== BOTTOM-RIGHT: INPUT BASE CURRENT iB(t) ==================== */}
        <rect x="352" y="242" width="178" height="140" rx="8" fill={accentSoft} stroke={accent} strokeWidth="1" strokeOpacity="0.45" />
        <text x="441" y="257" textAnchor="middle" fill={accentDark} fontSize="9.8" fontWeight="700">
          Input Signal {renderSvgNotation('ib', 9.8)}(t)
        </text>

        {/* iB Axes & DC Bias Line */}
        <line x1="368" y1="362" x2="520" y2="362" stroke="#475569" strokeWidth="1.2" />
        <line x1="368" y1="362" x2="368" y2="274" stroke="#475569" strokeWidth="1.2" />
        <line x1="368" y1="320" x2="518" y2="320" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
        <text x="520" y="357" textAnchor="end" fill="#64748b" fontSize="8" fontFamily="IBM Plex Mono, monospace">t →</text>
        <text x="373" y="316" fill="#64748b" fontSize="7.4" fontFamily="IBM Plex Mono, monospace">50µA</text>

        {/* iB Waveform */}
        <path d={ibWavePath} fill="none" stroke={accent} strokeWidth="2.3" />
        <circle cx={xWaveA} cy={yIbA} r="3" fill={accent} />
        <text x={xWaveA} y={yIbA - 5} textAnchor="middle" fill={accentDark} fontSize="8" fontWeight="800">A</text>
        <circle cx={xWaveB} cy={yIbB} r="3" fill={accent} />
        <text x={xWaveB} y={yIbB + 10} textAnchor="middle" fill={accentDark} fontSize="8" fontWeight="800">B</text>

        <text x="441" y="375" textAnchor="middle" fill={accentDark} fontSize="7.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {isSmall ? 'Tiny Input: ±9 µA (Linear)' : 'Large Input: ±40 µA (Full Drive)'}
        </text>

        {/* ==================== LIVE INTERACTIVE PHASE TRACKER OVERLAY ==================== */}
        {/* Synchronized vertical time cursor across iC(t) and iB(t) */}
        <line
          x1={xWaveNow}
          y1="38"
          x2={xWaveNow}
          y2="212"
          stroke="#0f766e"
          strokeWidth="1.2"
          strokeDasharray="2 2"
          opacity="0.7"
        />
        <line
          x1={xWaveNow}
          y1="274"
          x2={xWaveNow}
          y2="362"
          stroke={accent}
          strokeWidth="1.2"
          strokeDasharray="2 2"
          opacity="0.7"
        />
        {/* Synchronized horizontal time cursor across vCE(t) */}
        <line
          x1="56"
          y1={yVceNow}
          x2="306"
          y2={yVceNow}
          stroke="#be123c"
          strokeWidth="1.2"
          strokeDasharray="2 2"
          opacity="0.65"
        />

        {/* Active Live Projection Beams from Moving Operating Point P */}
        <line
          x1={xNow}
          y1={yNow}
          x2={xWaveNow}
          y2={yNow}
          stroke="#0f766e"
          strokeWidth="1.8"
          opacity="0.88"
        />
        <line
          x1={xNow}
          y1={yNow}
          x2={xNow}
          y2={yVceNow}
          stroke="#be123c"
          strokeWidth="1.8"
          opacity="0.88"
        />

        {/* Moving Live Dots across All 4 Quadrants */}
        <circle cx={xNow} cy={yNow} r="7.5" fill={accent} opacity="0.22" />
        <circle cx={xNow} cy={yNow} r="4.6" fill="#0f172a" stroke="#ffffff" strokeWidth="1.6" />

        <circle cx={xWaveNow} cy={yNow} r="6.5" fill="#0f766e" opacity="0.22" />
        <circle cx={xWaveNow} cy={yNow} r="4.2" fill="#0f766e" stroke="#ffffff" strokeWidth="1.5" />

        <circle cx={xNow} cy={yVceNow} r="6.5" fill="#be123c" opacity="0.22" />
        <circle cx={xNow} cy={yVceNow} r="4.2" fill="#be123c" stroke="#ffffff" strokeWidth="1.5" />

        <circle cx={xWaveNow} cy={yIbNow} r="6.5" fill={accent} opacity="0.22" />
        <circle cx={xWaveNow} cy={yIbNow} r="4.2" fill={accent} stroke="#ffffff" strokeWidth="1.5" />
      </svg>

      {/* Live Synchronized Numerical Readout Strip */}
      <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono">
        <div
          className="rounded-lg px-2 py-1.5 border text-center"
          style={{ backgroundColor: accentSoft, borderColor: isSmall ? '#c7d2fe' : '#fde68a' }}
        >
          <div className="text-[10px] text-slate-500">Input iB</div>
          <div className="font-bold tabular-nums" style={{ color: accentDark }}>
            {ibNowUa.toFixed(1)} µA {dirIb}
          </div>
        </div>
        <div className="rounded-lg px-2 py-1.5 bg-teal-50/70 border border-teal-200 text-center">
          <div className="text-[10px] text-teal-700">Output iC (0°)</div>
          <div className="font-bold text-teal-900 tabular-nums">
            {icNowMa.toFixed(2)} mA {dirIc}
          </div>
        </div>
        <div className="rounded-lg px-2 py-1.5 bg-rose-50/70 border border-rose-200 text-center">
          <div className="text-[10px] text-rose-700">Output vCE (180°)</div>
          <div className="font-bold text-rose-900 tabular-nums">
            {vceNowV.toFixed(2)} V {dirVce}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Topic2Classification: React.FC<Topic2ClassificationProps> = ({
  onAskTutor,
}) => {
  // Section 01 state: active fundamental amplifier type
  const [selectedTypeId, setSelectedTypeId] = useState<AmpTypeId>('voltage');
  const activeType =
    FOUR_AMP_TYPES.find((t) => t.id === selectedTypeId) ?? FOUR_AMP_TYPES[0];

  // Section 02 state: interactive conduction angle θ (90°..360°)
  const [conductionAngle, setConductionAngle] = useState<number>(360);
  const activeClass = useMemo(
    () => classifyFromAngle(conductionAngle),
    [conductionAngle]
  );

  // Section 03 state: multi-axis taxonomy, stage-count quick explorer, frequency band & interactive signal-strength phase
  const [taxonomyAxis, setTaxonomyAxis] = useState<TaxonomyAxis>('stages');
  const [stageCountDemo, setStageCountDemo] = useState<number>(2);
  const [selectedBandId, setSelectedBandId] = useState<string>('audio');
  const [signalPhaseDeg, setSignalPhaseDeg] = useState<number>(90);
  const [isPlayingSignalPhase, setIsPlayingSignalPhase] = useState<boolean>(false);
  const activeBand =
    FREQUENCY_BANDS.find((b) => b.id === selectedBandId) ?? FREQUENCY_BANDS[1];

  useEffect(() => {
    if (!isPlayingSignalPhase || taxonomyAxis !== 'signal') return;
    let rafId = 0;
    let lastTs: number | null = null;
    const step = (ts: number) => {
      if (lastTs !== null) {
        const dtSec = Math.min(0.05, (ts - lastTs) / 1000);
        setSignalPhaseDeg((prev) => (prev + dtSec * 85) % 540);
      }
      lastTs = ts;
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingSignalPhase, taxonomyAxis]);

  // Section 04 state: mini concept check
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const answeredCount = Object.keys(answers).length;
  const correctCount = TOPIC2_QUESTIONS.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctId ? 1 : 0),
    0
  );

  const handleJumpToParameter = (sectionId: string, axis?: TaxonomyAxis) => {
    if (axis) {
      setTaxonomyAxis(axis);
    }
    requestAnimationFrame(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  // Compute waveform geometry for Section 02 (2 full cycles = 0°..720°)
  const waveformData = useMemo(() => {
    const xStart = 64;
    const xEnd = 564;
    const width = xEnd - xStart;
    const samples = 240;

    // Input reference sine centered at y=74, amp=26
    const inMidY = 74;
    const inAmp = 26;

    // Output collector current baseline (cutoff = 0 mA) at y=222, peak height = 84
    const outZeroY = 222;
    const outPeakH = 84;

    // Conduction angle θ (deg): transistor conducts when sin(φ) + offset > 0
    // For θ = 360° -> offset = 1.0 (full unclipped sine from 0 to 2*peak)
    // For θ = 180° -> offset = 0.0 (positive half-cycle only)
    // General relation: half-angle α = θ / 2 (in rad); cutoff occurs at sin(π/2 - α) = cos(α)
    // iC(φ) = max(0, sin(φ) - cos(θ/2)) normalized so positive peak reaches full scale
    const halfRad = ((conductionAngle / 2) * Math.PI) / 180;
    const threshold = Math.cos(halfRad); // -1 at 360°, 0 at 180°, +0.57 at 110°
    const peakRaw = Math.max(0.18, 1 - threshold);

    const inputPts: string[] = [];
    const outputPts: string[] = [];
    const fillPolys: string[] = [];
    let currentPoly: string[] = [];

    for (let i = 0; i <= samples; i++) {
      const frac = i / samples;
      const deg = frac * 720;
      const rad = (deg * Math.PI) / 180;
      const x = xStart + frac * width;
      const s = Math.sin(rad);

      const yIn = inMidY - s * inAmp;
      inputPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yIn.toFixed(1)}`);

      const raw = s - threshold;
      const icNorm = raw > 0 ? raw / peakRaw : 0;
      const yOut = outZeroY - icNorm * outPeakH;
      outputPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yOut.toFixed(1)}`);

      if (icNorm > 0.001) {
        if (currentPoly.length === 0) {
          currentPoly.push(`${x.toFixed(1)},${outZeroY}`);
        }
        currentPoly.push(`${x.toFixed(1)},${yOut.toFixed(1)}`);
      } else if (currentPoly.length > 0) {
        currentPoly.push(`${x.toFixed(1)},${outZeroY}`);
        fillPolys.push(currentPoly.join(' '));
        currentPoly = [];
      }
    }
    if (currentPoly.length > 0) {
      currentPoly.push(`${xEnd.toFixed(1)},${outZeroY}`);
      fillPolys.push(currentPoly.join(' '));
    }

    // Q-point quiescent level (at s = 0)
    const qNorm = Math.max(0, -threshold / peakRaw);
    const qY = outZeroY - qNorm * outPeakH;

    // Estimated theoretical max efficiency for display
    let estEffLabel = '50.0% (Transformer) / 25% (RC)';
    if (conductionAngle < 355 && conductionAngle > 185) {
      const t = (360 - conductionAngle) / 180;
      const eff = 50 + t * 28.5;
      estEffLabel = `~${eff.toFixed(1)}% (Push-Pull)`;
    } else if (conductionAngle >= 175 && conductionAngle <= 185) {
      estEffLabel = '78.5% (π / 4 Max)';
    } else if (conductionAngle < 175) {
      const t = (180 - conductionAngle) / 90;
      const eff = Math.min(93, 78.5 + t * 14.5);
      estEffLabel = `~${eff.toFixed(1)}% (Tuned RF)`;
    }

    return {
      inputPath: inputPts.join(' '),
      outputPath: outputPts.join(' '),
      fillPolys,
      qY,
      qNorm,
      estEffLabel,
    };
  }, [conductionAngle]);

  return (
    <div className="space-y-8">
      {/* ==================== PAGE HERO HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            1.2 Classification of Amplifiers
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            Amplifiers can be classified based on different engineering parameters. Review the complete parameter-by-parameter classification below, then click any parameter to jump straight to its interactive lab.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Help me compare the 4 fundamental amplifier types (Voltage, Current, Transconductance, Transresistance) and why Class AB is preferred over Class A and Class B in audio output stages.'
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors whitespace-nowrap shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          Ask AI Tutor about Topic 1.2
        </button>
      </div>

      {/* ====================================================================
       * OVERVIEW: CLASSIFICATION OF AMPLIFIERS BASED ON DIFFERENT PARAMETERS
       * ==================================================================*/}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
            OVERVIEW · CLASSIFICATION BASED ON PARAMETERS
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            How Amplifiers Are Classified Based on Different Parameters
          </h3>
          <p className="mt-1 text-sm text-slate-600 max-w-3xl">
            Every amplifier can be categorized along <strong>8 key parameters</strong>. Click any row to jump directly to its interactive section below.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-mono font-semibold text-slate-600 uppercase tracking-wide">
                <th className="py-3 pl-5 pr-3 w-12">#</th>
                <th className="py-3 px-3 min-w-[190px]">Classification Basis</th>
                <th className="py-3 px-3 min-w-[270px]">Important Types</th>
                <th className="py-3 px-3 min-w-[240px] hidden lg:table-cell">What It Checks</th>
                <th className="py-3 pl-3 pr-5 text-right w-28">Section</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {PARAMETER_CLASSIFICATION_ROWS.map((row) => (
                <tr
                  key={row.num}
                  onClick={() => handleJumpToParameter(row.sectionId, row.axis)}
                  className="hover:bg-indigo-50/50 transition-colors cursor-pointer group"
                >
                  <td className="py-3 pl-5 pr-3 font-mono text-xs font-bold text-indigo-700 align-top">
                    {row.num}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900 align-top">
                    <div>{row.parameter}</div>
                    <div className="mt-0.5 text-xs font-normal text-slate-600 lg:hidden">
                      {row.basis}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-slate-800 align-top">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-snug">
                      {row.types.map((typeName, idx) => (
                        <React.Fragment key={typeName}>
                          <span className="font-semibold text-slate-900">{typeName}</span>
                          {idx < row.types.length - 1 && (
                            <span className="text-slate-400 select-none">·</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                    {row.note && (
                      <div className="mt-0.5 text-xs text-slate-500">
                        {row.note}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 text-xs sm:text-sm text-slate-600 leading-snug align-top hidden lg:table-cell">
                    {row.basis}
                  </td>
                  <td className="py-3 pl-3 pr-5 text-right align-top">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleJumpToParameter(row.sectionId, row.axis);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-colors whitespace-nowrap"
                    >
                      Explore
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 01: FOUR FUNDAMENTAL AMPLIFIER TYPES (TWO-PORT MODELS)
       * ==================================================================*/}
      <section
        id="t12-sec1"
        className="scroll-mt-6 bg-white rounded-xl border border-slate-200 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70">
          <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
            01. CLASSIFICATION BY INPUT / OUTPUT SIGNAL TYPE
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            The Four Fundamental Amplifier Types (Canonical Two-Port Models)
          </h3>
          <div className="mt-2.5 rounded-lg border border-indigo-200 bg-indigo-50/60 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 max-w-4xl">
            <div className="font-bold text-indigo-900">Basis of Classification:</div>
            <ul className="mt-1 list-disc pl-5 space-y-0.5 leading-snug">
              <li>
                Depends on the <strong>input signal</strong> (voltage or current) and <strong>output signal</strong> (voltage or current).
              </li>
              <li>
                2 input choices × 2 output choices = <strong>4 basic amplifier types</strong>.
              </li>
              <li>
                Select a type below to view its circuit model and ideal <MathFormula formula="Ri" /> / <MathFormula formula="Ro" />.
              </li>
            </ul>
          </div>

          {/* 4-Type Interactive Selector */}
          <div
            className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5"
            role="tablist"
            aria-label="Four fundamental amplifier types"
          >
            {FOUR_AMP_TYPES.map((amp) => {
              const isSelected = amp.id === selectedTypeId;
              return (
                <button
                  key={amp.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedTypeId(amp.id)}
                  className={`text-left rounded-lg border px-3.5 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="truncate">{amp.name}</span>
                    <span
                      className={`font-mono text-[11px] shrink-0 ${
                        isSelected ? 'text-indigo-100' : 'text-indigo-600'
                      }`}
                    >
                      {amp.controlledSource}
                    </span>
                  </div>
                  <div
                    className={`mt-1 text-[11px] font-mono ${
                      isSelected ? 'text-indigo-100' : 'text-slate-500'
                    }`}
                  >
                    Ideal <MathFormula formula="Ri" className={isSelected ? 'text-white' : 'text-slate-600'} /> = {amp.idealRi.split(' ')[0]} ·{' '}
                    <MathFormula formula="Ro" className={isSelected ? 'text-white' : 'text-slate-600'} /> = {amp.idealRo.split(' ')[0]}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Active Amplifier Two-Port Schematic + Specs */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            {/* Interactive IEEE Two-Port Circuit Schematic */}
            <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-mono font-bold text-slate-800">
                  {activeType.name.toUpperCase()} ({activeType.controlledSource}) EQUIVALENT CIRCUIT
                </span>
                <span className="font-mono font-semibold text-indigo-700">
                  <MathFormula formula={activeType.gainFormula} />
                </span>
              </div>

              <svg
                viewBox="0 0 760 225"
                className="w-full h-auto"
                role="img"
                aria-label={`${activeType.name} two-port small-signal circuit model`}
              >
                {/* Dashed Amplifier Boundary */}
                <rect
                  x="228"
                  y="24"
                  width="366"
                  height="182"
                  rx="10"
                  fill="#eef2ff"
                  fillOpacity="0.45"
                  stroke="#6366f1"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
                <text
                  x="411"
                  y="17"
                  textAnchor="middle"
                  fill="#4338ca"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {activeType.name.toUpperCase()} BLOCK
                </text>

                {/* INPUT SIDE: Voltage Source (vs, series Rs) OR Current Source (isig, parallel Rs) */}
                {activeType.inputSourceKind === 'voltage' ? (
                  <g>
                    <line x1="64" y1="70" x2="64" y2="98" stroke="#0f172a" strokeWidth="2.2" />
                    <circle cx="64" cy="120" r="22" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                    <text x="64" y="114" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">+</text>
                    <text x="64" y="135" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">−</text>
                    <line x1="64" y1="142" x2="64" y2="180" stroke="#0f172a" strokeWidth="2.2" />
                    <text x="32" y="125" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('vs', 13)}
                    </text>

                    <path d={hRes(64, 196, 70)} fill="none" stroke="#0f172a" strokeWidth="2.2" />
                    <text x="130" y="54" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('Rs', 12.5)}
                    </text>
                    <line x1="196" y1="70" x2="294" y2="70" stroke="#0f172a" strokeWidth="2.2" />
                    <line x1="64" y1="180" x2="294" y2="180" stroke="#0f172a" strokeWidth="2.2" />
                  </g>
                ) : (
                  <g>
                    <line x1="64" y1="70" x2="64" y2="98" stroke="#0f172a" strokeWidth="2.2" />
                    <circle cx="64" cy="120" r="22" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                    <line x1="64" y1="133" x2="64" y2="107" stroke="#4338ca" strokeWidth="2.2" />
                    <path d="M 59 113 L 64 104 L 69 113 z" fill="#4338ca" />
                    <line x1="64" y1="142" x2="64" y2="180" stroke="#0f172a" strokeWidth="2.2" />
                    <text x="28" y="125" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('isig', 12)}
                    </text>

                    <line x1="64" y1="70" x2="294" y2="70" stroke="#0f172a" strokeWidth="2.2" />
                    <path d={vRes(154, 70, 180)} fill="none" stroke="#0f172a" strokeWidth="2.2" />
                    <circle cx="154" cy="70" r="3" fill="#0f172a" />
                    <circle cx="154" cy="180" r="3" fill="#0f172a" />
                    <text x="172" y="128" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('Rs', 12.5)}
                    </text>
                    <line x1="64" y1="180" x2="294" y2="180" stroke="#0f172a" strokeWidth="2.2" />

                    {/* Input current ii arrow */}
                    <line x1="200" y1="57" x2="242" y2="57" stroke="#4338ca" strokeWidth="2" />
                    <path d="M 237 52 L 246 57 L 237 62 z" fill="#4338ca" />
                    <text x="221" y="48" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('ii', 12)}
                    </text>
                  </g>
                )}

                {/* Amplifier Input Port Ri at x=294 */}
                <circle cx="228" cy="70" r="4" fill="#ffffff" stroke="#4338ca" strokeWidth="2" />
                <circle cx="228" cy="180" r="4" fill="#ffffff" stroke="#4338ca" strokeWidth="2" />
                <path d={vRes(294, 70, 180)} fill="none" stroke="#4338ca" strokeWidth="2.2" />
                <text x="312" y="128" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('Ri', 13)}
                </text>

                {activeType.inputSourceKind === 'voltage' && (
                  <g>
                    <text x="262" y="96" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700">+</text>
                    <text x="262" y="129" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('vi', 13)}
                    </text>
                    <text x="262" y="164" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700">−</text>
                  </g>
                )}

                {/* OUTPUT SIDE: Voltage Output (Dependent Voltage Source + series Ro) OR Current Output (Dependent Current Source + parallel Ro) */}
                {activeType.outputSourceKind === 'voltage' ? (
                  <g>
                    <line x1="422" y1="70" x2="422" y2="96" stroke="#0f172a" strokeWidth="2.2" />
                    <polygon points="422,96 450,124 422,152 394,124" fill="#ffffff" stroke="#4338ca" strokeWidth="2.2" />
                    <text x="422" y="117" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700">+</text>
                    <text x="422" y="139" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700">−</text>
                    <line x1="422" y1="152" x2="422" y2="180" stroke="#0f172a" strokeWidth="2.2" />
                    <text x="384" y="128" textAnchor="end" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation(activeType.dependentLabel, 12.5)}
                    </text>

                    {/* Series Ro */}
                    <path d={hRes(422, 566, 70)} fill="none" stroke="#0f172a" strokeWidth="2.2" />
                    <text x="494" y="54" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('Ro', 12.5)}
                    </text>
                    <line x1="566" y1="70" x2="682" y2="70" stroke="#0f172a" strokeWidth="2.2" />
                    <line x1="422" y1="180" x2="682" y2="180" stroke="#0f172a" strokeWidth="2.2" />
                  </g>
                ) : (
                  <g>
                    <line x1="422" y1="70" x2="422" y2="96" stroke="#0f172a" strokeWidth="2.2" />
                    <polygon points="422,96 450,124 422,152 394,124" fill="#ffffff" stroke="#4338ca" strokeWidth="2.2" />
                    <line x1="422" y1="138" x2="422" y2="110" stroke="#4338ca" strokeWidth="2.2" />
                    <path d="M 417 116 L 422 107 L 427 116 z" fill="#4338ca" />
                    <line x1="422" y1="152" x2="422" y2="180" stroke="#0f172a" strokeWidth="2.2" />
                    <text x="384" y="128" textAnchor="end" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation(activeType.dependentLabel, 12.5)}
                    </text>

                    {/* Parallel Ro at x=530 */}
                    <line x1="422" y1="70" x2="682" y2="70" stroke="#0f172a" strokeWidth="2.2" />
                    <path d={vRes(530, 70, 180)} fill="none" stroke="#0f172a" strokeWidth="2.2" />
                    <circle cx="530" cy="70" r="3" fill="#0f172a" />
                    <circle cx="530" cy="180" r="3" fill="#0f172a" />
                    <text x="548" y="128" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('Ro', 12.5)}
                    </text>
                    <line x1="422" y1="180" x2="682" y2="180" stroke="#0f172a" strokeWidth="2.2" />

                    {/* Output current iL arrow */}
                    <line x1="608" y1="57" x2="650" y2="57" stroke="#059669" strokeWidth="2" />
                    <path d="M 645 52 L 654 57 L 645 62 z" fill="#059669" />
                    <text x="629" y="48" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('iL', 12)}
                    </text>
                  </g>
                )}

                {/* Output port terminals & Load RL */}
                <circle cx="594" cy="70" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2" />
                <circle cx="594" cy="180" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2" />
                <path d={vRes(682, 70, 180)} fill="none" stroke="#059669" strokeWidth="2.4" />
                <text x="702" y="128" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('RL', 13)}
                </text>

                {activeType.outputSourceKind === 'voltage' && (
                  <g>
                    <text x="652" y="96" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="700">+</text>
                    <text x="652" y="129" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {renderSvgNotation('vL', 13)}
                    </text>
                    <text x="652" y="164" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="700">−</text>
                  </g>
                )}
              </svg>

              <div className="mt-2 rounded-lg bg-white border border-slate-200/80 px-3.5 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-600">
                  Loaded Transfer Law:
                </span>
                <MathFormula formula={activeType.loadingFormula} className="text-indigo-900 font-semibold" />
              </div>
            </div>

            {/* Right: Ideal Impedance & Engineering Context Deck */}
            <div className="xl:col-span-5 flex flex-col justify-between gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5">
                  <div className="text-[11px] font-medium text-indigo-700">
                    Ideal Input Resistance (<MathFormula formula="Ri" />)
                  </div>
                  <div className="mt-1 text-lg font-bold font-mono text-indigo-950">
                    {activeType.idealRi}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600">
                    Senses <RichMathText text={activeType.inputQty} inline />
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                  <div className="text-[11px] font-medium text-emerald-700">
                    Ideal Output Resistance (<MathFormula formula="Ro" />)
                  </div>
                  <div className="mt-1 text-lg font-bold font-mono text-emerald-950">
                    {activeType.idealRo}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600">
                    Drives <RichMathText text={activeType.outputQty} inline />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2.5 bg-white">
                <div className="text-xs font-bold text-slate-900">
                  Why These Ideal Impedances Matter
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <RichMathText text={activeType.whyIdeal} inline />
                </p>
                <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <strong className="text-slate-800">Real-World Examples: </strong>
                  {activeType.example}
                </div>
              </div>

              <div className="rounded-lg bg-slate-900 text-slate-100 px-3.5 py-2.5 text-xs leading-relaxed">
                <span className="font-mono font-bold text-emerald-400 mr-1.5">
                  MEMORY TRICK:
                </span>
                To sense <strong>voltage</strong> without loading → <MathFormula formula="Ri = ∞" className="text-white" />. To sense <strong>current</strong> → <MathFormula formula="Ri = 0" className="text-white" />. To deliver <strong>voltage</strong> → <MathFormula formula="Ro = 0" className="text-white" />. To deliver <strong>current</strong> → <MathFormula formula="Ro = ∞" className="text-white" />.
              </div>
            </div>
          </div>

          {/* 4-Row Canonical Summary Matrix */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-900">
                Four Fundamental Amplifier Types — Summary Matrix
              </span>
              <span className="text-slate-600">
                <strong className="text-indigo-700">Classified By:</strong> Input Signal (Voltage/Current) × Output Signal (Voltage/Current)
              </span>
            </div>
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="px-4 py-2.5">Amplifier Type</th>
                  <th className="px-3.5 py-2.5">Input Signal</th>
                  <th className="px-3.5 py-2.5">Output Signal</th>
                  <th className="px-3.5 py-2.5">Controlled Source</th>
                  <th className="px-3.5 py-2.5">Gain Definition</th>
                  <th className="px-3.5 py-2.5">Units</th>
                  <th className="px-3.5 py-2.5">Ideal <MathFormula formula="Ri" /></th>
                  <th className="px-3.5 py-2.5">Ideal <MathFormula formula="Ro" /></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FOUR_AMP_TYPES.map((amp) => {
                  const isCurrent = amp.id === selectedTypeId;
                  return (
                    <tr
                      key={amp.id}
                      onClick={() => setSelectedTypeId(amp.id)}
                      className={`cursor-pointer transition-colors ${
                        isCurrent ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                        {amp.name}
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-700 whitespace-nowrap">
                        <RichMathText text={amp.inputQty} inline />
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-700 whitespace-nowrap">
                        <RichMathText text={amp.outputQty} inline />
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-xs text-indigo-700 font-semibold">
                        {amp.controlledSource}
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <MathFormula formula={amp.gainFormula} />
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-600 whitespace-nowrap">{amp.gainUnit}</td>
                      <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-800 whitespace-nowrap">
                        {amp.idealRi}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-800 whitespace-nowrap">
                        {amp.idealRo}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 02: OPERATING CLASSES (CLASS A, AB, B, C) WAVEFORM LAB
       * ==================================================================*/}
      <section
        id="t12-sec2"
        className="scroll-mt-6 bg-white rounded-xl border border-slate-200 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div>
            <p className="text-xs font-mono font-semibold text-emerald-700 mb-1">
              02. CLASSIFICATION BY OPERATING POINT &amp; CONDUCTION ANGLE
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Amplifier Classes — Class A, B, AB, C &amp; D
            </h3>
            <p className="mt-1 text-sm text-slate-600 max-w-3xl">
              For linear classes (A, AB, B, C), the DC Q-point sets the{' '}
              <strong>conduction angle θ</strong> of the 360° input cycle; <strong>Class D</strong> operates transistors strictly as fast ON/OFF PWM switches for &gt;90% efficiency. Use the controls right below the waveform to compare linearity versus efficiency live.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            {/* Left Canvas: 2-Cycle SVG Oscilloscope */}
            <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-slate-800">
                  COLLECTOR CURRENT WAVEFORM (2 FULL CYCLES · 0°–720°)
                </span>
                <span className="font-mono font-semibold text-indigo-700 tabular-nums">
                  {activeClass.name} · θ = {conductionAngle}°
                </span>
              </div>

              <svg
                viewBox="0 0 600 258"
                className="w-full h-auto"
                role="img"
                aria-label={`Collector current waveform for ${activeClass.name} amplifier at conduction angle ${conductionAngle} degrees`}
              >
                {/* Vertical cycle grid lines (0°, 180°, 360°, 540°, 720°) */}
                {[0, 180, 360, 540, 720].map((deg, idx) => {
                  const x = 64 + (idx / 4) * 500;
                  return (
                    <g key={deg}>
                      <line
                        x1={x}
                        y1="30"
                        x2={x}
                        y2="228"
                        stroke={deg % 360 === 0 ? '#cbd5e1' : '#e2e8f0'}
                        strokeWidth={deg % 360 === 0 ? '1.4' : '1'}
                        strokeDasharray="4 4"
                      />
                      <text
                        x={x}
                        y="246"
                        textAnchor="middle"
                        fill="#64748b"
                        fontSize="10.5"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {deg}°
                      </text>
                    </g>
                  );
                })}

                {/* Top trace: Input AC Sine Reference vi(t) */}
                <line x1="64" y1="74" x2="564" y2="74" stroke="#cbd5e1" strokeWidth="1" />
                <text x="56" y="78" textAnchor="end" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('vi(t)', 11)}
                </text>
                <path
                  d={waveformData.inputPath}
                  fill="none"
                  stroke="#64748b"
                  strokeWidth="1.8"
                  strokeDasharray="5 3"
                />
                <text x="68" y="42" fill="#64748b" fontSize="10" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                  Input Sine Wave (360° reference)
                </text>

                {/* Divider between input & output */}
                <line x1="48" y1="118" x2="574" y2="118" stroke="#e2e8f0" strokeWidth="1" />

                {/* Output Cutoff Baseline (iC = 0 mA) */}
                <line x1="64" y1="222" x2="564" y2="222" stroke="#0f172a" strokeWidth="1.8" />
                <text x="56" y="226" textAnchor="end" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  0 mA
                </text>

                {/* Quiescent Q-point DC level dashed line */}
                {waveformData.qNorm > 0.02 && (
                  <g>
                    <line
                      x1="64"
                      y1={waveformData.qY}
                      x2="564"
                      y2={waveformData.qY}
                      stroke="#059669"
                      strokeWidth="1.4"
                      strokeDasharray="4 3"
                    />
                    <text
                      x="56"
                      y={waveformData.qY + 4}
                      textAnchor="end"
                      fill="#047857"
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {renderSvgNotation('ICQ', 10.5)}
                    </text>
                  </g>
                )}

                {/* Shaded active conduction areas */}
                {waveformData.fillPolys.map((pts, idx) => (
                  <polygon
                    key={idx}
                    points={pts}
                    fill={
                      activeClass.id === 'A'
                        ? '#6366f1'
                        : activeClass.id === 'AB'
                        ? '#0284c7'
                        : activeClass.id === 'B'
                        ? '#059669'
                        : '#d97706'
                    }
                    fillOpacity="0.18"
                  />
                ))}

                {/* Collector Current Output Curve iC(t) */}
                <path
                  d={waveformData.outputPath}
                  fill="none"
                  stroke={
                    activeClass.id === 'A'
                      ? '#4f46e5'
                      : activeClass.id === 'AB'
                      ? '#0284c7'
                      : activeClass.id === 'B'
                      ? '#059669'
                      : '#d97706'
                  }
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />

                <text x="68" y="134" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {renderSvgNotation('iC(t) Output Current', 10.5)} —{' '}
                  {conductionAngle === 360
                    ? 'Full 360° Unclipped Conduction'
                    : `Conducts ${conductionAngle}° per 360° cycle (Cutoff for ${360 - conductionAngle}°)`}
                </text>
              </svg>

              {/* Live Class Preset Buttons + Conduction Angle Slider (Directly Below Waveform) */}
              <div className="rounded-lg bg-white border border-indigo-200/80 p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="conduction-angle-slider"
                    className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                    Conduction Angle (θ):{' '}
                    <span className="font-mono font-bold text-indigo-700 tabular-nums">
                      {conductionAngle}° ({((conductionAngle / 360) * 100).toFixed(0)}%)
                    </span>
                  </label>
                  <div
                    className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg"
                    role="group"
                    aria-label="Select amplifier operating class"
                  >
                    {AMP_CLASSES.map((cls) => {
                      const isActive = activeClass.id === cls.id;
                      return (
                        <button
                          key={cls.id}
                          type="button"
                          onClick={() => setConductionAngle(cls.defaultAngle)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                            isActive
                              ? 'bg-slate-900 text-white shadow-xs'
                              : 'text-slate-700 hover:text-slate-900'
                          }`}
                        >
                          {cls.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <input
                  id="conduction-angle-slider"
                  type="range"
                  min={90}
                  max={360}
                  step={5}
                  value={conductionAngle}
                  onChange={(e) => setConductionAngle(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-500">
                  <span>90° (Class C)</span>
                  <span>180° (Class B)</span>
                  <span>220° (Class AB)</span>
                  <span>360° (Class A)</span>
                </div>
              </div>
            </div>

            {/* Right: Live Telemetry & Engineering Diagnosis */}
            <div className="xl:col-span-5 flex flex-col justify-between gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="text-[11px] text-slate-500 font-medium">
                    Detected Operating Class
                  </div>
                  <div className="mt-1 text-xl font-bold text-slate-900">
                    {activeClass.name}
                  </div>
                  <div className="mt-0.5 text-[11px] font-mono text-indigo-700">
                    {activeClass.angleRange}
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                  <div className="text-[11px] text-emerald-700 font-medium">
                    Max Theoretical Efficiency (<MathFormula formula="ηmax" />)
                  </div>
                  <div className="mt-1 text-base font-bold font-mono text-emerald-950 tabular-nums">
                    {waveformData.estEffLabel}
                  </div>
                  <div className="mt-0.5 text-[11px] text-emerald-800/80">
                    Higher θ → lower efficiency
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="text-[11px] text-slate-500 font-medium">
                    DC Q-Point Location
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-900 leading-snug">
                    <RichMathText text={activeClass.qPoint} inline />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="text-[11px] text-slate-500 font-medium">
                    Linearity / Distortion
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-900 leading-snug">
                    {activeClass.distortion}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 flex-1">
                <div className="text-xs font-bold text-slate-900">
                  How {activeClass.name} Works
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {activeClass.explanation}
                </p>
                <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <strong className="text-slate-800">Best Suited For: </strong>
                  {activeClass.application}
                </div>
              </div>
            </div>
          </div>

          {/* Class A / AB / B / C Reference Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="px-4 py-2.5">Class</th>
                  <th className="px-3.5 py-2.5">Conduction Angle (θ)</th>
                  <th className="px-3.5 py-2.5">Q-Point Position</th>
                  <th className="px-3.5 py-2.5">Max Efficiency (<MathFormula formula="ηmax" />)</th>
                  <th className="px-3.5 py-2.5">Distortion</th>
                  <th className="px-4 py-2.5">Primary Application</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {AMP_CLASSES.map((cls) => {
                  const isCurrent = activeClass.id === cls.id;
                  return (
                    <tr
                      key={cls.id}
                      onClick={() => setConductionAngle(cls.defaultAngle)}
                      className={`cursor-pointer transition-colors ${
                        isCurrent ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-4 py-2.5 font-bold text-slate-900">{cls.name}</td>
                      <td className="px-3.5 py-2.5 font-mono text-xs text-indigo-700 font-semibold">
                        {cls.angleRange}
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-700"><RichMathText text={cls.qPoint} inline /></td>
                      <td className="px-3.5 py-2.5 font-mono text-xs font-semibold text-emerald-700">
                        {cls.maxEfficiency}
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-700">{cls.distortion}</td>
                      <td className="px-4 py-2.5 text-slate-600">{cls.application}</td>
                    </tr>
                  );
                })}
                <tr className="bg-sky-50/40">
                  <td className="px-4 py-2.5 font-bold text-slate-900">Class D</td>
                  <td className="px-3.5 py-2.5 font-mono text-xs text-sky-700 font-semibold">
                    Switching (PWM)
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-700">
                    Fully ON or Fully OFF (Switch)
                  </td>
                  <td className="px-3.5 py-2.5 font-mono text-xs font-semibold text-emerald-700">
                    &gt; 90% (up to ~95%)
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-700">
                    Very Low (after LC low-pass filter)
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">
                    Smartphones, Bluetooth speakers, subwoofers, high-power compact audio
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 03: STAGES, ACTIVE DEVICE, FREQUENCY, SIGNAL, COUPLING & CONFIG
       * ==================================================================*/}
      <section
        id="t12-sec3"
        className="scroll-mt-6 bg-white rounded-xl border border-slate-200 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70">
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-xs font-mono font-semibold text-sky-700 mb-1">
                03. ADDITIONAL ENGINEERING CLASSIFICATION AXES
              </p>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Classification by Number of Stages, Active Device, Frequency, Signal Level, Coupling &amp; Configuration
              </h3>
              <p className="mt-1 text-sm text-slate-600 max-w-3xl">
                Beyond signal type and conduction class, amplifiers are classified by stage count (single-stage vs. multistage), active device technology (BJT, JFET, MOSFET, Op-Amp), operating frequency band, signal strength, coupling method, and transistor configuration.
              </p>
            </div>

            {/* 6-Axis Segmented Switcher */}
            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start"
              role="tablist"
              aria-label="Additional classification criteria"
            >
              {(
                [
                  { id: 'stages', label: 'Number of Stages' },
                  { id: 'device', label: 'Active Device Used' },
                  { id: 'frequency', label: 'Frequency Band' },
                  { id: 'signal', label: 'Signal Strength' },
                  { id: 'coupling', label: 'Coupling Method' },
                  { id: 'configuration', label: 'Configuration' },
                ] as { id: TaxonomyAxis; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={taxonomyAxis === tab.id}
                  onClick={() => setTaxonomyAxis(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    taxonomyAxis === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {/* AXIS 1: NUMBER OF STAGES (SINGLE-STAGE vs MULTISTAGE) */}
          {taxonomyAxis === 'stages' && (() => {
            const perStageGain = 20; // 26.02 dB per stage
            const fH1KHz = 100;
            const totalLinear = Math.pow(perStageGain, stageCountDemo);
            const totalDb = stageCountDemo * 20 * Math.log10(perStageGain);
            const shrink = Math.sqrt(Math.pow(2, 1 / stageCountDemo) - 1);
            const fHnKHz = fH1KHz * shrink;
            const netPhase = (stageCountDemo * 180) % 360;

            return (
              <div className="space-y-5">
                {/* Side-by-side Single-Stage vs Multistage Architecture Cards */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {/* Single-Stage Card */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-mono font-semibold text-slate-500">
                          ONE ACTIVE DEVICE (n = 1)
                        </div>
                        <h4 className="text-base font-bold text-slate-900">
                          Single-Stage Amplifier
                        </h4>
                      </div>
                      <Layers className="w-4 h-4 text-slate-500 shrink-0" />
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200 p-2.5">
                      <svg
                        viewBox="0 0 430 92"
                        className="w-full h-auto block"
                        role="img"
                        aria-label="Single-stage amplifier block diagram"
                      >
                        <rect x="8" y="24" width="76" height="44" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" />
                        <text x="46" y="43" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="700">Source</text>
                        <text x="46" y="58" textAnchor="middle" fill="#475569" fontSize="9.5">{renderSvgNotation('vs, Rs', 9.5)}</text>

                        <line x1="84" y1="46" x2="128" y2="46" stroke="#475569" strokeWidth="1.5" />
                        <polygon points="127,42 135,46 127,50" fill="#475569" />

                        <rect x="135" y="14" width="160" height="64" rx="7" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.6" />
                        <text x="215" y="36" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700">1 Transistor Stage</text>
                        <text x="215" y="52" textAnchor="middle" fill="#4338ca" fontSize="10">{renderSvgNotation('Av1 (Limited Gain)', 10)}</text>
                        <text x="215" y="67" textAnchor="middle" fill="#475569" fontSize="9.5">{renderSvgNotation('Moderate Ri · Ro ≈ RC', 9.5)}</text>

                        <line x1="295" y1="46" x2="339" y2="46" stroke="#475569" strokeWidth="1.5" />
                        <polygon points="338,42 346,46 338,50" fill="#475569" />

                        <rect x="346" y="24" width="76" height="44" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" />
                        <text x="384" y="43" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="700">Load</text>
                        <text x="384" y="58" textAnchor="middle" fill="#475569" fontSize="9.5">{renderSvgNotation('RL', 9.5)}</text>
                      </svg>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">
                      Uses a single BJT or FET with its biasing network. Compact and wide-bandwidth, but one transistor cannot simultaneously deliver very high gain, very high <MathFormula formula="Ri" />, and very low <MathFormula formula="Ro" /> to drive heavy loads (e.g., 8 Ω speaker).
                    </p>
                  </div>

                  {/* Multistage Card */}
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/35 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-mono font-semibold text-indigo-700">
                          CASCADED STAGES (n ≥ 2)
                        </div>
                        <h4 className="text-base font-bold text-slate-900">
                          Multistage (Cascaded) Amplifier
                        </h4>
                      </div>
                      <Layers className="w-4 h-4 text-indigo-600 shrink-0" />
                    </div>

                    <div className="rounded-lg bg-white border border-indigo-200/80 p-2.5">
                      <svg
                        viewBox="0 0 430 92"
                        className="w-full h-auto block"
                        role="img"
                        aria-label="Multistage cascaded amplifier block diagram"
                      >
                        <rect x="6" y="28" width="38" height="36" rx="5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.3" />
                        <text x="25" y="50" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700">{renderSvgNotation('vs', 10)}</text>

                        <line x1="44" y1="46" x2="58" y2="46" stroke="#475569" strokeWidth="1.4" />
                        <polygon points="57,43 63,46 57,49" fill="#475569" />

                        <rect x="63" y="18" width="84" height="56" rx="6" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.5" />
                        <text x="105" y="36" textAnchor="middle" fill="#312e81" fontSize="10" fontWeight="700">Stage 1</text>
                        <text x="105" y="50" textAnchor="middle" fill="#4338ca" fontSize="9">Input Buffer</text>
                        <text x="105" y="64" textAnchor="middle" fill="#475569" fontSize="8.8">{renderSvgNotation('High Ri1', 8.8)}</text>

                        <line x1="147" y1="46" x2="171" y2="46" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="3 2" />
                        <polygon points="170,43 176,46 170,49" fill="#0284c7" />

                        <rect x="176" y="18" width="84" height="56" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
                        <text x="218" y="36" textAnchor="middle" fill="#0c4a6e" fontSize="10" fontWeight="700">Stage 2</text>
                        <text x="218" y="50" textAnchor="middle" fill="#0369a1" fontSize="9">Gain Stage</text>
                        <text x="218" y="64" textAnchor="middle" fill="#475569" fontSize="8.8">{renderSvgNotation('High Av2', 8.8)}</text>

                        <line x1="260" y1="46" x2="284" y2="46" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 2" />
                        <polygon points="283,43 289,46 283,49" fill="#059669" />

                        <rect x="289" y="18" width="82" height="56" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
                        <text x="330" y="36" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700">Stage 3</text>
                        <text x="330" y="50" textAnchor="middle" fill="#047857" fontSize="9">Output Driver</text>
                        <text x="330" y="64" textAnchor="middle" fill="#475569" fontSize="8.8">{renderSvgNotation('Low Ro', 8.8)}</text>

                        <line x1="371" y1="46" x2="384" y2="46" stroke="#475569" strokeWidth="1.4" />
                        <polygon points="383,43 389,46 383,49" fill="#475569" />

                        <rect x="389" y="28" width="35" height="36" rx="5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.3" />
                        <text x="406" y="50" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700">{renderSvgNotation('RL', 10)}</text>
                      </svg>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">
                      Connects multiple stages in <strong>cascade</strong> (output of Stage 1 drives input of Stage 2) via RC, direct, or transformer coupling. Achieves high overall gain and impedance matching—at the trade-off of inter-stage loading (<MathFormula formula="R'L1 = RC1 ∥ Ri2" />) and bandwidth narrowing.
                    </p>
                  </div>
                </div>

                {/* Interactive Stage-Count Scaling Quick Strip */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-mono font-semibold text-indigo-700">
                        INTERACTIVE STAGE-COUNT SCALING (IDENTICAL CE STAGES:{' '}
                        <MathFormula formula="Av1 = 20 V/V" className="text-indigo-700" /> ·{' '}
                        <MathFormula formula="fH1 = 100 kHz" className="text-indigo-700" />)
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Switch <MathFormula formula="n" /> to see linear gain multiply, dB gain add, phase flip, and upper cutoff <MathFormula formula="fH(n)" /> shrink.
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg shrink-0">
                      {[1, 2, 3, 4].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setStageCountDemo(n)}
                          className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-colors whitespace-nowrap ${
                            stageCountDemo === n
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-700 hover:bg-white/70'
                          }`}
                        >
                          {n === 1 ? '1 Stage' : `${n} Stages`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-lg bg-white border border-slate-200 p-3">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">Overall Gain (Linear)</div>
                      <div className="mt-1 text-base font-bold font-mono text-indigo-700 tabular-nums">
                        {totalLinear >= 1000 ? `${(totalLinear / 1000).toFixed(totalLinear >= 10000 ? 0 : 1)}k` : totalLinear} V/V
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        <MathFormula formula="Av(total) = Av1^n" />
                      </div>
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200 p-3">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">Overall Gain (dB)</div>
                      <div className="mt-1 text-base font-bold font-mono text-slate-900 tabular-nums">
                        {totalDb.toFixed(1)} dB
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {stageCountDemo} × 26.0 dB (additive)
                      </div>
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200 p-3">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">
                        Upper Cutoff <MathFormula formula="fH(n)" className="normal-case text-slate-600" />
                      </div>
                      <div className="mt-1 text-base font-bold font-mono text-amber-700 tabular-nums">
                        {fHnKHz.toFixed(1)} kHz
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        Factor: {(shrink * 100).toFixed(1)}% of <MathFormula formula="fH1" />
                      </div>
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200 p-3">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">Net CE Phase Shift</div>
                      <div className="mt-1 text-base font-bold font-mono text-slate-900 tabular-nums">
                        {netPhase}° ({netPhase === 0 ? 'In-Phase' : 'Inverted'})
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 font-mono">
                        {stageCountDemo} × 180° = {stageCountDemo * 180}°
                      </div>
                    </div>
                  </div>
                </div>

                {/* Single-Stage vs Multistage Comparison Table */}
                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono uppercase text-slate-600">
                          <th className="py-2.5 px-3.5 w-40">Criterion</th>
                          <th className="py-2.5 px-3.5">Single-Stage Amplifier</th>
                          <th className="py-2.5 px-3.5">Multistage (Cascaded) Amplifier</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white leading-relaxed">
                        {STAGE_COMPARISON_ROWS.map((row) => (
                          <tr key={row.criterion} className="hover:bg-slate-50/60">
                            <td className="py-2.5 px-3.5 font-semibold text-slate-900 align-top">
                              <RichMathText text={row.criterion} inline />
                            </td>
                            <td className="py-2.5 px-3.5 text-slate-700 align-top">
                              <RichMathText text={row.singleStage} inline />
                            </td>
                            <td className="py-2.5 px-3.5 text-slate-700 align-top">
                              <RichMathText text={row.multistage} inline />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* AXIS 2: ACTIVE DEVICE USED (BJT, JFET, MOSFET, OP-AMP, SPECIALTY) */}
          {taxonomyAxis === 'device' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {ACTIVE_DEVICE_CLASSES.map((dev) => (
                  <div
                    key={dev.id}
                    className={`rounded-xl border p-4 space-y-2.5 flex flex-col justify-between ${dev.accent}`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold text-slate-600 uppercase">
                          {dev.shortTag}
                        </span>
                        <Cpu className="w-4 h-4 text-slate-500 shrink-0" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{dev.name}</h4>

                      <div className="rounded-lg bg-white/85 border border-slate-200/80 p-2.5 space-y-1 text-xs">
                        <div>
                          <span className="text-slate-500">Control: </span>
                          <strong className="text-slate-800">
                            <RichMathText text={dev.controlType} inline />
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Input Z: </span>
                          <strong className="text-indigo-800">
                            <RichMathText text={dev.inputZ} inline />
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Gain: </span>
                          <span className="text-slate-800">
                            <RichMathText text={dev.gainChar} inline />
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed">
                        <RichMathText text={dev.strengths} inline />
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-200/70 text-[11px] text-slate-600 leading-relaxed">
                      <strong className="text-slate-800">Typical Use: </strong>
                      {dev.applications}
                    </div>
                  </div>
                ))}
              </div>

              {/* Compact Quick-Compare Device Matrix */}
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono uppercase text-slate-600">
                        <th className="py-2.5 px-3.5">Active Device</th>
                        <th className="py-2.5 px-3.5">Control Mechanism</th>
                        <th className="py-2.5 px-3.5">Input Resistance</th>
                        <th className="py-2.5 px-3.5">Key Advantage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white leading-relaxed">
                      <tr className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3.5 font-semibold text-slate-900">BJT</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Current-controlled (<MathFormula formula="ic = β·ib" />)</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Moderate (kΩ range)</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Highest <MathFormula formula="gm" /> per mA; strong voltage gain &amp; current drive</td>
                      </tr>
                      <tr className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3.5 font-semibold text-slate-900">JFET</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Voltage-controlled (<MathFormula formula="vgs" />)</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Very High (10<sup>8</sup>–10<sup>10</sup> Ω)</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Ultra-low input noise; ideal for high-impedance sensors</td>
                      </tr>
                      <tr className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3.5 font-semibold text-slate-900">MOSFET</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Voltage-controlled (insulated gate)</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Ultra-High (<MathFormula formula="ig = 0" /> at DC)</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Dominates CMOS ICs &amp; high-efficiency switching power amps</td>
                      </tr>
                      <tr className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3.5 font-semibold text-slate-900">Op-Amp (IC)</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Differential voltage (<MathFormula formula="vid" />)</td>
                        <td className="py-2.5 px-3.5 text-slate-700">MΩ (BJT) to TΩ (FET)</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Exact closed-loop gain set solely by external resistor ratios</td>
                      </tr>
                      <tr className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3.5 font-semibold text-slate-900">BiCMOS / Tube / GaAs</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Hybrid / Voltage-controlled</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Ultra-High</td>
                        <td className="py-2.5 px-3.5 text-slate-700">Best-of-both IC speed (BiCMOS), GHz RF (GaAs/GaN), high-voltage/warm audio (Tube)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* AXIS 3: FREQUENCY BAND SPECTRUM */}
          {taxonomyAxis === 'frequency' && (
            <div className="space-y-5">
              <div>
                <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <Radio className="w-4 h-4 text-sky-600" />
                  Click any frequency band on the spectrum bar to inspect its bandwidth &amp; coupling:
                </div>

                {/* Interactive Spectrum Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {FREQUENCY_BANDS.map((band) => {
                    const isSelected = band.id === selectedBandId;
                    return (
                      <button
                        key={band.id}
                        type="button"
                        onClick={() => setSelectedBandId(band.id)}
                        className={`text-left rounded-lg border px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                          isSelected
                            ? 'bg-sky-600 border-sky-600 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-sky-300 hover:bg-sky-50/60'
                        }`}
                      >
                        <div className="text-xs font-bold truncate">{band.label}</div>
                        <div
                          className={`mt-0.5 text-[11px] font-mono truncate ${
                            isSelected ? 'text-sky-100' : 'text-slate-500'
                          }`}
                        >
                          {band.range}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Frequency Band Detail Box */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-[11px] font-mono font-semibold text-sky-700">
                    SELECTED FREQUENCY CLASS
                  </div>
                  <div className="mt-1 text-lg font-bold text-slate-900">
                    {activeBand.label} Amplifier
                  </div>
                  <div className="mt-1 text-xs font-mono font-semibold text-sky-900">
                    Band: {activeBand.range}
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    Typical Coupling: <strong className="text-slate-800">{activeBand.coupling}</strong>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-500 mb-1">
                    Engineering Notes
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <RichMathText text={activeBand.notes} inline />
                  </p>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-500 mb-1">
                    Real-World Applications
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {activeBand.applications}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* AXIS 2: SIGNAL STRENGTH (SMALL-SIGNAL vs LARGE-SIGNAL / POWER) */}
          {taxonomyAxis === 'signal' && (() => {
            const phaseSin = Math.sin((signalPhaseDeg * Math.PI) / 180);
            const phaseState =
              Math.abs(phaseSin) < 0.08
                ? 'At DC Q-Point (Zero AC Excursion)'
                : phaseSin > 0
                  ? 'Positive Input Half-Cycle: iB ↑ → iC ↑ (0° In-Phase), vCE ↓ (180° Inverted)'
                  : 'Negative Input Half-Cycle: iB ↓ → iC ↓ (0° In-Phase), vCE ↑ (180° Inverted)';

            return (
              <div className="space-y-4">
                {/* Top Row: Synchronized Small-Signal vs Large-Signal Waveforms */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-indigo-800">
                        SMALL-SIGNAL (VOLTAGE) AMPLIFIER · TINY LINEAR SWING
                      </span>
                      <Activity className="w-4 h-4 text-indigo-600 shrink-0" />
                    </div>
                    <SignalStrengthCeGraph mode="small" phaseDeg={signalPhaseDeg} />
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-amber-800">
                        LARGE-SIGNAL (POWER) AMPLIFIER · FULL LOAD-LINE SWING
                      </span>
                      <Cpu className="w-4 h-4 text-amber-600 shrink-0" />
                    </div>
                    <SignalStrengthCeGraph mode="large" phaseDeg={signalPhaseDeg} />
                  </div>
                </div>

                {/* Interactive 180° Phase-Shift Control Bar — Directly Below Both Waveforms */}
                <div className="rounded-xl border border-indigo-200 bg-slate-50/90 p-3.5 space-y-2.5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono font-bold text-indigo-700 uppercase">
                        180° Phase-Shift Controls
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsPlayingSignalPhase((p) => !p)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                          isPlayingSignalPhase
                            ? 'bg-rose-600 text-white hover:bg-rose-700'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                      >
                        {isPlayingSignalPhase ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            Pause Cycle
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            Play AC Cycle
                          </>
                        )}
                      </button>

                      {[
                        { deg: 0, label: '0° (Q)' },
                        { deg: 90, label: '90° (Peak A)' },
                        { deg: 180, label: '180° (Q)' },
                        { deg: 270, label: '270° (Trough B)' },
                      ].map((preset) => {
                        const isNear = Math.abs(Math.round(signalPhaseDeg) - preset.deg) <= 2;
                        return (
                          <button
                            key={preset.deg}
                            type="button"
                            onClick={() => {
                              setIsPlayingSignalPhase(false);
                              setSignalPhaseDeg(preset.deg);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border transition-colors whitespace-nowrap ${
                              isNear
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/60'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>

                    <div
                      className={`text-xs font-medium px-3 py-1 rounded-lg border shrink-0 ${
                        Math.abs(phaseSin) < 0.08
                          ? 'bg-white border-slate-200 text-slate-700'
                          : phaseSin > 0
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      {phaseState}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-slate-700 whitespace-nowrap w-24">
                      <MathFormula formula="ωt" /> = {Math.round(signalPhaseDeg)}°
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={540}
                      step={1}
                      value={Math.round(signalPhaseDeg)}
                      onChange={(e) => {
                        setIsPlayingSignalPhase(false);
                        setSignalPhaseDeg(Number(e.target.value));
                      }}
                      aria-label="Input AC signal phase angle in degrees"
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Comparison Notes Below Controls */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-indigo-200/80 bg-white p-4 space-y-2">
                    <div className="text-xs font-mono font-bold text-indigo-800">
                      SMALL-SIGNAL (VOLTAGE) AMPLIFIER SUMMARY
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      Handles tiny microvolt-to-millivolt inputs (like microphones or sensors) where the Bipolar Junction Transistor (BJT) stays strictly inside a tiny linear patch around its Direct Current (DC) Q-point.
                    </p>
                    <ul className="space-y-1 text-xs text-slate-700">
                      <li><strong>Primary Goal:</strong> Maximize voltage gain (<MathFormula formula="Av" />) and minimize noise/distortion.</li>
                      <li><strong>Load-Line Excursion:</strong> Very small (<MathFormula formula="ΔIC = ±0.9 mA" />, <MathFormula formula="ΔVCE = ∓0.9 V" />) — stays far away from Saturation and Cutoff, so output waveforms are virtually distortion-free.</li>
                      <li><strong>Typical Load &amp; Class:</strong> High impedance (next stage <MathFormula formula="Ri" />, kΩ range); always <strong>Class A</strong> (360° linear conduction).</li>
                      <li><strong>Analysis Tool:</strong> Linear small-signal Hybrid-π / T-model (Unit 1).</li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-amber-200/80 bg-white p-4 space-y-2">
                    <div className="text-xs font-mono font-bold text-amber-800">
                      LARGE-SIGNAL (POWER) AMPLIFIER SUMMARY
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      Delivers large output voltage and current swings (watts of Alternating Current (AC) power) across almost the entire Common-Emitter (CE) load line into heavy low-impedance loads like an 8 Ω speaker or Radio Frequency (RF) antenna.
                    </p>
                    <ul className="space-y-1 text-xs text-slate-700">
                      <li><strong>Primary Goal:</strong> Maximize power efficiency (<MathFormula formula="η = PAC / PDC" />) and safe heat dissipation (<MathFormula formula="PD" />).</li>
                      <li><strong>Load-Line Excursion:</strong> Full swing (<MathFormula formula="ΔIC = ±4.0 mA" />, <MathFormula formula="ΔVCE = ∓4.0 V" />) from near <strong>Saturation</strong> to near <strong>Cutoff</strong> — encounters nonlinear edge curvature, requiring graphical load-line analysis.</li>
                      <li><strong>Typical Load &amp; Class:</strong> Low impedance (4–8 Ω speakers, 50 Ω antennas); <strong>Class AB</strong>, <strong>Class B</strong>, or <strong>Class C</strong>.</li>
                      <li><strong>Analysis Tool:</strong> Large-signal graphical load lines &amp; thermal models (Unit 4).</li>
                    </ul>
                  </div>
                </div>

                {/* Plain-English Projection Reading Guide */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <strong className="text-slate-900">How to Trace the 180° Phase Shift (A → Q → B):</strong>{' '}
                  When the input base current <MathFormula formula="ib" /> rises to its positive peak (<strong>90°, dot A</strong>), the operating point slides <strong>up-left</strong> along the load line—pushing collector current <MathFormula formula="ic" /> to its <strong>maximum</strong> while pulling collector-emitter voltage <MathFormula formula="vce" /> down to its <strong>minimum</strong> (<strong>180° phase inversion</strong>). When <MathFormula formula="ib" /> falls to its negative trough (<strong>270°, dot B</strong>), the point slides <strong>down-right</strong>—minimum <MathFormula formula="ic" /> and maximum <MathFormula formula="vce" />.
                </div>
              </div>
            );
          })()}

          {/* AXIS 3: COUPLING METHOD */}
          {taxonomyAxis === 'coupling' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  name: 'Direct-Coupled',
                  range: 'DC (0 Hz) to High Freq',
                  strength: 'Amplifies steady DC & ultra-low-frequency sensor voltages; standard inside integrated circuits (ICs).',
                  watchout: 'DC bias shifts propagate from stage to stage; needs differential pairs for drift cancellation.',
                },
                {
                  name: 'RC-Coupled',
                  range: 'Audio & Midband AC',
                  strength: 'Lowest cost, compact, flat frequency response across audio band; capacitor isolates stage DC bias.',
                  watchout: 'Cannot pass DC (0 Hz); coupling capacitors cause low-frequency roll-off below `fL`.',
                },
                {
                  name: 'Transformer-Coupled',
                  range: 'Audio Power & Radio Frequency (RF)',
                  strength: 'Matches high collector impedance to low-resistance loads (`R\'L = a²·RL`) for maximum power transfer.',
                  watchout: 'Bulky, expensive, poor frequency flatness due to core saturation and winding capacitances.',
                },
                {
                  name: 'LC / Tuned Coupled',
                  range: 'Narrowband Intermediate Frequency (IF) & RF',
                  strength: 'Selects one desired resonant radio channel (`fr`) while strongly rejecting adjacent interference.',
                  watchout: 'Only works at a narrow resonant band—unsuitable for wideband audio or video signals.',
                },
              ].map((item) => (
                <div
                  key={item.name}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2"
                >
                  <div className="text-sm font-bold text-slate-900">{item.name}</div>
                  <div className="text-[11px] font-mono font-semibold text-indigo-700">
                    {item.range}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <RichMathText text={item.strength} inline />
                  </p>
                  <p className="text-[11px] text-slate-500 pt-1.5 border-t border-slate-200/70 leading-relaxed">
                    <strong>Trade-off: </strong>
                    <RichMathText text={item.watchout} inline />
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* AXIS 4: TRANSISTOR CONFIGURATION */}
          {taxonomyAxis === 'configuration' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  name: 'Common-Base (CB)',
                  spec: 'Very Low `Ri` · Very High `Ro` · High non-inverting `Av`',
                  role: 'High-frequency Radio Frequency (RF) stages & upper transistor in a Cascode amplifier (eliminates Miller effect).',
                },
                {
                  name: 'Common-Emitter (CE)',
                  spec: 'Moderate `Ri` · Moderate–High `Ro` · High inverting `Av` (`180°`)',
                  role: 'Primary voltage-and-power gain workhorse in multistage cascades.',
                },
                {
                  name: 'Common-Collector (CC)',
                  spec: 'Very High `Ri` · Very Low `Ro` · Unity `Av ≈ +1` (`0°`)',
                  role: 'Emitter Follower used as input buffer, speaker output driver, and Darlington stages.',
                },
              ].map((cfg) => (
                <div
                  key={cfg.name}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2"
                >
                  <div className="text-sm font-bold text-slate-900">{cfg.name}</div>
                  <div className="text-xs text-indigo-800 font-medium">
                    <RichMathText text={cfg.spec} inline />
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{cfg.role}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
       * SECTION 04: TOPIC 1.2 MINI CONCEPT CHECK
       * ==================================================================*/}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-0.5">
              04. QUICK CONCEPT CHECK
            </p>
            <h3 className="text-lg font-bold text-slate-900">
              Topic 1.2 Mastery Check ({correctCount} / {TOPIC2_QUESTIONS.length} Correct)
            </h3>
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
          {TOPIC2_QUESTIONS.map((q, idx) => {
            const chosen = answers[q.id];
            const isAnswered = Boolean(chosen);
            const isCorrect = chosen === q.correctId;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm font-semibold text-slate-900 leading-relaxed">
                    <span className="font-mono text-indigo-600 mr-2">Q0{idx + 1}.</span>
                    <RichMathText text={q.prompt} inline />
                  </div>
                  {isAnswered && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          Review
                        </>
                      )}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {q.options.map((opt) => {
                    const isPicked = chosen === opt.id;
                    const isRight = opt.id === q.correctId;
                    let cls =
                      'bg-white border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 text-slate-800';
                    if (isAnswered) {
                      if (isRight) {
                        cls = 'bg-emerald-50/80 border-emerald-500 text-emerald-950';
                      } else if (isPicked && !isRight) {
                        cls = 'bg-rose-50/80 border-rose-400 text-rose-950';
                      } else {
                        cls = 'bg-slate-50 border-slate-200 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                        className={`text-left rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm transition-colors flex items-start gap-2.5 ${cls}`}
                      >
                        <span className="font-mono font-bold uppercase text-xs mt-0.5 shrink-0">
                          {opt.id}.
                        </span>
                        <span className="flex-1 leading-snug">
                          <RichMathText text={opt.text} inline />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong className="text-slate-900">Explanation: </strong>
                    <RichMathText text={q.explanation} inline />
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
