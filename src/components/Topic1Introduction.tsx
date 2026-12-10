import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  MessageSquare,
  SlidersHorizontal,
  ArrowRight,
} from 'lucide-react';
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';
import { LoadingCircuitsExplainer } from './LoadingCircuitsExplainer';
import micImg from '../assets/images/source_microphone_1796380912076.jpg';
import ecgImg from '../assets/images/source_ecg_sensor_1796380915871.jpg';
import antennaImg from '../assets/images/source_rf_antenna_1796380914162.jpg';
import speakerImg from '../assets/images/load_loudspeaker_1796380914628.jpg';
import headphonesImg from '../assets/images/load_headphones_1796380916742.jpg';
import scopeImg from '../assets/images/load_oscilloscope_adc_1796380917125.jpg';

interface RealWorldSource {
  id: string;
  name: string;
  shortName: string;
  image: string;
  vsMv: number;
  rsKohm: number;
  typicalSpec: string;
  role: string;
}

interface RealWorldLoad {
  id: string;
  name: string;
  shortName: string;
  image: string;
  rLoadOhm: number;
  typicalSpec: string;
  role: string;
}

const REAL_WORLD_SOURCES: RealWorldSource[] = [
  {
    id: 'microphone',
    name: 'Dynamic / Condenser Microphone',
    shortName: 'Microphone',
    image: micImg,
    vsMv: 5,
    rsKohm: 10,
    typicalSpec: 'vs = 5 mV · Rs = 10 kΩ',
    role: 'Converts sound pressure into a millivolt audio signal; requires high `Ri1` so source voltage is not lost.',
  },
  {
    id: 'ecg',
    name: 'Biomedical ECG Electrodes',
    shortName: 'ECG Sensor',
    image: ecgImg,
    vsMv: 0.5,
    rsKohm: 50,
    typicalSpec: 'vs = 0.5 mV · Rs = 50 kΩ',
    role: 'Senses microvolt-to-millivolt heart potentials through high skin-contact impedance (`Rs ≈ 50 kΩ`).',
  },
  {
    id: 'antenna',
    name: 'RF Receiver Antenna',
    shortName: 'RF Antenna',
    image: antennaImg,
    vsMv: 0.5,
    rsKohm: 0.05,
    typicalSpec: 'vs = 0.5 mV · Rs = 50 Ω',
    role: 'Captures weak wireless radio waves with a standard `50 Ω` coaxial source impedance.',
  },
];

const REAL_WORLD_LOADS: RealWorldLoad[] = [
  {
    id: 'speaker',
    name: '8 Ω Loudspeaker Driver',
    shortName: '8 Ω Speaker',
    image: speakerImg,
    rLoadOhm: 8,
    typicalSpec: 'RL = 8 Ω (Heavy Load)',
    role: 'Low-impedance voice coil needing substantial current and an ultra-low `Ro` output driver.',
  },
  {
    id: 'headphones',
    name: '32 Ω Studio Headphones',
    shortName: '32 Ω Headphones',
    image: headphonesImg,
    rLoadOhm: 32,
    typicalSpec: 'RL = 32 Ω (Audio Load)',
    role: 'Medium-low impedance personal audio load driven by a clean low-`Ro` emitter-follower buffer.',
  },
  {
    id: 'oscilloscope',
    name: 'Oscilloscope / ADC Input',
    shortName: 'Scope / ADC',
    image: scopeImg,
    rLoadOhm: 1000,
    typicalSpec: 'RL = 1 kΩ (Instrumentation)',
    role: 'Measurement or data-acquisition stage that reads amplified voltage swing (`vL`) with minimal current draw.',
  },
];

interface StageConfig {
  id: number;
  role: string;
  riKohm: number;
  avUnloaded: number;
  roOhm: number;
}

interface ChainPreset {
  id: string;
  label: string;
  description: string;
  sourceId: string;
  loadId: string;
  vsMv: number;
  rsKohm: number;
  rLoadOhm: number;
  stageCount: 1 | 2 | 3;
  stages: StageConfig[];
}

const STAGE_ROLE_TEMPLATES: {
  label: string;
  riKohm: number;
  avUnloaded: number;
  roOhm: number;
}[] = [
  { label: 'High-Ri Input Buffer (CC)', riKohm: 200, avUnloaded: 1, roOhm: 100 },
  { label: 'CE Voltage Gain Stage', riKohm: 5, avUnloaded: 35, roOhm: 2200 },
  { label: 'High-Gain CE Stage', riKohm: 3, avUnloaded: 60, roOhm: 4700 },
  { label: 'Low-Ro Output Driver', riKohm: 50, avUnloaded: 1, roOhm: 4 },
];

const CHAIN_PRESETS: ChainPreset[] = [
  {
    id: 'single-mismatch',
    label: 'Single CE Stage → 8 Ω Load',
    description:
      'Connects a 10 kΩ microphone directly to a single CE stage driving an 8 Ω speaker — exposing severe source and load attenuation.',
    sourceId: 'microphone',
    loadId: 'speaker',
    vsMv: 5,
    rsKohm: 10,
    rLoadOhm: 8,
    stageCount: 1,
    stages: [
      { id: 1, role: 'Single CE Stage', riKohm: 2.5, avUnloaded: 60, roOhm: 3300 },
      { id: 2, role: 'CE Voltage Gain Stage', riKohm: 5, avUnloaded: 40, roOhm: 2200 },
      { id: 3, role: 'Low-Ro Output Driver', riKohm: 80, avUnloaded: 1, roOhm: 2 },
    ],
  },
  {
    id: 'proper-3stage',
    label: 'Proper 3-Stage Cascade',
    description:
      'High-Ri input buffer protects the 10 kΩ source, intermediate CE stage delivers high voltage gain, and low-Ro driver feeds the 8 Ω load cleanly.',
    sourceId: 'microphone',
    loadId: 'speaker',
    vsMv: 5,
    rsKohm: 10,
    rLoadOhm: 8,
    stageCount: 3,
    stages: [
      { id: 1, role: 'High-Ri Input Buffer (CC)', riKohm: 250, avUnloaded: 1, roOhm: 80 },
      { id: 2, role: 'High-Gain CE Stage', riKohm: 8, avUnloaded: 120, roOhm: 2200 },
      { id: 3, role: 'Low-Ro Output Driver', riKohm: 120, avUnloaded: 1, roOhm: 1 },
    ],
  },
  {
    id: 'biomedical-sensor',
    label: 'Weak Sensor Front-End (0.5 mV)',
    description:
      'Amplifies a tiny 0.5 mV high-impedance (50 kΩ) sensor signal to >1 V using two high-gain stages behind a buffered input.',
    sourceId: 'ecg',
    loadId: 'oscilloscope',
    vsMv: 0.5,
    rsKohm: 50,
    rLoadOhm: 1000,
    stageCount: 3,
    stages: [
      { id: 1, role: 'High-Ri Diff/Buffer Input', riKohm: 500, avUnloaded: 10, roOhm: 500 },
      { id: 2, role: 'CE Voltage Gain Stage', riKohm: 20, avUnloaded: 40, roOhm: 1500 },
      { id: 3, role: 'Gain + Output Stage', riKohm: 30, avUnloaded: 8, roOhm: 50 },
    ],
  },
];

interface MiniQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

const TOPIC_1_QUIZ: MiniQuestion[] = [
  {
    id: 't1-q1',
    prompt:
      'Three cascaded amplifier stages have loaded voltage gains of `Av1 = 10`, `Av2 = 20`, and `Av3 = 5`. What is the overall voltage gain in linear ratio and in decibels?',
    options: [
      { id: 'a', label: '`Av = 35 V/V` (`30.9 dB`)' },
      { id: 'b', label: '`Av = 1000 V/V` (`60 dB`)' },
      { id: 'c', label: '`Av = 1000 V/V` (`30 dB`)' },
      { id: 'd', label: '`Av = 200 V/V` (`46 dB`)' },
    ],
    correctId: 'b',
    explanation:
      'Linear stage gains **multiply**: `Av(total) = 10 × 20 × 5 = 1000 V/V`. In decibels, stage gains **add**: `20·log10(10) + 20·log10(20) + 20·log10(5) = 20 + 26.02 + 13.98 = 60 dB` (matching `20·log10(1000) = 60 dB`).',
  },
  {
    id: 't1-q2',
    prompt:
      'A weak sensor has internal resistance `Rs = 10 kΩ`. To transfer at least `95%` of the sensor voltage into Stage 1, what input resistance `Ri1` should the input stage provide?',
    options: [
      { id: 'a', label: '`Ri1 ≪ Rs` (around `500 Ω`)' },
      { id: 'b', label: '`Ri1 = Rs = 10 kΩ`' },
      { id: 'c', label: '`Ri1 ≥ 190 kΩ` (`Ri1 ≫ Rs`)' },
      { id: 'd', label: '`Ri1` does not affect voltage transfer from a resistive source.' },
    ],
    correctId: 'c',
    explanation:
      'By voltage division at the input port, `vi1 / vs = Ri1 / (Rs + Ri1) ≥ 0.95 ⇒ Ri1 ≥ 19 · Rs = 190 kΩ`. That is why multistage voltage amplifiers open with a **high-`Ri` input stage**.',
  },
  {
    id: 't1-q3',
    prompt:
      'Which ordering of specialized stages best fulfills a general-purpose multistage audio amplifier driving a low-impedance speaker?',
    options: [
      {
        id: 'a',
        label: 'Low-`Ri` Power Stage → High-Gain Stage → High-`Ri` Buffer',
      },
      {
        id: 'b',
        label: 'High-`Ri` Input Stage → High-Gain Intermediate Stage(s) → Low-`Ro` Output Driver',
      },
      {
        id: 'c',
        label: 'Three identical Low-`Ro` unity-gain buffers in cascade',
      },
      {
        id: 'd',
        label: 'A single high-`RC` Common-Emitter stage connected directly to the speaker',
      },
    ],
    correctId: 'b',
    explanation:
      'Cascading assigns each requirement to a dedicated stage: the **input stage** prevents source loading (high `Ri`), **intermediate stages** build voltage gain (`Av`), and the **output stage** supplies load current without voltage drop (low `Ro ≪ RL`).',
  },
];

function formatVoltage(volts: number): string {
  const abs = Math.abs(volts);
  if (abs >= 1) return `${volts.toFixed(2)} V`;
  if (abs >= 1e-3) return `${(volts * 1e3).toFixed(2)} mV`;
  return `${(volts * 1e6).toFixed(1)} µV`;
}

function formatOhms(ohms: number): string {
  if (ohms >= 1e6) return `${(ohms / 1e6).toFixed(2)} MΩ`;
  if (ohms >= 1e3) return `${(ohms / 1e3).toFixed(1)} kΩ`;
  return `${ohms.toFixed(0)} Ω`;
}

/**
 * Formats only impedance symbols (Ri, Ro) in stage role names while preserving
 * BJT topology acronyms like CC (Common-Collector) and CE (Common-Emitter) upright.
 */
function renderStageRoleHtml(role: string): React.ReactNode {
  const parts = role.split(/\b(Ri|Ro)\b/g);
  return parts.map((part, idx) => {
    if (part === 'Ri' || part === 'Ro') {
      return (
        <span key={idx} className="inline-flex items-baseline whitespace-nowrap">
          <i className="italic">R</i>
          <sub className="text-[0.72em] leading-none align-sub not-italic font-normal ml-[0.5px]">
            {part.slice(1)}
          </sub>
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderStageRoleSvg(role: string): React.ReactNode {
  const parts = role.split(/\b(Ri|Ro)\b/g);
  let pendingReset = false;
  return parts.map((part, idx) => {
    if (part === 'Ri' || part === 'Ro') {
      const dy = pendingReset ? -2.4 : undefined;
      pendingReset = true;
      return (
        <React.Fragment key={idx}>
          <tspan dy={dy} fontStyle="italic">
            R
          </tspan>
          <tspan dy={2.4} fontSize={7.4} fontStyle="normal" fontWeight="500">
            {part.slice(1)}
          </tspan>
        </React.Fragment>
      );
    }
    if (!part) return null;
    const dy = pendingReset ? -2.4 : undefined;
    pendingReset = false;
    return (
      <tspan key={idx} dy={dy} fontStyle="normal">
        {part}
      </tspan>
    );
  });
}

interface Topic1IntroductionProps {
  onAskTutor: (prompt: string) => void;
}

export const Topic1Introduction: React.FC<Topic1IntroductionProps> = ({
  onAskTutor,
}) => {
  const [vsMv, setVsMv] = useState<number>(CHAIN_PRESETS[1].vsMv);
  const [rsKohm, setRsKohm] = useState<number>(CHAIN_PRESETS[1].rsKohm);
  const [rLoadOhm, setRLoadOhm] = useState<number>(CHAIN_PRESETS[1].rLoadOhm);
  const [stageCount, setStageCount] = useState<1 | 2 | 3>(CHAIN_PRESETS[1].stageCount);
  const [stages, setStages] = useState<StageConfig[]>(CHAIN_PRESETS[1].stages);
  const [activePresetId, setActivePresetId] = useState<string>('proper-3stage');
  const [selectedSourceId, setSelectedSourceId] = useState<string>(CHAIN_PRESETS[1].sourceId);
  const [selectedLoadId, setSelectedLoadId] = useState<string>(CHAIN_PRESETS[1].loadId);

  // Mini quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  const activeSource =
    REAL_WORLD_SOURCES.find((s) => s.id === selectedSourceId) ?? REAL_WORLD_SOURCES[0];
  const activeLoad =
    REAL_WORLD_LOADS.find((l) => l.id === selectedLoadId) ?? REAL_WORLD_LOADS[0];

  const applyPreset = (preset: ChainPreset) => {
    setActivePresetId(preset.id);
    setSelectedSourceId(preset.sourceId);
    setSelectedLoadId(preset.loadId);
    setVsMv(preset.vsMv);
    setRsKohm(preset.rsKohm);
    setRLoadOhm(preset.rLoadOhm);
    setStageCount(preset.stageCount);
    setStages(preset.stages.map((s) => ({ ...s })));
  };

  const handleSelectRealSource = (src: RealWorldSource) => {
    setActivePresetId('custom');
    setSelectedSourceId(src.id);
    setVsMv(src.vsMv);
    setRsKohm(src.rsKohm);
  };

  const handleSelectRealLoad = (load: RealWorldLoad) => {
    setActivePresetId('custom');
    setSelectedLoadId(load.id);
    setRLoadOhm(load.rLoadOhm);
  };

  const updateStage = (idx: number, patch: Partial<StageConfig>) => {
    setActivePresetId('custom');
    setStages((prev) =>
      prev.map((stage, i) => (i === idx ? { ...stage, ...patch } : stage))
    );
  };

  const activeStages = stages.slice(0, stageCount);

  // Compute exact node-by-node two-port signal chain response
  const chainResults = useMemo(() => {
    const vsVolts = vsMv * 1e-3;
    const rsOhm = rsKohm * 1e3;

    const firstRiOhm = activeStages[0].riKohm * 1e3;
    const sourceTransfer = firstRiOhm / (rsOhm + firstRiOhm);
    let currentV = vsVolts * sourceTransfer;

    const stageNodes: {
      stage: StageConfig;
      vIn: number;
      vOutLoaded: number;
      interfaceEfficiency: number;
      loadedStageGain: number;
      loadedStageDb: number;
      unloadedStageDb: number;
    }[] = [];

    let unloadedProduct = 1;

    activeStages.forEach((stage, i) => {
      const nextLoadOhm =
        i < activeStages.length - 1
          ? activeStages[i + 1].riKohm * 1e3
          : rLoadOhm;
      const interfaceEfficiency = nextLoadOhm / (stage.roOhm + nextLoadOhm);
      const loadedStageGain = stage.avUnloaded * interfaceEfficiency;
      const vOutLoaded = currentV * loadedStageGain;

      unloadedProduct *= stage.avUnloaded;

      stageNodes.push({
        stage,
        vIn: currentV,
        vOutLoaded,
        interfaceEfficiency,
        loadedStageGain,
        loadedStageDb: 20 * Math.log10(Math.max(loadedStageGain, 1e-9)),
        unloadedStageDb: 20 * Math.log10(Math.max(stage.avUnloaded, 1e-9)),
      });

      currentV = vOutLoaded;
    });

    const vLoad = currentV;
    const overallGainLinear = vsVolts > 0 ? vLoad / vsVolts : 0;
    const overallGainDb = 20 * Math.log10(Math.max(overallGainLinear, 1e-9));
    const unloadedTotalDb = 20 * Math.log10(Math.max(unloadedProduct, 1e-9));
    const loadTransfer =
      stageNodes[stageNodes.length - 1]?.interfaceEfficiency ?? 1;
    const totalLoadingLossDb = Math.max(0, unloadedTotalDb - overallGainDb);

    return {
      vsVolts,
      sourceTransfer,
      loadTransfer,
      stageNodes,
      vLoad,
      overallGainLinear,
      overallGainDb,
      unloadedProduct,
      unloadedTotalDb,
      totalLoadingLossDb,
    };
  }, [vsMv, rsKohm, rLoadOhm, activeStages]);

  const isSevereAttenuation =
    chainResults.sourceTransfer < 0.5 || chainResults.loadTransfer < 0.5;

  const quizAnsweredCount = Object.keys(quizAnswers).length;
  const quizCorrectCount = TOPIC_1_QUIZ.reduce(
    (acc, q) => acc + (quizAnswers[q.id] === q.correctId ? 1 : 0),
    0
  );

  return (
    <div className="space-y-8">
      {/* Topic Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            1.1 Introduction to Multistage Amplifiers
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-3xl">
            Understand why real electronic systems cascade multiple specialized amplifier stages, how voltage gains multiply linearly (and add in decibels), and how input/output impedance matching governs end-to-end signal transfer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() =>
              onAskTutor(
                'I am studying Unit 1, Topic 1.1 (Introduction to Multistage Amplifiers). Can you guide me step-by-step on why a single BJT CE stage cannot drive an 8 ohm speaker directly from a 10 kOhm microphone?'
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-4 h-4" />
            Discuss Topic 1.1 with AI Tutor
          </button>
        </div>
      </div>

      {/* SECTION A: Structured Concept Notes */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            01. Core Engineering Concepts &amp; Governing Laws
          </h3>
          <span className="text-xs font-mono text-slate-500">
            Sedra &amp; Smith · Millman &amp; Halkias
          </span>
        </div>

        {/* Foundation Card: What Is Ideal Amplification? */}
        <article className="bg-white rounded-xl border border-indigo-200 overflow-hidden">
          <div className="px-5 py-3.5 bg-indigo-50/70 border-b border-indigo-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono font-semibold text-indigo-700">
                FIRST PRINCIPLE · FAITHFUL AMPLIFICATION
              </div>
              <h4 className="text-base font-bold text-slate-900">
                What Is Ideal Amplification?
              </h4>
            </div>
            <div className="px-3 py-1 rounded-lg bg-slate-900 text-white text-sm font-mono font-bold">
              <MathFormula formula="vo(t) = Av · vi(t)" className="text-white" />
            </div>
          </div>

          <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-sm text-slate-700 leading-relaxed">
                An <strong>ideal linear amplifier</strong> produces an output waveform that is an{' '}
                <strong>exact scaled copy</strong> of its input signal—larger in amplitude by a constant factor{' '}
                <MathFormula formula="Av" />, with zero change in shape (optionally inverted by 180° or shifted by a uniform time delay).{' '}
                <strong className="text-slate-900">Any change in waveform shape between the input and output is called distortion.</strong>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
                  <div className="font-mono font-bold text-indigo-700">1. Constant Gain</div>
                  <p className="text-slate-600 leading-relaxed">
                    Every frequency in the signal band receives the exact same gain <MathFormula formula="Av" />.
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
                  <div className="font-mono font-bold text-indigo-700">2. Uniform Delay</div>
                  <p className="text-slate-600 leading-relaxed">
                    Phase shift stays proportional to frequency so all frequency components stay in sync.
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
                  <div className="font-mono font-bold text-indigo-700">3. Strict Linearity</div>
                  <p className="text-slate-600 leading-relaxed">
                    Output stays strictly proportional to input with zero clipping and zero new frequencies added.
                  </p>
                </div>
              </div>
            </div>

            {/* Clean SVG Visual: Input vi(t) -> Ideal Amplifier -> Exact Scaled Output vo(t) = Av·vi(t) */}
            <div className="lg:col-span-5 rounded-xl bg-slate-50 border border-slate-200 p-3">
              <svg
                viewBox="0 0 420 132"
                className="w-full h-auto block"
                role="img"
                aria-label="Ideal amplification diagram showing small input sine wave scaled cleanly into an exact larger replica output wave"
              >
                {/* Input small sine */}
                <line x1="12" y1="68" x2="112" y2="68" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
                <path
                  d="M 16 68 Q 40 46 64 68 T 112 68"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="2.2"
                />
                <text x="64" y="24" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700">
                  Input {renderSvgNotation('vi(t)', 11)}
                </text>
                <text x="64" y="114" textAnchor="middle" fill="#64748b" fontSize="9.5">
                  Small Signal (mV)
                </text>

                {/* Arrow into amplifier */}
                <line x1="116" y1="68" x2="148" y2="68" stroke="#475569" strokeWidth="1.6" />
                <polygon points="147,64 155,68 147,72" fill="#475569" />

                {/* Ideal Amplifier triangle */}
                <polygon
                  points="155,34 155,102 232,68"
                  fill="#eef2ff"
                  stroke="#4f46e5"
                  strokeWidth="2"
                />
                <text x="184" y="65" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="700">
                  Ideal
                </text>
                <text x="184" y="79" textAnchor="middle" fill="#4338ca" fontSize="10.5" fontWeight="700">
                  {renderSvgNotation('× Av', 10.5)}
                </text>

                {/* Arrow out of amplifier */}
                <line x1="232" y1="68" x2="262" y2="68" stroke="#059669" strokeWidth="1.8" />
                <polygon points="261,64 269,68 261,72" fill="#059669" />

                {/* Ideal scaled output sine */}
                <line x1="274" y1="68" x2="408" y2="68" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
                <path
                  d="M 278 68 Q 310 18 342 68 T 406 68"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.6"
                />
                <text x="342" y="18" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700">
                  {renderSvgNotation('vo(t) = Av · vi(t)', 11)}
                </text>
                <text x="342" y="122" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="600">
                  Exact Scaled Replica (No Distortion)
                </text>
              </svg>
            </div>
          </div>
        </article>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <article className="bg-white rounded-xl border border-slate-200 p-5 space-y-2.5">
            <div className="text-xs font-mono font-semibold text-indigo-600">
              Why Cascade?
            </div>
            <h4 className="text-base font-bold text-slate-900">
              Limits of a Single Stage
            </h4>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-snug">
              <li>
                Weak signals (mic, antenna, sensors) need huge gain (<strong>60–100 dB</strong>), beyond one stage’s limit (~20–100).
              </li>
              <li>
                One stage cannot give both <strong>high</strong> <MathFormula formula="Ri" /> and <strong>low</strong> <MathFormula formula="Ro" /> at the same time.
              </li>
              <li>
                Driving a low-resistance load (like a speaker) directly causes heavy signal loss.
              </li>
            </ul>
          </article>

          <article className="bg-white rounded-xl border border-slate-200 p-5 space-y-2.5">
            <div className="text-xs font-mono font-semibold text-emerald-700">
              System Architecture
            </div>
            <h4 className="text-base font-bold text-slate-900">
              Three Specialized Stage Roles
            </h4>
            <div className="text-sm text-slate-700 leading-relaxed space-y-2">
              <p>
                <strong className="text-slate-900">Input Stage:</strong> Very high{' '}
                <MathFormula formula="Ri1 ≫ Rs" /> and low noise to capture weak source voltages without loading.
              </p>
              <p>
                <strong className="text-slate-900">Intermediate Stage(s):</strong> High voltage gain (CE/CS cascades) providing the bulk of amplification.
              </p>
              <p>
                <strong className="text-slate-900">Output Stage:</strong> Very low{' '}
                <MathFormula formula="Ron ≪ RL" /> to deliver large load current cleanly without attenuation.
              </p>
            </div>
          </article>

          <article className="bg-white rounded-xl border border-slate-200 p-5 space-y-2.5">
            <div className="text-xs font-mono font-semibold text-indigo-600">
              Cascade Gain Equations
            </div>
            <h4 className="text-base font-bold text-slate-900">
              Linear Multiplication &amp; dB Sum
            </h4>
            <div className="space-y-2 text-sm text-slate-700">
              <div>
                <div className="text-xs font-semibold text-slate-600 mb-0.5">
                  Linear gains multiply:
                </div>
                <MathFormula
                  formula="Av(total) = Av1 · Av2 · … · Avn"
                  display={true}
                />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-600 mb-0.5">
                  Decibel (dB) gains add:
                </div>
                <MathFormula
                  formula="Av(dB) = Av1(dB) + Av2(dB) + … + Avn(dB)"
                  display={true}
                />
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-snug">
              Find each stage gain <MathFormula formula="Avk" /> with the next stage (<MathFormula formula="Ri" />) or load (<MathFormula formula="RL" />) connected.
            </p>
          </article>
        </div>
      </section>

      {/* SECTION A2: Real-World Signal Sources & Output Loads Visual Reference */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              02. Real-World Signal Sources (Inputs) &amp; Output Loads
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Click any real-world sensor or output load below to plug its typical <MathFormula formula="vs" />, <MathFormula formula="Rs" />, or <MathFormula formula="RL" /> directly into the live cascade lab.
            </p>
          </div>
          <span className="text-xs font-mono text-indigo-600 shrink-0">
            Click to Connect to Lab
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Signal Sources Column */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Signal Sources (Thévenin Input: <MathFormula formula="vs" /> &amp; <MathFormula formula="Rs" />)
                </h4>
                <p className="text-xs text-slate-500">
                  Real sensors produce tiny voltages behind unavoidable internal resistance.
                </p>
              </div>
              <span className="text-[11px] font-mono font-semibold text-indigo-600 shrink-0">
                Input Side
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {REAL_WORLD_SOURCES.map((src) => {
                const isSelected = selectedSourceId === src.id;
                return (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => handleSelectRealSource(src)}
                    className={`text-left rounded-lg border overflow-hidden transition-all flex flex-col focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                      isSelected
                        ? 'border-indigo-600 ring-1 ring-indigo-600/25 bg-indigo-50/40'
                        : 'border-slate-200 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative">
                      <img
                        src={src.image}
                        alt={src.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {isSelected && (
                        <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          Active
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
                      <div>
                        <div className="text-xs font-bold text-slate-900 leading-snug">
                          {src.name}
                        </div>
                        <div className="mt-0.5 text-[11px] font-semibold">
                          <MathFormula formula={src.typicalSpec} className="text-indigo-700" />
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-600 leading-relaxed">
                        <RichMathText text={src.role} className="space-y-1" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Output Loads Column */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Output Loads (Driven Destination: <MathFormula formula="RL" />)
                </h4>
                <p className="text-xs text-slate-500">
                  The final device receiving amplified voltage and current from the last stage.
                </p>
              </div>
              <span className="text-[11px] font-mono font-semibold text-emerald-700 shrink-0">
                Output Side
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {REAL_WORLD_LOADS.map((load) => {
                const isSelected = selectedLoadId === load.id;
                return (
                  <button
                    key={load.id}
                    type="button"
                    onClick={() => handleSelectRealLoad(load)}
                    className={`text-left rounded-lg border overflow-hidden transition-all flex flex-col focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                      isSelected
                        ? 'border-emerald-600 ring-1 ring-emerald-600/25 bg-emerald-50/40'
                        : 'border-slate-200 bg-white hover:border-emerald-300'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative">
                      <img
                        src={load.image}
                        alt={load.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {isSelected && (
                        <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          Active
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
                      <div>
                        <div className="text-xs font-bold text-slate-900 leading-snug">
                          {load.name}
                        </div>
                        <div className="mt-0.5 text-[11px] font-semibold">
                          <MathFormula formula={load.typicalSpec} className="text-emerald-700" />
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-600 leading-relaxed">
                        <RichMathText text={load.role} className="space-y-1" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION A3: Proper Thévenin Equivalent Circuits Explaining Input & Output Loading Loss */}
      <LoadingCircuitsExplainer
        sourceName={activeSource.shortName}
        loadName={activeLoad.shortName}
        vsVolts={chainResults.vsVolts}
        rsOhm={rsKohm * 1000}
        ri1Ohm={activeStages[0].riKohm * 1000}
        vi1Volts={chainResults.stageNodes[0].vIn}
        sourceTransfer={chainResults.sourceTransfer}
        stageCount={stageCount}
        vOutOpenVolts={
          chainResults.stageNodes[stageCount - 1].vIn *
          activeStages[stageCount - 1].avUnloaded
        }
        roLastOhm={activeStages[stageCount - 1].roOhm}
        rLoadOhm={rLoadOhm}
        vLoadVolts={chainResults.vLoad}
        loadTransfer={chainResults.loadTransfer}
        activePresetId={activePresetId}
        onSelectSingleMismatch={() => applyPreset(CHAIN_PRESETS[0])}
        onSelectProper3Stage={() => applyPreset(CHAIN_PRESETS[1])}
      />

      {/* SECTION B: Interactive Multistage Signal-Chain Block Lab */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="border-b border-slate-100 pb-3.5">
          <div className="flex items-start gap-2.5">
            <SlidersHorizontal className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                04. Interactive Signal-Chain Block Lab
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Compare a single mismatched stage against a properly buffered 3-stage cascade. Watch live node voltages, source/load attenuation, and decibel gain accumulation update directly above the controls.
              </p>
            </div>
          </div>
        </div>

        {/* Live Telemetry Strip (Compact 4-Column Tabular Readouts Directly Paired With Signal Chain) */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5">
            <div className="text-xs text-slate-500 flex items-center justify-between gap-1">
              <span>
                End-to-End Gain (<MathFormula formula="vL / vs" className="text-slate-600" />)
              </span>
              <span className="font-mono font-semibold text-emerald-700 shrink-0">
                {chainResults.overallGainDb.toFixed(1)} dB
              </span>
            </div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-900">
              {chainResults.overallGainLinear >= 1000
                ? chainResults.overallGainLinear.toFixed(0)
                : chainResults.overallGainLinear.toFixed(2)}{' '}
              <span className="text-xs font-normal text-slate-500">V/V</span>
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              Unloaded: {chainResults.unloadedTotalDb.toFixed(1)} dB (−
              {chainResults.totalLoadingLossDb.toFixed(1)} dB)
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5">
            <div className="text-xs text-slate-500 flex items-center justify-between gap-1">
              <span>
                Delivered Output <MathFormula formula="vL" className="text-slate-600" />
              </span>
              <span className="font-mono text-indigo-600 shrink-0">
                from {vsMv} mV
              </span>
            </div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-indigo-700">
              {formatVoltage(chainResults.vLoad)}
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              Into <MathFormula formula={`RL = ${formatOhms(rLoadOhm)}`} className="text-slate-600" />
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5">
            <div className="text-xs text-slate-500 flex items-center justify-between gap-1">
              <span>
                Source Transfer (<MathFormula formula="vi1 / vs" className="text-slate-600" />)
              </span>
              <span
                className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                  chainResults.sourceTransfer < 0.5
                    ? 'text-rose-700'
                    : chainResults.sourceTransfer < 0.85
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }`}
              >
                {chainResults.sourceTransfer < 0.5 ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Loaded
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Matched
                  </>
                )}
              </span>
            </div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-900">
              {(chainResults.sourceTransfer * 100).toFixed(1)}%
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              <MathFormula formula={`Ri1 = ${activeStages[0].riKohm} kΩ`} className="text-slate-600" />{' '}
              vs.{' '}
              <MathFormula formula={`Rs = ${formatOhms(rsKohm * 1000)}`} className="text-slate-600" />
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5">
            <div className="text-xs text-slate-500 flex items-center justify-between gap-1">
              <span>
                Output Transfer (<MathFormula formula="vL / von" className="text-slate-600" />)
              </span>
              <span
                className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                  chainResults.loadTransfer < 0.5
                    ? 'text-rose-700'
                    : chainResults.loadTransfer < 0.85
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }`}
              >
                {chainResults.loadTransfer < 0.5 ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Severe Drop
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Strong Drive
                  </>
                )}
              </span>
            </div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-900">
              {(chainResults.loadTransfer * 100).toFixed(1)}%
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              <MathFormula
                formula={`Ro${stageCount} = ${formatOhms(activeStages[stageCount - 1].roOhm)}`}
                className="text-slate-600"
              />{' '}
              vs.{' '}
              <MathFormula formula={`RL = ${formatOhms(rLoadOhm)}`} className="text-slate-600" />
            </div>
          </div>
        </div>

        {/* Live SVG Signal-Chain Block Diagram */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3">
          <svg
            viewBox="0 0 1020 220"
            className="w-full min-w-[780px] h-auto select-none"
            role="img"
            aria-label="Live multistage amplifier signal chain showing source voltage, active cascaded stages, and output load voltage"
          >
            <defs>
              <pattern id="topic1Grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="0.6" />
              </pattern>
            </defs>

            <rect x="0" y="0" width="1020" height="220" rx="8" fill="#f8fafc" />
            <rect x="0" y="0" width="1020" height="220" rx="8" fill="url(#topic1Grid)" />

            {/* Source Block */}
            <rect
              x="16"
              y="38"
              width="132"
              height="126"
              rx="8"
              fill="#ffffff"
              stroke="#64748b"
              strokeWidth="1.6"
            />
            <text
              x="82"
              y="58"
              textAnchor="middle"
              fill="#334155"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Signal Source
            </text>
            <text
              x="82"
              y="74"
              textAnchor="middle"
              fill="#4f46e5"
              fontSize="10"
              fontWeight="600"
              fontFamily="DM Sans, sans-serif"
            >
              {activeSource.shortName}
            </text>
            <text
              x="82"
              y="101"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="12.5"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              {renderSvgNotation(`vs = ${vsMv} mV`, 12.5)}
            </text>
            <text
              x="82"
              y="124"
              textAnchor="middle"
              fill="#475569"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              {renderSvgNotation(`Rs = ${formatOhms(rsKohm * 1000)}`, 11)}
            </text>
            <text
              x="82"
              y="147"
              textAnchor="middle"
              fill={chainResults.sourceTransfer < 0.5 ? '#b91c1c' : '#047857'}
              fontSize="10.5"
              fontWeight="600"
              fontFamily="IBM Plex Mono, monospace"
            >
              {renderSvgNotation(
                `vi1/vs = ${(chainResults.sourceTransfer * 100).toFixed(0)}%`,
                10.5
              )}
            </text>

            {/* Arrow from Source to Stage 1 */}
            <line x1="148" y1="101" x2="200" y2="101" stroke="#0f172a" strokeWidth="1.8" />
            <polygon points="196,96 205,101 196,106" fill="#0f172a" />
            <text
              x="176"
              y="88"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="10"
              fontWeight="600"
              fontFamily="IBM Plex Mono, monospace"
            >
              {formatVoltage(chainResults.stageNodes[0].vIn)}
            </text>

            {/* Active Cascaded Stage Blocks */}
            {chainResults.stageNodes.map((node, idx) => {
              const blockW = 160;
              const gap = 62;
              const startX = 208 + idx * (blockW + gap);
              const accent = idx === 0 ? '#4f46e5' : idx === 1 ? '#0284c7' : '#059669';
              const tint = idx === 0 ? '#eef2ff' : idx === 1 ? '#f0f9ff' : '#ecfdf5';
              const shortRole =
                node.stage.role.length > 22
                  ? `${node.stage.role.slice(0, 20)}…`
                  : node.stage.role;

              return (
                <g key={node.stage.id}>
                  <rect
                    x={startX}
                    y="38"
                    width={blockW}
                    height="126"
                    rx="8"
                    fill={tint}
                    stroke={accent}
                    strokeWidth="1.8"
                  />
                  <text
                    x={startX + blockW / 2}
                    y="58"
                    textAnchor="middle"
                    fill={accent}
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    Stage {idx + 1}
                  </text>
                  <text
                    x={startX + blockW / 2}
                    y="75"
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="10"
                    fontFamily="DM Sans, sans-serif"
                  >
                    {renderStageRoleSvg(shortRole)}
                  </text>
                  <text
                    x={startX + blockW / 2}
                    y="101"
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation(`Av${idx + 1} = ${node.stage.avUnloaded} V/V`, 12)}
                  </text>
                  <text
                    x={startX + blockW / 2}
                    y="123"
                    textAnchor="middle"
                    fill="#475569"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation(
                      `Ri=${node.stage.riKohm}kΩ · Ro=${formatOhms(node.stage.roOhm)}`,
                      10
                    )}
                  </text>
                  <text
                    x={startX + blockW / 2}
                    y="148"
                    textAnchor="middle"
                    fill={node.interfaceEfficiency < 0.5 ? '#b91c1c' : '#047857'}
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    Loaded: {node.loadedStageDb >= 0 ? '+' : ''}
                    {node.loadedStageDb.toFixed(1)} dB
                  </text>

                  {/* Connector arrow to next stage or load */}
                  <line
                    x1={startX + blockW}
                    y1="101"
                    x2={startX + blockW + gap - 8}
                    y2="101"
                    stroke="#0f172a"
                    strokeWidth="1.8"
                  />
                  <polygon
                    points={`${startX + blockW + gap - 12},96 ${
                      startX + blockW + gap - 3
                    },101 ${startX + blockW + gap - 12},106`}
                    fill="#0f172a"
                  />
                  <text
                    x={startX + blockW + gap / 2 - 2}
                    y="88"
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {formatVoltage(node.vOutLoaded)}
                  </text>
                </g>
              );
            })}

            {/* Load Block positioned immediately after the last active stage */}
            {(() => {
              const loadX = 208 + stageCount * 222;
              const loadW = 132;
              return (
                <g>
                  <rect
                    x={loadX}
                    y="38"
                    width={loadW}
                    height="126"
                    rx="8"
                    fill={isSevereAttenuation ? '#fef2f2' : '#ecfdf5'}
                    stroke={isSevereAttenuation ? '#dc2626' : '#059669'}
                    strokeWidth="1.8"
                  />
                  <text
                    x={loadX + loadW / 2}
                    y="58"
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    Output Load
                  </text>
                  <text
                    x={loadX + loadW / 2}
                    y="74"
                    textAnchor="middle"
                    fill={isSevereAttenuation ? '#b91c1c' : '#047857'}
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="DM Sans, sans-serif"
                  >
                    {activeLoad.shortName}
                  </text>
                  <text
                    x={loadX + loadW / 2}
                    y="101"
                    textAnchor="middle"
                    fill={isSevereAttenuation ? '#b91c1c' : '#047857'}
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation(`vL = ${formatVoltage(chainResults.vLoad)}`, 12)}
                  </text>
                  <text
                    x={loadX + loadW / 2}
                    y="124"
                    textAnchor="middle"
                    fill="#475569"
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {renderSvgNotation(`RL = ${formatOhms(rLoadOhm)}`, 11)}
                  </text>
                  <text
                    x={loadX + loadW / 2}
                    y="147"
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="10.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    Total {chainResults.overallGainDb.toFixed(1)} dB
                  </text>
                </g>
              );
            })()}

            {/* Bottom Equation Caption */}
            <text
              x="510"
              y="198"
              textAnchor="middle"
              fill="#475569"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              {renderSvgNotation(
                `Cascade Gain Law: Av(total, dB) = 20·log10(vL / vs) = ${chainResults.overallGainDb.toFixed(
                  1
                )} dB (${stageCount} ${stageCount === 1 ? 'stage' : 'stages'} active)`,
                11
              )}
            </text>
          </svg>
        </div>

        {/* Interactive Presets + Source, Stage Count & Load Controls — Directly Below Signal Chain */}
        <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/25 p-3.5 sm:p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-200/60">
            <span className="text-xs font-mono font-bold text-indigo-800 inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
              INTERACTIVE SIGNAL-CHAIN CONTROLS
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {CHAIN_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    activePresetId === preset.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Source & Load Panel */}
            <div className="lg:col-span-4 rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="text-xs font-bold text-slate-900">
                  Source, Cascade Size &amp; Load
                </h4>
                <span className="text-[11px] font-mono text-slate-500">System Ends</span>
              </div>

              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-50 border border-slate-200 rounded-lg">
                {([1, 2, 3] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setActivePresetId('custom');
                      setStageCount(n);
                    }}
                    className={`py-1 text-xs font-mono font-semibold rounded-md transition-colors ${
                      stageCount === n
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {n} {n === 1 ? 'Stage' : 'Stages'}
                  </button>
                ))}
              </div>

              <div className="space-y-0.5">
                <div className="flex justify-between text-xs text-slate-700">
                  <label htmlFor="t1-vs">Source Amplitude <MathFormula formula="vs" /></label>
                  <span className="font-mono font-semibold">{vsMv} mV</span>
                </div>
                <input
                  id="t1-vs"
                  type="range"
                  min={0.5}
                  max={20}
                  step={0.5}
                  value={vsMv}
                  onChange={(e) => {
                    setActivePresetId('custom');
                    setVsMv(Number(e.target.value));
                  }}
                  className="w-full eca-slider"
                />
              </div>

              <div className="space-y-0.5">
                <div className="flex justify-between text-xs text-slate-700">
                  <label htmlFor="t1-rs">Source Resistance <MathFormula formula="Rs" /></label>
                  <span className="font-mono font-semibold">{formatOhms(rsKohm * 1000)}</span>
                </div>
                <input
                  id="t1-rs"
                  type="range"
                  min={0.05}
                  max={100}
                  step={0.05}
                  value={rsKohm}
                  onChange={(e) => {
                    setActivePresetId('custom');
                    setRsKohm(Number(e.target.value));
                  }}
                  className="w-full eca-slider"
                />
              </div>

              <div className="space-y-0.5">
                <div className="flex justify-between text-xs text-slate-700">
                  <label htmlFor="t1-rl">Load Resistance <MathFormula formula="RL" /></label>
                  <span className="font-mono font-semibold">{formatOhms(rLoadOhm)}</span>
                </div>
                <input
                  id="t1-rl"
                  type="range"
                  min={4}
                  max={2000}
                  step={4}
                  value={rLoadOhm}
                  onChange={(e) => {
                    setActivePresetId('custom');
                    setRLoadOhm(Number(e.target.value));
                  }}
                  className="w-full eca-slider eca-slider-emerald"
                />
              </div>
            </div>

            {/* Individual Stage Cards */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeStages.map((stage, idx) => (
                <div
                  key={stage.id}
                  className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
                    <span className="text-xs font-bold text-slate-900">
                      Stage {idx + 1}
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-indigo-600">
                      {chainResults.stageNodes[idx].loadedStageDb.toFixed(1)} dB
                    </span>
                  </div>

                  {/* Quick Role Picker */}
                  <select
                    id={`stage-role-${idx}`}
                    aria-label={`Stage ${idx + 1} role template`}
                    value={stage.role}
                    onChange={(e) => {
                      const tpl = STAGE_ROLE_TEMPLATES.find(
                        (t) => t.label === e.target.value
                      );
                      if (tpl) {
                        updateStage(idx, {
                          role: tpl.label,
                          riKohm: tpl.riKohm,
                          avUnloaded: tpl.avUnloaded,
                          roOhm: tpl.roOhm,
                        });
                      }
                    }}
                    className="w-full px-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:border-indigo-500"
                  >
                    {!STAGE_ROLE_TEMPLATES.some((t) => t.label === stage.role) && (
                      <option value={stage.role}>{stage.role}</option>
                    )}
                    {STAGE_ROLE_TEMPLATES.map((tpl) => (
                      <option key={tpl.label} value={tpl.label}>
                        {tpl.label}
                      </option>
                    ))}
                  </select>

                  <div className="space-y-0.5">
                    <div className="flex justify-between text-[11px] text-slate-700">
                      <label htmlFor={`st-ri-${idx}`}>
                        <MathFormula formula={`Ri${idx + 1}`} />
                      </label>
                      <span className="font-mono font-semibold">{stage.riKohm} kΩ</span>
                    </div>
                    <input
                      id={`st-ri-${idx}`}
                      type="range"
                      min={0.5}
                      max={500}
                      step={0.5}
                      value={stage.riKohm}
                      onChange={(e) =>
                        updateStage(idx, { riKohm: Number(e.target.value) })
                      }
                      className="w-full eca-slider"
                    />
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex justify-between text-[11px] text-slate-700">
                      <label htmlFor={`st-av-${idx}`}>
                        Unloaded <MathFormula formula={`Av${idx + 1}`} />
                      </label>
                      <span className="font-mono font-semibold">{stage.avUnloaded} V/V</span>
                    </div>
                    <input
                      id={`st-av-${idx}`}
                      type="range"
                      min={1}
                      max={150}
                      step={1}
                      value={stage.avUnloaded}
                      onChange={(e) =>
                        updateStage(idx, { avUnloaded: Number(e.target.value) })
                      }
                      className="w-full eca-slider"
                    />
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex justify-between text-[11px] text-slate-700">
                      <label htmlFor={`st-ro-${idx}`}>
                        <MathFormula formula={`Ro${idx + 1}`} />
                      </label>
                      <span className="font-mono font-semibold">{formatOhms(stage.roOhm)}</span>
                    </div>
                    <input
                      id={`st-ro-${idx}`}
                      type="range"
                      min={1}
                      max={5000}
                      step={1}
                      value={stage.roOhm}
                      onChange={(e) =>
                        updateStage(idx, { roOhm: Number(e.target.value) })
                      }
                      className="w-full eca-slider eca-slider-emerald"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Active Physical Setup Strip (Connects Real Hardware to Circuit Model) */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <img
              src={activeSource.image}
              alt={activeSource.name}
              referrerPolicy="no-referrer"
              className="w-24 h-[72px] sm:w-28 sm:h-20 rounded-lg object-cover border border-slate-200 shrink-0 shadow-2xs"
            />
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-mono text-indigo-600 font-semibold">
                Block 1 · Connected Source
              </div>
              <div className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {activeSource.name}
              </div>
              <div className="text-xs tabular-nums">
                <MathFormula
                  formula={`vs = ${vsMv} mV · Rs = ${formatOhms(rsKohm * 1000)}`}
                  className="text-slate-600"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2.5 text-xs font-mono text-slate-500 shrink-0">
            <ArrowRight className="w-4 h-4 text-indigo-500 shrink-0" />
            <div className="px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-center shadow-2xs">
              <div className="text-[11px] font-semibold text-indigo-600">
                Block 2 · Multistage Cascade
              </div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">
                {stageCount}-Stage Amplifier
              </div>
              <div className="text-xs font-semibold text-emerald-700 tabular-nums">
                {chainResults.overallGainDb.toFixed(1)} dB ({chainResults.overallGainLinear >= 1000
                  ? chainResults.overallGainLinear.toFixed(0)
                  : chainResults.overallGainLinear.toFixed(1)}{' '}
                V/V)
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>

          <div className="flex items-center gap-4 min-w-0 flex-1 md:justify-end">
            <div className="min-w-0 md:text-right space-y-0.5">
              <div className="text-xs font-mono text-emerald-700 font-semibold">
                Block 3 · Connected Load
              </div>
              <div className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {activeLoad.name}
              </div>
              <div className="text-xs tabular-nums">
                <MathFormula
                  formula={`RL = ${formatOhms(rLoadOhm)} · vL = ${formatVoltage(chainResults.vLoad)}`}
                  className="text-slate-600"
                />
              </div>
            </div>
            <img
              src={activeLoad.image}
              alt={activeLoad.name}
              referrerPolicy="no-referrer"
              className="w-24 h-[72px] sm:w-28 sm:h-20 rounded-lg object-cover border border-slate-200 shrink-0 shadow-2xs"
            />
          </div>
        </div>

        {/* Block-by-Block Explanation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-semibold text-indigo-600">
                Block 1 · Signal Source ({activeSource.shortName})
              </span>
              <span className="text-[11px] tabular-nums">
                <MathFormula
                  formula={`vi1 / vs = ${(chainResults.sourceTransfer * 100).toFixed(1)}%`}
                  className="text-slate-600 font-semibold"
                />
              </span>
            </div>
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-1.5">
              <RichMathText text={activeSource.role} className="space-y-1" />
              <p>
                Modeled as an ideal source <MathFormula formula={`vs = ${vsMv} mV`} /> in series with internal resistance <MathFormula formula={`Rs = ${formatOhms(rsKohm * 1000)}`} />, it delivers{' '}
                <MathFormula formula={`vi1 = ${formatVoltage(chainResults.stageNodes[0].vIn)}`} /> into Stage 1 (<MathFormula formula={`Ri1 = ${activeStages[0].riKohm} kΩ`} />) via input voltage division <MathFormula formula="Ri1 / (Rs + Ri1)" />.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-semibold text-sky-700">
                Block 2 · {stageCount}-Stage Cascaded Amplifier
              </span>
              <span className="text-[11px] font-mono font-semibold text-slate-600 tabular-nums">
                {chainResults.overallGainDb.toFixed(1)} dB total
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Cascading splits impedance matching and voltage gain across dedicated stages so each stage does what it does best:
            </p>
            <ul className="space-y-1 text-xs text-slate-700">
              {chainResults.stageNodes.map((node, i) => (
                <li key={node.stage.id} className="flex items-center justify-between gap-2 font-mono">
                  <span className="font-sans text-slate-800 truncate">
                    <strong>Stage {i + 1}:</strong>{' '}
                    {renderStageRoleHtml(node.stage.role)}
                  </span>
                  <span className="text-indigo-700 font-semibold shrink-0 tabular-nums">
                    {node.loadedStageDb >= 0 ? '+' : ''}
                    {node.loadedStageDb.toFixed(1)} dB
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-semibold text-emerald-700">
                Block 3 · Output Load ({activeLoad.shortName})
              </span>
              <span className="text-[11px] tabular-nums">
                <MathFormula
                  formula={`vL / von = ${(chainResults.loadTransfer * 100).toFixed(1)}%`}
                  className="text-slate-600 font-semibold"
                />
              </span>
            </div>
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-1.5">
              <RichMathText text={activeLoad.role} className="space-y-1" />
              <p>
                The final stage’s output resistance <MathFormula formula={`Ro${stageCount} = ${formatOhms(activeStages[stageCount - 1].roOhm)}`} /> forms an output divider <MathFormula formula={`RL / (Ro${stageCount} + RL)`} /> with <MathFormula formula={`RL = ${formatOhms(rLoadOhm)}`} />, delivering{' '}
                <MathFormula formula={`vL = ${formatVoltage(chainResults.vLoad)}`} /> across the load.
              </p>
            </div>
          </div>
        </div>

        {/* Term-by-Term Explanation of the Four Readouts */}
        <div className="rounded-xl bg-indigo-50/40 border border-indigo-100 p-4 space-y-2.5">
          <div className="text-[11px] font-mono font-semibold text-indigo-700">
            What These Four Readouts Mean
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 text-xs text-slate-700 leading-relaxed">
            <div className="space-y-1">
              <div className="font-semibold text-slate-900">
                1. End-to-End Gain (<MathFormula formula="vL / vs" />)
              </div>
              <p>
                True overall amplification from the raw source <MathFormula formula="vs" /> to the final load <MathFormula formula="vL" />, accounting for all source, inter-stage, and load losses. The <strong>unloaded dB</strong> value shows the ideal maximum if zero loading occurred.
              </p>
            </div>

            <div className="space-y-1">
              <div className="font-semibold text-slate-900">
                2. Delivered Output (<MathFormula formula="vL" />)
              </div>
              <p>
                The actual usable AC signal voltage appearing across the load <MathFormula formula="RL" /> (speaker, headphones, or ADC), calculated as <MathFormula formula="vL = Av(total) · vs" />. Higher <MathFormula formula="vL" /> means a stronger signal reaching the output device.
              </p>
            </div>

            <div className="space-y-1">
              <div className="font-semibold text-slate-900">
                3. Source Transfer (<MathFormula formula="vi1 / vs" />)
              </div>
              <p>
                Percentage of the source voltage that successfully enters Stage 1 via the input divider <MathFormula formula="Ri1 / (Rs + Ri1)" />. Closer to <strong>100%</strong> (<MathFormula formula="Ri1 ≫ Rs" />) means the source is properly matched without signal loss.
              </p>
            </div>

            <div className="space-y-1">
              <div className="font-semibold text-slate-900">
                4. Output Transfer (<MathFormula formula="vL / von" />)
              </div>
              <p>
                Percentage of the last stage’s open-circuit output voltage <MathFormula formula="von" /> that reaches the load via <MathFormula formula={`RL / (Ro${stageCount} + RL)`} />. Closer to <strong>100%</strong> (<MathFormula formula={`Ro${stageCount} ≪ RL`} />) means strong load drive with minimal internal drop.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION C: Topic 1.1 Mini Concept Check */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              05. Topic 1.1 Mini Concept Check
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Test your grasp of cascaded gain multiplication, decibel addition, and impedance roles.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
              Score: {quizCorrectCount} / {TOPIC_1_QUIZ.length}
            </span>
            <button
              type="button"
              onClick={() => setQuizAnswers({})}
              disabled={quizAnsweredCount === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="space-y-5">
          {TOPIC_1_QUIZ.map((q, qIdx) => {
            const chosen = quizAnswers[q.id];
            const isAnswered = Boolean(chosen);
            const isRight = chosen === q.correctId;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-indigo-600">
                    Check 1.1.{qIdx + 1}
                  </span>
                  {isAnswered && (
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isRight ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isRight ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          Incorrect
                        </>
                      )}
                    </span>
                  )}
                </div>

                <div className="text-sm font-medium text-slate-900">
                  <RichMathText text={q.prompt} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {q.options.map((opt) => {
                    const isSelected = chosen === opt.id;
                    const isCorrectOpt = opt.id === q.correctId;

                    let style =
                      'bg-white border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 text-slate-800';
                    if (isAnswered) {
                      if (isCorrectOpt) {
                        style =
                          'bg-emerald-50/75 border-emerald-500 text-emerald-950';
                      } else if (isSelected && !isCorrectOpt) {
                        style = 'bg-rose-50/75 border-rose-400 text-rose-950';
                      } else {
                        style = 'bg-slate-50 border-slate-200 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setQuizAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                        className={`text-left rounded-lg border p-3 text-sm transition-colors flex items-start gap-2.5 ${style}`}
                      >
                        <span className="font-mono text-xs font-semibold uppercase mt-0.5 text-slate-500 shrink-0">
                          {opt.id}.
                        </span>
                        <span className="flex-1">
                          <RichMathText text={opt.label} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3.5 text-xs sm:text-sm text-slate-700">
                    <RichMathText text={q.explanation} />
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
